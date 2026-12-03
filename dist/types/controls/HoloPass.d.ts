import { type CSSProperties, type ReactNode } from 'react';
export interface HoloPassProps {
    brand?: ReactNode;
    serial?: ReactNode;
    title?: ReactNode;
    meta?: ReactNode;
    collected?: boolean;
    defaultCollected?: boolean;
    onCollectedChange?: (collected: boolean) => void;
    collectedLabel?: ReactNode;
    /** Gentle idle floating/tilting. Default true. */
    float?: boolean;
    /** Tilt towards the pointer on hover. Default true. */
    tilt?: boolean;
    /** Seed for the barcode pattern. */
    code?: string;
    className?: string;
    style?: CSSProperties;
}
export declare function HoloPass({ brand, serial, title, meta, collected, defaultCollected, onCollectedChange, collectedLabel, float, tilt, code, className, style, }: HoloPassProps): import("react").JSX.Element;
