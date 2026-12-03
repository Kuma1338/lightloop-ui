import { type CSSProperties } from 'react';
export interface LensTextProps {
    text?: string;
    caption?: string;
    /** Lens radius in px. Default 59. */
    radius?: number;
    /** Follow the figure-eight path until the user drags the lens. Default true. */
    autoplay?: boolean;
    width?: number;
    height?: number;
    className?: string;
    style?: CSSProperties;
}
/** Figure-eight path of the reference clip (5 s loop), relative to the centre. */
export declare const lensPath: (t: number) => {
    x: number;
    y: number;
};
/** A glass ball lens drifting over big type: magnifies, flips and splits colour. */
export declare function LensText({ text, caption, radius, autoplay, width, height, className, style }: LensTextProps): import("react").JSX.Element;
