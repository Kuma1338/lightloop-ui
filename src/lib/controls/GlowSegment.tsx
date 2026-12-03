import type { CSSProperties, KeyboardEvent, ReactNode } from 'react';
import { useControllable, useTween } from '../core/hooks';
import { easeInOutCubic } from '../core/math';
import { cx } from '../core/cx';
import { GlowRing } from '../core/GlowRing';

export type SegmentOption = string | { value: string; label: ReactNode };

export interface GlowSegmentProps {
  options?: SegmentOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  label?: ReactNode;
  disabled?: boolean;
  className?: string;
  style?: CSSProperties;
}

const norm = (o: SegmentOption) => (typeof o === 'string' ? { value: o, label: o } : o);

export function GlowSegment({
  options = ['Day', 'Week', 'Month'],
  value,
  defaultValue,
  onValueChange,
  label = 'RANGE',
  disabled,
  className,
  style,
}: GlowSegmentProps) {
  const opts = options.map(norm);
  const [v, setV] = useControllable(value, defaultValue ?? opts[0]?.value ?? '', onValueChange);
  const idx = Math.max(0, opts.findIndex((o) => o.value === v));
  const pos = useTween(idx, { duration: 0.3, ease: easeInOutCubic });
  const onKey = (e: KeyboardEvent) => {
    if (disabled) return;
    const d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    setV((p) => {
      const i = Math.max(0, opts.findIndex((o) => o.value === p));
      return opts[(i + d + opts.length) % opts.length].value;
    });
  };
  return (
    <div className={cx('ll-segment', disabled && 'is-disabled', className)} style={{ '--ll-n': opts.length, '--ll-pos': pos, ...style } as CSSProperties}>
      {label != null && <div className="ll-segment__label">{label}</div>}
      <div
        className="ll-glow ll-segment__body"
        data-ll-track=""
        role="radiogroup"
        aria-label={typeof label === 'string' ? label : undefined}
        onKeyDown={onKey}
      >
        <GlowRing />
        <span className="ll-glow ll-segment__thumb" aria-hidden>
          <GlowRing />
        </span>
        {opts.map((o, i) => (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={i === idx}
            tabIndex={i === idx ? 0 : -1}
            disabled={disabled}
            className="ll-segment__opt"
            style={{ '--ll-sel': Math.max(0, 1 - Math.abs(pos - i)) } as CSSProperties}
            onClick={() => setV(o.value)}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}
