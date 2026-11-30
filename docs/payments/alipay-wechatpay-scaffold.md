# AliPay and WeChat Pay integration scaffold

Status: **adapter scaffold only — not enabled for live payments**.

The current MindLarp checkout supports Platega and RollyPay. Their configured methods do not establish that the merchant account can process AliPay or WeChat Pay. This scaffold creates a safe integration seam without inventing undocumented endpoints, request signatures, callback headers, or checkout domains.

## Files

- `src/server/payment-methods/hosted-adapter.js`: shared contract and strict HTTPS checkout URL allowlist.
- `src/server/payment-methods/alipay.js`: AliPay adapter factory.
- `src/server/payment-methods/wechatpay.js`: WeChat Pay adapter factory.

## Provider implementation required

After the adult legal merchant owner chooses a provider and obtains its official merchant documentation, implement and inject:

1. `createSession({ user, plan, orderId, origin, returnUrl, cancelUrl })` — call the provider's documented create-payment endpoint and return `{ paymentId, checkoutUrl }`.
2. `verifyNotification({ headers, rawBody })` — verify the provider's signature using the exact raw body, timestamp/nonce replay protections where documented, and return `{ verified: true, payment }` only after successful cryptographic verification.
3. Map the verified provider event into a normalized payment containing stable payment/event IDs, user/order reference, plan ID, paid status, amount, and currency.
4. Use the existing `activatePaidPlan` only after verifying status, order reference, expected plan amount/currency, non-test mode, and idempotency. Never trust a browser return URL as proof of payment.
5. Add the provider to `paymentProviderStatus`, checkout allowlist and route validation only after all of the above is implemented and covered by tests.
6. Add signed webhook tests: invalid signature, modified body, stale/replayed event, wrong amount/currency, unpaid/test event, duplicate event, and valid paid event.
7. Configure provider callback URLs in the merchant dashboard and test in sandbox before live mode.

## Important

- Do not put merchant secrets in browser code or commit them.
- Do not accept arbitrary checkout URLs; maintain exact provider-host allowlists.
- Do not activate subscriptions from client-side redirects.
- AliPay/WeChat Pay may require a non-RUB settlement currency and merchant approval. Currency conversion and final charge must be shown accurately at checkout.
- Merchant onboarding and verification must be completed by the project's adult legal owner. Do not bypass identity or compliance requirements.

This document is intentionally not a live payment implementation. The integration remains disabled until provider-specific API details and credentials are available.
