export interface RollingTextProps {
    text: string;
    /** +1: new text rolls in from below; −1: from above. Defaults to comparing numbers. */
    direction?: 1 | -1;
    duration?: number;
    className?: string;
}
/** Odometer-style text swap: the old value slides out while the new one slides in. */
export declare function RollingText({ text, direction, duration, className }: RollingTextProps): import("react").JSX.Element;
