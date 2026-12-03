/** A rounded-rect glass body (CSS px, relative to the canvas). */
export interface Lens {
    x: number;
    y: number;
    w: number;
    h: number;
    r: number;
}
export interface GlassParams {
    /** edge refraction in px (how far the rim bends the image) */
    refract?: number;
    /** sampling scale around the centre: <1 magnifies, negative flips (ball lens) */
    mag?: number;
    /** chromatic dispersion: 0 none … 1 strong */
    disp?: number;
    /** how much of the glass is milky (0..1) */
    frost?: number;
    /** tint colour (rgb 0..1) and amount */
    tint?: [number, number, number, number];
    /** rim highlight 0..1 */
    rim?: number;
    /** drop shadow alpha */
    shadow?: number;
    /** motion smear in px (x, y), e.g. velocity of a sliding lens */
    smear?: [number, number];
    /** swirl the inside a little (radians) — gives the liquid wobble */
    swirl?: number;
    /** fraction of the half-size used as the bevel (0..1) */
    bevel?: number;
    /** colour behind transparent parts of the source (rgb 0..1) */
    back?: [number, number, number];
}
/** Renders a source canvas with a glass lens on top into a WebGL canvas. */
export declare class GlassRenderer {
    private canvas;
    private prog;
    readonly ok: boolean;
    constructor(canvas: HTMLCanvasElement);
    render(source: HTMLCanvasElement, lens: Lens, dpr: number, p?: GlassParams): void;
    dispose(): void;
}
