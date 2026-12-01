const KEYS = {
  scale: 'mindlarp:scale',
  sound: 'mindlarp:sound',
  fx: 'mindlarp:fx',
  quality: 'mindlarp:quality',
};

function read(key, fallback) {
  try {
    return window.localStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* private mode — settings stay session-only */
  }
}

function emit(name, detail) {
  window.dispatchEvent(new CustomEvent(`mindlarp:${name}`, { detail }));
}

export function getScale() {
  return read(KEYS.scale, '110') === '100' ? 100 : 110;
}

export function applyScale(value, { persist = true } = {}) {
  const scale = Number(value) === 100 ? 100 : 110;
  const factor = scale / 100;
  document.body.style.zoom = String(factor);
  document.documentElement.style.setProperty('--ui-scale', String(factor));
  document.querySelectorAll('[data-scale-indicator]').forEach((node) => {
    node.textContent = `${scale}%`;
  });
  if (persist) write(KEYS.scale, String(scale));
  emit('scale', { scale, factor });
  return scale;
}

export function getFx() {
  return read(KEYS.fx, 'on') !== 'off';
}

export function applyFx(on, { persist = true } = {}) {
  document.body.classList.toggle('fx-off', !on);
  if (persist) write(KEYS.fx, on ? 'on' : 'off');
  emit('fx', { on });
  return on;
}

export function getQuality() {
  const stored = read(KEYS.quality, '');
  if (stored === 'low' || stored === 'high') return stored;
  const coarse = window.matchMedia('(max-width: 760px)').matches || (navigator.hardwareConcurrency || 8) <= 4;
  return coarse ? 'low' : 'high';
}

export function applyQuality(value, { persist = true } = {}) {
  const quality = value === 'low' ? 'low' : 'high';
  if (persist) write(KEYS.quality, quality);
  emit('quality', { quality });
  return quality;
}

export function getSound() {
  return read(KEYS.sound, 'on') !== 'off';
}

export function writeSound(on) {
  write(KEYS.sound, on ? 'on' : 'off');
}

export function initSettings() {
  applyScale(getScale(), { persist: false });
  applyFx(getFx(), { persist: false });
  return () => {};
}
