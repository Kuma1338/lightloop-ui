import { type CSSProperties, type ReactNode } from 'react';
export interface GlowSliderProps {
    value?: number;
    defaultValue?: number;
    onValueChange?: (value: number) => void;
    min?: number;
    max?: number;
    step?: number;
    label?: ReactNode;
    /** Show the big number in the corner. Default true. */
    showValue?: boolean;
    formatValue?: (v: number) => ReactNode;
    disabled?: boolean;
    className?: string;
    style?: CSSProperties;
    'aria-label'?: string;
}
export declare function GlowSlider({ value, defaultValue, onValueChange, min, max, step, label, showValue, formatValue, disabled, className, style, 'aria-label': ariaLabel, }: GlowSliderProps): import("react").JSX.Element;
