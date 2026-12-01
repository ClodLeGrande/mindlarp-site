import { models } from '@/src/content.js';
import { escapeHtml } from '@/src/html.js';
import { applyFx, applyQuality, applyScale, getFx, getQuality, getScale } from './settings.js';
import { setSound, soundEnabled, sfx } from './sound.js';
import { reboot } from './boot.js';

const FEATURES = [
  'Deep reasoning — ambiguous questions, complex constraints.',
  '1M context — documents, conversations, codebases in view.',
  'Tool calling — your functions, structured workflows.',
  'Streaming by default — token-by-token output.',
  'Your credentials — scoped keys, expiration, revocation.',
  'Visible usage — requests, tokens, billing in one workspace.',
];

function scrollToSection(selector) {
  const event = new CustomEvent('mindlarp:anchor', { detail: { selector }, cancelable: true });
  window.dispatchEvent(event);
  if (!event.defaultPrevented) {
    document.querySelector(selector)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

export function initTerminal(root, { heroReady = Promise.resolve() } = {}) {
  const output = root.querySelector('[data-terminal-output]');
  const form = root.querySelector('[data-terminal-form]');
  const input = root.querySelector('[data-terminal-input]');
  if (!output || !form || !input) return () => {};

  const endpoint = root.dataset.endpoint || '/v1/chat/completions';
  const controller = new AbortController();
  const { signal } = controller;
  const history = [];
  let historyIndex = -1;
  let draft = '';

  const commands = {
    help: () => [
      '<b>AVAILABLE COMMANDS</b>',
      '  help                 this list',
      '  models               the MindLarp model family',
      '  features             what the family can do',
      '  quickstart           zero to first response',
      '  status               lab + API status (honest)',
      '  account              create account / API keys',
      '  sound on|off         interface sound',
      '  fx on|off            glow / scanlines / noise',
      '  quality low|high     3D render quality',
      '  scale 100|110        global UI scale',
      '  reboot               replay the boot sequence',
      '  clear                clear the screen',
      '<span class="t-dim">↑/↓ history · TAB autocomplete</span>',
    ],
    models: () => [
      '<b>THE MINDLARP FAMILY</b> — 2 models, one OpenAI-compatible API',
      ...models.flatMap((model) => [
        `  <b>${escapeHtml(model.name)}</b>  <span class="t-dim">${escapeHtml(model.eyebrow)}</span>`,
        `    id ${escapeHtml(model.id)} · CONTEXT ${model.context} · PROFILE ${model.latency} · <span class="t-warn">COMING SOON</span>`,
      ]),
      '<span class="t-dim">explore: /models/larp-1 · /models/larp-1-code</span>',
    ],
    features: () => ['<b>MODEL FAMILY CAPABILITIES</b>', ...FEATURES.map((feature, index) => `  0${index + 1}  ${feature}`)],
    quickstart: () => {
      scrollToSection('#quickstart');
      return [
        '<b>QUICKSTART</b> — one key, one endpoint',
        '  01  Create a scoped API key (secret shown once)',
        '  02  Choose your model: Larp 1 or Larp 1 Code',
        '  03  POST ' + escapeHtml(endpoint),
        '  <span class="t-warn">Until launch the API returns 503 instead of an answer.</span>',
        '<span class="t-dim">scrolling to [03] QUICKSTART…</span>',
      ];
    },
    status: () => [
      '<b>LAB STATUS</b>',
      '  SYS ................. <b>ONLINE</b>',
      '  LAB.STATUS .......... <span class="t-warn">PRE-LAUNCH</span>',
      '  MindLarp-Larp-1 ..... <span class="t-warn">COMING SOON</span>',
      '  MindLarp-Larp-1-Code  <span class="t-warn">COMING SOON</span>',
      '  API ................. <span class="t-warn">503 inference_not_configured until launch</span>',
      '  chat + API responses go live at launch.',
    ],
    account: () => {
      scrollToSection('#session');
      return [
        '<b>YOUR NEXT SESSION</b>',
        '  create account ...... <a href="/register">/register</a>',
        '  sign in ............. <a href="/login">/login</a>',
        '  API keys ............ <a href="/console/keys">/console/keys</a>',
        '<span class="t-dim">scrolling to [04] YOUR NEXT SESSION…</span>',
      ];
    },
    clear: () => {
      output.innerHTML = '';
      return [];
    },
    sound: (arg) => {
      if (arg !== 'on' && arg !== 'off') return ['usage: sound on|off  (currently ' + (soundEnabled() ? 'on' : 'off') + ')'];
      setSound(arg === 'on');
      return [`interface sound <b>${arg.toUpperCase()}</b>`];
    },
    fx: (arg) => {
      if (arg !== 'on' && arg !== 'off') return ['usage: fx on|off  (currently ' + (getFx() ? 'on' : 'off') + ')'];
      applyFx(arg === 'on');
      return [`glow / scanlines / noise <b>${arg.toUpperCase()}</b>`];
    },
    quality: (arg) => {
      if (arg !== 'low' && arg !== 'high') return ['usage: quality low|high  (currently ' + getQuality() + ')'];
      applyQuality(arg);
      return [`3D render quality <b>${arg.toUpperCase()}</b>`];
    },
    scale: (arg) => {
      if (arg !== '100' && arg !== '110') return ['usage: scale 100|110  (currently ' + getScale() + ')'];
      applyScale(Number(arg));
      return [`global UI scale <b>${arg}%</b> — persisted to this browser`];
    },
    reboot: () => {
      window.setTimeout(() => reboot(), 350);
      return ['rebooting lab console…'];
    },
  };

  const commandNames = Object.keys(commands);

  function print(lines) {
    lines.forEach((html) => {
      const row = document.createElement('div');
      row.className = 'terminal-line terminal-out';
      row.innerHTML = html;
      output.append(row);
    });
    while (output.childElementCount > 220) output.firstElementChild.remove();
    output.scrollTop = output.scrollHeight;
  }

  function execute(raw) {
    const trimmed = raw.trim();
    if (!trimmed) return;
    history.push(trimmed);
    historyIndex = history.length;
    draft = '';

    const echo = document.createElement('div');
    echo.className = 'terminal-line';
    echo.innerHTML = `<span class="terminal-prompt">❯</span><span>${escapeHtml(trimmed)}</span>`;
    output.append(echo);

    const [name, ...args] = trimmed.toLowerCase().split(/\s+/);
    const handler = commands[name];
    if (handler) {
      print(handler(args[0]));
      if (name !== 'clear') sfx.confirm();
    } else {
      print([`<span class="t-warn">command not found: ${escapeHtml(name)}</span> — type <b>help</b>`]);
      sfx.error();
    }
    output.scrollTop = output.scrollHeight;
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    execute(input.value);
    input.value = '';
    form.classList.remove('has-value');
  }, { signal });

  input.addEventListener('input', () => {
    form.classList.toggle('has-value', input.value.length > 0);
  }, { signal });

  input.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (!history.length) return;
      if (historyIndex === history.length) draft = input.value;
      historyIndex = Math.max(0, historyIndex - 1);
      input.value = history[historyIndex];
      form.classList.add('has-value');
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (historyIndex >= history.length) return;
      historyIndex += 1;
      input.value = historyIndex === history.length ? draft : history[historyIndex];
      form.classList.toggle('has-value', input.value.length > 0);
    } else if (event.key === 'Tab') {
      event.preventDefault();
      const value = input.value.trim().toLowerCase();
      if (!value) return;
      const matches = commandNames.filter((name) => name.startsWith(value));
      if (matches.length === 1) {
        input.value = matches[0] + ' ';
        form.classList.add('has-value');
        sfx.tick();
      } else if (matches.length > 1) {
        print([`<span class="t-dim">${matches.join('  ')}</span>`]);
      }
    }
  }, { signal });

  root.addEventListener('click', (event) => {
    if (event.target.closest('a') || window.getSelection()?.toString()) return;
    input.focus({ preventScroll: true });
  }, { signal });

  let typeTimer = 0;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const firstLine = output.querySelector('.terminal-line:not(.terminal-muted) span:last-child');
  if (firstLine && !reducedMotion) {
    const fullText = firstLine.textContent;
    firstLine.textContent = '';
    heroReady.then(() => {
      let index = 0;
      const type = () => {
        index += 1;
        firstLine.textContent = fullText.slice(0, index);
        if (index < fullText.length) typeTimer = window.setTimeout(type, 26);
      };
      typeTimer = window.setTimeout(type, 250);
    });
  }

  return () => {
    controller.abort();
    window.clearTimeout(typeTimer);
  };
}
