import test from 'node:test';
import assert from 'node:assert/strict';
import { paymentProviderStatus, decodePaymentPayload } from '../src/server/payments.js';
import { isSubscriptionActive, planForPriceId } from '../src/server/plans.js';

test('payment provider status requires complete server-side credential pairs', () => {
  assert.deepEqual(paymentProviderStatus({}), {
    platega: false,
    alipay: false,
    wechatPay: false,
  });
  assert.equal(paymentProviderStatus({ PLATEGA_MERCHANT_ID: 'merchant' }).platega, false);
  assert.equal(
    paymentProviderStatus({ PLATEGA_MERCHANT_ID: 'merchant', PLATEGA_SECRET: 'secret' }).platega,
    true,
  );
});

test('checkout payload is safely decoded and validated', () => {
  const valid = Buffer.from(
    JSON.stringify({ userId: 'user-id', planId: 'pro', orderId: 'order-id' }),
  ).toString('base64url');
  assert.deepEqual(decodePaymentPayload(valid), {
    userId: 'user-id',
    planId: 'pro',
    orderId: 'order-id',
  });
  assert.equal(decodePaymentPayload('not-json'), null);
  assert.equal(
    decodePaymentPayload(Buffer.from(JSON.stringify({ userId: 'u' })).toString('base64url')),
    null,
  );
});

test('plan lookup and 30-day access expiry are provider-neutral', () => {
  assert.equal(planForPriceId('pro')?.id, 'pro');
  assert.equal(planForPriceId('price_legacy_stripe'), null);
  assert.equal(
    isSubscriptionActive({
      status: 'active',
      currentPeriodEnd: new Date(Date.now() + 10000).toISOString(),
    }),
    true,
  );
  assert.equal(
    isSubscriptionActive({
      status: 'active',
      currentPeriodEnd: new Date(Date.now() - 10000).toISOString(),
    }),
    false,
  );
  assert.equal(isSubscriptionActive({ status: 'active' }), false);
  assert.equal(isSubscriptionActive({ status: 'canceled' }), false);
});
