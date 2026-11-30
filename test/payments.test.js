import test from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import {
  paymentProviderStatus,
  verifyRollyPayCallback,
  decodePaymentPayload,
  encodeRollyPayOrderId,
  decodeRollyPayOrderId,
} from '../src/server/payments.js';
import { isSubscriptionActive, planForPriceId } from '../src/server/plans.js';

test('payment provider status requires complete server-side credential pairs', () => {
  assert.deepEqual(paymentProviderStatus({}), {
    platega: false,
    rollypay: false,
    alipay: false,
    wechatPay: false,
  });
  assert.equal(paymentProviderStatus({ PLATEGA_MERCHANT_ID: 'merchant' }).platega, false);
  assert.equal(
    paymentProviderStatus({ PLATEGA_MERCHANT_ID: 'merchant', PLATEGA_SECRET: 'secret' }).platega,
    true,
  );
  assert.equal(
    paymentProviderStatus({ ROLLYPAY_API_KEY: 'key', ROLLYPAY_SIGNING_SECRET: 'secret' }).rollypay,
    true,
  );
});

test('RollyPay webhook signature is checked against raw body and recent timestamp', () => {
  const secret = 'test-signing-secret';
  const timestamp = String(Math.floor(Date.now() / 1000));
  const body = '{"event_type":"payment.paid","status":"paid"}';
  const signature = createHmac('sha256', secret).update(`${timestamp}.${body}`).digest('hex');
  assert.equal(verifyRollyPayCallback(body, timestamp, signature, secret), true);
  assert.equal(verifyRollyPayCallback(`${body} `, timestamp, signature, secret), false);
  assert.equal(
    verifyRollyPayCallback(body, String(Number(timestamp) - 600), signature, secret),
    false,
  );
  assert.equal(verifyRollyPayCallback(body, timestamp, 'not-a-signature', secret), false);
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

test('RollyPay order reference encodes and validates the account and plan', () => {
  const order = encodeRollyPayOrderId({
    userId: '123e4567-e89b-12d3-a456-426614174000',
    planId: 'plus',
    orderId: '123e4567-e89b-12d3-a456-426614174001',
  });
  assert.equal(order.length < 100, true);
  assert.deepEqual(decodeRollyPayOrderId(order), {
    userId: '123e4567-e89b-12d3-a456-426614174000',
    planId: 'plus',
    orderId: '123e4567-e89b-12d3-a456-426614174001',
  });
  assert.equal(decodeRollyPayOrderId('ml_invalid_order'), null);
});
