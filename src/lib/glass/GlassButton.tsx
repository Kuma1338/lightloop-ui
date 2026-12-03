import { useRef, useState, type CSSProperties } from 'react';
import { useStageClock, useStageFrame } from '../LightStage';
import { cx } from '../core/cx';
import { eio, lerp, prog } from '../moments/kit';
import { FONT_SANS, useGlassScene } from './scene';

/** Measured progress curve of the reference (seconds after the press → percent). */
const CURVE: [number, number][] = [
  [0, 0], [0.1, 0], [0.2, 1], [0.3, 4], [0.4, 9], [0.5, 16], [0.6, 24], [0.7, 34], [0.8, 44], [0.9, 56],
  [1.0, 66], [1.1, 76], [1.2, 84], [1.3, 91], [1.4, 96], [1.5, 99], [1.6, 100],
];
function curve(e: number) {
  if (e <= 0) return 0;
  for (let i = 1; i < CURVE.length; i++) {
    const [t1, v1] = CURVE[i];
    const [t0, v0] = CURVE[i - 1];
    if (e <= t1) return v0 + ((v1 - v0) * (e - t0)) / (t1 - t0);
  }
  return 100;
}

/** Timeline of one press (seconds after the click). */
export const DEPLOY_TIMELINE = { expand: [0, 0.12], sync: [0.1, 1.7], shrink: [1.95, 2.12], done: 2.12, ring: [2.3, 3.0], check: [2.3, 2.6], end: 3.85 } as const;

export interface GlassButtonProps {
  label?: string;
  busyLabel?: string;
  doneLabel?: string;
  /** Controlled progress 0..100 while busy; omit to simulate the reference curve. */
  progress?: number;
  onAction?: () => void;
  onComplete?: () => void;
  /** Replay the reference 5 s loop (press at 1.12 s). */
  autoplay?: boolean;
  className?: string;
  style?: CSSProperties;
}

const W = 340;
const H = 120;
const BH = 66;
const CY = H / 2;

/** "Deploy" → glass fills while syncing → "✓ Complete". */
export function GlassButton({ label = 'Deploy', busyLabel = 'Syncing', doneLabel = 'Complete', progress, onAction, onComplete, autoplay = false, className, style }: GlassButtonProps) {
  const clock = useStageClock();
  const press = useRef<number | null>(autoplay ? null : -1e6);
  const completed = useRef(false);
  const pct = useRef(0);
  const [announced, setAnnounced] = useState('');
  useStageFrame(() => {
    const p = Math.round(pct.current);
    const text = p > 0 && p < 100 ? `${p}%` : p >= 100 ? '100%' : '';
    if (text !== announced) setAnnounced(text);
  });

  const at = (t: number) => {
    if (press.current !== null) return press.current;
    const p = ((t % 5) + 5) % 5;
    return t - p + 1.12; // pressed at 1.12 s of every 5 s loop
  };

  const { canvasRef, style: cs } = useGlassScene(W, H, (ctx, t) => {
    const T = DEPLOY_TIMELINE;
    const e = t - at(t);
    const autoLoop = press.current === null;
    const idle = e < 0 || (!autoLoop && e > T.end + 1e5);
    const ex = eio(prog(e, T.expand[0], T.expand[1]));
    const sh = eio(prog(e, T.shrink[0], T.shrink[1]));
    let p = progress ?? curve(e - T.sync[0]);
    if (progress !== undefined && e > T.sync[0] && p < 100) {
      // hold the timeline while a controlled progress is still running
      press.current = t - Math.min(e, T.sync[1] - 0.01);
    }
    p = Math.max(0, Math.min(100, p));
    pct.current = idle || e >= T.shrink[1] ? 0 : p;
    if (e >= T.done && !completed.current && !autoLoop) {
      completed.current = true;
      onComplete?.();
    }
    const doneState = e >= T.shrink[0];
    const w = idle ? 166 : doneState ? lerp(292, 170, sh) : lerp(166, 292, ex);
    const x0 = W / 2 - w / 2;

    // button
    ctx.save();
    ctx.shadowColor = 'rgba(40,70,120,0.16)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 6;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(x0, CY - BH / 2, w, BH, BH / 2);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = 'rgba(220,228,240,1)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.textBaseline = 'middle';
    if (idle || e < T.expand[1]) {
      const o = 1 - ex;
      ctx.globalAlpha = o;
      ctx.fillStyle = '#111317';
      ctx.font = `600 15px ${FONT_SANS}`;
      ctx.textAlign = 'center';
      ctx.fillText(label, W / 2 + 9, CY + 1);
      ctx.strokeStyle = '#111317';
      ctx.lineWidth = 1.8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      const ax = W / 2 - ctx.measureText(label).width / 2 - 4;
      ctx.moveTo(ax, CY + 6);
      ctx.lineTo(ax, CY - 5);
      ctx.moveTo(ax - 4, CY - 1);
      ctx.lineTo(ax, CY - 5);
      ctx.lineTo(ax + 4, CY - 1);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    if (!idle && e >= 0.05 && !doneState) {
      ctx.globalAlpha = ex;
      ctx.fillStyle = '#121418';
      ctx.font = `700 17px ${FONT_SANS}`;
      ctx.textAlign = 'left';
      ctx.fillText(busyLabel, x0 + 22, CY + 1);
      ctx.fillStyle = '#3d5bd9';
      ctx.font = `700 15px ${FONT_SANS}`;
      ctx.textAlign = 'right';
      ctx.fillText(`${Math.round(p)}%`, x0 + w - 22, CY + 1);
      ctx.globalAlpha = 1;
    }
    if (doneState) {
      const o = prog(e, T.shrink[1] - 0.04, T.shrink[1] + 0.06);
      // busy text fading out during the shrink
      if (e < T.shrink[1]) {
        ctx.globalAlpha = 1 - sh;
        ctx.fillStyle = '#121418';
        ctx.font = `700 17px ${FONT_SANS}`;
        ctx.textAlign = 'left';
        ctx.fillText(busyLabel, x0 + 22, CY + 1);
        ctx.globalAlpha = 1;
      }
      ctx.globalAlpha = o;
      ctx.fillStyle = '#121418';
      ctx.font = `600 17px ${FONT_SANS}`;
      ctx.textAlign = 'center';
      ctx.fillText(doneLabel, W / 2 + 11, CY + 1);
      const tw = ctx.measureText(doneLabel).width;
      const cx0 = W / 2 + 11 - tw / 2 - 17;
      const d = prog(e, T.check[0], T.check[1]);
      ctx.strokeStyle = '#3d63e0';
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.setLineDash([22 * d, 30]);
      ctx.beginPath();
      ctx.moveTo(cx0 - 6, CY + 1);
      ctx.lineTo(cx0 - 1.5, CY + 5.5);
      ctx.lineTo(cx0 + 7, CY - 5);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;
      const rg = prog(e, T.ring[0], T.ring[1]);
      if (rg > 0 && rg < 1) {
        ctx.strokeStyle = `rgba(150,190,235,${0.7 * (1 - rg)})`;
        ctx.lineWidth = 1.5;
        const grow = 16 * Math.sqrt(rg);
        ctx.beginPath();
        ctx.roundRect(x0 - grow, CY - BH / 2 - grow, w + grow * 2, BH + grow * 2, BH / 2 + grow);
        ctx.stroke();
      }
    }

    // the glass fill while syncing
    const glassOn = !idle && e >= T.sync[0] - 0.05 && e < T.shrink[1];
    if (!glassOn) return { lens: null };
    const gw = e >= T.shrink[0] ? w : Math.max(14, (w * p) / 100);
    return {
      lens: { x: x0 + gw / 2, y: CY, w: gw, h: BH, r: BH / 2 },
      params: { refract: 18, mag: 0.94, disp: 0.6, frost: 0.18, tint: [0.62, 0.86, 1, 0.34], rim: 0.75, shadow: 0, bevel: 0.45 },
    };
  });

  return (
    <div className={cx('lg-button', className)} style={{ width: W, height: H, ...style }}>
      <div className="lg-button__halo" aria-hidden />
      <canvas ref={canvasRef} style={cs} aria-hidden />
      <button
        type="button"
        className="lg-button__hit"
        aria-label={label}
        onClick={() => {
          const now = clock();
          const e = now - at(now);
          const busy = e >= 0 && e < DEPLOY_TIMELINE.done;
          if (busy) return;
          if (e >= DEPLOY_TIMELINE.done && press.current !== null && e < 1e5) {
            press.current = -1e6; // reset to idle
            completed.current = false;
            return;
          }
          press.current = now;
          completed.current = false;
          onAction?.();
        }}
        style={{ left: W / 2 - 146, top: CY - BH / 2, width: 292, height: BH }}
      />
      <span className="lm-sr-range" role="status" aria-live="polite">
        {announced}
      </span>
    </div>
  );
}
