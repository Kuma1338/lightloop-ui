import { describe, expect, it } from 'vitest';
import {
  Polyline,
  buildRoute,
  inflate,
  lightAt,
  nearestIndex,
  portPoint,
  roundedRectPoints,
  stopIntensity,
  walkOutline,
  type StopSpec,
} from '../../src/lib/core/route';

const perimeter = (w: number, h: number, r: number) => 2 * (w - 2 * r) + 2 * (h - 2 * r) + 2 * Math.PI * r;

describe('rounded rectangle outline', () => {
  it('has the analytic perimeter', () => {
    for (const [w, h, r] of [
      [144, 64, 32],
      [290, 76, 22],
      [188, 188, 94],
      [100, 40, 0],
    ]) {
      const pts = roundedRectPoints({ x: 0, y: 0, w, h, r }, 0.5);
      const closed = new Polyline([...pts, pts[0]]);
      expect(closed.length).toBeCloseTo(perimeter(w, h, r), 0);
    }
  });

  it('clamps an oversized radius to a pill', () => {
    const pts = roundedRectPoints({ x: 0, y: 0, w: 100, h: 40, r: 999 });
    const ys = pts.map((p) => p.y);
    expect(Math.min(...ys)).toBeCloseTo(0, 5);
    expect(Math.max(...ys)).toBeCloseTo(40, 1);
  });

  it('inflates outward', () => {
    expect(inflate({ x: 10, y: 10, w: 20, h: 20, r: 4 }, 3)).toEqual({ x: 7, y: 7, w: 26, h: 26, r: 7 });
  });

  it('places ports on the right sides', () => {
    const b = { x: 0, y: 0, w: 200, h: 50, r: 25 };
    expect(portPoint(b, { side: 'top', at: 0.25 })).toEqual({ x: 50, y: 0 });
    expect(portPoint(b, { side: 'right' })).toEqual({ x: 200, y: 25 });
    expect(portPoint(b, { side: 'bottom', at: 1 })).toEqual({ x: 200, y: 50 });
    expect(portPoint(b, { side: 'left', at: 0 })).toEqual({ x: 0, y: 0 });
  });

  it('walks clockwise and counter-clockwise', () => {
    const pts = roundedRectPoints({ x: 0, y: 0, w: 200, h: 100, r: 10 });
    const top = nearestIndex(pts, { x: 100, y: 0 });
    const right = nearestIndex(pts, { x: 200, y: 50 });
    const cw = walkOutline(pts, top, right, 'cw');
    const ccw = walkOutline(pts, top, right, 'ccw');
    expect(cw[0]).toBe(pts[top]);
    expect(cw[cw.length - 1]).toBe(pts[right]);
    expect(ccw[ccw.length - 1]).toBe(pts[right]);
    // clockwise from the top centre to the right side is the short way round
    expect(new Polyline(cw).length).toBeLessThan(new Polyline(ccw).length);
    // same entry and exit walks the full loop
    expect(walkOutline(pts, top, top, 'cw').length).toBe(pts.length + 1);
  });
});

describe('route timing', () => {
  const stops: StopSpec[] = [
    { box: { x: 0, y: 0, w: 100, h: 40, r: 20 }, enter: { side: 'left' }, exit: { side: 'right' } },
    { box: { x: 300, y: 0, w: 100, h: 40, r: 20 }, enter: { side: 'left' }, exit: { side: 'bottom' } },
    { box: { x: 150, y: 300, w: 100, h: 100, r: 50 }, enter: { side: 'top' }, exit: { side: 'left' } },
  ];
  const route = buildRoute(stops);

  it('builds one leg per stop', () => {
    expect(route.legs).toHaveLength(3);
    for (const leg of route.legs) {
      expect(leg.outlineLength).toBeGreaterThan(0);
      expect(leg.path.length).toBeGreaterThan(leg.outlineLength);
    }
  });

  it('arrives at each stop on the beat', () => {
    const legDuration = 1.5;
    for (let i = 0; i < 3; i++) {
      const s = lightAt(route, legDuration, i * legDuration + 1e-6)!;
      expect(s.leg).toBe(i);
      const enter = portPoint(stops[i].box, stops[i].enter);
      expect(Math.hypot(s.point.x - enter.x, s.point.y - enter.y)).toBeLessThan(2);
    }
    // a lap later it is back at the start
    const lap = lightAt(route, legDuration, 3 * legDuration + 0.2)!;
    expect(lap.leg).toBe(0);
  });

  it('moves at constant speed within a leg', () => {
    const legDuration = 2;
    const L = route.legs[0].path.length;
    const a = lightAt(route, legDuration, 0.5)!.point;
    const b = lightAt(route, legDuration, 0.6)!.point;
    expect(Math.hypot(b.x - a.x, b.y - a.y)).toBeCloseTo((L / legDuration) * 0.1, 0);
  });

  it('lights a stop while the light is on it and fades afterwards', () => {
    const d = 1.5;
    expect(stopIntensity(route, d, 0.5, 0)).toBe(1);
    const after = stopIntensity(route, d, d + 0.4, 0);
    expect(after).toBeGreaterThan(0);
    expect(after).toBeLessThan(1);
    expect(stopIntensity(route, d, 2 * d + 0.5, 0)).toBeLessThan(0.05);
  });

  it('handles an empty route', () => {
    const empty = buildRoute([]);
    expect(lightAt(empty, 1, 0)).toBeNull();
    expect(stopIntensity(empty, 1, 0, 0)).toBe(0);
  });
});
