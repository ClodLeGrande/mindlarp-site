/**
 * Provider-neutral adapter contract for hosted payment methods.
 *
 * This module deliberately does not implement a provider's HTTP API. The
 * provider-specific createSession and verifyNotification functions must be
 * supplied only after the merchant receives the official API documentation
 * and credentials. Until then, these methods are unavailable by design.
 */

export function createHostedPaymentAdapter({
  provider,
  allowedCheckoutHosts,
  createSession,
  verifyNotification,
}) {
  if (!provider || !Array.isArray(allowedCheckoutHosts) || !allowedCheckoutHosts.length) {
    throw new TypeError('A provider name and checkout-host allowlist are required.');
  }

  return Object.freeze({
    provider,

    async createCheckout(input) {
      if (typeof createSession !== 'function') {
        throw new Error(`${provider} merchant API adapter is not configured.`);
      }
      const session = await createSession(input);
      let checkoutUrl;
      try {
        checkoutUrl = new URL(session?.checkoutUrl);
      } catch {
        throw new Error(`${provider} returned an invalid checkout URL.`);
      }
      if (
        checkoutUrl.protocol !== 'https:' ||
        !allowedCheckoutHosts.includes(checkoutUrl.hostname) ||
        checkoutUrl.username ||
        checkoutUrl.password
      ) {
        throw new Error(`${provider} returned a checkout URL outside its allowlist.`);
      }
      if (!session?.paymentId) {
        throw new Error(`${provider} did not return a payment reference.`);
      }
      return { provider, paymentId: String(session.paymentId), url: checkoutUrl.toString() };
    },

    async verifyNotification(input) {
      if (typeof verifyNotification !== 'function') {
        throw new Error(`${provider} webhook verifier is not configured.`);
      }
      const result = await verifyNotification(input);
      if (!result || result.verified !== true || !result.payment) {
        throw new Error(`${provider} notification was not verified.`);
      }
      return result.payment;
    },
  });
}
