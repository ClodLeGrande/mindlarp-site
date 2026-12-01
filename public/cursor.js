const TRAIL_COUNT = 6;

export function initCursor() {
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!finePointer || reducedMotion) return () => {};

  const ring = document.createElement('div');
  ring.className = 'cursor-ring';
  const dot = document.createElement('div');
  dot.className = 'cursor-dot';
  const trail = Array.from({ length: TRAIL_COUNT }, () => {
    const node = document.createElement('div');
    node.className = 'cursor-trail';
    return node;
  });
  document.body.append(ring, dot, ...trail);
  document.body.classList.add('has-cursor');

  let targetX = -100;
  let targetY = -100;
  let ringX = -100;
  let ringY = -100;
  let visible = false;
  let frame = 0;
  const trailPositions = trail.map(() => ({ x: -100, y: -100 }));

  const onMove = (event) => {
    targetX = event.clientX;
    targetY = event.clientY;
    if (!visible) {
      visible = true;
      ringX = targetX;
      ringY = targetY;
      trailPositions.forEach((point) => { point.x = targetX; point.y = targetY; });
    }
  };
  const onOver = (event) => {
    ring.classList.toggle('is-active', Boolean(event.target.closest?.('a, button, select, summary, [data-tilt], input, textarea')));
  };
  const onDown = () => ring.classList.add('is-down');
  const onUp = () => ring.classList.remove('is-down');
  const onLeave = () => {
    visible = false;
    document.body.classList.remove('has-cursor');
  };
  const onEnter = () => document.body.classList.add('has-cursor');

  window.addEventListener('pointermove', onMove, { passive: true });
  document.addEventListener('pointerover', onOver, { passive: true });
  window.addEventListener('pointerdown', onDown, { passive: true });
  window.addEventListener('pointerup', onUp, { passive: true });
  document.documentElement.addEventListener('pointerleave', onLeave);
  document.documentElement.addEventListener('pointerenter', onEnter);

  const tick = () => {
    // Pointer coords are viewport px, but body zoom multiplies local px again.
    const zoom = Number(document.body.style.zoom) || 1;
    ringX += (targetX - ringX) * 0.22;
    ringY += (targetY - ringY) * 0.22;
    ring.style.transform = `translate3d(${ringX / zoom}px, ${ringY / zoom}px, 0)`;
    dot.style.transform = `translate3d(${targetX / zoom}px, ${targetY / zoom}px, 0)`;
    let leadX = ringX;
    let leadY = ringY;
    trailPositions.forEach((point, index) => {
      point.x += (leadX - point.x) * 0.35;
      point.y += (leadY - point.y) * 0.35;
      trail[index].style.transform = `translate3d(${point.x / zoom}px, ${point.y / zoom}px, 0)`;
      trail[index].style.opacity = visible ? String(0.4 - index * 0.055) : '0';
      leadX = point.x;
      leadY = point.y;
    });
    frame = requestAnimationFrame(tick);
  };
  frame = requestAnimationFrame(tick);

  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener('pointermove', onMove);
    document.removeEventListener('pointerover', onOver);
    window.removeEventListener('pointerdown', onDown);
    window.removeEventListener('pointerup', onUp);
    document.documentElement.removeEventListener('pointerleave', onLeave);
    document.documentElement.removeEventListener('pointerenter', onEnter);
    document.body.classList.remove('has-cursor');
    ring.remove();
    dot.remove();
    trail.forEach((node) => node.remove());
  };
}
