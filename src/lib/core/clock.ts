/**
 * One shared requestAnimationFrame loop for every Lightloop component.
 * All motion in the library is driven from here, so a whole page of
 * controls costs a single rAF callback per frame — and a faked clock
 * (e.g. Playwright's `page.clock`) makes every frame reproducible.
 */
export type FrameCallback = (timeSeconds: number) => void;

const subscribers = new Set<FrameCallback>();
let handle = 0;

export const now = (): number =>
  (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000;

function tick() {
  const t = now();
  for (const fn of Array.from(subscribers)) fn(t);
  handle = subscribers.size > 0 ? requestAnimationFrame(tick) : 0;
}

/** Run `fn` on every animation frame until the returned function is called. */
export function subscribe(fn: FrameCallback): () => void {
  subscribers.add(fn);
  if (!handle && typeof requestAnimationFrame !== 'undefined') {
    handle = requestAnimationFrame(tick);
  }
  return () => {
    subscribers.delete(fn);
  };
}

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}
