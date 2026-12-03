/**
 * Pure geometry for the light route.
 *
 * A route is a ring of "stops". The light enters each stop's outline at an
 * entry port, runs along the outline (clockwise or counter-clockwise), leaves
 * at an exit port and flies along a curved connector to the next stop.
 * Every stop + its outgoing connector is one "leg"; all legs take the same
 * time, so the light reaches a new control on a steady beat.
 */
import { clamp, mod } from './math';

export interface Pt {
  x: number;
  y: number;
}

export type Side = 'top' | 'right' | 'bottom' | 'left';

export interface Port {
  side: Side;
  /** Position along the side, 0..1 (left→right for top/bottom, top→bottom for left/right). */
  at?: number;
}

export type Direction = 'cw' | 'ccw';

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
  /** Corner radius (clamped to half the short side). Use w/2 on a square for a circle. */
  r: number;
}

export interface StopSpec {
  box: Box;
  enter: Port;
  exit: Port;
  dir?: Direction;
  /** Push the path outside (+) or inside (−) the outline, in px. */
  offset?: number;
}

/** A sampled path with cumulative arc lengths for constant-speed lookup. */
export class Polyline {
  readonly pts: Pt[];
  readonly cum: number[];
  readonly length: number;

  constructor(pts: Pt[]) {
    this.pts = pts.length ? pts : [{ x: 0, y: 0 }];
    this.cum = new Array(this.pts.length);
    let acc = 0;
    this.cum[0] = 0;
    for (let i = 1; i < this.pts.length; i++) {
      acc += Math.hypot(this.pts[i].x - this.pts[i - 1].x, this.pts[i].y - this.pts[i - 1].y);
      this.cum[i] = acc;
    }
    this.length = acc;
  }

  /** Point at arc length `d` (clamped). */
  pointAt(d: number): Pt {
    const { pts, cum } = this;
    if (pts.length === 1 || d <= 0) return pts[0];
    if (d >= this.length) return pts[pts.length - 1];
    let lo = 0;
    let hi = cum.length - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (cum[mid] <= d) lo = mid;
      else hi = mid;
    }
    const seg = cum[hi] - cum[lo] || 1;
    const u = (d - cum[lo]) / seg;
    return { x: pts[lo].x + (pts[hi].x - pts[lo].x) * u, y: pts[lo].y + (pts[hi].y - pts[lo].y) * u };
  }
}

const SIDE_NORMAL: Record<Side, Pt> = {
  top: { x: 0, y: -1 },
  right: { x: 1, y: 0 },
  bottom: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
};

export function inflate(box: Box, by: number): Box {
  const r = Math.min(box.r, box.w / 2, box.h / 2);
  return { x: box.x - by, y: box.y - by, w: box.w + by * 2, h: box.h + by * 2, r: Math.max(0, r + by) };
}

/**
 * Sample a rounded rectangle clockwise, starting where the top edge's straight
 * part begins (top-left corner end). `step` is the approximate spacing in px.
 */
export function roundedRectPoints(box: Box, step = 1.5): Pt[] {
  const r = Math.min(box.r, box.w / 2, box.h / 2);
  const { x, y, w, h } = box;
  const pts: Pt[] = [];
  const line = (a: Pt, b: Pt) => {
    const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / step));
    for (let i = 0; i < n; i++) pts.push({ x: a.x + ((b.x - a.x) * i) / n, y: a.y + ((b.y - a.y) * i) / n });
  };
  const arc = (cx: number, cy: number, a0: number, a1: number) => {
    if (r <= 0) return;
    const n = Math.max(2, Math.ceil((Math.abs(a1 - a0) * r) / step));
    for (let i = 0; i < n; i++) {
      const a = a0 + ((a1 - a0) * i) / n;
      pts.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r });
    }
  };
  const H = Math.PI / 2;
  line({ x: x + r, y }, { x: x + w - r, y });
  arc(x + w - r, y + r, -H, 0);
  line({ x: x + w, y: y + r }, { x: x + w, y: y + h - r });
  arc(x + w - r, y + h - r, 0, H);
  line({ x: x + w - r, y: y + h }, { x: x + r, y: y + h });
  arc(x + r, y + h - r, H, 2 * H);
  line({ x, y: y + h - r }, { x, y: y + r });
  arc(x + r, y + r, 2 * H, 3 * H);
  return pts;
}

export function portPoint(box: Box, port: Port): Pt {
  const at = clamp(port.at ?? 0.5);
  switch (port.side) {
    case 'top':
      return { x: box.x + box.w * at, y: box.y };
    case 'bottom':
      return { x: box.x + box.w * at, y: box.y + box.h };
    case 'left':
      return { x: box.x, y: box.y + box.h * at };
    case 'right':
      return { x: box.x + box.w, y: box.y + box.h * at };
  }
}

export function nearestIndex(pts: Pt[], p: Pt): number {
  let best = 0;
  let bestD = Infinity;
  for (let i = 0; i < pts.length; i++) {
    const d = (pts[i].x - p.x) ** 2 + (pts[i].y - p.y) ** 2;
    if (d < bestD) {
      bestD = d;
      best = i;
    }
  }
  return best;
}

/** Walk the closed outline from index `from` to index `to` in the given direction. */
export function walkOutline(pts: Pt[], from: number, to: number, dir: Direction): Pt[] {
  const n = pts.length;
  const stepI = dir === 'cw' ? 1 : -1;
  let i = from;
  const out: Pt[] = [pts[i]];
  // from === to walks the full loop.
  for (let k = 0; k < n; k++) {
    i = mod(i + stepI, n);
    out.push(pts[i]);
    if (i === to) break;
  }
  return out;
}

/** Cubic Bézier connector that leaves along the exit normal and lands along the entry normal. */
export function connector(p0: Pt, n0: Pt, p3: Pt, n3: Pt, samples = 48): Pt[] {
  const dist = Math.hypot(p3.x - p0.x, p3.y - p0.y);
  const k = clamp(dist * 0.42, 12, 180);
  const p1 = { x: p0.x + n0.x * k, y: p0.y + n0.y * k };
  const p2 = { x: p3.x + n3.x * k, y: p3.y + n3.y * k };
  const out: Pt[] = [];
  for (let i = 0; i <= samples; i++) {
    const u = i / samples;
    const a = (1 - u) ** 3;
    const b = 3 * (1 - u) ** 2 * u;
    const c = 3 * (1 - u) * u * u;
    const d = u ** 3;
    out.push({
      x: a * p0.x + b * p1.x + c * p2.x + d * p3.x,
      y: a * p0.y + b * p1.y + c * p2.y + d * p3.y,
    });
  }
  return out;
}

export interface Leg {
  path: Polyline;
  /** Arc length at which the light leaves this stop's outline and enters the connector. */
  outlineLength: number;
}

export interface Route {
  legs: Leg[];
}

export function buildRoute(stops: StopSpec[]): Route {
  const n = stops.length;
  if (n === 0) return { legs: [] };
  const outlines = stops.map((s) => roundedRectPoints(inflate(s.box, s.offset ?? 0)));
  const geo = stops.map((s, i) => {
    const b = inflate(s.box, s.offset ?? 0);
    const pts = outlines[i];
    const iin = nearestIndex(pts, portPoint(b, s.enter));
    const iout = nearestIndex(pts, portPoint(b, s.exit));
    return { pts, iin, iout, b };
  });

  const legs: Leg[] = stops.map((s, i) => {
    const g = geo[i];
    const outline = walkOutline(g.pts, g.iin, g.iout, s.dir ?? 'cw');
    const outlineLength = new Polyline(outline).length;
    const next = stops[(i + 1) % n];
    const gn = geo[(i + 1) % n];
    const p0 = g.pts[g.iout];
    const p3 = gn.pts[gn.iin];
    const conn = n > 1 ? connector(p0, SIDE_NORMAL[s.exit.side], p3, SIDE_NORMAL[next.enter.side]) : [];
    return { path: new Polyline([...outline, ...conn.slice(1)]), outlineLength };
  });
  return { legs };
}

export interface LightState {
  leg: number;
  /** Seconds since the light entered the current leg. */
  inLeg: number;
  point: Pt;
}

/**
 * Where a light is at `phase` seconds into its lap. Each leg takes
 * `legDuration` seconds and is traversed at constant speed.
 */
export function lightAt(route: Route, legDuration: number, phase: number): LightState | null {
  const n = route.legs.length;
  if (!n || legDuration <= 0) return null;
  const lap = n * legDuration;
  const p = mod(phase, lap);
  const leg = Math.min(n - 1, Math.floor(p / legDuration));
  const inLeg = p - leg * legDuration;
  const path = route.legs[leg].path;
  return { leg, inLeg, point: path.pointAt((inLeg / legDuration) * path.length) };
}

/**
 * How strongly the light is "touching" stop `index` at `phase` (0..1):
 * ramps up as the light arrives, stays lit while it runs the outline and
 * fades out after it leaves.
 */
export function stopIntensity(
  route: Route,
  legDuration: number,
  phase: number,
  index: number,
  { rise = 0.18, fade = 0.55 }: { rise?: number; fade?: number } = {},
): number {
  const n = route.legs.length;
  if (!n) return 0;
  const lap = n * legDuration;
  const leg = route.legs[index];
  if (!leg) return 0;
  const tIn = mod(phase - index * legDuration, lap); // seconds since arrival at this stop
  const onOutline = (leg.outlineLength / Math.max(1, leg.path.length)) * legDuration;
  if (tIn < onOutline) return clamp(tIn / rise);
  const since = tIn - onOutline;
  const pre = lap - tIn; // seconds until the next arrival
  const after = Math.exp(-since / fade);
  const before = pre < rise ? (1 - pre / rise) * 0.4 : 0;
  return clamp(Math.max(after, before));
}
