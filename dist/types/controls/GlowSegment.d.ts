import type { CSSProperties, ReactNode } from 'react';
export type SegmentOption = string | {
    value: string;
    label: ReactNode;
};
export interface GlowSegmentProps {
    options?: SegmentOption[];
    value?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
    label?: ReactNode;
    disabled?: boolean;
    className?: string;
    style?: CSSProperties;
}
export declare function GlowSegment({ options, value, defaultValue, onValueChange, label, disabled, className, style, }: GlowSegmentProps): import("react").JSX.Element;
