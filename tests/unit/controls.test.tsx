import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import {
  FocusTimer,
  GlowRating,
  GlowSearch,
  GlowSegment,
  GlowSlider,
  GlowStepper,
  GlowSwitch,
  GlowUpload,
  HoloPass,
  LightAnchor,
  LightStage,
  formatClock,
} from '../../src/lib';

describe('GlowSwitch', () => {
  it('toggles when uncontrolled and reports changes', async () => {
    const onChange = vi.fn();
    render(<GlowSwitch label="Airplane mode" onCheckedChange={onChange} />);
    const sw = screen.getByRole('switch', { name: 'Airplane mode' });
    expect(sw).toHaveAttribute('aria-checked', 'false');
    expect(screen.getByText('OFF')).toBeInTheDocument();
    await userEvent.click(sw);
    expect(sw).toHaveAttribute('aria-checked', 'true');
    expect(onChange).toHaveBeenCalledWith(true);
    // the caption flips once the knob has slid past the middle
    await waitFor(() => expect(screen.getByText('ON')).toBeInTheDocument());
  });

  it('stays put when controlled', async () => {
    const onChange = vi.fn();
    render(<GlowSwitch checked={false} onCheckedChange={onChange} />);
    const sw = screen.getByRole('switch');
    await userEvent.click(sw);
    expect(onChange).toHaveBeenCalledWith(true);
    expect(sw).toHaveAttribute('aria-checked', 'false');
  });

  it('works from the keyboard', async () => {
    render(<GlowSwitch label="Wi-Fi" />);
    const sw = screen.getByRole('switch');
    sw.focus();
    await userEvent.keyboard(' ');
    expect(sw).toHaveAttribute('aria-checked', 'true');
  });
});

describe('GlowSearch', () => {
  it('mirrors typed text and shows the result chip', async () => {
    function Demo() {
      const [q, setQ] = useState('');
      return <GlowSearch value={q} onValueChange={setQ} results={q ? 12 : null} />;
    }
    render(<Demo />);
    const input = screen.getByRole('searchbox', { name: 'Search' });
    await userEvent.type(input, 'neb');
    expect(input).toHaveValue('neb');
    const mirror = document.querySelector('.ll-search__mirror')!;
    expect(mirror.textContent).toContain('neb');
    expect(screen.getByRole('status')).toBeInTheDocument();
  });
});

describe('GlowUpload', () => {
  it('shows percentage while uploading and Done when complete', () => {
    const { rerender } = render(<GlowUpload fileName="a.mov" progress={0.42} />);
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '42');
    expect(screen.getByText('42%')).toBeInTheDocument();
    rerender(<GlowUpload fileName="a.mov" progress={1} />);
    expect(screen.getByText('Done')).toBeInTheDocument();
  });
});

describe('GlowSlider', () => {
  it('responds to arrow, page and home/end keys', () => {
    const onChange = vi.fn();
    render(<GlowSlider defaultValue={50} onValueChange={onChange} />);
    const slider = screen.getByRole('slider', { name: 'VOLUME' });
    fireEvent.keyDown(slider, { key: 'ArrowRight' });
    expect(slider).toHaveAttribute('aria-valuenow', '51');
    fireEvent.keyDown(slider, { key: 'PageDown' });
    expect(slider).toHaveAttribute('aria-valuenow', '41');
    fireEvent.keyDown(slider, { key: 'End' });
    expect(slider).toHaveAttribute('aria-valuenow', '100');
    fireEvent.keyDown(slider, { key: 'Home' });
    expect(slider).toHaveAttribute('aria-valuenow', '0');
    expect(onChange).toHaveBeenLastCalledWith(0);
  });

  it('snaps to step and clamps', () => {
    render(<GlowSlider defaultValue={10} min={0} max={20} step={5} />);
    const slider = screen.getByRole('slider');
    fireEvent.keyDown(slider, { key: 'ArrowLeft' });
    fireEvent.keyDown(slider, { key: 'ArrowLeft' });
    fireEvent.keyDown(slider, { key: 'ArrowLeft' });
    expect(slider).toHaveAttribute('aria-valuenow', '0');
  });
});

describe('GlowStepper', () => {
  it('steps within bounds', async () => {
    const onChange = vi.fn();
    render(<GlowStepper defaultValue={29} step={1.5} min={16} max={30} onValueChange={onChange} />);
    const inc = screen.getByRole('button', { name: 'Increase' });
    expect(inc).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: 'Decrease' }));
    expect(onChange).toHaveBeenCalledWith(27.5);
    expect(document.querySelector('.ll-stepper__value')!.textContent).toContain('27.5');
  });
});

describe('GlowRating', () => {
  it('sets, clears and shows thanks when full', async () => {
    render(<GlowRating defaultValue={2} />);
    const stars = screen.getAllByRole('radio');
    expect(stars).toHaveLength(5);
    expect(stars[1]).toHaveAttribute('aria-checked', 'true');
    await userEvent.click(stars[4]);
    expect(stars[4]).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByText('THANKS FOR RATING')).toBeInTheDocument();
    await userEvent.click(stars[4]);
    expect(stars.every((s) => s.getAttribute('aria-checked') === 'false')).toBe(true);
  });

  it('supports arrow keys', () => {
    const onChange = vi.fn();
    render(<GlowRating defaultValue={3} onValueChange={onChange} />);
    fireEvent.keyDown(screen.getByRole('radiogroup'), { key: 'ArrowLeft' });
    expect(onChange).toHaveBeenCalledWith(2);
  });
});

describe('GlowSegment', () => {
  it('selects by click and arrow keys', async () => {
    const onChange = vi.fn();
    render(<GlowSegment defaultValue="Day" onValueChange={onChange} />);
    await userEvent.click(screen.getByRole('radio', { name: 'Month' }));
    expect(screen.getByRole('radio', { name: 'Month' })).toHaveAttribute('aria-checked', 'true');
    fireEvent.keyDown(screen.getByRole('radiogroup'), { key: 'ArrowRight' });
    expect(onChange).toHaveBeenLastCalledWith('Day');
  });

  it('accepts labelled options', () => {
    render(
      <GlowSegment
        options={[
          { value: 'd', label: '日' },
          { value: 'w', label: '周' },
        ]}
        value="w"
      />,
    );
    expect(screen.getByRole('radio', { name: '周' })).toHaveAttribute('aria-checked', 'true');
  });
});

describe('HoloPass', () => {
  it('toggles collected', async () => {
    render(<HoloPass title="Prism" float={false} tilt={false} />);
    const card = screen.getByRole('button', { name: /Prism/ });
    expect(card).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(card);
    expect(card).toHaveAttribute('aria-pressed', 'true');
  });
});

describe('FocusTimer', () => {
  it('formats clock time', () => {
    expect(formatClock(4)).toBe('0:04');
    expect(formatClock(3.2)).toBe('0:04');
    expect(formatClock(0)).toBe('0:00');
    expect(formatClock(25 * 60)).toBe('25:00');
  });

  it('starts, pauses and shows done', async () => {
    const { rerender } = render(<FocusTimer duration={60} />);
    const btn = screen.getByRole('button', { name: 'Start timer' });
    await userEvent.click(btn);
    expect(screen.getByRole('button', { name: 'Pause timer' })).toBeInTheDocument();
    rerender(<FocusTimer duration={4} remaining={0} status="done" />);
    expect(screen.getByRole('button', { name: /Session complete/ })).toBeInTheDocument();
    expect(screen.getByText('DONE')).toBeInTheDocument();
  });
});

describe('LightStage', () => {
  it('renders children, a canvas and anchors', () => {
    render(
      <LightStage route={['a']}>
        <LightAnchor id="a" enter={{ side: 'left' }} exit={{ side: 'right' }}>
          <GlowSwitch label="x" />
        </LightAnchor>
      </LightStage>,
    );
    expect(document.querySelector('.ll-stage canvas')).toBeInTheDocument();
    expect(document.querySelector('.ll-anchor [data-ll-track]')).toBeInTheDocument();
  });
});
