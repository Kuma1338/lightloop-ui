import { type CSSProperties } from 'react';
import { type IconName } from './scene';
export interface DockItem {
    id: string;
    label: string;
    icon: IconName;
}
export declare const DEFAULT_DOCK: DockItem[];
export interface GlassDockProps {
    items?: DockItem[];
    value?: number;
    defaultValue?: number;
    onValueChange?: (index: number) => void;
    /** Replay the reference choreography until the user taps. */
    autoplay?: boolean;
    caption?: string;
    className?: string;
    style?: CSSProperties;
}
/** Liquid-glass tab bar: a glass drop slides between icons and refracts them. */
export declare function GlassDock({ items, value, defaultValue, onValueChange, autoplay, caption, className, style }: GlassDockProps): import("react").JSX.Element;
