import { useRef, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react';
import { useStageClock } from '../LightStage';
import { cx } from '../core/cx';
import { FONT_MONO, FONT_SANS, useGlassScene } from './scene';

export interface LensTextProps {
  text?: string;
  caption?: string;
  /** Lens radius in px. Default 59. */
  radius?: number;
  /** Follow the figure-eight path until the user drags the lens. Default true. */
  autoplay?: boolean;
  width?: number;
  height?: number;
  className?: string;
  style?: CSSProperties;
}

/** Figure-eight path of the reference clip (5 s loop), relative to the centre. */
export const lensPath = (t: number) => ({
  x: 135 * Math.sin((2 * Math.PI * t) / 5),
  y: -43 * Math.sin((2 * Math.PI * t) / 2.5),
});

/** A glass ball lens drifting over big type: magnifies, flips and splits colour. */
export function LensText({ text = 'Optics', caption = 'REFRACTION · 1.52 IOR', radius = 59, autoplay = true, width = 640, height = 360, className, style }: LensTextProps) {
  const clock = useStageClock();
  const drag = useRef<{ x: number; y: number; at: number } | null>(null);
  const held = useRef(!autoplay);
  const pos = useRef({ x: width / 2, y: height / 2 });
  const cx0 = width / 2;
  const cy0 = height / 2;

  const { canvasRef, style: cs } = useGlassScene(width, height, (ctx, t) => {
    // decorative rings and cross hair
    ctx.strokeStyle = 'rgba(20,30,60,0.05)';
    ctx.lineWidth = 1;
    for (const r of [130, 180]) {
      ctx.beginPath();
      ctx.arc(cx0, cy0, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(cx0 - 210, cy0);
    ctx.lineTo(cx0 + 210, cy0);
    ctx.moveTo(cx0, cy0 - 180);
    ctx.lineTo(cx0, cy0 + 180);
    ctx.stroke();
    // soft blue glow behind the word
    const g = ctx.createRadialGradient(cx0, cy0 - 6, 0, cx0, cy0 - 6, 95);
    g.addColorStop(0, 'rgba(70,150,255,0.55)');
    g.addColorStop(0.45, 'rgba(90,140,255,0.22)');
    g.addColorStop(1, 'rgba(120,150,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(cx0 - 120, cy0 - 120, 240, 240);
    // the word
    ctx.fillStyle = '#0b0c10';
    ctx.font = `800 74px ${FONT_SANS}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    (ctx as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = '-3px';
    ctx.fillText(text, cx0, cy0 - 8);
    (ctx as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = '0px';
    ctx.fillStyle = '#a3a9b4';
    ctx.font = `600 10px ${FONT_MONO}`;
    ctx.fillText(caption.split('').join(String.fromCharCode(8202)), cx0, cy0 + 62);

    let x: number;
    let y: number;
    if (drag.current) {
      x = drag.current.x;
      y = drag.current.y;
    } else if (held.current) {
      x = pos.current.x;
      y = pos.current.y;
    } else {
      const p = lensPath(t);
      x = cx0 + p.x;
      y = cy0 + p.y;
    }
    pos.current = { x, y };
    return {
      lens: { x, y, w: radius * 2, h: radius * 2, r: radius },
      params: { refract: 34, mag: -0.62, disp: 0.55, frost: 0.06, tint: [0.55, 0.75, 1, 0.12], rim: 0.95, shadow: 0.12, bevel: 0.75 },
    };
  });

  const toLocal = (ev: ReactPointerEvent) => {
    const r = (ev.currentTarget as HTMLElement).getBoundingClientRect();
    const s = r.width / width || 1;
    return { x: (ev.clientX - r.left) / s, y: (ev.clientY - r.top) / s };
  };

  return (
    <div
      className={cx('lg-lens', className)}
      style={{ width, height, ...style }}
      role="img"
      aria-label={`${text} under a glass lens — drag to move the lens`}
      onPointerDown={(ev) => {
        const p = toLocal(ev);
        if (Math.hypot(p.x - pos.current.x, p.y - pos.current.y) > radius * 1.4) return;
        try {
            (ev.currentTarget as HTMLElement).setPointerCapture(ev.pointerId);
          } catch {
            /* synthetic or already released pointer */
          }
        drag.current = { ...p, at: clock() };
        held.current = true;
      }}
      onPointerMove={(ev) => {
        if (drag.current) drag.current = { ...toLocal(ev), at: clock() };
      }}
      onPointerUp={() => (drag.current = null)}
      onPointerCancel={() => (drag.current = null)}
    >
      <canvas ref={canvasRef} style={cs} aria-hidden />
    </div>
  );
}
