import { KeptWeakMap } from './kept';

/**
 * Where the art is within each frame of a sheet, so only that is drawn: most frames are half empty or more, and a phone
 * paints the empty part of every one of hundreds of monsters as well. Read from the picture once, the first time it's used.
 */
export type Bounds = Int16Array; // [left, top, width, height] a frame, row by row

const known = new KeptWeakMap<object, { frame: number; cols: number; at: Bounds }>();
let scratch: CanvasRenderingContext2D | null = null;

const sizeOf = (img: CanvasImageSource): [number, number] => (img instanceof HTMLImageElement ? [img.naturalWidth, img.naturalHeight] : [(img as HTMLCanvasElement).width, (img as HTMLCanvasElement).height]);

function read(img: CanvasImageSource, frame: number): { frame: number; cols: number; at: Bounds } {
  const [w, h] = sizeOf(img);
  const cols = Math.max(1, Math.floor(w / frame));
  const rows = Math.max(1, Math.floor(h / frame));
  const at = new Int16Array(cols * rows * 4);
  scratch ??= document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
  const g = scratch;
  g.canvas.width = w;
  g.canvas.height = h;
  g.drawImage(img, 0, 0);
  const px = new Uint32Array(g.getImageData(0, 0, w, h).data.buffer);
  g.canvas.width = g.canvas.height = 1;
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      let x0 = frame;
      let x1 = -1;
      let y0 = frame;
      let y1 = -1;
      for (let y = 0; y < frame; y++) {
        const row = (r * frame + y) * w + c * frame;
        for (let x = 0; x < frame; x++) {
          if (px[row + x] >>> 24 === 0) continue;
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          y1 = y;
        }
      }
      at.set(x1 < 0 ? [0, 0, 0, 0] : [x0, y0, x1 - x0 + 1, y1 - y0 + 1], (r * cols + c) * 4);
    }
  return { frame, cols, at };
}

/** Draws frame (col, row) of a sheet of square frames, its top-left corner at (x, y) and `k` times its size: just the part with art in it. */
export function drawFrame(g: CanvasRenderingContext2D, img: CanvasImageSource, frame: number, col: number, row: number, x: number, y: number, k: number): void {
  let b = known.get(img);
  if (!b || b.frame !== frame) {
    try {
      b = read(img, frame);
    } catch {
      b = { frame, cols: 0, at: new Int16Array(0) }; // can't be read: drawn whole
    }
    known.set(img, b);
  }
  const i = (row * b.cols + col) * 4;
  const inside = col < b.cols && i + 3 < b.at.length;
  const bx = inside ? b.at[i] : 0;
  const by = inside ? b.at[i + 1] : 0;
  const bw = inside ? b.at[i + 2] : frame;
  const bh = inside ? b.at[i + 3] : frame;
  if (bw) g.drawImage(img, col * frame + bx, row * frame + by, bw, bh, x + bx * k, y + by * k, bw * k, bh * k);
}

/** A sheet with every frame turned to face the other way, each in its own place: made once a sheet, and kept. */
const turned = new KeptWeakMap<object, HTMLCanvasElement>();
export function mirrored(img: CanvasImageSource, frame: number): HTMLCanvasElement {
  let c = turned.get(img);
  if (c) return c;
  const [w, h] = sizeOf(img);
  c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d')!;
  for (let x = 0; x + frame <= w; x += frame) {
    g.setTransform(-1, 0, 0, 1, x * 2 + frame, 0);
    g.drawImage(img, x, 0, frame, h, x, 0, frame, h);
  }
  turned.set(img, c);
  return c;
}
