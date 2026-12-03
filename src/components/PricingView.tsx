'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { ArrowUpRight, Check, CreditCard, MessageCircle, Wallet, X, type LucideIcon } from 'lucide-react';
import { CHAT_URL, ROUTE_PATHS } from '@/types';

type PaymentMethodId = 'rollypay' | 'wechatpay' | 'alipay';

const PAYMENT_METHODS: Array<{ id: PaymentMethodId; label: string; icon: LucideIcon }> = [
  { id: 'rollypay', label: 'RollyPay', icon: CreditCard },
  { id: 'wechatpay', label: 'WeChat Pay', icon: MessageCircle },
  { id: 'alipay', label: 'Alipay', icon: Wallet },
];

interface SubscriptionPlan {
  id: 'free' | 'pro' | 'team' | 'enterprise';
  name: string;
  tagline: string;
  usdPrice: string;
  rubPrice: string;
  unit: string;
  featured?: boolean;
  ctaLabel: string;
  features: string[];
}

const PLANS: SubscriptionPlan[] = [
  {
    id: 'free',
    name: 'Free',
    tagline: 'Try Larp 1 directly in MindLarp Chat',
    usdPrice: '$0',
    rubPrice: '0 ₽',
    unit: 'forever',
    ctaLabel: 'Start Chat',
    features: [
      'Access to Larp 1 on chat.mindlarp.com',
      '50 messages per day',
      '32K active context window',
      'Standard response queue',
    ],
  },
  {
    id: 'pro',
    name: 'Pro',
    tagline: 'Full Larp 1 & Larp 1 Coder for builders',
    usdPrice: '$19',
    rubPrice: '1600 ₽',
    unit: '/ month',
    featured: true,
    ctaLabel: 'Subscribe to Pro',
    features: [
      'Unlimited Larp 1 & Larp 1 Coder chat sessions',
      'Full 256K & 512K context windows',
      'Repository upload, diff & CLI agent tools',
      '$10 monthly API credit included',
    ],
  },
  {
    id: 'team',
    name: 'Team',
    tagline: 'Shared workspaces & engineering velocity',
    usdPrice: '$79',
    rubPrice: '6600 ₽',
    unit: '/ seat / month',
    ctaLabel: 'Start Team Plan',
    features: [
      'Everything in Pro for every seat',
      'Shared prompt & codebase indexing pools',
      'Centralized API keys & usage analytics',
      'Zero training on team data by default',
    ],
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    tagline: 'Dedicated clusters & custom compliance',
    usdPrice: '$199',
    rubPrice: '16600 ₽',
    unit: '/ month',
    ctaLabel: 'Subscribe to Enterprise',
    features: [
      'Dedicated inference capacity & 99.99% SLA',
      'SAML SSO, SCIM provisioning & audit logs',
      'Zero data retention & VPC peering',
      'Custom fine-tuning for Larp 1 Coder',
    ],
  },
];

export function PricingView() {
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan | null>(null);
  const [email, setEmail] = useState('');
  const [orgName, setOrgName] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>('rollypay');
  const [formError, setFormError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const openCheckout = (plan: SubscriptionPlan) => {
    setSelectedPlan(plan);
    setPaymentMethod('rollypay');
    setFormError('');
    setSubmitted(false);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setFormError('Please enter a valid work or personal email address.');
      return;
    }
    setFormError('');
    setSubmitted(true);
  };

  return (
    <main className="subpage-main">
      <section className="subpage-hero">
        <div className="badge appear appear--pop" style={{ ['--d' as string]: '0.05s' }}>
          <CreditCard className="w-4 h-4 text-white" />
          <span>Pricing &amp; Subscriptions</span>
        </div>

        <h1 className="subpage-title max-w-3xl text-balance">
          Predictable plans for <em>chat</em> and <em>API</em>.
        </h1>

        <p className="lede">
          Start free on chat.mindlarp.com or unlock full 512K context windows for Larp 1 Coder and pay-as-you-go API throughput.
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-4">
          <Link
            href={ROUTE_PATHS.docs}
            className="text-sm text-[#9a9a9a] hover:text-white transition-colors"
          >
            Read API rate limits →
          </Link>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 mb-12 items-stretch">
        {PLANS.map((plan) => {
          return (
            <div
              key={plan.id}
              className={`glass-panel glass-panel-interactive p-7 flex flex-col justify-between gap-6 ${
                plan.featured ? 'glass-panel-featured' : ''
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <h2 className="text-lg font-medium text-white tracking-tight">{plan.name}</h2>
                  {plan.featured && <span className="text-xs text-[#d8d8d8]">Most popular</span>}
                </div>
                <p className="text-xs text-[#9a9a9a] min-h-[34px] leading-relaxed">{plan.tagline}</p>

                <div className="mt-5 mb-6">
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-4xl font-medium text-white tracking-tight tabular-nums">
                      {plan.usdPrice}
                    </span>
                    <span className="text-xs text-[#9a9a9a]">{plan.unit}</span>
                  </div>
                  <div className="mt-1.5 text-xs text-[#9a9a9a] tabular-nums">
                    {plan.rubPrice} {plan.unit}
                  </div>
                </div>

                <div className="hairline-divider mb-5" />

                <ul className="space-y-3 text-sm text-[#d8d8d8]">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-white/80 shrink-0 mt-0.5" />
                      <span className="text-[13px] leading-snug text-[#d8d8d8]">{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {plan.id === 'free' ? (
                <a
                  href={CHAT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-ghost hero-ghost w-full"
                >
                  <span>{plan.ctaLabel}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => openCheckout(plan)}
                  className={plan.featured ? 'btn btn-solid w-full' : 'btn btn-ghost hero-ghost w-full'}
                >
                  {plan.ctaLabel}
                </button>
              )}
            </div>
          );
        })}
      </section>

      <section className="glass-panel p-7 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-lg font-medium text-white tracking-tight">API Pay-As-You-Go Token Rates</h2>
            <p className="text-sm text-[#9a9a9a] mt-1">
              Billed per 1 million tokens. Automatic 75% discount on cached prefix tokens.
            </p>
          </div>
          <a href={CHAT_URL} target="_blank" rel="noopener noreferrer" className="btn btn-solid">
            Start Chat
            <ArrowUpRight className="w-4 h-4" />
          </a>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-white/12 text-[#9a9a9a] text-xs">
                <th className="py-3.5 pr-4 font-medium">Model</th>
                <th className="py-3.5 px-4 font-medium">Input / 1M</th>
                <th className="py-3.5 px-4 font-medium">Cached Input / 1M</th>
                <th className="py-3.5 px-4 font-medium">Output / 1M</th>
                <th className="py-3.5 pl-4 font-medium">Context Window</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10 text-[#d8d8d8] tabular-nums">
              <tr className="hover:bg-white/[0.025] transition-colors">
                <td className="py-4 pr-4">
                  <div className="text-white font-medium">Larp 1</div>
                  <div className="font-mono text-xs text-[#9a9a9a]">larp-1</div>
                </td>
                <td className="py-4 px-4">$2.00</td>
                <td className="py-4 px-4">$0.50</td>
                <td className="py-4 px-4">$8.00</td>
                <td className="py-4 pl-4">256,000 tokens</td>
              </tr>
              <tr className="hover:bg-white/[0.025] transition-colors">
                <td className="py-4 pr-4">
                  <div className="text-white font-medium">Larp 1 Coder</div>
                  <div className="font-mono text-xs text-[#9a9a9a]">larp-1-coder</div>
                </td>
                <td className="py-4 px-4">$2.50</td>
                <td className="py-4 px-4">$0.62</td>
                <td className="py-4 px-4">$10.00</td>
                <td className="py-4 pl-4">512,000 tokens</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {selectedPlan && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/75 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="plan-modal-title"
        >
          <div className="glass-panel glass-panel-featured w-full max-w-md p-6">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <h3 id="plan-modal-title" className="text-lg font-medium text-white">
                  {selectedPlan.name} Subscription
                </h3>
                <p className="text-xs text-[#9a9a9a] mt-0.5">
                  {`${selectedPlan.usdPrice} · ${selectedPlan.rubPrice} ${selectedPlan.unit} · monthly billing`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPlan(null)}
                aria-label="Close modal"
                className="w-8 h-8 rounded-md border border-white/15 bg-white/5 flex items-center justify-center text-white/80 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {submitted ? (
              <div className="space-y-4 py-2">
                <div className="rounded-lg border border-white/15 bg-black/50 p-4 text-sm text-[#d8d8d8] leading-relaxed">
                  Activation link for <span className="text-white font-medium">{selectedPlan.name}</span> has been prepared for{' '}
                  <span className="text-white font-medium">{email}</span> with payment via{' '}
                  <span className="text-white font-medium">
                    {(PAYMENT_METHODS.find((method) => method.id === paymentMethod) ?? PAYMENT_METHODS[0]).label}
                  </span>
                  . You can launch MindLarp Chat immediately while billing finalizes.
                </div>
                <div className="flex items-center gap-3">
                  <a href={CHAT_URL} target="_blank" rel="noopener noreferrer" className="btn btn-solid flex-1">
                    Open chat.mindlarp.com
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                  <button type="button" onClick={() => setSelectedPlan(null)} className="btn btn-ghost">
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="sub-email" className="block text-xs text-[#9a9a9a] mb-1.5">
                    Account Email
                  </label>
                  <input
                    id="sub-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="w-full h-10 px-3 rounded-md border border-white/20 bg-black/65 text-sm text-white placeholder:text-white/35"
                  />
                </div>

                {(selectedPlan.id === 'team' || selectedPlan.id === 'enterprise') && (
                  <div>
                    <label htmlFor="sub-org" className="block text-xs text-[#9a9a9a] mb-1.5">
                      Organization Name
                    </label>
                    <input
                      id="sub-org"
                      type="text"
                      value={orgName}
                      onChange={(e) => setOrgName(e.target.value)}
                      placeholder="Acme Engineering"
                      className="w-full h-10 px-3 rounded-md border border-white/20 bg-black/65 text-sm text-white placeholder:text-white/35"
                    />
                  </div>
                )}

                <div>
                  <span id="sub-payment-label" className="block text-xs text-[#9a9a9a] mb-1.5">
                    Payment Method
                  </span>
                  <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-labelledby="sub-payment-label">
                    {PAYMENT_METHODS.map((method) => {
                      const isSelected = paymentMethod === method.id;
                      return (
                        <button
                          key={method.id}
                          type="button"
                          role="radio"
                          aria-checked={isSelected}
                          onClick={() => setPaymentMethod(method.id)}
                          className={`h-16 rounded-md border flex flex-col items-center justify-center gap-1.5 text-xs transition-colors cursor-pointer ${
                            isSelected
                              ? 'border-white/60 bg-white/10 text-white'
                              : 'border-white/15 bg-black/40 text-[#9a9a9a] hover:text-white hover:border-white/30'
                          }`}
                        >
                          <method.icon className="w-4 h-4" />
                          <span>{method.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {formError && <p className="text-xs text-red-400">{formError}</p>}

                <div className="flex items-center gap-3 pt-1">
                  <button type="submit" className="btn btn-solid flex-1">
                    Continue to Activation
                  </button>
                  <button type="button" onClick={() => setSelectedPlan(null)} className="btn btn-ghost">
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
