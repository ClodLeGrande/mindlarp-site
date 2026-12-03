import { completeOAuth, oauthCookieName } from '@/src/oauth.js';
import { createSession, findOrCreateOAuthUser, setSessionCookie } from '@/src/server/auth.js';
import { formRedirect } from '@/src/server/responses.js';

const providers = ['google', 'github', 'discord'];

function safeReturnPath(value) {
  if (typeof value !== 'string' || !value.startsWith('/') || value.startsWith('//') || value.includes('\\\\')) return '/';
  try {
    const target = new URL(value, 'https://chat.mindlarp.com');
    if (target.origin !== 'https://chat.mindlarp.com' || target.pathname.startsWith('/auth/handoff')) return '/';
    return `${target.pathname}${target.search}`;
  } catch {
    return '/';
  }
}

export async function GET(request, { params }) {
  const { provider } = await params;
  if (!providers.includes(provider)) return new Response('Not found', { status: 404 });

  const cookieName = oauthCookieName(provider);
  const encoded = request.cookies.get(cookieName)?.value;
  const clearCookie = response => {
    response.cookies.set(cookieName, '', {
      path: '/', httpOnly: true, sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production', maxAge: 0,
    });
    return response;
  };

  try {
    const identity = await completeOAuth(provider, new URL(request.url), encoded);
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    const returnPath = safeReturnPath(request.cookies.get('ml_chat_return_to')?.value);
    const next = payload.next === '/api/chat-sso'
      ? `/api/chat-sso?return_to=${encodeURIComponent(returnPath)}`
      : '/console';
    const user = await findOrCreateOAuthUser(identity);
    const session = await createSession(user.id);
    return clearCookie(setSessionCookie(formRedirect(request, next), session.token));
  } catch (error) {
    console.error(`OAuth ${provider}: ${error.message}`);
    const code = /already exists/.test(error.message) ? 'account-exists' : 'oauth';
    return clearCookie(formRedirect(request, `/login?error=${code}`));
  }
}
