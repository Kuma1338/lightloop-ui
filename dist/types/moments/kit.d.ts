/**
 * Moments: small, monochrome micro-interactions.
 *
 * Every moment is a pure drawing of a few numbers:
 *   t  – clock time (seconds)
 *   on – current state (toggles)
 *   e  – seconds since the last event (toggle / start of a cycle)
 *   v  – current value (value moments: slider, stepper, page dots …)
 * Autoplay derives those numbers from the clock on a fixed schedule, so
 * a whole grid replays deterministically; touching a moment switches it
 * to manual, where clicks / drags create the events instead.
 */
import { type CSSProperties, type ReactNode } from 'react';
export type MomentMode = 'toggle' | 'cycle' | 'loop' | 'value';
export interface DrawState {
    t: number;
    on: boolean;
    e: number;
    k: number;
    /** value moments: current value (number) */
    v: number;
    /** value moments: previous distinct value and seconds since it changed */
    pv: number;
    ve: number;
    /** value moments: |dv/dt| smoothed */
    speed: number;
    manual: boolean;
    /** unique id prefix for clip paths / gradients */
    id: string;
    /** optional per-frame data supplied through `MomentProps.data` */
    data?: unknown;
    /** value moments: set a new value (or update it from the latest one) */
    set: (v: number | ((prev: number) => number)) => void;
}
export interface MomentDef {
    id: string;
    n: string;
    name: string;
    zh: string;
    desc: string;
    mode: MomentMode;
    /** toggle: time for two toggles; cycle: cycle length; loop: loop length (informative) */
    period: number;
    /** autoplay: time of the first event (toggle/cycle) */
    phase?: number;
    /** toggle: state right after the event at `phase` */
    onAfter?: boolean;
    /** toggle: fraction of the period spent in the state entered at `phase` (default 0.5) */
    split?: number;
    /** cycle: when the cycle is finished in manual mode, `e` stops here */
    rest?: number;
    /** value moments: autoplay value at time t */
    auto?: (t: number) => number;
    min?: number;
    max?: number;
    /** value moments: seconds a manual change glides to its new value (0 = jump) */
    tween?: number;
    /** label used for the accessible button */
    aria?: (s: DrawState) => string;
    draw: (s: DrawState) => ReactNode;
    /** viewBox half extents (default 70 × 55) */
    box?: [number, number];
    /** uniform scale applied to the drawing */
    scale?: number;
}
export declare const W = "#ffffff";
export declare const G1 = "#a1a1a6";
export declare const G2 = "#5c5c61";
export declare const G3 = "#3a3a3e";
export declare const prog: (e: number, a: number, b: number) => number;
export declare const lerp: (a: number, b: number, u: number) => number;
export declare const eio: (u: number) => number;
export declare const eo: (u: number) => number;
export declare const ei: (u: number) => number;
export declare const ss: (u: number) => number;
export declare const eb: (u: number) => number;
export declare const rad: (deg: number) => number;
export declare const polar: (r: number, deg: number) => {
    x: number;
    y: number;
};
export declare function mixHex(a: string, b: string, u: number): string;
/** Arc path on a circle (degrees, clockwise in screen space). */
export declare function arcPath(r: number, a0: number, a1: number, cx0?: number, cy0?: number): string;
/** Text width in px (falls back to an estimate where canvas is unavailable, e.g. tests). */
export declare function textWidth(text: string, size: number, weight?: number): number;
/** Vertically rolling label pair inside a clip window. dir: +1 new comes from below. */
export declare function Roll({ from, to, u, dir, dist, clipId, }: {
    from: ReactNode;
    to: ReactNode;
    u: number;
    dir: 1 | -1;
    dist?: number;
    clipId: string;
}): import("react").JSX.Element;
export declare const Check: ({ x, y, s, w, color, draw }: {
    x?: number;
    y?: number;
    s?: number;
    w?: number;
    color?: string;
    draw?: number;
}) => import("react").JSX.Element;
export declare const Label: ({ x, y, text, size, weight, color, anchor }: {
    x: number;
    y?: number;
    text: string;
    size?: number;
    weight?: number;
    color?: string;
    anchor?: 'start' | 'middle' | 'end';
}) => import("react").JSX.Element;
export interface MomentProps {
    def: MomentDef;
    /** Replay the reference schedule from the clock. Default true; any interaction switches to manual. */
    autoplay?: boolean;
    /** Controlled state for toggle moments. */
    on?: boolean;
    defaultOn?: boolean;
    onToggle?: (on: boolean) => void;
    /** Value moments (slider 0..1, stepper integer, page dots 0..n-1 …). */
    value?: number;
    defaultValue?: number;
    onValueChange?: (v: number) => void;
    /** Override the autoplay value curve (value moments). */
    autoValue?: (t: number) => number;
    /** Extra per-frame data for the drawing (e.g. measured brightness levels for Dot Grid). */
    data?: (t: number) => unknown;
    /** Rendered width in px; the drawing keeps its 140 × 110 aspect. Default 140. */
    size?: number;
    className?: string;
    style?: CSSProperties;
}
export declare function Moment({ def, autoplay, on: onProp, defaultOn, onToggle, value: valueProp, defaultValue, onValueChange, autoValue, data, size, className, style, }: MomentProps): import("react").JSX.Element;
export interface MomentCardProps extends MomentProps {
    /** Show the number / name chrome. Default true. */
    chrome?: boolean;
}
/** A moment in its rounded tile with number and name, as in the showcase grid. */
export declare function MomentCard({ chrome, className, style, ...props }: MomentCardProps): import("react").JSX.Element;
