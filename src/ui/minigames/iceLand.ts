import { pubArt } from './art';
import type { Backdrop } from './backdrops';
import type { Slope } from './spiritSlide';
import { KeptMap } from '../../render/kept';

/**
 * The frozen slope's ground, drawn a row at a time: cracked ice between snowbanks, from the winter tile set. The ice's
 * edge wanders a little and its corners are rounded; under a bank to the north there's its shaded face.
 */
/** Art pixels to a cell. */
export const A = 32;
const SNOW = [197, 218, 221];
const NAVY = [29, 51, 85];
const DEEP = [76, 119, 163];
const RIM = [172, 194, 200];
const LIT = [226, 240, 240];

export const hash = (c: number, r: number) => {
  const x = Math.sin(c * 127.1 + r * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
/** Smooth noise, -1 to 1. */
function wander(x: number, y: number, step: number): number {
  const X = x / step;
  const Y = y / step;
  const i = Math.floor(X);
  const j = Math.floor(Y);
  let u = X - i;
  let v = Y - j;
  u = u * u * (3 - 2 * u);
  v = v * v * (3 - 2 * v);
  return ((hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v) * 2 - 1;
}
const read = new Map<string, ImageData>();
function pixelsOf(name: string): ImageData | null {
  const had = read.get(name);
  if (had) return had;
  const img = pubArt(`minigames/ice/${name}`);
  if (!img) return null;
  const c = document.createElement('canvas');
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  const g = c.getContext('2d', { willReadFrequently: true })!;
  g.drawImage(img, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height);
  read.set(name, d);
  return d;
}

/** Row `r` of the slope, from one cell left of it to one right; null while its art loads. */
export function iceRow(slope: Slope, cols: number, r: number): HTMLCanvasElement | null {
  const ice = pixelsOf('ice');
  const bank = pixelsOf('bank');
  if (!ice || !bank) return null;
  const W = (cols + 2) * A;
  const open = (c: number, q: number) => !!slope.at(c, q)?.open;
  /** Whether a point is ice, not snow (in art pixels, from the slope's top left). */
  const isIce = (x: number, y: number): boolean => {
    const c = Math.floor(x / A);
    const q = Math.floor(y / A);
    if (!open(c, q)) return false;
    const [l, t] = [x - c * A, y - q * A];
    const FAR = 99;
    const dl = open(c - 1, q) ? FAR : l;
    const dr = open(c + 1, q) ? FAR : A - 1 - l;
    const du = open(c, q - 1) ? FAR : t + 4;
    const dd = open(c, q + 1) ? FAR : A - 1 - t;
    const h = Math.min(dl, dr);
    const v = Math.min(du, dd);
    const R = 11;
    let d = h < R && v < R ? R - Math.hypot(R - h, R - v) : Math.min(h, v);
    // A bank's corner sticking out into the ice.
    const sx = l < A / 2 ? -1 : 1;
    const sy = t < A / 2 ? -1 : 1;
    if (h === FAR || v === FAR) if (!open(c + sx, q + sy) && open(c + sx, q) && open(c, q + sy)) d = Math.min(d, Math.hypot(sx < 0 ? l : A - 1 - l, sy < 0 ? t : A - 1 - t));
    return d > 2.4 + wander(x, y, 7) * 2;
  };
  const M = 2;
  const mask = new Uint8Array((W + M * 2) * (A + M * 2));
  const at = (px: number, py: number) => mask[(py + M) * (W + M * 2) + px + M];
  for (let py = -M; py < A + M; py++) for (let px = -M; px < W + M; px++) mask[(py + M) * (W + M * 2) + px + M] = isIce(px - A, r * A + py) ? 1 : 0;
  const out = new ImageData(W, A);
  const put = (i: number, [a, b, c]: ArrayLike<number> & Iterable<number>, k = 1) => {
    out.data[i] = a * k;
    out.data[i + 1] = b * k;
    out.data[i + 2] = c * k;
    out.data[i + 3] = 255;
  };
  for (let py = 0; py < A; py++)
    for (let px = 0; px < W; px++) {
      const i = (py * W + px) * 4;
      const wx = px - A;
      const wy = r * A + py;
      const c = Math.floor(wx / A);
      if (at(px, py)) {
        const near1 = !at(px - 1, py) || !at(px + 1, py) || !at(px, py - 1) || !at(px, py + 1);
        const near2 = !at(px - 2, py) || !at(px + 2, py) || !at(px, py - 2) || !at(px, py + 2);
        const n = Math.floor(hash(c + 3, r + 7) * 5);
        const t = (py * 160 + n * 32 + (((wx % A) + A) % A)) * 4;
        put(i, near1 ? NAVY : near2 ? DEEP : [ice.data[t], ice.data[t + 1], ice.data[t + 2]]);
      } else {
        const edge = at(px - 1, py) || at(px + 1, py) || at(px, py - 1) || at(px, py + 1);
        const soft = at(px - 2, py) || at(px + 2, py) || at(px, py - 2) || at(px, py + 2);
        const fleck = hash(wx, wy) > 0.988;
        put(i, edge ? RIM : soft || fleck ? LIT : wander(wx, wy, 13) > 0.45 ? [204, 224, 226] : SNOW);
      }
      // The bank's face over the ice's north edge.
      if (open(c, r) && !open(c, r - 1) && py < 17) {
        const l = ((wx % A) + A) % A;
        // Its ends curl up round the bank's corners.
        const curl = (open(c - 1, r - 1) && open(c - 1, r) ? Math.max(0, 5 - l) : 0) + (open(c + 1, r - 1) && open(c + 1, r) ? Math.max(0, 5 - (A - 1 - l)) : 0);
        const y = 9 + py + Math.round(curl);
        const t = (y * bank.width + 40 + (((wx % 64) + 64) % 64)) * 4;
        const a = bank.data[t + 3] / 255;
        if (a > 0 && (at(px, py) || a === 1)) put(i, [0, 1, 2].map((q) => bank.data[t + q] * a + out.data[i + q] * (1 - a)));
      }
    }
  const c = document.createElement('canvas');
  c.width = W;
  c.height = A;
  c.getContext('2d')!.putImageData(out, 0, 0);
  return c;
}

/** What stands on the snow, by how much room it needs (its picture's size in art pixels is read when it's drawn). */
export const STANDS = [
  'trees41', 'trees42', 'trees42', 'trees43', 'trees43', 'trees44', 'trees44', 'trees12', 'trees13', 'trees32', 'trees33', 'trees22', 'trees23', 'house', 'yurt', 'statuerocks1', 'statuerocks2',
  'mountains4', 'mountains5', 'ruins13', 'ruins14', 'ruins15', 'ruins23', 'ruins24', 'snowmen1', 'snowmen2', 'snowmen3', 'snowmen4', 'snowmen5', 'snowmen6', 'stones1', 'stones2', 'stones3', 'stones4',
  'idols1', 'idols2', 'runerocks3', 'runerocks4', 'mushroom12', 'mushroom13', 'mushroom22', 'mushroom23', 'crystals4', 'helmetrocks2', 'iceflowers2', 'iceflowers3', 'heap1', 'heap2', 'heap3', 'heap4', 'heap5', 'heap6',
].map((n) => `minigames/ice/${n}`);

/** Something on the snow, faded into it a little so the ice and what's on it stand out. */
const faded = new KeptMap<string, HTMLCanvasElement>();
export function scenery(name: string): HTMLCanvasElement | null {
  const had = faded.get(name);
  if (had) return had;
  const img = pubArt(name);
  if (!img) return null;
  const c = document.createElement('canvas');
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  const g = c.getContext('2d')!;
  g.drawImage(img, 0, 0);
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = `rgba(${SNOW},0.36)`;
  g.fillRect(0, 0, c.width, c.height);
  faded.set(name, c);
  return c;
}

/** The snowfield either side of the slope, on wide screens. */
export const snowField: Backdrop = (v) => {
  const s = (v.api.W * v.scale) / 8 / A;
  const all = STANDS.map((n) => scenery(n));
  if (all.some((i) => !i)) return null;
  const c = document.createElement('canvas');
  c.width = v.w;
  c.height = v.h;
  const g = c.getContext('2d')!;
  g.imageSmoothingEnabled = false;
  g.fillStyle = `rgb(${SNOW})`;
  g.fillRect(0, 0, v.w, v.h);
  for (let y = 0; y < v.h / s + 40; y += 30)
    for (let x = 0; x < v.w / s + 30; x += 44) {
      const q = hash(x, y);
      if (q > 0.6) continue;
      const img = all[Math.floor((q / 0.6) * all.length)]!;
      const [w, h] = [img.width, img.height];
      if (h > 95) continue;
      g.drawImage(img, Math.round((x + hash(y, x) * 20 - w / 2) * s), Math.round((y - h + 14) * s), w * s, h * s);
    }
  return c;
};
