import { getSound, writeSound } from './settings.js';

let context = null;
let enabled = true;
let lastTick = 0;

function ensureContext() {
  if (!context) {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    context = new Ctor();
  }
  if (context.state === 'suspended') context.resume();
  return context;
}

function blip({ frequency = 880, duration = 0.05, type = 'square', gain = 0.035, slide = 0 }) {
  if (!enabled) return;
  const ctx = ensureContext();
  if (!ctx || ctx.state !== 'running') return;
  const oscillator = ctx.createOscillator();
  const envelope = ctx.createGain();
  const now = ctx.currentTime;
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, now);
  if (slide) oscillator.frequency.exponentialRampToValueAtTime(Math.max(40, frequency + slide), now + duration);
  envelope.gain.setValueAtTime(0.0001, now);
  envelope.gain.exponentialRampToValueAtTime(gain, now + 0.006);
  envelope.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  oscillator.connect(envelope).connect(ctx.destination);
  oscillator.start(now);
  oscillator.stop(now + duration + 0.02);
}

export const sfx = {
  tick() {
    const now = performance.now();
    if (now - lastTick < 70) return;
    lastTick = now;
    blip({ frequency: 2100, duration: 0.022, type: 'sine', gain: 0.014 });
  },
  key() {
    blip({ frequency: 620, duration: 0.045, type: 'square', gain: 0.028, slide: -180 });
  },
  confirm() {
    blip({ frequency: 880, duration: 0.07, type: 'sine', gain: 0.035 });
    window.setTimeout(() => blip({ frequency: 1320, duration: 0.09, type: 'sine', gain: 0.03 }), 75);
  },
  error() {
    blip({ frequency: 220, duration: 0.12, type: 'sawtooth', gain: 0.025, slide: -90 });
  },
};

function syncToggle() {
  document.querySelectorAll('[data-sound-toggle]').forEach((button) => {
    button.setAttribute('aria-pressed', String(enabled));
    button.setAttribute('aria-label', enabled ? 'Mute interface sound' : 'Unmute interface sound');
  });
}

export function setSound(on) {
  enabled = Boolean(on);
  writeSound(enabled);
  syncToggle();
  if (enabled) sfx.confirm();
  window.dispatchEvent(new CustomEvent('mindlarp:sound', { detail: { on: enabled } }));
  return enabled;
}

export function soundEnabled() {
  return enabled;
}

export function initSound() {
  enabled = getSound();
  syncToggle();
  const controller = new AbortController();
  const { signal } = controller;

  const unlock = () => ensureContext();
  window.addEventListener('pointerdown', unlock, { signal, once: true });
  window.addEventListener('keydown', unlock, { signal, once: true });

  document.addEventListener('pointerover', (event) => {
    if (event.target.closest?.('a, button, select, summary, [data-tilt]')) sfx.tick();
  }, { signal });

  document.addEventListener('pointerdown', (event) => {
    if (event.target.closest?.('a, button, select, summary, input, textarea')) sfx.key();
  }, { signal });

  document.addEventListener('click', (event) => {
    const toggle = event.target.closest?.('[data-sound-toggle]');
    if (toggle) setSound(!enabled);
  }, { signal });

  window.addEventListener('mindlarp:sfx', (event) => {
    const name = event.detail?.name;
    if (name && typeof sfx[name] === 'function') sfx[name]();
  }, { signal });

  return () => controller.abort();
}
