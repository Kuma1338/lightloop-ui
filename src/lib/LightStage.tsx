import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import { now, prefersReducedMotion } from './core/clock';
import { useFrame } from './core/hooks';
import { mod } from './core/math';
import {
  buildRoute,
  lightAt,
  stopIntensity,
  type Box,
  type Direction,
  type Port,
  type Pt,
  type Route,
  type StopSpec,
} from './core/route';
import { cx } from './core/cx';
import { StageClockContext } from './core/stageClock';

export interface AnchorOptions {
  /** Where the light joins this control's outline. */
  enter: Port;
  /** Where the light leaves this control's outline. */
  exit: Port;
  /** Travel direction along the outline. Default `cw`. */
  dir?: Direction;
  /** Distance from the outline in px (positive = outside). Defaults to the stage's `offset`. */
  offset?: number;
}

interface AnchorEntry extends AnchorOptions {
  el: HTMLElement;
}

interface StageApi {
  register(id: string, entry: AnchorEntry): () => void;
  /** Current stage time in seconds (0 at mount, plus `timeOffset`). */
  time(): number;
}

const StageContext = createContext<StageApi | null>(null);

/** Returns a getter for the surrounding stage's clock (or the global clock outside a stage). */
export function useStageClock(): () => number {
  const api = useContext(StageContext);
  return useCallback(() => (api ? api.time() : now()), [api]);
}

/** Run `cb(stageTime)` on every animation frame. */
export function useStageFrame(cb: (t: number) => void, active = true) {
  const clock = useStageClock();
  useFrame(() => cb(clock()), active);
}

const DEFAULT_TRAIL = ['#ffffff', '#ffd3ee', '#e0a8ff', '#98b4ff', '#74e2ff'];

export interface LightStageProps extends HTMLAttributes<HTMLDivElement> {
  /** Anchor ids in the order the light visits them. */
  route: string[];
  /** Seconds the light spends on each control + the hop to the next one. Default 1.5. */
  legDuration?: number;
  /** How many lights share the loop (evenly spaced). Default 2. */
  comets?: number;
  /** Trail length in seconds. Default 0.6. */
  trail?: number;
  /** Trail colours from head to tail. */
  trailColors?: string[];
  /** Freeze the light (and stage clock). */
  paused?: boolean;
  /** Added to the stage clock — handy for deterministic screenshots. */
  timeOffset?: number;
  /**
   * Drive the stage from an external clock (seconds), e.g. a video's
   * `currentTime`. Overrides the internal clock, `paused` and `timeOffset`.
   */
  clock?: () => number;
  /** Degrees per second the rainbow borders rotate. Default 22. */
  spinSpeed?: number;
  /** Default distance (px) between the light and a control's outline. Default 6. */
  offset?: number;
  children?: ReactNode;
}

function parseRadius(value: string, w: number, h: number): number {
  const v = parseFloat(value) || 0;
  return value.trim().endsWith('%') ? (Math.min(w, h) * v) / 100 : v;
}

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const n = parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function samplePalette(pal: [number, number, number][], f: number): [number, number, number] {
  const x = Math.min(0.9999, Math.max(0, f)) * (pal.length - 1);
  const i = Math.floor(x);
  const u = x - i;
  const a = pal[i];
  const b = pal[i + 1] ?? a;
  return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
}

/**
 * A positioned container that draws travelling lights over its children.
 * Wrap the controls you want on the route in `<LightAnchor id=…>`.
 */
export function LightStage({
  route,
  legDuration = 1.5,
  comets = 2,
  trail = 0.6,
  trailColors = DEFAULT_TRAIL,
  paused = false,
  timeOffset = 0,
  clock,
  spinSpeed = 22,
  offset = 6,
  className,
  style,
  children,
  ...rest
}: LightStageProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const anchors = useRef(new Map<string, AnchorEntry>());
  const startRef = useRef<number | null>(null);
  const pausedAt = useRef<number | null>(null);
  const routeCache = useRef<{ key: string; route: Route } | null>(null);
  const opts = useRef({ timeOffset, paused, clock });
  opts.current = { timeOffset, paused, clock };

  const api = useMemo<StageApi>(
    () => ({
      register(id, entry) {
        anchors.current.set(id, entry);
        routeCache.current = null;
        return () => {
          if (anchors.current.get(id) === entry) anchors.current.delete(id);
          routeCache.current = null;
        };
      },
      time() {
        if (opts.current.clock) return opts.current.clock();
        if (startRef.current === null) startRef.current = now();
        if (opts.current.paused) {
          if (pausedAt.current === null) pausedAt.current = now() - startRef.current;
          return pausedAt.current + opts.current.timeOffset;
        }
        if (pausedAt.current !== null) {
          // resume where we stopped
          startRef.current = now() - pausedAt.current;
          pausedAt.current = null;
        }
        return now() - startRef.current + opts.current.timeOffset;
      },
    }),
    [],
  );

  const palette = useMemo(() => trailColors.map(hexToRgb), [trailColors]);

  useFrame(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;
    const T = api.time();
    stage.style.setProperty('--ll-spin', `${mod(T * spinSpeed, 360).toFixed(2)}deg`);

    const sRect = stage.getBoundingClientRect();
    const cssW = stage.offsetWidth;
    const cssH = stage.offsetHeight;
    if (!cssW || !cssH) return;
    const scale = sRect.width / cssW || 1;
    const dpr = Math.min(2, (window.devicePixelRatio || 1) * scale);
    const pw = Math.round(cssW * dpr);
    const ph = Math.round(cssH * dpr);
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw;
      canvas.height = ph;
    }

    // Measure the route's controls (cheap: a handful of rects per frame).
    const stops: StopSpec[] = [];
    const entries: AnchorEntry[] = [];
    for (const id of route) {
      const entry = anchors.current.get(id);
      if (!entry) continue;
      const track = (entry.el.querySelector('[data-ll-track]') as HTMLElement | null) ?? entry.el;
      const r = track.getBoundingClientRect();
      const w = r.width / scale;
      const h = r.height / scale;
      const box: Box = {
        x: (r.left - sRect.left) / scale,
        y: (r.top - sRect.top) / scale,
        w,
        h,
        r: parseRadius(getComputedStyle(track).borderTopLeftRadius, w, h),
      };
      stops.push({ box, enter: entry.enter, exit: entry.exit, dir: entry.dir, offset: entry.offset ?? offset });
      entries.push(entry);
    }
    const key = JSON.stringify(
      stops.map((s) => [
        Math.round(s.box.x * 2),
        Math.round(s.box.y * 2),
        Math.round(s.box.w * 2),
        Math.round(s.box.h * 2),
        Math.round(s.box.r),
        s.enter,
        s.exit,
        s.dir,
        s.offset,
      ]),
    );
    if (!routeCache.current || routeCache.current.key !== key) {
      routeCache.current = { key, route: buildRoute(stops) };
    }
    const built = routeCache.current.route;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, pw, ph);

    const n = built.legs.length;
    const reduced = prefersReducedMotion();
    if (!n || reduced) {
      entries.forEach((e) => e.el.style.setProperty('--ll-hit', '0'));
      return;
    }
    const lap = n * legDuration;
    const count = Math.max(1, Math.floor(comets));

    // Per-control "the light is here" intensity → CSS var for brighter borders.
    entries.forEach((e, i) => {
      let v = 0;
      for (let c = 0; c < count; c++) {
        v = Math.max(v, stopIntensity(built, legDuration, T + (c * lap) / count, i));
      }
      e.el.style.setProperty('--ll-hit', v.toFixed(3));
    });

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const N = 96;
    for (let c = 0; c < count; c++) {
      const phase = T + (c * lap) / count;
      const pts: Pt[] = [];
      for (let k = 0; k <= N; k++) {
        const s = lightAt(built, legDuration, phase - (k / N) * trail);
        if (s) pts.push(s.point);
      }
      if (pts.length < 2) continue;
      // Draw the trail as short butt-capped runs so overlapping joints don't bead.
      ctx.lineCap = 'butt';
      const strokeRun = (width: (f: number) => number, alpha: (f: number) => number) => {
        const RUN = 4;
        for (let k = pts.length - 1; k > 0; k -= RUN) {
          const end = Math.max(0, k - RUN);
          const f = (k + end) / 2 / N;
          const [r, g, b] = samplePalette(palette, f);
          ctx.strokeStyle = `rgba(${r | 0},${g | 0},${b | 0},${alpha(f).toFixed(3)})`;
          ctx.lineWidth = width(f);
          ctx.beginPath();
          ctx.moveTo(pts[k].x, pts[k].y);
          for (let j = k - 1; j >= end; j--) ctx.lineTo(pts[j].x, pts[j].y);
          ctx.stroke();
        }
      };
      strokeRun(
        (f) => 12 - f * 6,
        (f) => 0.18 * Math.pow(1 - f, 1.2),
      );
      strokeRun(
        (f) => 1 + 2.2 * (1 - f),
        (f) => Math.min(1, 1.05 * Math.pow(1 - f, 1.15)),
      );
      ctx.lineCap = 'round';
      const head = pts[0];
      const R = 26;
      const glow = ctx.createRadialGradient(head.x, head.y, 0, head.x, head.y, R);
      glow.addColorStop(0, 'rgba(255,255,255,1)');
      glow.addColorStop(0.14, 'rgba(255,240,250,0.75)');
      glow.addColorStop(0.38, 'rgba(255,200,240,0.22)');
      glow.addColorStop(1, 'rgba(255,190,235,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(head.x, head.y, R, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(head.x, head.y, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  return (
    <StageContext.Provider value={api}>
      <StageClockContext.Provider value={api.time}>
      <div ref={stageRef} className={cx('ll-stage', className)} style={style} {...rest}>
        {children}
        <canvas ref={canvasRef} className="ll-stage__canvas" aria-hidden="true" />
      </div>
      </StageClockContext.Provider>
    </StageContext.Provider>
  );
}

export interface LightAnchorProps extends AnchorOptions {
  id: string;
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

/**
 * Marks a control as a stop on the light route. The light follows the
 * outline of the first descendant with `data-ll-track` (every Lightloop
 * control sets it on its glowing shape), or the anchor itself.
 */
export function LightAnchor({ id, enter, exit, dir, offset, children, className, style }: LightAnchorProps) {
  const api = useContext(StageContext);
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (!api || !ref.current) return;
    return api.register(id, { el: ref.current, enter, exit, dir, offset });
    // ports are plain objects; depend on their fields
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api, id, enter.side, enter.at, exit.side, exit.at, dir, offset]);
  return (
    <div ref={ref} className={cx('ll-anchor', className)} style={style}>
      {children}
    </div>
  );
}
