// Captures "before" (pre-redesign) screenshots from a server running the old
// code, e.g. a git worktree at HEAD: node scripts/shots-before.mjs http://localhost:5174
// Uses the same route list and framing as scripts/verify-redesign.mjs.

import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const BASE = process.argv[2] || 'http://localhost:5174';
const PORT = 9334;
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

const socket = new WebSocket(await waitForDebugger());
await new Promise((resolve, reject) => {
  socket.onopen = resolve;
  socket.onerror = reject;
});

let nextId = 1;
const pending = new Map();
socket.onmessage = (event) => {
  const message = JSON.parse(event.data);
  if (message.id && pending.has(message.id)) {
    const { resolve, reject } = pending.get(message.id);
    pending.delete(message.id);
    if (message.error) reject(new Error(message.error.message));
    else resolve(message.result);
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

async function waitForPage() {
  for (let attempt = 0; attempt < 50; attempt += 1) {
    const ready = await evaluate(`document.readyState === 'complete' && Boolean(document.querySelector('header, main'))`);
    if (ready) return;
    await sleep(300);
  }
  throw new Error('page never became ready');
}

await send('Page.enable');
await send('Runtime.enable');
await send('Network.enable');
// The old design pulled Google Fonts over the network; block them so headless
// captures never hang on the CDN and fall back to the local monospace stack.
await send('Network.setBlockedURLs', { urls: ['*fonts.googleapis.com*', '*fonts.gstatic.com*'] });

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
  await waitForPage();
  await sleep(1200);
  await shot(`before-page-${name}-desktop`);
}

socket.close();
chrome.kill();
process.exit(0);
