import { KeptWeakMap } from './kept';

/**
 * CSS-style colour filters on canvas pictures, worked out pixel by pixel: a canvas's own `filter` does nothing on an
 * iPhone (WebKit doesn't have it), so anything coloured with it stayed its plain colour there. Each result is made once
 * and kept, which is also quicker than filtering again every frame.
 *
 * Takes what CSS does (`hue-rotate(-70deg) saturate(2.2) brightness(1.25)`): hue-rotate, saturate, brightness, sepia,
 * invert and opacity, in order, each step held to 0–255 as the browser does.
 */
type Step = (p: Float32Array) => void;

/** A 3×3 colour matrix as a step. */
const matrix = (m: number[]): Step => (p) => {
  const [r, g, b] = p;
  p[0] = m[0] * r + m[1] * g + m[2] * b;
  p[1] = m[3] * r + m[4] * g + m[5] * b;
  p[2] = m[6] * r + m[7] * g + m[8] * b;
};

function step(name: string, arg: string): Step {
  const v = parseFloat(arg);
  switch (name) {
    case 'hue-rotate': {
      const a = (v * Math.PI) / 180;
      const c = Math.cos(a);
      const s = Math.sin(a);
      return matrix([
        0.213 + c * 0.787 - s * 0.213, 0.715 - c * 0.715 - s * 0.715, 0.072 - c * 0.072 + s * 0.928,
        0.213 - c * 0.213 + s * 0.143, 0.715 + c * 0.285 + s * 0.14, 0.072 - c * 0.072 - s * 0.283,
        0.213 - c * 0.213 - s * 0.787, 0.715 - c * 0.715 + s * 0.715, 0.072 + c * 0.928 + s * 0.072,
      ]);
    }
    case 'saturate':
      return matrix([0.213 + 0.787 * v, 0.715 - 0.715 * v, 0.072 - 0.072 * v, 0.213 - 0.213 * v, 0.715 + 0.285 * v, 0.072 - 0.072 * v, 0.213 - 0.213 * v, 0.715 - 0.715 * v, 0.072 + 0.928 * v]);
    case 'sepia': {
      const n = 1 - Math.min(1, v);
      return matrix([0.393 + 0.607 * n, 0.769 - 0.769 * n, 0.189 - 0.189 * n, 0.349 - 0.349 * n, 0.686 + 0.314 * n, 0.168 - 0.168 * n, 0.272 - 0.272 * n, 0.534 - 0.534 * n, 0.131 + 0.869 * n]);
    }
    case 'brightness':
      return (p) => {
        for (let i = 0; i < 3; i++) p[i] *= v;
      };
    case 'invert':
      return (p) => {
        for (let i = 0; i < 3; i++) p[i] = p[i] * (1 - 2 * v) + 255 * v;
      };
    case 'opacity':
      return (p) => {
        p[3] *= v;
      };
    default:
      throw new Error(`canvasFilter: no ${name}`);
  }
}

/** Filters pixels (RGBA, as ImageData holds them) in place. */
export function filterPixels(data: Uint8ClampedArray, filter: string): void {
  const steps = [...filter.matchAll(/([a-z-]+)\(([^)]+)\)/g)].map((m) => step(m[1], m[2]));
  // Pixel art has few colours, so each is worked out once and looked up after.
  const px = new Uint32Array(data.buffer, data.byteOffset, data.length >> 2);
  const known = new Map<number, number>();
  const p = new Float32Array(4);
  const one = new Uint8ClampedArray(4);
  const as32 = new Uint32Array(one.buffer);
  for (let i = 0; i < px.length; i++) {
    const was = px[i];
    let now = known.get(was);
    if (now === undefined) {
      as32[0] = was;
      if (one[3]) {
        p.set(one);
        for (const f of steps) {
          f(p);
          for (let k = 0; k < 4; k++) p[k] = p[k] < 0 ? 0 : p[k] > 255 ? 255 : p[k];
        }
        one.set(p);
      }
      now = as32[0];
      known.set(was, now);
    }
    px[i] = now;
  }
}

/** Filters everything drawn on a canvas so far. */
export function filterCanvas(c: HTMLCanvasElement, filter: string): void {
  const g = c.getContext('2d')!;
  const d = g.getImageData(0, 0, c.width, c.height);
  filterPixels(d.data, filter);
  g.putImageData(d, 0, 0);
}

const made = new KeptWeakMap<object, Map<string, HTMLCanvasElement>>();
/** A picture with a filter on it, made the first time it's asked for (the picture itself while it's still loading). */
export function filtered<T extends HTMLImageElement | HTMLCanvasElement>(src: T, filter: string): T | HTMLCanvasElement {
  let by = made.get(src);
  const hit = by?.get(filter);
  if (hit) return hit;
  const w = src instanceof HTMLImageElement ? src.naturalWidth : src.width;
  const h = src instanceof HTMLImageElement ? src.naturalHeight : src.height;
  if (!w || !h) return src;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  c.getContext('2d', { willReadFrequently: true })!.drawImage(src, 0, 0);
  filterCanvas(c, filter);
  if (!by) made.set(src, (by = new Map()));
  by.set(filter, c);
  return c;
}
