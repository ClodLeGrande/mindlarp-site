import test from 'node:test';
import assert from 'node:assert/strict';
import { createHostedPaymentAdapter } from '../src/server/payment-methods/hosted-adapter.js';

test('hosted adapter requires official provider implementations before checkout', async () => {
  const adapter = createHostedPaymentAdapter({
    provider: 'alipay',
    allowedCheckoutHosts: ['checkout.example.com'],
  });
  await assert.rejects(
    adapter.createCheckout({}),
    /merchant API adapter is not configured/,
  );
  await assert.rejects(
    adapter.verifyNotification({}),
    /webhook verifier is not configured/,
  );
});

test('hosted adapter enforces HTTPS and exact checkout host allowlist', async () => {
  const adapter = createHostedPaymentAdapter({
    provider: 'wechatpay',
    allowedCheckoutHosts: ['pay.example.com'],
    createSession: async () => ({
      paymentId: 'payment_123',
      checkoutUrl: 'https://pay.example.com/checkout/123',
    }),
    verifyNotification: async () => ({
      verified: true,
      payment: { paymentId: 'payment_123', status: 'paid' },
    }),
  });
  assert.deepEqual(await adapter.createCheckout({}), {
    provider: 'wechatpay',
    paymentId: 'payment_123',
    url: 'https://pay.example.com/checkout/123',
  });
  assert.deepEqual(await adapter.verifyNotification({}), {
    paymentId: 'payment_123',
    status: 'paid',
  });
});

test('hosted adapter rejects unsafe or unapproved checkout URLs', async () => {
  for (const checkoutUrl of [
    'http://pay.example.com/checkout',
    'https://evil.example/checkout',
    'https://user:pass@pay.example.com/checkout',
  ]) {
    const adapter = createHostedPaymentAdapter({
      provider: 'alipay',
      allowedCheckoutHosts: ['pay.example.com'],
      createSession: async () => ({ paymentId: 'id', checkoutUrl }),
    });
    await assert.rejects(adapter.createCheckout({}), /checkout URL outside its allowlist/);
  }
  const missingPaymentId = createHostedPaymentAdapter({
    provider: 'alipay',
    allowedCheckoutHosts: ['pay.example.com'],
    createSession: async () => ({ checkoutUrl: 'https://pay.example.com/checkout' }),
  });
  await assert.rejects(missingPaymentId.createCheckout({}), /payment reference/);
});
