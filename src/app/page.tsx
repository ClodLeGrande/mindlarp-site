import Link from 'next/link';
import { ArrowUpRight, Check, Code2, Cpu, Layers, Shield, Zap } from 'lucide-react';
import { HomeInteractivePreview } from '@/components/HomeInteractivePreview';
import { CHAT_URL, ROUTE_PATHS } from '@/types';

export default function HomePage() {
  return (
    <div>
      {/* Above-the-fold single-viewport hero & stats */}
      <div className="home-fold">
        <main className="hero" id="top">
          <div className="hero-copy">
            <div className="badge appear appear--pop" style={{ ['--d' as string]: '0.06s' }}>
              <svg className="badge-star" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 2.6C12.55 2.6 12.88 3.15 13.08 4.7c.62 4.7 1.52 5.6 6.22 6.22 1.55.2 2.1.53 2.1 1.08s-.55.88-2.1 1.08c-4.7.62-5.6 1.52-6.22 6.22-.2 1.55-.53 2.1-1.08 2.1s-.88-.55-1.08-2.1c-.62-4.7-1.52-5.6-6.22-6.22C3.15 12.88 2.6 12.55 2.6 12s.55-.88 2.1-1.08c4.7-.62 5.6-1.52 6.22-6.22C11.12 3.15 11.45 2.6 12 2.6Z" />
              </svg>
              <span>MindLarp Intelligence Suite</span>
            </div>

            <h1>
              <span className="headline-line">
                <span className="headline-inner appear appear--mask" style={{ ['--d' as string]: '0.12s' }}>
                  Meet <em>Larp 1</em> &amp; <em>Larp 1 Coder</em>
                </span>
              </span>
              <span className="headline-line">
                <span className="headline-inner appear appear--mask" style={{ ['--d' as string]: '0.18s' }}>
                  built for real work.
                </span>
              </span>
            </h1>

            <p className="lede appear appear--soft" style={{ ['--d' as string]: '0.24s' }}>
              Deploy adaptive reasoning with Larp 1 and repository-scale engineering with Larp 1 Coder across chat and API.
            </p>

            <div className="hero-actions">
              <a
                href={CHAT_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-solid appear appear--btn"
                style={{ ['--d' as string]: '0.28s' }}
              >
                Start Chat
              </a>
              <Link
                href={ROUTE_PATHS.models}
                className="btn btn-ghost hero-ghost appear appear--side"
                style={{ ['--d' as string]: '0.32s' }}
              >
                Explore Models
              </Link>
            </div>
          </div>
        </main>

        <section className="stats" aria-label="Key capabilities">
          <div className="stat appear appear--stat" style={{ ['--d' as string]: '0.30s' }}>
            <svg className="stat-icon" viewBox="0 0 24 24" aria-hidden="true">
              <defs>
                <linearGradient id="pill-left" x1="3" y1="2" x2="14" y2="22" gradientUnits="userSpaceOnUse">
                  <stop offset="0.38" stopColor="#ffffff" />
                  <stop offset="0.62" stopColor="#3a3a3a" />
                </linearGradient>
                <linearGradient id="pill-right" x1="3" y1="2" x2="14" y2="22" gradientUnits="userSpaceOnUse">
                  <stop offset="0.38" stopColor="#3a3a3a" />
                  <stop offset="0.62" stopColor="#ffffff" />
                </linearGradient>
              </defs>
              <rect x="3.4" y="2.6" width="7.2" height="18.8" rx="3.6" fill="url(#pill-left)" />
              <rect x="13.4" y="2.6" width="7.2" height="18.8" rx="3.6" fill="url(#pill-right)" />
              <rect x="9.2" y="10.9" width="5.6" height="2.2" rx="1.1" fill="#4a4a4a" />
            </svg>
            <span>Larp 1 · 256K reasoning context</span>
          </div>

          <div className="stat appear appear--stat" style={{ ['--d' as string]: '0.36s' }}>
            <svg className="stat-icon" viewBox="0 0 24 24" aria-hidden="true">
              <rect x="2.4" y="2.4" width="19.2" height="19.2" rx="6.2" fill="#ffffff" />
              <path
                d="M12 7.1v7.4"
                stroke="#111111"
                strokeWidth="1.85"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
              <path
                d="M8.15 12.35L12 16.2l3.85-3.85"
                stroke="#111111"
                strokeWidth="1.85"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
            </svg>
            <span>Larp 1 Coder · 512K codebase context</span>
          </div>

          <div className="stat appear appear--stat" style={{ ['--d' as string]: '0.42s' }}>
            <svg className="stat-icon stat-icon-wide" viewBox="0 0 40 22" aria-hidden="true">
              <circle cx="10.2" cy="11" r="9.2" fill="#2b2b2b" />
              <path d="M6.6 10.6L7.1 7.2L9.4 9.1Z" fill="#f4f4f4" />
              <path d="M13.8 10.6L13.3 7.2L11.0 9.1Z" fill="#f4f4f4" />
              <ellipse cx="10.2" cy="12.1" rx="4.15" ry="3.7" fill="#f4f4f4" />
              <circle cx="8.8" cy="11.8" r="0.7" fill="#1a1a1a" />
              <circle cx="11.6" cy="11.8" r="0.7" fill="#1a1a1a" />

              <circle cx="20.2" cy="11" r="9.2" fill="#ffffff" />
              <circle cx="17.8" cy="9.8" r="1.7" fill="#111111" />
              <circle cx="22.6" cy="9.8" r="1.7" fill="#111111" />
              <ellipse cx="20.2" cy="11.8" rx="1.2" ry="0.85" fill="#111111" />
              <path
                d="M17.9 13.7c.7.95 1.5 1.35 2.3 1.35s1.6-.4 2.3-1.35"
                stroke="#111111"
                strokeWidth="1.2"
                strokeLinecap="round"
                fill="none"
              />

              <circle cx="30.2" cy="11" r="9.2" fill="#f26b1d" />
              <text
                x="30.2"
                y="15.1"
                fontSize="12.5"
                fontWeight="700"
                fontFamily="Inter, system-ui, -apple-system, sans-serif"
                fill="#ffffff"
                textAnchor="middle"
              >
                e
              </text>
            </svg>
            <span>chat.mindlarp.com · Instant web &amp; API access</span>
          </div>
        </section>
      </div>

      {/* Below-the-fold details */}
      <div className="subpage-main space-y-12">
        <section>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-7">
            <div>
              <h2 className="text-2xl sm:text-3xl font-medium text-white tracking-tight">
                Two specialized models, one unified workspace.
              </h2>
              <p className="text-sm sm:text-[15px] text-[#9a9a9a] mt-2 max-w-2xl leading-relaxed">
                Switch seamlessly between general operational reasoning and repository-scale software engineering inside MindLarp Chat or over a single API endpoint.
              </p>
            </div>
            <Link href={ROUTE_PATHS.models} className="btn btn-ghost shrink-0">
              Compare Full Specs
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="glass-panel glass-panel-interactive p-7 sm:p-8 flex flex-col justify-between gap-6">
              <div>
                <div className="flex items-center justify-between gap-4 mb-4">
                  <div className="flex items-center gap-3">
                    <span className="w-9 h-9 rounded-lg border border-white/15 bg-white/5 flex items-center justify-center text-white">
                      <Cpu className="w-4 h-4" />
                    </span>
                    <div>
                      <h3 className="text-xl font-medium text-white tracking-tight">Larp 1</h3>
                      <p className="text-xs font-mono text-[#9a9a9a]">larp-1 · 256K context</p>
                    </div>
                  </div>
                  <span className="text-xs text-[#d8d8d8] tabular-nums">142 tok/s</span>
                </div>

                <p className="text-sm text-[#d8d8d8] leading-relaxed mb-5">
                  Built for multi-step analysis, operational planning, structured JSON extraction, and complex document synthesis.
                </p>

                <ul className="space-y-2.5 text-sm text-[#9a9a9a]">
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-white/80 shrink-0 mt-0.5" />
                    <span>
                      Adaptive reasoning depth (<code className="text-white/85">low</code>,{' '}
                      <code className="text-white/85">medium</code>, <code className="text-white/85">high</code>)
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-white/80 shrink-0 mt-0.5" />
                    <span>98.7% recall across 256,000-token operational briefs</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-white/80 shrink-0 mt-0.5" />
                    <span>Parallel function calling with strict schema guarantees</span>
                  </li>
                </ul>
              </div>

              <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-[#9a9a9a] tabular-nums">$2.00 / 1M input · $8.00 / 1M output</span>
                <a
                  href={CHAT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-solid"
                  style={{ height: '36px', padding: '0 14px', fontSize: '13px' }}
                >
                  Try Larp 1
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            <div className="glass-panel glass-panel-featured glass-panel-interactive p-7 sm:p-8 flex flex-col justify-between gap-6">
              <div>
                <div className="flex items-center justify-between gap-4 mb-4">
                  <div className="flex items-center gap-3">
                    <span className="w-9 h-9 rounded-lg border border-white/20 bg-white/10 flex items-center justify-center text-white">
                      <Code2 className="w-4 h-4" />
                    </span>
                    <div>
                      <h3 className="text-xl font-medium text-white tracking-tight">Larp 1 Coder</h3>
                      <p className="text-xs font-mono text-[#9a9a9a]">larp-1-coder · 512K context</p>
                    </div>
                  </div>
                  <span className="text-xs text-[#d8d8d8] tabular-nums">188 tok/s</span>
                </div>

                <p className="text-sm text-[#d8d8d8] leading-relaxed mb-5">
                  Trained specifically for codebase-wide refactoring, clean unified diffs, automated test repair, and terminal tool loops.
                </p>

                <ul className="space-y-2.5 text-sm text-[#9a9a9a]">
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-white/85 shrink-0 mt-0.5" />
                    <span>72.6% on SWE-bench Verified with 0.24 s median first token</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-white/85 shrink-0 mt-0.5" />
                    <span>512K context window holds entire repositories and test suites</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-white/85 shrink-0 mt-0.5" />
                    <span>Native IDE, CLI, and CI pipeline patch generation</span>
                  </li>
                </ul>
              </div>

              <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-[#9a9a9a] tabular-nums">$2.50 / 1M input · $10.00 / 1M output</span>
                <a
                  href={CHAT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-solid"
                  style={{ height: '36px', padding: '0 14px', fontSize: '13px' }}
                >
                  Try Larp 1 Coder
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </section>

        <HomeInteractivePreview />

        <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="glass-panel p-6 sm:p-7 space-y-3">
            <div className="w-9 h-9 rounded-lg border border-white/12 bg-white/5 flex items-center justify-center text-white">
              <Layers className="w-4 h-4" />
            </div>
            <h3 className="text-base font-medium text-white">Drop-In OpenAI SDK</h3>
            <p className="text-sm text-[#9a9a9a] leading-relaxed">
              Point your existing TypeScript or Python client to{' '}
              <code className="text-white/85">api.mindlarp.com/v1</code> and swap model names without rewriting logic.
            </p>
          </div>

          <div className="glass-panel p-6 sm:p-7 space-y-3">
            <div className="w-9 h-9 rounded-lg border border-white/12 bg-white/5 flex items-center justify-center text-white">
              <Zap className="w-4 h-4" />
            </div>
            <h3 className="text-base font-medium text-white">75% Prefix Caching</h3>
            <p className="text-sm text-[#9a9a9a] leading-relaxed">
              Repeated system prompts and repository context prefixes are cached automatically, slashing latency and input token cost.
            </p>
          </div>

          <div className="glass-panel p-6 sm:p-7 space-y-3">
            <div className="w-9 h-9 rounded-lg border border-white/12 bg-white/5 flex items-center justify-center text-white">
              <Shield className="w-4 h-4" />
            </div>
            <h3 className="text-base font-medium text-white">Zero Training on API Data</h3>
            <p className="text-sm text-[#9a9a9a] leading-relaxed">
              Your proprietary codebases and operational logs stay isolated with TLS 1.3 transport encryption and strict retention controls.
            </p>
          </div>
        </section>

        <section className="glass-panel glass-panel-featured p-7 sm:p-9 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <h2 className="text-2xl font-medium text-white tracking-tight">
              Start building with MindLarp today.
            </h2>
            <p className="text-sm text-[#9a9a9a] mt-1.5 max-w-xl">
              Launch an instant session in MindLarp Chat or explore the API documentation and subscription plans.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a href={CHAT_URL} target="_blank" rel="noopener noreferrer" className="btn btn-solid">
              Start Chat
              <ArrowUpRight className="w-4 h-4" />
            </a>
            <Link href={ROUTE_PATHS.docs} className="btn btn-ghost hero-ghost">
              Documentation
            </Link>
            <Link href={ROUTE_PATHS.pricing} className="btn btn-ghost hero-ghost">
              Pricing
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
