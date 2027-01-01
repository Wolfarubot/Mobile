import { pubArt } from './art';
import type { Backdrop } from './backdrops';
import { notch, type MinigameApi } from './shell';
import { KeptMap } from '../../render/kept';

/** Art pixels across the stage in every scene (so one is about two screen pixels on a phone). */
export const ART_W = 195;

/** A painted scene (public/minigames/): its middle column fills the stage, the rest shows either side on wide screens. */
export const sceneOf = (name: string, beyond: string): Backdrop => (v) => {
  const img = pubArt(`minigames/${name}`);
  if (!img) return null;
  const c = document.createElement('canvas');
  c.width = Math.ceil(v.w);
  c.height = Math.ceil(v.h);
  const g = c.getContext('2d')!;
  g.imageSmoothingEnabled = false;
  g.fillStyle = beyond;
  g.fillRect(0, 0, c.width, c.height);
  const s = (v.api.W * v.scale) / ART_W;
  const x = v.ox + (v.api.W * v.scale) / 2 - (img.naturalWidth / 2) * s;
  const top = notch() * v.scale;
  g.drawImage(img, x, top, img.naturalWidth * s, img.naturalHeight * s);
  // Taller than it's painted: its last stretch again, turned over so the join doesn't show.
  const h = top + img.naturalHeight * s;
  if (h < v.h) {
    g.save();
    g.translate(0, h * 2);
    g.scale(1, -1);
    g.drawImage(img, x, top, img.naturalWidth * s, h - top);
    g.restore();
  }
  return c;
};

/** Where a point of the scene (art pixels from its middle, and down from its top) is on the stage. */
export const onScene = (api: MinigameApi, x: number, y: number): [number, number, number] => {
  const u = api.W / ART_W;
  return [api.W / 2 + x * u, notch() + y * u, u];
};

/** One frame of a sheet, `s` screen pixels to the art pixel, with (ax, ay) of the frame at (x, y). */
export function drawCell(g: CanvasRenderingContext2D, name: string, fw: number, fh: number, col: number, row: number, x: number, y: number, s: number, ax = fw / 2, ay = fh / 2, alpha = 1): boolean {
  const img = pubArt(`minigames/${name}`);
  if (!img) return false;
  const a = g.globalAlpha;
  g.globalAlpha = a * alpha;
  g.drawImage(img, col * fw, row * fh, fw, fh, Math.round(x - ax * s), Math.round(y - ay * s), fw * s, fh * s);
  g.globalAlpha = a;
  return true;
}

/** A soft round light. */
export function glowAt(g: CanvasRenderingContext2D, x: number, y: number, r: number, rgb: string, a: number): void {
  const l = g.createRadialGradient(x, y, 0, x, y, r);
  l.addColorStop(0, `rgba(${rgb},${a})`);
  l.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = l;
  g.fillRect(x - r, y - r, r * 2, r * 2);
}

/**
 * A glowing border that hugs a picture's own shape: its outermost line turned white-hot, and light falling away round
 * it. Drawn over the picture. `key` names the picture, as each is worked out once.
 */
const auras = new KeptMap<string, HTMLCanvasElement>();
const SPREAD = 4;
export function drawAura(g: CanvasRenderingContext2D, key: string, src: CanvasImageSource, sx: number, sy: number, w: number, h: number, x: number, y: number, s: number, rgb: string, alpha: number): void {
  const id = `${key}/${sx}/${sy}/${rgb}`;
  let c = auras.get(id);
  if (!c) {
    const [W, H] = [w + SPREAD * 2, h + SPREAD * 2];
    c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const q = c.getContext('2d', { willReadFrequently: true })!;
    q.drawImage(src, sx, sy, w, h, SPREAD, SPREAD, w, h);
    const d = q.getImageData(0, 0, W, H);
    const on = new Uint8Array(W * H);
    for (let i = 0; i < on.length; i++) on[i] = d.data[i * 4 + 3] > 100 ? 1 : 0;
    const color = rgb.split(',').map(Number);
    // How far each pixel is from the picture's edge: measured out from the pixels either side of it, not to it from all.
    const far = new Float32Array(W * H).fill(99);
    const edge = (x: number, y: number) => {
      const v = on[y * W + x];
      return (x > 0 && on[y * W + x - 1] !== v) || (x < W - 1 && on[y * W + x + 1] !== v) || (y > 0 && on[(y - 1) * W + x] !== v) || (y < H - 1 && on[(y + 1) * W + x] !== v);
    };
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        if (!on[y * W + x] || !edge(x, y)) continue;
        for (let b = -SPREAD; b <= SPREAD; b++)
          for (let a = -SPREAD; a <= SPREAD; a++) {
            const [qx, qy] = [x + a, y + b];
            if (qx < 0 || qy < 0 || qx >= W || qy >= H) continue;
            const i = qy * W + qx;
            far[i] = Math.min(far[i], on[i] ? (a || b ? 99 : 0) : Math.hypot(a, b));
          }
      }
    for (let i = 0; i < on.length; i++) {
      const n = far[i];
      const lit = on[i] ? (n ? 0 : 1) : n <= 1 ? 0.95 : n <= 1.5 ? 0.75 : n <= 2.3 ? 0.5 : n <= 3.2 ? 0.28 : n <= 4 ? 0.13 : 0;
      const hot = on[i] ? 0.8 : n <= 1 ? 0.25 : 0;
      for (let c2 = 0; c2 < 3; c2++) d.data[i * 4 + c2] = color[c2] + (255 - color[c2]) * hot;
      d.data[i * 4 + 3] = lit * 255;
    }
    q.putImageData(d, 0, 0);
    auras.set(id, c);
  }
  const was = g.globalAlpha;
  g.globalAlpha = was * alpha;
  g.drawImage(c, Math.round(x) - SPREAD * s, Math.round(y) - SPREAD * s, c.width * s, c.height * s);
  g.globalAlpha = was;
}
