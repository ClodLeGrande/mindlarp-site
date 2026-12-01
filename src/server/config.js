export function publicUrl(fallback = 'http://localhost:3000') {
  return (process.env.PUBLIC_URL || fallback).replace(/\/$/, '');
}

export function chatUrl() {
  const configured = process.env.CHAT_URL?.trim();
  if (!configured) return '';
  try {
    const url = new URL(configured);
    return ['https:', 'http:'].includes(url.protocol) ? url.toString() : '';
  } catch {
    return '';
  }
}

export function smtpConfig() {
  return {
    host: process.env.SMTP_HOST || '',
    port: Number.parseInt(process.env.SMTP_PORT || '587', 10),
    secure: process.env.SMTP_SECURE === 'true',
    requireTLS: process.env.SMTP_REQUIRE_TLS
      ? process.env.SMTP_REQUIRE_TLS === 'true'
      : process.env.NODE_ENV === 'production',
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from: process.env.SMTP_FROM || 'MindLarp <no-reply@mindlarp.com>',
  };
}

export function billingConfigured() {
  return Boolean(
    (process.env.PLATEGA_MERCHANT_ID && process.env.PLATEGA_SECRET) ||
      (process.env.ROLLYPAY_API_KEY && process.env.ROLLYPAY_SIGNING_SECRET),
  );
}
