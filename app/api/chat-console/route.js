import { createHash, randomUUID } from 'node:crypto';
import { NextResponse } from 'next/server';

import { hashToken, randomToken } from '@/src/server/auth.js';
import { getStore } from '@/src/server/store.js';
import { getUsageStats } from '@/src/server/usage.js';
import { billingConfigured } from '@/src/server/config.js';
import { paymentProviderStatus } from '@/src/server/payments.js';

export const dynamic = 'force-dynamic';

const CHAT_ORIGIN = 'https://chat.mindlarp.com';

function json(body, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: { 'Cache-Control': 'no-store', Vary: 'Authorization' },
  });
}

async function resolveCanonicalUser(request) {
  const authorization = request.headers.get('authorization') || '';
  const token = authorization.startsWith('Bearer ') ? authorization.slice(7).trim() : '';
  if (!token || token.length > 8192) return { error: 'Unauthorized', status: 401 };

  const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;
  if (!supabaseUrl || !serviceKey) return { error: 'Identity bridge is not configured.', status: 503 };

  let authResponse;
  try {
    authResponse = await fetch(`${supabaseUrl.replace(/\/$/, '')}/auth/v1/user`, {
      headers: { apikey: serviceKey, Authorization: `Bearer ${token}` },
      cache: 'no-store',
      signal: AbortSignal.timeout(5000),
    });
  } catch {
    return { error: 'Identity provider is temporarily unavailable.', status: 503 };
  }
  if (!authResponse.ok) return { error: 'Unauthorized', status: 401 };

  const authUser = await authResponse.json();
  const siteUserId = authUser?.app_metadata?.mindlarp_site_user_id;
  if (typeof siteUserId !== 'string' || !siteUserId) return { error: 'No linked MindLarp account.', status: 403 };

  let mappingResponse;
  try {
    const mappingUrl = new URL(`${supabaseUrl.replace(/\/$/, '')}/rest/v1/sso_identity_links`);
    mappingUrl.searchParams.set('select', 'site_user_id');
    mappingUrl.searchParams.set('site_user_id', `eq.${siteUserId}`);
    mappingUrl.searchParams.set('auth_user_id', `eq.${authUser.id}`);
    mappingResponse = await fetch(mappingUrl, {
      headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` },
      cache: 'no-store',
      signal: AbortSignal.timeout(5000),
    });
  } catch {
    return { error: 'Identity mapping could not be verified.', status: 503 };
  }
  if (!mappingResponse.ok) return { error: 'Identity mapping could not be verified.', status: 503 };
  const mappings = await mappingResponse.json();
  if (!Array.isArray(mappings) || mappings.length !== 1) return { error: 'Account link is invalid.', status: 403 };

  const store = await getStore();
  const user = store.data.users.find((item) => item.id === siteUserId);
  if (!user) return { error: 'MindLarp account not found.', status: 403 };
  return { store, user };
}

function safeKey(key) {
  return {
    id: key.id,
    name: key.name,
    prefix: key.prefix,
    last_four: key.lastFour,
    scopes: key.scopes,
    expires_at: key.expiresAt,
    created_at: key.createdAt,
    last_used_at: key.lastUsedAt,
    revoked_at: key.revokedAt,
  };
}

export async function POST(request) {
  let body;
  try {
    const raw = await request.text();
    if (raw.length > 16_384) return json({ error: 'Request is too large.' }, 413);
    body = JSON.parse(raw);
  } catch {
    return json({ error: 'Invalid JSON body.' }, 400);
  }

  const identity = await resolveCanonicalUser(request);
  if (identity.error) return json({ error: identity.error }, identity.status);
  const { store, user } = identity;

  switch (body?.action) {
    case 'profile':
      return json({ profile: { displayName: user.displayName, email: user.email }, billing: user.billing || {} });

    case 'update_profile': {
      const displayName = typeof body.displayName === 'string' ? body.displayName.trim() : '';
      if (!displayName || displayName.length > 80) return json({ error: 'Name must contain 1–80 characters.' }, 400);
      await store.update((data) => {
        const current = data.users.find((item) => item.id === user.id);
        if (!current) throw new Error('MindLarp account not found.');
        current.displayName = displayName;
        current.updatedAt = new Date().toISOString();
      });
      return json({ ok: true, displayName });
    }

    case 'overview': {
      const keys = store.data.keys.filter((key) => key.userId === user.id);
      const activeKeys = keys.filter((key) =>
        !key.revokedAt && (!key.expiresAt || Date.parse(key.expiresAt) > Date.now()),
      ).length;
      return json({
        activeKeys,
        stats: getUsageStats(store, user.id, 30),
        billing: user.billing || {},
      });
    }

    case 'list_api_keys': {
      const keys = store.data.keys
        .filter((key) => key.userId === user.id)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .map(safeKey);
      return json({ keys });
    }

    case 'create_api_key': {
      const name = typeof body.name === 'string' ? body.name.trim() : '';
      const scopes = Array.isArray(body.scopes)
        ? [...new Set(body.scopes)].filter((scope) => ['models:read', 'inference:write'].includes(scope))
        : [];
      const expires = body.expires;
      if (!name || name.length > 60) return json({ error: 'Key name must contain 1–60 characters.' }, 400);
      if (!scopes.length) return json({ error: 'Select at least one permission.' }, 400);
      if (!['never', '30', '90', '365'].includes(expires)) return json({ error: 'Choose a valid expiration period.' }, 400);

      const secret = `ml_sk_live_${randomToken(32)}`;
      const key = {
        id: randomUUID(),
        userId: user.id,
        name,
        hash: hashToken(secret),
        prefix: secret.slice(0, 15),
        lastFour: secret.slice(-4),
        scopes,
        expiresAt: expires === 'never' ? null : new Date(Date.now() + Number(expires) * 86_400_000).toISOString(),
        createdAt: new Date().toISOString(),
        lastUsedAt: null,
        revokedAt: null,
      };
      let created = false;
      await store.update((data) => {
        const active = data.keys.filter((item) =>
          item.userId === user.id && !item.revokedAt && (!item.expiresAt || Date.parse(item.expiresAt) > Date.now()),
        );
        if (active.length >= 10) return;
        data.keys.push(key);
        created = true;
      });
      if (!created) return json({ error: 'You can have at most 10 active API keys.' }, 409);
      return json({ key: safeKey(key), secret }, 201);
    }

    case 'revoke_api_key': {
      const id = typeof body.id === 'string' ? body.id : '';
      const key = store.data.keys.find((item) => item.id === id && item.userId === user.id && !item.revokedAt);
      if (!key) return json({ error: 'API key not found or already revoked.' }, 404);
      await store.update((data) => {
        const current = data.keys.find((item) => item.id === key.id && item.userId === user.id);
        if (current && !current.revokedAt) current.revokedAt = new Date().toISOString();
      });
      return json({ ok: true });
    }

    case 'usage': {
      const usage = store.data.usage
        .filter((event) => event.userId === user.id)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .slice(0, 2000)
        .map((event) => ({
          id: event.id,
          user_id: user.id,
          conversation_id: null,
          provider: 'MindLarp API',
          model: event.model || 'Unknown',
          prompt_tokens: event.promptTokens || 0,
          completion_tokens: event.completionTokens || 0,
          total_tokens: event.totalTokens || 0,
          latency_ms: 0,
          agent_mode: false,
          mode: 'chat',
          skills: [],
          status: String(event.status),
          created_at: event.createdAt,
        }));
      return json({ usage });
    }

    case 'subscription':
      return json({ billing: user.billing || {} });

    case 'count_usage_today': {
      const start = new Date();
      start.setUTCHours(0, 0, 0, 0);
      const count = store.data.usage.filter((event) =>
        event.userId === user.id && Date.parse(event.createdAt) >= start.getTime(),
      ).length;
      return json({ count });
    }

    case 'billing':
      return json({
        billing: user.billing || {},
        configured: billingConfigured(),
        paymentProviders: paymentProviderStatus(),
      });

    default:
      return json({ error: 'Unsupported action.' }, 400);
  }
}
