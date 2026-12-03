import { useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { useFrame, useTween } from '../core/hooks';
import { now } from '../core/clock';
import { clamp, easeOutBack, linear } from '../core/math';
import { CheckIcon } from '../core/icons';
import { RollingText } from '../core/RollingText';
import { cx } from '../core/cx';
import { GlowRing } from '../core/GlowRing';

export type TimerStatus = 'idle' | 'running' | 'done';

export interface FocusTimerProps {
  /** Session length in seconds. Default 25 minutes. */
  duration?: number;
  /** Controlled remaining seconds. */
  remaining?: number;
  /** Controlled status. */
  status?: TimerStatus;
  /** Start counting on mount (uncontrolled). */
  autoStart?: boolean;
  onStatusChange?: (status: TimerStatus) => void;
  onComplete?: () => void;
  label?: ReactNode;
  doneLabel?: ReactNode;
  format?: (seconds: number) => string;
  className?: string;
  style?: CSSProperties;
}

export const formatClock = (s: number) => {
  const t = Math.max(0, Math.ceil(s - 1e-6));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
};

export function FocusTimer({
  duration = 25 * 60,
  remaining: remainingProp,
  status: statusProp,
  autoStart = false,
  onStatusChange,
  onComplete,
  label = 'FOCUS',
  doneLabel = 'DONE',
  format = formatClock,
  className,
  style,
}: FocusTimerProps) {
  const [innerStatus, setInnerStatus] = useState<TimerStatus>(autoStart ? 'running' : 'idle');
  const [innerRemaining, setInnerRemaining] = useState(duration);
  const status = statusProp ?? innerStatus;
  const remaining = remainingProp ?? innerRemaining;
  const last = useRef(now());

  const setStatus = (s: TimerStatus) => {
    if (statusProp === undefined) setInnerStatus(s);
    onStatusChange?.(s);
  };

  useFrame(() => {
    const t = now();
    const dt = t - last.current;
    last.current = t;
    if (remainingProp !== undefined || status !== 'running') return;
    const next = Math.max(0, innerRemaining - dt);
    setInnerRemaining(next);
    if (next <= 0) {
      setStatus('done');
      onComplete?.();
    }
  }, status === 'running' && remainingProp === undefined);

  const done = status === 'done';
  const d = useTween(done ? 1 : 0, { duration: done ? 0.42 : 0.7, ease: linear });
  const pop = useTween(done ? 1 : 0, { duration: 0.42, ease: easeOutBack });
  const frac = done ? 1 : clamp(remaining / (duration || 1));
  const shownFrac = useTween(frac, { duration: done ? 0.4 : 0.12 });

  return (
    <button
      type="button"
      className={cx('ll-glow ll-timer', done && 'is-done', status === 'running' && 'is-running', className)}
      data-ll-track=""
      aria-label={done ? 'Session complete. Restart timer' : status === 'running' ? 'Pause timer' : 'Start timer'}
      style={{ '--ll-i': 0.04 + 0.12 * shownFrac + 0.3 * d, '--ll-frac': shownFrac, ...style } as CSSProperties}
      onClick={() => {
        last.current = now();
        if (done) {
          if (remainingProp === undefined) setInnerRemaining(duration);
          setStatus('idle');
        } else setStatus(status === 'running' ? 'idle' : 'running');
      }}
    >
      <GlowRing />
      <span className="ll-timer__arc" aria-hidden>
        <GlowRing />
      </span>
      <span className="ll-timer__digits" style={{ opacity: 1 - d }} aria-live="off">
        <RollingText text={format(remaining)} />
      </span>
      <span
        className="ll-timer__check"
        aria-hidden
        style={{ opacity: d, transform: `translate(-50%, -50%) scale(${done ? Math.max(0, 0.4 + 0.6 * pop) : 1})` }}
      >
        <CheckIcon width={22} height={22} />
      </span>
      <span className="ll-timer__sub">
        <span style={{ opacity: 1 - d }}>{label}</span>
        <span style={{ opacity: d }}>{doneLabel}</span>
      </span>
    </button>
  );
}
