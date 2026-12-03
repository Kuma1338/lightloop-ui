import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import { useStageClock, useStageFrame } from '../LightStage';
import { cx } from '../core/cx';
import { clamp } from '../core/math';
import { fitCanvas } from './gl';

/** Focal length of the reference clip every 0.1 s (5 s loop). */
export const FOCAL_CURVE = [
  20.1, 21.4, 23.1, 25.1, 27.4, 29.9, 32.5, 35.2, 38.0, 40.8, 43.6, 46.3, 49.1, 51.9, 54.7, 57.4, 60.2, 63.0, 65.8, 68.5, 71.1, 73.6,
  75.9, 77.9, 79.6, 80.9, 81.7, 81.9, 81.6, 80.6, 79.0, 76.8, 73.9, 70.5, 66.6, 62.3, 57.7, 52.9, 48.1, 43.3, 38.7, 34.4, 30.5, 27.1,
  24.2, 22.0, 20.4, 19.4, 19.1, 19.3,
];
export const focalAt = (t: number) => {
  const x = ((((t % 5) + 5) % 5) / 5) * FOCAL_CURVE.length;
  const i = Math.floor(x);
  const u = x - i;
  return FOCAL_CURVE[i] + (FOCAL_CURVE[(i + 1) % FOCAL_CURVE.length] - FOCAL_CURVE[i]) * u;
};

export interface FocalDialProps {
  value?: number;
  defaultValue?: number;
  onValueChange?: (mm: number) => void;
  min?: number;
  max?: number;
  unit?: string;
  label?: string;
  /** Replay the reference sweep until the user drags. */
  autoplay?: boolean;
  className?: string;
  style?: CSSProperties;
}

const W = 440;
const H = 92;
const PX = 12.7; // px per unit

/** A scrubbable ruler: drag sideways (or use arrow keys) to change the focal length. */
export function FocalDial({ value, defaultValue = 35, onValueChange, min = 12, max = 120, unit = 'mm', label = 'FOCAL LENGTH', autoplay = false, className, style }: FocalDialProps) {
  const clock = useStageClock();
  const [inner, setInner] = useState(defaultValue);
  const manual = useRef(!autoplay || value !== undefined);
  const [, tick] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drag = useRef<{ x: number; v: number } | null>(null);
  const shown = useRef(defaultValue);
  const latest = useRef(value ?? defaultValue);
  latest.current = manual.current ? (value ?? inner) : shown.current;

  const set = (v: number) => {
    const nv = Math.round(clamp(v, min, max) * 10) / 10;
    manual.current = true;
    latest.current = nv;
    if (value === undefined) setInner(nv);
    onValueChange?.(nv);
  };

  useStageFrame(() => {
    const t = clock();
    const v = manual.current ? (value ?? inner) : focalAt(t);
    shown.current = v;
    tick((n) => (n + 1) % 1e9);
    const c = canvasRef.current;
    if (!c) return;
    const dpr = fitCanvas(c, W, H);
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const cx0 = W / 2;
    // the ruler only spans [min, max]
    const first = Math.max(Math.ceil(min), Math.floor(v - cx0 / PX) - 1);
    const last = Math.min(Math.floor(max), Math.ceil(v + cx0 / PX) + 1);
    ctx.lineCap = 'round';
    for (let m = first; m <= last; m++) {
      const x = cx0 + (m - v) * PX;
      const d = Math.abs(x - cx0) / (W / 2);
      const fade = clamp(1 - Math.pow(d, 1.6));
      if (fade <= 0) continue;
      const major = ((m % 5) + 5) % 5 === 2;
      const near = Math.exp(-Math.pow((x - cx0) / 60, 2));
      const h = major ? 50 : 29 + 8 * near;
      const y0 = 46 - h / 2;
      const a = (0.18 + 0.75 * near) * fade;
      ctx.strokeStyle = `rgba(${Math.round(120 + 20 * near)},${Math.round(160 + 50 * near)},${Math.round(190 + 55 * near)},${a})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x, y0);
      ctx.lineTo(x, y0 + h);
      ctx.stroke();
      if (major && near > 0.05) {
        ctx.fillStyle = `rgba(150,215,255,${0.8 * near * fade})`;
        ctx.beginPath();
        ctx.arc(x, y0 - 4, 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // centre needle
    ctx.strokeStyle = 'rgba(120,210,255,0.95)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx0, 15);
    ctx.lineTo(cx0, 78);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx0, 9, 2.6, 0, Math.PI * 2);
    ctx.fill();
  });

  // controlled / manual values show up immediately; autoplay follows the frame loop
  const v = manual.current ? (value ?? inner) : shown.current;
  const onKey = (ev: KeyboardEvent) => {
    const step = ev.shiftKey ? 5 : 0.5;
    const cur = latest.current;
    if (ev.key === 'ArrowRight' || ev.key === 'ArrowUp') set(cur + step);
    else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowDown') set(cur - step);
    else if (ev.key === 'Home') set(min);
    else if (ev.key === 'End') set(max);
    else return;
    ev.preventDefault();
  };
  return (
    <div className={cx('lg-dial', className)} style={style}>
      <div className="lg-dial__value">
        {v.toFixed(1)} {unit}
      </div>
      <div className="lg-dial__label">{label}</div>
      <div
        className="lg-dial__ruler"
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={Math.round(v * 10) / 10}
        aria-valuetext={`${v.toFixed(1)} ${unit}`}
        onKeyDown={onKey}
        onPointerDown={(ev: PointerEvent) => {
          try {
            (ev.currentTarget as HTMLElement).setPointerCapture(ev.pointerId);
          } catch {
            /* synthetic or already released pointer */
          }
          drag.current = { x: ev.clientX, v: latest.current };
        }}
        onPointerMove={(ev: PointerEvent) => {
          if (!drag.current) return;
          const r = (ev.currentTarget as HTMLElement).getBoundingClientRect();
          const s = r.width / W || 1;
          set(drag.current.v - (ev.clientX - drag.current.x) / s / PX);
        }}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
        style={{ width: W, height: H }}
      >
        <div className="lg-dial__glow" aria-hidden />
        <canvas ref={canvasRef} style={{ width: W, height: H, display: 'block' }} aria-hidden />
      </div>
    </div>
  );
}
