import { type CSSProperties, type ReactNode } from 'react';
import { type IconName } from './scene';
export interface PlasmaOrbProps {
    size?: number;
    /** RGB 0..1 of the glow. Default electric blue. */
    hue?: [number, number, number];
    /** 0..1 — brighter filaments (e.g. while hovered or busy). */
    energy?: number;
    className?: string;
    style?: CSSProperties;
}
/** A glass sphere with swirling plasma inside (WebGL; CSS fallback). */
export declare function PlasmaOrb({ size, hue, energy, className, style }: PlasmaOrbProps): import("react").JSX.Element;
export interface OrbNavItem {
    id: string;
    label: string;
    icon?: IconName;
}
export interface OrbNavProps {
    items?: OrbNavItem[];
    value?: string;
    defaultValue?: string;
    onValueChange?: (id: string) => void;
    onOrb?: () => void;
    orbLabel?: string;
    /** Overall scale: 1 = 91 px tall. */
    scale?: number;
    trailing?: ReactNode;
    className?: string;
    style?: CSSProperties;
}
export declare const DEFAULT_ORB_NAV: OrbNavItem[];
/** Dark navigation bar led by a glowing plasma orb. */
export declare function OrbNav({ items, value, defaultValue, onValueChange, onOrb, orbLabel, scale, trailing, className, style }: OrbNavProps): import("react").JSX.Element;
