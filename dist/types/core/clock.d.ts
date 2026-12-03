/**
 * One shared requestAnimationFrame loop for every Lightloop component.
 * All motion in the library is driven from here, so a whole page of
 * controls costs a single rAF callback per frame — and a faked clock
 * (e.g. Playwright's `page.clock`) makes every frame reproducible.
 */
export type FrameCallback = (timeSeconds: number) => void;
export declare const now: () => number;
/** Run `fn` on every animation frame until the returned function is called. */
export declare function subscribe(fn: FrameCallback): () => void;
export declare function prefersReducedMotion(): boolean;
