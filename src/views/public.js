import { models, plans } from '../content.js';
import { consentLabel, escapeHtml, icon } from '../html.js';
import { supportEmail } from '../legal/index.js';
import { billingFootnote, formatRub, rubAmount } from '../money.js';
import { chatUrl, publicUrl } from '../server/config.js';
import { publicLayout } from './layout.jsx';
import { trustedStrip } from './trusted.js';

function modelArtwork(large = false) {
  return `<div class="model-artwork ${large ? 'large' : ''}" aria-hidden="true">
    <div class="art-grid"></div><div class="art-orbit orbit-one"></div><div class="art-orbit orbit-two"></div><div class="art-core"><span>M</span></div>
    <span class="art-label">MINDLARP / LARP 1</span>
  </div>`;
}

function sceneFallback() {
  return `<div class="scene-fallback" data-scene-fallback aria-hidden="true">
    <svg viewBox="0 0 400 400" fill="none">
      <defs>
        <radialGradient id="fb-glow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#00ff41" stop-opacity=".28"/><stop offset="60%" stop-color="#00ff41" stop-opacity=".07"/><stop offset="100%" stop-color="#00ff41" stop-opacity="0"/></radialGradient>
      </defs>
      <circle cx="200" cy="200" r="180" fill="url(#fb-glow)"/>
      <g class="fb-ring"><ellipse cx="200" cy="200" rx="150" ry="62" stroke="#00ff41" stroke-opacity=".5"/></g>
      <g class="fb-ring fb-ring-b"><ellipse cx="200" cy="200" rx="150" ry="62" stroke="#0aff9d" stroke-opacity=".35" transform="rotate(60 200 200)"/></g>
      <g class="fb-ring fb-ring-c"><ellipse cx="200" cy="200" rx="150" ry="62" stroke="#00e5ff" stroke-opacity=".25" transform="rotate(-60 200 200)"/></g>
      <g class="fb-core">
        <path d="M200 130 260 165v70l-60 35-60-35v-70Z" stroke="#00ff41" stroke-opacity=".9"/>
        <path d="M200 130v70m0 0 60-35m-60 35-60-35m60 35v70" stroke="#00ff41" stroke-opacity=".45"/>
        <circle cx="200" cy="200" r="7" fill="#00ff41"/>
      </g>
      <g fill="#0aff9d">
        <circle class="fb-node" cx="200" cy="130" r="3"/><circle class="fb-node" cx="260" cy="165" r="3"/><circle class="fb-node" cx="260" cy="235" r="3"/>
        <circle class="fb-node" cx="200" cy="270" r="3"/><circle class="fb-node" cx="140" cy="235" r="3"/><circle class="fb-node" cx="140" cy="165" r="3"/>
      </g>
    </svg>
  </div>`;
}

export function homePage() {
  const features = [
    ['01', 'Deep reasoning', 'Work through ambiguous questions, complex constraints, and the details that matter.'],
    ['02', '1M context', 'Keep large documents, long conversations, and substantial codebases in view.'],
    ['03', 'Tool calling', 'Connect models to your functions and structured workflows with a familiar API.'],
    ['04', 'Streaming by default', 'Build responsive experiences with token-by-token output and clear errors.'],
    ['05', 'Your credentials', 'Create scoped API keys, set expiration, and revoke access immediately.'],
    ['06', 'Visible usage', 'Follow requests, tokens, model activity, and billing from one workspace.'],
  ];
  const endpoint = `${publicUrl()}/v1/chat/completions`;
  const content = `<section class="hermes-hero" id="top">
    <div class="hero-grid">
      <div class="hero-copy">
        <div class="hero-terminal-status"><span class="status-dot"></span> MINDLARP / LARP 1 SERIES <span>COMING SOON</span></div>
        <h1 data-hero-title><span data-scramble>Intelligence.</span><br><span data-scramble>In your element.</span></h1>
        <p class="hero-lede" data-hero-copy>Meet the MindLarp family by ClodLeGrande. Two models for fast, focused work and deeper reasoning — in chat, in your code, and in your product. <strong>Both models are still in development and have not been released yet.</strong> Chat and API responses go live at launch.</p>
        <div class="button-row hero-actions" data-hero-actions><a href="${escapeHtml(chatUrl() ? '/api/chat-sso' : '/console')}" class="button button-primary">Start chat ${icon('arrow')}</a><a href="/docs/getting-started" class="button button-ghost">Build with the API <span>↗</span></a></div>
        <div class="hero-capabilities"><span>OPENAI COMPATIBLE</span><span>1M CONTEXT</span><span>TOOL CALLING</span></div>
        <div class="hud-chips" data-hero-chips>
          <span class="hud-chip"><span class="status-dot"></span> SYS.<b>ONLINE</b></span>
          <span class="hud-chip">LAB.STATUS: <b class="chip-warn">PRE-LAUNCH</b></span>
          <span class="hud-chip">UPTIME <b data-uptime>00:00:00</b></span>
          <span class="hud-chip">CTX <b>1M</b></span>
        </div>
      </div>
      <div class="hero-visual" data-hero-visual>
        ${sceneFallback()}
        <div class="scene-drag" data-scene-drag aria-hidden="true"><span class="scene-drag-hint">DRAG TO ORBIT · WHEEL TO ZOOM</span></div>
      </div>
    </div>
    <div class="hero-terminal" data-hero-terminal data-terminal data-endpoint="${escapeHtml(endpoint)}">
      <div class="terminal-bar"><div><i></i><i></i><i></i></div><span>mindlarp — session 001</span><span>UTF-8 / CONNECTED</span></div>
      <div class="terminal-body" data-terminal-output>
        <div class="terminal-line"><span class="terminal-prompt">❯</span><span>mindlarp chat --model larp-1</span></div>
        <div class="terminal-line terminal-muted">Loading MindLarp-Larp-1... <span>done</span></div>
        <div class="terminal-rule"></div>
        <div class="terminal-line"><span class="terminal-prompt">you ›</span><span>Turn a complex idea into a clear plan.</span></div>
        <div class="terminal-line terminal-answer"><span>mindlarp ›</span><p>Start with the outcome. Map the constraints.<br>Then make the next action unmistakable.</p></div>
      </div>
      <form class="terminal-input-row" data-terminal-form>
        <span class="terminal-prompt">❯</span>
        <input class="terminal-input" data-terminal-input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Terminal command input" placeholder="type help — models, status, quickstart…">
        <span class="terminal-block-caret" aria-hidden="true"></span>
        <span class="terminal-hint">TAB ↹ AUTOCOMPLETE</span>
      </form>
      <div class="terminal-footer"><span><span class="status-dot"></span> MindLarp-Larp-1</span><span>1M / STREAMING</span></div>
    </div>
  </section>
  <section class="lab-intro" data-intro aria-label="Core walkthrough">
    <div class="lab-intro-stage hud-corners">
      <div class="intro-hud">
        <span>CORE WALKTHROUGH</span>
        <span class="intro-hud-count"><b data-intro-count>01</b> / 04</span>
        <span class="intro-hud-bar"><i data-intro-bar></i></span>
      </div>
      <div class="intro-stages">
        <article class="intro-stage is-active" data-intro-stage="0">
          <span class="section-kicker">STAGE 01 / THE CORE</span>
          <h2>One family.<br>One consistent API.</h2>
          <p>Two models behind a single OpenAI-compatible endpoint. Keep scrolling — the core walks you through what is inside.</p>
        </article>
        <article class="intro-stage" data-intro-stage="1">
          <span class="section-kicker">STAGE 02 / LARP 1</span><span class="release-tag">COMING SOON</span>
          <h2>Balanced. Versatile.</h2>
          <p>Larp 1 is the default choice for most applications: strong reasoning and instruction following with the speed and efficiency needed for production.</p>
        </article>
        <article class="intro-stage" data-intro-stage="2">
          <span class="section-kicker">STAGE 03 / LARP 1 CODE</span><span class="release-tag">COMING SOON</span>
          <h2>Code. Precise.</h2>
          <p>Larp 1 Code goes deeper on code and complex constraints — the same integration, a more deliberate profile.</p>
        </article>
        <article class="intro-stage" data-intro-stage="3">
          <span class="section-kicker">STAGE 04 / CAPABILITIES</span>
          <h2>1M context. Tool calling.</h2>
          <p>Keep large documents and codebases in view, connect your functions, stream results token by token. Responses go live at launch.</p>
        </article>
      </div>
      <div class="intro-hint">SCROLL — THE CORE RESPONDS ↓</div>
    </div>
  </section>
  <div class="lab-intro-space" data-intro-space aria-hidden="true"></div>
  ${trustedStrip()}
  <section class="section home-about" id="family" data-module="01" data-reveal><div class="section-label"><span>[ 01 ]</span><span>THE MODEL FAMILY</span></div><div class="section-split-heading"><h2>What is MindLarp?</h2><p>A family of AI models designed to work wherever you do. Start with a conversation, then use the same intelligence through one consistent, OpenAI-compatible API. <a href="/docs">Explore the documentation ↗</a></p></div><div class="hermes-feature-grid">${features.map(([index, title, text]) => `<article data-reveal data-tilt><span>${index}</span><h3>${title}</h3><p>${text}</p><i aria-hidden="true">↗</i></article>`).join('')}</div></section>
  <section class="section home-models" id="depth" data-module="02"><div class="section-label"><span>[ 02 ]</span><span>CHOOSE YOUR DEPTH</span></div><div class="section-split-heading"><h2>One family.<br>Two ways forward.</h2><p>Move between speed and deeper reasoning without changing your integration.</p></div><div class="home-model-grid">${models.map((model) => `<article class="home-model-card hud-corners" data-reveal><div class="model-card-top"><span>${model.index} / LARP 1</span><span class="release-tag">${model.status.toUpperCase()}</span></div><div class="model-glyph" aria-hidden="true">${model.slug === 'larp-1' ? '✦' : '◈'}</div><span class="micro-label">${model.eyebrow}</span><h3>${model.name}</h3><p>${model.description}</p><dl><div><dt>CONTEXT</dt><dd>${model.context}</dd></div><div><dt>PROFILE</dt><dd>${model.latency}</dd></div></dl><a href="/models/${model.slug}" class="text-link">Explore model ${icon('arrow')}</a></article>`).join('')}</div></section>
  <section class="section home-quickstart" id="quickstart" data-module="03"><div class="section-label"><span>[ 03 ]</span><span>QUICKSTART</span></div><div class="quickstart-grid"><div><h2>From zero to<br>first response.</h2><p>One key. One endpoint. No new mental model required. The models are not released yet: until launch the API returns a clear <code>503</code> instead of an answer.</p><ol class="quickstart-steps"><li><span>01</span><div><strong>Create a scoped API key</strong><small>Your full secret is shown once.</small></div></li><li><span>02</span><div><strong>Choose your model</strong><small>Larp 1 for momentum. Larp 1 Code for depth.</small></div></li><li><span>03</span><div><strong>Make something useful</strong><small>Stream results and inspect real usage.</small></div></li></ol><a href="/docs/getting-started" class="text-link">Read the quickstart ${icon('arrow')}</a></div><div class="code-window hud-corners"><div class="code-toolbar"><span><i class="window-dot"></i> request.sh</span><button class="copy-button js-copy" data-copy-target="home-code" type="button">${icon('copy')} Copy</button></div><pre id="home-code"><code><span class="code-muted">$</span> curl ${escapeHtml(endpoint)} \\
  -H <span class="code-green">"Authorization: Bearer $MINDLARP_API_KEY"</span> \\
  -H <span class="code-green">"Content-Type: application/json"</span> \\
  -d <span class="code-green">'{
    "model": "MindLarp-Larp-1",
    "messages": [{
      "role": "user",
      "content": "Make the complex clear."
    }]
  }'</span></code></pre><div class="code-result"><span>COMING SOON</span><span>RESPONSES AT LAUNCH <i></i></span></div></div></div></section>
  <section class="home-console-cta" id="session" data-module="04" data-reveal><span class="section-kicker">[ 04 ] YOUR NEXT SESSION</span><h2>Bring the question.<br><span>MindLarp is coming soon.</span></h2><p>Larp 1 and Larp 1 Code have not been released yet. Create your account and API keys today — chat and API responses go live at launch.</p><div class="button-row"><a href="${escapeHtml(chatUrl() ? '/api/chat-sso' : '/console')}" class="button button-primary">Start chat ${icon('arrow')}</a><a href="/console" class="button button-ghost">Open console</a></div><div class="console-cta-word" aria-hidden="true">M_</div></section>`;
  return publicLayout({ title: 'The open intelligence model family', description: 'Meet MindLarp Larp 1 and Larp 1 Code: two AI models for everyday work and deeper reasoning. Coming soon — start a chat or build with one simple API.', path: '/', content, bodyClass: 'home-page' });
}

export function modelsPage() {
  const rows = models.map((model) => `<a class="model-row" href="/models/${model.slug}"><span class="model-row-index">${model.index}</span><div><h2>${model.name}</h2><p>${model.description}</p></div><div class="model-row-meta"><span class="release-tag">${model.status.toUpperCase()}</span><span>${model.context} context</span><span>${model.latency}</span></div>${icon('arrow')}</a>`).join('');
  const content = `<section class="page-hero"><span class="section-kicker">THE MINDLARP FAMILY</span><h1>Choose your<br>way of thinking<span class="accent-dot">.</span></h1><p>Two models. One coherent family. Each is tuned for a different balance of speed, capability, and depth. Neither model has been released yet — both are coming soon.</p></section><section class="model-list">${rows}</section><section class="section comparison-section"><span class="section-kicker">AT A GLANCE</span><h2>Compare the family.</h2><div class="table-wrap"><table class="comparison-table"><thead><tr><th>Model</th><th>Best for</th><th>Context</th><th>Input / 1M</th><th>Output / 1M</th></tr></thead><tbody>${models.map((m) => `<tr><td><a href="/models/${m.slug}">${m.name}</a></td><td>${m.latency}</td><td>${m.context}</td><td>${m.inputPrice}</td><td>${m.outputPrice}</td></tr>`).join('')}</tbody></table></div></section>`;
  return publicLayout({ title: 'Models', path: '/models', content });
}

export function modelPage(model) {
  const content = `<section class="model-detail-hero"><div><a href="/models" class="back-link">← All models</a><span class="section-kicker">${model.eyebrow}</span><span class="release-tag">${model.status.toUpperCase()}</span><h1>${model.name}<span class="accent-dot">.</span></h1><p>${model.longDescription}</p><div class="alert warning" role="status"><strong>${model.name} has not been released yet.</strong> It is still in development. Create an API key now to be ready — requests go live at launch.</div><div class="button-row"><a href="/console/keys" class="button button-primary">Get an API key ${icon('arrow')}</a><a href="/docs/api-reference" class="button button-ghost">API reference</a></div></div>${modelArtwork(true)}</section>
  <section class="model-specs"><div><span>CONTEXT WINDOW</span><strong>${model.context}</strong><small>tokens</small></div><div><span>INPUT</span><strong>${model.inputPrice}</strong><small>per 1M tokens</small></div><div><span>OUTPUT</span><strong>${model.outputPrice}</strong><small>per 1M tokens</small></div><div><span>LATENCY</span><strong class="spec-text">${model.latency}</strong><small>response profile</small></div></section>
  <section class="section"><div class="section-heading"><div><span class="section-kicker">CAPABILITIES</span><h2>Made for the whole task.</h2></div></div><div class="capability-grid">${model.capabilities.map((capability, i) => `<div><span>0${i + 1}</span><h3>${capability}</h3><p>${['Generate clear, useful text that stays aligned with your instructions and tone.', 'Connect models to your tools with structured, reliable function calls.', 'Get valid structured output that fits naturally into your application.', 'Deliver answers token by token for fast, responsive experiences.'][i]}</p></div>`).join('')}</div></section>
  <section class="section"><div class="section-heading"><div><span class="section-kicker">MAKE A REQUEST</span><h2>Meet ${model.shortName} in code.</h2></div></div><div class="code-window"><div class="code-toolbar"><span>request.sh</span><button class="copy-button js-copy" data-copy-target="model-code" type="button">${icon('copy')} Copy</button></div><pre id="model-code"><code>curl https://api.mindlarp.ai/v1/chat/completions \\
  -H <span class="code-green">"Authorization: Bearer $MINDLARP_API_KEY"</span> \\
  -H <span class="code-green">"Content-Type: application/json"</span> \\
  -d <span class="code-green">'{
    "model": "${model.id}",
    "messages": [{"role": "user", "content": "Explain your approach."}]
  }'</span></code></pre></div><p class="panel-note">This example is for launch. Until the models are released, the API returns <code>503 inference_not_configured</code> instead of an answer.</p></section>
  <section class="model-next"><span>NOT SURE WHICH TO CHOOSE?</span><h2>Start with Larp 1.<br>Go deeper with Larp 1 Code.</h2><a href="/models" class="text-link">Compare all models ${icon('arrow')}</a></section>`;
  return publicLayout({ title: model.name, description: model.description, path: `/models/${model.slug}`, content });
}

export function pricingPage() {
  const planCards = plans.map((plan) => {
    const action = `<a class="button ${plan.featured ? 'button-primary' : 'button-ghost'}" href="/console/billing">Choose in Console ${icon('arrow')}</a>`;
    return `<article class="plan-card ${plan.featured ? 'featured' : ''}">${plan.featured ? '<span class="plan-badge">MOST POPULAR</span>' : ''}<span class="micro-label">${plan.tagline}</span><h3>${plan.name}</h3><div class="plan-price">$${plan.price}<span class="plan-price-rub"> = ${formatRub(plan.rubPrice)} ₽</span><small> / 30 days</small></div><ul class="plan-features">${plan.features.map((feature) => `<li>${feature}</li>`).join('')}</ul>${action}</article>`;
  }).join('');
  const content = `<section class="page-hero"><span class="section-kicker">LAUNCH PRICING</span><h1>Free while<br>we launch<span class="accent-dot">.</span></h1><p>Both models are coming soon. At launch they will be free: $0 for input and output tokens. Usage is tracked in the console. Optional Pro, Plus, and Studio plans grant 30 days of access per successful payment; renewal is manual for now.</p></section><section class="pricing-grid">${models.map((model) => `<article class="pricing-card ${model.slug === 'larp-1' ? 'featured' : ''}"><span class="micro-label">${model.eyebrow}</span><span class="release-tag">${model.status.toUpperCase()}</span><h2>${model.shortName}</h2><p>${model.description}</p><div class="price-line"><span>Input</span><strong>${model.inputPrice}<small> / 1M tokens</small></strong></div><div class="price-line"><span>Output</span><strong>${model.outputPrice}<small> / 1M tokens</small></strong></div><a href="/console/keys" class="button ${model.slug === 'larp-1' ? 'button-primary' : 'button-ghost'}">Build with ${model.shortName} ${icon('arrow')}</a></article>`).join('')}</section><section class="section plans-section"><span class="section-kicker">SUBSCRIPTION PLANS</span><h2>Pick your pace.</h2><p class="plans-intro">Checkout is available through a configured Platega.io merchant account. AliPay and WeChat Pay are awaiting provider confirmation.</p>${planCards}<p class="legal-footnote">${escapeHtml(billingFootnote('en'))}</p></section><section class="section faq-section"><span class="section-kicker">QUESTIONS, ANSWERED</span><h2>The useful details.</h2><details><summary>How does token billing work? ${icon('plus')}</summary><p>During the launch period input and output tokens are free. Paid plans are a flat 30-day access period; your daily request limit depends on the plan.</p></details><details><summary>Can I set spending limits? ${icon('plus')}</summary><p>Workspace-level usage is visible in the console. Key expiration and scoped permissions help limit access.</p></details><details><summary>Is there a free tier? ${icon('plus')}</summary><p>Yes. Both models are free during the launch period. Pro, Plus, and Studio are optional paid plans with higher daily request limits.</p></details><details><summary>How do I renew or cancel? ${icon('plus')}</summary><p>Payments are not automatically renewed. Choose a plan again in Console → Billing to renew; no recurring charge is made.</p></details></section>`;
  return publicLayout({ title: 'Pricing', path: '/pricing', content });
}

export function changelogPage() {
  const content = `<section class="page-hero compact"><span class="section-kicker">CHANGELOG</span><h1>New thoughts.<br>Better thinking.</h1></section><section class="changelog-list"><article><time datetime="2026-11-20">NOV 20, 2026</time><span class="release-tag">COMING SOON</span><h2>Introducing the MindLarp Larp 1 family.</h2><p>Our first coherent family of models is coming soon: Larp 1 for everyday intelligence and Larp 1 Code for your most demanding engineering work.</p><ul><li>Two model identifiers</li><li>Function calling and structured JSON output</li><li>Streaming chat completions</li><li>Workspace console with scoped API keys</li></ul></article><article><time datetime="2026-11-07">NOV 07, 2026</time><span class="release-tag">PLATFORM</span><h2>A clearer developer console.</h2><p>Manage credentials, understand usage, and configure your workspace without losing your train of thought.</p></article></section>`;
  return publicLayout({ title: 'Changelog', path: '/changelog', content });
}

export function legalPage() {
  const content = `<article class="prose-page"><span class="section-kicker">LEGAL & PRIVACY</span><h1>Legal documents.</h1><p class="lead">The full User Agreement (public offer) and Privacy Policy that govern your use of MindLarp, in English and Russian.</p><h2>User Agreement</h2><p>The terms of service, payment, refunds, and liability, including the current plan appendix.</p><p><a href="/terms">Read the User Agreement</a> · <a href="/ru/terms" hreflang="ru">Русская версия</a></p><h2>Privacy Policy</h2><p>How MindLarp collects, processes, stores, and protects personal data.</p><p><a href="/privacy">Read the Privacy Policy</a> · <a href="/ru/privacy" hreflang="ru">Русская версия</a></p><h2>Support</h2><p>For questions about these documents or your data, contact <a href="mailto:${supportEmail}">${supportEmail}</a>.</p></article>`;
  return publicLayout({ title: 'Legal & privacy', path: '/legal', content });
}

export function statusPage({ websiteOk = false, chatOk = false } = {}) {
  const websiteLabel = websiteOk ? 'Operational' : 'Degraded';
  const chatLabel = chatOk ? 'Reachable' : 'Unavailable';
  const overallLabel = websiteOk && chatOk ? 'Core services responding' : 'Service disruption detected';
  const content = `<section class="page-hero compact"><span class="section-kicker">SYSTEM STATUS</span><h1>A clear view<br>of the system.</h1><p><span class="status-dot"></span> ${overallLabel}</p></section><section class="status-list"><div><span><span class="status-dot"></span> Website &amp; database</span><strong>${websiteLabel}</strong></div><div><span><span class="status-dot"></span> Chat service</span><strong>${chatLabel}</strong></div><div><span><span class="status-dot"></span> Authentication</span><strong class="muted">Not independently checked</strong></div><div><span><span class="status-dot"></span> Model inference</span><strong class="muted">Coming soon</strong></div></section>`;
  return publicLayout({ title: 'System status', path: '/status', content });
}

export function notFoundContent() {
  return `<section class="not-found"><span class="section-kicker">ERROR / 404</span><h1>Lost train<br>of thought<span class="accent-dot">.</span></h1><p>This page does not exist. The idea might still be out there.</p><a class="button button-primary" href="/">Back to home ${icon('arrow')}</a></section>`;
}

export function notFoundPage() {
  return publicLayout({ title: 'Page not found', path: '', content: notFoundContent() });
}

export function authContent({ mode, error = '', notice = '', values = {}, next = '' }) {
  const setup = mode === 'setup';
  const register = mode === 'register';
  const login = mode === 'login';
  const action = `/actions/auth/${mode}`;
  const heading = setup ? 'Create the owner account' : register ? 'Create your account' : 'Sign in to MindLarp';
  const googleIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.9h5.4a4.7 4.7 0 0 1-2 3v2.6h3.3c1.9-1.8 2.9-4.4 2.9-7.5Z"/><path fill="currentColor" d="M12 22c2.7 0 5-.9 6.6-2.3l-3.3-2.6c-.9.6-2 1-3.3 1a5.9 5.9 0 0 1-5.5-4H3.3v2.6A10 10 0 0 0 12 22Z" opacity=".75"/><path fill="currentColor" d="M6.5 14a6 6 0 0 1 0-3.9V7.5H3.3a10 10 0 0 0 0 9l3.2-2.6Z" opacity=".55"/><path fill="currentColor" d="M12 6a5.4 5.4 0 0 1 3.8 1.5l2.9-2.9A10 10 0 0 0 3.3 7.5l3.2 2.6A5.9 5.9 0 0 1 12 6Z" opacity=".9"/></svg>';
  const githubIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 .8a11.4 11.4 0 0 0-3.6 22.2c.6.1.8-.3.8-.6v-2.2c-3.3.7-4-1.4-4-1.4-.5-1.4-1.3-1.8-1.3-1.8-1.1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1.1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.8-1.6-2.6-.3-5.4-1.3-5.4-5.9 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0C17.5 4.3 18.5 4.6 18.5 4.6c.6 1.7.2 2.9.1 3.2.8.8 1.2 1.9 1.2 3.2 0 4.6-2.8 5.6-5.4 5.9.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A11.4 11.4 0 0 0 12 .8Z"/></svg>';
  const discordIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M19.7 5.2A18.2 18.2 0 0 0 15.2 4l-.2.4a16.8 16.8 0 0 0-6 0L8.8 4a18.2 18.2 0 0 0-4.5 1.2C1.5 9.5.7 13.7 1.1 17.8a18.4 18.4 0 0 0 5.5 2.8l1.2-2a11.8 11.8 0 0 1-1.9-.9l.5-.4a13.2 13.2 0 0 0 11.2 0l.5.4a11.8 11.8 0 0 1-1.9.9l1.2 2a18.4 18.4 0 0 0 5.5-2.8c.5-4.8-.8-8.9-3.2-12.6ZM8.7 14.8c-1.1 0-2-1-2-2.2s.9-2.2 2-2.2 2 1 2 2.2-.9 2.2-2 2.2Zm6.6 0c-1.1 0-2-1-2-2.2s.9-2.2 2-2.2 2 1 2 2.2-.9 2.2-2 2.2Z"/></svg>';
  const oauth = login || register ? `<div class="oauth-divider">OR CONTINUE WITH</div><div class="oauth-buttons"><a class="oauth-button" href="/auth/google${next === '/api/chat-sso' ? '?next=/api/chat-sso' : ''}">${googleIcon} Google</a><a class="oauth-button" href="/auth/github${next === '/api/chat-sso' ? '?next=/api/chat-sso' : ''}">${githubIcon} GitHub</a><a class="oauth-button" href="/auth/discord${next === '/api/chat-sso' ? '?next=/api/chat-sso' : ''}">${discordIcon} Discord</a></div>` : '';
  const content = `<section class="auth-shell"><div class="auth-aside"><a href="/" class="auth-back">← Back to MindLarp</a><div><span class="section-kicker">YOUR WORKSPACE</span><h1>A place for<br>your next idea<span class="accent-dot">.</span></h1></div><p>One account. Every model.<br>Chat, API, usage, and billing.</p></div><div class="auth-form-wrap"><form class="auth-form" method="post" action="${action}"><span class="section-kicker">${setup ? 'FIRST TIME SETUP' : register ? 'JOIN MINDLARP' : 'WELCOME BACK'}</span><h2>${heading}</h2><p>${setup ? 'The first account owns this MindLarp instance.' : register ? 'Create an account to chat and build with the API.' : 'Sign in with your email and password or a connected social account.'}</p>${error ? `<div class="alert error" role="alert">${escapeHtml(error)}</div>` : ''}${notice ? `<div class="alert success" role="status">${escapeHtml(notice)}</div>` : ''}${!login ? `<label>Your name<input type="text" name="displayName" autocomplete="name" required maxlength="80" value="${escapeHtml(values.displayName || '')}" placeholder="Ada Lovelace"></label>` : ''}<label>Email address<input type="email" name="email" autocomplete="email" required maxlength="254" value="${escapeHtml(values.email || '')}" placeholder="you@company.com"></label><label>Password<input type="password" name="password" autocomplete="${login ? 'current-password' : 'new-password'}" required minlength="${login ? 1 : 12}" placeholder="${login ? 'Your password' : 'At least 12 characters'}"></label>${!login ? '<label>Confirm password<input type="password" name="confirmPassword" autocomplete="new-password" required minlength="12" placeholder="Repeat your password"></label>' : ''}${login && next === '/api/chat-sso' ? '<input type="hidden" name="next" value="/api/chat-sso">' : ''}${!login ? consentLabel('<input type="checkbox" name="consent" value="accepted" required>') : ''}<button class="button button-primary button-full" type="submit">${setup ? 'Create workspace' : register ? 'Create account' : 'Sign in'} ${icon('arrow')}</button>${oauth}<p class="auth-switch">${login ? 'Need help? <a href="mailto:${supportEmail}">Contact support</a><br>New to MindLarp? <a href="/register">Create an account</a>' : 'Already registered? <a href="/login">Sign in</a>'}</p><p class="auth-hint">No email confirmation is required. If you first joined with Google, GitHub, or Discord, sign in with that provider once, then set a password in Console → Settings.</p></form></div></section>`;
  return content;
}

export function authPage(options) {
  const title = options.mode === 'setup' ? 'Set up workspace' : options.mode === 'register' ? 'Create account' : 'Sign in';
  return publicLayout({ title, path: '/console', content: authContent(options), bodyClass: 'auth-page' });
}

export function forgotPasswordPage({ error = '', notice = '', email = '' } = {}) {
  const content = `<section class="auth-shell"><div class="auth-aside"><a href="/" class="auth-back">← Back to MindLarp</a><div><span class="section-kicker">ACCOUNT RECOVERY</span><h1>Back to<br>your next idea<span class="accent-dot">.</span></h1></div><p>A secure, one-time link.<br>Valid for 30 minutes.</p></div><div class="auth-form-wrap"><form class="auth-form" method="post" action="/actions/auth/forgot-password"><span class="section-kicker">RESET PASSWORD</span><h2>Recover your account</h2><p>Enter your account email. If it matches an account, we will send password reset instructions.</p>${error ? `<div class="alert error" role="alert">${escapeHtml(error)}</div>` : ''}${notice ? `<div class="alert success" role="status">${escapeHtml(notice)}</div>` : ''}<label>Email address<input type="email" name="email" autocomplete="email" required maxlength="254" value="${escapeHtml(email)}" placeholder="you@company.com"></label><button class="button button-primary button-full" type="submit">Send reset link ${icon('arrow')}</button><p class="auth-switch">Remembered your password? <a href="/login">Sign in</a></p></form></div></section>`;
  return publicLayout({ title: 'Recover account', path: '/forgot-password', content, bodyClass: 'auth-page' });
}

export function resetPasswordPage({ token = '', error = '' } = {}) {
  const content = `<section class="auth-shell"><div class="auth-aside"><a href="/" class="auth-back">← Back to MindLarp</a><div><span class="section-kicker">ACCOUNT RECOVERY</span><h1>A fresh start.<br>Same workspace<span class="accent-dot">.</span></h1></div><p>Choose a strong password.<br>Existing sessions will be signed out.</p></div><div class="auth-form-wrap"><form class="auth-form" method="post" action="/actions/auth/reset-password"><span class="section-kicker">NEW PASSWORD</span><h2>Choose a new password</h2><p>Use at least 12 characters. This reset link can only be used once.</p>${error ? `<div class="alert error" role="alert">${escapeHtml(error)}</div>` : ''}<input type="hidden" name="token" value="${escapeHtml(token)}"><label>New password<input type="password" name="password" autocomplete="new-password" required minlength="12" maxlength="1024" placeholder="At least 12 characters"></label><label>Confirm new password<input type="password" name="confirmPassword" autocomplete="new-password" required minlength="12" maxlength="1024" placeholder="Repeat your password"></label><button class="button button-primary button-full" type="submit">Update password ${icon('arrow')}</button><p class="auth-switch"><a href="/forgot-password">Request a new reset link</a></p></form></div></section>`;
  return publicLayout({ title: 'Choose a new password', path: '/reset-password', content, bodyClass: 'auth-page' });
}
