import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type HTMLAttributes, type ReactNode } from 'react';
import { useStageClock, useStageFrame } from '../LightStage';
import { cx } from '../core/cx';
import { clamp } from '../core/math';

export type BeamType = 'md' | 'sm' | 'line' | 'pulse-inner' | 'pulse-outside';
export type BeamPalette = 'colorful' | 'mono' | 'ocean' | 'sunset' | 'forest' | 'candy' | 'ice' | 'gold';

/** Colour stops for each palette (dark theme). */
export const BEAM_PALETTES: Record<BeamPalette, string[]> = {
  colorful: ['#ff4fa3', '#b86bff', '#5a7dff', '#3fd8ff', '#3dffa8', '#ffa24d'],
  mono: ['#ffffff', '#b9b9be', '#6e6e73', '#d9d9de'],
  ocean: ['#3d7bff', '#57d5ff', '#7a5cff', '#2fb4ff'],
  sunset: ['#ff6a3d', '#ffb056', '#ff3d6e', '#ffd25c'],
  forest: ['#35e08a', '#1fb3a0', '#9be15d', '#2fd2c2'],
  candy: ['#ff5cc8', '#ff7aa8', '#c46bff', '#ff9ad5'],
  ice: ['#9ff3ff', '#57d5ff', '#d9f7ff', '#7ab8ff'],
  gold: ['#ffcf5c', '#ffb02e', '#fff1a8', '#e8a23d'],
};

interface TypePreset {
  radius: number;
  stroke: number; // stroke width px
  inner: number; // inner glow depth px
  bloom: number; // outer bloom blur px
  strokeO: number;
  innerO: number;
  bloomO: number;
  duration: number;
}
const PRESETS: Record<BeamType, TypePreset> = {
  md: { radius: 16, stroke: 1, inner: 14, bloom: 10, strokeO: 0.55, innerO: 0.42, bloomO: 0.05, duration: 1.96 },
  sm: { radius: 18, stroke: 1, inner: 6, bloom: 6, strokeO: 0.45, innerO: 0.25, bloomO: 0.12, duration: 1.96 },
  line: { radius: 21, stroke: 1, inner: 16, bloom: 10, strokeO: 0.9, innerO: 0.7, bloomO: 0.45, duration: 2.4 },
  'pulse-inner': { radius: 16, stroke: 1.2, inner: 10, bloom: 0, strokeO: 1, innerO: 0.6, bloomO: 0, duration: 2.3 },
  'pulse-outside': { radius: 16, stroke: 1.2, inner: 0, bloom: 18, strokeO: 0.85, innerO: 0, bloomO: 0.36, duration: 2.3 },
};

export interface GlowBeamProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  children: ReactNode;
  /** Beam style. Rotate family: md (default), sm, line. Pulse family: pulse-inner, pulse-outside. */
  size?: BeamType;
  colorVariant?: BeamPalette;
  /** Custom colour stops; overrides `colorVariant`. */
  colors?: string[];
  theme?: 'dark' | 'light';
  /** Seconds per lap (rotate) or per breath (pulse). */
  duration?: number;
  /** Fades the effect in / out. Default true. */
  active?: boolean;
  /** Overall opacity of the effect 0..1 (content is untouched). Default 1. */
  strength?: number;
  /** Brightness multiplier. Default 1.3. */
  brightness?: number;
  /** Glow blur multiplier. Default 1. */
  glowSize?: number;
  /** Degrees the hue drifts back and forth. Default 30 (0 for mono). */
  hueRange?: number;
  /** Corner radius; detected from the first child when omitted. */
  borderRadius?: number;
  onActivate?: () => void;
  onDeactivate?: () => void;
}

/** Repeat palette stops evenly around a circle (for conic gradients). */
const ringStops = (c: string[]) => [...c, c[0]].map((col, i, a) => `${col} ${((i / (a.length - 1)) * 100).toFixed(1)}%`).join(', ');

/**
 * Wraps any element and runs a coloured beam along its border.
 * All motion follows the stage clock, so it pauses and scrubs with the stage.
 */
export function GlowBeam({
  children,
  size = 'md',
  colorVariant = 'colorful',
  colors,
  theme = 'dark',
  duration,
  active = true,
  strength = 1,
  brightness = 1.3,
  glowSize = 1,
  hueRange,
  borderRadius,
  onActivate,
  onDeactivate,
  className,
  style,
  ...rest
}: GlowBeamProps) {
  const P = PRESETS[size];
  const root = useRef<HTMLDivElement>(null);
  const clock = useStageClock();
  const [radius, setRadius] = useState(borderRadius ?? P.radius);
  const fade = useRef({ from: active ? 1 : 0, to: active ? 1 : 0, at: -1e6 });
  const cbs = useRef({ onActivate, onDeactivate });
  cbs.current = { onActivate, onDeactivate };

  // auto-detect the child's corner radius
  useLayoutEffect(() => {
    if (borderRadius !== undefined) {
      setRadius(borderRadius);
      return;
    }
    const child = root.current?.firstElementChild as HTMLElement | null;
    if (!child) return;
    const r = parseFloat(getComputedStyle(child).borderTopLeftRadius);
    if (!Number.isFinite(r) || r <= 0) return;
    // clamp pill radii (e.g. 999px) to half the short side — but only once the child has a size
    const half = Math.min(child.offsetWidth, child.offsetHeight) / 2;
    setRadius(half > 0 ? Math.min(r, half) : r);
  }, [borderRadius, children]);

  const prevActive = useRef(active);
  useEffect(() => {
    // only real changes fade (the first render, and StrictMode re-runs, start settled)
    if (prevActive.current === active) return;
    prevActive.current = active;
    const f = fade.current;
    const now = clock();
    const cur = currentFade(f, now);
    fade.current = { from: cur, to: active ? 1 : 0, at: now };
  }, [active, clock]);

  const dur = duration ?? P.duration;
  const hue = hueRange ?? (colorVariant === 'mono' ? 0 : 30);
  const pal = colors ?? BEAM_PALETTES[colorVariant];
  const light = theme === 'light';

  useStageFrame((t) => {
    const el = root.current;
    if (!el) return;
    const f = fade.current;
    const k = currentFade(f, t);
    if (f.at > -1e5 && t - f.at >= FADE && f.at !== -2e6) {
      if (f.to === 1) cbs.current.onActivate?.();
      else cbs.current.onDeactivate?.();
      f.at = -2e6; // fire once
      f.from = f.to;
    }
    const lap = ((t / dur + PHASE[size]) % 1 + 1) % 1;
    const breath = 0.5 - 0.5 * Math.cos(2 * Math.PI * (t / dur + PHASE[size]));
    el.style.setProperty('--bm-a', `${(lap * 360).toFixed(2)}deg`);
    el.style.setProperty('--bm-slow', `${((t * 24) % 360).toFixed(2)}deg`);
    el.style.setProperty('--bm-hue', `${(hue * Math.sin((2 * Math.PI * t) / (dur * 3))).toFixed(2)}deg`);
    el.style.setProperty('--bm-x', `${(lap * 100).toFixed(2)}%`);
    // line: brightest mid-travel, fades near the ends
    el.style.setProperty('--bm-edge', (Math.sin(Math.PI * lap) ** 0.8).toFixed(3));
    el.style.setProperty('--bm-breath', (0.18 + 0.82 * breath).toFixed(3));
    el.style.setProperty('--bm-k', (clamp(strength) * k).toFixed(3));
  });

  const stops = ringStops(pal);
  // two bright arcs, 180° apart, for the rotate family
  const c = (i: number) => pal[i % pal.length];
  const arcs = `conic-gradient(from var(--bm-a), transparent 0deg, ${c(0)}66 22deg, ${c(1)} 45deg, ${c(2)}66 68deg, transparent 95deg, transparent 180deg, ${c(3)}33 202deg, ${c(4)}99 225deg, ${c(3)}33 248deg, transparent 275deg)`;
  // pulse: coloured lobes with dim gaps between them, slowly turning
  const lobes = pal
    .map((c, i, a) => {
      const s = (i / a.length) * 100;
      const w = 100 / a.length;
      return `${c} ${s.toFixed(1)}%, ${c}aa ${(s + w * 0.35).toFixed(1)}%, transparent ${(s + w * 0.75).toFixed(1)}%`;
    })
    .join(', ');
  const ring = `conic-gradient(from var(--bm-slow), ${lobes}, ${pal[0]} 100%)`;
  void stops;
  const paint = size === 'pulse-inner' || size === 'pulse-outside' ? ring : arcs;

  const vars = {
    '--bm-r': `${radius}px`,
    '--bm-stroke': `${P.stroke}px`,
    '--bm-inner': `${P.inner}px`,
    '--bm-inner-blur': `${(P.inner * 0.6 * glowSize).toFixed(1)}px`,
    '--bm-bloom': `${(P.bloom * glowSize).toFixed(1)}px`,
    '--bm-paint': paint,
    '--bm-line': `radial-gradient(46px 22px at var(--bm-x) 100%, #ffffff, ${c(0)} 25%, ${c(1)}88 55%, transparent 75%), radial-gradient(80px 24px at calc(var(--bm-x) - 10%) 100%, ${c(3)}aa, transparent 70%), radial-gradient(80px 24px at calc(var(--bm-x) + 10%) 100%, ${c(4)}88, transparent 70%)`,
    '--bm-so': P.strokeO,
    '--bm-io': P.innerO * (light ? 0.75 : 1),
    '--bm-bo': P.bloomO * (light ? 0.6 : 1),
    '--bm-bright': brightness,
    '--bm-sat': light ? 1.4 : size.startsWith('pulse') ? 1.35 : 1,
  } as CSSProperties;

  return (
    <div ref={root} className={cx('bm', `bm--${size}`, light && 'bm--light', className)} style={{ ...vars, ...style }} data-beam={size} {...rest}>
      {children}
      <span className="bm__fx" aria-hidden>
        {P.bloom > 0 && (
          <span className="bm__bloom">
            <i />
          </span>
        )}
        {P.inner > 0 && (
          <span className="bm__clip">
            <span className="bm__inner">
              <i />
            </span>
          </span>
        )}
        <span className="bm__stroke" />
      </span>
    </div>
  );
}

const FADE = 0.45;
/** Start offsets (fraction of a lap) so the board lines up with the reference at t = 0. */
const PHASE: Record<BeamType, number> = { md: 0.33, sm: 0.33, line: 0.5, 'pulse-inner': 0.24, 'pulse-outside': 0.24 };
function currentFade(f: { from: number; to: number; at: number }, t: number) {
  if (f.at <= -1e5) return f.to;
  const u = clamp((t - f.at) / FADE);
  const e = u * u * (3 - 2 * u);
  return f.from + (f.to - f.from) * e;
}
