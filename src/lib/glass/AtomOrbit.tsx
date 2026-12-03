import { useRef, type CSSProperties } from 'react';
import { useStageClock, useStageFrame } from '../LightStage';
import { cx } from '../core/cx';
import { fitCanvas } from './gl';

export interface AtomOrbitProps {
  size?: number;
  /** Seconds per turn of the whole system. Default 5. */
  period?: number;
  /** Electrons per second (laps). Default 0.8. */
  speed?: number;
  paused?: boolean;
  className?: string;
  style?: CSSProperties;
}

type V3 = [number, number, number];
const rotX = (p: V3, a: number): V3 => [p[0], p[1] * Math.cos(a) - p[2] * Math.sin(a), p[1] * Math.sin(a) + p[2] * Math.cos(a)];
const rotY = (p: V3, a: number): V3 => [p[0] * Math.cos(a) + p[2] * Math.sin(a), p[1], -p[0] * Math.sin(a) + p[2] * Math.cos(a)];

/** Orbit planes: a horizontal circle tilted about X, then turned (azimuth) about the vertical axis. */
const ORBITS = [
  { tilt: 0.22, az: 0.0, phase: 0.0 },
  { tilt: 0.5, az: 2.1, phase: 2.1 },
  { tilt: 0.72, az: 4.2, phase: 4.2 },
];

/** A glowing nucleus with three electrons on precessing orbits. */
export function AtomOrbit({ size = 360, period = 5, speed = 0.8, paused = false, className, style }: AtomOrbitProps) {
  const clock = useStageClock();
  const ref = useRef<HTMLCanvasElement>(null);
  const frozen = useRef<number | null>(null);

  useStageFrame(() => {
    const c = ref.current;
    if (!c) return;
    let t = clock();
    if (paused) {
      if (frozen.current === null) frozen.current = t;
      t = frozen.current;
    } else frozen.current = null;
    const W = size * (16 / 9);
    const H = size;
    const dpr = fitCanvas(c, W, H);
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const cx0 = W / 2;
    const cy0 = H / 2;
    const R = size * 0.44;
    const view = (2 * Math.PI * t) / period;
    // the whole system also rocks in the screen plane (±25°), as in the reference
    const roll = (25 * Math.PI) / 180 * Math.sin(view + 0.6);
    const cr = Math.cos(roll);
    const sr = Math.sin(roll);
    const proj = (p: V3) => {
      let q = rotY(p, view);
      q = rotX(q, 0.3);
      return { x: cx0 + q[0] * cr - q[1] * sr, y: cy0 + q[0] * sr + q[1] * cr, z: q[2] };
    };

    // halo
    const halo = ctx.createRadialGradient(cx0, cy0, 0, cx0, cy0, size * 0.24);
    halo.addColorStop(0, 'rgba(40,110,255,0.42)');
    halo.addColorStop(0.5, 'rgba(20,70,200,0.12)');
    halo.addColorStop(1, 'rgba(10,40,160,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, W, H);

    const backs: (() => void)[] = [];
    const fronts: (() => void)[] = [];
    ORBITS.forEach((o, i) => {
      const point = (a: number): V3 => rotY(rotX([R * Math.cos(a), 0, R * Math.sin(a)], o.tilt), o.az);
      // ring with tick marks
      const N = 120;
      const pts = Array.from({ length: N + 1 }, (_, k) => proj(point((k / N) * Math.PI * 2)));
      for (let k = 0; k < N; k++) {
        const a = pts[k];
        const b = pts[k + 1];
        const draw = () => {
          ctx.strokeStyle = `rgba(150,190,220,${a.z > 0 ? 0.32 : 0.16})`;
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
          if (k % 6 === 0) {
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const l = Math.hypot(dx, dy) || 1;
            ctx.beginPath();
            ctx.moveTo(a.x - (dy / l) * 2.2, a.y + (dx / l) * 2.2);
            ctx.lineTo(a.x + (dy / l) * 2.2, a.y - (dx / l) * 2.2);
            ctx.stroke();
          }
        };
        ((a.z + b.z) / 2 > 0 ? fronts : backs).push(draw);
      }
      // electron with a comet tail
      const ang = o.phase + 2 * Math.PI * speed * t * (i === 2 ? -1 : 1);
      const head = proj(point(ang));
      const tail = Array.from({ length: 22 }, (_, k) => proj(point(ang - (i === 2 ? -1 : 1) * k * 0.045)));
      const drawE = () => {
        for (let k = tail.length - 1; k > 0; k--) {
          const f = 1 - k / tail.length;
          ctx.strokeStyle = `rgba(150,230,255,${0.75 * f})`;
          ctx.lineWidth = 0.6 + 2.2 * f;
          ctx.beginPath();
          ctx.moveTo(tail[k].x, tail[k].y);
          ctx.lineTo(tail[k - 1].x, tail[k - 1].y);
          ctx.stroke();
        }
        const g = ctx.createRadialGradient(head.x, head.y, 0, head.x, head.y, 11);
        g.addColorStop(0, 'rgba(235,252,255,1)');
        g.addColorStop(0.3, 'rgba(120,220,255,0.7)');
        g.addColorStop(1, 'rgba(60,170,255,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(head.x, head.y, 11, 0, Math.PI * 2);
        ctx.fill();
      };
      (head.z > 0 ? fronts : backs).push(drawE);
    });

    ctx.globalCompositeOperation = 'lighter';
    backs.forEach((f) => f());
    ctx.globalCompositeOperation = 'source-over';
    // nucleus
    const r = size * 0.062;
    const glow = ctx.createRadialGradient(cx0, cy0, r * 0.6, cx0, cy0, r * 3.2);
    glow.addColorStop(0, 'rgba(70,140,255,0.55)');
    glow.addColorStop(1, 'rgba(40,90,255,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx0, cy0, r * 3.2, 0, Math.PI * 2);
    ctx.fill();
    const body = ctx.createRadialGradient(cx0 - r * 0.35, cy0 - r * 0.4, r * 0.1, cx0, cy0, r);
    body.addColorStop(0, '#bfe6ff');
    body.addColorStop(0.35, '#3d9bff');
    body.addColorStop(0.85, '#1450e0');
    body.addColorStop(1, '#0d2f9a');
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.arc(cx0, cy0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(160,200,255,0.55)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx0, cy0, r + 2.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalCompositeOperation = 'lighter';
    fronts.forEach((f) => f());
    ctx.globalCompositeOperation = 'source-over';
  });

  return (
    <div className={cx('lg-atom', className)} style={{ width: size * (16 / 9), height: size, ...style }} role="img" aria-label="Atom with three orbiting electrons">
      <canvas ref={ref} style={{ width: '100%', height: '100%', display: 'block' }} aria-hidden />
    </div>
  );
}
