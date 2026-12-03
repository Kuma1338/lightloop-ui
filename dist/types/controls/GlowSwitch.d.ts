import type { ButtonHTMLAttributes, ReactNode } from 'react';
export interface GlowSwitchProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onChange' | 'value'> {
    checked?: boolean;
    defaultChecked?: boolean;
    onCheckedChange?: (checked: boolean) => void;
    /** Text above the switch, e.g. "Airplane mode". */
    label?: ReactNode;
    onLabel?: ReactNode;
    offLabel?: ReactNode;
}
export declare function GlowSwitch({ checked, defaultChecked, onCheckedChange, label, onLabel, offLabel, className, style, disabled, ...rest }: GlowSwitchProps): import("react").JSX.Element;
