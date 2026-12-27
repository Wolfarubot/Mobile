import { describe, expect, it } from 'vitest';
import { filterPixels } from '../src/render/canvasFilter';

/** One colour through a filter. */
const through = (rgba: number[], filter: string): number[] => {
  const d = new Uint8ClampedArray(rgba);
  filterPixels(d, filter);
  return [...d];
};
const near = (got: number[], want: number[]) => got.forEach((v, i) => expect(Math.abs(v - want[i])).toBeLessThanOrEqual(2));

describe("canvas colours that don't lean on the canvas's own filter (iPhones have none)", () => {
  it('turns the green slime gold', () => {
    // Its body, its shine and its outline.
    for (const green of [[99, 201, 159, 255], [152, 240, 191, 255], [38, 69, 71, 255]]) {
      const [r, g, b] = through(green, 'sepia(1) saturate(4) hue-rotate(2deg) brightness(1.15)');
      expect(r).toBeGreaterThanOrEqual(g);
      expect(g).toBeGreaterThan(b);
    }
  });

  it('works the plain ones out exactly, each step held to what a colour can be', () => {
    near(through([10, 200, 90, 255], 'invert(1)'), [245, 55, 165, 255]);
    near(through([200, 100, 50, 255], 'brightness(1.5)'), [255, 150, 75, 255]);
    near(through([200, 100, 50, 255], 'saturate(0)'), [118, 118, 118, 255]);
    near(through([200, 100, 50, 200], 'brightness(0) opacity(0.55)'), [0, 0, 0, 110]);
    near(through([200, 100, 50, 255], 'hue-rotate(0deg) saturate(1)'), [200, 100, 50, 255]);
    // Nothing there stays nothing.
    expect(through([0, 0, 0, 0], 'invert(1)')).toEqual([0, 0, 0, 0]);
  });
});
