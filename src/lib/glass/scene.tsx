import { useEffect, useRef, type CSSProperties } from 'react';
import { useStageClock, useStageFrame } from '../LightStage';
import { fitCanvas } from './gl';
import { GlassRenderer, type GlassParams, type Lens } from './refract';

export interface SceneFrame {
  lens: Lens | null;
  params?: GlassParams;
}

/**
 * A canvas that shows `draw(ctx)` with a liquid-glass lens composited on top.
 * `draw` paints the plain content into an offscreen 2D canvas (CSS px) and
 * returns where the lens is this frame. Falls back to 2D when WebGL is missing.
 */
export function useGlassScene(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, t: number) => SceneFrame,
) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const state = useRef<{ src: HTMLCanvasElement | null; gl: GlassRenderer | null; tried: boolean }>({ src: null, gl: null, tried: false });
  const drawRef = useRef(draw);
  drawRef.current = draw;
  const clock = useStageClock();

  useEffect(() => {
    const s = state.current;
    return () => {
      s.gl?.dispose();
      s.gl = null;
      s.tried = false;
    };
  }, []);

  useStageFrame(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const s = state.current;
    const dpr = fitCanvas(canvas, width, height);
    if (!s.src) s.src = document.createElement('canvas');
    const src = s.src;
    if (src.width !== canvas.width || src.height !== canvas.height) {
      src.width = canvas.width;
      src.height = canvas.height;
    }
    const ctx = src.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    const frame = drawRef.current(ctx, clock());
    if (!s.tried) {
      s.tried = true;
      s.gl = new GlassRenderer(canvas);
      if (!s.gl.ok) s.gl = null;
    }
    if (s.gl && frame.lens) {
      s.gl.render(src, frame.lens, dpr, frame.params);
    } else if (!s.gl) {
      const out = canvas.getContext('2d');
      if (!out) return;
      out.setTransform(1, 0, 0, 1, 0, 0);
      out.clearRect(0, 0, canvas.width, canvas.height);
      out.drawImage(src, 0, 0);
      if (frame.lens) {
        // plain frosted fallback
        const L = frame.lens;
        out.setTransform(dpr, 0, 0, dpr, 0, 0);
        out.fillStyle = 'rgba(235,248,255,0.55)';
        out.strokeStyle = 'rgba(255,255,255,0.9)';
        out.beginPath();
        out.roundRect(L.x - L.w / 2, L.y - L.h / 2, L.w, L.h, L.r);
        out.fill();
        out.stroke();
      }
    } else if (s.gl && !frame.lens) {
      s.gl.render(src, { x: -9999, y: -9999, w: 1, h: 1, r: 0 }, dpr, { shadow: 0 });
    }
  });

  const style: CSSProperties = { width, height, display: 'block' };
  return { canvasRef, style };
}

/* ───────────── shared icon paths (24 × 24) ───────────── */

export const ICONS = {
  compass: { stroke: ['M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z'], fill: ['M15.6 8.4L13.1 13.1L8.4 15.6L10.9 10.9Z'] },
  layers: { stroke: ['M12 3.5L20.5 8L12 12.5L3.5 8Z', 'M3.5 12L12 16.5L20.5 12', 'M3.5 16L12 20.5L20.5 16'], fill: [] as string[] },
  sliders: {
    stroke: ['M3.5 7H20.5', 'M3.5 12H20.5', 'M3.5 17H20.5', 'M16.2 7a2 2 0 1 0-4 0a2 2 0 1 0 4 0z', 'M10.2 12a2 2 0 1 0-4 0a2 2 0 1 0 4 0z', 'M17.2 17a2 2 0 1 0-4 0a2 2 0 1 0 4 0z'],
    fill: [] as string[],
    knobs: [
      [14.2, 7],
      [8.2, 12],
      [15.2, 17],
    ],
  },
  sparkle: { stroke: [] as string[], fill: ['M11 3.5C11.6 9 14.2 11.7 19.5 12.3C14.2 12.9 11.6 15.6 11 21C10.4 15.6 7.8 12.9 2.5 12.3C7.8 11.7 10.4 9 11 3.5Z', 'M19 3.2a1.4 1.4 0 1 0 0.01 0z'] },
  search: { stroke: ['M10.5 4a6.5 6.5 0 1 0 0 13a6.5 6.5 0 1 0 0-13z', 'M15.4 15.4L20 20'], fill: [] as string[] },
  home: { stroke: ['M4 10.5L12 4L20 10.5V19a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z', 'M9.5 16.5H14.5'], fill: [] as string[] },
  measure: { stroke: ['M5 4.5h14a1.5 1.5 0 0 1 1.5 1.5v12a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 18V6A1.5 1.5 0 0 1 5 4.5z', 'M8 9.5H16', 'M8 13H13'], fill: [] as string[] },
} as const;
export type IconName = keyof typeof ICONS;

const pathCache = new Map<string, Path2D>();
const p2d = (d: string) => {
  let p = pathCache.get(d);
  if (!p && typeof Path2D !== 'undefined') {
    p = new Path2D(d);
    pathCache.set(d, p);
  }
  return p;
};

export function drawIcon(ctx: CanvasRenderingContext2D, name: IconName, x: number, y: number, size: number, color: string, lw = 2, bg = '#fff') {
  const icon = ICONS[name];
  ctx.save();
  ctx.translate(x - size / 2, y - size / 2);
  ctx.scale(size / 24, size / 24);
  ctx.lineWidth = (lw * 24) / size;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  if ('knobs' in icon) {
    for (const d of icon.stroke.slice(0, 3)) {
      const p = p2d(d);
      if (p) ctx.stroke(p);
    }
    for (const [kx, ky] of icon.knobs) {
      ctx.beginPath();
      ctx.arc(kx, ky, 2.1, 0, Math.PI * 2);
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.stroke();
    }
  } else {
    for (const d of icon.stroke) {
      const p = p2d(d);
      if (p) ctx.stroke(p);
    }
    for (const d of icon.fill) {
      const p = p2d(d);
      if (p) ctx.fill(p);
    }
  }
  ctx.restore();
}

/** Same icon as inline SVG for DOM use. */
export function Icon({ name, size = 24, stroke = 2, className }: { name: IconName; size?: number; stroke?: number; className?: string }) {
  const icon = ICONS[name];
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={className} aria-hidden fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">
      {('knobs' in icon ? icon.stroke.slice(0, 3) : icon.stroke).map((d) => (
        <path key={d} d={d} />
      ))}
      {'knobs' in icon && icon.knobs.map(([x, y]) => <circle key={x} cx={x} cy={y} r={2.1} fill="var(--lg-bg, #fff)" />)}
      {icon.fill.map((d) => (
        <path key={d} d={d} fill="currentColor" stroke="none" />
      ))}
    </svg>
  );
}

export const FONT_SANS = 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif';
export const FONT_MONO = '"JetBrains Mono", ui-monospace, "SF Mono", Menlo, monospace';
