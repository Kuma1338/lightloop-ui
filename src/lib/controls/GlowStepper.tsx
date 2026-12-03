import type { CSSProperties, ReactNode } from 'react';
import { useControllable, useTween } from '../core/hooks';
import { clamp } from '../core/math';
import { MinusIcon, PlusIcon } from '../core/icons';
import { RollingText } from '../core/RollingText';
import { cx } from '../core/cx';
import { GlowRing } from '../core/GlowRing';

export interface GlowStepperProps {
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  label?: ReactNode;
  unit?: ReactNode;
  format?: (v: number) => string;
  disabled?: boolean;
  className?: string;
  style?: CSSProperties;
}

export function GlowStepper({
  value,
  defaultValue = 21.5,
  onValueChange,
  min = -Infinity,
  max = Infinity,
  step = 0.5,
  label = 'LIVING ROOM',
  unit = '°C',
  format = (v) => v.toFixed(1),
  disabled,
  className,
  style,
}: GlowStepperProps) {
  const [v, setV] = useControllable(value, defaultValue, onValueChange);
  const nudge = (d: number) => setV((p) => clamp(Number((p + d).toFixed(6)), min, max));
  const span = Number.isFinite(min) && Number.isFinite(max) ? (v - min) / (max - min) : 0.6;
  const glow = useTween(clamp(span), { duration: 0.4 });
  return (
    <div className={cx('ll-stepper', disabled && 'is-disabled', className)} style={{ '--ll-i': 0.35 + 0.65 * glow, ...style } as CSSProperties}>
      {label != null && <div className="ll-stepper__label">{label}</div>}
      <div className="ll-glow ll-stepper__body" data-ll-track="" role="group" aria-label={typeof label === 'string' ? label : undefined}>
        <GlowRing />
        <button
          type="button"
          className="ll-stepper__btn"
          aria-label="Decrease"
          disabled={disabled || v - step < min}
          onClick={() => nudge(-step)}
        >
          <MinusIcon width={22} height={22} />
        </button>
        <output className="ll-stepper__value" aria-live="polite">
          <RollingText text={format(v)} />
          {unit != null && <span className="ll-stepper__unit">{unit}</span>}
        </output>
        <button
          type="button"
          className="ll-stepper__btn"
          aria-label="Increase"
          disabled={disabled || v + step > max}
          onClick={() => nudge(step)}
        >
          <PlusIcon width={22} height={22} />
        </button>
      </div>
    </div>
  );
}
