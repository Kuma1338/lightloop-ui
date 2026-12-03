import { useMemo, useRef, type CSSProperties, type ReactNode } from 'react';
import { useControllable, useFrame, useTween } from '../core/hooks';
import { easeOutBack } from '../core/math';
import { CheckIcon } from '../core/icons';
import { cx } from '../core/cx';
import { GlowRing } from '../core/GlowRing';
import { useStageClock } from '../LightStage';

export interface HoloPassProps {
  brand?: ReactNode;
  serial?: ReactNode;
  title?: ReactNode;
  meta?: ReactNode;
  collected?: boolean;
  defaultCollected?: boolean;
  onCollectedChange?: (collected: boolean) => void;
  collectedLabel?: ReactNode;
  /** Gentle idle floating/tilting. Default true. */
  float?: boolean;
  /** Tilt towards the pointer on hover. Default true. */
  tilt?: boolean;
  /** Seed for the barcode pattern. */
  code?: string;
  className?: string;
  style?: CSSProperties;
}

function barcode(seed: string, count = 62): number[] {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const out: number[] = [];
  for (let i = 0; i < count; i++) {
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    out.push(1 + ((h >>> 8) % 4 === 0 ? 1 : 0));
  }
  return out;
}

export function HoloPass({
  brand = 'LIGHTLOOP',
  serial = 'NO. 001',
  title = 'Prism',
  meta = 'LOOP PASS · 8 STOPS',
  collected,
  defaultCollected = false,
  onCollectedChange,
  collectedLabel = 'Collected',
  float = true,
  tilt = true,
  code = 'lightloop',
  className,
  style,
}: HoloPassProps) {
  const [isCollected, setCollected] = useControllable(collected, defaultCollected, onCollectedChange);
  const badge = useTween(isCollected ? 1 : 0, { duration: 0.38, ease: easeOutBack });
  const glow = useTween(isCollected ? 1 : 0, { duration: 0.5 });
  const cardRef = useRef<HTMLButtonElement>(null);
  const pointer = useRef<{ x: number; y: number } | null>(null);
  const hover = useRef({ x: 0, y: 0 });
  const clock = useStageClock();
  const bars = useMemo(() => barcode(code), [code]);

  useFrame(() => {
    const el = cardRef.current;
    if (!el) return;
    const t = clock();
    // ease hover tilt towards target
    const target = pointer.current ?? { x: 0, y: 0 };
    hover.current.x += (target.x - hover.current.x) * 0.12;
    hover.current.y += (target.y - hover.current.y) * 0.12;
    const fx = float ? Math.sin((t * Math.PI * 2) / 6.2) : 0;
    const fy = float ? Math.sin((t * Math.PI * 2) / 4.4 + 1.1) : 0;
    const fz = float ? Math.sin((t * Math.PI * 2) / 5.1 + 0.4) : 0;
    const ry = fx * 4 + hover.current.x * 12;
    const rx = fy * 3 - hover.current.y * 12;
    el.style.transform = `perspective(900px) translateY(${(fz * 4).toFixed(2)}px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
    el.style.setProperty('--ll-sheen', `${(50 + fx * 30 + hover.current.x * 40).toFixed(1)}%`);
    el.style.setProperty('--ll-sheen-a', `${(120 + fy * 25 + t * 8) % 360}deg`);
  }, float || tilt);

  return (
    <button
      ref={cardRef}
      type="button"
      aria-pressed={isCollected}
      className={cx('ll-glow ll-pass', isCollected && 'is-collected', className)}
      data-ll-track=""
      style={{ '--ll-i': 0.3 + 0.7 * glow, ...style } as CSSProperties}
      onClick={() => setCollected(!isCollected)}
      onPointerMove={(e) => {
        if (!tilt) return;
        const r = e.currentTarget.getBoundingClientRect();
        pointer.current = { x: (e.clientX - r.left) / r.width - 0.5, y: (e.clientY - r.top) / r.height - 0.5 };
      }}
      onPointerLeave={() => (pointer.current = null)}
    >
      <span className="ll-pass__holo" aria-hidden />
      <GlowRing />
      <span className="ll-pass__top">
        <span className="ll-pass__brand">{brand}</span>
        <span className="ll-pass__serial">{serial}</span>
      </span>
      <span className="ll-pass__orb" aria-hidden>
        <span className="ll-pass__orb-core" />
      </span>
      <span
        className="ll-pass__badge"
        style={{ opacity: Math.min(1, badge * 1.4), transform: `translateX(-50%) scale(${Math.max(0, badge)})` }}
      >
        <CheckIcon width={12} height={12} /> {collectedLabel}
      </span>
      <span className="ll-pass__title">{title}</span>
      <span className="ll-pass__meta">{meta}</span>
      <span className="ll-pass__code" aria-hidden>
        {bars.map((w, i) => (
          <i key={i} style={{ width: w }} />
        ))}
      </span>
    </button>
  );
}
