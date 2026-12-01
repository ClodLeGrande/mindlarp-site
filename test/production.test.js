import test from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes, scryptSync } from 'node:crypto';
import { validateProductionConfig } from '../src/server/production.js';
import { consumeRateLimit, clearRateLimit } from '../src/server/rate-limit.js';
import { hashPassword, passwordNeedsRehash, verifyPassword } from '../src/security.js';

const validBase = {
  PUBLIC_URL: 'https://mindlarp.example',
  DATABASE_URL: 'postgresql://app:secret@db.example.com:5432/mindlarp',
  TRUST_PROXY: 'true',
};

function validationErrors(overrides = {}) {
  try {
    validateProductionConfig({ ...validBase, ...overrides });
    return [];
  } catch (error) {
    return error.message.replace('Production configuration is invalid:\n', '').split('\n- ');
  }
}

test('production validator accepts a minimal secure configuration', () => {
  assert.deepEqual(validationErrors(), []);
});

test('PUBLIC_URL must be an HTTPS origin without credentials, path, query, or fragment', () => {
  for (const value of [
    'https://user:pass@mindlarp.example',
    'https://mindlarp.example/base',
    'https://mindlarp.example/?x=1',
    'https://mindlarp.example/#home',
    'not-a-url',
  ]) {
    assert.match(
      validationErrors({ PUBLIC_URL: value }).join('\n'),
      /PUBLIC_URL must be an absolute HTTP\(S\) origin/,
      value,
    );
  }
  assert.match(
    validationErrors({ PUBLIC_URL: 'http://mindlarp.example' }).join('\n'),
    /PUBLIC_URL must use HTTPS/,
  );
  assert.deepEqual(validationErrors({ PUBLIC_URL: 'http://127.0.0.1:3000' }), []);
  assert.deepEqual(
    validationErrors({ PUBLIC_URL: 'http://mindlarp.example', ALLOW_HTTP_PUBLIC_URL: 'true' }),
    [],
  );
});

test('production requires a trusted proxy and complete OAuth credential pairs', () => {
  assert.match(
    validationErrors({ TRUST_PROXY: '' }).join('\n'),
    /TRUST_PROXY=true \(or Vercel\) is required/,
  );
  assert.deepEqual(validationErrors({ VERCEL: '1', TRUST_PROXY: '' }), []);
  assert.match(
    validationErrors({ DISCORD_CLIENT_ID: 'id' }).join('\n'),
    /DISCORD_CLIENT_ID and DISCORD_CLIENT_SECRET must be configured together/,
  );
  assert.deepEqual(
    validationErrors({ DISCORD_CLIENT_ID: 'id', DISCORD_CLIENT_SECRET: 'secret' }),
    [],
  );
});

test('production validator rejects default PostgreSQL credentials and disabled TLS verification', () => {
  assert.match(
    validationErrors({
      DATABASE_URL: 'postgresql://postgres:postgres@db.example.com/postgres',
    }).join('\n'),
    /default PostgreSQL credentials/,
  );
  assert.match(
    validationErrors({ DATABASE_SSL_REJECT_UNAUTHORIZED: 'false' }).join('\n'),
    /not allowed in production/,
  );
});

test('production inference requires HTTPS, a bounded daily quota, and an entitlement decision', () => {
  assert.match(
    validationErrors({ MINDLARP_UPSTREAM_URL: 'http://inference.example/v1' }).join('\n'),
    /MINDLARP_UPSTREAM_URL must use HTTPS/,
  );
  assert.match(
    validationErrors({ MINDLARP_UPSTREAM_URL: 'https://inference.example/v1' }).join('\n'),
    /INFERENCE_DAILY_REQUEST_LIMIT/,
  );
  assert.deepEqual(
    validationErrors({
      MINDLARP_UPSTREAM_URL: 'https://inference.example/v1',
      INFERENCE_DAILY_REQUEST_LIMIT: '100',
    }),
    [],
  );
  assert.deepEqual(
    validationErrors({
      MINDLARP_UPSTREAM_URL: 'https://inference.example/v1',
      INFERENCE_DAILY_REQUEST_LIMIT: '100',
      ALLOW_INFERENCE_WITHOUT_SUBSCRIPTION: 'true',
    }),
    [],
  );
  assert.deepEqual(
    validationErrors({
      MINDLARP_UPSTREAM_URL: 'https://inference.example/v1',
      INFERENCE_DAILY_REQUEST_LIMIT: '100',
      PLATEGA_MERCHANT_ID: 'merchant_test',
      PLATEGA_SECRET: 'secret_test',
    }),
    [],
  );
  assert.deepEqual(
    validationErrors({
      MINDLARP_UPSTREAM_URL: 'http://127.0.0.1:8000/v1',
      INFERENCE_DAILY_REQUEST_LIMIT: '100',
      ALLOW_INFERENCE_WITHOUT_SUBSCRIPTION: 'true',
    }),
    [],
  );
});

test('payment provider method settings and plan limits are validated', () => {
  assert.match(
    validationErrors({ PLATEGA_PAYMENT_METHOD: '13' }).join('\n'),
    /PLATEGA_PAYMENT_METHOD must be 2/,
  );
  assert.match(
    validationErrors({ INFERENCE_DAILY_REQUEST_LIMIT_STUDIO: '0' }).join('\n'),
    /INFERENCE_DAILY_REQUEST_LIMIT_STUDIO must be an integer between 1 and 100000/,
  );
  assert.deepEqual(
    validationErrors({
      PLATEGA_MERCHANT_ID: 'merchant_test',
      PLATEGA_SECRET: 'secret_test',
      PLATEGA_PAYMENT_METHOD: '11',
      INFERENCE_DAILY_REQUEST_LIMIT_PRO: '500',
    }),
    [],
  );
});

test('plaintext SMTP is allowed only for a local test relay', () => {
  assert.match(
    validationErrors({ SMTP_HOST: 'smtp.example.com', SMTP_REQUIRE_TLS: 'false' }).join('\n'),
    /only for a local test relay/,
  );
  assert.deepEqual(
    validationErrors({ SMTP_HOST: 'smtp.example.com', SMTP_REQUIRE_TLS: 'true' }),
    [],
  );
  assert.deepEqual(
    validationErrors({ SMTP_HOST: '127.0.0.1', SMTP_PORT: '2525', SMTP_REQUIRE_TLS: 'false' }),
    [],
  );
});

test('database pool and timeout settings are bounded', () => {
  for (const key of [
    'DATABASE_QUERY_TIMEOUT',
    'DATABASE_STATEMENT_TIMEOUT',
    'DATABASE_LOCK_TIMEOUT',
  ]) {
    assert.match(validationErrors({ [key]: '99' }).join('\n'), new RegExp(key));
    assert.deepEqual(validationErrors({ [key]: '15000' }), []);
  }
  assert.match(validationErrors({ DATABASE_POOL_SIZE: '0' }).join('\n'), /DATABASE_POOL_SIZE/);
});

test('rate limiter validates limits and isolates account identifiers', async () => {
  const request = new Request('https://mindlarp.example/login', {
    headers: { 'x-real-ip': '203.0.113.10' },
  });
  const bucket = 'production-test-account-isolation';

  assert.equal(
    (
      await consumeRateLimit(request, bucket, {
        limit: 2,
        windowMs: 60000,
        identifier: 'ada@example.com',
      })
    ).allowed,
    true,
  );
  assert.equal(
    (
      await consumeRateLimit(request, bucket, {
        limit: 2,
        windowMs: 60000,
        identifier: 'ada@example.com',
      })
    ).allowed,
    true,
  );
  assert.equal(
    (
      await consumeRateLimit(request, bucket, {
        limit: 2,
        windowMs: 60000,
        identifier: 'ada@example.com',
      })
    ).allowed,
    false,
  );
  assert.equal(
    (
      await consumeRateLimit(request, bucket, {
        limit: 2,
        windowMs: 60000,
        identifier: 'grace@example.com',
      })
    ).allowed,
    true,
  );
  await clearRateLimit(request, bucket, 'ada@example.com');
  await clearRateLimit(request, bucket, 'grace@example.com');
  await assert.rejects(
    () => consumeRateLimit(request, bucket, { limit: 0, windowMs: 60000 }),
    /positive integer/,
  );
});

test('password hashing uses the OWASP scrypt cost and still verifies legacy hashes', async () => {
  const password = 'a-very-good-password';
  const record = await hashPassword(password);
  assert.equal(record.params.N, 131072);
  assert.equal(await verifyPassword(password, record.salt, record.hash, record.params), true);
  assert.equal(await verifyPassword('wrong-password', record.salt, record.hash, record.params), false);
  assert.equal(passwordNeedsRehash(record.params), false);
  assert.equal(passwordNeedsRehash(null), true);
  assert.equal(passwordNeedsRehash({ N: 16384, r: 8, p: 1 }), true);

  const salt = randomBytes(16).toString('hex');
  const legacyHash = scryptSync(password, salt, 64).toString('hex');
  assert.equal(await verifyPassword(password, salt, legacyHash), true);
  assert.equal(await verifyPassword('wrong-password', salt, legacyHash), false);
});
