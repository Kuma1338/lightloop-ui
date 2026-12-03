import { describe, expect, it, vi } from 'vitest';
import { render, fireEvent, act } from '@testing-library/react';
import { MOMENTS, Moment, MomentCard, like, mute, stepper, pageDots, orbitPair, send } from '../../src/lib';

const el = (c: HTMLElement) => c.querySelector('.lm-moment') as HTMLElement;

describe('moments registry', () => {
  it('has 36 uniquely numbered moments', () => {
    expect(MOMENTS).toHaveLength(36);
    expect(new Set(MOMENTS.map((m) => m.id)).size).toBe(36);
    expect(MOMENTS.map((m) => m.n)).toEqual(Array.from({ length: 36 }, (_, i) => String(i + 1).padStart(2, '0')));
    for (const m of MOMENTS) {
      expect(m.name).toBeTruthy();
      expect(m.zh).toBeTruthy();
      expect(m.desc.length).toBeGreaterThan(5);
      expect(m.period).toBeGreaterThan(0);
    }
  });

  it('every drawing renders without NaN across a whole period', () => {
    for (const m of MOMENTS) {
      for (let i = 0; i <= 24; i++) {
        const t = (m.period * i) / 24;
        const s = { t, on: i % 2 === 0, e: (t % 1) * 1.2, k: i, v: m.auto?.(t) ?? 0.5, pv: 0, ve: 0.1, speed: 0.5, manual: false, id: 'x', set: () => {} };
        const { container, unmount } = render(<svg>{m.draw(s)}</svg>);
        expect(container.innerHTML, `${m.id} @ ${t}`).not.toMatch(/NaN|undefined|Infinity/);
        unmount();
      }
    }
  });
});

describe('Moment component', () => {
  it('toggle moments flip on click and on Enter, and report changes', () => {
    const onToggle = vi.fn();
    const { container } = render(<Moment def={like} autoplay={false} onToggle={onToggle} />);
    const m = el(container);
    expect(m).toHaveAttribute('role', 'button');
    const s0 = m.getAttribute('data-state');
    fireEvent.click(m);
    expect(m.getAttribute('data-state')).not.toBe(s0);
    expect(onToggle).toHaveBeenCalledTimes(1);
    fireEvent.keyDown(m, { key: 'Enter' });
    expect(m.getAttribute('data-state')).toBe(s0);
    expect(m).toHaveAttribute('aria-pressed', String(s0 === 'on'));
  });

  it('two clicks in one frame cancel out', () => {
    const { container } = render(<Moment def={mute} autoplay={false} />);
    const m = el(container);
    const s0 = m.getAttribute('data-state');
    fireEvent.click(m);
    fireEvent.click(m);
    expect(m.getAttribute('data-state')).toBe(s0);
  });

  it('controlled toggles follow the `on` prop', () => {
    const onToggle = vi.fn();
    const { container, rerender } = render(<Moment def={like} on={false} onToggle={onToggle} />);
    fireEvent.click(el(container));
    expect(onToggle).toHaveBeenCalledWith(true);
    expect(el(container).getAttribute('data-state')).toBe('off');
    rerender(<Moment def={like} on={true} onToggle={onToggle} />);
    expect(el(container).getAttribute('data-state')).toBe('on');
  });

  it('stepper buttons change the value and respect bounds', () => {
    const onValueChange = vi.fn();
    const { container } = render(<Moment def={stepper} autoplay={false} defaultValue={8} onValueChange={onValueChange} />);
    const inc = container.querySelector('[aria-label="Increase"]')!;
    const dec = container.querySelector('[aria-label="Decrease"]')!;
    fireEvent.click(inc);
    fireEvent.click(inc); // clamped at 9
    expect(el(container).getAttribute('data-state')).toBe('9');
    fireEvent.click(dec);
    fireEvent.click(dec);
    expect(el(container).getAttribute('data-state')).toBe('7');
    expect(onValueChange).toHaveBeenLastCalledWith(7);
  });

  it('page dots glide to a clicked page', async () => {
    const { container } = render(<Moment def={pageDots} autoplay={false} defaultValue={0} />);
    fireEvent.click(container.querySelectorAll('g[aria-label^="Page"]')[3]);
    await act(() => new Promise((r) => setTimeout(r, 500)));
    expect(Number(el(container).getAttribute('data-state'))).toBe(3);
  });

  it('autoplay follows the reference schedule', () => {
    // like: liked at t=0, un-liked right after phase 0.12
    expect(like.phase).toBeCloseTo(0.12);
    expect(send.mode).toBe('cycle');
    expect(orbitPair.mode).toBe('loop');
  });

  it('MomentCard shows number and name', () => {
    const { getByText } = render(<MomentCard def={like} />);
    expect(getByText('03')).toBeInTheDocument();
    expect(getByText('Like')).toBeInTheDocument();
  });
});
