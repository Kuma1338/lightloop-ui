export declare const clamp: (v: number, lo?: number, hi?: number) => number;
export declare const lerp: (a: number, b: number, u: number) => number;
export declare const mod: (a: number, n: number) => number;
export type Ease = (u: number) => number;
export declare const linear: Ease;
export declare const easeInOutCubic: Ease;
export declare const easeOutCubic: Ease;
export declare const easeInOutSine: Ease;
/** Overshooting ease used for "pop" moments (knob landing, badge appearing). */
export declare const easeOutBack: Ease;
export declare const smoothstep: Ease;
