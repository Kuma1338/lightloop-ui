import type { CSSProperties, ReactNode } from 'react';
export interface GlowStepperProps {
    value?: number;
    defaultValue?: number;
    onValueChange?: (value: number) => void;
    min?: number;
    max?: number;
    step?: number;
    label?: ReactNode;
    unit?: ReactNode;
    format?: (v: number) => string;
    disabled?: boolean;
    className?: string;
    style?: CSSProperties;
}
export declare function GlowStepper({ value, defaultValue, onValueChange, min, max, step, label, unit, format, disabled, className, style, }: GlowStepperProps): import("react").JSX.Element;
