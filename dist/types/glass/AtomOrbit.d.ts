import { type CSSProperties } from 'react';
export interface AtomOrbitProps {
    size?: number;
    /** Seconds per turn of the whole system. Default 5. */
    period?: number;
    /** Electrons per second (laps). Default 0.8. */
    speed?: number;
    paused?: boolean;
    className?: string;
    style?: CSSProperties;
}
/** A glowing nucleus with three electrons on precessing orbits. */
export declare function AtomOrbit({ size, period, speed, paused, className, style }: AtomOrbitProps): import("react").JSX.Element;
