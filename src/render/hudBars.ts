import { KeptMap } from './kept';

/**
 * The battlefield's framed bars (event timers, a Guardian's health and time), built from the simple
 * silver-edged bar in CraftPix's "HP, Mana, Stamina and Scroll Bar" pack (public/ui/timer-bar.png). The frame is
 * nine-sliced to any width and thickness (its ends and edges kept, its middle stretched), and its empty slot is found by
 * colour and filled pixel by pixel in any colour, keeping the slot's shading.
 */

const SOURCE = 'timer-bar.png';
/** Pixels kept at each end, and along the top and bottom, when the frame is stretched. */
const END = 6;
const EDGE = 3;
/** The slot's empty colours, dark to light: a filled pixel takes the matching shade of the fill. */
const SLOT_SHADES = [0x6b6955, 0x717158, 0x7a7c5e];

let source: ImageData | null = null;
let loading = false;

function load(): ImageData | null {
  if (source || loading) return source;
  loading = true;
  const img = new Image();
  img.src = `${import.meta.env.BASE_URL}ui/${SOURCE}`;
  void img
    .decode()
    .then(() => {
      const c = document.createElement('canvas');
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
      const g = c.getContext('2d')!;
      g.drawImage(img, 0, 0);
      source = g.getImageData(0, 0, c.width, c.height);
    })
    .catch(() => undefined);
  return null;
}

interface Built {
  w: number;
  h: number;
  base: ImageData;
  /** Slot pixels (y * w + x) and each one's shade (an index into SLOT_SHADES). */
  slot: number[];
  shade: number[];
  x0: number;
  x1: number;
  /**
   * Each look drawn at this size, on a canvas of its own that never changes once drawn. (One shared canvas, redrawn
   * for each bar, could show a phone the last bar drawn in every bar using it: an energy bar with a buff's timer.)
   */
  looks: Map<string, HTMLCanvasElement>;
}
/** Looks kept per size (the oldest are let go). */
const MAX_LOOKS = 24;

const built = new KeptMap<string, Built>();

/** The frame at w × h pixels: ends and top/bottom edges as drawn, the middle stretched from the source's. */
function build(src: ImageData, w: number, h: number): Built {
  const key = `${w}x${h}`;
  const hit = built.get(key);
  if (hit) return hit;
  const sw = src.width;
  const sh = src.height;
  // Nearest source pixel, sampling from each stretched pixel's centre (so a one-row slot takes the middle shade).
  const map = (v: number, n: number, sn: number, e: number) => (v < e ? v : v >= n - e ? v - (n - sn) : e + Math.floor(((v - e + 0.5) * (sn - 2 * e)) / (n - 2 * e)));
  const base = new ImageData(w, h);
  const slot: number[] = [];
  const shade: number[] = [];
  let x0 = w;
  let x1 = 0;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const si = (map(y, h, sh, EDGE) * sw + map(x, w, sw, END)) * 4;
      const di = (y * w + x) * 4;
      for (let k = 0; k < 4; k++) base.data[di + k] = src.data[si + k];
      const rgb = (src.data[si] << 16) | (src.data[si + 1] << 8) | src.data[si + 2];
      const s = src.data[si + 3] === 255 ? SLOT_SHADES.indexOf(rgb) : -1;
      if (s >= 0) {
        slot.push(y * w + x);
        shade.push(s);
        x0 = Math.min(x0, x);
        x1 = Math.max(x1, x);
      }
    }
  const b: Built = { w, h, base, slot, shade, x0, x1: x1 + 1, looks: new Map() };
  built.set(key, b);
  return b;
}

type Rgb = [number, number, number];

/** A colour's three shades for filling the slot: darker, itself, lighter. */
function shades(color: string): Rgb[] {
  const n = parseInt(color.replace('#', ''), 16);
  const c: Rgb = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  return [c.map((v) => Math.round(v * 0.68)) as Rgb, c, c.map((v) => Math.round(v + (255 - v) * 0.35)) as Rgb];
}

/** The light orange every timer fills with. */
export const TIMER_COLOR = '#ffb866';

/**
 * A framed bar at (x, y): `w` × `h` frame pixels, drawn `s` times their size, its slot filled from the left to
 * `frac` in `color`. False until the frame has loaded.
 */
export function drawFramedBar(g: CanvasRenderingContext2D, x: number, y: number, s: number, w: number, h: number, frac: number, color: string): boolean {
  return drawFramedSegments(g, x, y, s, w, h, [[0, frac, color]]);
}

/**
 * A framed bar whose slot is filled in segments: each [from, to, colour] (fractions of the slot, left to right),
 * later ones over earlier ones; the rest of the slot left empty. `frame` recolours the silver frame (its light and
 * shade kept): one colour for all of it, or [from, to, colour] spans of the slot (the frame's end caps go with the
 * slot's ends; a stretch no span covers stays silver). False until the frame has loaded.
 */
export function drawFramedSegments(g: CanvasRenderingContext2D, x: number, y: number, s: number, w: number, h: number, segs: Array<[number, number, string]>, frame?: string | Array<[number, number, string]>): boolean {
  const src = load();
  if (!src) return false;
  const b = build(src, Math.max(2 * END + 1, Math.round(w)), Math.max(2 * EDGE + 1, Math.round(h)));
  const at = (f: number) => Math.round(b.x0 + (b.x1 - b.x0) * Math.max(0, Math.min(1, f)));
  const spans = segs.map(([from, to, color]) => ({ a: at(from), z: at(to), fill: shades(color), color }));
  const frames = frame === undefined ? [] : typeof frame === 'string' ? [[0, 1, frame] as [number, number, string]] : frame;
  const key = frames.map((f) => f.join(',')).join(';') + '#' + spans.map((sp) => `${sp.a}-${sp.z}:${sp.color}`).join('|');
  let canvas = b.looks.get(key);
  if (canvas) {
    // The most recently used last, so the oldest go first.
    b.looks.delete(key);
    b.looks.set(key, canvas);
  } else {
    canvas = document.createElement('canvas');
    canvas.width = b.w;
    canvas.height = b.h;
    b.looks.set(key, canvas);
    if (b.looks.size > MAX_LOOKS) b.looks.delete(b.looks.keys().next().value!);
    const img = new ImageData(new Uint8ClampedArray(b.base.data), b.w, b.h);
    if (frames.length) {
      // The frame's greys become the colour, by brightness: dark edges stay dark, highlights go pale.
      const rgb = (hex: string): Rgb => {
        const n = parseInt(hex.replace('#', ''), 16);
        return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      };
      // Each column's colour (null: left silver); the end caps take the slot's first and last.
      const fspans = frames.map(([from, to, color]) => ({ a: at(from), z: at(to), c: rgb(color) }));
      const cols: Array<Rgb | null> = [];
      for (let px = 0; px < b.w; px++) {
        const sx = Math.max(b.x0, Math.min(b.x1 - 1, px));
        let c: Rgb | null = null;
        for (const sp of fspans) if (sx >= sp.a && sx < sp.z) c = sp.c;
        cols.push(c);
      }
      const inSlot = new Set(b.slot);
      for (let q = 0; q < b.w * b.h; q++) {
        const c = cols[q % b.w];
        if (!c || inSlot.has(q) || img.data[q * 4 + 3] === 0) continue;
        const l = (img.data[q * 4] + img.data[q * 4 + 1] + img.data[q * 4 + 2]) / 765;
        for (let k = 0; k < 3; k++) img.data[q * 4 + k] = l < 0.5 ? Math.round(c[k] * l * 2) : Math.round(c[k] + (255 - c[k]) * (l - 0.5) * 1.2);
      }
    }
    b.slot.forEach((q, i) => {
      const px = q % b.w;
      let c: Rgb | null = null;
      for (const sp of spans) if (px >= sp.a && px < sp.z) c = sp.fill[b.shade[i]];
      if (!c) return;
      img.data[q * 4] = c[0];
      img.data[q * 4 + 1] = c[1];
      img.data[q * 4 + 2] = c[2];
    });
    canvas.getContext('2d')!.putImageData(img, 0, 0);
  }
  g.imageSmoothingEnabled = false;
  g.drawImage(canvas, x, y, b.w * s, b.h * s);
  return true;
}

/** Where a framed bar's slot runs, as fractions of the frame's width (for placing things along it). */
export function framedSlot(w: number, h: number): [number, number] | null {
  const src = load();
  if (!src) return null;
  const b = build(src, Math.max(2 * END + 1, Math.round(w)), Math.max(2 * EDGE + 1, Math.round(h)));
  return [b.x0 / b.w, b.x1 / b.w];
}
