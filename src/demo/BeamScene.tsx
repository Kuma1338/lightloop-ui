import type { CSSProperties, ReactNode } from 'react';
// Shared scene: identical layout for the reference (official BorderBeam) and the replica.
export const SCENE_W = 1280;
export const SCENE_H = 1080;

const cell = (x: number, y: number, w: number, h: number): CSSProperties => ({ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 22, background: '#1a1a1a', display: 'grid', placeItems: 'center', overflow: 'visible' });
const card: CSSProperties = { background: '#1f1f1f', borderRadius: 16, boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.07)', color: '#e8e8e8', fontFamily: 'Inter, sans-serif' };

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function Scene({ Beam }: { Beam: (p: { size: string; colorVariant?: string; children: ReactNode }) => ReactNode }) {
  return (
    <div style={{ position: 'relative', width: SCENE_W, height: SCENE_H, background: '#111111', overflow: 'hidden' }}>
      <div data-cell="md" style={cell(12, 12, 1256, 400)}>
        <Beam size="md">
          <div style={{ ...card, width: 376, height: 148, padding: '18px 16px 14px', boxSizing: 'border-box', position: 'relative' }}>
            <div style={{ fontSize: 14, color: '#8d8d8d' }}>Prompt</div>
            <div style={{ fontSize: 15, marginTop: 12 }}>Generate a video of a neon city at night</div>
            <div style={{ position: 'absolute', left: 16, bottom: 16, width: 34, height: 34, borderRadius: 17, background: '#2a2a2a', display: 'grid', placeItems: 'center', color: '#bbb', fontSize: 20 }}>+</div>
            <div style={{ position: 'absolute', right: 16, bottom: 16, height: 36, padding: '0 16px', borderRadius: 18, background: '#2a2a2a', display: 'grid', placeItems: 'center', color: '#aaa', fontSize: 14 }}>Generate</div>
          </div>
        </Beam>
      </div>
      <div data-cell="sm" style={cell(12, 424, 412, 320)}>
        <Beam size="sm">
          <div style={{ ...card, width: 36, height: 36, borderRadius: 18, display: 'grid', placeItems: 'center' }}>
            <div style={{ width: 12, height: 12, borderRadius: 2.5, background: '#d9d9d9' }} />
          </div>
        </Beam>
      </div>
      <div data-cell="line" style={cell(436, 424, 832, 320)}>
        <Beam size="line">
          <div style={{ ...card, width: 366, height: 42, borderRadius: 21, display: 'flex', alignItems: 'center', gap: 10, padding: '0 14px', boxSizing: 'border-box', color: '#777', fontSize: 16 }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#999" strokeWidth="2" strokeLinecap="round"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 4.5 4.5" /></svg>
            Search
          </div>
        </Beam>
      </div>
      <div data-cell="pulse-inner" style={cell(12, 756, 412, 312)}>
        <Beam size="pulse-inner">
          <div style={{ ...card, width: 240, height: 120, display: 'grid', placeItems: 'center', fontSize: 15 }}>Thinking…</div>
        </Beam>
      </div>
      <div data-cell="pulse-outside" style={cell(436, 756, 408, 312)}>
        <Beam size="pulse-outside">
          <div style={{ ...card, width: 240, height: 120, display: 'grid', placeItems: 'center', fontSize: 15 }}>Listening</div>
        </Beam>
      </div>
      <div data-cell="ocean" style={cell(856, 756, 412, 312)}>
        <Beam size="md" colorVariant="ocean">
          <div style={{ ...card, width: 240, height: 120, display: 'grid', placeItems: 'center', fontSize: 15 }}>Ocean</div>
        </Beam>
      </div>
    </div>
  );
}
