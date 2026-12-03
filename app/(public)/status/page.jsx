import { statusPage } from '@/src/views/public.js';
import { publicUrl } from '@/src/server/config.js';
import { pageMetadata } from '@/src/server/metadata.js';

export const dynamic = 'force-dynamic';

export const metadata = pageMetadata(
  'System status',
  'Live reachability checks for MindLarp website, database, and chat service.',
  '/status',
);

async function check(url, { allowRedirect = false } = {}) {
  try {
    const response = await fetch(url, {
      cache: 'no-store',
      redirect: 'manual',
      signal: AbortSignal.timeout(4000),
    });
    return response.ok || (allowRedirect && response.status >= 300 && response.status < 400);
  } catch {
    return false;
  }
}

export default async function Page() {
  const [websiteOk, chatOk] = await Promise.all([
    check(new URL('/health', publicUrl()).toString()),
    check('https://chat.mindlarp.com/', { allowRedirect: true }),
  ]);

  return statusPage({ websiteOk, chatOk });
}
