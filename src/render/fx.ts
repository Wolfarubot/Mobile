// Lightweight particles and floating text for the battle view.
import { detail } from './detail';
import { KeptMap } from './kept';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  size: number;
  color: string;
  gravity: number;
  /** Drawn as a square pixel instead of a round dot. */
  square?: boolean;
}

interface Floater {
  x: number;
  y: number;
  text: string;
  color: string;
  size: number;
  life: number;
  max: number;
}

interface Slash {
  x: number;
  y: number;
  angle: number;
  life: number;
  len: number;
}

export class Fx {
  /**
   * Multiplier on floating text size and rise speed, in world units: the characters' scale, so text grows and
   * shrinks with the Hunters as areas zoom out.
   */
  textScale = 1;
  /** The view's zoom (world to screen), and the smallest text drawn on screen, in CSS pixels, so it stays legible. */
  zoom = 1;
  minTextPx = 7;
  /** A crowded field (see BattleView): fewer particles, trails and floating numbers at once, to keep frames quick. */
  busy = false;
  particles: Particle[] = [];
  /** Projectile trails: their own pool, so a busy volley never crowds out hit bursts. */
  trails: Particle[] = [];
  floaters: Floater[] = [];
  slashes: Slash[] = [];

  /** Particle burst. Pass gravity 0 for top-down scenes. */
  burst(x: number, y: number, color: string, count = 14, speed = 220, size = 5, gravity = 600, square = false): void {
    const room = (this.busy ? detail.busyParticles : detail.particles) - this.particles.length;
    if (room <= 0) return;
    // (A burst of one or two is still seen now and then when only a share of the bits fly.)
    const share = count * detail.burst;
    const n = Math.min(room, Math.floor(share) + (Math.random() < share % 1 ? 1 : 0));
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = speed * (0.4 + Math.random() * 0.8);
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v - (gravity > 0 ? speed * 0.3 : 0),
        life: 0,
        max: 0.5 + Math.random() * 0.4,
        size: size * (0.6 + Math.random() * 0.8),
        color,
        gravity,
        square,
      });
    }
  }

  /** One trail particle left behind a projectile (dropped when the pool is full). */
  trail(x: number, y: number, vx: number, vy: number, color: string, size: number, max: number, gravity = 0, square = false): void {
    if (this.trails.length >= (this.busy ? detail.busyTrails : detail.trails)) return;
    this.trails.push({ x, y, vx, vy, life: 0, max, size, color, gravity, square });
  }

  text(x: number, y: number, text: string, color = '#fff', size = 22, max = 0.9): void {
    const most = this.busy ? detail.busyNumbers : detail.numbers;
    if (this.floaters.length >= most) this.floaters.splice(0, this.floaters.length - most + 1);
    this.floaters.push({ x: x + (Math.random() - 0.5) * 60, y: y + (Math.random() - 0.5) * 24, text, color, size, life: 0, max });
  }

  slash(x: number, y: number, len = 90): void {
    this.slashes.push({ x, y, angle: -0.9 + (Math.random() - 0.5) * 0.9, life: 0, len });
  }

  update(dt: number): void {
    for (const p of this.trails) {
      p.life += dt;
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
    this.trails = this.trails.filter((p) => p.life < p.max);
    for (const p of this.particles) {
      p.life += dt;
      p.vy += p.gravity * dt;
      if (!p.gravity) {
        const drag = 0.02 ** dt; // top-down particles slow to a stop instead of falling
        p.vx *= drag;
        p.vy *= drag;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
    for (const f of this.floaters) {
      f.life += dt;
      f.y -= 70 * this.textScale * dt;
    }
    for (const s of this.slashes) s.life += dt;
    this.particles = this.particles.filter((p) => p.life < p.max);
    this.floaters = this.floaters.filter((f) => f.life < f.max);
    this.slashes = this.slashes.filter((s) => s.life < 0.18);
  }

  draw(g: CanvasRenderingContext2D): void {
    // (Setting a colour makes the browser read it again, so only when it changes: most come in bursts of one.)
    let color = '';
    for (const list of [this.trails, this.particles]) for (const p of list) {
      g.globalAlpha = 1 - p.life / p.max;
      if (p.color !== color) g.fillStyle = color = p.color;
      if (p.square) {
        g.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
        continue;
      }
      // A small round one is a square (the same at a few pixels, and far cheaper than a circle); a big one a circle.
      if (p.size * this.zoom < 4) {
        g.fillRect(p.x - p.size * 0.85, p.y - p.size * 0.85, p.size * 1.7, p.size * 1.7);
        continue;
      }
      g.beginPath();
      g.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      g.fill();
    }
    g.globalAlpha = 1;

    g.lineCap = 'round';
    for (const s of this.slashes) {
      const k = s.life / 0.18;
      const dx = Math.cos(s.angle) * s.len;
      const dy = Math.sin(s.angle) * s.len;
      g.strokeStyle = `rgba(255,255,255,${1 - k})`;
      g.lineWidth = 8 * (1 - k) + 1;
      g.beginPath();
      g.moveTo(s.x - dx * (1 - k), s.y - dy * (1 - k));
      g.lineTo(s.x + dx, s.y + dy);
      g.stroke();
    }

    // Each number is written once, outline and all, and stamped from then on (writing it every frame was among the
    // dearest things on the field).
    const m = g.getTransform();
    for (const f of this.floaters) {
      const k = f.life / f.max;
      const pop = k < 0.15 ? 0.6 + (k / 0.15) * 0.4 : 1;
      g.globalAlpha = k > 0.6 ? 1 - (k - 0.6) / 0.4 : 1;
      // Its size on screen follows the Hunters' scale, but never below minTextPx.
      const px = Math.max(this.minTextPx, f.size * this.textScale * this.zoom);
      const c = written(f.text, f.color, Math.round(px * 2) / 2);
      const w = (c.width * pop) / this.zoom;
      const h = (c.height * pop) / this.zoom;
      // On whole pixels once it has popped up, so it stays crisp.
      const x = pop < 1 ? f.x - w / 2 : (Math.round((f.x - w / 2) * m.a + m.e) - m.e) / m.a;
      const y = pop < 1 ? f.y - h / 2 : (Math.round((f.y - h / 2) * m.d + m.f) - m.f) / m.d;
      g.drawImage(c, x, y, w, h);
    }
    g.globalAlpha = 1;
  }
}

/** Numbers and words already written, by text, colour and size: the longest unused canvas is written over for a new one. */
const WRITTEN_MAX = 120;
const writtenAt = new KeptMap<string, HTMLCanvasElement>();
function written(text: string, color: string, px: number): HTMLCanvasElement {
  const key = `${text}|${color}|${px}`;
  let c = writtenAt.get(key);
  if (c) {
    writtenAt.delete(key);
    writtenAt.set(key, c);
    return c;
  }
  if (writtenAt.size >= WRITTEN_MAX) {
    const oldest = writtenAt.keys().next().value!;
    c = writtenAt.get(oldest)!;
    writtenAt.delete(oldest);
  } else c = document.createElement('canvas');
  const g = c.getContext('2d')!;
  const font = canvasFont(px, 700);
  const line = Math.max(2.5, px / 3.2);
  g.font = font;
  c.width = Math.ceil(g.measureText(text).width + line) + 2;
  c.height = Math.ceil(px * 1.3 + line) + 2;
  // (Sizing it cleared its settings.)
  g.font = font;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.lineCap = 'round';
  g.lineWidth = line;
  g.strokeStyle = '#000';
  g.strokeText(text, c.width / 2, c.height / 2);
  g.fillStyle = color;
  g.fillText(text, c.width / 2, c.height / 2);
  writtenAt.set(key, c);
  return c;
}

/** Sizes a canvas to its CSS box at device pixel ratio; returns CSS width/height. */
/** The UI's font (chosen in Settings), also used for text drawn on canvases. */
/** The pixel font for Japanese, Chinese and Korean (see ui/fonts.ts), in every font list after the chosen font. */
export const CJK = "'Pocket CJK'";
let canvasFamily = `'Pixelify Sans', ${CJK}, system-ui, sans-serif`;
let canvasScale = 1;

export function setCanvasFont(family: string, scale = 1): void {
  canvasFamily = family;
  canvasScale = scale;
  writtenAt.clear();
}

/** A canvas font string in the chosen font, sized to match the default font. */
export function canvasFont(px: number, weight = 400): string {
  return `${weight} ${Math.round(px * canvasScale)}px ${canvasFamily}`;
}

/** Where a text may break: after its spaces, or between words and characters where a language writes without them. */
function breakable(text: string): string[] {
  if (!/[\u0e00-\u0e7f\u3040-\u30ff\u3400-\u9fff]/.test(text)) return text.match(/\S+\s*/g) ?? [text];
  const Seg = (Intl as unknown as { Segmenter?: new (l: undefined, o: { granularity: 'word' }) => { segment(t: string): Iterable<{ segment: string }> } }).Segmenter;
  const out: string[] = [];
  for (const piece of Seg ? [...new Seg(undefined, { granularity: 'word' }).segment(text)].map((x) => x.segment) : [...text])
    // Punctuation and spaces stay with what's before them, an opening bracket with what's after.
    if (out.length && (/^[\s\p{P}\p{M}]+$/u.test(piece) && !/^[\p{Ps}\p{Pi}]/u.test(piece) || /[\p{Ps}\p{Pi}]$/u.test(out[out.length - 1]))) out[out.length - 1] += piece;
    else out.push(piece);
  return out;
}

/**
 * Canvas text broken into lines no wider than `max` (a canvas never wraps text itself), as even in length as they
 * come. The font starts at `px` and shrinks, down to 60%, only when a single word is wider than that.
 */
export function wrapCanvasText(g: CanvasRenderingContext2D, text: string, max: number, px: number, font: (px: number) => string): { lines: string[]; px: number } {
  const words = breakable(text);
  const width = (t: string) => g.measureText(t.trimEnd()).width;
  g.font = font(px);
  const widest = Math.max(...words.map(width));
  if (widest > max) g.font = font((px = Math.max(Math.round(px * 0.6), Math.floor((px * max) / widest))));
  const fill = (limit: number) => {
    const lines = [''];
    for (const word of words) {
      const at = lines.length - 1;
      if (lines[at] && width(lines[at] + word) > limit) lines.push(word);
      else lines[at] += word;
    }
    return lines.map((l) => l.trim());
  };
  let lines = fill(max);
  // Narrower while it takes no more lines, so a last word isn't left on a line of its own.
  for (let limit = max * 0.95; lines.length > 1 && limit > max / 3; limit -= max * 0.05) {
    const even = fill(limit);
    if (even.length > lines.length) break;
    lines = even;
  }
  return { lines, px };
}

/** Sizes a canvas to its CSS box at `scale` canvas pixels per CSS pixel (defaults to the device pixel ratio). */
export function fitCanvas(canvas: HTMLCanvasElement, g: CanvasRenderingContext2D, scale?: number, size?: [number, number]): { w: number; h: number } {
  const dpr = scale ?? Math.min(window.devicePixelRatio || 1, 2.5);
  // The CSS size, measured here unless the caller already measured it (measuring after resizing another canvas
  // forces a fresh layout each time).
  const [w, h] = size ?? [canvas.clientWidth, canvas.clientHeight];
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { w, h };
}
