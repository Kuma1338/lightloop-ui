import { type CSSProperties, type ReactNode } from 'react';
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
export declare const formatClock: (s: number) => string;
export declare function FocusTimer({ duration, remaining: remainingProp, status: statusProp, autoStart, onStatusChange, onComplete, label, doneLabel, format, className, style, }: FocusTimerProps): import("react").JSX.Element;
