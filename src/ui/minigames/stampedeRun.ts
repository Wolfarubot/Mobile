/**
 * Norm's Stampede, the run itself (no drawing: see normStampede.ts, and tests/stampede.test.ts plays it by itself).
 * Norm runs up a road of asteroid dust. Gates come in pairs and multiply, add to, divide or take from his crowd; rocks
 * and landed meteorites squash the Norms they touch; packs of monsters trade one for one; and a Meteor Golem blocks the
 * road at the end of each stretch. It ends with the last Norm.
 *
 * The road is ROAD_W wide units across; `y` runs down it, 0 where Norm is, negative ahead of him.
 */
export const ROAD_W = 400;
export const L = 34;
export const R = ROAD_W - 34;
/** How far ahead things are placed. */
const FAR = 2700;
/** The most Norms drawn (and hit) one by one; past it each stands for his share of the crowd. */
export const SHOWN = 110;

/** Points: 3 stars (60) come about 45 seconds into a decent run; the rest is for the leaderboard. */
export const STAMPEDE_POINTS = { gate: 2, pack: 5, golem: 10 };

export type Op = { k: 'x' | 'd' | '+' | '-'; v: number };
export interface Rock {
  x: number;
  o: number;
  s: number;
  art: number;
}
export interface Meteor {
  x: number;
  /** How far behind the shower's front it comes down. */
  d: number;
  /** Height: 1 up in the sky, 0 landed. */
  h: number;
}
export type Item = { y: number; done?: boolean } & (
  | { type: 'gate'; l: Op; r: Op; took?: Op }
  | { type: 'rocks'; gap: number; width: number; rocks: Rock[] }
  | { type: 'meteors'; list: Meteor[] }
  | { type: 'pack' | 'boss'; m: number; m0: number; x: number; knight: boolean; acc: number; rate: number }
);
type Foe = Extract<Item, { type: 'pack' | 'boss' }>;
export interface NormAt {
  x: number;
  y: number;
  /** Just split off: a moment bigger. */
  b: number;
}
export type StampedeEvent =
  | { type: 'gate'; op: Op; good: boolean }
  | { type: 'points'; n: number; x: number; y: number; golem?: boolean }
  | { type: 'puff' | 'boom'; x: number; y: number; size: number }
  | { type: 'over' };

const isGood = (o: Op): boolean => o.k === 'x' || o.k === '+';
export const opGood = isGood;
export const applyOp = (n: number, o: Op): number => Math.max(1, Math.min(1e30, o.k === 'x' ? n * o.v : o.k === 'd' ? Math.floor(n / o.v) : o.k === '+' ? n + o.v : n - o.v));
/** Two significant figures, so a gate's number reads at a glance. */
const two = (n: number): number => {
  if (n < 100) return Math.round(n);
  const e = 10 ** (Math.floor(Math.log10(n)) - 1);
  return Math.round(n / e) * e;
};

export class StampedeRun {
  t = 0;
  n = 1;
  best = 1;
  norms: NormAt[] = [{ x: ROAD_W / 2, y: 0, b: 0 }];
  x = ROAD_W / 2;
  /** Where he's heading. */
  to = ROAD_W / 2;
  items: Item[] = [];
  golems = 0;
  scroll = 0;
  fight: Foe | null = null;
  over = false;
  events: StampedeEvent[] = [];
  private wave = 0;
  private queue: Array<{ gap: number; make: () => Item }> = [];
  private edge = -520;
  private fill = 0;

  constructor(
    private expert = false,
    private rng: () => number = Math.random,
  ) {
    this.ahead();
  }

  /** How far apart the crowd spreads, and its radius. */
  private spread(): number {
    return Math.max(5.4, 8.6 - this.norms.length * 0.03);
  }
  radius(): number {
    return this.spread() * Math.sqrt(this.norms.length) + 8;
  }

  /** How many Norms a decent run will have by the time it reaches what's being placed now. */
  private expected(): number {
    let n = this.n;
    for (const i of this.items) {
      if (i.done) continue;
      if (i.type === 'gate') n = Math.max(applyOp(n, i.l), applyOp(n, i.r));
      else if (i.type === 'rocks') n *= 0.93;
      else if (i.type === 'meteors') n *= 0.94;
      else if (i.type === 'pack') n = i.m < n * 0.6 ? n - i.m * 0.6 : n;
      else n = Math.max(4, n - i.m);
    }
    return Math.max(1, n);
  }

  private pick<T>(xs: T[]): T {
    return xs[Math.floor(this.rng() * xs.length)];
  }

  private gate(kind: 'first' | 'good' | 'bad' | 'mix'): Item {
    const r = this.rng;
    const e = Math.max(this.expected(), 4);
    let a: Op;
    let b: Op;
    if (kind === 'first') {
      a = { k: '+', v: 9 };
      b = { k: 'x', v: 3 };
    } else if (kind === 'good') {
      a = { k: 'x', v: 2 };
      b = { k: '+', v: Math.max(6, e * (0.75 + r() * 0.7)) };
    } else if (kind === 'bad') {
      a = { k: 'd', v: 2 };
      b = { k: '-', v: Math.max(3, e * (0.25 + r() * 0.5)) };
    } else {
      a = r() < 0.5 ? { k: 'x', v: 2 } : { k: '+', v: Math.max(8, e * 0.7) };
      b = r() < 0.5 ? { k: 'd', v: this.pick([2, 3]) } : { k: '-', v: Math.max(4, e * 0.4) };
    }
    for (const o of [a, b]) if (o.k === '+' || o.k === '-') o.v = two(o.v);
    return r() < 0.5 ? { type: 'gate', y: 0, l: a, r: b } : { type: 'gate', y: 0, l: b, r: a };
  }

  private foe(type: 'pack' | 'boss', m: number, x: number, knight = false): Item {
    return { type, y: 0, m, m0: m, x, knight, acc: 0, rate: 0 };
  }

  /** The next stretch: gates and trouble, then its Golem. */
  private stretch(): void {
    const w = this.wave++;
    const r = this.rng;
    const mid: Array<'mix' | 'good' | 'bad' | 'rocks' | 'pack' | 'meteors'> = ['mix', 'rocks', 'good', 'pack', 'meteors', 'mix', 'good', 'rocks', 'pack', 'mix'];
    if (w > 0) mid.splice(4, 0, 'bad');
    if (w > 1) mid.splice(7, 0, 'meteors');
    this.queue.push({ gap: w ? 230 : 330, make: () => this.gate(w ? 'good' : 'first') });
    for (const k of mid)
      this.queue.push({
        gap: k === 'meteors' ? 190 : k === 'rocks' ? 200 : 215,
        make: () => {
          if (k === 'rocks') {
            const gap = L + 60 + r() * (R - L - 120);
            const width = Math.max(this.expert ? 116 : 124, (this.expert ? 160 : 172) - w * 10);
            const rocks: Rock[] = [];
            for (let x = L + 16; x < R; x += 33) if (Math.abs(x - gap) > width / 2) rocks.push({ x, art: Math.floor(r() * 3), o: (r() - 0.5) * 26, s: 20 + r() * 4 });
            return { type: 'rocks', y: 0, gap, width, rocks };
          }
          if (k === 'pack') {
            const share = w > 0 && r() < 0.25 ? 1.15 : 0.2 + r() * 0.2 + Math.min(0.4, w * 0.03);
            return this.foe('pack', Math.max(4, Math.round(Math.max(this.expected(), 4) * share)), r() < 0.5 ? L + 76 : R - 76, r() < 0.35 + 0.1 * w);
          }
          if (k === 'meteors') return { type: 'meteors', y: 0, list: Array.from({ length: 3 + Math.min(4, w) + (this.expert ? 1 : 0) }, (_, i) => ({ x: L + 22 + r() * (R - L - 44), d: i * 85, h: 1 })) };
          return this.gate(k);
        },
      });
    // The Golem: a number that climbs slowly of its own, or a share of the crowd that grows a little each stretch, but
    // never out of reach of a decent run.
    this.queue.push({
      gap: 300,
      make: () => {
        const e = this.expected();
        const share = Math.min(0.6, 0.16 + w * 0.03) + (this.expert ? 0.12 : 0);
        return this.foe('boss', Math.max(5, Math.round(Math.min(e * 0.8, Math.max(16 * 1.8 ** w, e * share)))), ROAD_W / 2);
      },
    });
  }

  /** Places things up to FAR ahead. */
  private ahead(): void {
    while (this.edge > -FAR) {
      if (this.queue.length < 2) this.stretch();
      const { gap, make } = this.queue.shift()!;
      const it = make();
      it.y = this.edge;
      this.items.push(it);
      // (A shower takes up road of its own: the next thing waits until it's over.)
      this.edge -= gap * 1.55 + (it.type === 'meteors' ? Math.max(0, it.list.length * 85 - 120) : 0);
    }
  }

  private setCount(n: number): void {
    this.n = Math.max(0, Math.round(n));
    this.best = Math.max(this.best, this.n);
    const show = Math.min(SHOWN, this.n);
    while (this.norms.length > show) {
      const p = this.norms.pop()!;
      this.events.push({ type: 'puff', x: p.x, y: p.y, size: 20 });
    }
    while (this.norms.length < show) {
      const p = this.norms.length ? this.pick(this.norms) : { x: this.x, y: 0 };
      this.norms.push({ x: p.x + (this.rng() - 0.5) * 8, y: p.y + (this.rng() - 0.5) * 8, b: 0.35 });
    }
  }

  /** A Norm squashed: he stood for his share of the crowd. */
  private squash(i: number): void {
    const p = this.norms[i];
    this.events.push({ type: 'puff', x: p.x, y: p.y, size: 24 });
    const share = Math.max(1, Math.round(this.n / this.norms.length));
    this.norms.splice(i, 1);
    this.n = this.norms.length ? Math.max(this.norms.length, this.n - share) : this.n - share;
    if (this.n <= 0) this.finish();
    else if (!this.norms.length) this.norms.push({ x: p.x, y: p.y, b: 0 });
  }

  private finish(): void {
    if (this.over) return;
    this.n = 0;
    this.over = true;
    this.fight = null;
    this.events.push({ type: 'over' });
  }

  step(dt: number): void {
    if (this.over) return;
    this.t += dt;
    const edge = Math.min(34, this.radius() * 0.75);
    this.to = Math.max(L + edge, Math.min(R - edge, this.to));
    const d = this.to - this.x;
    this.x += Math.sign(d) * Math.min(Math.abs(d), 620 * dt);
    const v = this.fight ? 0 : (250 + this.golems * 28) * (this.expert ? 1.2 : 1);
    this.scroll += v * dt;
    const gap = this.spread();
    this.norms.forEach((p, i) => {
      const a = i * 2.39996;
      const r = gap * Math.sqrt(i);
      const k = Math.min(1, dt * (11 - i * 0.03));
      p.x += (Math.max(L + 6, Math.min(R - 6, this.x + Math.cos(a) * r)) - p.x) * k;
      p.y += (Math.sin(a) * r - (this.fight ? 14 : 0) - p.y) * k;
      p.b = Math.max(0, p.b - dt);
    });
    // The ones left split again to fill the gaps.
    this.fill = Math.min(6, this.fill + dt * 70);
    while (this.fill >= 1 && this.norms.length < Math.min(SHOWN, this.n)) {
      this.fill--;
      const p = this.pick(this.norms);
      this.norms.push({ x: p.x + (this.rng() - 0.5) * 8, y: p.y + 6, b: 0.2 });
    }
    this.edge += v * dt;
    this.ahead();
    const hit = (x: number, y: number, r: number, squeeze = 1): void => {
      for (let i = this.norms.length - 1; i >= 0; i--) {
        const p = this.norms[i];
        if (p && !this.over && Math.hypot(p.x - x, (p.y - y) * squeeze) < r) this.squash(i);
      }
    };
    for (const it of this.items) {
      it.y += v * dt;
      if (it.done || this.over) continue;
      if (it.type === 'gate' && it.y >= -14) {
        it.done = true;
        const op = this.x < ROAD_W / 2 ? it.l : it.r;
        it.took = op;
        this.setCount(applyOp(this.n, op));
        this.events.push({ type: 'gate', op, good: isGood(op) }, { type: 'points', n: STAMPEDE_POINTS.gate, x: this.x, y: 0 });
      } else if (it.type === 'rocks') {
        if (Math.abs(it.y) < 130) for (const k of it.rocks) hit(k.x, it.y + k.o, k.s * 0.82, 1.15);
      } else if (it.type === 'meteors') {
        for (const m of it.list) {
          const y = it.y - m.d;
          if (m.h > 0 && -y < 620) {
            m.h = Math.max(0, (-y - 170) / 450);
            if (!m.h) this.events.push({ type: 'boom', x: m.x, y, size: 90 });
          }
          if (!m.h && Math.abs(y) < 130) hit(m.x, y, 22);
        }
      } else if ((it.type === 'pack' || it.type === 'boss') && !this.fight && it.y < 20 && it.y >= -this.radius() - (it.type === 'boss' ? 40 : 26)) {
        if (it.type === 'boss' || Math.abs(this.x - it.x) < this.radius() * 0.7 + 44) {
          this.fight = it;
          it.rate = Math.max(9, Math.min(it.m, this.n) / (it.type === 'boss' ? 1.6 : 0.75));
        }
      }
    }
    this.trade(dt);
    this.items = this.items.filter((i) => i.y - (i.type === 'meteors' ? i.list.length * 85 : 0) < 260);
  }

  /** A fight: the crowd and the monsters go down one for one. */
  private trade(dt: number): void {
    const f = this.fight;
    if (!f) return;
    f.acc += f.rate * dt;
    const k = Math.min(Math.floor(f.acc), f.m, this.n);
    if (k > 0) {
      f.acc -= k;
      f.m -= k;
      this.setCount(this.n - k);
      if (this.rng() < 0.8) this.events.push({ type: 'boom', x: f.x + (this.rng() - 0.5) * 90, y: f.y + 14 + this.rng() * 20, size: 40 });
    }
    if (f.m <= 0) {
      f.done = true;
      this.fight = null;
      const golem = f.type === 'boss';
      if (golem) {
        this.golems++;
        for (let i = 0; i < 6; i++) this.events.push({ type: 'boom', x: f.x + (this.rng() - 0.5) * 90, y: f.y + (this.rng() - 0.5) * 70, size: 60 });
      }
      this.events.push({ type: 'points', n: golem ? STAMPEDE_POINTS.golem : STAMPEDE_POINTS.pack, x: f.x, y: f.y, golem });
    }
    if (this.n <= 0) this.finish();
  }

  /** A fair player's steering, for the tests: the better gate, the gap, beatable packs, away from meteorites. */
  steer(skill = 1): void {
    const next = this.items.filter((i) => !i.done && i.y - (i.type === 'meteors' ? i.list.length * 85 : 0) < 20).sort((a, b) => b.y - a.y)[0];
    if (!next || -next.y > 260 + 340 * skill) return;
    if (next.type === 'gate') this.to = applyOp(this.n, next.l) >= applyOp(this.n, next.r) ? ROAD_W * 0.3 : ROAD_W * 0.7;
    else if (next.type === 'rocks') this.to = next.gap;
    else if (next.type === 'pack') this.to = this.n > next.m * 1.4 ? next.x : ROAD_W - next.x;
    else if (next.type === 'meteors') {
      let best = -Infinity;
      for (let x = L + 30; x < R - 20; x += 30) {
        let d = 999;
        for (const m of next.list) if (next.y - m.d > -340 && next.y - m.d < 30) d = Math.min(d, Math.abs(m.x - x));
        const v = d - Math.abs(x - this.x) * 0.1;
        if (v > best) {
          best = v;
          this.to = x;
        }
      }
    }
  }
}
