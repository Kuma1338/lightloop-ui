import type React from 'react';
import { GlowBeam, LightStage, type GlowBeamProps } from '../lib';
import { ClockBridge } from './Showcase';
import { SCENE_H, SCENE_W, Scene } from './BeamScene';

const Beam = (p: { size: string; colorVariant?: string; children: React.ReactNode }) => <GlowBeam {...(p as GlowBeamProps)} />;

/** 1280 × 1080 board mirroring the reference scene, driven by the stage clock. */
export function BeamBoard({ timeOffset = 0, clock, paused }: { timeOffset?: number; clock?: () => number; paused?: boolean }) {
  return (
    <LightStage route={[]} comets={0} timeOffset={timeOffset} clock={clock} paused={paused} className="bb" style={{ width: SCENE_W, height: SCENE_H }}>
      <ClockBridge />
      <Scene Beam={Beam} />
    </LightStage>
  );
}
