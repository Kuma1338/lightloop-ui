import { useState } from 'react';
import { useTween } from './hooks';
import { easeInOutCubic } from './math';
import { cx } from './cx';

export interface RollingTextProps {
  text: string;
  /** +1: new text rolls in from below; −1: from above. Defaults to comparing numbers. */
  direction?: 1 | -1;
  duration?: number;
  className?: string;
}

/** Odometer-style text swap: the old value slides out while the new one slides in. */
export function RollingText({ text, direction, duration = 0.26, className }: RollingTextProps) {
  const [anim, setAnim] = useState({ from: text, to: text, key: 0, dir: 1 as 1 | -1 });
  if (anim.to !== text) {
    const a = parseFloat(anim.to);
    const b = parseFloat(text);
    const dir = direction ?? (Number.isFinite(a) && Number.isFinite(b) && b < a ? -1 : 1);
    setAnim({ from: anim.to, to: text, key: anim.key + 1, dir });
  }
  const v = useTween(anim.key, { duration, ease: easeInOutCubic });
  const p = Math.min(1, Math.max(0, 1 - (anim.key - v)));
  const shift = 0.62; // fraction of line height travelled
  return (
    <span className={cx('ll-roll', className)}>
      <span className="ll-roll__sizer" aria-hidden>
        {anim.to}
      </span>
      {p < 1 && (
        <span
          className="ll-roll__item"
          aria-hidden
          style={{ transform: `translateY(${-anim.dir * p * shift * 100}%)`, opacity: 1 - p }}
        >
          {anim.from}
        </span>
      )}
      <span
        className="ll-roll__item"
        style={{ transform: `translateY(${anim.dir * (1 - p) * shift * 100}%)`, opacity: p < 1 ? p : 1 }}
      >
        {anim.to}
      </span>
    </span>
  );
}
