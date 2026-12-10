// Honors the reader's reduced-motion preference everywhere animation runs.
const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
export let reducedMotion = mq.matches;
const listeners = new Set<(r: boolean) => void>();
mq.addEventListener('change', (e) => { reducedMotion = e.matches; listeners.forEach((l) => l(reducedMotion)); });
export const onMotionChange = (fn: (r: boolean) => void) => listeners.add(fn);

/** requestAnimationFrame loop throttled to `fps`, paused while the tab is hidden. */
export function loop(fps: number, tick: (t: number, dt: number) => void) {
  let last = 0, raf = 0, running = true;
  const frame = (t: number) => {
    if (!running) return;
    raf = requestAnimationFrame(frame);
    if (t - last < 1000 / fps) return;
    const dt = last ? Math.min(0.25, (t - last) / 1000) : 0;
    last = t; tick(t / 1000, dt);
  };
  raf = requestAnimationFrame(frame);
  return () => { running = false; cancelAnimationFrame(raf); };
}
