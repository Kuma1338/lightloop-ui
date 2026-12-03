import { type FrameCallback } from './clock';
import { type Ease } from './math';
/** Call `cb` every animation frame while `active` is true. */
export declare function useFrame(cb: FrameCallback, active?: boolean): void;
export interface TweenOptions {
    duration?: number;
    ease?: Ease;
}
/**
 * Animate a number towards `target` whenever it changes.
 * Re-renders only while the tween is running.
 */
export declare function useTween(target: number, { duration, ease }?: TweenOptions): number;
export type SetValue<T> = (next: T | ((prev: T) => T)) => void;
/**
 * Controlled / uncontrolled state helper.
 * The setter accepts an updater and always sees the latest value, so
 * several changes inside one event loop tick (fast double clicks, key
 * repeats) never read a stale value.
 */
export declare function useControllable<T>(controlled: T | undefined, defaultValue: T, onChange?: (v: T) => void): [T, SetValue<T>];
/** Remember the previous distinct value of something. */
export declare function usePrevious<T>(value: T): T | undefined;
