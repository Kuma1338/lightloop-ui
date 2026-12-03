import { type CSSProperties } from 'react';
/** Focal length of the reference clip every 0.1 s (5 s loop). */
export declare const FOCAL_CURVE: number[];
export declare const focalAt: (t: number) => number;
export interface FocalDialProps {
    value?: number;
    defaultValue?: number;
    onValueChange?: (mm: number) => void;
    min?: number;
    max?: number;
    unit?: string;
    label?: string;
    /** Replay the reference sweep until the user drags. */
    autoplay?: boolean;
    className?: string;
    style?: CSSProperties;
}
/** A scrubbable ruler: drag sideways (or use arrow keys) to change the focal length. */
export declare function FocalDial({ value, defaultValue, onValueChange, min, max, unit, label, autoplay, className, style }: FocalDialProps): import("react").JSX.Element;
