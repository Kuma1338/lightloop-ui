import { useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { useStageClock } from '../LightStage';
import { cx } from '../core/cx';
import { eio, lerp, prog } from '../moments/kit';
import { FONT_MONO, drawIcon, type IconName, useGlassScene } from './scene';

export interface DockItem {
  id: string;
  label: string;
  icon: IconName;
}

export const DEFAULT_DOCK: DockItem[] = [
  { id: 'explore', label: 'Explore', icon: 'compass' },
  { id: 'layers', label: 'Layers', icon: 'layers' },
  { id: 'tune', label: 'Tune', icon: 'sliders' },
  { id: 'magic', label: 'Magic', icon: 'sparkle' },
];

/** Reference schedule: [start time, target index] in a 5 s loop. */
const AUTO: [number, number][] = [
  [0.45, 1],
  [1.65, 2],
  [2.85, 3],
  [4.08, 0],
];
const LOOP = 5;

export interface GlassDockProps {
  items?: DockItem[];
  value?: number;
  defaultValue?: number;
  onValueChange?: (index: number) => void;
  /** Replay the reference choreography until the user taps. */
  autoplay?: boolean;
  caption?: string;
  className?: string;
  style?: CSSProperties;
}

const W = 440;
const H = 150;
const PILL = { x: 14, y: 46, w: 412, h: 92 };
const slot = (i: number, n: number) => PILL.x + 61 + (i * (PILL.w - 122)) / Math.max(1, n - 1);

interface Move {
  from: number;
  to: number;
  at: number;
}

function autoMove(t: number): Move {
  const p = ((t % LOOP) + LOOP) % LOOP;
  let prev = AUTO[AUTO.length - 1];
  for (const a of AUTO) if (p >= a[0]) prev = a;
  const idx = AUTO.indexOf(prev);
  const before = AUTO[(idx - 1 + AUTO.length) % AUTO.length][1];
  const at = p >= prev[0] ? t - (p - prev[0]) : t - (p + LOOP - prev[0]);
  return { from: before, to: prev[1], at };
}

/** Liquid-glass tab bar: a glass drop slides between icons and refracts them. */
export function GlassDock({ items = DEFAULT_DOCK, value, defaultValue = 0, onValueChange, autoplay = false, caption = 'DOCK · 60FPS', className, style }: GlassDockProps) {
  const clock = useStageClock();
  const [inner, setInner] = useState(defaultValue);
  const manual = useRef<Move | null>(autoplay ? null : { from: defaultValue, to: defaultValue, at: -1e6 });
  const current = value ?? inner;
  const lastValue = useRef(current);
  if (value !== undefined && value !== lastValue.current) {
    manual.current = { from: lastValue.current, to: value, at: clock() };
    lastValue.current = value;
  }

  const select = (i: number) => {
    const now = clock();
    const cur = manual.current ?? autoMove(now);
    const shown = cur.to;
    if (i === shown && manual.current) return;
    manual.current = { from: shown, to: i, at: now };
    lastValue.current = i;
    if (value === undefined) setInner(i);
    onValueChange?.(i);
  };

  const n = items.length;
  const { canvasRef, style: cs } = useGlassScene(W, H, (ctx, t) => {
    const mv = manual.current ?? autoMove(t);
    const e = t - mv.at;
    const dist = Math.abs(mv.to - mv.from);
    const dur = 0.62 + 0.06 * dist;
    const right = mv.to > mv.from;
    const lead = eio(prog(e, 0, dur * 0.86));
    const trail = eio(prog(e, dur * 0.14, dur));
    const a = slot(mv.from, n);
    const b = slot(mv.to, n);
    const front = lerp(a, b, lead);
    const back = lerp(a, b, trail);
    const half = 46;
    const left = right ? back - half : front - half;
    const rightEdge = right ? front + half : back + half;
    const moving = e > 0 && e < dur;
    const speed = moving ? Math.sin(Math.PI * prog(e, 0, dur)) : 0;

    // plain dock
    ctx.fillStyle = 'rgba(232,236,239,1)';
    ctx.strokeStyle = 'rgba(210,216,220,0.9)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(PILL.x, PILL.y, PILL.w, PILL.h, PILL.h / 2);
    ctx.fill();
    ctx.stroke();
    items.forEach((it, i) => drawIcon(ctx, it.icon, slot(i, n), PILL.y + PILL.h / 2, 28, '#121417', 2, '#e8ecef'));
    ctx.fillStyle = '#9aa3a9';
    ctx.font = `600 10px ${FONT_MONO}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (caption) ctx.fillText(caption.split('').join(String.fromCharCode(8202)), W / 2, 8);

    const lw = rightEdge - left;
    return {
      lens: { x: (left + rightEdge) / 2, y: PILL.y + PILL.h / 2, w: lw, h: 88 - 10 * speed, r: 44 - 5 * speed },
      params: {
        refract: 22 + 26 * speed,
        mag: 0.82,
        disp: 0.9,
        frost: 0.06 + 0.55 * speed,
        tint: [0.72, 0.95, 1, 0.34 + 0.2 * speed],
        rim: 1,
        shadow: 0.12,
        smear: [(right ? -1 : 1) * 10 * speed, 0],
        swirl: 0.25 * speed * (right ? 1 : -1),
        bevel: 0.55,
      },
    };
  });

  const onKey = (ev: KeyboardEvent) => {
    const d = ev.key === 'ArrowRight' ? 1 : ev.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return;
    ev.preventDefault();
    const cur = manual.current?.to ?? autoMove(clock()).to;
    select((cur + d + n) % n);
  };
  const selected = manual.current?.to ?? current;

  return (
    <div className={cx('lg-dock', className)} style={{ width: W, height: H, ...style }}>
      <div className="lg-dock__glow" aria-hidden />
      <canvas ref={canvasRef} style={cs} className="lg-dock__canvas" aria-hidden />
      <div className="lg-dock__hit" role="tablist" aria-label="Dock" onKeyDown={onKey} style={{ left: PILL.x, top: PILL.y, width: PILL.w, height: PILL.h }}>
        {items.map((it, i) => (
          <button
            key={it.id}
            type="button"
            role="tab"
            aria-selected={selected === i}
            aria-label={it.label}
            tabIndex={selected === i ? 0 : -1}
            onClick={() => select(i)}
            style={{ left: slot(i, n) - PILL.x - 40, width: 80 }}
          />
        ))}
      </div>
    </div>
  );
}
