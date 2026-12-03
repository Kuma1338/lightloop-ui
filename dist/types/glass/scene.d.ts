import { type CSSProperties } from 'react';
import { type GlassParams, type Lens } from './refract';
export interface SceneFrame {
    lens: Lens | null;
    params?: GlassParams;
}
/**
 * A canvas that shows `draw(ctx)` with a liquid-glass lens composited on top.
 * `draw` paints the plain content into an offscreen 2D canvas (CSS px) and
 * returns where the lens is this frame. Falls back to 2D when WebGL is missing.
 */
export declare function useGlassScene(width: number, height: number, draw: (ctx: CanvasRenderingContext2D, t: number) => SceneFrame): {
    canvasRef: import("react").RefObject<HTMLCanvasElement | null>;
    style: CSSProperties;
};
export declare const ICONS: {
    readonly compass: {
        readonly stroke: readonly ['M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z'];
        readonly fill: readonly ['M15.6 8.4L13.1 13.1L8.4 15.6L10.9 10.9Z'];
    };
    readonly layers: {
        readonly stroke: readonly ['M12 3.5L20.5 8L12 12.5L3.5 8Z', 'M3.5 12L12 16.5L20.5 12', 'M3.5 16L12 20.5L20.5 16'];
        readonly fill: string[];
    };
    readonly sliders: {
        readonly stroke: readonly ['M3.5 7H20.5', 'M3.5 12H20.5', 'M3.5 17H20.5', 'M16.2 7a2 2 0 1 0-4 0a2 2 0 1 0 4 0z', 'M10.2 12a2 2 0 1 0-4 0a2 2 0 1 0 4 0z', 'M17.2 17a2 2 0 1 0-4 0a2 2 0 1 0 4 0z'];
        readonly fill: string[];
        readonly knobs: readonly [readonly [14.2, 7], readonly [8.2, 12], readonly [15.2, 17]];
    };
    readonly sparkle: {
        readonly stroke: string[];
        readonly fill: readonly ['M11 3.5C11.6 9 14.2 11.7 19.5 12.3C14.2 12.9 11.6 15.6 11 21C10.4 15.6 7.8 12.9 2.5 12.3C7.8 11.7 10.4 9 11 3.5Z', 'M19 3.2a1.4 1.4 0 1 0 0.01 0z'];
    };
    readonly search: {
        readonly stroke: readonly ['M10.5 4a6.5 6.5 0 1 0 0 13a6.5 6.5 0 1 0 0-13z', 'M15.4 15.4L20 20'];
        readonly fill: string[];
    };
    readonly home: {
        readonly stroke: readonly ['M4 10.5L12 4L20 10.5V19a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z', 'M9.5 16.5H14.5'];
        readonly fill: string[];
    };
    readonly measure: {
        readonly stroke: readonly ['M5 4.5h14a1.5 1.5 0 0 1 1.5 1.5v12a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 18V6A1.5 1.5 0 0 1 5 4.5z', 'M8 9.5H16', 'M8 13H13'];
        readonly fill: string[];
    };
};
export type IconName = keyof typeof ICONS;
export declare function drawIcon(ctx: CanvasRenderingContext2D, name: IconName, x: number, y: number, size: number, color: string, lw?: number, bg?: string): void;
/** Same icon as inline SVG for DOM use. */
export declare function Icon({ name, size, stroke, className }: {
    name: IconName;
    size?: number;
    stroke?: number;
    className?: string;
}): import("react").JSX.Element;
export declare const FONT_SANS = "Inter, -apple-system, BlinkMacSystemFont, \"Segoe UI\", system-ui, sans-serif";
export declare const FONT_MONO = "\"JetBrains Mono\", ui-monospace, \"SF Mono\", Menlo, monospace";
