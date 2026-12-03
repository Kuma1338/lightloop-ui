import { type CSSProperties, type HTMLAttributes, type ReactNode } from 'react';
import { type Direction, type Port } from './core/route';
export interface AnchorOptions {
    /** Where the light joins this control's outline. */
    enter: Port;
    /** Where the light leaves this control's outline. */
    exit: Port;
    /** Travel direction along the outline. Default `cw`. */
    dir?: Direction;
    /** Distance from the outline in px (positive = outside). Defaults to the stage's `offset`. */
    offset?: number;
}
/** Returns a getter for the surrounding stage's clock (or the global clock outside a stage). */
export declare function useStageClock(): () => number;
/** Run `cb(stageTime)` on every animation frame. */
export declare function useStageFrame(cb: (t: number) => void, active?: boolean): void;
export interface LightStageProps extends HTMLAttributes<HTMLDivElement> {
    /** Anchor ids in the order the light visits them. */
    route: string[];
    /** Seconds the light spends on each control + the hop to the next one. Default 1.5. */
    legDuration?: number;
    /** How many lights share the loop (evenly spaced). Default 2. */
    comets?: number;
    /** Trail length in seconds. Default 0.6. */
    trail?: number;
    /** Trail colours from head to tail. */
    trailColors?: string[];
    /** Freeze the light (and stage clock). */
    paused?: boolean;
    /** Added to the stage clock — handy for deterministic screenshots. */
    timeOffset?: number;
    /**
     * Drive the stage from an external clock (seconds), e.g. a video's
     * `currentTime`. Overrides the internal clock, `paused` and `timeOffset`.
     */
    clock?: () => number;
    /** Degrees per second the rainbow borders rotate. Default 22. */
    spinSpeed?: number;
    /** Default distance (px) between the light and a control's outline. Default 6. */
    offset?: number;
    children?: ReactNode;
}
/**
 * A positioned container that draws travelling lights over its children.
 * Wrap the controls you want on the route in `<LightAnchor id=…>`.
 */
export declare function LightStage({ route, legDuration, comets, trail, trailColors, paused, timeOffset, clock, spinSpeed, offset, className, style, children, ...rest }: LightStageProps): import("react").JSX.Element;
export interface LightAnchorProps extends AnchorOptions {
    id: string;
    children?: ReactNode;
    className?: string;
    style?: CSSProperties;
}
/**
 * Marks a control as a stop on the light route. The light follows the
 * outline of the first descendant with `data-ll-track` (every Lightloop
 * control sets it on its glowing shape), or the anchor itself.
 */
export declare function LightAnchor({ id, enter, exit, dir, offset, children, className, style }: LightAnchorProps): import("react").JSX.Element;
