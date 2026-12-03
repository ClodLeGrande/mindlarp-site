import { redirect } from 'next/navigation';

export const metadata = { title: 'API keys', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

export default function Page() {
  redirect(`/api/chat-sso?return_to=${encodeURIComponent('/api-keys')}`);
}
