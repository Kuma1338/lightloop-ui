import type { ButtonHTMLAttributes, CSSProperties, ReactNode } from 'react';
import { useControllable, useTween } from '../core/hooks';
import { easeInOutCubic } from '../core/math';
import { cx } from '../core/cx';
import { GlowRing } from '../core/GlowRing';

export interface GlowSwitchProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onChange' | 'value'> {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  /** Text above the switch, e.g. "Airplane mode". */
  label?: ReactNode;
  onLabel?: ReactNode;
  offLabel?: ReactNode;
}

export function GlowSwitch({
  checked,
  defaultChecked = false,
  onCheckedChange,
  label,
  onLabel = 'ON',
  offLabel = 'OFF',
  className,
  style,
  disabled,
  ...rest
}: GlowSwitchProps) {
  const [on, setOn] = useControllable(checked, defaultChecked, onCheckedChange);
  const pos = useTween(on ? 1 : 0, { duration: 0.42, ease: easeInOutCubic });
  return (
    <div
      className={cx('ll-switch', disabled && 'is-disabled', className)}
      style={{ '--ll-pos': pos, '--ll-i': 0.12 + 0.88 * pos, ...style } as CSSProperties}
    >
      {label != null && (
        <div className="ll-switch__head">
          <span className="ll-switch__label">{label}</span>
          {/* the caption flips when the knob passes the middle, like the reference */}
          <span className="ll-switch__state">{pos > 0.5 ? onLabel : offLabel}</span>
        </div>
      )}
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={typeof label === 'string' ? label : undefined}
        disabled={disabled}
        className="ll-glow ll-switch__track"
        data-ll-track=""
        onClick={() => setOn((p) => !p)}
        {...rest}
      >
        <GlowRing />
        <span className="ll-switch__fill" />
        <span className="ll-switch__knob" />
      </button>
    </div>
  );
}
