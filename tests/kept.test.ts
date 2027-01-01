import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

/** Just enough of a canvas to paint, blank and look at. */
interface Fake { width: number; height: number; solid: boolean; getContext: () => unknown }
const made: Fake[] = [];
const fake = (): Fake => {
  const c: Fake = { width: 0, height: 0, solid: false, getContext: () => ctx };
  const ctx = {
    canvas: c,
    fillStyle: '',
    fillRect: () => (c.solid = true),
    drawImage: (from: Fake) => (c.solid = from.solid),
    getImageData: () => ({ data: [0, 0, 0, c.solid ? 255 : 0] }),
  };
  made.push(c);
  return c;
};
const wipeAll = () => made.forEach((c) => (c.solid = false));

describe('pictures the phone wipes', () => {
  beforeEach(() => {
    made.length = 0;
    vi.resetModules();
    vi.stubGlobal('document', { createElement: fake });
  });
  afterEach(() => vi.unstubAllGlobals());

  it('leaves everything alone while the pictures are there', async () => {
    const k = await import('../src/render/kept');
    const cache = new k.KeptMap<string, number>();
    cache.set('ground', 1);
    for (let t = 0; t < 60_000; t += 1000) expect(k.lookAtPictures(t)).toBe(false);
    expect(cache.get('ground')).toBe(1);
    expect(k.wipes).toBe(0);
  });

  it('empties every cache once they are wiped, and only once', async () => {
    const k = await import('../src/render/kept');
    const cache = new k.KeptMap<string, number>();
    const weak = new k.KeptWeakMap<object, number>();
    const key = {};
    const told = vi.fn();
    k.whenWiped(told);
    cache.set('ground', 1);
    weak.set(key, 2);
    k.lookAtPictures(0);
    wipeAll();
    expect(k.lookAtPictures(k.LOOK_MS)).toBe(true);
    expect(cache.size).toBe(0);
    expect(weak.get(key)).toBeUndefined();
    expect(told).toHaveBeenCalledTimes(1);
    expect(k.wipes).toBe(1);
    // Painted again, and kept again.
    cache.set('ground', 3);
    expect(k.lookAtPictures(k.LOOK_MS * 2)).toBe(false);
    expect(cache.get('ground')).toBe(3);
  });

  it('notices a ground that is blank on its own', async () => {
    const k = await import('../src/render/kept');
    const ground = fake();
    ground.width = ground.height = 100;
    ground.solid = true;
    k.watchPicture(() => ground as unknown as HTMLCanvasElement);
    expect(k.lookAtPictures(0)).toBe(false);
    ground.solid = false;
    expect(k.lookAtPictures(k.LOOK_MS)).toBe(true);
  });

  it('looks less and less often on a phone that cannot hold them, and as usual again once it can', async () => {
    const k = await import('../src/render/kept');
    k.lookAtPictures(0);
    const at: number[] = [];
    for (let t = 1000; t < 200_000; t += 1000) {
      wipeAll();
      if (k.lookAtPictures(t)) at.push(t);
    }
    const gaps = at.slice(1).map((t, i) => t - at[i]);
    expect(gaps[1]).toBeGreaterThan(gaps[0]);
    expect(at.length).toBeLessThan(20);
    // Back from another app, it looks at once.
    wipeAll();
    expect(k.lookAtPictures(200_500, true)).toBe(true);
  });
});
