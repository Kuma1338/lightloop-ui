import { type HTMLAttributes, type ReactNode } from 'react';
export type BeamType = 'md' | 'sm' | 'line' | 'pulse-inner' | 'pulse-outside';
export type BeamPalette = 'colorful' | 'mono' | 'ocean' | 'sunset' | 'forest' | 'candy' | 'ice' | 'gold';
/** Colour stops for each palette (dark theme). */
export declare const BEAM_PALETTES: Record<BeamPalette, string[]>;
export interface GlowBeamProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
    children: ReactNode;
    /** Beam style. Rotate family: md (default), sm, line. Pulse family: pulse-inner, pulse-outside. */
    size?: BeamType;
    colorVariant?: BeamPalette;
    /** Custom colour stops; overrides `colorVariant`. */
    colors?: string[];
    theme?: 'dark' | 'light';
    /** Seconds per lap (rotate) or per breath (pulse). */
    duration?: number;
    /** Fades the effect in / out. Default true. */
    active?: boolean;
    /** Overall opacity of the effect 0..1 (content is untouched). Default 1. */
    strength?: number;
    /** Brightness multiplier. Default 1.3. */
    brightness?: number;
    /** Glow blur multiplier. Default 1. */
    glowSize?: number;
    /** Degrees the hue drifts back and forth. Default 30 (0 for mono). */
    hueRange?: number;
    /** Corner radius; detected from the first child when omitted. */
    borderRadius?: number;
    onActivate?: () => void;
    onDeactivate?: () => void;
}
/**
 * Wraps any element and runs a coloured beam along its border.
 * All motion follows the stage clock, so it pauses and scrubs with the stage.
 */
export declare function GlowBeam({ children, size, colorVariant, colors, theme, duration, active, strength, brightness, glowSize, hueRange, borderRadius, onActivate, onDeactivate, className, style, ...rest }: GlowBeamProps): import("react").JSX.Element;
