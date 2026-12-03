import { useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { StageClockContext } from './stageClock';
import { now, prefersReducedMotion, subscribe, type FrameCallback } from './clock';
import { clamp, easeInOutCubic, type Ease } from './math';

const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

/** Call `cb` every animation frame while `active` is true. */
export function useFrame(cb: FrameCallback, active = true) {
  const ref = useRef(cb);
  useIsoLayoutEffect(() => {
    ref.current = cb;
  });
  useEffect(() => {
    if (!active) return;
    return subscribe((t) => ref.current(t));
  }, [active]);
}

export interface TweenOptions {
  duration?: number; // seconds
  ease?: Ease;
}

/**
 * Animate a number towards `target` whenever it changes.
 * Re-renders only while the tween is running.
 */
export function useTween(target: number, { duration = 0.35, ease = easeInOutCubic }: TweenOptions = {}) {
  const [value, setValue] = useState(target);
  const state = useRef({ from: target, to: target, start: 0, current: target });
  const easeRef = useRef(ease);
  easeRef.current = ease;
  const stageClock = useContext(StageClockContext);
  const clockRef = useRef(stageClock ?? now);
  clockRef.current = stageClock ?? now;

  useEffect(() => {
    const s = state.current;
    if (s.to === target) return;
    s.from = s.current;
    s.to = target;
    s.start = clockRef.current();
    if (duration <= 0 || prefersReducedMotion()) {
      s.current = target;
      setValue(target);
      return;
    }
    let stop: (() => void) | null = null;
    stop = subscribe(() => {
      const t = clockRef.current();
      // the stage clock can jump backwards (scrubbing, looping); restart from here
      if (t < s.start) s.start = t;
      const u = clamp((t - s.start) / duration);
      s.current = s.from + (s.to - s.from) * easeRef.current(u);
      setValue(s.current);
      if (u >= 1 && stop) {
        stop();
        stop = null;
      }
    });
    return () => {
      if (stop) stop();
    };
  }, [target, duration]);

  return value;
}

export type SetValue<T> = (next: T | ((prev: T) => T)) => void;

/**
 * Controlled / uncontrolled state helper.
 * The setter accepts an updater and always sees the latest value, so
 * several changes inside one event loop tick (fast double clicks, key
 * repeats) never read a stale value.
 */
export function useControllable<T>(
  controlled: T | undefined,
  defaultValue: T,
  onChange?: (v: T) => void,
): [T, SetValue<T>] {
  const [inner, setInner] = useState(defaultValue);
  const isControlled = controlled !== undefined;
  const value = isControlled ? (controlled as T) : inner;
  const latest = useRef(value);
  latest.current = value;
  const set = useCallback<SetValue<T>>(
    (next) => {
      const v = typeof next === 'function' ? (next as (prev: T) => T)(latest.current) : next;
      if (Object.is(v, latest.current)) return;
      latest.current = v;
      if (!isControlled) setInner(v);
      onChange?.(v);
    },
    [isControlled, onChange],
  );
  return [value, set];
}

/** Remember the previous distinct value of something. */
export function usePrevious<T>(value: T): T | undefined {
  const cur = useRef<T>(value);
  const prev = useRef<T | undefined>(undefined);
  if (cur.current !== value) {
    prev.current = cur.current;
    cur.current = value;
  }
  return prev.current;
}
