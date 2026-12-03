'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Terminal } from 'lucide-react';
import { CHAT_URL, ROUTE_PATHS } from '@/types';

type PreviewKey = 'larp-1' | 'larp-1-coder';

const PREVIEWS: Record<
  PreviewKey,
  {
    title: string;
    subtitle: string;
    prompt: string;
    response: string;
    latency: string;
  }
> = {
  'larp-1': {
    title: 'Larp 1 · Reasoning & Workflows',
    subtitle: '256K context · structured operational planning',
    prompt: 'Analyze Q4 cloud spend spikes across 14 microservices and propose immediate rightsizing actions.',
    response: `{
  "anomalies_detected": 3,
  "projected_monthly_savings": "$18,450",
  "recommendations": [
    "Migrate idle inference workers to spot pool (-$9,800/mo)",
    "Enable prefix caching on retrieval gateway (-$5,250/mo)",
    "Downsize staging read-replicas during off-hours (-$3,400/mo)"
  ]
}`,
    latency: '0.38 s TTFT · 142 tok/s',
  },
  'larp-1-coder': {
    title: 'Larp 1 Coder · Repository Patching',
    subtitle: '512K context · multi-file diffs & test execution',
    prompt: 'Add rate-limiting middleware with sliding window counters to /api/v1/completions.',
    response: `--- a/src/middleware/rateLimit.ts
+++ b/src/middleware/rateLimit.ts
@@ -8,6 +8,11 @@ export async function checkQuota(keyId: string) {
+  const now = Date.now();
+  const count = await store.incrementWindow(keyId, now, 60_000);
+  if (count > tierLimit(keyId)) {
+    return { allowed: false, retryAfter: 12 };
+  }
   return { allowed: true };
 }`,
    latency: '0.24 s TTFT · 188 tok/s',
  },
};

export function HomeInteractivePreview() {
  const [active, setActive] = useState<PreviewKey>('larp-1');
  const current = PREVIEWS[active];

  return (
    <section className="glass-panel p-7 sm:p-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-lg font-medium text-white tracking-tight">{current.title}</h2>
          <p className="text-sm text-[#9a9a9a] mt-1">{current.subtitle}</p>
        </div>

        <div className="metal-tab-group" role="tablist" aria-label="Interactive model preview">
          <button
            type="button"
            role="tab"
            aria-selected={active === 'larp-1'}
            onClick={() => setActive('larp-1')}
            className={`metal-tab ${active === 'larp-1' ? 'is-active' : ''}`}
          >
            Larp 1
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={active === 'larp-1-coder'}
            onClick={() => setActive('larp-1-coder')}
            className={`metal-tab ${active === 'larp-1-coder' ? 'is-active' : ''}`}
          >
            Larp 1 Coder
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
        <div className="glass-well overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 text-xs text-[#9a9a9a]">
            <span className="flex items-center gap-2">
              <Terminal className="w-3.5 h-3.5 text-white/70" />
              Prompt
            </span>
            <span className="font-mono text-white/60">{active}</span>
          </div>
          <div className="p-5 text-sm leading-relaxed text-[#e5e5e5]">{current.prompt}</div>
        </div>

        <div className="glass-well overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 text-xs text-[#9a9a9a]">
            <span>Model Output</span>
            <span className="tabular-nums text-white/60">{current.latency}</span>
          </div>
          <pre className="p-5 text-xs leading-relaxed text-[#d8d8d8] overflow-x-auto">
            <code>{current.response}</code>
          </pre>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#9a9a9a]">
        <span>Switch tabs above to compare Larp 1 and Larp 1 Coder output formats.</span>
        <div className="flex items-center gap-4">
          <Link href={ROUTE_PATHS.models} className="text-white/85 hover:text-white transition-colors">
            Full benchmarks →
          </Link>
          <a
            href={CHAT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-white hover:opacity-80 transition-opacity"
          >
            Open in chat.mindlarp.com →
          </a>
        </div>
      </div>
    </section>
  );
}
