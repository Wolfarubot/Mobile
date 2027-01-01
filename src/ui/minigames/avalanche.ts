import { pubArt } from './art';
import { hash } from './iceLand';
import { KeptMap } from '../../render/kept';

/**
 * The avalanche: one churning mass of snow, not a row of piles. Billows well up out of it, grow as they roll to the
 * front and are drawn under, all lit from the same side and painted back to front, so each one's bright crown sits in
 * the shade of the one behind. What it's torn up tumbles along half buried, and a mist of powder runs ahead.
 * Everything here is in art pixels, scaled up at the end.
 */
const TONES = ['#ffffff', '#eef7f9', '#d3e5ec', '#b0cbda', '#8aacc4', '#678bab'];
const MASS = '#9fbdd0';
const LINE = '#27456b';
const TORN = [
  { art: 'stones3', s: 0.9 },
  { art: 'trees13', s: 0.8 },
  { art: 'ruins15', s: 0.9 },
  { art: 'trees44', s: 0.75 },
  { art: 'stones4', s: 0.9 },
];
const KINDS = 4;
const billows = new KeptMap<number, HTMLCanvasElement>();
/** A billow of radius `r`: a lumpy ball in flat tones, brightest at its crown. */
function billow(r: number, kind: number): HTMLCanvasElement {
  const id = r * KINDS + kind;
  const had = billows.get(id);
  if (had) return had;
  const S = r * 2 + 5;
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const g = c.getContext('2d')!;
  // A few knobs on its surface, each catching the light in its own right.
  const knobs = [[0, 0, r]];
  for (let i = 0; i < (r > 6 ? 6 : 3); i++) {
    const a = hash(i + 3, kind + 1) * Math.PI * 2;
    const d = r * (0.35 + 0.35 * hash(kind + 9, i));
    knobs.push([Math.cos(a) * d, Math.sin(a) * d * 0.85, r * (0.38 + 0.22 * hash(i, kind + 5))]);
  }
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      const [px, py] = [x - S / 2 + 0.5, y - S / 2 + 0.5];
      let top = -1;
      let light = 0;
      for (const [kx, ky, kr] of knobs) {
        const [nx, ny] = [(px - kx) / kr, (py - ky) / kr];
        const q = 1 - nx * nx - ny * ny;
        if (q <= 0) continue;
        const nz = Math.sqrt(q);
        if (nz * kr <= top - (kr === r ? 0 : r * 0.62)) continue;
        top = nz * kr + (kr === r ? 0 : r * 0.62);
        // The whole billow's roundness matters more than each knob's.
        light = (kr === r ? 0 : 0.45) * (-0.3 * nx - 0.78 * ny + 0.45 * nz) + (kr === r ? 1 : 0.55) * (-0.3 * (px / r) - 0.78 * (py / r) + 0.45 * Math.sqrt(Math.max(0, 1 - (px * px + py * py) / (r * r))));
      }
      if (top < 0) continue;
      light += ((x + y) % 2) * 0.05;
      g.fillStyle = TONES[light > 0.74 ? 0 : light > 0.52 ? 1 : light > 0.26 ? 2 : light > -0.04 ? 3 : light > -0.36 ? 4 : 5];
      g.fillRect(x, y, 1, 1);
    }
  billows.set(id, c);
  return c;
}

/** The same billow's outline, filled: the shade it throws. */
const shades = new KeptMap<number, HTMLCanvasElement>();
function shade(r: number, kind: number): HTMLCanvasElement {
  const id = r * KINDS + kind;
  let c = shades.get(id);
  if (!c) {
    const b = billow(r, kind);
    c = document.createElement('canvas');
    c.width = b.width;
    c.height = b.height;
    const g = c.getContext('2d')!;
    g.drawImage(b, 0, 0);
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = '#4d7499';
    g.fillRect(0, 0, c.width, c.height);
    shades.set(id, c);
  }
  return c;
}

/** Where it's put together, and its outline: made the first time there's one to draw. */
let mass: HTMLCanvasElement;
let rim: HTMLCanvasElement;

/** Draws it with its front at `edge` (screen pixels down), `px` screen pixels to the art pixel. */
export function drawAvalanche(g: CanvasRenderingContext2D, width: number, edge: number, px: number, t: number): void {
  const W = Math.ceil(width / px) + 2;
  const E = Math.round(edge / px);
  const H = Math.max(1, E + 26);
  if (H < 4) return;

  // Its shadow falls ahead of it.
  const dark = g.createLinearGradient(0, edge, 0, edge + 46 * px);
  dark.addColorStop(0, 'rgba(16,32,62,0.6)');
  dark.addColorStop(1, 'rgba(29,51,85,0)');
  g.fillStyle = dark;
  g.fillRect(0, edge - 20 * px, width, 66 * px);

  mass ??= document.createElement('canvas');
  rim ??= document.createElement('canvas');
  for (const c of [mass, rim]) {
    if (c.width < W) c.width = W;
    if (c.height < H) c.height = H + 60;
    c.getContext('2d')!.clearRect(0, 0, c.width, c.height);
  }
  const m = mass.getContext('2d')!;
  /** How far tongues of it surge ahead of the rest, or hang back. */
  const surge = (x: number) => 6 * Math.sin(x * 0.045 + t * 0.9) + 4 * Math.sin(x * 0.11 - t * 1.7) + 2 * Math.sin(x * 0.27 + t * 2.9) - 3;
  m.imageSmoothingEnabled = false;
  m.fillStyle = MASS;
  m.fillRect(0, 0, W, Math.max(0, E - 26));

  // The billows, each column rolling in its own time.
  const DEEP = Math.min(E + 24, 118);
  const ROWS = Math.max(4, Math.round(DEEP / 10));
  const STEP = 14;
  const bits: Array<{ d: number; draw: () => void }> = [];
  for (let c = -1; c * STEP < W + STEP; c++)
    for (let n = 0; n < ROWS; n++) {
      const life = t * (30 / DEEP) * (0.85 + 0.3 * hash(c, 77)) + n / ROWS + hash(c, 5);
      const turn = Math.floor(life);
      const p = life - turn;
      const big = 8 + 13 * hash(c * 7 + n, turn) ** 1.6;
      const r = Math.round(Math.min(1, 0.35 + p * 1.6) * (p > 0.92 ? 1 - (p - 0.92) * 5 : 1) * big);
      if (r < 2) continue;
      const x = c * STEP + (hash(turn, c * 3 + n) - 0.5) * 12 + Math.sin(t * 2.2 + c + n) * 1.5;
      const d = (1 - p) * DEEP;
      const y = E - d - r * 0.4 + surge(x) * Math.max(0, 1 - d / 70) + Math.sin(t * 5 + c * 1.7) * 1.2;
      const kind = Math.floor(hash(turn + n, c) * KINDS);
      bits.push({ d, draw: () => {
          const b = billow(r, kind);
          const [bx, by] = [Math.round(x - b.width / 2), Math.round(y - b.height / 2)];
          // The shade it throws on what's behind it.
          m.globalAlpha = 0.32;
          m.drawImage(shade(r, kind), bx, by - Math.max(1, Math.round(r / 7)));
          m.globalAlpha = 1;
          m.drawImage(b, bx, by);
        } });
    }
  // Torn up on the way, rolling over in it.
  TORN.forEach(({ art, s }, i) => {
    const life = t * 0.24 + i * 0.37;
    const turn = Math.floor(life);
    const p = life - turn;
    const img = pubArt(`minigames/ice/${art}`);
    if (!img) return;
    const d = (1 - p) * Math.min(DEEP, 60) + 4;
    const x = (0.08 + 0.84 * hash(i + 2, turn)) * W;
    const lean = Math.round((t * (i % 2 ? 2.4 : -2.4) + i) / (Math.PI / 6)) * (Math.PI / 6);
    bits.push({
      d: d + 3,
      draw: () => {
        const grown = Math.min(1, p * 5) * s;
        m.save();
        m.translate(Math.round(x), Math.round(E + surge(x) - d - 13 - Math.abs(Math.sin(t * 3 + i)) * 4));
        m.rotate(lean);
        m.drawImage(img, (-img.naturalWidth * grown) / 2, (-img.naturalHeight * grown) / 2, img.naturalWidth * grown, img.naturalHeight * grown);
        m.restore();
      },
    });
  });
  bits.sort((a, b) => b.d - a.d).forEach((b) => b.draw());
  // Its underside is in its own shadow, and higher up it's lost in its own powder.
  const under = m.createLinearGradient(0, E - 16, 0, E + 12);
  under.addColorStop(0, 'rgba(64,104,146,0)');
  under.addColorStop(1, 'rgba(64,104,146,0.6)');
  m.globalCompositeOperation = 'source-atop';
  m.fillStyle = under;
  m.fillRect(0, E - 16, W, 44);
  m.globalCompositeOperation = 'source-over';
  const from = E - DEEP + 14;
  const haze = m.createLinearGradient(0, from, 0, E - 24);
  haze.addColorStop(0, 'rgba(159,189,208,1)');
  haze.addColorStop(0.5, 'rgba(159,189,208,0.55)');
  haze.addColorStop(1, 'rgba(159,189,208,0)');
  if (E - 24 > from) {
    m.fillStyle = haze;
    m.fillRect(0, 0, W, Math.max(0, E - 24));
  }

  // Powder running ahead, then one line round the whole front, then the snow itself.
  for (let i = 0; i < 18; i++) {
    const life = t * 0.8 + hash(i, 21);
    const p = life - Math.floor(life);
    const x = hash(i, Math.floor(life)) * W;
    const rad = (9 + 15 * p) * px;
    const [cx, cy] = [x * px, (E + surge(x) + 1 + p * 13) * px];
    const mist = g.createRadialGradient(cx, cy, 0, cx, cy, rad);
    mist.addColorStop(0, `rgba(236,246,250,${0.62 * Math.sin(Math.PI * Math.min(1, p + 0.15))})`);
    mist.addColorStop(1, 'rgba(236,246,250,0)');
    g.fillStyle = mist;
    g.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);
  }
  const q = rim.getContext('2d')!;
  q.drawImage(mass, 0, 0);
  q.globalCompositeOperation = 'source-in';
  q.fillStyle = LINE;
  q.fillRect(0, 0, rim.width, rim.height);
  q.globalCompositeOperation = 'source-over';
  for (const [a, b] of [[0, 1], [1, 0], [-1, 0]]) g.drawImage(rim, 0, 0, W, H, a * px, b * px, W * px, H * px);
  g.drawImage(mass, 0, 0, W, H, 0, 0, W * px, H * px);

  // Clods thrown clear, bouncing on ahead, and spray.
  for (let i = 0; i < 7; i++) {
    const life = t * (0.75 + 0.3 * hash(i, 3)) + hash(i, 31);
    const p = life - Math.floor(life);
    const x = hash(i + 4, Math.floor(life)) * W + (hash(Math.floor(life), i) - 0.5) * 22 * p;
    const y = E + surge(x) + 4 + p * 30;
    const hop = Math.abs(Math.sin(p * Math.PI * 2.5)) * 9 * (1 - p);
    const b = billow(Math.max(2, Math.round((3 + 3.5 * hash(i, 71)) * (1 - p * 0.5))), i % KINDS);
    g.fillStyle = 'rgba(29,51,85,0.35)';
    g.fillRect(Math.round(x - b.width * 0.3) * px, Math.round(y + b.height * 0.25) * px, Math.round(b.width * 0.6) * px, 2 * px);
    g.globalAlpha = p > 0.75 ? (1 - p) * 4 : 1;
    g.drawImage(b, Math.round(x - b.width / 2) * px, Math.round(y - hop - b.height / 2) * px, b.width * px, b.height * px);
    g.globalAlpha = 1;
  }
  for (let i = 0; i < 34; i++) {
    const life = t * 1.5 + hash(i, 9);
    const p = life - Math.floor(life);
    const s = p < 0.5 ? 2 : 1;
    g.fillStyle = i % 3 ? '#ffffff' : '#cfe3ec';
    g.fillRect(Math.round(hash(i, Math.floor(life)) * W) * px, Math.round(E + 2 + p * 24 - Math.sin(p * 3.1) * 15) * px, s * px, s * px);
  }
}
