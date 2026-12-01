import { createHash, randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const scrypt = promisify(scryptCallback);

export function randomToken(bytes = 32) {
  return randomBytes(bytes).toString('base64url');
}

export function hashToken(token) {
  return createHash('sha256').update(token).digest('hex');
}

// OWASP-recommended scrypt cost; maxmem must exceed 128 * N * r bytes.
const passwordScryptParams = { N: 131072, r: 8, p: 1 };
const scryptOptions = params => ({ ...params, maxmem: 256 * 1024 * 1024 });
const legacyScryptParams = { N: 16384, r: 8, p: 1 };

export async function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const derived = await scrypt(password, salt, 64, scryptOptions(passwordScryptParams));
  return { salt, hash: derived.toString('hex'), params: { ...passwordScryptParams } };
}

export async function verifyPassword(password, salt, expectedHash, params = null) {
  const options = params?.N ? scryptOptions(params) : legacyScryptParams;
  const derived = await scrypt(password, salt, 64, options);
  const expected = Buffer.from(expectedHash, 'hex');
  return expected.length === derived.length && timingSafeEqual(derived, expected);
}

export function passwordNeedsRehash(params) {
  return !params?.N || params.N < passwordScryptParams.N;
}

export function safeEqual(left, right) {
  const a = Buffer.from(String(left));
  const b = Buffer.from(String(right));
  return a.length === b.length && timingSafeEqual(a, b);
}

export function parseCookies(header = '') {
  return Object.fromEntries(
    header
      .split(';')
      .map(part => part.trim())
      .filter(Boolean)
      .map(part => {
        const index = part.indexOf('=');
        if (index === -1) return [part, ''];
        return [part.slice(0, index), decodeURIComponent(part.slice(index + 1))];
      }),
  );
}
