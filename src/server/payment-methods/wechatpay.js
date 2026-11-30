import { createHostedPaymentAdapter } from './hosted-adapter.js';

/**
 * WeChat Pay integration seam.
 *
 * Wire createSession and verifyNotification to the official merchant API
 * chosen by the project owner. No checkout or webhook is enabled by this
 * scaffold, and it must not grant an entitlement until verification exists.
 */
export function createWeChatPayAdapter({
  createSession,
  verifyNotification,
  allowedCheckoutHosts = [],
} = {}) {
  return createHostedPaymentAdapter({
    provider: 'wechatpay',
    allowedCheckoutHosts,
    createSession,
    verifyNotification,
  });
}
