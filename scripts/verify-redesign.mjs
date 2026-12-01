// Interactive verification of the MindLarp console redesign.
// Drives the system Chromium over CDP using Node built-ins only (no extra deps).
// Usage: node scripts/verify-redesign.mjs [baseUrl]

import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const BASE = process.argv[2] || 'http://localhost:5173';
const PORT = 9333;
const SHOTS = path.resolve('.qwen/tmp/shots');
mkdirSync(SHOTS, { recursive: true });

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const chrome = spawn('/usr/bin/chromium', [
  '--headless=new',
  '--no-sandbox',
  '--disable-gpu',
  '--enable-unsafe-swiftshader',
  '--hide-scrollbars',
  '--window-size=1440,900',
  // Headless reports no pointing device; force hover/fine so the custom cursor initializes.
  '--blink-settings=primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4',
  `--remote-debugging-port=${PORT}`,
  'about:blank',
], { stdio: 'ignore' });

async function waitForDebugger() {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    try {
      const response = await fetch(`http://127.0.0.1:${PORT}/json/list`);
      const targets = await response.json();
      const page = targets.find((target) => target.type === 'page');
      if (page?.webSocketDebuggerUrl) return page.webSocketDebuggerUrl;
    } catch {
      /* not up yet */
    }
    await sleep(250);
  }
  throw new Error('Chromium debugger never came up');
}

const wsUrl = await waitForDebugger();
const socket = new WebSocket(wsUrl);
await new Promise((resolve, reject) => {
  socket.onopen = resolve;
  socket.onerror = reject;
});

let nextId = 1;
const pending = new Map();
const consoleErrors = [];
const pageErrors = [];
const failedRequests = [];

socket.onmessage = (event) => {
  const message = JSON.parse(event.data);
  if (message.id && pending.has(message.id)) {
    const { resolve, reject } = pending.get(message.id);
    pending.delete(message.id);
    if (message.error) reject(new Error(message.error.message));
    else resolve(message.result);
  }
  if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') {
    consoleErrors.push(message.params.args.map((arg) => arg.value ?? arg.description ?? '').join(' '));
  }
  if (message.method === 'Runtime.exceptionThrown') {
    pageErrors.push(message.params.exceptionDetails.exception?.description || message.params.exceptionDetails.text);
  }
  if (message.method === 'Network.loadingFailed') {
    failedRequests.push(`${message.params.errorText} ${message.params.requestId}`);
  }
};

function send(method, params = {}) {
  const id = nextId;
  nextId += 1;
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
    socket.send(JSON.stringify({ id, method, params }));
  });
}

async function evaluate(expression) {
  const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || 'evaluate failed');
  return result.result.value;
}

async function shot(name) {
  const { data } = await send('Page.captureScreenshot', { format: 'png' });
  writeFileSync(path.join(SHOTS, `${name}.png`), Buffer.from(data, 'base64'));
  console.log(`shot: ${name}`);
}

async function terminal(command) {
  return evaluate(`(() => {
    const input = document.querySelector('[data-terminal-input]');
    const form = document.querySelector('[data-terminal-form]');
    input.value = ${JSON.stringify(command)};
    form.requestSubmit();
    const out = document.querySelector('[data-terminal-output]');
    return out.innerText.slice(-900);
  })()`);
}

const report = { checks: [], consoleErrors, pageErrors, failedRequests };
function check(name, ok, detail = '') {
  report.checks.push({ name, ok: Boolean(ok), detail });
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ` — ${detail}` : ''}`);
}

await send('Page.enable');
await send('Runtime.enable');
await send('Network.enable');
await send('Browser.grantPermissions', { permissions: ['clipboardReadWrite', 'clipboardSanitizedWrite'], origin: BASE }).catch(() => {});

// ---------- Desktop ----------
await send('Page.navigate', { url: `${BASE}/` });
await sleep(6500); // boot sequence + hero intro + scene fly-in

check('boot overlay dismissed', await evaluate(`!document.querySelector('.boot-overlay') || document.querySelector('.boot-overlay').classList.contains('is-done')`));
await send('Page.reload');
await sleep(700);
check('boot plays on every load', await evaluate(`Boolean(document.querySelector('.boot-overlay')) && !document.querySelector('.boot-overlay').classList.contains('is-done')`));
await shot('after-boot-desktop');
await sleep(3200);
check('global scale 110%', await evaluate(`document.body.style.zoom === '1.1'`), await evaluate(`document.body.style.zoom`));
check('local fonts only', await evaluate(`performance.getEntriesByType('resource').every((r) => !/fonts\\.googleapis|fonts\\.gstatic/.test(r.name))`));
check('font files loaded', await evaluate(`performance.getEntriesByType('resource').filter((r) => /\\.woff2/.test(r.name)).length >= 2`));
check('webgl scene live', await evaluate(`Boolean(document.querySelector('.scene-layer canvas'))`));
check('no horizontal overflow', await evaluate(`document.documentElement.scrollWidth <= window.innerWidth + 1`), await evaluate(`[document.documentElement.scrollWidth, window.innerWidth]`));
check('hero title decoded', await evaluate(`document.querySelector('[data-hero-title]').innerText.replace(/\\s/g, '').includes('Intelligence.')`));
const gutters = await evaluate(`(() => {
  const zoom = Number(document.body.style.zoom) || 1;
  const brand = document.querySelector('.public-header .brand').getBoundingClientRect().x;
  const announce = document.querySelector('.announcement > span').getBoundingClientRect().x;
  const section = document.querySelector('#family');
  const content = section.getBoundingClientRect().x + parseFloat(getComputedStyle(section).paddingLeft) * zoom;
  return [brand, announce, content].map((v) => +v.toFixed(1));
})()`);
check('link edges aligned at 110%', Math.max(...gutters) - Math.min(...gutters) <= 1.5, gutters.join(' / '));
const heroLayout = await evaluate(`(() => {
  const grid = document.querySelector('.hero-grid').getBoundingClientRect();
  const copy = document.querySelector('.hero-copy').getBoundingClientRect();
  const visual = document.querySelector('.hero-visual').getBoundingClientRect();
  return { copyBottomGap: +(grid.bottom - copy.bottom).toFixed(1), visualAboveCopy: visual.bottom <= copy.top + 4, copyInFirstScreen: copy.bottom <= window.innerHeight + 2 };
})()`);
check('hero copy block at bottom', heroLayout.copyBottomGap <= 4 && heroLayout.visualAboveCopy && heroLayout.copyInFirstScreen, JSON.stringify(heroLayout));
await shot('after-hero-desktop');

// Terminal commands
const helpOut = await terminal('help');
check('terminal help', helpOut.includes('AVAILABLE COMMANDS'));
const modelsOut = await terminal('models');
check('terminal models honest', modelsOut.includes('MindLarp-Larp-1-Code') && modelsOut.includes('COMING SOON'));
const statusOut = await terminal('status');
check('terminal status 503', statusOut.includes('503'));
const badOut = await terminal('definitely-not-a-command');
check('terminal unknown command', badOut.includes('command not found'));
await terminal('scale 100');
check('scale 100 applied', await evaluate(`document.body.style.zoom === '1'`));
await terminal('scale 110');
check('scale 110 restored', await evaluate(`document.body.style.zoom === '1.1'`));
await terminal('fx off');
check('fx off class', await evaluate(`document.body.classList.contains('fx-off')`));
await terminal('fx on');
await terminal('quality low');
await sleep(600);
await terminal('quality high');
await sleep(600);
const soundOut = await terminal('sound off');
check('terminal sound off', soundOut.includes('OFF') && await evaluate(`document.querySelector('[data-sound-toggle]').getAttribute('aria-pressed') === 'false'`));
await terminal('sound on');
await evaluate(`document.querySelector('[data-terminal]').scrollIntoView({ block: 'center' })`);
await sleep(900);
await shot('after-terminal-desktop');

// Copy button
await evaluate(`document.querySelector('#quickstart').scrollIntoView()`);
await sleep(1200);
await evaluate(`document.querySelector('.home-quickstart .js-copy').click()`);
await sleep(300);
check('copy confirm state', await evaluate(`document.querySelector('.home-quickstart .js-copy').textContent.includes('Copied')`));
await shot('after-quickstart-desktop');

// Pinned 3D walkthrough — approach from above so scrollIntoView lands on the pin start
await evaluate(`window.scrollTo(0, 0)`);
await sleep(1200);
await evaluate(`document.querySelector('[data-intro]').scrollIntoView()`);
await sleep(1500);
await evaluate(`window.scrollBy(0, window.innerHeight * 1.0)`);
await sleep(1600);
check('intro pin stage advances', await evaluate(`document.querySelector('[data-intro-stage="1"]').classList.contains('is-active') && document.querySelector('[data-intro-count]').textContent === '02'`));
check('intro pinned without overflow', await evaluate(`document.documentElement.scrollWidth <= window.innerWidth + 1`), await evaluate(`[document.documentElement.scrollWidth, window.innerWidth]`));
await shot('after-intro-desktop');
await evaluate(`window.scrollBy(0, window.innerHeight * 2.2)`);
await sleep(1600);
check('intro releases to content', await evaluate(`document.querySelector('[data-intro-stage="3"]').classList.contains('is-active') && document.querySelector('[data-intro]').getBoundingClientRect().y < -100`));

// Scroll through sections
for (const [id, name] of [['family', 'family'], ['depth', 'depth'], ['session', 'session']]) {
  await evaluate(`document.querySelector('#${id}').scrollIntoView()`);
  await sleep(1400);
  await shot(`after-${name}-desktop`);
}
check('section scroll-spy', await evaluate(`document.querySelector('[data-nav-module]').textContent.startsWith('MOD:')`));

// Drag orbit on the 3D zone
await evaluate(`window.scrollTo(0, 0)`);
await sleep(1200);
const zone = await evaluate(`(() => { const r = document.querySelector('[data-scene-drag]').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: zone.x, y: zone.y, button: 'left', clickCount: 1 });
for (let step = 1; step <= 8; step += 1) {
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: zone.x + step * 18, y: zone.y + step * 6, button: 'left' });
  await sleep(40);
}
await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: zone.x + 144, y: zone.y + 48, button: 'left' });
await sleep(700);
check('drag orbit no errors', pageErrors.length === 0, pageErrors.join(' | ').slice(0, 200));
await shot('after-drag-desktop');

// Custom cursor must sit exactly under the real pointer under body zoom.
// The ring eases toward the pointer, so poll until it settles (headless fps varies).
await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 700, y: 400 });
let cursorAlign = null;
for (let attempt = 0; attempt < 20; attempt += 1) {
  await sleep(250);
  cursorAlign = await evaluate(`(() => {
    const center = (sel) => { const el = document.querySelector(sel); if (!el) return null; const r = el.getBoundingClientRect(); return { x: +(r.x + r.width / 2).toFixed(1), y: +(r.y + r.height / 2).toFixed(1) }; };
    return { dot: center('.cursor-dot'), ring: center('.cursor-ring') };
  })()`);
  if (cursorAlign?.ring && Math.abs(cursorAlign.ring.x - 700) <= 4 && Math.abs(cursorAlign.ring.y - 400) <= 4) break;
}
check('custom cursor tracks pointer', Boolean(cursorAlign && cursorAlign.dot && cursorAlign.ring) && Math.abs(cursorAlign.dot.x - 700) <= 2 && Math.abs(cursorAlign.dot.y - 400) <= 2 && Math.abs(cursorAlign.ring.x - 700) <= 4 && Math.abs(cursorAlign.ring.y - 400) <= 4, JSON.stringify(cursorAlign));

// Footer status bar
await evaluate(`document.querySelector('.footer-statusbar').scrollIntoView({ block: 'center' })`);
await sleep(900);
check('uptime ticking', await evaluate(`document.querySelector('.footer-statusbar [data-uptime]').textContent !== '00:00:00'`));
await shot('after-footer-desktop');

// ---------- Every route: 110% proof, overflow, 100% comparison ----------
const ROUTES = [
  ['/', 'home'],
  ['/models', 'models'],
  ['/models/larp-1', 'models-larp-1'],
  ['/models/larp-1-code', 'models-larp-1-code'],
  ['/pricing', 'pricing'],
  ['/docs', 'docs'],
  ['/docs/getting-started', 'docs-getting-started'],
  ['/docs/models', 'docs-models'],
  ['/docs/authentication', 'docs-authentication'],
  ['/docs/api-reference', 'docs-api-reference'],
  ['/docs/errors', 'docs-errors'],
  ['/changelog', 'changelog'],
  ['/legal', 'legal'],
  ['/privacy', 'privacy'],
  ['/terms', 'terms'],
  ['/ru/privacy', 'ru-privacy'],
  ['/ru/terms', 'ru-terms'],
  ['/status', 'status'],
  ['/login', 'login'],
  ['/register', 'register'],
  ['/forgot-password', 'forgot-password'],
  ['/console', 'console'],
];
for (const [route, name] of ROUTES) {
  await send('Page.navigate', { url: `${BASE}${route}` });
  await sleep(route === '/' ? 4000 : 3400);
  check(`scale 110 ${route}`, await evaluate(`document.body.style.zoom === '1.1'`));
  check(`no overflow ${route}`, await evaluate(`document.documentElement.scrollWidth <= window.innerWidth + 1`));
  await shot(`after-page-${name}-desktop`);
  await evaluate(`window.localStorage.setItem('mindlarp:scale', '100')`);
  await send('Page.reload');
  await sleep(3200);
  check(`scale 100 ${route}`, await evaluate(`document.body.style.zoom === '1'`));
  await shot(`scale100-page-${name}-desktop`);
  await evaluate(`window.localStorage.setItem('mindlarp:scale', '110')`);
}

// ---------- Mobile 390px ----------
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
await send('Page.navigate', { url: `${BASE}/` });
await sleep(6000);
check('mobile scale 110%', await evaluate(`document.body.style.zoom === '1.1'`));
check('mobile no overflow', await evaluate(`document.documentElement.scrollWidth <= window.innerWidth + 1`), await evaluate(`[document.documentElement.scrollWidth, window.innerWidth]`));
await shot('after-hero-mobile');
await evaluate(`document.querySelector('[data-intro]').scrollIntoView()`);
await sleep(1500);
await evaluate(`window.scrollBy(0, window.innerHeight * 1.0)`);
await sleep(1600);
await shot('after-intro-mobile');
check('mobile intro no overflow', await evaluate(`document.documentElement.scrollWidth <= window.innerWidth + 1`));
await evaluate(`window.scrollTo(0, 0)`);
await sleep(1200);
await evaluate(`document.querySelector('.nav-toggle').click()`);
await sleep(700);
check('mobile menu opens', await evaluate(`document.body.classList.contains('nav-open')`));
await shot('after-menu-mobile');
await evaluate(`document.querySelector('.nav-toggle').click()`);
await sleep(500);
await evaluate(`document.querySelector('#depth').scrollIntoView()`);
await sleep(1200);
await shot('after-depth-mobile');
await evaluate(`document.querySelector('#quickstart').scrollIntoView()`);
await sleep(1200);
check('mobile quickstart no overflow', await evaluate(`document.documentElement.scrollWidth <= window.innerWidth + 1`));
await shot('after-quickstart-mobile');

// ---------- Narrow 360px ----------
await send('Emulation.setDeviceMetricsOverride', { width: 360, height: 780, deviceScaleFactor: 2, mobile: true });
await send('Page.navigate', { url: `${BASE}/` });
await sleep(5000);
check('360px no overflow', await evaluate(`document.documentElement.scrollWidth <= window.innerWidth + 1`), await evaluate(`[document.documentElement.scrollWidth, window.innerWidth]`));
await shot('after-hero-360');

writeFileSync(path.join(SHOTS, 'verify-report.json'), JSON.stringify(report, null, 2));
console.log(`\nconsole errors: ${consoleErrors.length}`);
consoleErrors.slice(0, 8).forEach((line) => console.log('  console:', line.slice(0, 220)));
console.log(`page exceptions: ${pageErrors.length}`);
pageErrors.slice(0, 8).forEach((line) => console.log('  exception:', line.slice(0, 220)));
const failures = report.checks.filter((item) => !item.ok);
console.log(`\n${report.checks.length - failures.length}/${report.checks.length} checks passed`);

socket.close();
chrome.kill();
process.exit(failures.length || pageErrors.length ? 1 : 0);
