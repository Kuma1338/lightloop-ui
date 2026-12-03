import { type CSSProperties } from 'react';
export interface Command {
    title: string;
    status: string;
}
export declare const DEFAULT_COMMANDS: Command[];
export interface CommandBarProps {
    commands?: Command[];
    /** Seconds each suggestion stays (reference: 5/3). */
    interval?: number;
    /** Seconds for one lap of the light around the border (reference: 2.5). */
    lap?: number;
    shortcut?: string;
    onRun?: (command: string) => void;
    className?: string;
    style?: CSSProperties;
}
/** Dark command field: suggestions roll by, a light runs around the border. */
export declare function CommandBar({ commands, interval, lap, shortcut, onRun, className, style }: CommandBarProps): import("react").JSX.Element;
