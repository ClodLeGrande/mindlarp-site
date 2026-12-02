import { createHash, randomBytes } from 'node:crypto';
import { NextResponse } from 'next/server';

import { getCurrentAuth, normalizeEmail, validEmail } from '@/src/server/auth.js';

export const dynamic = 'force-dynamic';

const CHAT_ORIGIN = 'https://chat.mindlarp.com';

function redirectToLogin(request) {
  const login = new URL('/login', request.url);
  login.searchParams.set('next', '/api/chat-sso');
  return NextResponse.redirect(login, { headers: { 'Cache-Control': 'no-store' } });
}

export async function GET(request) {
  // Keep the current production flow until the one-time SSO activation is complete.
  if (process.env.MINDLARP_SSO_ENABLED !== 'true') {
    return NextResponse.redirect(CHAT_ORIGIN, { headers: { 'Cache-Control': 'no-store' } });
  }

  const auth = await getCurrentAuth();
  if (!auth) return redirectToLogin(request);

  const email = normalizeEmail(auth.user.email);
  if (!validEmail(email)) {
    return new NextResponse('The console account needs a valid email before opening chat.', {
      status: 400,
      headers: { 'Cache-Control': 'no-store' },
    });
  }

  const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;
  if (!supabaseUrl || !serviceKey) {
    return new NextResponse('Chat SSO is not configured on the main site.', {
      status: 503,
      headers: { 'Cache-Control': 'no-store' },
    });
  }

  const token = randomBytes(32).toString('base64url');
  const tokenHash = createHash('sha256').update(token).digest('hex');

  let response;
  try {
    response = await fetch(`${supabaseUrl.replace(/\/$/, '')}/rest/v1/sso_handoffs`, {
      method: 'POST',
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify({
        token_hash: tokenHash,
        site_user_id: auth.user.id,
        email,
        display_name: String(auth.user.displayName || '').slice(0, 80),
        expires_at: new Date(Date.now() + 60_000).toISOString(),
      }),
      cache: 'no-store',
    });
  } catch {
    return new NextResponse('Chat SSO is temporarily unavailable.', {
      status: 503,
      headers: { 'Cache-Control': 'no-store' },
    });
  }

  if (!response.ok) {
    return new NextResponse('Chat SSO is not ready. Apply the SSO database setup first.', {
      status: 503,
      headers: { 'Cache-Control': 'no-store' },
    });
  }

  const target = new URL('/auth/handoff', CHAT_ORIGIN);
  target.searchParams.set('token', token);
  return NextResponse.redirect(target, { headers: { 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' } });
}
