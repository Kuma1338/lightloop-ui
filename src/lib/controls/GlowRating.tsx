import { useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';
import { useControllable, useTween } from '../core/hooks';
import { easeInOutCubic } from '../core/math';
import { StarIcon } from '../core/icons';
import { cx } from '../core/cx';
import { GlowRing } from '../core/GlowRing';

export const RATING_COLORS = ['#ffb347', '#ff4f8b', '#b45cff', '#5674ff', '#3fd2ff'];

export interface GlowRatingProps {
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  max?: number;
  colors?: string[];
  /** Shown under the stars once the rating is full. */
  thanksLabel?: ReactNode;
  label?: string;
  disabled?: boolean;
  className?: string;
  style?: CSSProperties;
}

function Star({ filled, color, preview }: { filled: boolean; color: string; preview: boolean }) {
  const f = useTween(filled ? 1 : 0, { duration: 0.26, ease: easeInOutCubic });
  const pop = Math.sin(Math.PI * f) * (filled ? 0.28 : 0.08);
  return (
    <span
      className="ll-rating__star"
      style={{ '--ll-star': color, '--ll-f': f, transform: `scale(${1 + pop + (preview ? 0.08 : 0)})` } as CSSProperties}
    >
      <StarIcon className="ll-rating__outline" />
      <StarIcon className="ll-rating__solid" filled style={{ opacity: f }} />
    </span>
  );
}

export function GlowRating({
  value,
  defaultValue = 0,
  onValueChange,
  max = 5,
  colors = RATING_COLORS,
  thanksLabel = 'THANKS FOR RATING',
  label = 'Rating',
  disabled,
  className,
  style,
}: GlowRatingProps) {
  const [v, setV] = useControllable(value, defaultValue, onValueChange);
  const [hover, setHover] = useState<number | null>(null);
  const full = useTween(v >= max ? 1 : 0, { duration: 0.35 });
  const level = useTween(v / max, { duration: 0.3 });
  const shown = hover ?? v;
  const onKey = (e: KeyboardEvent) => {
    if (disabled) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') setV((p) => Math.min(max, p + 1));
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') setV((p) => Math.max(0, p - 1));
    else return;
    e.preventDefault();
  };
  return (
    <div className={cx('ll-rating', disabled && 'is-disabled', className)} style={{ '--ll-i': 0.15 + 0.5 * level + 0.35 * full, ...style } as CSSProperties}>
      <div
        className="ll-glow ll-rating__body"
        data-ll-track=""
        role="radiogroup"
        aria-label={label}
        onKeyDown={onKey}
        onPointerLeave={() => setHover(null)}
      >
        <GlowRing />
        {Array.from({ length: max }, (_, i) => (
          <button
            key={i}
            type="button"
            role="radio"
            aria-checked={v === i + 1}
            aria-label={`${i + 1} of ${max}`}
            tabIndex={(v || 1) === i + 1 ? 0 : -1}
            disabled={disabled}
            className="ll-rating__btn"
            onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(i + 1)}
            onClick={() => {
              // the preview must not hide what the click just did
              setHover(null);
              setV((p) => (p === i + 1 ? 0 : i + 1));
            }}
          >
            <Star filled={i < shown} color={colors[i % colors.length]} preview={hover !== null && i < hover} />
          </button>
        ))}
      </div>
      <div className="ll-rating__thanks" aria-live="polite" style={{ opacity: full }}>
        {v >= max || full > 0.01 ? thanksLabel : null}
      </div>
    </div>
  );
}
