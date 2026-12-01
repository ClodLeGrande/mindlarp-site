import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

const SCRAMBLE_CHARS = '01<>/\\|#*+▓░';

function scramble(node, duration = 950) {
  const finalText = node.dataset.text || node.textContent;
  node.dataset.text = finalText;
  const start = performance.now();
  const step = (now) => {
    const progress = Math.min(1, (now - start) / duration);
    const resolved = Math.floor(progress * finalText.length);
    let out = finalText.slice(0, resolved);
    for (let index = resolved; index < finalText.length; index += 1) {
      out += finalText[index] === ' ' ? ' ' : SCRAMBLE_CHARS[(Math.random() * SCRAMBLE_CHARS.length) | 0];
    }
    node.textContent = out;
    if (progress < 1) requestAnimationFrame(step);
    else node.textContent = finalText;
  };
  requestAnimationFrame(step);
}

export function startAnimations({ heroReady = Promise.resolve() } = {}) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
  gsap.registerPlugin(ScrollTrigger);

  const lenis = new Lenis({
    duration: 1.05,
    smoothWheel: true,
    wheelMultiplier: 0.9,
    anchors: { offset: -96 },
  });
  const updateScroll = () => ScrollTrigger.update();
  const tick = (time) => lenis.raf(time * 1000);
  lenis.on('scroll', updateScroll);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);

  const controller = new AbortController();
  const { signal } = controller;

  const header = document.querySelector('[data-header]');
  window.addEventListener('mindlarp:anchor', (event) => {
    const target = document.querySelector(event.detail?.selector || '');
    if (!target) return;
    event.preventDefault();
    const offset = -((header?.getBoundingClientRect().height || 72) + 22);
    lenis.scrollTo(target, { offset });
  }, { signal });

  const onScale = () => {
    lenis.resize();
    ScrollTrigger.refresh();
  };
  window.addEventListener('mindlarp:scale', onScale, { signal });
  document.fonts?.ready.then(() => ScrollTrigger.refresh());

  const context = gsap.context(() => {
    const title = document.querySelector('[data-hero-title]');
    if (title) {
      heroReady.then(() => {
        if (!document.contains(title)) return;
        title.querySelectorAll('[data-scramble]').forEach((node, index) => {
          window.setTimeout(() => scramble(node, 900 + index * 150), index * 180);
        });
        const introTargets = ['.hero-terminal-status', title, '[data-hero-copy]', '[data-hero-actions]', '.hero-capabilities', '[data-hero-chips]', '[data-hero-visual]', '[data-hero-terminal]'];
        gsap.killTweensOf(introTargets);
        const intro = gsap.timeline({ defaults: { ease: 'power3.out' } });
        intro
          .fromTo('.hero-terminal-status', { y: -14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5 })
          .fromTo(title, { y: 46, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9 }, '-=0.25')
          .fromTo('[data-hero-copy]', { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7 }, '-=0.55')
          .fromTo('[data-hero-actions], .hero-capabilities, [data-hero-chips]', { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.55, stagger: 0.09 }, '-=0.4')
          .fromTo('[data-hero-visual]', { opacity: 0, scale: 0.92 }, { opacity: 1, scale: 1, duration: 1.1 }, '-=0.9')
          .fromTo('[data-hero-terminal]', { y: 48, opacity: 0 }, { y: 0, opacity: 1, duration: 0.85 }, '-=0.7');
      });
    }

    ScrollTrigger.batch('[data-reveal]', {
      start: 'top 88%',
      once: true,
      onEnter: (elements) => gsap.fromTo(elements, { y: 36, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, stagger: 0.08, ease: 'power3.out', overwrite: true }),
    });

    const intro = document.querySelector('[data-intro]');
    if (intro) {
      const stages = Array.from(intro.querySelectorAll('[data-intro-stage]'));
      const count = intro.querySelector('[data-intro-count]');
      const bar = intro.querySelector('[data-intro-bar]');
      const emitProgress = (progress) => {
        const index = Math.min(stages.length - 1, Math.floor(progress * stages.length));
        stages.forEach((stage, i) => stage.classList.toggle('is-active', i === index));
        if (count) count.textContent = String(index + 1).padStart(2, '0');
        if (bar) bar.style.width = `${(progress * 100).toFixed(1)}%`;
        window.dispatchEvent(new CustomEvent('mindlarp:intro', { detail: { progress, stage: index } }));
      };
      const space = document.querySelector('[data-intro-space]');
      // ScrollTrigger writes pin sizes and the release offset in raw px, which
      // body zoom multiplies a second time. Restate them in pre-zoom units so
      // the pinned box stays viewport-exact and releases without a jump.
      const compensateZoom = (self) => {
        const zoom = Number(document.body.style.zoom) || 1;
        if (self.isActive) {
          gsap.set(intro, {
            width: window.innerWidth / zoom,
            maxWidth: window.innerWidth / zoom,
            height: window.innerHeight / zoom,
            maxHeight: window.innerHeight / zoom,
          });
        } else if (self.progress >= 1) {
          gsap.set(intro, { y: (self.end - self.start) / zoom });
        }
      };
      ScrollTrigger.create({
        trigger: intro,
        start: 'top top',
        end: () => `+=${space ? space.getBoundingClientRect().height : window.innerHeight * 3}`,
        pin: true,
        pinSpacing: false,
        anticipatePin: 1,
        onUpdate: (self) => { compensateZoom(self); emitProgress(self.progress); },
        onRefresh: (self) => { compensateZoom(self); emitProgress(self.progress); },
      });
    }

    gsap.utils.toArray('[data-parallax]').forEach((layer) => {
      gsap.to(layer, {
        yPercent: Number(layer.dataset.parallax) * 100,
        ease: 'none',
        scrollTrigger: { trigger: document.body, start: 'top top', end: 'max', scrub: 0.6 },
      });
    });

    const hue = document.querySelector('[data-hue]');
    if (hue) {
      const tints = [['#depth', 0.5], ['#quickstart', 0.22], ['#session', 0.6]];
      tints.forEach(([selector, opacity]) => {
        const section = document.querySelector(selector);
        if (!section) return;
        ScrollTrigger.create({
          trigger: section,
          start: 'top 62%',
          end: 'bottom 38%',
          onToggle: (self) => gsap.to(hue, { opacity: self.isActive ? opacity : 0, duration: 0.9, ease: 'sine.out', overwrite: 'auto' }),
        });
      });
    }

    document.querySelectorAll('.stat-card strong').forEach((node) => {
      const text = node.textContent.trim();
      const numeric = Number(text.replace(/[,%]/g, ''));
      if (!Number.isFinite(numeric) || text === '—') return;
      const suffix = text.endsWith('%') ? '%' : '';
      const counter = { value: 0 };
      gsap.to(counter, {
        value: numeric,
        duration: 1.2,
        ease: 'power2.out',
        snap: { value: 1 },
        scrollTrigger: { trigger: node, start: 'top 94%', once: true },
        onUpdate: () => { node.textContent = counter.value.toLocaleString('en-US') + suffix; },
      });
    });

    document.querySelectorAll('.button-primary').forEach((button) => {
      button.addEventListener('mousemove', (event) => {
        const rect = button.getBoundingClientRect();
        gsap.to(button, {
          x: (event.clientX - rect.left - rect.width / 2) * 0.16,
          y: (event.clientY - rect.top - rect.height / 2) * 0.22,
          duration: 0.25,
        });
      }, { signal });
      button.addEventListener('mouseleave', () => gsap.to(button, { x: 0, y: 0, duration: 0.5, ease: 'elastic.out(1, 0.4)' }), { signal });
    });
  });

  return () => {
    controller.abort();
    context.revert();
    lenis.off('scroll', updateScroll);
    lenis.destroy();
    gsap.ticker.remove(tick);
  };
}
