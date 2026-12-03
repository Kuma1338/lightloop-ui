import { AtomOrbit, CommandBar, FocalDial, GlassButton, GlassDock, LensText, LightStage, OrbNav } from '../lib';
import { ClockBridge } from './Showcase';

export const GLASS_W = 1280;
export const GLASS_H = 1080;
export const TILE = { w: 640, h: 360 };
export const GLASS_TILES = [
  { key: 'dock', x: 0, y: 0, light: true },
  { key: 'command', x: 640, y: 0, light: false },
  { key: 'dial', x: 0, y: 360, light: false },
  { key: 'lens', x: 640, y: 360, light: true },
  { key: 'button', x: 0, y: 720, light: true },
  { key: 'atom', x: 640, y: 720, light: false },
] as const;

/** 1280 × 1080 board: the six liquid-glass tiles of the reference clip (5 s loop). */
export function GlassBoard({ timeOffset = 0, clock, paused, film = true }: { timeOffset?: number; clock?: () => number; paused?: boolean; film?: boolean }) {
  return (
    <LightStage route={[]} comets={0} timeOffset={timeOffset} clock={clock} paused={paused} className="gb" style={{ width: GLASS_W, height: GLASS_H }}>
      <ClockBridge />
      <section className="gb-tile is-light gb-dock" data-tile="dock">
        <GlassDock autoplay={film} style={{ position: 'absolute', left: 100, top: 92 }} />
      </section>
      <section className="gb-tile is-dark is-dots gb-cmd" data-tile="command">
        <CommandBar style={{ position: 'absolute', left: 102, top: 128 }} />
      </section>
      <section className="gb-tile is-dark" data-tile="dial">
        <FocalDial autoplay={film} defaultValue={35} min={17} max={85} style={{ position: 'absolute', left: 100, top: 86, width: 440 }} />
      </section>
      <section className="gb-tile is-light" data-tile="lens">
        <LensText autoplay={film} />
      </section>
      <section className="gb-tile is-paper is-dots" data-tile="button">
        <GlassButton autoplay={film} style={{ position: 'absolute', left: 150, top: 120 }} />
      </section>
      <section className="gb-tile is-dark" data-tile="atom">
        <AtomOrbit size={360} />
      </section>
    </LightStage>
  );
}

export const ORB_W = 836;
export const ORB_H = 718;

/** 836 × 718 board: the plasma-orb navigation of the second reference clip. */
export function OrbBoard({ timeOffset = 0, clock, paused }: { timeOffset?: number; clock?: () => number; paused?: boolean }) {
  return (
    <LightStage route={[]} comets={0} timeOffset={timeOffset} clock={clock} paused={paused} className="ob" style={{ width: ORB_W, height: ORB_H }}>
      <ClockBridge />
      <div className="ob-grid" aria-hidden />
      <OrbNav scale={2} style={{ position: 'absolute', left: 100, top: 268 }} />
    </LightStage>
  );
}
