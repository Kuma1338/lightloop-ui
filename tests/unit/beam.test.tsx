import { describe, expect, it, vi } from 'vitest';
import { render, act } from '@testing-library/react';
import { BEAM_PALETTES, GlowBeam, LightStage } from '../../src/lib';

const card = <div style={{ width: 200, height: 100, borderRadius: 12 }}>card</div>;

describe('GlowBeam', () => {
  it('wraps its child and renders the effect layers per type', () => {
    for (const size of ['md', 'sm', 'line', 'pulse-inner', 'pulse-outside'] as const) {
      const { container, unmount } = render(<GlowBeam size={size}>{card}</GlowBeam>);
      const bm = container.querySelector('.bm')!;
      expect(bm).toHaveAttribute('data-beam', size);
      expect(bm.firstElementChild).toHaveTextContent('card');
      expect(bm.querySelector('.bm__stroke')).toBeInTheDocument();
      expect(!!bm.querySelector('.bm__bloom')).toBe(size !== 'pulse-inner');
      expect(!!bm.querySelector('.bm__inner')).toBe(size !== 'pulse-outside');
      unmount();
    }
  });

  it('has eight palettes', () => {
    expect(Object.keys(BEAM_PALETTES)).toHaveLength(8);
  });

  it('reads the corner radius from the child', () => {
    const { container } = render(<GlowBeam>{card}</GlowBeam>);
    expect((container.querySelector('.bm') as HTMLElement).style.getPropertyValue('--bm-r')).toBe('12px');
  });

  it('honours an explicit borderRadius', () => {
    const { container } = render(<GlowBeam borderRadius={30}>{card}</GlowBeam>);
    expect((container.querySelector('.bm') as HTMLElement).style.getPropertyValue('--bm-r')).toBe('30px');
  });

  it('fades out and calls onDeactivate when active turns false (stage clock)', async () => {
    let t = 0;
    const onDeactivate = vi.fn();
    const onActivate = vi.fn();
    const ui = (active: boolean) => (
      <LightStage route={[]} comets={0} clock={() => t}>
        <GlowBeam active={active} onActivate={onActivate} onDeactivate={onDeactivate}>
          {card}
        </GlowBeam>
      </LightStage>
    );
    const { container, rerender } = render(ui(true));
    const bm = container.querySelector('.bm') as HTMLElement;
    await act(() => new Promise((r) => setTimeout(r, 50)));
    expect(onActivate).not.toHaveBeenCalled(); // no fade on mount
    rerender(ui(false));
    t = 0.2;
    await act(() => new Promise((r) => setTimeout(r, 50)));
    const mid = Number(bm.style.getPropertyValue('--bm-k'));
    expect(mid).toBeGreaterThan(0);
    expect(mid).toBeLessThan(1);
    t = 1;
    await act(() => new Promise((r) => setTimeout(r, 50)));
    expect(Number(bm.style.getPropertyValue('--bm-k'))).toBe(0);
    expect(onDeactivate).toHaveBeenCalledTimes(1);
  });

  it('strength scales the effect, not the content', async () => {
    const { container } = render(<GlowBeam strength={0.5}>{card}</GlowBeam>);
    await act(() => new Promise((r) => setTimeout(r, 50)));
    const bm = container.querySelector('.bm') as HTMLElement;
    expect(Number(bm.style.getPropertyValue('--bm-k'))).toBeCloseTo(0.5);
  });
});
