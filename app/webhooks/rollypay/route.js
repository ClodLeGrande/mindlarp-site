import {
  activatePaidPlan,
  decodePaymentPayload,
  verifyRollyPayCallback,
} from '@/src/server/payments.js';
import { json, readBody } from '@/src/server/responses.js';

export const runtime = 'nodejs';

export async function POST(request) {
  const { text: rawBody, error } = await readBody(request, 131072);
  if (error) return error;
  const valid = verifyRollyPayCallback(
    rawBody,
    request.headers.get('x-timestamp'),
    request.headers.get('x-signature'),
    process.env.ROLLYPAY_SIGNING_SECRET,
  );
  if (!valid) return json({ error: 'Invalid RollyPay callback signature.' }, 401);

  let event;
  try {
    event = JSON.parse(rawBody);
  } catch {
    return json({ error: 'Invalid callback body.' }, 400);
  }
  if (event.event_type !== 'payment.paid' || event.status !== 'paid')
    return json({ received: true });
  if (event.test === true) return json({ received: true });

  const encoded = String(event.order_id || '').replace(/^ml_/, '');
  const payload = decodePaymentPayload(encoded);
  if (!payload || !event.payment_id) return json({ error: 'Missing payment reference.' }, 400);

  const activated = await activatePaidPlan({
    provider: 'rollypay',
    paymentId: event.payment_id,
    eventId: event.event_id || event.payment_id,
    userId: payload.userId,
    planId: payload.planId,
    amount: event.amount,
    currency: event.currency || 'RUB',
    test: event.test === true,
  });
  return activated
    ? json({ received: true })
    : json({ error: 'Payment did not match a valid plan.' }, 400);
}
