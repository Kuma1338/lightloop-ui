import { type CSSProperties, type InputHTMLAttributes } from 'react';
export interface GlowSearchProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'defaultValue' | 'onChange' | 'results'> {
    value?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
    placeholder?: string;
    /** Number of results to show in the chip under the field; `null`/`undefined` hides it. */
    results?: number | null;
    formatResults?: (n: number) => string;
    /** `always` keeps the caret visible even when the field isn't focused (demos). */
    caret?: 'focus' | 'always';
    className?: string;
    style?: CSSProperties;
}
export declare function GlowSearch({ value, defaultValue, onValueChange, placeholder, results, formatResults, caret, className, style, onFocus, onBlur, ...inputProps }: GlowSearchProps): import("react").JSX.Element;
