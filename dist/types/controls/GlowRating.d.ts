import { type CSSProperties, type ReactNode } from 'react';
export declare const RATING_COLORS: string[];
export interface GlowRatingProps {
    value?: number;
    defaultValue?: number;
    onValueChange?: (value: number) => void;
    max?: number;
    colors?: string[];
    /** Shown under the stars once the rating is full. */
    thanksLabel?: ReactNode;
    label?: string;
    disabled?: boolean;
    className?: string;
    style?: CSSProperties;
}
export declare function GlowRating({ value, defaultValue, onValueChange, max, colors, thanksLabel, label, disabled, className, style, }: GlowRatingProps): import("react").JSX.Element;
