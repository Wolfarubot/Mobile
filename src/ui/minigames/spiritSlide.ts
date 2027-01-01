import { drawArt, drawBursts, drawHunter, pubArt, stepBursts, type Burst } from './art';
import { txt } from '../../core/textRegistry';
import { canvasFont } from '../../render/fx';
import { monsterSheetImage } from '../../render/sprites';
import { SHEETS, sheetRow } from '../../render/monsterSheets';
import { pixelShadow } from '../../render/pixelShadow';
import { sfx } from '../sound';
import { A, hash, iceRow, scenery, STANDS } from './iceLand';
import { drawAvalanche } from './avalanche';
import { glowAt } from './scene';
import { TITLE_Y, type MinigameApi, type MinigameGame } from './shell';
import { wipes } from '../../render/kept';

/**
 * Lilith's Spirit Slide (the Frozen Peaks), after Tomb of the Mask: down the mountain over sheet ice, an avalanche
 * behind. A swipe sends Lilith sliding that way until something stops them. Soul lights along the way are a point
 * each, beasts frozen in the ice (down side passages) five for the spirit let out of them. Ice thorns, prowling slimes, thin ice that gives way when
 * stood on too long and the avalanche each cost a heart.
 */
export const SS_INTRO = `<p><b>Swipe</b> to send Lilith sliding across the ice. They only stop when something blocks the way, and you can turn as soon as they do.</p><p>Soul lights are 1 point. Break open <b>beasts frozen in ice</b> to free their spirits for 5. Keep off the thorns and the slimes, don't linger on cracked ice, and stay ahead of the <b>avalanche</b>.</p>`;

export const COLS = 7;
export type Cell = { open: boolean; light?: boolean; spirit?: boolean; spike?: boolean; crack?: number };
type Dir = [number, number];
interface Prowler { row: number; a: number; b: number; x: number; v: number }

/**
 * The slope: rows made as they're needed. A route is laid first (slide, stop, turn, slide...), each stop with rock
 * behind it, so there's always a way down; then side passages are cut into the rock on the other side of its stops.
 * Going back out of a side passage carries you on along the route, so none can trap you.
 */
export class Slope {
  rows = new Map<number, Cell[]>();
  prowlers: Prowler[] = [];
  /** Where the route has got to. */
  c = 3;
  r = 1;
  private must = new Map<string, boolean>();
  constructor(private hard: number, private rnd: () => number = Math.random) {
    for (let r = -9; r <= 0; r++) this.row(r);
    this.open(3, 0);
    this.open(3, 1);
    this.wall(3, 2);
    while (this.r < 26) this.grow();
  }
  row(r: number): Cell[] {
    let x = this.rows.get(r);
    if (!x) this.rows.set(r, (x = Array.from({ length: COLS }, () => ({ open: false }))));
    return x;
  }
  at(c: number, r: number): Cell | null {
    return c < 0 || c >= COLS ? null : this.row(r)[c];
  }
  private open(c: number, r: number): void {
    this.row(r)[c].open = true;
    this.must.set(`${c},${r}`, true);
  }
  private wall(c: number, r: number): void {
    if (c >= 0 && c < COLS) this.must.set(`${c},${r}`, false);
  }
  /** Whether a cell can still be rock (or `open`). */
  private can(c: number, r: number, open: boolean): boolean {
    if (c < 0 || c >= COLS) return !open;
    const m = this.must.get(`${c},${r}`);
    return m === undefined || m === open;
  }
  /** One leg: across from the stop, then down to the next. */
  grow(): void {
    const { rnd } = this;
    const int = (a: number, b: number) => a + Math.floor(rnd() * (b - a + 1));
    for (let tries = 0; tries < 60; tries++) {
      const to = int(0, COLS - 1);
      const d = Math.sign(to - this.c);
      if (!d) continue;
      const down = this.r + int(2, 5);
      if (!this.can(to + d, this.r, false) || !this.can(to, down + 1, false)) continue;
      let ok = true;
      for (let c = this.c; c !== to + d; c += d) ok &&= this.can(c, this.r, true);
      for (let r = this.r; r <= down; r++) ok &&= this.can(to, r, true);
      if (!ok) continue;
      const lvl = this.r / 40 + this.hard;
      for (let c = this.c; c !== to + d; c += d) {
        this.open(c, this.r);
        if (c !== this.c) this.row(this.r)[c].light = true;
      }
      for (let r = this.r + 1; r <= down; r++) {
        this.open(to, r);
        this.row(r)[to].light = true;
      }
      this.wall(to + d, this.r);
      this.wall(to, down + 1);
      // The other way from the stop: a side passage with a spirit at its end, or with spikes, or rock.
      const back = this.c - d;
      let end = this.c;
      const len = int(1, 3);
      while (Math.abs(end - this.c) < len && end - d >= 0 && end - d < COLS && this.must.get(`${end - d},${this.r}`) === undefined) end -= d;
      if (end !== this.c && rnd() < 0.62 && this.can(end - d, this.r, false)) {
        for (let c = back; c !== end - d; c -= d) this.open(c, this.r);
        this.wall(end - d, this.r);
        const cell = this.row(this.r)[end];
        if (rnd() < Math.min(0.5, 0.12 + lvl * 0.12)) cell.spike = true;
        else cell.spirit = true;
      }
      // A slime's run crossing the way down: slip past while it's at the far end. (Never along the route itself, where
      // there'd be no getting by.)
      if (down - this.r >= 4 && this.r > 8 && rnd() < Math.min(0.85, 0.35 + lvl * 0.13)) {
        const row = this.r + 2;
        const free = (c: number) => c >= 0 && c < COLS && this.must.get(`${c},${row}`) === undefined;
        let a = to;
        let b = to;
        while (to - a < 2 && free(a - 1)) a--;
        while (b - to < 2 && free(b + 1)) b++;
        if (b - a >= 2 && this.can(a - 1, row, false) && this.can(b + 1, row, false)) {
          for (let c = a; c <= b; c++) this.open(c, row);
          this.wall(a - 1, row);
          this.wall(b + 1, row);
          this.prowlers.push({ row, a, b, x: rnd() < 0.5 ? a : b, v: 2 + rnd() + Math.min(2, lvl * 0.3) });
        }
      }
      if (this.r > 5 && rnd() < Math.min(0.55, 0.12 + lvl * 0.1)) this.row(down)[to].crack = 0;
      this.c = to;
      this.r = down;
      return;
    }
    // Boxed in (rare): straight on down.
    this.must.delete(`${this.c},${this.r + 1}`);
    this.open(this.c, ++this.r);
    this.wall(this.c, this.r + 1);
  }
  /** Where a slide from here ends. */
  slide(c: number, r: number, [dc, dr]: Dir): [number, number] {
    for (let i = 0; i < 40; i++) {
      if (dr < 0 && r + dr < 0) break;
      const n = this.at(c + dc, r + dr);
      if (!n?.open) break;
      c += dc;
      r += dr;
      if (n.spike) break;
    }
    return [c, r];
  }
}

export function spiritSlide(api: MinigameApi): MinigameGame {
  const slope = new Slope(api.expert ? 1.6 : 0);
  const cell = () => Math.min(api.W / (COLS + 1), 62 * api.k);
  const left = () => (api.W - COLS * cell()) / 2;
  let x = 3;
  let y = 1;
  let from: [number, number] = [3, 1];
  let to: [number, number] = [3, 1];
  let dir: Dir = [0, 1];
  let moving = false;
  let next: Dir | null = null;
  let cam = 0;
  /** The avalanche's front, in rows. */
  let snow = -7;
  let started = false;
  let safe = 0;
  let deep = 0;
  let start: { x: number; y: number } | null = null;
  const bursts: Burst[] = [];
  const freed: Array<{ x: number; y: number; t: number }> = [];
  const trail: Array<{ x: number; y: number; t: number }> = [];
  const flakes = Array.from({ length: 34 }, () => ({ x: Math.random(), y: Math.random(), s: 1 + Math.floor(Math.random() * 3), v: 0.05 + Math.random() * 0.1 }));

  /** The ground's rows, drawn once each, and what stands where on the snow. */
  const ground = new Map<number, HTMLCanvasElement>();
  let painted = wipes;
  const stands = new Map<string, string | null>();
  const standAt = (c: number, r: number): string | null => {
    const key = `${c},${r}`;
    const had = stands.get(key);
    if (had !== undefined) return had;
    const rock = (a: number, b: number) => !slope.at(a, b)?.open;
    // Crowded, but never so tall or wide it hides the way.
    const up = rock(c, r - 1) ? (rock(c, r - 2) ? 100 : 66) : 38;
    const wide = (rock(c - 1, r) ? 20 : 0) + (rock(c + 1, r) ? 20 : 0) + 36;
    let pick: string | null = null;
    const q = hash(c * 3 + 1, r * 5 + 2);
    if (q < 0.56) {
      const n = Math.floor(hash(c + 40, r) * STANDS.length);
      for (let i = 0; i < STANDS.length && !pick; i++) {
        const name = STANDS[(n + i * 7) % STANDS.length];
        // Not the same thing twice side by side.
        if ([[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1]].some(([a, b]) => stands.get(`${c + a},${r + b}`) === name)) continue;
        const img = pubArt(name);
        if (!img) return null;
        if (img.naturalWidth <= wide && img.naturalHeight <= up) pick = name;
      }
    }
    stands.set(key, pick);
    return pick;
  };

  const sx = (c: number) => left() + (c + 0.5) * cell();
  const sy = (r: number) => (r - cam + 0.5) * cell();
  const hurt = (why: string) => {
    if (safe > 0) return false;
    safe = 1.6;
    sfx('stunned');
    api.loseLife(sx(x), sy(y));
    api.pop(sx(x), sy(y) - cell() * 0.7, why, '#ffd0d0');
    return true;
  };
  const go = (d: Dir) => {
    const [c, r] = slope.slide(Math.round(x), Math.round(y), d);
    if (c === Math.round(x) && r === Math.round(y)) return void (dir = d);
    started = true;
    from = [Math.round(x), Math.round(y)];
    x = from[0];
    y = from[1];
    to = [c, r];
    dir = d;
    moving = true;
    sfx('meleeSwing');
  };
  const swipe = (d: Dir) => (moving ? (next = d) : go(d));
  const pass = (c: number, r: number) => {
    const at = slope.at(c, r);
    if (!at) return;
    if (at.light) {
      at.light = false;
      api.addScore(1, sx(c), sy(r));
      bursts.push({ key: 'iceburst', x: sx(c), y: sy(r), size: cell() * 0.7, t: 0, dur: 0.25 });
    }
    if (at.spirit) {
      at.spirit = false;
      freed.push({ x: c, y: r, t: 0 });
      api.addScore(5, sx(c), sy(r));
      bursts.push({ key: 'iceburst', x: sx(c), y: sy(r), size: cell() * 1.7, t: 0, dur: 0.4 });
      sfx('magicFrost');
    }
  };

  return {
    titleSuffix: () => txt('spiritSlide.metres', { n: Math.max(0, Math.round(deep) * 2) }),
    tap: (px, py) => void (start = { x: px, y: py }),
    drag(px, py) {
      if (!start) return;
      const dx = px - start.x;
      const dy = py - start.y;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 22 * api.k) return;
      const d: Dir = Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)];
      // One swipe, one slide; the finger can stay down and turn for the next.
      start = { x: px, y: py };
      if (!moving || d[0] !== dir[0] || d[1] !== dir[1]) swipe(d);
    },
    up: () => void (start = null),
    step(dt) {
      safe = Math.max(0, safe - dt);
      if (moving) {
        let go2 = 19 * dt;
        while (go2 > 0 && moving) {
          const d = Math.min(go2, 0.25);
          go2 -= d;
          x += dir[0] * d;
          y += dir[1] * d;
          if ((to[0] - x) * dir[0] + (to[1] - y) * dir[1] <= 0) {
            [x, y] = to;
            moving = false;
          }
          pass(Math.round(x), Math.round(y));
        }
        trail.push({ x, y, t: 0 });
        if (!moving) {
          const at = slope.at(to[0], to[1])!;
          bursts.push({ key: 'puff', x: sx(x + dir[0] * 0.4), y: sy(y + dir[1] * 0.4), size: cell() * 0.8, t: 0, dur: 0.3 });
          if (at.spike) {
            hurt(txt('spiritSlide.thorns'));
            // Thrown back to where they came from.
            next = null;
            dir = [-dir[0], -dir[1]];
            to = from;
            from = [Math.round(x), Math.round(y)];
            moving = true;
          } else if (next) {
            const n = next;
            next = null;
            go(n);
          }
        }
      } else {
        const at = slope.at(Math.round(x), Math.round(y))!;
        if (at.crack !== undefined && started) {
          const was = at.crack;
          at.crack += dt / (api.expert ? 0.75 : 1.1);
          if (Math.floor(was * 3) < Math.floor(at.crack * 3)) sfx('block');
          if (at.crack >= 1) {
            at.crack = 0;
            bursts.push({ key: 'iceburst', x: sx(x), y: sy(y), size: cell() * 1.8, t: 0, dur: 0.4 });
            hurt(txt('spiritSlide.thinIce'));
          }
        }
      }
      for (const p of slope.prowlers) {
        p.x += p.v * dt;
        if (p.x > p.b) ((p.x = p.b), (p.v = -Math.abs(p.v)));
        if (p.x < p.a) ((p.x = p.a), (p.v = Math.abs(p.v)));
        if (Math.abs(p.row - y) < 0.55 && Math.abs(p.x - x) < 0.62) hurt(txt('spiritSlide.ouch'));
      }
      deep = Math.max(deep, y - 1);
      while (slope.r < y + 26) slope.grow();
      if (started) {
        // Quicker the farther down, and never so far behind it's forgotten.
        const v = (api.expert ? 1.75 : 1.15) + Math.min(3, api.t * 0.02);
        snow = Math.max(snow + v * dt, y - 9);
        if (snow > y - 0.35) {
          if (hurt(txt('spiritSlide.avalanche'))) sfx('explosion');
          snow = y - 4.5;
        }
      }
      cam += (y - (api.floor / cell()) * 0.42 - cam) * Math.min(1, dt * 7);
      for (const r of slope.rows.keys()) if (r < y - 24) slope.rows.delete(r);
      for (const r of ground.keys()) if (r < y - 24) ground.delete(r);
      if (stands.size > 900) stands.clear();
      slope.prowlers = slope.prowlers.filter((p) => p.row > y - 20);
      stepBursts(bursts, dt);
      for (const l of [freed, trail] as Array<Array<{ t: number }>>)
        for (let i = l.length - 1; i >= 0; i--) if ((l[i].t += dt) > (l === trail ? 0.28 : 1.2)) l.splice(i, 1);
    },
    draw(g) {
      const C = cell();
      const L = left();
      g.imageSmoothingEnabled = false;
      const r0 = Math.floor(cam) - 1;
      const r1 = Math.ceil(cam + api.H / C) + 1;
      const px = C / A;
      for (let r = r0; r <= r1; r++) {
        if (painted !== wipes) {
          painted = wipes; // wiped by the phone (kept.ts): drawn again
          ground.clear();
        }
        let pic = ground.get(r) ?? null;
        if (!pic && (pic = iceRow(slope, COLS, r))) ground.set(r, pic);
        const top = Math.round((r - cam) * C);
        if (pic) g.drawImage(pic, Math.round(L - C), top, Math.round((COLS + 2) * C), Math.round((r + 1 - cam) * C) - top);
      }
      for (let r = r0; r <= r1; r++)
        for (let c = 0; c < COLS; c++) {
          const at = slope.at(c, r)!;
          if (!at.open) continue;
          const [X, Y] = [sx(c), sy(r)];
          // Something vast lies frozen under the ice.
          if (at.crack === undefined && hash(c + 11, r + 3) < 0.13) drawArt(g, `minigames/ice/tentacle${1 + Math.floor(hash(r, c + 5) * 12)}`, X, Y + C * 0.12, C * 0.62, 0, 0.5);
          if (at.crack !== undefined) {
            const n = at.crack > 0.66 ? 3 : at.crack > 0.33 ? 2 : 1;
            const img = pubArt(`minigames/ice/crack${n}`);
            if (img) g.drawImage(img, X - (img.naturalWidth * px * 1.15) / 2, Y - (img.naturalHeight * px * 1.15) / 2, img.naturalWidth * px * 1.15, img.naturalHeight * px * 1.15);
          }
          if (at.light) {
            // A soul light: a little diamond, breathing.
            const q = Math.max(1, Math.round(px));
            const big = 4 + (Math.sin(api.t * 5 + c + r) > 0.3 ? 1 : 0);
            glowAt(g, X, Y, C * 0.42, '190,255,235', 0.75);
            for (const [rad, color] of [[big + 1, '#12305a'], [big, '#7df2d6'], [big - 2, '#ffffff']] as const) {
              g.fillStyle = color;
              for (let d = -rad; d <= rad; d++) g.fillRect(Math.round(X) - (rad - Math.abs(d)) * q, Math.round(Y) + d * q, ((rad - Math.abs(d)) * 2 + 1) * q, q);
            }
          }
        }
      const things: Array<{ y: number; draw: () => void }> = [];
      const stand = (name: string, X: number, Y: number, s: number, far = false) => {
        const img = far ? scenery(name) : pubArt(name);
        if (!img) return;
        const [w, h] = img instanceof HTMLImageElement ? [img.naturalWidth, img.naturalHeight] : [img.width, img.height];
        g.drawImage(img, Math.round(X - (w * s) / 2), Math.round(Y - h * s), w * s, h * s);
      };
      for (let r = r0; r <= r1 + 2; r++)
        for (let c = -1; c <= COLS; c++) {
          const at = slope.at(c, r);
          const X = sx(c);
          const Y = sy(r) + C * 0.42;
          if (!at?.open) {
            const name = standAt(c, r);
            if (name) things.push({ y: Y, draw: () => stand(name, X + (hash(r, c) - 0.5) * C * 0.2, Y, px, true) });
          } else if (at.spike)
            things.push({ y: Y, draw: () => {
              glowAt(g, X, Y - C * 0.35, C * 0.62, '255,40,70', 0.4 + 0.12 * Math.sin(api.t * 4));
              stand('minigames/ice/thorns', X, Y + C * 0.06, px * 0.95);
            } });
          else if (at.spirit)
            things.push({ y: Y, draw: () => {
              glowAt(g, X, Y - C * 0.4, C * (0.95 + 0.1 * Math.sin(api.t * 3 + r)), '235,255,255', 0.75);
              stand(hash(c, r) < 0.5 ? 'minigames/ice/bear' : 'minigames/ice/boar', X, Y + C * 0.08, px * 0.86);
              ghost(g, X, Y - C * 0.42, C * 0.5, api.t, 0.4 + 0.25 * Math.sin(api.t * 3 + r));
            } });
        }
      const slime = monsterSheetImage('slime-shadow');
      const sh = SHEETS['slime-shadow'];
      if (slime.complete && slime.naturalWidth && sh)
        for (const p of slope.prowlers) things.push({ y: sy(p.row) + C * 0.3, draw: () => {
          const row = sheetRow(sh, p.v > 0 ? 'R' : 'L');
          const s = (C * 0.72) / sh.box[2];
          pixelShadow(g, sx(p.x), sy(p.row) + C * 0.28, C * 0.3, C * 0.1, 0.35);
          g.drawImage(slime, (Math.floor(api.t * 9) % sh.cols) * sh.frame, row * sh.frame, sh.frame, sh.frame, sx(p.x) - (sh.box[0] + sh.box[2] / 2) * s, sy(p.row) + C * 0.32 - (sh.box[1] + sh.box[3]) * s, sh.frame * s, sh.frame * s);
        } });
      for (const p of trail) {
        g.globalAlpha = 0.5 * (1 - p.t / 0.28);
        g.fillStyle = '#eafaff';
        const w = C * 0.5 * (1 - p.t / 0.28);
        g.fillRect(sx(p.x) - w / 2, sy(p.y) - w / 2 + C * 0.1, w, w);
      }
      g.globalAlpha = 1;
      if (safe <= 0 || Math.floor(api.t * 14) % 2) things.push({ y: sy(y) + C * 0.41, draw: () => {
        pixelShadow(g, sx(x), sy(y) + C * 0.36, C * 0.26, C * 0.09, 0.35);
        drawHunter(g, 'haunter', sx(x), sy(y) + C * 0.4, C * 0.98, api.t, dir[0] < 0 ? 1 : dir[0] > 0 ? 2 : dir[1] < 0 ? 3 : 0, moving ? 2 : undefined);
      } });
      things.sort((a, b) => a.y - b.y).forEach((t) => t.draw());
      for (const f of freed) ghost(g, sx(f.x) + Math.sin(f.t * 7) * C * 0.15, sy(f.y) - f.t * C * 2, C * 0.8, api.t, 1 - f.t / 1.2);
      drawBursts(g, bursts);
      // The avalanche: a rolling wall of snow from above.
      const edge = (snow - cam + 0.5) * C;
      if (edge > -C) drawAvalanche(g, api.W, edge, px, api.t);
      g.fillStyle = '#ffffff';
      for (const f of flakes) {
        g.globalAlpha = 0.7;
        g.fillRect(((f.x + Math.sin(api.t + f.y * 9) * 0.02) * api.W) | 0, (((f.y + api.t * f.v - cam * 0.05) % 1) + 1) % 1 * api.H | 0, f.s, f.s);
      }
      g.globalAlpha = 1;
      // The score and title need something dark behind them over all that snow.
      const top = g.createLinearGradient(0, 0, 0, TITLE_Y + 40);
      top.addColorStop(0, 'rgba(14,34,58,0.75)');
      top.addColorStop(0.7, 'rgba(14,34,58,0.5)');
      top.addColorStop(1, 'rgba(14,34,58,0)');
      g.fillStyle = top;
      g.fillRect(0, 0, api.W, TITLE_Y + 40);
      if (!started) {
        g.font = canvasFont(Math.round(24 * api.k), 700);
        g.textAlign = 'center';
        g.lineWidth = 5;
        g.lineJoin = 'round';
        g.strokeStyle = '#0c2036';
        g.fillStyle = '#fff';
        g.strokeText(txt('spiritSlide.swipe'), api.W / 2, sy(y) - C * 1.1);
        g.fillText(txt('spiritSlide.swipe'), api.W / 2, sy(y) - C * 1.1);
      }
    },
  };
}

function ghost(g: CanvasRenderingContext2D, x: number, y: number, h: number, t: number, alpha: number): void {
  const img = monsterSheetImage('ghost-pale');
  const sh = SHEETS['ghost-pale'];
  if (!img.complete || !img.naturalWidth || !sh) return;
  const s = h / sh.box[3];
  g.save();
  g.globalAlpha = Math.max(0, alpha);
  g.drawImage(img, (Math.floor(t * 7) % sh.cols) * sh.frame, sheetRow(sh, 'D') * sh.frame, sh.frame, sh.frame, x - (sh.box[0] + sh.box[2] / 2) * s, y - (sh.box[1] + sh.box[3] / 2) * s, sh.frame * s, sh.frame * s);
  g.restore();
}
