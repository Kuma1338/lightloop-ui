import { type CSSProperties } from 'react';
/** Timeline of one press (seconds after the click). */
export declare const DEPLOY_TIMELINE: {
    readonly expand: readonly [0, 0.12];
    readonly sync: readonly [0.1, 1.7];
    readonly shrink: readonly [1.95, 2.12];
    readonly done: 2.12;
    readonly ring: readonly [2.3, 3];
    readonly check: readonly [2.3, 2.6];
    readonly end: 3.85;
};
export interface GlassButtonProps {
    label?: string;
    busyLabel?: string;
    doneLabel?: string;
    /** Controlled progress 0..100 while busy; omit to simulate the reference curve. */
    progress?: number;
    onAction?: () => void;
    onComplete?: () => void;
    /** Replay the reference 5 s loop (press at 1.12 s). */
    autoplay?: boolean;
    className?: string;
    style?: CSSProperties;
}
/** "Deploy" → glass fills while syncing → "✓ Complete". */
export declare function GlassButton({ label, busyLabel, doneLabel, progress, onAction, onComplete, autoplay, className, style }: GlassButtonProps): import("react").JSX.Element;
