/**
 * The clock of the nearest LightStage (seconds). Tweens inside a stage follow
 * it, so pausing or scrubbing the stage freezes every transition mid-way —
 * exactly like scrubbing a video.
 */
export declare const StageClockContext: import("react").Context<(() => number) | null>;
