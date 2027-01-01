import { fmt } from '../../core/format';
import { txt } from '../../core/textRegistry';
import { canvasFont } from '../../render/fx';
import { buzz } from '../haptics';
import { sfx } from '../sound';
import { pubArt } from './art';
import type { MinigameApi, MinigameGame } from './shell';
import { L, opGood, R, ROAD_W, StampedeRun, type Op } from './stampedeRun';
import { KeptMap } from '../../render/kept';

/**
 * Norm's Stampede (the Meteor Field), drawn: the road seen from a little behind Norm, so it narrows gently ahead of him
 * (the rules are in stampedeRun.ts). All of it is pack art: the Meteor Field's own rocks, its monsters, Norm's sheet.
 * Anything outlined in red squashes the Norms it touches; the rocks along the rim are only scenery.
 */

export const NS_INTRO =
  '<p><b>Slide</b> your finger to steer Norm. <b>Blue gates</b> split him into more Norms, <b>red gates</b> take some away.</p><p>Anything outlined in <b>red</b> squashes the Norms it touches. Only run into monsters if you have <b>more Norms than their number</b>, and be ready for the Golem at the end of each stretch.</p><p>A gate is 2 points, a pack 5 and a Golem 10. The run ends with your last Norm.</p>';

/** The camera: how far it stands back, and how high (the road's far end is off the top of the screen). */
const BACK = 2300;
const RISE = 1480;
const DUST = { rim: '#77707f', edge: '#08070c', ground: '#453f49' };
const RED = '#ff3b30';
const ROCKS = ['rock2', 'rock6', 'red5'].map((n) => `backgrounds/meteors/${n}`);
const RIM = ['rock3', 'rock4', 'rock5', 'rock7', 'rock13', 'red3', 'red11', 'red15', 'red17'].map((n) => `backgrounds/meteors/${n}`);
/** A sprite sheet: its picture, frame size, frames in a row, the row shown, and the figure's box in a frame. */
interface Sheet {
  art: string;
  frame: number;
  cols: number;
  row: number;
  box: [number, number, number, number];
}
const NORM: Sheet = { art: 'hunters/spaceslime', frame: 64, cols: 8, row: 3, box: [14, 17, 35, 23] };
const MITE: Sheet = { art: 'monsters/rat-mite', frame: 128, cols: 6, row: 0, box: [30, 45, 70, 43] };
const SENTINEL: Sheet = { art: 'monsters/knight-gold', frame: 64, cols: 6, row: 0, box: [10, 14, 44, 30] };
const GOLEM: Sheet = { art: 'monsters/golem-lava', frame: 128, cols: 8, row: 0, box: [37, 24, 53, 52] };
const METEOR: Sheet = { art: 'monsters/meteorite', frame: 72, cols: 4, row: 0, box: [25, 20, 47, 51] };
const AROUND = [[-1, 0], [1, 0], [0, -1], [0, 1], [-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7], [0.7, 0.7]];

/** A picture in flat red, drawn round itself for the outline. */
const reds = new KeptMap<string, HTMLCanvasElement>();
function redOf(path: string, img: HTMLImageElement): HTMLCanvasElement {
  let c = reds.get(path);
  if (!c) {
    c = document.createElement('canvas');
    c.width = img.naturalWidth;
    c.height = img.naturalHeight;
    const g = c.getContext('2d')!;
    g.drawImage(img, 0, 0);
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = RED;
    g.fillRect(0, 0, c.width, c.height);
    reds.set(path, c);
  }
  return c;
}

/** The same random number for the same spot of ground every time. */
const at = (n: number, k: number): number => {
  const v = Math.sin(n * 127.1 + k * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
const sign = (o: Op): string => ({ x: '×', d: '÷', '+': '+', '-': '−' })[o.k] + fmt(o.v);

interface Fx {
  art: 'puff' | 'explosion';
  x: number;
  y: number;
  size: number;
  t: number;
}
const FX_SEC = 0.45;

export function normStampede(api: MinigameApi): MinigameGame {
  const run = new StampedeRun(api.expert);
  let fx: Fx[] = [];
  const pops: Array<{ x: number; y: number; t: number; text: string; color: string }> = [];
  let grab: { x: number; to: number } | null = null;
  let shake = 0;
  let overFor = -1;
  const calm = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Loaded ahead, so nothing pops in on the first stretch.
  for (const p of [NORM, MITE, SENTINEL, GOLEM, METEOR].map((s) => s.art).concat(ROCKS, RIM, ['effects/explosion', 'effects/puff'])) pubArt(p);

  /** Stage pixels per road unit. */
  const u = () => api.W / ROAD_W;
  /** Norm's line, in road units down the stage. */
  const ground = () => (api.H / u()) * 0.8;
  /** A spot on the road, on screen (road units): across, down, and how big things are there. */
  const pj = (x: number, y: number): [number, number, number] => {
    const k = BACK / Math.max(BACK * 0.45, BACK - y);
    return [ROAD_W / 2 + (x - ROAD_W / 2) * k, ground() - RISE + RISE * k, k];
  };

  return {
    tap(x) {
      grab = { x, to: run.x };
      run.to = run.x;
    },
    // Slid, not pointed at: Norm moves as far as the finger does (and a little more), wherever it's held.
    drag(x) {
      if (grab) run.to = grab.to + ((x - grab.x) / u()) * 1.25;
    },
    titleSuffix: () => txt('normStampede.stretch', { n: run.golems + 1 }).toUpperCase(),
    step(dt) {
      for (const f of fx) f.t += dt;
      fx = fx.filter((f) => f.t < FX_SEC);
      for (const p of pops) p.t += dt;
      while (pops.length && pops[0].t > 1) pops.shift();
      shake = Math.max(0, shake - dt);
      if (overFor >= 0) {
        // A moment to see it before the results.
        if ((overFor += dt) > 0.8) api.end();
        return;
      }
      run.step(dt);
      for (const e of run.events) {
        if (e.type === 'gate') {
          pops.push({ x: run.x, y: -40, t: 0, text: sign(e.op), color: e.good ? '#8ff6ea' : '#ff8a7a' });
          sfx(e.good ? 'learn' : 'guardianEscapes');
          buzz();
        } else if (e.type === 'points') {
          const [x, y] = pj(e.x, e.y);
          if (e.golem) {
            sfx('eventWon');
            buzz();
          }
          api.addScore(e.n, x * u(), (y - 60) * u());
        } else if (e.type === 'over') {
          overFor = 0;
          buzz();
        } else if (fx.length < 70) {
          fx.push({ art: e.type === 'boom' ? 'explosion' : 'puff', x: e.x, y: e.y, size: e.size, t: 0 });
          if (e.type === 'boom') shake = e.size > 80 ? 0.18 : 0.1;
        }
      }
      run.events.length = 0;
    },
    draw(g) {
      const vh = api.H / u();
      g.save();
      g.scale(u(), u());
      g.imageSmoothingEnabled = false;
      if (shake > 0 && !calm) g.translate((Math.random() - 0.5) * 5, (Math.random() - 0.5) * 5);

      const shade = (x: number, y: number, w: number) => {
        g.fillStyle = 'rgba(0,0,0,0.35)';
        g.beginPath();
        g.ellipse(x, y, w, w * 0.36, 0, 0, Math.PI * 2);
        g.fill();
      };
      const text = (s: string, x: number, y: number, size: number, color: string) => {
        g.font = canvasFont(Math.round(size * 0.8), 700);
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.lineJoin = 'round';
        g.lineWidth = Math.max(4, size * 0.18);
        g.strokeStyle = '#000';
        g.strokeText(s, x, y);
        g.fillStyle = color;
        g.fillText(s, x, y);
      };
      const sprite = (s: Sheet, frame: number, x: number, y: number, h: number, red = false) => {
        const img = pubArt(s.art);
        if (!img) return;
        const k = h / s.box[3];
        const F = s.frame;
        g.drawImage(red ? redOf(s.art, img) : img, (Math.floor(frame) % s.cols) * F, s.row * F, F, F, x - (s.box[0] + s.box[2] / 2) * k, y - (s.box[1] + s.box[3]) * k, F * k, F * k);
      };
      const quad = (x1: number, x2: number, y1: number, y2: number, color: string) => {
        const a = pj(x1, y1);
        const b = pj(x2, y1);
        const c = pj(x2, y2);
        const d = pj(x1, y2);
        g.fillStyle = color;
        g.beginPath();
        g.moveTo(a[0], a[1]);
        g.lineTo(b[0], b[1]);
        g.lineTo(c[0], c[1]);
        g.lineTo(d[0], d[1]);
        g.fill();
      };

      // ---- The ground: grey dust with a ragged rim, marks and grit, the field's rocks along the edge ----
      const CELL = 36;
      /** The furthest road that shows, and the nearest (below the stage: the canvas runs on under the phone's bar). */
      const top = BACK - (BACK * RISE) / Math.max(1, RISE - ground() - 40);
      const low = 330;
      const n0 = Math.floor((run.scroll - low) / CELL);
      const n1 = Math.ceil((run.scroll - top) / CELL);
      const left = (n: number) => L - 9 - at(n, 1) * 13;
      const right = (n: number) => R + 9 + at(n, 2) * 13;
      const rim = (out: number, color: string) => {
        g.fillStyle = color;
        g.beginPath();
        const corner = (x: number, n: number) => {
          const [a, b] = pj(x, run.scroll - n * CELL);
          g.lineTo(Math.round(a / 2) * 2, b);
        };
        for (let n = n0; n <= n1; n++) {
          corner(left(n) - out, n);
          if (n < n1) corner(left(n + 1) - out, n);
        }
        for (let n = n1; n >= n0; n--) {
          corner(right(n) + out, n);
          if (n > n0) corner(right(n - 1) + out, n);
        }
        g.fill();
      };
      rim(7, DUST.edge);
      rim(4, DUST.rim);
      rim(0, DUST.ground);
      for (let n = n0; n <= n1; n++) {
        const y = run.scroll - n * CELL;
        const k = pj(0, y)[2];
        if (at(n, 9) < 0.32) {
          const x = L + 20 + at(n, 10) * (R - L - 70);
          const w = 26 + at(n, 11) * 30;
          quad(x, x + w, y - 17, y, 'rgba(20,16,26,0.26)');
          quad(x + 5, x + w - 5, y - 3, y, 'rgba(150,140,155,0.18)');
        }
        for (let q = 0; q < 7; q++) {
          const [a, b] = pj(L - 4 + at(n, 20 + q) * (R - L + 8), y - at(n, 30 + q) * CELL);
          const z = Math.ceil(Math.max(1, (q < 2 ? 3.4 : 2.2) * k));
          g.fillStyle = q < 4 ? '#575060' : q < 6 ? '#342f39' : '#6d6676';
          g.fillRect(Math.round(a), Math.round(b), z, z);
        }
      }
      for (let n = n1; n >= n0; n--)
        for (const side of [0, 1]) {
          if (at(n, 40 + side) >= 0.42) continue;
          const [a, b, k] = pj(side ? R + 13 + at(n, 44) * 12 : L - 13 - at(n, 45) * 12, run.scroll - n * CELL);
          const img = pubArt(RIM[Math.floor(at(n, 46 + side) * RIM.length)]);
          if (!img) continue;
          const w = (24 + at(n, 48 + side) * 20) * k;
          const h = (w * img.naturalHeight) / img.naturalWidth;
          shade(a, b, w * 0.5);
          g.drawImage(img, a - w / 2, b - h * 0.85, w, h);
        }

      // ---- What stands on the road, far to near ----
      const things: Array<[number, () => void]> = [];
      const gate = (o: Op, x1: number, x2: number, y: number, missed: boolean) => {
        const good = opGood(o);
        const a = pj(x1, y);
        const b = pj(x2, y);
        const k = a[2];
        const h = 83 * k;
        const t = a[1] - h;
        const w = b[0] - a[0];
        g.globalAlpha = missed ? 0.1 : y > -14 ? Math.max(0.12, 0.7 - y * 0.012) : 1;
        const glass = g.createLinearGradient(0, t, 0, a[1]);
        glass.addColorStop(0, good ? 'rgba(150,245,255,0.5)' : 'rgba(255,170,160,0.52)');
        glass.addColorStop(0.3, good ? 'rgba(38,170,225,0.36)' : 'rgba(226,48,66,0.4)');
        glass.addColorStop(1, good ? 'rgba(38,120,215,0.22)' : 'rgba(190,20,60,0.27)');
        g.fillStyle = 'rgba(0,0,0,0.3)';
        g.fillRect(a[0], a[1] - 2 * k, w, 9 * k);
        g.fillStyle = glass;
        g.fillRect(a[0], t, w, h);
        g.fillStyle = 'rgba(255,255,255,0.5)';
        g.fillRect(a[0], t, w, 5 * k);
        for (const q of [a[0], b[0]]) {
          g.fillStyle = '#000';
          g.fillRect(q - 7 * k, t - 9 * k, 14 * k, h + 14 * k);
          g.fillStyle = good ? '#2a7fae' : '#8f2440';
          g.fillRect(q - 5 * k, t - 7 * k, 10 * k, h + 10 * k);
          g.fillStyle = good ? '#8ff0ff' : '#ff9a90';
          g.fillRect(q - 5 * k, t - 7 * k, 3.5 * k, h + 10 * k);
        }
        // A long number shrinks to its board.
        const label = sign(o);
        text(label, (a[0] + b[0]) / 2, t + h * 0.55, Math.min(59, 270 / Math.max(3, label.length)) * k, '#fff');
        g.globalAlpha = 1;
      };
      const seen = (y: number) => y > top - 60;
      for (const i of run.items) {
        if (i.type === 'gate') {
          if (!seen(i.y)) continue;
          things.push([
            i.y,
            () => {
              gate(i.l, L + 4, ROAD_W / 2 - 5, i.y, !!i.took && i.took !== i.l);
              gate(i.r, ROAD_W / 2 + 5, R - 4, i.y, !!i.took && i.took !== i.r);
            },
          ]);
        } else if (i.type === 'rocks') {
          if (!seen(i.y)) continue;
          for (const r of i.rocks)
            things.push([
              i.y + r.o,
              () => {
                const [x, y, k] = pj(r.x, i.y + r.o);
                const img = pubArt(ROCKS[r.art]);
                if (!img) return;
                const w = r.s * 2.5 * k;
                const h = (w * img.naturalHeight) / img.naturalWidth;
                shade(x, y, w * 0.5);
                const red = redOf(ROCKS[r.art], img);
                for (const [a, b] of AROUND) g.drawImage(red, x - w / 2 + a * 3 * k, y - h * 0.9 + b * 3 * k, w, h);
                g.drawImage(img, x - w / 2, y - h * 0.9, w, h);
              },
            ]);
        } else if (i.type === 'meteors') {
          for (const m of i.list) {
            const y = i.y - m.d;
            if (y < -700 || !seen(y)) continue;
            things.push([
              y,
              () => {
                const [x, b, k] = pj(m.x, y);
                // The ring: where it lands.
                g.strokeStyle = m.h ? 'rgba(255,59,48,0.95)' : 'rgba(255,59,48,0.45)';
                g.lineWidth = 3 * k;
                g.beginPath();
                g.ellipse(x, b, 26 * k, 14 * k, 0, 0, Math.PI * 2);
                g.stroke();
                shade(x, b, (m.h ? 10 + 14 * (1 - m.h) : 24) * k);
                const up = m.h * 520 * k;
                const mx = x + m.h * 70 * k;
                if (m.h) {
                  for (let q = 1; q < 7; q++) {
                    g.globalAlpha = 0.55 - q * 0.075;
                    g.fillStyle = q < 3 ? '#ffe08a' : '#ff8a3c';
                    const w = (26 - q * 3) * k;
                    g.fillRect(mx + q * 3.4 * k - w / 2, b - up - (40 + q * 15) * k, w, 14 * k);
                  }
                  g.globalAlpha = 1;
                } else for (const [p, q] of AROUND) sprite(METEOR, run.t * 10, mx + p * 3 * k, b + 3 * k + q * 3 * k, 58 * k, true);
                sprite(METEOR, run.t * 10, mx, b - up + 3 * k, 58 * k);
              },
            ]);
          }
        } else if (!i.done && seen(i.y)) {
          const beatable = run.n > i.m ? '#fff' : '#ff9a8a';
          if (i.type === 'boss')
            things.push([
              i.y,
              () => {
                const [x, y, k] = pj(i.x, i.y);
                shade(x, y, 92 * k);
                sprite(GOLEM, run.t * 7, x, y + 8 * k, 232 * k);
                const t = y - 250 * k;
                g.fillStyle = '#000';
                g.fillRect(x - 86 * k, t, 172 * k, 14 * k);
                g.fillStyle = '#ff7a3c';
                g.fillRect(x - 83 * k, t + 3 * k, (166 * k * i.m) / i.m0, 8 * k);
                text(fmt(i.m), x, t - 26 * k, 58 * k, beatable);
              },
            ]);
          else {
            const s = i.knight ? SENTINEL : MITE;
            for (let q = 0; q < Math.min(30, i.m); q++) {
              const r = (i.knight ? 13 : 11) * Math.sqrt(q);
              const y = i.y + Math.sin(q * 2.4) * r * 0.9;
              things.push([
                y,
                () => {
                  const [x, b, k] = pj(i.x + Math.cos(q * 2.4) * r, y);
                  shade(x, b, 11 * k);
                  sprite(s, run.t * 8 + q, x, b + 2 * k, (i.knight ? 38 : 36) * k);
                },
              ]);
            }
            things.push([
              i.y + 60,
              () => {
                const [x, y, k] = pj(i.x, i.y);
                text(fmt(i.m), x, y - 92 * k, 48 * k, beatable);
              },
            ]);
          }
        }
      }
      const tall = run.norms.length < 6 ? 36 : 28;
      if (!run.over)
        run.norms.forEach((p, i) =>
          things.push([
            p.y,
            () => {
              const [x, y, k] = pj(p.x, p.y);
              shade(x, y, 11 * k);
              sprite(NORM, run.t * 11 + i * 1.7, x, y + 2 * k, tall * k * (1 + p.b));
            },
          ]),
        );
      for (const f of fx)
        things.push([
          f.y + 4,
          () => {
            const img = pubArt(`effects/${f.art}`);
            if (!img) return;
            const [x, y, k] = pj(f.x, f.y);
            const z = f.size * 1.4 * k;
            g.globalAlpha = f.art === 'puff' ? 0.8 : 1;
            g.drawImage(img, ((f.art === 'puff' ? 0 : 1) + Math.floor((f.t / FX_SEC) * 7.99)) * 72, 0, 72, 72, x - z / 2, y - z * 0.72, z, z);
            g.globalAlpha = 1;
          },
        ]);
      things.sort((a, b) => a[0] - b[0]);
      for (const [, draw] of things) draw();

      // How many Norms, on a little parchment sign over them.
      if (!run.over) {
        const [x, y] = pj(run.x, -run.radius());
        const s = fmt(run.n);
        g.font = canvasFont(26, 700);
        const w = Math.max(54, g.measureText(s).width + 28);
        const ty = Math.max(130, y - 66);
        const cx = Math.max(w / 2 + 6, Math.min(ROAD_W - w / 2 - 6, x));
        g.fillStyle = '#000';
        g.fillRect(cx - w / 2 - 3, ty - 20, w + 6, 38);
        g.fillStyle = '#8a6a43';
        g.fillRect(cx - w / 2, ty - 17, w, 32);
        g.fillStyle = '#ece4cd';
        g.fillRect(cx - w / 2 + 3, ty - 14, w - 6, 26);
        text(s, cx, ty, 31, '#fff');
      }
      for (const p of pops) {
        const [x, y] = pj(p.x, p.y);
        g.globalAlpha = 1 - p.t * p.t;
        text(p.text, Math.max(70, Math.min(ROAD_W - 70, x)), Math.min(vh, y - 90 - p.t * 50), 44, p.color);
        g.globalAlpha = 1;
      }
      g.restore();
    },
  };
}
