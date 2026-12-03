export interface Pt {
    x: number;
    y: number;
}
export type Side = 'top' | 'right' | 'bottom' | 'left';
export interface Port {
    side: Side;
    /** Position along the side, 0..1 (left→right for top/bottom, top→bottom for left/right). */
    at?: number;
}
export type Direction = 'cw' | 'ccw';
export interface Box {
    x: number;
    y: number;
    w: number;
    h: number;
    /** Corner radius (clamped to half the short side). Use w/2 on a square for a circle. */
    r: number;
}
export interface StopSpec {
    box: Box;
    enter: Port;
    exit: Port;
    dir?: Direction;
    /** Push the path outside (+) or inside (−) the outline, in px. */
    offset?: number;
}
/** A sampled path with cumulative arc lengths for constant-speed lookup. */
export declare class Polyline {
    readonly pts: Pt[];
    readonly cum: number[];
    readonly length: number;
    constructor(pts: Pt[]);
    /** Point at arc length `d` (clamped). */
    pointAt(d: number): Pt;
}
export declare function inflate(box: Box, by: number): Box;
/**
 * Sample a rounded rectangle clockwise, starting where the top edge's straight
 * part begins (top-left corner end). `step` is the approximate spacing in px.
 */
export declare function roundedRectPoints(box: Box, step?: number): Pt[];
export declare function portPoint(box: Box, port: Port): Pt;
export declare function nearestIndex(pts: Pt[], p: Pt): number;
/** Walk the closed outline from index `from` to index `to` in the given direction. */
export declare function walkOutline(pts: Pt[], from: number, to: number, dir: Direction): Pt[];
/** Cubic Bézier connector that leaves along the exit normal and lands along the entry normal. */
export declare function connector(p0: Pt, n0: Pt, p3: Pt, n3: Pt, samples?: number): Pt[];
export interface Leg {
    path: Polyline;
    /** Arc length at which the light leaves this stop's outline and enters the connector. */
    outlineLength: number;
}
export interface Route {
    legs: Leg[];
}
export declare function buildRoute(stops: StopSpec[]): Route;
export interface LightState {
    leg: number;
    /** Seconds since the light entered the current leg. */
    inLeg: number;
    point: Pt;
}
/**
 * Where a light is at `phase` seconds into its lap. Each leg takes
 * `legDuration` seconds and is traversed at constant speed.
 */
export declare function lightAt(route: Route, legDuration: number, phase: number): LightState | null;
/**
 * How strongly the light is "touching" stop `index` at `phase` (0..1):
 * ramps up as the light arrives, stays lit while it runs the outline and
 * fades out after it leaves.
 */
export declare function stopIntensity(route: Route, legDuration: number, phase: number, index: number, { rise, fade }?: {
    rise?: number;
    fade?: number;
}): number;
