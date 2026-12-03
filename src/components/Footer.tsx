'use client';

import Link from 'next/link';
import { useState } from 'react';
import { X } from 'lucide-react';
import { CHAT_URL, ROUTE_PATHS } from '@/types';

type LegalDocKey = 'terms' | 'privacy' | 'security';

const LEGAL_CONTENT: Record<LegalDocKey, { title: string; updated: string; body: string[] }> = {
  terms: {
    title: 'Terms of Service',
    updated: 'Effective December 2026',
    body: [
      'MindLarp, including MindLarp Chat (chat.mindlarp.com), Larp 1, and Larp 1 Coder APIs, is created and operated by ClodLeGrande.',
      'You retain full ownership of all prompts, codebases, and outputs generated through MindLarp subscriptions and API keys. Automated abuse, credential sharing, or attempts to bypass rate limits are prohibited.',
      'Paid plans renew automatically on the selected monthly or annual cycle and may be canceled at any time prior to the next billing period.',
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    updated: 'Effective December 2026',
    body: [
      'ClodLeGrande collects only the account email, billing metadata, and operational telemetry required to deliver MindLarp services reliably.',
      'API payloads sent to larp-1 and larp-1-coder, as well as Team and Enterprise chat workspaces, are never used to train foundation models.',
      'To request account deletion, data export, or GDPR/CCPA assistance, contact mindlarp.inbox@gmail.com.',
    ],
  },
  security: {
    title: 'Security & Data Processing',
    updated: 'Effective December 2026',
    body: [
      'All requests to chat.mindlarp.com and api.mindlarp.com are encrypted in transit via TLS 1.3 and isolated per organization.',
      'Enterprise deployments support zero data retention, SAML SSO, and dedicated inference clusters operated by ClodLeGrande.',
      'Vulnerability disclosures and compliance inquiries can be sent directly to mindlarp.inbox@gmail.com.',
    ],
  },
};

export function Footer() {
  const [legalDoc, setLegalDoc] = useState<LegalDocKey | null>(null);

  return (
    <>
      <footer className="border-t border-white/12 bg-black/85 backdrop-blur-xl text-[#9a9a9a]">
        <div className="max-w-[1200px] mx-auto px-6 sm:px-9 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-10">
            <div className="md:col-span-2 space-y-3">
              <div className="inline-flex items-center gap-2.5 text-[15.5px] text-white tracking-tight">
                <svg className="w-[20px] h-[20px]" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <g transform="rotate(-30 12 12)">
                    <circle cx="7.3" cy="3.2" r="1.45" />
                    <rect x="5.5" y="4.7" width="3.6" height="14.6" rx="1.8" />
                    <rect x="14.9" y="4.7" width="3.6" height="14.6" rx="1.8" />
                    <circle cx="16.7" cy="20.8" r="1.45" />
                  </g>
                </svg>
                <span className="font-semibold">
                  Mind<span className="font-normal">Larp</span>
                </span>
              </div>
              <p className="text-sm text-[#9a9a9a] max-w-md leading-relaxed">
                Operational AI infrastructure powered by Larp 1 and Larp 1 Coder for reasoning workflows, repository engineering, and developer APIs.
              </p>
              <p className="text-xs text-[#d8d8d8]">
                Made by <span className="text-white font-medium">ClodLeGrande</span>
              </p>
            </div>

            <div className="space-y-3">
              <div className="text-xs font-medium text-white">Platform</div>
              <nav className="flex flex-col gap-2 text-sm" aria-label="Footer navigation">
                <Link href={ROUTE_PATHS.home} className="hover:text-white transition-colors w-fit">
                  Overview
                </Link>
                <Link href={ROUTE_PATHS.models} className="hover:text-white transition-colors w-fit">
                  Models
                </Link>
                <Link href={ROUTE_PATHS.docs} className="hover:text-white transition-colors w-fit">
                  Documentation
                </Link>
                <Link href={ROUTE_PATHS.pricing} className="hover:text-white transition-colors w-fit">
                  Pricing &amp; Subscriptions
                </Link>
                <a
                  href={CHAT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white hover:opacity-80 transition-opacity w-fit"
                >
                  Start Chat
                </a>
              </nav>
            </div>

            <div className="space-y-3">
              <div className="text-xs font-medium text-white">Contact &amp; Legal</div>
              <div className="flex flex-col gap-2 text-sm">
                <a
                  href="mailto:mindlarp.inbox@gmail.com"
                  className="text-white/90 hover:text-white transition-colors w-fit"
                >
                  mindlarp.inbox@gmail.com
                </a>
                <button
                  type="button"
                  onClick={() => setLegalDoc('terms')}
                  className="text-left hover:text-white transition-colors w-fit cursor-pointer"
                >
                  Terms of Service
                </button>
                <button
                  type="button"
                  onClick={() => setLegalDoc('privacy')}
                  className="text-left hover:text-white transition-colors w-fit cursor-pointer"
                >
                  Privacy Policy
                </button>
                <button
                  type="button"
                  onClick={() => setLegalDoc('security')}
                  className="text-left hover:text-white transition-colors w-fit cursor-pointer"
                >
                  Security &amp; Data Policy
                </button>
              </div>
            </div>
          </div>

          <div className="hairline-divider mb-6" />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#9a9a9a]">
            <div>
              © 2026 MindLarp · Created by <span className="text-[#d8d8d8]">ClodLeGrande</span>. All rights reserved.
            </div>
            <div>
              Legal &amp; Support Contact:{' '}
              <a href="mailto:mindlarp.inbox@gmail.com" className="text-[#d8d8d8] hover:text-white transition-colors">
                mindlarp.inbox@gmail.com
              </a>
            </div>
          </div>
        </div>
      </footer>

      {legalDoc && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/75 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="legal-modal-title"
        >
          <div className="glass-panel glass-panel-featured w-full max-w-lg p-7">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <h3 id="legal-modal-title" className="text-lg font-medium text-white">
                  {LEGAL_CONTENT[legalDoc].title}
                </h3>
                <p className="text-xs text-[#9a9a9a] mt-0.5">{LEGAL_CONTENT[legalDoc].updated}</p>
              </div>
              <button
                type="button"
                onClick={() => setLegalDoc(null)}
                aria-label="Close legal notice"
                className="w-8 h-8 rounded-md border border-white/15 bg-white/5 flex items-center justify-center text-white/80 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-sm text-[#d8d8d8] leading-relaxed mb-6">
              {LEGAL_CONTENT[legalDoc].body.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>

            <div className="flex items-center justify-between gap-4 pt-2 border-t border-white/10 text-xs text-[#9a9a9a]">
              <span>Operated by ClodLeGrande · mindlarp.inbox@gmail.com</span>
              <button
                type="button"
                onClick={() => setLegalDoc(null)}
                className="btn btn-solid"
                style={{ height: '34px', padding: '0 14px', fontSize: '12.5px' }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
