import {
  createSession,
  hashPassword,
  normalizeEmail,
  passwordNeedsRehash,
  setSessionCookie,
  validEmail,
  verifyPassword,
} from '@/src/server/auth.js';
import { getStore } from '@/src/server/store.js';
import { clearRateLimit, consumeRateLimit } from '@/src/server/rate-limit.js';
import { formRedirect, readForm } from '@/src/server/responses.js';
import { checkSameOrigin } from '@/src/server/request-security.js';

export async function POST(request) {
  const originError = checkSameOrigin(request);
  if (originError) return originError;

  const rate = await consumeRateLimit(request, 'login', { limit: 10, windowMs: 15 * 60_000 });
  if (!rate.allowed) return formRedirect(request, '/login?error=limit');

  const { body, error } = await readForm(request);
  if (error) return error;

  const rawReturn = request.cookies.get('ml_chat_return_to')?.value || '/';
  const safeReturn = typeof rawReturn === 'string' && rawReturn.startsWith('/') && !rawReturn.startsWith('//') && !rawReturn.includes('\\\\') ? rawReturn : '/';
  const next = body.get('next') === '/api/chat-sso'
    ? `/api/chat-sso?return_to=${encodeURIComponent(safeReturn)}`
    : '/console';
  const email = normalizeEmail(body.get('email'));
  const password = body.get('password');
  if (!validEmail(email) || typeof password !== 'string' || !password || password.length > 1024) {
    return formRedirect(request, '/login?error=invalid');
  }

  const accountRate = await consumeRateLimit(request, 'login-account', {
    limit: 10,
    windowMs: 15 * 60_000,
    identifier: email,
  });
  if (!accountRate.allowed) return formRedirect(request, '/login?error=limit');

  const store = await getStore();
  const user = store.data.users.find(item => normalizeEmail(item.email) === email);
  const valid =
    user?.passwordHash && user?.passwordSalt
      ? await verifyPassword(password, user.passwordSalt, user.passwordHash, user.passwordParams)
      : false;

  if (!valid) return formRedirect(request, '/login?error=credentials');

  if (passwordNeedsRehash(user.passwordParams)) {
    const passwordRecord = await hashPassword(password);
    await store.update(data => {
      const stored = data.users.find(item => item.id === user.id);
      if (!stored) return;
      stored.passwordSalt = passwordRecord.salt;
      stored.passwordHash = passwordRecord.hash;
      stored.passwordParams = passwordRecord.params;
      stored.updatedAt = new Date().toISOString();
    });
  }

  await clearRateLimit(request, 'login');
  await clearRateLimit(request, 'login-account', email);
  const session = await createSession(user.id);
  return setSessionCookie(formRedirect(request, next), session.token);
}
