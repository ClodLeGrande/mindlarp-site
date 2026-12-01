import { plans } from '../content.js';
import { consentLabel, escapeHtml, formatDate, formatNumber, icon } from '../html.js';
import { billingFootnote, formatRub } from '../money.js';
import { isSubscriptionActive, planForPriceId } from '../server/plans.js';
import { consoleLayout } from './layout.jsx';

function header(kicker, title, description, action = '') {
  return `<header class="console-header"><div><span class="section-kicker">${kicker}</span><h1>${title}</h1><p>${description}</p></div>${action}</header>`;
}

function statsCards(stats) {
  return `<div class="stats-grid"><div class="stat-card"><span>API REQUESTS</span><strong>${formatNumber(stats.requests)}</strong><small>Last 30 days</small></div><div class="stat-card"><span>TOKENS USED</span><strong>${formatNumber(stats.tokens)}</strong><small>Input + output</small></div><div class="stat-card"><span>ACTIVE KEYS</span><strong>${formatNumber(stats.activeKeys)}</strong><small>In this workspace</small></div><div class="stat-card"><span>SUCCESS RATE</span><strong>${stats.requests ? `${stats.successRate}%` : '—'}</strong><small>Last 30 days</small></div></div>`;
}

export function overviewPage({ user, csrf, stats, keys, usage }) {
  const recent = usage.slice(0, 5);
  const content = `${header('WORKSPACE OVERVIEW', `Good to see you, ${escapeHtml(user.displayName.split(' ')[0])}.`, 'Here is what is happening across your MindLarp workspace.', '<a href="/console/keys?new=1" class="button button-primary">Create API key ' + icon('plus') + '</a>')}${statsCards(stats)}
  <div class="console-two-col"><section class="panel quickstart-panel"><div class="panel-heading"><div><span class="section-kicker">QUICKSTART</span><h2>Make your first request.</h2></div><a href="/docs/getting-started" class="text-link">Full guide ${icon('arrow')}</a></div><div class="mini-steps"><div class="${keys.length ? 'complete' : 'current'}"><span>${keys.length ? icon('check') : '01'}</span><div><strong>Create an API key</strong><p>${keys.length ? 'Your first key is ready.' : 'Start with a scoped credential.'}</p></div>${keys.length ? '' : '<a href="/console/keys?new=1">Create key</a>'}</div><div class="${keys.length ? 'current' : ''}"><span>02</span><div><strong>Connect your application</strong><p>Use the familiar chat completions API.</p></div><a href="/docs/api-reference">View API</a></div><div><span>03</span><div><strong>Monitor your usage</strong><p>Track requests and tokens as you build.</p></div><a href="/console/usage">View usage</a></div></div></section>
  <section class="panel model-panel"><div class="panel-heading"><div><span class="section-kicker">RECOMMENDED</span><h2>MindLarp-Larp-1</h2></div><span class="release-tag">COMING SOON</span></div><p>A balanced generalist for nuanced writing, complex analysis, and dependable agents.</p><div class="model-panel-code"><code>MindLarp-Larp-1</code><button type="button" class="icon-button js-copy" data-copy-text="MindLarp-Larp-1" aria-label="Copy model ID">${icon('copy')}</button></div><a href="/models/larp-1" class="text-link">Explore Larp 1 ${icon('arrow')}</a></section></div>
  <section class="panel activity-panel"><div class="panel-heading"><div><span class="section-kicker">RECENT ACTIVITY</span><h2>Latest API requests</h2></div><a href="/console/usage" class="text-link">View all ${icon('arrow')}</a></div>${recent.length ? `<div class="table-wrap"><table class="console-table"><thead><tr><th>Endpoint</th><th>Model</th><th>Status</th><th>Tokens</th><th>Time</th></tr></thead><tbody>${recent.map(event => `<tr><td><code>${escapeHtml(event.endpoint)}</code></td><td>${escapeHtml(event.model || '—')}</td><td><span class="status-code ${event.status < 400 ? 'success' : 'failed'}">${event.status}</span></td><td>${formatNumber(event.totalTokens)}</td><td>${formatDate(event.createdAt)}</td></tr>`).join('')}</tbody></table></div>` : '<div class="empty-state compact"><span class="empty-icon">' + icon('chart') + '</span><h3>No requests yet</h3><p>Your API activity will appear here after your first request.</p></div>'}</section>`;
  return consoleLayout({ title: 'Overview', path: '/console', content, user, csrf });
}

export function keysContent({
  user,
  csrf,
  keys,
  createdKey = null,
  error = '',
  openCreate = false,
}) {
  const active = keys.filter(key => !key.revokedAt);
  const content = `${header('CREDENTIALS', 'API keys', 'Create scoped credentials for your applications. Secrets are shown only once.', '<button class="button button-primary" type="button" data-open-dialog="create-key-dialog">Create new key ' + icon('plus') + '</button>')}${error ? `<div class="alert error" role="alert">${escapeHtml(error)}</div>` : ''}<div class="key-summary"><span><strong>${active.length}</strong> active ${active.length === 1 ? 'key' : 'keys'}</span><span>Keys use SHA-256 hashed storage</span></div>
  <section class="panel keys-panel">${keys.length ? `<div class="table-wrap"><table class="console-table key-table"><thead><tr><th>Name</th><th>Key</th><th>Scopes</th><th>Created</th><th>Last used</th><th>Status</th><th><span class="sr-only">Actions</span></th></tr></thead><tbody>${keys.map(key => `<tr><td><strong>${escapeHtml(key.name)}</strong><small>${key.expiresAt ? `Expires ${formatDate(key.expiresAt)}` : 'No expiration'}</small></td><td><code>${escapeHtml(key.prefix)}••••${escapeHtml(key.lastFour)}</code></td><td><span class="scope-count">${key.scopes.length} scopes</span></td><td>${formatDate(key.createdAt)}</td><td>${formatDate(key.lastUsedAt)}</td><td>${key.revokedAt ? '<span class="key-status revoked">Revoked</span>' : key.expiresAt && Date.parse(key.expiresAt) < Date.now() ? '<span class="key-status revoked">Expired</span>' : '<span class="key-status active"><span class="status-dot"></span> Active</span>'}</td><td>${key.revokedAt ? '' : `<form method="post" action="/console/keys/${key.id}/revoke" data-confirm="Revoke ${escapeHtml(key.name)}? This cannot be undone."><input type="hidden" name="csrf" value="${csrf}"><button class="button button-danger-small" type="submit">Revoke</button></form>`}</td></tr>`).join('')}</tbody></table></div>` : `<div class="empty-state"><span class="empty-icon">${icon('key')}</span><h3>No API keys yet</h3><p>Create a key to authenticate your first API request.</p><button class="button button-primary" type="button" data-open-dialog="create-key-dialog">Create your first key ${icon('plus')}</button></div>`}</section>
  <div class="security-note">${icon('key')}<div><strong>Keep your secrets secret.</strong><p>Use one key per environment, never expose keys in browser code, and revoke any credential that may have been leaked. <a href="/docs/authentication">Read security guidance</a>.</p></div></div>
  <dialog id="create-key-dialog" class="modal" ${openCreate ? 'data-open-on-load' : ''}><form method="post" action="/console/keys/create" class="modal-form"><div class="modal-heading"><div><span class="section-kicker">NEW CREDENTIAL</span><h2>Create an API key</h2></div><button type="button" class="icon-button" data-close-dialog aria-label="Close">${icon('close')}</button></div><p>Use a descriptive name so you can identify this key later.</p><label>Key name<input type="text" name="name" required maxlength="60" placeholder="e.g. Production backend" autofocus></label><fieldset><legend>Permissions</legend><label class="checkbox-label"><input type="checkbox" name="scopes" value="models:read" checked><span><strong>Read models</strong><small>List the available model catalog</small></span></label><label class="checkbox-label"><input type="checkbox" name="scopes" value="inference:write" checked><span><strong>Create completions</strong><small>Send requests to MindLarp models</small></span></label></fieldset><label>Expiration<select name="expires"><option value="never">Never</option><option value="30">30 days</option><option value="90">90 days</option><option value="365">1 year</option></select></label><input type="hidden" name="csrf" value="${csrf}"><div class="modal-actions"><button type="button" class="button button-ghost" data-close-dialog>Cancel</button><button type="submit" class="button button-primary">Create secret key ${icon('arrow')}</button></div></form></dialog>
  ${createdKey ? `<dialog id="created-key-dialog" class="modal secret-modal" data-open-on-load><div class="modal-form"><div class="secret-success">${icon('check')}</div><span class="section-kicker">KEY CREATED</span><h2>Save your secret key.</h2><p>For your security, this is the only time the full key will be shown.</p><div class="secret-reveal"><code id="new-secret">${createdKey.secret}</code><button class="icon-button js-copy" data-copy-target="new-secret" type="button" aria-label="Copy secret key">${icon('copy')}</button></div><div class="alert warning">Store this key in a secure secret manager. You will not be able to recover it later.</div><form method="dialog"><button class="button button-primary button-full" type="submit">I saved my key ${icon('check')}</button></form></div></dialog>` : ''}`;
  return content;
}

export function keysPage(options) {
  return consoleLayout({
    title: 'API keys',
    path: '/console/keys',
    content: keysContent(options),
    user: options.user,
    csrf: options.csrf,
  });
}

export function usagePage({ user, csrf, stats, usage, days }) {
  const max = Math.max(...stats.daily.map(day => day.requests), 1);
  const content = `${header('OBSERVABILITY', 'Usage', 'Understand request volume, token consumption, and model activity.', `<form method="get" class="range-picker"><select name="days" aria-label="Usage period" onchange="this.form.submit()"><option value="7" ${days === 7 ? 'selected' : ''}>Last 7 days</option><option value="30" ${days === 30 ? 'selected' : ''}>Last 30 days</option><option value="90" ${days === 90 ? 'selected' : ''}>Last 90 days</option></select><noscript><button>Apply</button></noscript></form>`)}${statsCards(stats)}
  <section class="panel usage-chart-panel"><div class="panel-heading"><div><span class="section-kicker">REQUEST VOLUME</span><h2>${formatNumber(stats.requests)} requests</h2></div><span class="chart-legend"><span></span> All requests</span></div><div class="usage-chart" role="img" aria-label="Daily API request volume">${stats.daily.map(day => `<div class="chart-column"><div class="chart-bar" style="height:${Math.max((day.requests / max) * 100, day.requests ? 4 : 1)}%" title="${day.label}: ${day.requests} requests"></div><span>${day.shortLabel}</span></div>`).join('')}</div></section>
  <div class="console-two-col"><section class="panel"><div class="panel-heading"><div><span class="section-kicker">BY MODEL</span><h2>Model breakdown</h2></div></div>${stats.models.length ? `<div class="breakdown-list">${stats.models.map(item => `<div><span><strong>${escapeHtml(item.model)}</strong><small>${item.requests} requests</small></span><strong>${formatNumber(item.tokens)} <small>tokens</small></strong></div>`).join('')}</div>` : '<div class="empty-state compact"><h3>No model activity</h3><p>Usage appears after requests are made.</p></div>'}</section><section class="panel"><div class="panel-heading"><div><span class="section-kicker">TOKEN BREAKDOWN</span><h2>Input and output</h2></div></div><div class="token-breakdown"><div><span class="token-dot input"></span><span>Input tokens</span><strong>${formatNumber(stats.promptTokens)}</strong></div><div><span class="token-dot output"></span><span>Output tokens</span><strong>${formatNumber(stats.completionTokens)}</strong></div></div><p class="panel-note">Token counts are reported by the configured inference service.</p></section></div>`;
  return consoleLayout({ title: 'Usage', path: '/console/usage', content, user, csrf });
}

export function settingsContent({ user, csrf, message = '', error = '' }) {
  const content = `${header('WORKSPACE SETTINGS', 'Settings', 'Manage your profile, password, and account security.')}${message ? `<div class="alert success" role="status">${icon('check')} ${escapeHtml(message)}</div>` : ''}${error ? `<div class="alert error" role="alert">${escapeHtml(error)}</div>` : ''}<div class="settings-grid"><section class="panel settings-panel"><div class="panel-heading"><div><span class="section-kicker">PROFILE</span><h2>Personal details</h2></div></div><form method="post" action="/console/settings/profile" class="settings-form"><label>Display name<input type="text" name="displayName" value="${escapeHtml(user.displayName)}" maxlength="80" required></label><label>Email address<input type="email" name="email" value="${escapeHtml(user.email)}" maxlength="254" required></label><input type="hidden" name="csrf" value="${csrf}"><button class="button button-primary" type="submit">Save changes</button></form></section><section class="panel settings-panel"><div class="panel-heading"><div><span class="section-kicker">SECURITY</span><h2>Change password</h2></div></div><form method="post" action="/console/settings/password" class="settings-form"><label>Current password<input type="password" name="currentPassword" autocomplete="current-password" ${user.passwordHash ? 'required' : ''} placeholder="${user.passwordHash ? '' : 'Not set for social accounts'}"></label><label>New password<input type="password" name="newPassword" autocomplete="new-password" minlength="6" required><small>At least 6 characters</small></label><label>Confirm new password<input type="password" name="confirmPassword" autocomplete="new-password" minlength="6" required></label><input type="hidden" name="csrf" value="${csrf}"><button class="button button-primary" type="submit">Update password</button></form></section></div><section class="panel workspace-info"><div><span class="section-kicker">ACCOUNT</span><h2>${user.role === 'owner' ? 'Owner account' : 'Member account'}</h2><p>Your session is secured with an HTTP-only cookie. Sign in with your connected Google or GitHub account.</p></div><dl><div><dt>Account created</dt><dd>${formatDate(user.createdAt)}</dd></div><div><dt>Authentication</dt><dd>OAuth + secure session</dd></div><div><dt>Session duration</dt><dd>12 hours</dd></div></dl></section>`;
  return content;
}

export function settingsPage(options) {
  return consoleLayout({
    title: 'Settings',
    path: '/console/settings',
    content: settingsContent(options),
    user: options.user,
    csrf: options.csrf,
  });
}

export function billingContent({ user, csrf, configured, paymentProviders = {}, error = '' }) {
  const billing = user.billing || {};
  const active = isSubscriptionActive(billing);
  const currentPlan = planForPriceId(billing.planId || billing.priceId);
  const planCards = plans
    .map(plan => {
      const providerForm = (provider, label, enabled) =>
        `<form method="post" action="/console/billing/checkout" class="payment-provider-form"><input type="hidden" name="csrf" value="${csrf}"><input type="hidden" name="planId" value="${plan.id}"><input type="hidden" name="provider" value="${provider}"><label class="checkbox-label"><input type="checkbox" name="consent" value="accepted" required><span>I accept the <a href="/terms">Terms</a> and <a href="/privacy">Privacy Policy</a>.</span></label><button class="button ${provider === 'rollypay' && plan.featured ? 'button-primary' : 'button-ghost'}" type="submit" ${enabled ? '' : 'disabled'}>Pay with ${label} ${icon('arrow')}</button></form>`;
      const isCurrent = active && currentPlan?.id === plan.id;
      const actions = isCurrent
        ? '<button class="button button-ghost" type="button" disabled>Current plan</button>'
        : `${providerForm('platega', 'Platega.io', paymentProviders.platega)}${providerForm('rollypay', 'RollyPay', paymentProviders.rollypay)}`;
      return `<article class="plan-card ${plan.featured ? 'featured' : ''}">${isCurrent ? '<span class="plan-badge">YOUR PLAN</span>' : plan.featured ? '<span class="plan-badge">MOST POPULAR</span>' : ''}<span class="micro-label">${plan.tagline}</span><h3>${plan.name}</h3><div class="plan-price">$${plan.price}<span class="plan-price-rub"> = ${formatRub(plan.rubPrice)} ₽</span><small> / 30 days</small></div><ul class="plan-features">${plan.features.map(feature => `<li>${feature}</li>`).join('')}</ul>${actions}</article>`;
    })
    .join('');
  const providerStatus = `<section class="billing-setup"><h3>Payment methods</h3><div class="payment-method-grid"><article><strong>AliPay</strong><span>Integration scaffold added — merchant API adapter pending</span></article><article><strong>WeChat Pay</strong><span>Integration scaffold added — merchant API adapter pending</span></article><article><strong>Platega.io</strong><span>${paymentProviders.platega ? 'Connected' : 'Configure merchant credentials'}</span></article><article><strong>RollyPay</strong><span>${paymentProviders.rollypay ? 'Connected' : 'Configure merchant credentials'}</span></article></div><p class="legal-footnote">AliPay and WeChat Pay are intentionally not enabled for checkout yet. The adapter interfaces are ready; the adult merchant owner must select a provider and supply its official API contract so signed payment notifications can be verified before access is granted.</p><p><a href="/docs/payments/alipay-wechatpay-scaffold">Integration notes</a></p></section>`;
  const action = active
    ? '<div class="billing-active-note"><strong>Plan active</strong><p>Renew manually before the access period ends. Automatic recurring renewal is not enabled in this integration.</p></div>'
    : '<div class="billing-active-note"><strong>No active paid plan</strong><p>Choose a plan below. Each successful payment grants 30 days of access.</p></div>';
  const content = `${header('BILLING', 'Billing', 'Choose a plan and pay through Platega.io or RollyPay.')}${error ? `<div class="alert error" role="alert">${escapeHtml(error)}</div>` : ''}${configured ? '' : '<div class="alert warning">Payment gateways are not configured. Add the server-side merchant credentials to enable checkout.</div>'}<div class="billing-grid"><section class="panel billing-plan"><span class="section-kicker">CURRENT PLAN</span><h2>${active ? (currentPlan ? `MindLarp ${currentPlan.name}` : 'Subscription') : 'Developer'}</h2><p>${active ? 'Your paid access is active.' : 'Start with your workspace and upgrade when you are ready.'}</p><div class="billing-price">${active ? 'Active' : '$0'}<small>${active ? escapeHtml(billing.status || 'active') : ' / free'}</small></div><ul class="billing-features"><li>Access to the complete model family</li><li>Scoped API keys and detailed usage</li><li>Secure third-party checkout; MindLarp does not store card details</li></ul>${action}</section><section class="panel billing-details"><div class="panel-heading"><div><span class="section-kicker">PAYMENT DETAILS</span><h2>Payment overview</h2></div></div><dl><div><dt>Status</dt><dd>${escapeHtml(billing.status || 'No subscription')}</dd></div><div><dt>Provider</dt><dd>${escapeHtml(billing.provider || '—')}</dd></div><div><dt>Payment reference</dt><dd>${escapeHtml(billing.providerPaymentId || '—')}</dd></div><div><dt>Access until</dt><dd>${billing.currentPeriodEnd ? formatDate(billing.currentPeriodEnd) : '—'}</dd></div></dl><p>Payment processing is handled by the selected provider. Do not send card details or provider secrets to MindLarp support.</p></section></div><section class="billing-setup"><h3>Subscription plans</h3><p>Each successful payment grants 30 days. Renewal is manual until recurring billing is implemented and approved by the merchant provider.</p><div class="plans-grid">${planCards}</div><p class="legal-footnote">${escapeHtml(billingFootnote('en'))}</p></section>${providerStatus}`;
  return content;
}

export function billingPage(options) {
  return consoleLayout({
    title: 'Billing',
    path: '/console/billing',
    content: billingContent(options),
    user: options.user,
    csrf: options.csrf,
  });
}
