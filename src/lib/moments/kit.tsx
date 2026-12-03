/**
 * Moments: small, monochrome micro-interactions.
 *
 * Every moment is a pure drawing of a few numbers:
 *   t  – clock time (seconds)
 *   on – current state (toggles)
 *   e  – seconds since the last event (toggle / start of a cycle)
 *   v  – current value (value moments: slider, stepper, page dots …)
 * Autoplay derives those numbers from the clock on a fixed schedule, so
 * a whole grid replays deterministically; touching a moment switches it
 * to manual, where clicks / drags create the events instead.
 */
import {
  useCallback,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { useStageClock, useStageFrame } from '../LightStage';
import { clamp } from '../core/math';
import { cx } from '../core/cx';

export type MomentMode = 'toggle' | 'cycle' | 'loop' | 'value';

export interface DrawState {
  t: number;
  on: boolean;
  e: number;
  k: number;
  /** value moments: current value (number) */
  v: number;
  /** value moments: previous distinct value and seconds since it changed */
  pv: number;
  ve: number;
  /** value moments: |dv/dt| smoothed */
  speed: number;
  manual: boolean;
  /** unique id prefix for clip paths / gradients */
  id: string;
  /** optional per-frame data supplied through `MomentProps.data` */
  data?: unknown;
  /** value moments: set a new value (or update it from the latest one) */
  set: (v: number | ((prev: number) => number)) => void;
}

export interface MomentDef {
  id: string;
  n: string;
  name: string;
  zh: string;
  desc: string;
  mode: MomentMode;
  /** toggle: time for two toggles; cycle: cycle length; loop: loop length (informative) */
  period: number;
  /** autoplay: time of the first event (toggle/cycle) */
  phase?: number;
  /** toggle: state right after the event at `phase` */
  onAfter?: boolean;
  /** toggle: fraction of the period spent in the state entered at `phase` (default 0.5) */
  split?: number;
  /** cycle: when the cycle is finished in manual mode, `e` stops here */
  rest?: number;
  /** value moments: autoplay value at time t */
  auto?: (t: number) => number;
  min?: number;
  max?: number;
  /** value moments: seconds a manual change glides to its new value (0 = jump) */
  tween?: number;
  /** label used for the accessible button */
  aria?: (s: DrawState) => string;
  draw: (s: DrawState) => ReactNode;
  /** viewBox half extents (default 70 × 55) */
  box?: [number, number];
  /** uniform scale applied to the drawing */
  scale?: number;
}

/* ───────────── drawing helpers ───────────── */

export const W = '#ffffff';
export const G1 = '#a1a1a6'; // off foreground
export const G2 = '#5c5c61'; // tracks
export const G3 = '#3a3a3e'; // dim tracks

export const prog = (e: number, a: number, b: number) => clamp((e - a) / (b - a));
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
export const eio = (u: number) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
export const eo = (u: number) => 1 - Math.pow(1 - u, 3);
export const ei = (u: number) => u * u * u;
export const ss = (u: number) => u * u * (3 - 2 * u);
export const eb = (u: number) => {
  const c1 = 1.7;
  const c3 = c1 + 1;
  return u <= 0 ? 0 : 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2);
};
export const rad = (deg: number) => (deg * Math.PI) / 180;
export const polar = (r: number, deg: number) => ({ x: r * Math.cos(rad(deg)), y: r * Math.sin(rad(deg)) });

export function mixHex(a: string, b: string, u: number) {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (s: number) => {
    const x = (pa >> s) & 255;
    const y = (pb >> s) & 255;
    return Math.round(x + (y - x) * clamp(u));
  };
  return `rgb(${ch(16)},${ch(8)},${ch(0)})`;
}

/** Arc path on a circle (degrees, clockwise in screen space). */
export function arcPath(r: number, a0: number, a1: number, cx0 = 0, cy0 = 0) {
  const sweep = a1 - a0;
  if (Math.abs(sweep) >= 359.99) {
    return `M ${cx0 + r} ${cy0} A ${r} ${r} 0 1 1 ${cx0 - r} ${cy0} A ${r} ${r} 0 1 1 ${cx0 + r} ${cy0}`;
  }
  const p0 = polar(r, a0);
  const p1 = polar(r, a1);
  const large = Math.abs(sweep) > 180 ? 1 : 0;
  const dir = sweep >= 0 ? 1 : 0;
  return `M ${cx0 + p0.x} ${cy0 + p0.y} A ${r} ${r} 0 ${large} ${dir} ${cx0 + p1.x} ${cy0 + p1.y}`;
}

let measureCtx: CanvasRenderingContext2D | null | undefined;
const measureCache = new Map<string, number>();
/** Text width in px (falls back to an estimate where canvas is unavailable, e.g. tests). */
export function textWidth(text: string, size: number, weight = 600) {
  const key = `${weight}|${size}|${text}`;
  const hit = measureCache.get(key);
  if (hit !== undefined) return hit;
  if (measureCtx === undefined) {
    try {
      measureCtx = typeof document !== 'undefined' ? document.createElement('canvas').getContext('2d') : null;
    } catch {
      measureCtx = null;
    }
  }
  let w = text.length * size * 0.56;
  if (measureCtx) {
    measureCtx.font = `${weight} ${size}px Inter, -apple-system, system-ui, sans-serif`;
    const m = measureCtx.measureText(text).width;
    if (m > 0) w = m;
  }
  measureCache.set(key, w);
  return w;
}

/** Vertically rolling label pair inside a clip window. dir: +1 new comes from below. */
export function Roll({
  from,
  to,
  u,
  dir,
  dist = 24,
  clipId,
}: {
  from: ReactNode;
  to: ReactNode;
  u: number;
  dir: 1 | -1;
  dist?: number;
  clipId: string;
}) {
  return (
    <g clipPath={`url(#${clipId})`}>
      {u < 1 && <g transform={`translate(0 ${-dir * dist * u})`}>{from}</g>}
      {u > 0 && <g transform={`translate(0 ${dir * dist * (1 - u)})`}>{to}</g>}
    </g>
  );
}

export const Check = ({ x = 0, y = 0, s = 1, w = 2.2, color = W, draw = 1 }: { x?: number; y?: number; s?: number; w?: number; color?: string; draw?: number }) => (
  <path
    d="M -5 0.5 L -1.6 4 L 5.5 -4"
    transform={`translate(${x} ${y}) scale(${s})`}
    fill="none"
    stroke={color}
    strokeWidth={w / s}
    strokeLinecap="round"
    strokeLinejoin="round"
    pathLength={1}
    strokeDasharray={draw < 1 ? `${draw} 1` : undefined}
  />
);

export const Label = ({ x, y = 0, text, size = 15, weight = 600, color = W, anchor = 'start' }: { x: number; y?: number; text: string; size?: number; weight?: number; color?: string; anchor?: 'start' | 'middle' | 'end' }) => (
  <text x={x} y={y} fontSize={size} fontWeight={weight} fill={color} textAnchor={anchor} dominantBaseline="central" className="lm-text">
    {text}
  </text>
);

/* ───────────── the Moment component ───────────── */

export interface MomentProps {
  def: MomentDef;
  /** Replay the reference schedule from the clock. Default true; any interaction switches to manual. */
  autoplay?: boolean;
  /** Controlled state for toggle moments. */
  on?: boolean;
  defaultOn?: boolean;
  onToggle?: (on: boolean) => void;
  /** Value moments (slider 0..1, stepper integer, page dots 0..n-1 …). */
  value?: number;
  defaultValue?: number;
  onValueChange?: (v: number) => void;
  /** Override the autoplay value curve (value moments). */
  autoValue?: (t: number) => number;
  /** Extra per-frame data for the drawing (e.g. measured brightness levels for Dot Grid). */
  data?: (t: number) => unknown;
  /** Rendered width in px; the drawing keeps its 140 × 110 aspect. Default 140. */
  size?: number;
  className?: string;
  style?: CSSProperties;
}

interface Manual {
  k: number;
  at: number;
  on: boolean;
  /** loop moments: clock shift and frozen time while paused */
  shift: number;
  paused: number | null;
  v: number;
  /** value glide: start value and time */
  vFrom: number;
  vAt: number;
}

export function Moment({
  def,
  autoplay = true,
  on: onProp,
  defaultOn,
  onToggle,
  value: valueProp,
  defaultValue,
  onValueChange,
  autoValue,
  data,
  size = 140,
  className,
  style,
}: MomentProps) {
  const clock = useStageClock();
  const [, setTick] = useState(0);
  const manual = useRef<Manual | null>(null);
  const lastOnProp = useRef(onProp);
  const valueTrack = useRef({ v: NaN, pv: NaN, at: 0, lastV: NaN, lastT: 0, speed: 0 });
  const startedManual = useRef(!autoplay);
  const [bx, by] = def.box ?? [70, 55];

  // controlled props always win over autoplay
  const controlled = (def.mode === 'toggle' && onProp !== undefined) || (def.mode === 'value' && valueProp !== undefined);
  if ((!autoplay || controlled) && !manual.current) {
    const t = clock();
    manual.current = {
      k: 0,
      at: -1e6,
      on: onProp ?? defaultOn ?? def.onAfter ?? false,
      shift: 0,
      paused: null,
      v: valueProp ?? defaultValue ?? def.auto?.(t) ?? def.min ?? 0,
      vFrom: NaN,
      vAt: -1e6,
    };
  }

  // keep animating while mounted (cheap: one shared rAF)
  useStageFrame(() => setTick((n) => (n + 1) % 1e9));

  const uid = useId().replace(/:/g, '');
  const t = clock();
  const st = computeState(def, t, manual.current, autoValue);
  st.id = uid;
  if (data && !manual.current) st.data = data(t);

  // controlled `on` coming from outside → treat as an event
  if (def.mode === 'toggle' && onProp !== undefined && onProp !== lastOnProp.current) {
    lastOnProp.current = onProp;
    if (onProp !== st.on) {
      manual.current = { k: st.k + 1, at: t, on: onProp, shift: 0, paused: null, v: st.v, vFrom: NaN, vAt: -1e6 };
      Object.assign(st, computeState(def, t, manual.current, autoValue), { id: uid });
    }
  }
  if (def.mode === 'value' && valueProp !== undefined && manual.current && valueProp !== manual.current.v) {
    manual.current = { ...manual.current, vFrom: st.v, vAt: t, v: valueProp };
    Object.assign(st, computeState(def, t, manual.current, autoValue), { id: uid });
  }

  // value change bookkeeping (previous value, time since change, speed)
  const vt = valueTrack.current;
  if (def.mode === 'value') {
    if (Number.isNaN(vt.v)) {
      vt.v = st.v;
      vt.pv = st.v;
      vt.at = -1e6;
    } else if (st.v !== vt.v) {
      if (Math.round(st.v) === st.v && Math.round(vt.v) === vt.v) {
        vt.pv = vt.v;
        vt.at = t;
      }
      vt.v = st.v;
    }
    const dt = t - vt.lastT;
    if (dt > 0.001) {
      const inst = Number.isNaN(vt.lastV) ? 0 : Math.abs(st.v - vt.lastV) / dt;
      vt.speed += (Math.min(inst, 6) - vt.speed) * Math.min(1, dt * 12);
      vt.lastV = st.v;
      vt.lastT = t;
    }
    st.pv = vt.pv;
    st.ve = t - vt.at;
    st.speed = vt.speed;
  }

  const goManual = useCallback(() => {
    if (!manual.current) {
      const now = clock();
      const s = computeState(def, now, null, autoValue);
      manual.current = { k: s.k, at: now - s.e, on: s.on, shift: 0, paused: null, v: s.v, vFrom: NaN, vAt: -1e6 };
      startedManual.current = true;
    }
    return manual.current;
  }, [clock, def, autoValue]);

  const set = useCallback(
    (next: number | ((prev: number) => number)) => {
      const m = goManual();
      const v = typeof next === 'function' ? next(m.v) : next;
      const lo = def.min ?? -Infinity;
      const hi = def.max ?? Infinity;
      const nv = clamp(v, lo, hi);
      if (nv === m.v) return;
      const now = clock();
      const shown = computeState(def, now, m, autoValue).v;
      manual.current = { ...m, v: nv, vFrom: shown, vAt: now };
      onValueChange?.(nv);
      setTick((n) => n + 1);
    },
    [goManual, def, clock, autoValue, onValueChange],
  );
  st.set = set;

  const activate = () => {
    const now = clock();
    const m = goManual();
    if (def.mode === 'toggle') {
      const next = !computeState(def, now, m, autoValue).on;
      if (onProp !== undefined) {
        onToggle?.(next);
        return;
      }
      manual.current = { ...m, k: m.k + 1, at: now, on: next };
      onToggle?.(next);
    } else if (def.mode === 'cycle') {
      manual.current = { ...m, k: m.k + 1, at: now };
    } else if (def.mode === 'loop') {
      // pause / resume a loader where it is
      if (m.paused === null) manual.current = { ...m, paused: now - m.shift };
      else manual.current = { ...m, paused: null, shift: now - m.paused };
    }
    setTick((n) => n + 1);
  };

  const interactive = def.mode !== 'value';
  const label = def.aria?.(st) ?? def.name;
  return (
    <div
      className={cx('lm-moment', className)}
      style={{ width: size, height: (size * by) / bx, ...style }}
      role={interactive ? 'button' : 'group'}
      tabIndex={interactive ? 0 : undefined}
      aria-label={label}
      aria-pressed={def.mode === 'toggle' ? st.on : undefined}
      data-moment={def.id}
      data-state={def.mode === 'toggle' ? (st.on ? 'on' : 'off') : def.mode === 'value' ? String(Math.round(st.v * 1000) / 1000) : undefined}
      onClick={interactive ? activate : undefined}
      onKeyDown={
        interactive
          ? (ev: KeyboardEvent) => {
              if (ev.key === 'Enter' || ev.key === ' ') {
                ev.preventDefault();
                activate();
              }
            }
          : undefined
      }
    >
      <svg viewBox={`${-bx} ${-by} ${bx * 2} ${by * 2}`} width="100%" height="100%" aria-hidden={interactive || undefined} overflow="visible">
        {def.scale ? <g transform={`scale(${def.scale})`}>{def.draw(st)}</g> : def.draw(st)}
      </svg>
    </div>
  );
}

function computeState(def: MomentDef, t: number, m: Manual | null, autoValue?: (t: number) => number): DrawState {
  const base: DrawState = { t, on: false, e: 1e6, k: 0, v: 0, pv: 0, ve: 1e6, speed: 0, manual: !!m, id: '', set: () => {} };
  const phase = def.phase ?? 0;
  switch (def.mode) {
    case 'loop': {
      if (m) base.t = m.paused ?? t - m.shift;
      return base;
    }
    case 'toggle': {
      if (m) {
        base.on = m.on;
        base.k = m.k;
        base.e = t - m.at;
        return base;
      }
      const P = def.period;
      const h1 = P * (def.split ?? 0.5);
      const c = Math.floor((t - phase) / P);
      const r = t - phase - c * P;
      const first = r < h1;
      base.k = c * 2 + (first ? 0 : 1);
      base.e = first ? r : r - h1;
      base.on = first ? !!def.onAfter : !def.onAfter;
      return base;
    }
    case 'cycle': {
      if (m) {
        base.k = m.k;
        base.e = Math.min(t - m.at, def.rest ?? def.period - 1e-3);
        return base;
      }
      const k = Math.floor((t - phase) / def.period);
      base.k = k;
      base.e = t - (phase + k * def.period);
      return base;
    }
    case 'value': {
      if (m) {
        const g = def.tween ?? 0;
        const u = g > 0 && !Number.isNaN(m.vFrom) ? Math.min(1, Math.max(0, (t - m.vAt) / g)) : 1;
        const ease = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
        base.v = u >= 1 ? m.v : m.vFrom + (m.v - m.vFrom) * ease;
      }
      else base.v = (autoValue ?? def.auto)?.(t) ?? def.min ?? 0;
      return base;
    }
  }
}

export interface MomentCardProps extends MomentProps {
  /** Show the number / name chrome. Default true. */
  chrome?: boolean;
}

/** A moment in its rounded tile with number and name, as in the showcase grid. */
export function MomentCard({ chrome = true, className, style, ...props }: MomentCardProps) {
  return (
    <section className={cx('lm-card', className)} style={style} data-cell={props.def.n}>
      {chrome && <span className="lm-card__n">{props.def.n}</span>}
      <Moment {...props} className="lm-card__moment" />
      {chrome && <span className="lm-card__name">{props.def.name}</span>}
    </section>
  );
}
