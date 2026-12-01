import { getDatabase } from './database.js';

const stores = (globalThis.__mindLarpRateLimitStores ||= new Map());
const maxKeysPerBucket = 10000;

function clientKey(request) {
  // Vercel sets x-real-ip at its trusted edge. On other hosts, only honor
  // forwarded headers when the operator explicitly configures a trusted proxy
  // that overwrites them; production validation enforces that configuration.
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

function validateOptions(limit, windowMs) {
  if (!Number.isInteger(limit) || limit < 1 || !Number.isFinite(windowMs) || windowMs < 1) {
    throw new TypeError('Rate limit requires a positive integer limit and windowMs');
  }
}

function consumeMemory(request, bucket, { limit, windowMs, identifier }) {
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
  if (!entry && store.size >= maxKeysPerBucket) {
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

async function consumePostgres(bucket, key, limit, windowMs) {
  const pool = getDatabase();
  const result = await pool.query(
    `INSERT INTO rate_limits AS r (bucket, key, count, reset_at)
     VALUES ($1, $2, 1, now() + make_interval(secs => $3))
     ON CONFLICT (bucket, key) DO UPDATE SET
       count = CASE WHEN r.reset_at <= now() THEN 1 ELSE r.count + 1 END,
       reset_at = CASE WHEN r.reset_at <= now() THEN now() + make_interval(secs => $3) ELSE r.reset_at END
     RETURNING count, (xmax = 0) AS inserted,
       EXTRACT(EPOCH FROM (reset_at - now())) * 1000 AS ttl_ms`,
    [bucket, key, windowMs / 1000],
  );
  const row = result.rows[0];
  if (row.inserted) {
    const size = await pool.query(
      'SELECT count(*)::integer AS count FROM rate_limits WHERE bucket = $1',
      [bucket],
    );
    if (size.rows[0].count > maxKeysPerBucket) {
      await pool.query('DELETE FROM rate_limits WHERE bucket = $1 AND key = $2', [bucket, key]);
      return { allowed: false, retryAfter: Math.max(1, Math.ceil(windowMs / 1000)), remaining: 0 };
    }
    if (Math.random() < 0.01) await cleanExpiredRateLimits();
  }
  return {
    allowed: row.count <= limit,
    retryAfter: Math.max(1, Math.ceil(Number(row.ttl_ms) / 1000)),
    remaining: Math.max(0, limit - row.count),
  };
}

export async function consumeRateLimit(request, bucket, { limit, windowMs, identifier } = {}) {
  validateOptions(limit, windowMs);
  if (process.env.DATABASE_URL) {
    return consumePostgres(bucket, keyFor(request, bucket, identifier), limit, windowMs);
  }
  return consumeMemory(request, bucket, { limit, windowMs, identifier });
}

export async function clearRateLimit(request, bucket, identifier) {
  const key = keyFor(request, bucket, identifier);
  if (process.env.DATABASE_URL) {
    await getDatabase().query('DELETE FROM rate_limits WHERE bucket = $1 AND key = $2', [
      bucket,
      key,
    ]);
    return;
  }
  stores.get(bucket)?.delete(key);
}

export async function cleanExpiredRateLimits() {
  if (process.env.DATABASE_URL) {
    await getDatabase().query('DELETE FROM rate_limits WHERE reset_at <= now()');
    return;
  }
  const now = Date.now();
  for (const store of stores.values()) {
    for (const [key, entry] of store) {
      if (entry.resetAt <= now) store.delete(key);
    }
  }
}
