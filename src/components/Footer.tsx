import Link from 'next/link';
import { CHAT_URL, ROUTE_PATHS } from '@/types';

export function Footer() {
  return (
    <footer className="border-t border-white/12 bg-black/85 backdrop-blur-xl text-[#9a9a9a]">
      <div className="max-w-[1200px] mx-auto px-6 sm:px-9 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-10">
          <div className="md:col-span-2 space-y-3">
            <div className="inline-flex items-center gap-2.5 text-[15.5px] text-white tracking-tight">
              <span className="font-semibold">MindLarp</span>
            </div>
            <p className="text-sm max-w-md leading-relaxed">
              AI tools for reasoning, chat workflows, and developer APIs.
            </p>
            <p className="text-xs text-[#d8d8d8]">MindLarp project</p>
          </div>
          <div className="space-y-3">
            <div className="text-xs font-medium text-white">Platform</div>
            <nav className="flex flex-col gap-2 text-sm" aria-label="Footer navigation">
              <Link href={ROUTE_PATHS.home} className="hover:text-white transition-colors w-fit">Overview</Link>
              <Link href={ROUTE_PATHS.models} className="hover:text-white transition-colors w-fit">Models</Link>
              <Link href={ROUTE_PATHS.docs} className="hover:text-white transition-colors w-fit">Documentation</Link>
              <Link href={ROUTE_PATHS.pricing} className="hover:text-white transition-colors w-fit">Pricing &amp; Subscriptions</Link>
              <a href={CHAT_URL} target="_blank" rel="noopener noreferrer" className="text-white hover:opacity-80 transition-opacity w-fit">Start Chat</a>
            </nav>
          </div>
          <div className="space-y-3">
            <div className="text-xs font-medium text-white">Contact &amp; Legal</div>
            <div className="flex flex-col gap-2 text-sm">
              <a href="mailto:mindlarp.inbox@gmail.com" className="text-white/90 hover:text-white transition-colors w-fit">mindlarp.inbox@gmail.com</a>
              <Link href="/legal/offer" className="hover:text-white transition-colors w-fit">Public Offer / Публичная оферта</Link>
              <Link href="/legal/privacy" className="hover:text-white transition-colors w-fit">Privacy Policy / Политика конфиденциальности</Link>
            </div>
          </div>
        </div>
        <div className="hairline-divider mb-6" />
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div>© 2026 MindLarp. All rights reserved.</div>
          <div>
            Support: <a href="mailto:mindlarp.inbox@gmail.com" className="text-[#d8d8d8] hover:text-white transition-colors">mindlarp.inbox@gmail.com</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
