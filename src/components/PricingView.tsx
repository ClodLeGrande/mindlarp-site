'use client';

import Link from 'next/link';
import { ArrowUpRight, Check, CreditCard } from 'lucide-react';
import { CHAT_URL, ROUTE_PATHS } from '@/types';

interface SubscriptionPlan {
  id: 'free' | 'pro' | 'plus' | 'studio';
  name: string;
  tagline: string;
  usdPrice: string;
  rubPrice: string;
  unit: string;
  dailyLimit: string;
  featured?: boolean;
  ctaLabel: string;
  features: string[];
}

const PLANS: SubscriptionPlan[] = [
  {
    id: 'free',
    name: 'Free',
    tagline: 'Explore MindLarp Chat at no cost',
    usdPrice: '$0',
    rubPrice: '0 ₽',
    unit: 'forever',
    dailyLimit: '50 requests / day',
    ctaLabel: 'Start Chat',
    features: ['Larp 1 chat access', '32K context window', 'Standard response queue', 'Projects and chat history'],
  },
  {
    id: 'pro',
    name: 'Pro',
    tagline: 'More room for individual builders',
    usdPrice: '$19',
    rubPrice: '1 600 ₽',
    unit: '/ month',
    dailyLimit: '500 requests / day',
    featured: true,
    ctaLabel: 'Payment coming soon',
    features: ['Larp 1 and Larp 1 Coder', 'Extended context windows', 'Projects and coding tools', 'API keys and usage overview'],
  },
  {
    id: 'plus',
    name: 'Plus',
    tagline: 'Higher limits for intensive workflows',
    usdPrice: '$79',
    rubPrice: '6 600 ₽',
    unit: '/ month',
    dailyLimit: '2,500 requests / day',
    ctaLabel: 'Payment coming soon',
    features: ['Everything in Pro', 'Higher daily request allowance', 'Shared project workflows', 'Expanded usage analytics'],
  },
  {
    id: 'studio',
    name: 'Studio',
    tagline: 'The highest published MindLarp plan',
    usdPrice: '$199',
    rubPrice: '16 600 ₽',
    unit: '/ month',
    dailyLimit: '10,000 requests / day',
    ctaLabel: 'Payment coming soon',
    features: ['Everything in Plus', 'Highest published daily limits', 'Centralized workspace settings', 'Priority support channel when available'],
  },
];

export function PricingView() {
  return (
    <main className="subpage-main">
      <section className="subpage-hero">
        <div className="badge appear appear--pop" style={{ ['--d' as string]: '0.05s' }}>
          <CreditCard className="w-4 h-4 text-white" />
          <span>Pricing &amp; Subscriptions</span>
        </div>
        <h1 className="subpage-title max-w-3xl text-balance">
          Clear plans for <em>chat</em> and <em>API</em>.
        </h1>
        <p className="lede">
          Start for free, then choose a monthly plan based on the amount of work you need to run.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <Link href={ROUTE_PATHS.docs} className="text-sm text-[#9a9a9a] hover:text-white transition-colors">
            Read API documentation →
          </Link>
          <Link href="/legal/offer" className="text-sm text-[#9a9a9a] hover:text-white transition-colors">
            Public offer →
          </Link>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 mb-8 items-stretch">
        {PLANS.map((plan) => (
          <article key={plan.id} className={`glass-panel glass-panel-interactive p-7 flex flex-col justify-between gap-6 ${plan.featured ? 'glass-panel-featured' : ''}`}>
            <div>
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <h2 className="text-lg font-medium text-white tracking-tight">{plan.name}</h2>
                {plan.featured && <span className="text-xs text-[#d8d8d8]">Popular</span>}
              </div>
              <p className="text-xs text-[#9a9a9a] min-h-[34px] leading-relaxed">{plan.tagline}</p>
              <div className="mt-5 mb-6">
                <div className="flex items-baseline gap-1.5">
                  <span className="text-4xl font-medium text-white tracking-tight tabular-nums">{plan.usdPrice}</span>
                  <span className="text-xs text-[#9a9a9a]">{plan.unit}</span>
                </div>
                <div className="mt-1.5 text-xs text-[#9a9a9a] tabular-nums">{plan.rubPrice} {plan.unit}</div>
                <p className="mt-3 text-xs text-[#d8d8d8]">{plan.dailyLimit}</p>
              </div>
              <div className="hairline-divider mb-5" />
              <ul className="space-y-3 text-sm text-[#d8d8d8]">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-white/80 shrink-0 mt-0.5" />
                    <span className="text-[13px] leading-snug text-[#d8d8d8]">{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
            {plan.id === 'free' ? (
              <a href={CHAT_URL} target="_blank" rel="noopener noreferrer" className="btn btn-ghost hero-ghost w-full">
                <span>{plan.ctaLabel}</span><ArrowUpRight className="w-4 h-4" />
              </a>
            ) : (
              <button type="button" disabled aria-disabled="true" className="btn btn-ghost hero-ghost w-full opacity-60 cursor-not-allowed">
                {plan.ctaLabel}
              </button>
            )}
          </article>
        ))}
      </section>

      <p className="text-xs text-[#9a9a9a] leading-relaxed mb-10">
        Paid checkout is not active yet. No payment is collected from this page. Prices are monthly reference prices;
        the final charge currency and amount must be shown before a payment is confirmed. See the{' '}
        <Link href="/legal/offer" className="underline hover:text-white">Public Offer</Link> and{' '}
        <Link href="/legal/privacy" className="underline hover:text-white">Privacy Policy</Link>.
      </p>

      <section className="glass-panel p-7 sm:p-8">
        <h2 className="text-lg font-medium text-white tracking-tight mb-2">API usage</h2>
        <p className="text-sm text-[#9a9a9a]">
          API usage may be subject to separate token rates and account limits shown in the API documentation.
          A subscription does not imply unlimited API usage unless the relevant plan explicitly says so.
        </p>
        <div className="mt-5">
          <Link href={ROUTE_PATHS.docs} className="btn btn-solid">Open API docs <ArrowUpRight className="w-4 h-4" /></Link>
        </div>
      </section>
    </main>
  );
}
