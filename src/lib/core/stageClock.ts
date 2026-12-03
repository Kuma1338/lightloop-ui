import { createContext } from 'react';

/**
 * The clock of the nearest LightStage (seconds). Tweens inside a stage follow
 * it, so pausing or scrubbing the stage freezes every transition mid-way —
 * exactly like scrubbing a video.
 */
export const StageClockContext = createContext<(() => number) | null>(null);
