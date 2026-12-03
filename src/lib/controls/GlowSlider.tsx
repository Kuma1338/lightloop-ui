import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { useControllable, useTween } from '../core/hooks';
import { clamp } from '../core/math';
import { cx } from '../core/cx';
import { GlowRing } from '../core/GlowRing';

export interface GlowSliderProps {
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  label?: ReactNode;
  /** Show the big number in the corner. Default true. */
  showValue?: boolean;
  formatValue?: (v: number) => ReactNode;
  disabled?: boolean;
  className?: string;
  style?: CSSProperties;
  'aria-label'?: string;
}

export function GlowSlider({
  value,
  defaultValue = 50,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  label = 'VOLUME',
  showValue = true,
  formatValue = (v) => Math.round(v),
  disabled,
  className,
  style,
  'aria-label': ariaLabel,
}: GlowSliderProps) {
  const [v, setV] = useControllable(value, defaultValue, onValueChange);
  const trackRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const [drag, setDrag] = useState(false);
  const pct = clamp((v - min) / (max - min || 1));
  const active = useTween(drag ? 1 : 0, { duration: 0.2 });
  const setDragging = (d: boolean) => {
    dragging.current = d;
    setDrag(d);
  };

  const snap = (raw: number) => {
    const s = Math.round((raw - min) / step) * step + min;
    return clamp(Number(s.toFixed(6)), min, max);
  };
  const fromPointer = (e: PointerEvent) => {
    const r = trackRef.current!.getBoundingClientRect();
    setV(snap(min + clamp((e.clientX - r.left) / r.width) * (max - min)));
  };
  const onKey = (e: KeyboardEvent) => {
    const big = (max - min) / 10;
    const delta: Record<string, (p: number) => number> = {
      ArrowRight: (p) => p + step,
      ArrowUp: (p) => p + step,
      ArrowLeft: (p) => p - step,
      ArrowDown: (p) => p - step,
      PageUp: (p) => p + big,
      PageDown: (p) => p - big,
      Home: () => min,
      End: () => max,
    };
    const f = delta[e.key];
    if (f) {
      e.preventDefault();
      setV((p) => snap(f(p)));
    }
  };

  return (
    <div
      className={cx('ll-slider', disabled && 'is-disabled', className)}
      style={{ '--ll-pct': pct, '--ll-i': 0.12 + 0.2 * pct, ...style } as CSSProperties}
    >
      {(label != null || showValue) && (
        <div className="ll-slider__head">
          <span className="ll-slider__label">{label}</span>
          {showValue && <span className="ll-slider__value">{formatValue(v)}</span>}
        </div>
      )}
      <div
        ref={trackRef}
        className="ll-glow ll-slider__track"
        data-ll-track=""
        onPointerDown={(e) => {
          if (disabled) return;
          setDragging(true);
          try {
            (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
          } catch {
            /* synthetic or already released pointer */
          }
          fromPointer(e);
        }}
        onPointerMove={(e) => dragging.current && fromPointer(e)}
        onPointerUp={() => setDragging(false)}
        onPointerCancel={() => setDragging(false)}
      >
        <GlowRing />
        <span className="ll-slider__fill" />
        <span
          className="ll-glow ll-slider__thumb"
          role="slider"
          tabIndex={disabled ? -1 : 0}
          aria-label={ariaLabel ?? (typeof label === 'string' ? label : undefined)}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={Math.round(v * 1000) / 1000}
          aria-disabled={disabled || undefined}
          onKeyDown={disabled ? undefined : onKey}
          style={{ '--ll-active': active } as CSSProperties}
        >
          <GlowRing />
        </span>
      </div>
    </div>
  );
}
