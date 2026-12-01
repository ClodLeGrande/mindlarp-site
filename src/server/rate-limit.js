const stores = (globalThis.__mindLarpRateLimitStores ||= new Map());

function clientKey(request) {
  // Vercel sets x-real-ip at its trusted edge. On other hosts, only honor
  // forwarded headers when the operator explicitly configures a trusted proxy.
  const vercel = process.env.VERCEL === '1';
  const trustProxy = process.env.TRUST_PROXY === 'true';
  const candidate = vercel
    ? request.headers.get('x-real-ip')?.trim()
    : trustProxy
      ? request.headers.get('x-real-ip')?.trim() ||
        request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
      : null;

  if (candidate && candidate.length <= 64 && /^[0-9a-fA-F:.]+$/.test(candidate)) {
    return candidate.toLowerCase();
  }
  return 'unknown';
}

function keyFor(request, bucket, identifier) {
  return `${bucket}:${identifier || clientKey(request)}`;
}

export function consumeRateLimit(request, bucket, { limit, windowMs, identifier } = {}) {
  if (!Number.isInteger(limit) || limit < 1 || !Number.isFinite(windowMs) || windowMs < 1) {
    throw new TypeError('Rate limit requires a positive integer limit and windowMs');
  }

  const now = Date.now();
  let store = stores.get(bucket);
  if (!store) {
    store = new Map();
    stores.set(bucket, store);
  }

  for (const [key, entry] of store) {
    if (entry.resetAt <= now) store.delete(key);
  }

  const key = keyFor(request, bucket, identifier);
  let entry = store.get(key);

  // Do not evict a live visitor's bucket to make room for a new key: doing
  // so would let an attacker reset other users' limits by flooding identities.
  if (!entry && store.size >= 10000) {
    return { allowed: false, retryAfter: Math.max(1, Math.ceil(windowMs / 1000)), remaining: 0 };
  }

  if (!entry || entry.resetAt <= now) {
    entry = { count: 0, resetAt: now + windowMs };
    store.set(key, entry);
  }

  entry.count += 1;
  return {
    allowed: entry.count <= limit,
    retryAfter: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
    remaining: Math.max(0, limit - entry.count),
  };
}

export function clearRateLimit(request, bucket, identifier) {
  stores.get(bucket)?.delete(keyFor(request, bucket, identifier));
}
