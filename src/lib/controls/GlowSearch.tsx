import { useLayoutEffect, useRef, useState, type CSSProperties, type InputHTMLAttributes } from 'react';
import { useControllable, useTween } from '../core/hooks';
import { linear } from '../core/math';
import { SearchIcon } from '../core/icons';
import { cx } from '../core/cx';
import { GlowRing } from '../core/GlowRing';

export interface GlowSearchProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'defaultValue' | 'onChange' | 'results'> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  /** Number of results to show in the chip under the field; `null`/`undefined` hides it. */
  results?: number | null;
  formatResults?: (n: number) => string;
  /** `always` keeps the caret visible even when the field isn't focused (demos). */
  caret?: 'focus' | 'always';
  className?: string;
  style?: CSSProperties;
}

export function GlowSearch({
  value,
  defaultValue = '',
  onValueChange,
  placeholder = 'Search',
  results,
  formatResults = (n) => `${n} RESULTS`,
  caret = 'focus',
  className,
  style,
  onFocus,
  onBlur,
  ...inputProps
}: GlowSearchProps) {
  const [q, setQ] = useControllable(value, defaultValue, onValueChange);
  const [focused, setFocused] = useState(false);
  const lastResults = useRef(0);
  if (results != null) lastResults.current = results;
  const chip = useTween(results != null ? 1 : 0, { duration: 0.3, ease: linear });
  const count = useTween(results ?? lastResults.current, { duration: 0.3, ease: linear });
  const fill = useTween(Math.min(1, q.length / 6), { duration: 0.25 });
  // While the user is typing, the real (cyan) caret of the transparent input is shown;
  // the drawn caret is only for demos where the field is never focused.
  const showCaret = caret === 'always' && !focused;
  const chars = Array.from(q);
  const inputRef = useRef<HTMLInputElement>(null);
  const mirrorRef = useRef<HTMLSpanElement>(null);
  const syncScroll = () => {
    if (mirrorRef.current && inputRef.current) mirrorRef.current.scrollLeft = inputRef.current.scrollLeft;
  };
  useLayoutEffect(syncScroll, [q]);

  return (
    <div
      className={cx('ll-search', className)}
      style={{ '--ll-i': 0.1 + 0.9 * fill, ...style } as CSSProperties}
    >
      <label className="ll-glow ll-search__field" data-ll-track="">
        <GlowRing />
        <SearchIcon className="ll-search__icon" />
        <span className="ll-search__mirror" aria-hidden ref={mirrorRef}>
          {chars.map((c, i) => (
            <span key={i} className="ll-search__ch">
              {c === ' ' ? ' ' : c}
            </span>
          ))}
          {showCaret && <span className={cx('ll-search__caret', caret === 'always' && 'is-steady')} />}
          {!q && <span className="ll-search__ph">{placeholder}</span>}
        </span>
        <input
          ref={inputRef}
          className="ll-search__input"
          type="search"
          value={q}
          onScroll={syncScroll}
          onSelect={() => requestAnimationFrame(syncScroll)}
          onKeyUp={syncScroll}
          placeholder={placeholder}
          aria-label={inputProps['aria-label'] ?? placeholder}
          onChange={(e) => setQ(e.target.value)}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          {...inputProps}
        />
      </label>
      <div
        className="ll-search__chip"
        role="status"
        aria-live="polite"
        style={{ opacity: chip, transform: `translateY(${(1 - chip) * -6}px) scale(${0.92 + 0.08 * chip})` }}
      >
        {chip > 0.01 ? formatResults(Math.round(count)) : ''}
      </div>
    </div>
  );
}
