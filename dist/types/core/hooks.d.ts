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
/** Controlled / uncontrolled state helper. */
export declare function useControllable<T>(controlled: T | undefined, defaultValue: T, onChange?: (v: T) => void): [T, (v: T) => void];
/** Remember the previous distinct value of something. */
export declare function usePrevious<T>(value: T): T | undefined;
