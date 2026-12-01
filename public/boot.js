const SESSION_KEY = 'mindlarp:booted';

const BOOT_LINES = [
  { text: '> mounting neural core ............ ', tail: 'OK', tone: 'ok' },
  { text: '> loading model family [2] ........ ', tail: 'OK', tone: 'ok' },
  { text: '> context window 1M ............... ', tail: 'OK', tone: 'ok' },
  { text: '> tool calling schema ............. ', tail: 'OK', tone: 'ok' },
  { text: '> inference gateway ............... ', tail: 'PRE-LAUNCH', tone: 'warn' },
  { text: '> operator session ................ ', tail: 'READY', tone: 'ok' },
  { text: '> phosphor calibration ............ ', tail: 'OK', tone: 'ok' },
];

function markBooted() {
  try {
    window.sessionStorage.setItem(SESSION_KEY, '1');
  } catch {
    /* session-only flag unavailable */
  }
}

function buildOverlay() {
  const overlay = document.createElement('div');
  overlay.className = 'boot-overlay';
  overlay.setAttribute('role', 'status');
  overlay.setAttribute('aria-label', 'MindLarp lab boot sequence');
  const frame = document.createElement('div');
  frame.className = 'boot-frame hud-corners';
  const brand = document.createElement('div');
  brand.className = 'boot-brand';
  brand.innerHTML = 'mind<b>larp</b>:~$';
  const sub = document.createElement('div');
  sub.className = 'boot-sub';
  sub.textContent = 'NEURAL LAB / CLODLEGRANDE / PRE-LAUNCH';
  const lines = document.createElement('div');
  lines.className = 'boot-lines';
  const bar = document.createElement('div');
  bar.className = 'boot-bar';
  bar.textContent = '[--------------------] 0%';
  const skip = document.createElement('div');
  skip.className = 'boot-skip';
  skip.textContent = 'PRESS ANY KEY / CLICK TO SKIP';
  frame.append(brand, sub, lines, bar, skip);
  overlay.append(frame);
  document.body.append(overlay);
  return { overlay, lines, bar };
}

function renderBar(bar, progress) {
  const filled = Math.round(progress * 20);
  bar.textContent = `[${'#'.repeat(filled)}${'-'.repeat(20 - filled)}] ${Math.round(progress * 100)}%`;
}

export function runBoot({ force = false } = {}) {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!force && reducedMotion) {
    markBooted();
    window.dispatchEvent(new CustomEvent('mindlarp:boot-done'));
    return Promise.resolve();
  }

  return new Promise((resolve) => {
    const { overlay, lines, bar } = buildOverlay();
    const timers = new Set();
    let finished = false;

    const finish = () => {
      if (finished) return;
      finished = true;
      timers.forEach(clearTimeout);
      window.removeEventListener('pointerdown', finish);
      window.removeEventListener('keydown', finish);
      markBooted();
      renderBar(bar, 1);
      overlay.classList.add('is-done');
      const removeTimer = window.setTimeout(() => overlay.remove(), 600);
      timers.add(removeTimer);
      window.dispatchEvent(new CustomEvent('mindlarp:boot-done'));
      resolve();
    };

    window.addEventListener('pointerdown', finish, { once: true });
    window.addEventListener('keydown', finish, { once: true });

    const lineDelay = 240;
    BOOT_LINES.forEach((line, index) => {
      const timer = window.setTimeout(() => {
        if (finished) return;
        const row = document.createElement('div');
        row.className = 'boot-line';
        const head = document.createElement('span');
        head.textContent = line.text;
        const tail = document.createElement('b');
        tail.className = line.tone;
        tail.textContent = line.tail;
        row.append(head, tail);
        lines.append(row);
        renderBar(bar, (index + 1) / (BOOT_LINES.length + 1));
        window.dispatchEvent(new CustomEvent('mindlarp:sfx', { detail: { name: 'tick' } }));
      }, 160 + index * lineDelay);
      timers.add(timer);
    });

    const ignitionTimer = window.setTimeout(() => {
      if (finished) return;
      overlay.classList.add('is-ignition');
      window.dispatchEvent(new CustomEvent('mindlarp:sfx', { detail: { name: 'confirm' } }));
    }, 160 + BOOT_LINES.length * lineDelay - 100);
    timers.add(ignitionTimer);

    const doneTimer = window.setTimeout(finish, 160 + BOOT_LINES.length * lineDelay + 520);
    timers.add(doneTimer);
  });
}

export function reboot() {
  try {
    window.sessionStorage.removeItem(SESSION_KEY);
  } catch {
    /* ignore */
  }
  return runBoot({ force: true });
}
