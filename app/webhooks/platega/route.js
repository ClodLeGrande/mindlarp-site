import {
  activatePaidPlan,
  decodePaymentPayload,
  verifyPlategaCallback,
} from '@/src/server/payments.js';
import { json, readBody } from '@/src/server/responses.js';

export const runtime = 'nodejs';

export async function POST(request) {
  const { text: rawBody, error } = await readBody(request, 131072);
  if (error) return error;
  if (!(await verifyPlategaCallback(request, rawBody)))
    return json({ error: 'Invalid Platega callback credentials.' }, 401);

  let event;
  try {
    event = JSON.parse(rawBody);
  } catch {
    return json({ error: 'Invalid callback body.' }, 400);
  }
  if (event.status !== 'CONFIRMED') return json({ received: true });
  const payload = decodePaymentPayload(event.payload);
  if (!payload || !event.id) return json({ error: 'Missing payment reference.' }, 400);

  const activated = await activatePaidPlan({
    provider: 'platega',
    paymentId: event.id,
    eventId: event.id,
    orderId: payload.orderId,
    userId: payload.userId,
    planId: payload.planId,
    amount: event.amount,
    currency: event.currency,
  });
  return activated
    ? json({ received: true })
    : json({ error: 'Payment did not match a valid plan.' }, 400);
}
