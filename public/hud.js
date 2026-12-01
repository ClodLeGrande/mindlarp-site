const SESSION_START_KEY = 'mindlarp:session-start';

function sessionStart() {
  try {
    const stored = Number(window.sessionStorage.getItem(SESSION_START_KEY));
    if (stored) return stored;
    const now = Date.now();
    window.sessionStorage.setItem(SESSION_START_KEY, String(now));
    return now;
  } catch {
    return Date.now();
  }
}

function pad(value) {
  return String(value).padStart(2, '0');
}

export function initHud() {
  const controller = new AbortController();
  const { signal } = controller;
  const start = sessionStart();
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const uptimeNodes = () => document.querySelectorAll('[data-uptime]');
  const clockNodes = () => document.querySelectorAll('[data-clock]');

  const tickClock = () => {
    const elapsed = Math.max(0, Math.floor((Date.now() - start) / 1000));
    const uptime = `${pad(Math.floor(elapsed / 3600))}:${pad(Math.floor((elapsed % 3600) / 60))}:${pad(elapsed % 60)}`;
    uptimeNodes().forEach((node) => { node.textContent = uptime; });
    const now = new Date();
    const clock = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
    clockNodes().forEach((node) => { node.textContent = clock; });
  };
  tickClock();
  const clockTimer = window.setInterval(tickClock, 1000);

  const header = document.querySelector('[data-header]');
  const onScroll = () => {
    header?.classList.toggle('is-scrolled', window.scrollY > 24);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { signal, passive: true });

  const modules = [...document.querySelectorAll('[data-module]')];
  const moduleBadge = document.querySelector('[data-nav-module]');
  if (modules.length) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle('in-view', entry.isIntersecting);
      });
      const current = modules.find((section) => section.classList.contains('in-view'));
      if (moduleBadge) {
        if (current) {
          moduleBadge.textContent = `MOD:${current.dataset.module}`;
          moduleBadge.classList.add('is-live');
        } else {
          moduleBadge.textContent = 'MOD:--';
          moduleBadge.classList.remove('is-live');
        }
      }
    }, { rootMargin: '-30% 0px -45% 0px' });
    modules.forEach((section) => spy.observe(section));
    controller.signal.addEventListener('abort', () => spy.disconnect());
  }

  if (finePointer && !reducedMotion) {
    document.querySelectorAll('[data-tilt]').forEach((card) => {
      let frame = 0;
      const onMove = (event) => {
        const rect = card.getBoundingClientRect();
        const px = (event.clientX - rect.left) / rect.width - 0.5;
        const py = (event.clientY - rect.top) / rect.height - 0.5;
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          card.style.transform = `perspective(700px) rotateX(${(-py * 7).toFixed(2)}deg) rotateY(${(px * 9).toFixed(2)}deg) translateY(-2px)`;
        });
      };
      const onLeave = () => {
        cancelAnimationFrame(frame);
        card.style.transform = '';
      };
      card.addEventListener('pointermove', onMove, { signal });
      card.addEventListener('pointerleave', onLeave, { signal });
      signal.addEventListener('abort', () => cancelAnimationFrame(frame));
    });
  }

  return () => {
    controller.abort();
    window.clearInterval(clockTimer);
  };
}
