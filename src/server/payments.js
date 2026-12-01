import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import { plans } from '../content.js';
import { isSubscriptionActive as isPlanSubscriptionActive } from './plans.js';
import { getStore } from './store.js';

const plategaMethods = new Set([2, 11]);
const rollyPayMethods = new Set(['sbp', 'card', 'intl_card']);

function equalSecret(actual, expected) {
  if (!actual || !expected) return false;
  const left = Buffer.from(String(actual));
  const right = Buffer.from(String(expected));
  return left.length === right.length && timingSafeEqual(left, right);
}

function safeCheckoutUrl(value, provider) {
  try {
    const url = new URL(value);
    const allowed = provider === 'platega' ? ['pay.platega.io'] : ['pay.rollypay.io'];
    return url.protocol === 'https:' && allowed.includes(url.hostname) ? url.toString() : '';
  } catch {
    return '';
  }
}

export function paymentProviderStatus(env = process.env) {
  return {
    platega: Boolean(env.PLATEGA_MERCHANT_ID && env.PLATEGA_SECRET),
    rollypay: Boolean(env.ROLLYPAY_API_KEY && env.ROLLYPAY_SIGNING_SECRET),
    alipay: false,
    wechatPay: false,
  };
}

export function anyPaymentProviderConfigured(env = process.env) {
  const providers = paymentProviderStatus(env);
  return providers.platega || providers.rollypay;
}

export function isSubscriptionActive(billing, now = Date.now()) {
  return isPlanSubscriptionActive(billing, now);
}

async function savePendingPayment({ userId, provider, plan, orderId }) {
  const store = await getStore();
  await store.update(data => {
    const user = data.users.find(item => item.id === userId);
    if (!user) throw new Error('Cannot create checkout for missing user');
    const billing = user.billing || {};
    const cutoff = Date.now() - 24 * 60 * 60 * 1000;
    const pendingPayments = (billing.pendingPayments || []).filter(
      item => Date.parse(item.createdAt) > cutoff,
    );
    pendingPayments.push({
      orderId,
      provider,
      planId: plan.id,
      amount: plan.rubPrice,
      currency: 'RUB',
      createdAt: new Date().toISOString(),
    });
    user.billing = { ...billing, pendingPayments: pendingPayments.slice(-20) };
  });
}

export async function createCheckout({ provider, user, plan, origin }) {
  const orderId = randomUUID();
  const payload = Buffer.from(
    JSON.stringify({ userId: user.id, planId: plan.id, orderId }),
  ).toString('base64url');
  const publicOrigin = (process.env.PUBLIC_URL || origin).replace(/\/$/, '');
  const successUrl = `${publicOrigin}/console/billing?payment=success`;
  const cancelUrl = `${publicOrigin}/console/billing?payment=cancelled`;

  if (provider === 'platega') {
    const merchantId = process.env.PLATEGA_MERCHANT_ID;
    const secret = process.env.PLATEGA_SECRET;
    const method = Number(process.env.PLATEGA_PAYMENT_METHOD || '11');
    if (!merchantId || !secret || !plategaMethods.has(method))
      throw new Error('Platega is not configured for an allowed payment method.');
    await savePendingPayment({ userId: user.id, provider, plan, orderId });
    const response = await fetch('https://app.platega.io/transaction/process', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-MerchantId': merchantId,
        'X-Secret': secret,
      },
      body: JSON.stringify({
        paymentMethod: method,
        paymentDetails: { amount: plan.rubPrice, currency: 'RUB' },
        description: `MindLarp ${plan.name} plan`,
        return: successUrl,
        failedUrl: cancelUrl,
        payload,
        metadata: { user_email: user.email, userId: user.id, userName: user.displayName },
      }),
      signal: AbortSignal.timeout(15000),
    });
    const data = await response.json().catch(() => ({}));
    const url = safeCheckoutUrl(data.redirect, 'platega');
    if (!response.ok || !url || !data.transactionId)
      throw new Error('Platega did not create a valid checkout session.');
    return { provider, paymentId: data.transactionId, url };
  }

  if (provider === 'rollypay') {
    const apiKey = process.env.ROLLYPAY_API_KEY;
    const method = process.env.ROLLYPAY_PAYMENT_METHOD || 'card';
    if (!apiKey || !rollyPayMethods.has(method))
      throw new Error('RollyPay is not configured for an allowed payment method.');
    await savePendingPayment({ userId: user.id, provider, plan, orderId });
    const response = await fetch('https://rollypay.io/api/v1/payments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-API-Key': apiKey, 'X-Nonce': randomUUID() },
      body: JSON.stringify({
        amount: plan.rubPrice.toFixed(2),
        payment_currency: 'RUB',
        payment_method: method,
        order_id: encodeRollyPayOrderId({ userId: user.id, planId: plan.id, orderId }),
        description: `MindLarp ${plan.name} plan`,
        success_redirect_url: successUrl,
        fail_redirect_url: cancelUrl,
        metadata: { userId: user.id, planId: plan.id, orderId },
      }),
      signal: AbortSignal.timeout(15000),
    });
    const data = await response.json().catch(() => ({}));
    const url = safeCheckoutUrl(data.pay_url, 'rollypay');
    if (!response.ok || !url || !data.payment_id)
      throw new Error('RollyPay did not create a valid checkout session.');
    return { provider, paymentId: data.payment_id, url };
  }

  throw new Error('Unsupported payment provider.');
}

export async function verifyPlategaCallback(request, rawBody) {
  return (
    equalSecret(request.headers.get('x-merchantid'), process.env.PLATEGA_MERCHANT_ID) &&
    equalSecret(request.headers.get('x-secret'), process.env.PLATEGA_SECRET)
  );
}

export function verifyRollyPayCallback(rawBody, timestamp, signature, secret, now = Date.now()) {
  if (!timestamp || !signature || !secret || !/^\d+$/.test(timestamp)) return false;
  const timestampMs = Number(timestamp) * 1000;
  if (!Number.isFinite(timestampMs) || Math.abs(now - timestampMs) > 5 * 60 * 1000) return false;
  const expected = createHmac('sha256', secret).update(`${timestamp}.${rawBody}`).digest('hex');
  return equalSecret(signature.toLowerCase(), expected);
}

export function encodeRollyPayOrderId({ userId, planId, orderId }) {
  return `ml_${userId}_${planId}_${orderId}`;
}

export function decodeRollyPayOrderId(value) {
  const match = /^ml_([0-9a-f-]{36})_(pro|plus|studio)_([0-9a-f-]{36})$/i.exec(String(value || ''));
  if (!match) return null;
  return { userId: match[1], planId: match[2].toLowerCase(), orderId: match[3] };
}

export function decodePaymentPayload(value) {
  try {
    const decoded = JSON.parse(Buffer.from(value, 'base64url').toString('utf8'));
    if (
      typeof decoded.userId !== 'string' ||
      typeof decoded.planId !== 'string' ||
      typeof decoded.orderId !== 'string'
    )
      return null;
    return decoded;
  } catch {
    return null;
  }
}

export async function activatePaidPlan({
  provider,
  paymentId,
  eventId,
  orderId,
  userId,
  planId,
  amount,
  currency,
  test = false,
}) {
  if (test || currency !== 'RUB' || !paymentId || !eventId || !orderId) return false;
  const plan = plans.find(item => item.id === planId);
  if (
    !plan ||
    !Number.isFinite(Number(amount)) ||
    Math.round(Number(amount) * 100) !== plan.rubPrice * 100
  )
    return false;
  const store = await getStore();
  const user = store.data.users.find(item => item.id === userId);
  if (!user) return false;
  const eventKey = `${provider}:${eventId}`;
  let activated = false;
  await store.update(data => {
    const stored = data.users.find(item => item.id === userId);
    if (!stored) return;
    const billing = stored.billing || {};
    const processed = billing.processedPaymentEvents || [];
    if (processed.includes(eventKey) || billing.providerPaymentId === String(paymentId)) return;
    const cutoff = Date.now() - 24 * 60 * 60 * 1000;
    const pendingPayments = billing.pendingPayments || [];
    const pendingOrder = pendingPayments.find(
      item =>
        item.orderId === orderId &&
        item.provider === provider &&
        item.planId === plan.id &&
        item.amount === plan.rubPrice &&
        item.currency === currency &&
        Date.parse(item.createdAt) > cutoff,
    );
    if (!pendingOrder) return;
    const remainingPendingPayments = pendingPayments.filter(item => item.orderId !== orderId);
    const currentEnd = Date.parse(billing.currentPeriodEnd || '') || 0;
    const periodStart = Math.max(Date.now(), currentEnd);
    const periodEnd = new Date(periodStart + 30 * 24 * 60 * 60 * 1000).toISOString();
    stored.billing = {
      ...billing,
      pendingPayments: remainingPendingPayments,
      provider,
      providerPaymentId: String(paymentId),
      planId: plan.id,
      priceId: plan.id,
      status: 'active',
      currentPeriodEnd: periodEnd,
      lastPaymentAt: new Date().toISOString(),
      processedPaymentEvents: [eventKey, ...processed],
    };
    activated = true;
  });
  return activated;
}
