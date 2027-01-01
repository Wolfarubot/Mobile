import { drawBursts, drawHunter, drawNine, stepBursts, type Burst } from './art';
import { enemyDef, type EnemyId } from '../../core/balance';
import { txt } from '../../core/textRegistry';
import { canvasFont } from '../../render/fx';
import { monsterSheetImage } from '../../render/sprites';
import { MONSTER_SHEETS, SHEETS, sheetRow } from '../../render/monsterSheets';
import { drawFramedBar, TIMER_COLOR } from '../../render/hudBars';
import { sfx } from '../sound';
import { drawCell, glowAt, onScene } from './scene';
import { TITLE_Y, type MinigameApi, type MinigameGame } from './shell';
import { KeptMap } from '../../render/kept';

/**
 * Reginald's Golem Works (the Jagged Cliffs), after Suika Game, in the smithy: drop parts into the case; two alike that touch are
 * put together into the next one up, from a rivet to a Sky Golem. Each one made scores more than the last. Over when
 * the pile stays above the line, or at the end of the shift (GW_TIME).
 */
export const GW_TIME = 120;
export const GW_INTRO = `<p><b>Drag</b> to move Reginald and <b>let go</b> to drop the part. Two of the same part that touch become the next one up.</p><p>Bigger builds score more, all the way to a <b>Sky Golem</b>. Don't let the pile stay above the line! The shift lasts ${GW_TIME} seconds.</p>`;

/** From smallest to biggest: its size (a share of the case's width), its case's colours and what's inside. */
export const PARTS: Array<{ r: number; rim: string; fill: string; icon?: string; monster?: EnemyId; draw?: 'rivet' }> = [
  { r: 0.044, rim: '#8f98a3', fill: '#c9d1da', draw: 'rivet' },
  { r: 0.06, rim: '#8a5a24', fill: '#e8c48a', icon: 'custom/002' },
  { r: 0.077, rim: '#2e6f8e', fill: '#a8dcee', icon: 'resources3/096' },
  { r: 0.095, rim: '#1d7a5f', fill: '#9fe6c8', icon: 'resources3/084' },
  { r: 0.117, rim: '#5b5f66', fill: '#cfcabb', monster: 'stoneGolem' },
  { r: 0.141, rim: '#9a4a1c', fill: '#f1c79c', monster: 'oreGolem' },
  { r: 0.168, rim: '#2b6fb3', fill: '#c5e6ff', monster: 'golem' },
  { r: 0.197, rim: '#a82a1a', fill: '#ffc0a0', monster: 'meteorGolem' },
  { r: 0.228, rim: '#5b2a94', fill: '#dcc4f7', monster: 'voidGolem' },
  { r: 0.262, rim: '#c08a12', fill: '#fff0b8', monster: 'skyGolem' },
];
/** What a golem is called: the monster's own name. */
const partName = (n: number): string => enemyDef(PARTS[n].monster!).name;
/** What making each one scores. */
export const GW_POINTS = PARTS.map((_, i) => (i * (i + 1)) / 2);

export interface Ball { x: number; y: number; px: number; py: number; vx: number; vy: number; n: number; r: number; a: number; age: number; over: number; gone?: boolean; touch: number }

/** The case and what's in it: soft round bodies, moved a little at a time and pushed apart where they overlap. */
export class Pile {
  balls: Ball[] = [];
  constructor(public w: number, public h: number, private made: (n: number, x: number, y: number) => void) {}
  drop(n: number, x: number, y: number): Ball {
    const r = PARTS[n].r * this.w;
    const b: Ball = { x: Math.max(r, Math.min(this.w - r, x)), y, px: 0, py: 0, vx: 0, vy: 60, n, r, a: 0, age: 0, over: 0, touch: 0 };
    this.balls.push(b);
    return b;
  }
  step(dt: number): void {
    const STEPS = 8;
    const h = dt / STEPS;
    const { w } = this;
    const G = w * 5.2;
    for (let s = 0; s < STEPS; s++) {
      for (const b of this.balls) {
        b.vy += G * h;
        b.px = b.x;
        b.py = b.y;
        b.x += b.vx * h;
        b.y += b.vy * h;
        b.touch = Math.max(0, b.touch - h);
        // A new one grows to its size, so it eases its neighbours aside.
        const full = PARTS[b.n].r * w;
        b.r = Math.min(full, b.r + full * h * 3.5);
      }
      for (let it = 0; it < 3; it++) {
        for (let i = 0; i < this.balls.length; i++) {
          const a = this.balls[i];
          if (a.gone) continue;
          for (let j = i + 1; j < this.balls.length; j++) {
            const b = this.balls[j];
            if (b.gone) continue;
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const min = a.r + b.r;
            const d2 = dx * dx + dy * dy;
            if (d2 >= min * min) continue;
            if (a.n === b.n && a.n < PARTS.length - 1) {
              this.join(a, b);
              break;
            }
            const d = Math.sqrt(d2) || 0.01;
            const push = ((min - d) / d) * 0.85;
            const ma = a.r * a.r;
            const mb = b.r * b.r;
            const fa = mb / (ma + mb);
            a.x -= dx * push * fa;
            a.y -= dy * push * fa;
            b.x += dx * push * (1 - fa);
            b.y += dy * push * (1 - fa);
            a.touch = b.touch = 0.1;
          }
        }
        for (const b of this.balls) {
          if (b.x < b.r) b.x = b.r;
          if (b.x > w - b.r) b.x = w - b.r;
          if (b.y > this.h - b.r) {
            b.y = this.h - b.r;
            b.touch = 0.1;
          }
        }
      }
      const max = w * 3.2;
      for (const b of this.balls) {
        const drag = b.touch ? 0.992 : 0.9995;
        b.vx = Math.max(-max, Math.min(max, ((b.x - b.px) / h) * (b.touch ? 0.985 : 1)));
        b.vy = Math.max(-max, Math.min(max, ((b.y - b.py) / h) * drag));
        // Pushed up out of a squeeze, it doesn't fly.
        if (b.vy < -w * 0.9) b.vy = -w * 0.9;
        if (b.touch && Math.abs(b.vx) > 1.5) b.a += (b.vx / b.r) * h * 0.8;
      }
      this.balls = this.balls.filter((b) => !b.gone);
    }
    for (const b of this.balls) b.age += dt;
  }
  private join(a: Ball, b: Ball): void {
    a.gone = b.gone = true;
    const n = a.n + 1;
    const x = (a.x + b.x) / 2;
    const y = (a.y + b.y) / 2;
    const r = Math.max(a.r, b.r);
    this.balls.push({ x, y, px: x, py: y, vx: (a.vx + b.vx) / 2, vy: Math.min(0, (a.vy + b.vy) / 2), n, r, a: 0, age: 1, over: 0, touch: 0.1 });
    this.made(n, x, y);
  }
}

/** Each part's picture, blown in glass: drawn once at a good size and scaled down. */
const faces = new KeptMap<number, HTMLCanvasElement>();
const FACE = 96;
const mix = (a: string, b: string, t: number) => `rgb(${[1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t)).join(',')})`;
function face(n: number): HTMLCanvasElement | null {
  const had = faces.get(n);
  if (had) return had;
  const p = PARTS[n];
  const c = document.createElement('canvas');
  c.width = c.height = FACE;
  const g = c.getContext('2d')!;
  g.imageSmoothingEnabled = false;
  const R = FACE / 2;
  const u = [8, 6, 5, 4, 4, 3, 3, 3, 3, 3][n];
  // Banded like the glassware: a dark outline, the coloured glass deepening toward its foot, light through the middle.
  for (let y = -R; y < R; y += u)
    for (let x = -R; x < R; x += u) {
      const [mx, my] = [x + u / 2, y + u / 2];
      const d = Math.hypot(mx, my);
      if (d > R - 0.5) continue;
      const lit = Math.hypot(mx + R * 0.12, my + R * 0.2) / R;
      const foot = my / R;
      g.fillStyle = d > R - u ? mix(p.rim, '#0c0810', 0.72) : d > R - u * 2 ? (foot > 0.25 ? mix(p.rim, '#0c0810', 0.25) : p.rim) : lit < 0.5 ? p.fill : lit < 0.72 ? mix(p.fill, p.rim, 0.22) : lit < 0.9 ? mix(p.fill, p.rim, 0.45) : mix(p.fill, p.rim, 0.68);
      g.fillRect(R + x, R + y, u, u);
    }
  const shine = () => {
    // The window's light on the glass, and a glint low on the other side.
    for (let y = -R; y < R; y += u)
      for (let x = -R; x < R; x += u) {
        const [mx, my] = [x + u / 2, y + u / 2];
        const d = Math.hypot(mx, my) / R;
        const a = Math.atan2(my, mx);
        if (d > 0.68 && d < 0.68 + (n < 3 ? 0.17 : 0.11) && a > -2.75 && a < -1.85) g.fillStyle = 'rgba(255,255,255,0.92)';
        else if (d > 0.7 && d < 0.79 && a > 0.55 && a < 1.15) g.fillStyle = 'rgba(255,255,255,0.4)';
        else continue;
        g.fillRect(R + x, R + y, u, u);
      }
  };
  if (p.draw === 'rivet') {
    g.fillStyle = '#4a525c';
    g.fillRect(R - 20, R - 20, 40, 40);
    g.fillStyle = '#7d8894';
    g.fillRect(R - 20, R - 20, 40, 8);
    g.fillStyle = '#2b3038';
    g.fillRect(R - 12, R - 4, 24, 8);
  }
  if (p.icon) {
    const im = new Image();
    im.onload = () => {
      g.imageSmoothingEnabled = false;
      const s = FACE * 0.66;
      g.drawImage(im, R - s / 2, R - s / 2, s, s);
      shine();
    };
    im.src = `${import.meta.env.BASE_URL}icons/${p.icon}.png`;
  }
  const sheet = p.monster && MONSTER_SHEETS[p.monster];
  if (sheet) {
    const img = monsterSheetImage(sheet);
    const sh = SHEETS[sheet];
    if (!img.complete || !img.naturalWidth || !sh) return null;
    const [bx, by, bw, bh] = sh.box;
    const s = Math.min((FACE * 0.78) / bw, (FACE * 0.76) / bh);
    g.drawImage(img, bx, sheetRow(sh, 'D') * sh.frame + by, bw, bh, R - (bw * s) / 2, R - (bh * s) / 2, bw * s, bh * s);
  }
  if (!p.icon) shine();
  faces.set(n, c);
  return c;
}

export function golemWorks(api: MinigameApi): MinigameGame {
  const k = api.k;
  // The case: as wide as the screen allows, down to the floor.
  // Under it, the parts in order; over it, the gantry.
  const strip = 48 * k;
  const room = api.H - 14 * k - strip - (TITLE_Y + 172 * k);
  const W = Math.min(api.W - 34, 420 * k, room * 0.86);
  const H = Math.min(room, W * 1.2);
  const X = (api.W - W) / 2;
  const Y = api.H - 14 * k - strip - H - Math.max(0, room - H) * 0.3;
  const ledge = Y - 56 * k;
  /** The next part, big enough to plan by: top right, from under the Quit button to above Reginald's head. */
  const nextY = api.top + 7;
  const nextH = Math.max(108 * k, Math.min(142 * k, ledge - 60 * k - nextY));
  const nextW = Math.min(118 * k, nextH);
  const nextBox = { x: api.W - nextW - 8, y: nextY, w: nextW, h: nextH };
  /** The title and the time go in what's left beside it. */
  const across = nextBox.x - 24;
  const bursts: Burst[] = [];
  const rings: Array<{ x: number; y: number; r: number; t: number; color: string }> = [];
  let chain = 0;
  let chainT = 0;
  let best = 0;
  let shake = 0;
  const calm = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  /** The smith's hammer: when it last came down, for something made. */
  let struck = -9;
  const sparks: Array<{ x: number; y: number; vx: number; vy: number; t: number }> = [];
  const pile = new Pile(W, H, (n, x, y) => {
    chain = chainT > 0 ? chain + 1 : 1;
    chainT = 0.9;
    api.addScore(GW_POINTS[n], X + x, Y + y);
    rings.push({ x: X + x, y: Y + y, r: PARTS[n].r * W, t: 0, color: PARTS[n].rim });
    if (n >= 4) bursts.push({ key: 'shockwave', x: X + x, y: Y + y, size: PARTS[n].r * W * 3.4, t: 0, dur: 0.4 });
    if (n > best) {
      best = n;
      if (n >= 4) api.pop(api.W / 2, Y + H * 0.3, `${partName(n)}!`, '#ffd76a');
    }
    if (chain === 3 || chain === 5 || chain === 7) api.pop(api.W / 2, Y + 40 * k, txt('golemWorks.chain', { n: chain }), '#9ff0ff');
    shake = Math.min(0.3, n * 0.03);
    if (api.t - struck > 0.45) struck = api.t;
    sfx(n >= 8 ? 'guardianKill' : n >= 4 ? 'explosion' : n >= 2 ? 'craft' : 'block');
  });
  const pick = () => Math.floor(Math.random() * (api.expert ? 5 : 4));
  let now = 0;
  let next = pick();
  let at = W / 2;
  let walk = W / 2;
  let held = false;
  let wait = 0;
  let over = 0;
  let ending = 0;
  const time = () => Math.max(0, (api.expert ? GW_TIME - 20 : GW_TIME) - api.t);
  const line = 0;
  /** Where the smith stands: beside the forge, on the floor behind the gantry. */
  const smithAt = (): [number, number, number] => {
    const [x, y, u] = onScene(api, -56, 128);
    return [x, Math.min(y, ledge - 2 * k), u];
  };
  const hold = (x: number) => {
    const r = PARTS[now].r * W;
    at = Math.max(r, Math.min(W - r, x - X));
  };
  const drop = () => {
    if (wait > 0 || ending) return;
    pile.drop(now, at + (Math.random() - 0.5) * 0.6, -PARTS[now].r * W - 4 * k);
    now = next;
    next = pick();
    wait = 0.42;
    sfx('tab');
  };

  return {
    titleAt: () => ({ x: 12 + across / 2, y: TITLE_Y, w: across }),
    titleSuffix: () => txt('golemWorks.seconds', { n: Math.ceil(time()) }),
    tap(x) {
      held = true;
      hold(x);
    },
    drag(x) {
      if (held) hold(x);
    },
    up() {
      if (held) drop();
      held = false;
    },
    step(dt) {
      wait = Math.max(0, wait - dt);
      chainT = Math.max(0, chainT - dt);
      shake = Math.max(0, shake - dt);
      walk += Math.max(-W * 3.2 * dt, Math.min(W * 3.2 * dt, at - walk));
      hold(X + at);
      if (ending) {
        if ((ending -= dt) <= 0) api.end();
        return;
      }
      pile.step(dt);
      // Anything resting over the top for more than a moment and it's done.
      over = 0;
      for (const b of pile.balls) {
        if (b.y - b.r < line && b.age > 0.9 && b.touch) b.over += dt;
        else b.over = Math.max(0, b.over - dt * 2);
        over = Math.max(over, b.over);
      }
      if (over > 2 || time() <= 0) {
        ending = 1.3;
        api.pop(api.W / 2, Y + H * 0.35, txt(time() <= 0 ? 'golemWorks.shiftOver' : 'golemWorks.overflow'), '#ffd0d0');
        sfx(time() <= 0 ? 'eventWon' : 'guardianEscapes');
      }
      stepBursts(bursts, dt);
      // The hammer meets the anvil a third of a second into the swing.
      if (api.t - struck >= 0.3 && api.t - struck - dt < 0.3) {
        const [ax, ay] = smithAt();
        for (let i = 0; i < 12; i++) sparks.push({ x: ax + 6 * k, y: ay - 26 * k, vx: (Math.random() - 0.5) * 260 * k, vy: -(60 + Math.random() * 170) * k, t: 0 });
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i];
        p.t += dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 620 * k * dt;
        if (p.t > 0.55) sparks.splice(i, 1);
      }
      for (let i = rings.length - 1; i >= 0; i--) if ((rings[i].t += dt) > 0.35) rings.splice(i, 1);
    },
    draw(g) {
      g.save();
      if (shake && !calm) g.translate(Math.sin(api.t * 90) * shake * 12 * k, 0);
      g.imageSmoothingEnabled = false;
      const u = Math.max(2, Math.round(3 * k));
      // The smithy at work: the forge roaring, torches on the walls, the smith at the anvil.
      const beat = Math.floor(api.t * 8) % 6;
      const [fx, fy, au] = onScene(api, 0, 88);
      drawCell(g, 'smithy-forge', 48, 64, beat, 0, fx, fy, au);
      glowAt(g, fx, fy + 14 * au, (62 + 5 * Math.sin(api.t * 9)) * au, '255,160,60', 0.34 + 0.05 * Math.sin(api.t * 13));
      for (const side of [-91, 91]) {
        const [tx, ty] = onScene(api, side, 81);
        drawCell(g, 'smithy/torch', 48, 48, 1, (beat + (side > 0 ? 3 : 0)) % 6, tx, ty, au, 18, 24);
      }
      {
        const [sx2, sy2] = smithAt();
        const since = api.t - struck;
        const f = since < 0.55 ? Math.min(5, Math.floor(since * 11)) : Math.floor(api.t * 5) % 6;
        drawCell(g, 'smithy/smith', 48, 48, f, since < 0.55 ? 0 : 1, sx2, sy2, au, 24, 47);
      }
      for (const p of sparks) {
        g.globalAlpha = 1 - p.t / 0.55;
        g.fillStyle = p.t < 0.18 ? '#fff3c0' : '#ffb03a';
        g.fillRect(Math.round(p.x), Math.round(p.y), Math.max(2, 3 * k), Math.max(2, 3 * k));
      }
      g.globalAlpha = 1;

      // The case: smoked glass in a frame of oak and iron, the workshop floor showing through.
      g.fillStyle = 'rgba(22,16,20,0.74)';
      g.fillRect(X, Y, W, H);
      const heat = g.createLinearGradient(0, Y + H, 0, Y + H * 0.45);
      heat.addColorStop(0, 'rgba(255,130,40,0.20)');
      heat.addColorStop(1, 'rgba(255,130,40,0)');
      g.fillStyle = heat;
      g.fillRect(X, Y + H * 0.45, W, H * 0.55);
      g.save();
      g.beginPath();
      g.rect(X, Y, W, H);
      g.clip();
      g.fillStyle = 'rgba(255,255,255,0.045)';
      for (const [at2, wide] of [[0.1, 0.13], [0.27, 0.04], [0.74, 0.09]]) {
        g.beginPath();
        g.moveTo(X + W * (at2 + 0.3), Y);
        g.lineTo(X + W * (at2 + 0.3 + wide), Y);
        g.lineTo(X + W * (at2 + wide - 0.22), Y + H);
        g.lineTo(X + W * (at2 - 0.22), Y + H);
        g.fill();
      }
      g.restore();
      const oak = (x: number, y: number, w: number, h: number, up: boolean) => {
        g.fillStyle = '#21130c';
        g.fillRect(x, y, w, h);
        g.fillStyle = '#7a4a2c';
        g.fillRect(x + u, y + u, w - u * 2, h - u * 2);
        g.fillStyle = '#a56a40';
        up ? g.fillRect(x + u, y + u, u, h - u * 2) : g.fillRect(x + u, y + u, w - u * 2, u);
        g.fillStyle = '#5d3520';
        up ? g.fillRect(x + w - u * 2, y + u, u, h - u * 2) : g.fillRect(x + u, y + h - u * 2, w - u * 2, u);
      };
      /** An iron band round a beam, with its rivets. */
      const iron = (x: number, y: number, w: number, h: number) => {
        g.fillStyle = '#15161c';
        g.fillRect(x - u, y, w + u * 2, h);
        g.fillStyle = '#565d6d';
        g.fillRect(x, y + u, w, h - u * 2);
        g.fillStyle = '#8b95a8';
        g.fillRect(x, y + u, w, u);
        g.fillStyle = '#c4cddd';
        g.fillRect(x + u, y + h / 2, u, u);
        g.fillRect(x + w - u * 2, y + h / 2, u, u);
      };
      oak(X - u * 6, Y + H, W + u * 12, u * 6, false);
      for (const x of [X - u * 6, X + W]) {
        oak(x, Y - 10 * k, u * 6, H + 10 * k + u, true);
        for (const at2 of [0.02, 0.35, 0.68]) iron(x, Y + H * at2, u * 6, u * 5);
        iron(x, Y + H - u, u * 6, u * 7);
      }

      // The line it mustn't stay above, redder the longer it has.
      const warn = Math.min(1, over / 2);
      g.fillStyle = warn > 0.1 ? `rgba(255,70,60,${0.6 + 0.4 * Math.sin(api.t * 18)})` : 'rgba(255,120,100,0.6)';
      for (let x = 0; x < W; x += u * 6) g.fillRect(X + x, Y + line, Math.min(u * 4, W - x), u);

      for (const b of pile.balls) {
        const f = face(b.n);
        const pop = b.over > 0.3 ? Math.sin(api.t * 40) * k : 0;
        g.save();
        g.translate(X + b.x + pop, Y + b.y);
        g.rotate(b.a);
        const d = b.r * 2 + 1;
        if (f) g.drawImage(f, -d / 2, -d / 2, d, d);
        else {
          g.fillStyle = PARTS[b.n].fill;
          g.beginPath();
          g.arc(0, 0, b.r, 0, 7);
          g.fill();
        }
        g.restore();
      }
      for (const r of rings) {
        g.globalAlpha = 1 - r.t / 0.35;
        g.strokeStyle = '#fff6d8';
        g.lineWidth = u * 1.5;
        g.beginPath();
        g.arc(r.x, r.y, r.r * (1 + r.t * 1.6), 0, 7);
        g.stroke();
      }
      g.globalAlpha = 1;
      drawBursts(g, bursts);

      // The gantry over it: a beam Reginald walks along, holding the part out over the case.
      oak(X - u * 8, ledge, W + u * 16, u * 5, false);
      iron(X - u * 7, ledge - u, u * 5, u * 7);
      iron(X + W + u * 2, ledge - u, u * 5, u * 7);
      const moving = Math.abs(at - walk) > 2;
      const hx = X + walk;
      const n = now;
      const r = PARTS[n].r * W;
      const hy = Y - Math.max(r + 4 * k, 20 * k);
      if (!ending) {
        // Where it would fall.
        g.fillStyle = 'rgba(255,255,255,0.22)';
        let stop = H;
        for (const b of pile.balls) {
          const dx = b.x - walk;
          const m = b.r + r;
          if (Math.abs(dx) < m) stop = Math.min(stop, b.y - Math.sqrt(m * m - dx * dx) + r);
        }
        for (let y = hy + r + 8 * k; y < Y + stop - 4 * k; y += 14 * k) g.fillRect(Math.round(hx - u / 2), y, u, 7 * k);
        g.strokeStyle = '#2a2c36';
        g.lineWidth = u * 1.4;
        g.beginPath();
        g.moveTo(hx, ledge + u * 5);
        g.lineTo(hx, hy - r);
        g.stroke();
        const f = face(n);
        const s = wait > 0 ? 1 - wait / 0.42 : 1;
        if (f && s > 0) g.drawImage(f, hx - r * s, hy - r * s, r * 2 * s, r * 2 * s);
      }
      // What's next: behind him, if he walks that far on a short screen.
      if (!drawNine(g, 'ui/panel', nextBox.x, nextBox.y, nextBox.w, nextBox.h, 5, 2)) g.fillRect(nextBox.x, nextBox.y, nextBox.w, nextBox.h);
      const mid = nextBox.x + nextBox.w / 2;
      const label = Math.round(Math.min(24 * k, nextBox.h * 0.2));
      g.font = canvasFont(label, 700);
      const wide = g.measureText(txt('golemWorks.next')).width;
      if (wide > nextBox.w - 16) g.font = canvasFont(Math.floor((label * (nextBox.w - 16)) / wide), 700);
      g.textAlign = 'center';
      g.lineWidth = 4;
      g.lineJoin = 'round';
      g.strokeStyle = '#000';
      g.fillStyle = '#fff';
      g.strokeText(txt('golemWorks.next'), mid, nextBox.y + 6 * k + label * 0.9);
      g.fillText(txt('golemWorks.next'), mid, nextBox.y + 6 * k + label * 0.9);
      const nf = face(next);
      const below = nextBox.y + 6 * k + label * 1.1;
      const nr = Math.min(nextBox.w - 18 * k, nextBox.y + nextBox.h - 9 * k - below) / 2;
      if (nf) g.drawImage(nf, Math.round(mid - nr), Math.round(below + nr - nr), Math.round(nr * 2), Math.round(nr * 2));
      drawHunter(g, 'artificer', hx, ledge + u, 56 * k, api.t, moving ? (at < walk ? 1 : 2) : 0);
      // The parts from smallest to biggest, the ones made so far lit.
      const each = (W + u * 6) / PARTS.length;
      const sy = Y + H + u * 7 + strip * 0.5;
      oak(X - u * 5, sy - strip * 0.46, W + u * 10, strip * 0.92, false);
      g.fillStyle = 'rgba(18,12,14,0.72)';
      g.fillRect(X - u * 3, sy - strip * 0.46 + u * 2, W + u * 6, strip * 0.92 - u * 4);
      for (let i = 0; i < PARTS.length; i++) {
        const f = face(i);
        const q = each * (0.3 + 0.017 * i);
        g.globalAlpha = i <= Math.max(best, 3) ? 1 : 0.4;
        if (f) g.drawImage(f, X - u * 3 + each * (i + 0.5) - q, sy - q, q * 2, q * 2);
      }
      g.globalAlpha = 1;
      const nw = Math.floor(Math.min(across, 300) / 2);
      drawFramedBar(g, Math.round(12 + across / 2 - nw), TITLE_Y + 14, 2, nw, 7, time() / (api.expert ? GW_TIME - 20 : GW_TIME), time() < 15 ? '#ff6a6a' : TIMER_COLOR);
      if (api.t < 6 && !pile.balls.length) {
        g.font = canvasFont(Math.round(22 * k), 700);
        g.lineWidth = 5;
        g.strokeStyle = '#000';
        g.fillStyle = '#fff';
        g.strokeText(txt('golemWorks.drag'), api.W / 2, Y + H * 0.42);
        g.fillText(txt('golemWorks.drag'), api.W / 2, Y + H * 0.42);
      }
      g.restore();
      for (let i = 0; i < PARTS.length; i++) face(i);
    },
  };
}
