import { plans } from '../content.js';

export function planForPriceId(planId) {
  return plans.find(plan => plan.id === planId) || null;
}

export function planDailyLimit(plan) {
  return Number(process.env[plan.limitEnv] || plan.dailyLimit);
}

export function isSubscriptionActive(billing, now = Date.now()) {
  if (!['active', 'trialing'].includes(billing?.status)) return false;
  return Boolean(billing.currentPeriodEnd && Date.parse(billing.currentPeriodEnd) > now);
}
