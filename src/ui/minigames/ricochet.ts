import { drawBursts, drawEffect, drawHunter, pubArt, stepBursts, type Burst } from './art';
import { txt } from '../../core/textRegistry';
import { canvasFont } from '../../render/fx';
import { pixelShadow } from '../../render/pixelShadow';
import { drawFramedBar, TIMER_COLOR } from '../../render/hudBars';
import { sfx } from '../sound';
import { ART_W, drawAura, drawCell, glowAt, onScene } from './scene';
import { notch, TITLE_Y, type MinigameApi, type MinigameGame } from './shell';
import { KeptMap } from '../../render/kept';

/**
 * Wilhelm's Ricochet (the Shadowy Depths), after Peggle: a hundred beholders in a glowing cave, a nest of them at a
 * time. Drag to aim, let go to shoot: the bullet flies through beholders and glances off crystals, rocks, the walls
 * and sleeping ones (which it wakes). The first of a shot is worth 1, the next 2, and so on. Fiery ones burst, taking
 * those nearby with them; golden ones give a bullet back; a rune stone splits the bullet in three. A nest cleared
 * earns more bullets. The last nest has their mother in it. Over when the bullets run out, or the beholders.
 */
export const RC_EYES = 100;
export const RC_BULLETS = 8;
/** Eyes in each nest: all hundred, over five of them. */
export const RC_NESTS = [12, 16, 20, 24, 28];
export const RC_INTRO = `<p><b>Drag</b> to aim and <b>let go</b> to shoot. Bullets go <b>through anything bright</b> and <b>bounce off blue-grey stone</b>: rocks, walls and sleeping beholders. Each beholder in the same shot is worth one more than the last: 1, 2, 3...</p><p><b>Fiery</b> ones burst and take out those around them. <b>Golden</b> ones give a bullet back. A green <b>rune stone</b> splits your bullet in three. Sleeping ones turn to stone: a hit wakes them.</p><p>You have ${RC_BULLETS} bullets, and more for each nest you clear. Can you get all ${RC_EYES}?</p>`;

const RIFLE = 'weapons5/030';
/**
 * What bullets glance off, and how big. Everything a bullet bounces off (these, the walls, sleeping beholders) is the
 * same blue-grey stone, and everything it goes through is brightly coloured with a light line round it.
 */
const BLOCKS: Array<{ art: string; r: number }> = [
  { art: 'rock-gold', r: 30 },
  { art: 'rock-gold2', r: 25 },
  { art: 'rock-green', r: 31 },
  { art: 'rock-green2', r: 25 },
  { art: 'rock-pink', r: 31 },
  { art: 'rock-shell', r: 23 },
];
/** In the painted cave (art pixels): how far in the rock comes at the sides, and where the back wall's foot is. */
const RIM = 10;
const FOOT = 58;
/** The glow round what's in your sights, and round what the bullet will glance off. */
const SIGHTED = '70,240,255';
const GLANCED = '205,225,255';
type Kind = 'plain' | 'fire' | 'gold' | 'rune' | 'mother';
interface Block { x: number; y: number; r: number; art: string; shake: number }
interface Eye { x: number; y: number; r: number; kind: Kind; shut: boolean; dead: number; at: number; vx: number; home: number; woke: number; /** The mother's, before she falls. */ hp: number; hurt: number }
interface Bullet { x: number; y: number; dx: number; dy: number; left: number; ghost: boolean }

const rand = (a: number, b: number) => a + Math.random() * (b - a);
/** A picture cut to what's drawn in it. */
const cuts = new KeptMap<string, HTMLCanvasElement>();
function cut(path: string): HTMLCanvasElement | null {
  const had = cuts.get(path);
  if (had) return had;
  const img = pubArt(path);
  if (!img) return null;
  const c = document.createElement('canvas');
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  const g = c.getContext('2d', { willReadFrequently: true })!;
  g.drawImage(img, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height).data;
  let [x0, y0, x1, y1] = [c.width, c.height, 0, 0];
  for (let y = 0; y < c.height; y++)
    for (let x = 0; x < c.width; x++)
      if (d[(y * c.width + x) * 4 + 3] > 60) [x0, y0, x1, y1] = [Math.min(x0, x), Math.min(y0, y), Math.max(x1, x), Math.max(y1, y)];
  const o = document.createElement('canvas');
  o.width = Math.max(1, x1 - x0 + 1);
  o.height = Math.max(1, y1 - y0 + 1);
  o.getContext('2d')!.drawImage(img, -x0, -y0);
  cuts.set(path, o);
  return o;
}

/** The beholders' sheets: 64-pixel frames, idle facing down, up, left and right (blinking in frames 8 to 10), then dying. */
const LOOK: Record<'plain' | 'fire' | 'gold', string> = { plain: 'cave/beholder-pale', fire: 'cave/beholder-fire', gold: 'cave/beholder-gold' };
const F = 64;
/** Their middle in a frame, and how many art pixels across the body is. */
const [BX, BY, BODY] = [32, 30, 23];
const DYING = 0.55;

export function ricochet(api: MinigameApi): MinigameGame {
  const k = api.k;
  const SPEED = 1150 * k;
  const REACH = Math.min(3600 * k, api.H * 4.6);
  const unit = api.W / ART_W;
  const top = notch() + FOOT * unit + 14 * k;
  const M = RIM * unit + 3 * k;
  const gun = () => ({ x: api.W / 2, y: api.H - 54 * k });
  let bullets = api.expert ? RC_BULLETS - 1 : RC_BULLETS;
  let nest = 0;
  let got = 0;
  let blocks: Block[] = [];
  let eyes: Eye[] = [];
  let flying: Bullet[] = [];
  let hits = 0;
  let aim: { dx: number; dy: number } | null = null;
  let look = { dx: 0, dy: -1 };
  let fired = -9;
  let nextIn = 0;
  let endIn = 0;
  const bursts: Burst[] = [];
  const puffs: Array<{ x: number; y: number; vx: number; vy: number; t: number; color: string }> = [];
  const trail: Array<{ x: number; y: number; t: number; ghost: boolean }> = [];
  const isEye = (e: Eye) => e.kind !== 'rune';

  const lay = () => {
    const wave = nest++;
    blocks = [];
    eyes = [];
    const bottom = gun().y - 118 * k;
    const room = (x: number, y: number, r: number, gap: number) => [...blocks, ...eyes].every((o) => Math.hypot(o.x - x, o.y - y) > o.r + r + gap);
    const nb = Math.min(6, 4 + Math.floor(wave * 0.6));
    for (let i = 0, n = 0; n < nb && i < 900; i++) {
      const b = BLOCKS[Math.floor(Math.random() * BLOCKS.length)];
      const r = b.r * k * rand(0.92, 1.08);
      const x = rand(r + M, api.W - r - M);
      const y = rand(top + r + 26 * k, bottom);
      if (Math.abs(x - api.W / 2) < r + 24 * k && y > bottom - 90 * k) continue;
      if (!room(x, y, r, 32 * k)) continue;
      blocks.push({ x, y, r, art: b.art, shake: 0 });
      n++;
    }
    // The last nest makes up the hundred, if an earlier one hadn't room for all of its own.
    const total = wave >= RC_NESTS.length - 1 ? RC_EYES - got : RC_NESTS[wave];
    const kinds: Kind[] = ['gold', 'fire', ...(wave > 0 ? (['fire'] as Kind[]) : []), ...(wave > 2 ? (['fire'] as Kind[]) : [])];
    const lamps = wave === 0 ? 0 : wave < 3 ? 1 : 2;
    const shut = wave === 0 ? 0 : Math.round(total * (0.1 + wave * 0.05 + (api.expert ? 0.1 : 0)));
    // Their mother waits in the last nest: solid till she's been hit enough.
    if (wave === RC_NESTS.length - 1) {
      const [x, y, r2] = [api.W / 2, top + 74 * k, 42 * k];
      blocks = blocks.filter((o) => Math.hypot(o.x - x, o.y - y) > o.r + r2 + 26 * k);
      eyes.push({ x, y, r: r2, kind: 'mother', shut: false, dead: 0, at: 0, vx: 0, home: x, woke: 0, hp: api.expert ? 4 : 3, hurt: 0 });
    }
    const mum = eyes.length;
    for (let i = 0; eyes.length < total + lamps && i < 6000; i++) {
      const lamp = eyes.length - mum < lamps;
      const r = (lamp ? 17 : 16) * k;
      const x = rand(r + M + 2, api.W - r - M - 2);
      const y = rand(top + r, bottom + 24 * k);
      if (!room(x, y, r, i < 2500 ? 15 * k : i < 4500 ? 8 * k : 0)) continue;
      // Room for the first nest's hint.
      if (wave === 0 && y > gun().y - 132 * k && Math.abs(x - api.W / 2) < 92 * k) continue;
      const n = eyes.length - lamps - mum;
      const kind: Kind = lamp ? 'rune' : (kinds[n] ?? 'plain');
      const asleep = kind === 'plain' && n - kinds.length < shut;
      const crawls = kind === 'plain' && !asleep && wave > 1 && Math.random() < 0.12 * wave;
      eyes.push({ x, y, r, kind, shut: asleep, dead: 0, at: Math.random() * 9, vx: crawls ? rand(14, 28) * k * (Math.random() < 0.5 ? -1 : 1) : 0, home: x, woke: 0, hp: 0, hurt: 0 });
    }
    eyes.sort((a, b) => a.y - b.y);
  };
  lay();

  const puff = (x: number, y: number, n: number, color: string, speed: number) => {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = rand(0.4, 1) * speed * k;
      puffs.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, color });
    }
  };
  /** Bounces a bullet off something round, if it's running into it. */
  const glance = (a: Bullet, o: { x: number; y: number; r: number }): boolean => {
    const nx = a.x - o.x;
    const ny = a.y - o.y;
    const l = Math.hypot(nx, ny);
    const into = a.dx * nx + a.dy * ny;
    if (l >= o.r + 2 * k || into >= 0 || !l) return false;
    a.dx -= (2 * into * nx) / (l * l);
    a.dy -= (2 * into * ny) / (l * l);
    const n = Math.hypot(a.dx, a.dy);
    a.dx /= n;
    a.dy /= n;
    return true;
  };
  /** Whether a crawling one is about to run into something ahead of it. */
  const meets = (e: Eye) => [...blocks, ...eyes].some((o) => o !== e && !('dead' in o && o.dead) && (o.x - e.x) * e.vx > 0 && Math.hypot(o.x - e.x, o.y - e.y) < o.r + e.r + 9 * k);
  /** Moves a bullet on by `d`: what it bounced off, if anything. */
  const fly = (a: Bullet, d: number): 'wall' | Block | Eye | null => {
    a.x += a.dx * d;
    a.y += a.dy * d;
    if ((a.x < M && a.dx < 0) || (a.x > api.W - M && a.dx > 0)) {
      a.dx = -a.dx;
      a.x = Math.max(M, Math.min(api.W - M, a.x));
      return 'wall';
    }
    if (a.y < top - 10 * k && a.dy < 0) {
      a.dy = -a.dy;
      return 'wall';
    }
    for (const b of blocks) if (glance(a, b)) return b;
    for (const e of eyes) if ((e.shut || e.hp > 0) && !e.dead && glance(a, e)) return e;
    return null;
  };
  const pop = (e: Eye) => {
    if (e.dead) return;
    e.dead = 1e-6;
    got++;
    hits++;
    api.addScore(hits, e.x, e.y);
    puff(e.x, e.y, 9, e.kind === 'fire' ? '#ff8a3a' : e.kind === 'gold' ? '#ffd76a' : e.vx ? '#b07aff' : '#ff6a78', 120);
    bursts.push({ key: 'puff', x: e.x, y: e.y, size: 44 * k, t: 0, dur: 0.32 });
    sfx(hits > 3 ? 'learn' : 'kill');
    if (e.kind === 'gold') {
      bullets++;
      api.pop(e.x, e.y - 26 * k, txt('ricochet.oneBullet'), '#ffd76a');
      sfx('gearDrop');
    } else if (hits === 6 || hits === 10 || hits === 15) api.pop(api.W / 2, api.H * 0.45, txt(hits === 6 ? 'ricochet.nice' : hits === 10 ? 'ricochet.amazing' : 'ricochet.legendary'), '#ffd76a');
    if (e.kind === 'fire') {
      const R = 74 * k;
      bursts.push({ key: 'explosion', x: e.x, y: e.y, size: R * 2.1, t: 0, dur: 0.5 });
      sfx('explosion');
      for (const o of eyes) if (isEye(o) && !o.dead && Math.hypot(o.x - e.x, o.y - e.y) < R + o.r * 0.5) o.hp > 0 ? strike(o) : pop(o);
    }
  };
  /** The mother's hit: she takes a few. */
  const strike = (e: Eye) => {
    if (e.dead || e.hurt > 0.25) return;
    e.hurt = 0.4;
    puff(e.x, e.y, 14, '#ff5a6a', 190);
    if (--e.hp <= 0) {
      hits += 4;
      bursts.push({ key: 'explosion', x: e.x, y: e.y, size: 190 * k, t: 0, dur: 0.5 });
      api.pop(api.W / 2, e.y + 60 * k, txt('ricochet.mother'), '#ffd76a');
      sfx('guardianKill');
      pop(e);
    } else {
      api.addScore(++hits, e.x, e.y);
      sfx('kill');
    }
  };
  const settle = () => {
    if (eyes.every((e) => e.dead || !isEye(e))) {
      if (nest >= RC_NESTS.length) {
        const bonus = 25 + bullets * 5;
        api.addScore(bonus, api.W / 2, api.H * 0.4);
        api.pop(api.W / 2, api.H * 0.4 + 34 * k, txt('ricochet.all', { n: RC_EYES }), '#9ff0a8');
        sfx('guardianKill');
        endIn = 1.6;
      } else {
        const more = 3;
        bullets += more;
        api.addScore(10, api.W / 2, api.H * 0.4);
        api.pop(api.W / 2, api.H * 0.4 + 34 * k, txt('ricochet.cleared', { n: more }), '#9ff0a8');
        sfx('eventWon');
        nextIn = 1.2;
      }
    } else if (bullets <= 0) endIn = 0.9;
  };
  const point = (x: number, y: number) => {
    const b = gun();
    if (Math.hypot(x - b.x, y - b.y) < 14 * k) return;
    let a = Math.atan2(y - b.y, x - b.x);
    if (a > 0) a = x < b.x ? -Math.PI + 0.16 : -0.16;
    a = Math.max(-Math.PI + 0.16, Math.min(-0.16, a));
    aim = look = { dx: Math.cos(a), dy: Math.sin(a) };
  };
  const from = (d: { dx: number; dy: number }): Bullet => ({ x: gun().x + d.dx * 30 * k, y: gun().y - 26 * k + d.dy * 30 * k, dx: d.dx, dy: d.dy, left: REACH, ghost: false });

  return {
    titleSuffix: () => txt('ricochet.left', { n: RC_EYES - got }),
    tap(x, y) {
      if (!flying.length && !nextIn && !endIn && bullets > 0) point(x, y);
    },
    drag(x, y) {
      if (aim) point(x, y);
    },
    up() {
      if (!aim || flying.length) return;
      bullets--;
      hits = 0;
      flying = [from(aim)];
      aim = null;
      fired = api.t;
      sfx('explosion');
    },
    step(dt) {
      for (const b of blocks) b.shake = Math.max(0, b.shake - dt);
      for (const e of eyes) {
        e.at += dt;
        e.woke = Math.max(0, e.woke - dt);
        e.hurt = Math.max(0, e.hurt - dt);
        if (e.dead) e.dead += dt;
        else if (e.vx) {
          e.x += e.vx * dt;
          if ((e.x - e.home) * e.vx > 0 && Math.abs(e.x - e.home) > 30 * k || e.x < e.r + M || e.x > api.W - e.r - M || meets(e)) {
            e.vx = -e.vx;
            e.x += e.vx * dt * 2;
          }
        }
      }
      if (nextIn && (nextIn -= dt) <= 0) {
        nextIn = 0;
        lay();
      }
      if (endIn && (endIn -= dt) <= 0) return api.end();
      if (flying.length) {
        const live = eyes.filter((e) => isEye(e) && !e.dead);
        const near = live.length === 1 && flying.some((a) => Math.hypot(live[0].x - a.x, live[0].y - a.y) < 90 * k) ? 0.35 : 1;
        const born: Bullet[] = [];
        for (const a of flying) {
          let go = SPEED * dt * Math.min(1, 0.4 + a.left / (REACH * 0.25)) * near;
          while (go > 0 && a.left > 0) {
            const d = Math.min(go, 5 * k);
            go -= d;
            a.left -= d;
            const off = fly(a, d);
            if (off) {
              a.left -= REACH * 0.02;
              sfx('block');
              bursts.push({ key: 'shards', x: a.x, y: a.y, size: 30 * k, t: 0, dur: 0.2 });
              if (off !== 'wall') {
                if ('shut' in off) {
                  if (off.hp > 0) strike(off);
                  else {
                    off.shut = false;
                    off.woke = 0.4;
                  }
                } else off.shake = 0.25;
              }
            }
            for (const e of eyes)
              if (!e.dead && !e.shut && e.hp <= 0 && e.woke < 0.3 && Math.hypot(e.x - a.x, e.y - a.y) < e.r + 3 * k) {
                if (e.kind === 'rune') {
                  e.dead = 1e-6;
                  puff(e.x, e.y, 16, '#8dff8a', 170);
                  bursts.push({ key: 'shockwave', x: e.x, y: e.y, size: 80 * k, t: 0, dur: 0.35 });
                  api.pop(e.x, e.y - 24 * k, txt('ricochet.split'), '#8dff8a');
                  sfx('magicFire');
                  a.ghost = true;
                  for (const turn of [-0.5, 0.5]) {
                    const t = Math.atan2(a.dy, a.dx) + turn;
                    born.push({ x: a.x, y: a.y, dx: Math.cos(t), dy: Math.sin(t), left: Math.max(a.left, REACH * 0.4), ghost: true });
                  }
                } else pop(e);
              }
            if (a.y > api.H + 20 || live.every((e) => e.dead)) a.left = 0;
          }
          trail.push({ x: a.x, y: a.y, t: 0, ghost: a.ghost });
        }
        flying = [...flying, ...born].filter((a) => a.left > 0);
        if (!flying.length) settle();
      }
      for (let i = trail.length - 1; i >= 0; i--) if ((trail[i].t += dt) > 0.22) trail.splice(i, 1);
      for (let i = puffs.length - 1; i >= 0; i--) {
        const p = puffs[i];
        p.t += dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.92;
        p.vy *= 0.92;
        if (p.t > 0.5) puffs.splice(i, 1);
      }
      stepBursts(bursts, dt);
    },
    draw(g) {
      g.imageSmoothingEnabled = false;
      const b = gun();
      // Where the bullet would go: to its first bounce, then on to the next (on Expert, only the first).
      const path: Array<{ x: number; y: number; a: number }> = [];
      const turns: Array<{ x: number; y: number }> = [];
      const lit = new Set<Eye | Block>();
      if (aim) {
        const a = from(aim);
        let bounces = api.expert ? 0 : 1;
        let past = 0;
        const run = (api.t * 60 * k) % (18 * k);
        for (let d = 0, n = 0; d < api.H * 2; d += 3 * k) {
          const off = fly(a, 3 * k);
          if (off && !past) {
            turns.push({ x: a.x, y: a.y });
            if (off !== 'wall') lit.add(off);
            if (bounces-- <= 0) past = d;
          }
          if ((past && d - past > 70 * k) || a.y > api.H) break;
          if (!past) for (const e of eyes) if (!e.dead && !e.shut && e.hp <= 0 && Math.hypot(e.x - a.x, e.y - a.y) < e.r + 4 * k) lit.add(e);
          if (d >= n * 18 * k + run) {
            n++;
            path.push({ x: a.x, y: a.y, a: past ? 0.8 * (1 - (d - past) / (70 * k)) : 1 });
          }
        }
      }
      // Lights winking along the back wall.
      g.save();
      g.beginPath();
      g.rect(0, 0, api.W, notch() + (FOOT - 4) * unit);
      g.clip();
      for (const [x, y, row, late] of [[-62, 18, 0, 0], [58, 20, 0, 3]]) {
        const [px, py] = onScene(api, x, y);
        drawCell(g, 'cave/lights', 80, 96, (Math.floor(api.t * 6) + late) % 6, row, px, py, unit, 40, 40, 0.8);
      }
      g.restore();
      const pulse = 0.82 + 0.18 * Math.sin(api.t * 9);
      const things: Array<{ y: number; draw: () => void }> = [];
      for (const o of blocks)
        things.push({
          y: o.y + o.r,
          draw: () => {
            const c = cut(`minigames/cave/${o.art}`);
            if (!c) return;
            const s2 = Math.min((o.r * 2.25) / c.width, (o.r * 2.35) / c.height);
            const jig = o.shake ? Math.sin(o.shake * 60) * 3 * k * (o.shake / 0.25) : 0;
            pixelShadow(g, o.x, o.y + (c.height * s2) / 2 - 3 * k, o.r * 1.05, o.r * 0.36, 0.45);
            const tuft = cut('minigames/cave/tuft');
            const at = Math.floor(o.x * 7 + o.y) % 3;
            if (tuft && at) g.drawImage(tuft, Math.round(o.x + (at === 1 ? -o.r * 1.15 : o.r * 0.45)), Math.round(o.y + o.r * 0.5), tuft.width * unit, tuft.height * unit);
            g.drawImage(c, Math.round(o.x - (c.width * s2) / 2 + jig), Math.round(o.y - (c.height * s2) / 2), c.width * s2, c.height * s2);
            const glow = Math.max(o.shake / 0.25, lit.has(o) ? 0.75 * pulse : 0);
            if (glow > 0) drawAura(g, o.art, c, 0, 0, c.width, c.height, o.x - (c.width * s2) / 2 + jig, o.y - (c.height * s2) / 2, s2, GLANCED, glow);
          },
        });
      const prey = flying[0];
      /** A frame of a sheet with (ax, ay) of it at (x, y), glowing if it's in the line of fire. */
      const cell = (name: string, size: number, col: number, row: number, x: number, y: number, s: number, ax: number, ay: number, e: Eye) => {
        if (!drawCell(g, name, size, size, col, row, x, y, s, ax, ay) || !lit.has(e)) return;
        const stone = e.shut || e.hp > 0;
        drawAura(g, name, pubArt(`minigames/${name}`)!, col * size, row * size, size, size, Math.round(x - ax * s), Math.round(y - ay * s), s, stone ? GLANCED : SIGHTED, stone ? 0.8 * pulse : pulse);
      };
      for (const e of eyes)
        things.push({
          y: e.y + e.r * 0.6,
          draw: () => {
            if (e.dead > DYING) return;
            if (e.kind === 'rune') {
              if (e.dead) return;
              glowAt(g, e.x, e.y, 42 * k, '110,255,120', 0.45 + 0.15 * Math.sin(api.t * 4));
              cell('cave/rune', 80, Math.floor(e.at * 7) % 6, 0, e.x, e.y, (e.r * 3) / 72, 38, 44, e);
              return;
            }
            const tx = prey ? prey.x : b.x;
            const ty = prey ? prey.y : b.y;
            if (e.kind === 'mother') {
              const s2 = (e.r * 1.75) / BODY;
              glowAt(g, e.x, e.y, e.r * 2.2, e.hurt ? '255,70,90' : '150,80,255', 0.42 + e.hurt * 0.8);
              pixelShadow(g, e.x, e.y + e.r * 1.15, e.r * 0.95, e.r * 0.3, 0.45);
              const jig = e.hurt ? Math.sin(e.hurt * 70) * 5 * k : 0;
              const side = Math.abs(tx - e.x) > Math.abs(ty - e.y) * 1.4 ? (tx < e.x ? 2 : 3) : 0;
              if (e.dead) drawCell(g, 'cave/beholder-dark', F, F, Math.min(8, Math.floor((e.dead / DYING) * 9)), 4, e.x, e.y, s2, BX, BY);
              else cell('cave/beholder-dark', F, e.hurt > 0.2 ? 9 : Math.floor(api.t * 6) % 8, e.hurt ? 0 : side, e.x + jig, e.y, s2, BX, BY, e);
              return;
            }
            // Turned toward the bullet as it goes by, or the hunter with the gun.
            const [dx, dy] = [tx - e.x, ty - e.y];
            const row = Math.abs(dx) > Math.max(0, dy) * 1.15 && Math.abs(dx) > 14 * k ? (dx < 0 ? 2 : 3) : 0;
            const s2 = (e.r * 2.18) / BODY;
            const sheet = e.shut ? 'cave/beholder-stone' : e.vx ? 'cave/beholder-dark' : LOOK[e.kind as 'plain' | 'fire' | 'gold'];
            pixelShadow(g, e.x, e.y + e.r * 1.3, e.r * 0.9, e.r * 0.28, 0.5);
            if (e.kind === 'fire') glowAt(g, e.x, e.y, e.r * (2.3 + 0.25 * Math.sin(api.t * 5 + e.x)), '255,90,30', 0.5);
            if (e.dead) return void drawCell(g, sheet, F, F, Math.min(8, Math.floor((e.dead / DYING) * 9)), 4, e.x, e.y, s2, BX, BY, e.dead > DYING * 0.7 ? 1 - (e.dead / DYING - 0.7) / 0.3 : 1);
            const n = Math.floor(e.at * 8);
            const f = e.shut ? 9 : e.woke > 0.2 ? 10 : n % 38 > 34 ? 8 + ((n % 38) - 35) : n % 8;
            const bob = e.shut ? Math.sin(e.at * 1.6) * 1.2 * k : 0;
            cell(sheet, F, f, e.shut ? 0 : row, e.x, e.y + bob, s2, BX, BY, e);
            if (e.shut) {
              // Fast asleep.
              const z = (e.at * 0.6) % 1;
              g.globalAlpha = 0.9 * (1 - z);
              g.font = canvasFont(Math.round(15 * k), 700);
              g.textAlign = 'center';
              g.fillStyle = '#cfe0ff';
              g.fillText('z', e.x + e.r * (0.8 + z * 0.3), e.y - e.r * (0.7 + z * 0.8));
              g.globalAlpha = 1;
            }
          },
        });
      things.sort((p, q) => p.y - q.y).forEach((t) => t.draw());

      for (const p of path) {
        const s = Math.max(3, Math.round(4 * k));
        g.globalAlpha = p.a;
        g.fillStyle = '#0a0610';
        g.fillRect(Math.round(p.x - s / 2) - 1, Math.round(p.y - s / 2) - 1, s + 2, s + 2);
        g.fillStyle = '#fff2b0';
        g.fillRect(Math.round(p.x - s / 2), Math.round(p.y - s / 2), s, s);
      }
      g.globalAlpha = 1;
      // Where it'll glance off.
      for (const t of turns) {
        const s = Math.round(5 * k);
        g.fillStyle = '#0a0610';
        g.fillRect(Math.round(t.x) - s - 2, Math.round(t.y) - s - 2, s * 2 + 4, s * 2 + 4);
        g.fillStyle = '#dcebff';
        g.fillRect(Math.round(t.x) - s, Math.round(t.y) - s, s * 2, s * 2);
        g.fillStyle = '#344259';
        g.fillRect(Math.round(t.x) - s + 3, Math.round(t.y) - s + 3, s * 2 - 6, s * 2 - 6);
      }
      for (const p of trail) {
        const f = 1 - p.t / 0.22;
        g.globalAlpha = f * 0.85;
        g.fillStyle = p.ghost ? '#8dff8a' : '#ffd98a';
        const s = 7 * k * f;
        g.fillRect(p.x - s / 2, p.y - s / 2, s, s);
      }
      g.globalAlpha = 1;
      drawBursts(g, bursts);
      for (const a of flying) {
        const s = 7 * k;
        g.fillStyle = a.ghost ? 'rgba(141,255,138,0.4)' : 'rgba(255,220,140,0.35)';
        g.fillRect(a.x - s, a.y - s, s * 2, s * 2);
        g.fillStyle = '#fff';
        g.fillRect(a.x - s / 2, a.y - s / 2, s, s);
      }
      for (const p of puffs) {
        g.globalAlpha = Math.max(0, 1 - p.t / 0.5);
        g.fillStyle = p.color;
        const s = Math.max(2, Math.round(3.5 * k));
        g.fillRect(Math.round(p.x), Math.round(p.y), s, s);
      }
      g.globalAlpha = 1;

      // Wilhelm, his back to you, the rifle levelled where he's aiming.
      const since = api.t - fired;
      const ang = Math.atan2(look.dy, look.dx);
      const flash = Math.max(0, 1 - since / 0.12);
      const warm = g.createRadialGradient(b.x, b.y - 20 * k, 0, b.x, b.y - 20 * k, (80 + 90 * flash) * k);
      warm.addColorStop(0, `rgba(255,210,140,${0.24 + 0.4 * flash})`);
      warm.addColorStop(1, 'rgba(255,210,140,0)');
      g.fillStyle = warm;
      g.fillRect(b.x - 170 * k, b.y - 190 * k, 340 * k, 340 * k);
      pixelShadow(g, b.x, b.y, 18 * k, 6 * k, 0.4);
      const side = Math.abs(Math.cos(ang)) > 0.75;
      drawHunter(g, 'wilhelm', b.x, b.y, 62 * k, api.t, side ? (Math.cos(ang) < 0 ? 1 : 2) : 3);
      const kick = since < 0.09 ? 6 * k : 0;
      g.save();
      g.translate(b.x + look.dx * (8 * k - kick), b.y - 26 * k + look.dy * (8 * k - kick));
      g.rotate(ang + Math.PI / 4);
      api.icon(RIFLE, 6 * k, -6 * k, 54 * k);
      g.restore();
      if (flash > 0) drawEffect(g, 'shards', since / 0.04, b.x + look.dx * 46 * k, b.y - 26 * k + look.dy * 46 * k, 34 * k);

      // Bullets left, standing in a row.
      const n = Math.min(bullets, 16);
      const gap = Math.min(17 * k, (api.W - 40) / Math.max(1, n));
      const u = Math.max(1, Math.round(1.6 * k));
      for (let i = 0; i < n; i++) {
        const x = Math.round(api.W / 2 + (i - (n - 1) / 2) * gap - u * 2.5);
        const y = Math.round(api.H - 34 * k);
        g.fillStyle = '#140c06';
        g.fillRect(x - u, y - u, u * 7, u * 14);
        g.fillStyle = '#b9683a';
        g.fillRect(x + u, y, u * 3, u);
        g.fillRect(x, y + u, u * 5, u * 3);
        g.fillStyle = '#e8b64a';
        g.fillRect(x, y + u * 4, u * 5, u * 7);
        g.fillStyle = '#fff0b0';
        g.fillRect(x + u, y + u * 4, u, u * 7);
        g.fillStyle = '#8a5a1c';
        g.fillRect(x, y + u * 11, u * 5, u);
      }
      const nw = Math.floor(Math.min(api.W * 0.8, 360) / 2);
      drawFramedBar(g, Math.round((api.W - nw * 2) / 2), TITLE_Y + 16, 2, nw, 8, 1 - got / RC_EYES, TIMER_COLOR);
      if (nest === 1 && fired < 0 && !aim) {
        g.font = canvasFont(Math.round(23 * k), 700);
        g.textAlign = 'center';
        g.lineWidth = 5;
        g.lineJoin = 'round';
        g.strokeStyle = '#000';
        g.fillStyle = '#fff';
        g.strokeText(txt('ricochet.drag'), b.x, b.y - 88 * k);
        g.fillText(txt('ricochet.drag'), b.x, b.y - 88 * k);
      }
    },
  };
}
