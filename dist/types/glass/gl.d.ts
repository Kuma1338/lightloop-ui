/**
 * Minimal WebGL1 helpers: one full-screen triangle and a fragment shader.
 * Every glass component owns one small canvas + context.
 */
export interface GLProgram {
    gl: WebGLRenderingContext;
    program: WebGLProgram;
    uniform: (name: string) => WebGLUniformLocation | null;
    texture: WebGLTexture | null;
    draw: () => void;
    dispose: () => void;
}
export declare function createProgram(canvas: HTMLCanvasElement, frag: string, opts?: {
    texture?: boolean;
}): GLProgram | null;
/** Resize a canvas to its CSS box × dpr; returns the scale (device px per CSS px). */
export declare function fitCanvas(canvas: HTMLCanvasElement, w: number, h: number, maxDpr?: number): number;
