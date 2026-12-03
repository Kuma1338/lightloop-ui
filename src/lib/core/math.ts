export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
export const mod = (a: number, n: number) => ((a % n) + n) % n;

export type Ease = (u: number) => number;
export const linear: Ease = (u) => u;
export const easeInOutCubic: Ease = (u) =>
  u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
export const easeOutCubic: Ease = (u) => 1 - Math.pow(1 - u, 3);
export const easeInOutSine: Ease = (u) => -(Math.cos(Math.PI * u) - 1) / 2;
/** Overshooting ease used for "pop" moments (knob landing, badge appearing). */
export const easeOutBack: Ease = (u) => {
  const c1 = 1.4;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2);
};
export const smoothstep: Ease = (u) => u * u * (3 - 2 * u);
