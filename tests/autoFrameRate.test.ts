import { describe, expect, it } from 'vitest';
import { AutoFrameRate, CUT_MAX } from '../src/ui/autoFrameRate';

/** Plays `sec` seconds on a 60 Hz phone that needs `cost(cut)` ms for a frame with that many steps of effects left out. */
const play = (a: AutoFrameRate, sec: number, cost: number | ((cut: number) => number), auto = true) => {
  const refresh = 1000 / 60;
  for (let t = 0; t < sec * 1000; ) {
    // Ready again at the first refresh after the frame is done; the next one is drawn at the first the cap allows.
    const ready = Math.max(1, Math.ceil((typeof cost === 'number' ? cost : cost(a.cut)) / refresh)) * refresh;
    let gap = ready;
    while (auto && gap < 1000 / a.cap - 2) gap += refresh;
    a.frame(gap, ready, auto);
    t += gap;
  }
  return `${auto ? a.cap : 'fixed'} -${a.cut}`;
};

describe('Keeping the frame rate up', () => {
  it('stays at 60 with every effect on a phone that keeps up', () => {
    expect(play(new AutoFrameRate(), 120, 10)).toBe('60 -0');
  });

  it('drops to a steady 30 when it cannot hold 60, keeping its effects, and goes back once there is room', () => {
    const a = new AutoFrameRate();
    expect(play(a, 1.1, 25)).toBe('60 -0');
    expect(play(a, 3, 25)).toBe('30 -0');
    // Frames that just fit 30 leave no room for 60: it doesn't even try.
    expect(play(a, 300, 25)).toBe('30 -0');
    expect(play(a, 13, 10)).toBe('60 -0');
  });

  it('leaves out effects a step at a time when it cannot hold 30 either, no more than it takes', () => {
    const a = new AutoFrameRate();
    const phone = (cut: number) => 60 - 15 * cut; // 30 a second from the second step on
    expect(play(a, 12, phone)).toBe('30 -2');
    expect(play(a, 120, phone)).toBe('30 -2');
    // Far too slow for anything: all of them, quickly.
    const b = new AutoFrameRate();
    expect(play(b, 6, 200)).toBe(`30 -${CUT_MAX}`);
    expect(play(b, 60, 200)).toBe(`30 -${CUT_MAX}`);
  });

  it('brings the effects back first, then 60, once the fight calms down', () => {
    const a = new AutoFrameRate();
    play(a, 6, 200);
    expect(play(a, 12, 10)).toBe(`30 -${CUT_MAX - 1}`);
    expect(play(a, 35, 10)).toBe('60 -0');
  });

  it('waits longer after each try that does not last', () => {
    const a = new AutoFrameRate();
    // With all its effects this phone falls behind; a step down it has room to spare, so it keeps being tempted.
    const phone = (cut: number) => (cut ? 15 : 45);
    let tries = 0;
    for (let s = 0, was = 1; s < 600; s++) {
      play(a, 1, phone);
      if (was && !a.cut) tries++;
      was = a.cut;
    }
    expect(tries).toBeGreaterThan(2);
    expect(tries).toBeLessThan(9);
  });

  it('on a fixed frame rate only the effects change', () => {
    const a = new AutoFrameRate();
    expect(play(a, 30, (cut) => (cut ? 30 : 60), false)).toBe('fixed -1');
    expect(a.cap).toBe(60);
  });

  it("doesn't count time away as a slow frame", () => {
    const a = new AutoFrameRate();
    for (let i = 0; i < 20; i++) a.frame(4000, 4000);
    expect([a.cap, a.cut]).toEqual([60, 0]);
  });
});
