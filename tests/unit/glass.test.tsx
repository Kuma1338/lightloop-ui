import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import {
  AtomOrbit,
  CommandBar,
  FocalDial,
  FOCAL_CURVE,
  focalAt,
  GlassButton,
  GlassDock,
  LensText,
  lensPath,
  OrbNav,
  PlasmaOrb,
} from '../../src/lib';

describe('liquid glass components render without WebGL (jsdom)', () => {
  it('mounts all seven', () => {
    render(
      <>
        <GlassDock />
        <CommandBar />
        <FocalDial />
        <LensText />
        <GlassButton />
        <AtomOrbit />
        <OrbNav />
        <PlasmaOrb />
      </>,
    );
    expect(screen.getAllByRole('tab')).toHaveLength(4);
    expect(screen.getByRole('slider', { name: 'FOCAL LENGTH' })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument();
  });
});

describe('GlassDock', () => {
  it('selects by click and arrow keys', () => {
    const onChange = vi.fn();
    render(<GlassDock onValueChange={onChange} />);
    const tabs = screen.getAllByRole('tab');
    fireEvent.click(tabs[2]);
    expect(onChange).toHaveBeenLastCalledWith(2);
    expect(tabs[2]).toHaveAttribute('aria-selected', 'true');
    fireEvent.keyDown(screen.getByRole('tablist'), { key: 'ArrowRight' });
    expect(onChange).toHaveBeenLastCalledWith(3);
    fireEvent.keyDown(screen.getByRole('tablist'), { key: 'ArrowRight' });
    expect(onChange).toHaveBeenLastCalledWith(0);
  });
});

describe('FocalDial', () => {
  it('steps with keys and clamps', () => {
    const onChange = vi.fn();
    render(<FocalDial defaultValue={50} min={20} max={60} onValueChange={onChange} />);
    const s = screen.getByRole('slider');
    fireEvent.keyDown(s, { key: 'ArrowRight' });
    expect(onChange).toHaveBeenLastCalledWith(50.5);
    fireEvent.keyDown(s, { key: 'ArrowLeft', shiftKey: true });
    expect(onChange).toHaveBeenLastCalledWith(45.5);
    fireEvent.keyDown(s, { key: 'End' });
    expect(onChange).toHaveBeenLastCalledWith(60);
    fireEvent.keyDown(s, { key: 'ArrowRight' });
    expect(onChange).toHaveBeenLastCalledWith(60);
  });

  it('replays the measured reference sweep', () => {
    expect(FOCAL_CURVE).toHaveLength(50);
    expect(focalAt(0)).toBeCloseTo(20.1);
    expect(focalAt(2.7)).toBeCloseTo(81.9);
    expect(focalAt(5)).toBeCloseTo(20.1);
  });
});

describe('CommandBar', () => {
  it('runs the typed command, or the suggestion when empty', () => {
    const onRun = vi.fn();
    render(<CommandBar onRun={onRun} />);
    const input = screen.getByRole('textbox');
    fireEvent.change(input, { target: { value: 'Render' } });
    fireEvent.submit(input.closest('form')!);
    expect(onRun).toHaveBeenLastCalledWith('Render');
    fireEvent.submit(input.closest('form')!);
    expect(onRun).toHaveBeenCalledTimes(2);
    expect(['Deploy Shaders', 'Sync Optics', 'Export 60fps']).toContain(onRun.mock.calls[1][0]);
  });
});

describe('GlassButton', () => {
  it('starts an action on click', () => {
    const onAction = vi.fn();
    render(<GlassButton onAction={onAction} />);
    fireEvent.click(screen.getByRole('button', { name: 'Deploy' }));
    expect(onAction).toHaveBeenCalledTimes(1);
    // a second click while busy is ignored
    fireEvent.click(screen.getByRole('button', { name: 'Deploy' }));
    expect(onAction).toHaveBeenCalledTimes(1);
  });
});

describe('OrbNav', () => {
  it('marks the current item and reports clicks', () => {
    const onChange = vi.fn();
    const onOrb = vi.fn();
    render(<OrbNav value="home" onValueChange={onChange} onOrb={onOrb} />);
    expect(screen.getByRole('button', { name: /Home/ })).toHaveAttribute('aria-current', 'page');
    fireEvent.click(screen.getByRole('button', { name: /Measure/ }));
    expect(onChange).toHaveBeenCalledWith('measure');
    fireEvent.click(screen.getByRole('button', { name: 'Assistant' }));
    expect(onOrb).toHaveBeenCalled();
  });
});

describe('LensText path', () => {
  it('is a closed figure-eight', () => {
    const a = lensPath(0);
    const b = lensPath(5);
    expect(a.x).toBeCloseTo(b.x);
    expect(a.y).toBeCloseTo(b.y);
    expect(lensPath(1.25).x).toBeCloseTo(135);
  });
});
