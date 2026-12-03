import { describe, expect, it } from 'vitest';
import { filmAt, LOOP } from '../../src/demo/timeline';

describe('showcase timeline (measured from the reference loop)', () => {
  it('loops every 6 seconds', () => {
    const snap = (t: number) => JSON.stringify(filmAt(t), (_, v) => (typeof v === 'number' ? Number(v.toFixed(6)) : v));
    for (const t of [0.3, 1.7, 2.9, 4.4, 5.8]) {
      expect(snap(t + LOOP)).toBe(snap(t));
    }
  });

  it('types and deletes the query one letter at a time', () => {
    expect(filmAt(0.2).query).toBe('');
    expect(filmAt(0.9).query).toBe('neb');
    expect(filmAt(1.6).query).toBe('nebula');
    expect(filmAt(1.6).results).toBe(128);
    expect(filmAt(2.5).query).toBe('neb');
    expect(filmAt(2.5).results).toBeNull();
  });

  it('sweeps the volume between ~22 and ~92', () => {
    expect(filmAt(0.2).volume).toBeCloseTo(22, 0);
    expect(filmAt(1.6).volume).toBeCloseTo(92, 0);
  });

  it('counts the focus timer down and completes', () => {
    expect(filmAt(1.8).timer.status).toBe('running');
    expect(Math.ceil(filmAt(1.8).timer.remaining)).toBe(4);
    expect(Math.ceil(filmAt(4.0).timer.remaining)).toBe(2);
    expect(filmAt(0.6).timer.status).toBe('done');
  });

  it('empties and refills the rating', () => {
    expect(filmAt(0.3).rating).toBe(5);
    expect(filmAt(1.6).rating).toBe(0);
    expect(filmAt(2.4).rating).toBe(3);
  });

  it('cycles the segment Day → Week → Month → Week', () => {
    expect(filmAt(0.5).range).toBe('Day');
    expect(filmAt(1.05).range).toBe('Week');
    expect(filmAt(1.5).range).toBe('Month');
    expect(filmAt(2.5).range).toBe('Week');
  });
});
