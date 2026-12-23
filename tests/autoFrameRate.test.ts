import { describe, expect, it } from 'vitest';
import { AutoFrameRate } from '../src/ui/autoFrameRate';

/** Runs `sec` seconds on a phone that manages `fps` at best. */
const play = (a: AutoFrameRate, sec: number, fps: number) => {
  for (let t = 0; t < sec * 1000; ) {
    const gap = 1000 / Math.min(fps, a.cap);
    a.frame(gap);
    t += gap;
  }
  return a.cap;
};

describe('Auto frame rate', () => {
  it('stays at 60 on a phone that keeps up, or nearly', () => {
    const a = new AutoFrameRate();
    expect(play(a, 60, 60)).toBe(60);
    expect(play(a, 60, 45)).toBe(60);
  });
  it('drops to 30 after a couple of slow seconds, not after one, and tries 60 again once steady', () => {
    const a = new AutoFrameRate();
    play(a, 1.1, 15);
    expect(play(a, 1.5, 60)).toBe(60);
    expect(play(a, 3.2, 15)).toBe(30);
    // Still struggling at 30: it stays there.
    expect(play(a, 60, 15)).toBe(30);
    expect(play(a, 13, 60)).toBe(60);
  });
  it('waits longer after each failed try, and starts over once 60 has held', () => {
    const a = new AutoFrameRate();
    let at60 = 0;
    // A phone that can only ever manage 35: mostly an even 30.
    for (let s = 0; s < 600; s++) if (play(a, 1, 35) === 60) at60++;
    expect(at60).toBeLessThan(30);
    play(a, 300, 60);
    expect(play(a, 3.2, 15)).toBe(30);
    expect(play(a, 13, 60)).toBe(60);
  });
  it("doesn't count time away as a slow frame", () => {
    const a = new AutoFrameRate();
    for (let i = 0; i < 20; i++) a.frame(4000);
    expect(a.cap).toBe(60);
  });
});
