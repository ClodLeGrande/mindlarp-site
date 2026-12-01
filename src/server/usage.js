import { randomUUID } from 'node:crypto';
import { isSubscriptionActive, planDailyLimit, planForPriceId } from './plans.js';
import { getStore } from './store.js';

export function getUsageStats(store, userId, days, now = Date.now()) {
  const current = new Date(now);
  const start = new Date(
    Date.UTC(current.getUTCFullYear(), current.getUTCMonth(), current.getUTCDate()),
  );
  start.setUTCDate(start.getUTCDate() - days + 1);
  const events = store.data.usage.filter(
    event => event.userId === userId && Date.parse(event.createdAt) >= start.getTime(),
  );
  const daily = [];
  for (let offset = 0; offset < days; offset += 1) {
    const date = new Date(start);
    date.setUTCDate(date.getUTCDate() + offset);
    const key = date.toISOString().slice(0, 10);
    daily.push({
      key,
      label: date.toISOString().slice(0, 10),
      shortLabel: new Intl.DateTimeFormat('en', {
        month: 'short',
        day: 'numeric',
        timeZone: 'UTC',
      }).format(date),
      requests: events.filter(event => event.createdAt.slice(0, 10) === key).length,
    });
  }
  const byModel = new Map();
  for (const event of events) {
    if (!event.model) continue;
    const item = byModel.get(event.model) || { model: event.model, requests: 0, tokens: 0 };
    item.requests += 1;
    item.tokens += event.totalTokens || 0;
    byModel.set(event.model, item);
  }
  const requests = events.length;
  const successful = events.filter(event => event.status >= 200 && event.status < 400).length;
  const activeKeys = store.data.keys.filter(
    key =>
      key.userId === userId &&
      !key.revokedAt &&
      (!key.expiresAt || Date.parse(key.expiresAt) > now),
  ).length;
  return {
    requests,
    activeKeys,
    successRate: requests ? Math.round((successful / requests) * 1000) / 10 : 0,
    promptTokens: events.reduce((sum, event) => sum + (event.promptTokens || 0), 0),
    completionTokens: events.reduce((sum, event) => sum + (event.completionTokens || 0), 0),
    tokens: events.reduce((sum, event) => sum + (event.totalTokens || 0), 0),
    daily,
    models: [...byModel.values()].sort((a, b) => b.requests - a.requests),
  };
}

// Event retention is capped for display, so quota accounting uses a separate
// per-day counter that survives event pruning.
function dailyUsageCounter(data, userId, now = new Date()) {
  const user = data.users.find(item => item.id === userId);
  if (!user) return null;
  user.usageCounters ||= {};
  const dayKey = now.toISOString().slice(0, 10);
  const cutoff = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  for (const key of Object.keys(user.usageCounters)) {
    if (key < cutoff) delete user.usageCounters[key];
  }
  if (user.usageCounters[dayKey] === undefined) {
    user.usageCounters[dayKey] = data.usage.filter(
      event =>
        event.userId === userId &&
        event.endpoint === '/v1/chat/completions' &&
        event.createdAt.slice(0, 10) === dayKey,
    ).length;
  }
  return { user, dayKey };
}

export async function reserveInferenceRequest(userId, keyId = null) {
  const store = await getStore();
  let result = { error: null, reservationId: null };

  await store.update(data => {
    const user = data.users.find(item => item.id === userId);
    if (!user) {
      result.error = [
        401,
        'The account for this credential no longer exists.',
        'authentication_error',
        'invalid_account',
      ];
      return;
    }

    const subscribed = isSubscriptionActive(user.billing);
    if (!subscribed && process.env.ALLOW_INFERENCE_WITHOUT_SUBSCRIPTION !== 'true') {
      result.error = [
        403,
        'An active subscription is required for model inference.',
        'permission_error',
        'inference_access_denied',
      ];
      return;
    }

    const plan = planForPriceId(user.billing?.priceId);
    const dailyLimit = plan
      ? planDailyLimit(plan)
      : Number(process.env.INFERENCE_DAILY_REQUEST_LIMIT || 0);
    const counter = dailyUsageCounter(data, userId);
    const requests = counter ? counter.user.usageCounters[counter.dayKey] : 0;

    if (dailyLimit > 0 && requests >= dailyLimit) {
      result.error = [
        429,
        'The daily inference request limit for this account has been reached.',
        'rate_limit_error',
        'inference_quota_exceeded',
      ];
      return;
    }

    if (counter) counter.user.usageCounters[counter.dayKey] = requests + 1;
    const reservation = {
      id: randomUUID(),
      keyId,
      userId,
      endpoint: '/v1/chat/completions',
      model: null,
      status: 102,
      promptTokens: 0,
      completionTokens: 0,
      totalTokens: 0,
      createdAt: new Date().toISOString(),
    };
    data.usage.unshift(reservation);
    const retainedIds = new Set(
      data.usage
        .filter(item => item.userId === userId)
        .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
        .slice(0, 10000)
        .map(item => item.id),
    );
    data.usage = data.usage.filter(
      item => item.userId !== userId || retainedIds.has(item.id),
    );
    result.reservationId = reservation.id;
  });

  return result;
}

export async function recordUsage({
  key = null,
  userId = null,
  endpoint,
  model = null,
  status,
  usage = null,
  reservationId = null,
}) {
  const store = await getStore();
  await store.update(data => {
    const reserved = reservationId
      ? data.usage.find(item => item.id === reservationId && item.userId === (key?.userId || userId))
      : null;
    if (reserved) {
      reserved.keyId = key?.id || reserved.keyId;
      reserved.endpoint = endpoint;
      reserved.model = model;
      reserved.status = status;
      reserved.promptTokens = usage?.prompt_tokens || 0;
      reserved.completionTokens = usage?.completion_tokens || 0;
      reserved.totalTokens = usage?.total_tokens || 0;
    } else {
      const event = {
        id: randomUUID(),
        keyId: key?.id || null,
        userId: key?.userId || userId,
        endpoint,
        model,
        status,
        promptTokens: usage?.prompt_tokens || 0,
        completionTokens: usage?.completion_tokens || 0,
        totalTokens: usage?.total_tokens || 0,
        createdAt: new Date().toISOString(),
      };
      data.usage.unshift(event);
      if (endpoint === '/v1/chat/completions') {
        const counter = dailyUsageCounter(data, key?.userId || userId);
        if (counter) counter.user.usageCounters[counter.dayKey] += 1;
      }
    }
    const ownerId = key?.userId || userId;
    const retainedIds = new Set(
      data.usage
        .filter(item => item.userId === ownerId)
        .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
        .slice(0, 10000)
        .map(item => item.id),
    );
    data.usage = data.usage.filter(
      item => item.userId !== ownerId || retainedIds.has(item.id),
    );
  });
}
