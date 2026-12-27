import { SHEETS, sheetRow } from '../../render/monsterSheets';
import { filtered } from '../../render/canvasFilter';
import { pixelShadow } from '../../render/pixelShadow';
import { HUNTER_SHEETS } from '../../render/hunterSheets';
import { scenePiece } from '../../render/backgrounds';
import { hunterSheetImage, monsterSheetImage } from '../../render/sprites';
import { drawArt } from './art';
import type { MinigameApi, MinigameGame } from './shell';

/**
 * Galladair's Hunting Practice (the Wandering Woods): slimes hop across the clearing from either side, faster and
 * faster. Tap to aim Galladair's arrows from the bottom of the screen. A green slime is 1 point, a rare golden one
 * 3. Three slimes that make it across end the round. A few great trees and boulders stand in the clearing: they
 * stop arrows, and a slime hopping behind one is hidden by it.
 */

export const HP_LIVES = 3;
const SHOT_COOLDOWN = 0.22;
/** Galladair's arrows, normal and Expert alike (px/s). */
const ARROW_SPEED = 1280;
/**
 * A slime's speed by how far up the clearing it hops (from Galladair): the nearest rows go a little faster than the
 * pace, the farthest (at the top) slower, so a far slime, small in your sights, isn't as hard to hit.
 */
const HP_DEPTH_SPEED = { near: 1.1, far: 0.7 };
/** A golden slime's speed, times a green one's: a little slower on Expert, where everything is quicker. */
const GOLDEN_SPEED = { normal: 1.35, expert: 1.25 };
const GOLDEN_CHANCE = 0.12;
/** What turns the green slime gold. */
const GOLDEN_LOOK = 'sepia(1) saturate(4) hue-rotate(2deg) brightness(1.15)';
/**
 * The slime sheet's frames through one hop, as [up to this far through it, frame]: flat on the ground at both ends
 * (the squashed frames only while it's low), round in the air, highest in the middle.
 */
const HOP_FRAMES: Array<[number, number]> = [
  [0.07, 6],
  [0.15, 7],
  [0.3, 0],
  [0.5, 1],
  [0.7, 2],
  [0.85, 3],
  [0.93, 4],
];
/** Sunlit patches on the clearing's grass: [x, y, radius] as fractions of the screen. */
const SUN_PATCHES: Array<[number, number, number]> = [
  [0.3, 0.3, 0.28],
  [0.72, 0.48, 0.32],
  [0.38, 0.68, 0.26],
  [0.82, 0.18, 0.2],
];

/** Only the Woods' small ground details, and fewer of them: the clearing's trees, rocks and bushes are the game's. */
export const HP_DECOR = { bands: 1, density: 0.5 };
/**
 * The woods around the clearing: trees lining the top and both sides at the very edges. A slime passing behind one
 * is hidden by it, as by the clearing's trees, but they never stop arrows. `scale` as the clearing's trees are drawn;
 * `step` how far apart along the edge (a share of a tree's size); `clear` the height kept open at the bottom for
 * Galladair (px at a 400px-wide screen).
 */
const HP_BORDER = { scale: 1.3, step: 0.62, clear: 170 };
const TREES = ['Tree1', 'Tree2', 'Tree3', 'Tree4'];

/** The clearing's objects: [pieces, how many, drawn scale, whether they stop arrows]. */
const PROPS: Array<[string[], number, number, boolean]> = [
  [['Tree1', 'Tree2', 'Tree3', 'Tree4'], 2, 1.4, true],
  [['Rpck_grass1', 'Rpck_grass2', 'Rpck_grass3', 'Rpck_grass4', 'Stone1_grass_shadow', 'Stone2_grass_shadow'], 2, 1.1, true],
  [['Bush1', 'Bush2', 'Bush3', 'Bush4', 'Bush5', 'Bush6'], 3, 1, false],
];

interface Prop {
  img: HTMLImageElement;
  x: number;
  y: number;
  scale: number;
  solid: boolean;
  /** Where it stands (its lowest solid pixel), for drawing nearer things over farther ones. */
  foot: number;
  mask: Uint8ClampedArray;
}

/** A piece's alpha channel and the lowest row that's solid (its shadow doesn't count). */
const masks = new Map<HTMLImageElement, { alpha: Uint8ClampedArray; foot: number }>();
function maskOf(img: HTMLImageElement): { alpha: Uint8ClampedArray; foot: number } {
  let m = masks.get(img);
  if (!m) {
    const c = document.createElement('canvas');
    c.width = img.naturalWidth;
    c.height = img.naturalHeight;
    const g = c.getContext('2d')!;
    g.drawImage(img, 0, 0);
    const data = g.getImageData(0, 0, c.width, c.height).data;
    const alpha = new Uint8ClampedArray(c.width * c.height);
    let foot = 0;
    for (let i = 0; i < alpha.length; i++) {
      alpha[i] = data[i * 4 + 3];
      if (alpha[i] > 200) foot = Math.floor(i / c.width);
    }
    m = { alpha, foot: foot + 1 };
    masks.set(img, m);
  }
  return m;
}

/** Whether (x, y) is on a solid pixel of the prop. */
function propHit(p: Prop, x: number, y: number): boolean {
  const ix = Math.floor((x - p.x) / p.scale);
  const iy = Math.floor((y - p.y) / p.scale);
  const w = p.img.naturalWidth;
  if (ix < 0 || iy < 0 || ix >= w || iy >= p.img.naturalHeight) return false;
  return p.mask[iy * w + ix] > 200;
}

/**
 * Lines of fire always kept clear: from Galladair's bow straight up the middle, and to the far corners at the top.
 * Nothing that stops arrows stands within `clear` (px at a 400px-wide screen) of them; where the props sit still
 * varies from game to game.
 */
export const HP_LANES = { ends: [0, 0.5, 1], clear: 16 };

/** Does a prop that stops arrows stand in any of the clear lanes from (ax, ay) to the top of the screen? */
export function blocksLane(p: Prop, ax: number, ay: number, w: number, k: number): boolean {
  const c = HP_LANES.clear * k;
  for (const end of HP_LANES.ends) {
    const tx = end * w;
    const len = Math.hypot(tx - ax, ay);
    const ux = (tx - ax) / len;
    const uy = -ay / len;
    // Along the lane in short steps, and across it (both sides of the line and on it).
    for (let d = 0; d <= len; d += 3)
      for (const o of [-c, -c / 2, 0, c / 2, c]) if (propHit(p, ax + ux * d - uy * o, ay + uy * d + ux * o)) return true;
  }
  return false;
}

export const HP_INTRO = `<p>Slimes hop across the clearing, faster and faster. <b>Tap</b> to send Galladair's arrows at them.</p><p>Green slimes are 1 point, golden ones 3. Let ${HP_LIVES} get across and practice is over.</p>`;

/**
 * The round's difficulty after `t` seconds: slime speed (px/s at a 400px-wide screen) and seconds between slimes.
 * Expert starts quicker and closer together, and climbs higher.
 */
export function hpDifficulty(t: number, expert = false): { speed: number; gap: number } {
  if (expert) return { speed: Math.min(580, 80 + 8 * t), gap: Math.max(0.3, 1.25 - 0.02 * t) };
  return { speed: Math.min(430, 40 + 6 * t), gap: Math.max(0.42, 1.7 - 0.022 * t) };
}

interface Slime {
  x: number;
  base: number;
  hop: number;
  phase: number;
  vx: number;
  r: number;
  golden: boolean;
  dead: boolean;
  /** Seconds since an arrow struck it (it splats into a puddle, which then fades), or undefined while it hops. */
  dying?: number;
}

/** The slime's death: its pack's 10-frame splat into a puddle, at this many frames a second, then the puddle fades. */
const DEATH_FPS = 14;
const DEATH_FRAMES = 10;
const PUDDLE_FADE = 0.5;
const DEATH_TIME = DEATH_FRAMES / DEATH_FPS + PUDDLE_FADE;

export function huntingPractice(api: MinigameApi): MinigameGame {
  const slimes: Slime[] = [];
  const arrows: Array<{ x: number; y: number; vx: number; vy: number; stuck: number }> = [];
  let props: Prop[] | null = null;
  let border: Array<{ img: HTMLImageElement; x: number; y: number; w: number; h: number; foot: number }> | null = null;
  /** The trees lining the clearing (HP_BORDER), once their pieces are in: along the top, then down each side. */
  const lineEdges = () => {
    const imgs = TREES.map((t) => scenePiece('forest', t));
    if (imgs.some((x) => !x)) return null;
    const pick = () => imgs[Math.floor(Math.random() * imgs.length)]!;
    const out: Array<{ img: HTMLImageElement; x: number; y: number; w: number; h: number; foot: number }> = [];
    const put = (img: HTMLImageElement, cx: number, bottom: number) => {
      const w = img.naturalWidth * HP_BORDER.scale * api.k;
      const h = img.naturalHeight * HP_BORDER.scale * api.k;
      // Where it stands (its trunk's foot), for drawing a slime behind it or in front.
      out.push({ img, x: cx - w / 2, y: bottom - h, w, h, foot: bottom - h + maskOf(img).foot * HP_BORDER.scale * api.k });
    };
    const size = (img: HTMLImageElement) => img.naturalWidth * HP_BORDER.scale * api.k;
    // Down the sides, their trunks at the very edge, from the top to above Galladair.
    for (const side of [0, 1]) {
      for (let y = 0; y < api.H - HP_BORDER.clear * api.k; ) {
        const img = pick();
        const s = size(img);
        put(img, side ? api.W - s * 0.08 + (Math.random() - 0.5) * s * 0.12 : s * 0.08 + (Math.random() - 0.5) * s * 0.12, y + s * 0.55);
        y += s * HP_BORDER.step * (0.85 + Math.random() * 0.3);
      }
    }
    // Along the top, their crowns hanging into the clearing.
    for (let x = 0; x < api.W + 20; ) {
      const img = pick();
      const s = size(img);
      put(img, x + (Math.random() - 0.5) * s * 0.15, s * (0.6 + Math.random() * 0.12));
      x += s * HP_BORDER.step * (0.85 + Math.random() * 0.3);
    }
    return out;
  };
  /**
   * Lays out the clearing once its pieces are in: trees toward the sides, rocks and bushes anywhere, none touching,
   * and nothing that stops arrows in the three clear lanes (HP_LANES): a tree or rock with no room left out of them
   * is left out.
   */
  const layout = (): Prop[] | null => {
    const want = PROPS.flatMap(([files, n, scale, solid]) => Array.from({ length: n }, (_, i) => ({ files, scale, solid, i })));
    const imgs = want.map((w) => scenePiece('forest', w.files[Math.floor(Math.random() * w.files.length)]));
    if (imgs.some((x) => !x)) return null;
    const out: Prop[] = [];
    const boxes: Array<[number, number, number, number]> = [];
    want.forEach((w, n) => {
      const img = imgs[n]!;
      const scale = w.scale * api.k;
      const pw = img.naturalWidth * scale;
      const ph = img.naturalHeight * scale;
      for (let tries = 0; tries < 60; tries++) {
        // Trees lean over the sides (one each side); the rest keep inside the field, all above Galladair.
        const cx = w.files[0] === 'Tree1' ? (w.i % 2 ? 0.8 : 0.2) * api.W + (Math.random() - 0.5) * api.W * 0.2 : 40 + Math.random() * (api.W - 80);
        const bottom = 150 + Math.random() * Math.max(10, api.H - 220 - 150);
        const box: [number, number, number, number] = [cx - pw / 2, bottom - ph, pw, ph];
        const pad = 12;
        if (tries < 59 && boxes.some((b) => box[0] < b[0] + b[2] + pad && b[0] < box[0] + box[2] + pad && box[1] < b[1] + b[3] + pad && b[1] < box[1] + box[3] + pad)) continue;
        const m = maskOf(img);
        const prop: Prop = { img, x: box[0], y: box[1], scale, solid: w.solid, foot: box[1] + m.foot * scale, mask: m.alpha };
        const bow = archer();
        if (w.solid && blocksLane(prop, bow.x, bow.y - 20, api.W, api.k)) continue;
        boxes.push(box);
        out.push(prop);
        break;
      }
    });
    return out;
  };
  let spawnIn = 0.6;
  let shotCd = 0;
  let aim = -Math.PI / 2;
  const archer = () => ({ x: api.W / 2, y: api.H - 70 });
  const slimeSheet = SHEETS['slime-green'];
  // Load the splat now, so the first slime struck has it.
  monsterSheetImage('slime-green-death');
  const archerSheet = HUNTER_SHEETS.ranger;

  /**
   * A wide (landscape) clearing is crossed a little quicker, so a slime takes nearly as long to get across as on a
   * portrait screen (a touch longer: there's more room to aim). 1 on a portrait screen.
   */
  const wideness = Math.pow(Math.max(1, api.W / (400 * api.k)), 0.75);
  const spawn = () => {
    const { speed } = hpDifficulty(api.t, api.expert);
    const fromLeft = Math.random() < 0.5;
    const golden = Math.random() < GOLDEN_CHANCE;
    const r = (golden ? 27 : 32) * api.k;
    const top = 90;
    const bottom = api.H - 190;
    const base = top + Math.random() * Math.max(40, bottom - top);
    // 0 at the top of the clearing (farthest from Galladair), 1 at the bottom (nearest).
    const near = Math.min(1, Math.max(0, (base - top) / Math.max(40, bottom - top)));
    const depth = HP_DEPTH_SPEED.far + (HP_DEPTH_SPEED.near - HP_DEPTH_SPEED.far) * near;
    slimes.push({
      x: fromLeft ? -r : api.W + r,
      base,
      hop: (22 + Math.random() * 30) * api.k,
      phase: Math.random() * Math.PI,
      vx: (fromLeft ? 1 : -1) * speed * api.k * wideness * depth * (golden ? GOLDEN_SPEED[api.expert ? 'expert' : 'normal'] : 0.85 + Math.random() * 0.3),
      r,
      golden,
      dead: false,
    });
  };

  /** Where a slime stands: its shadow's line, whatever the height of its hop. */
  const slimeFoot = (s: Slime) => s.base + s.r * 0.6;

  return {
    tap(x, y) {
      if (shotCd > 0) return;
      const a = archer();
      aim = Math.max(-Math.PI + 0.08, Math.min(-0.08, Math.atan2(y - a.y, x - a.x)));
      const v = ARROW_SPEED;
      arrows.push({ x: a.x, y: a.y - 20, vx: Math.cos(aim) * v, vy: Math.sin(aim) * v, stuck: 0 });
      shotCd = SHOT_COOLDOWN;
    },
    step(dt) {
      shotCd = Math.max(0, shotCd - dt);
      if (!props) props = layout();
      if (!border) border = lineEdges();
      spawnIn -= dt;
      if (spawnIn <= 0) {
        spawn();
        spawnIn = hpDifficulty(api.t, api.expert).gap * (0.7 + Math.random() * 0.6);
      }
      for (const s of slimes) {
        if (s.dying !== undefined) {
          s.dying += dt;
          if (s.dying > DEATH_TIME) s.dead = true;
          continue;
        }
        s.x += s.vx * dt;
        s.phase += dt * (s.golden ? 6 : 4.5);
        if (!s.dead && (s.vx > 0 ? s.x > api.W + s.r : s.x < -s.r)) {
          s.dead = true;
          api.loseLife(s.vx > 0 ? api.W - 30 : 30, s.base);
        }
      }
      // Arrows fly in short steps so none slips through a trunk. Whatever's drawn in front at the tip takes the
      // arrow: a slime ahead of a tree is hit, one behind it is shielded and the arrow sticks in the bark.
      for (const a of arrows) {
        if (a.stuck) {
          a.stuck += dt;
          continue;
        }
        const steps = Math.ceil((Math.hypot(a.vx, a.vy) * dt) / 4);
        for (let n = 0; n < steps && !a.stuck && a.y > -40; n++) {
          a.x += (a.vx * dt) / steps;
          a.y += (a.vy * dt) / steps;
          let slime: Slime | null = null;
          let sy = 0;
          for (const s of slimes) {
            if (s.dead || s.dying !== undefined) continue;
            const y = s.base - Math.abs(Math.sin(s.phase)) * s.hop;
            if (Math.hypot(a.x - s.x, a.y - y) < s.r + 6 && (!slime || s.base > slime.base)) {
              slime = s;
              sy = y;
            }
          }
          let prop: Prop | null = null;
          for (const p of props ?? []) if (p.solid && propHit(p, a.x, a.y) && (!prop || p.foot > prop.foot)) prop = p;
          if (prop && (!slime || prop.foot > slimeFoot(slime))) a.stuck = 1e-6;
          else if (slime) {
            slime.dying = 0;
            a.y = -9999;
            api.addScore(slime.golden ? 3 : 1, slime.x, sy);
          }
        }
      }
      for (let i = arrows.length - 1; i >= 0; i--) if (arrows[i].stuck > 1.2 || arrows[i].y < -40 || arrows[i].x < -40 || arrows[i].x > api.W + 40) arrows.splice(i, 1);
      for (let i = slimes.length - 1; i >= 0; i--) if (slimes[i].dead) slimes.splice(i, 1);
    },
    draw(g) {
      g.imageSmoothingEnabled = false;
      const sImg = monsterSheetImage('slime-green');
      const dImg = monsterSheetImage('slime-green-death');
      const drawSlime = (s: Slime) => {
        if (s.dying !== undefined) {
          // Struck: it splats where it stands, into a puddle that fades away.
          if (!dImg.complete || !dImg.naturalWidth) return;
          const F = slimeSheet.frame;
          const row = sheetRow(slimeSheet, s.vx > 0 ? 'R' : 'L');
          const col = Math.min(DEATH_FRAMES - 1, Math.floor(s.dying * DEATH_FPS));
          const k = (s.r * 2.2) / slimeSheet.box[2];
          g.save();
          g.globalAlpha = Math.max(0, Math.min(1, (DEATH_TIME - s.dying) / PUDDLE_FADE));
          g.drawImage(s.golden ? filtered(dImg, GOLDEN_LOOK) : dImg, col * F, row * F, F, F, s.x - (slimeSheet.box[0] + slimeSheet.box[2] / 2) * k, s.base + s.r * 0.6 - (slimeSheet.box[1] + slimeSheet.box[3]) * k, F * k, F * k);
          g.restore();
          return;
        }
        const lift = Math.abs(Math.sin(s.phase)) * s.hop;
        const y = s.base - lift;
        // Its shadow: as wide as the slime's body where it lands, shrinking and fading as it hops up.
        const up = lift / Math.max(1, s.hop);
        pixelShadow(g, s.x, s.base + s.r * 0.6, s.r * (1.02 - 0.32 * up), s.r * (0.3 - 0.08 * up), 0.34 - 0.16 * up);
        if (sImg.complete && sImg.naturalWidth) {
          const F = slimeSheet.frame;
          const row = sheetRow(slimeSheet, s.vx > 0 ? 'R' : 'L');
          // Its frame follows its hop: squashed flat on the ground, gathering up as it rises, round at the top,
          // stretching out to land.
          const hopT = (s.phase % Math.PI) / Math.PI;
          const col = HOP_FRAMES.find(([until]) => hopT < until)?.[1] ?? 5;
          const k = (s.r * 2.2) / slimeSheet.box[2];
          g.drawImage(s.golden ? filtered(sImg, GOLDEN_LOOK) : sImg, col * F, row * F, F, F, s.x - (slimeSheet.box[0] + slimeSheet.box[2] / 2) * k, y + s.r * 0.6 - (slimeSheet.box[1] + slimeSheet.box[3]) * k, F * k, F * k);
        } else {
          g.fillStyle = s.golden ? '#ffd34d' : '#7be07b';
          g.beginPath();
          g.arc(s.x, y, s.r, 0, Math.PI * 2);
          g.fill();
        }
      };
      // Dappled light through the canopy: soft bright patches on the grass (fixed for the round).
      g.save();
      g.globalCompositeOperation = 'soft-light';
      for (const [fx, fy, fr] of SUN_PATCHES) {
        const x = fx * api.W;
        const y = fy * api.H;
        const r = fr * Math.min(api.W, api.H);
        const grad = g.createRadialGradient(x, y, 0, x, y, r);
        grad.addColorStop(0, 'rgba(255,248,200,0.55)');
        grad.addColorStop(1, 'rgba(255,248,200,0)');
        g.fillStyle = grad;
        g.fillRect(x - r, y - r, r * 2, r * 2);
      }
      g.restore();
      // Slimes, the clearing's objects and the trees around it (HP_BORDER), farthest first, so a slime behind a tree
      // is hidden by it.
      const scene: Array<{ foot: number; draw: () => void }> = [
        ...(border ?? []).map((t) => ({ foot: t.foot, draw: () => g.drawImage(t.img, t.x, t.y, t.w, t.h) })),
        ...(props ?? []).map((p) => ({ foot: p.foot, draw: () => g.drawImage(p.img, p.x, p.y, p.img.naturalWidth * p.scale, p.img.naturalHeight * p.scale) })),
        ...slimes.map((s) => ({ foot: slimeFoot(s), draw: () => drawSlime(s) })),
      ].sort((a, b) => a.foot - b.foot);
      for (const it of scene) it.draw();
      // Arrows: one from the arrow volley effect (public/minigames/arrow.png, pointing down), turned to fly.
      for (const a of arrows) {
        const d = Math.hypot(a.vx, a.vy);
        drawArt(g, 'minigames/arrow', a.x - (a.vx / d) * 8, a.y - (a.vy / d) * 8, 30, Math.atan2(a.vy, a.vx) - Math.PI / 2);
      }
      const ar = archer();
      pixelShadow(g, ar.x, ar.y + 30, 20, 7, 0.3);
      // The bow first, so Galladair stands in front of it.
      g.save();
      g.translate(ar.x, ar.y - 4);
      g.rotate(aim + Math.PI / 4);
      api.icon('weapons/031', 0, 0, 58);
      g.restore();
      const hImg = hunterSheetImage('ranger');
      if (hImg && archerSheet) {
        const F = archerSheet.frame;
        const row = 3; // facing up
        const col = Math.floor(api.t * 8) % archerSheet.frames[row];
        const [bx, by, bw, bh] = archerSheet.box;
        const k = 52 / Math.max(bw, bh);
        g.drawImage(hImg, col * F, row * F, F, F, ar.x - (bx + bw / 2) * k, ar.y + 32 - (by + bh) * k, F * k, F * k);
      }
      // Shade under the trees at the edges, darker toward the corners.
      const v = g.createRadialGradient(api.W / 2, api.H * 0.55, Math.min(api.W, api.H) * 0.35, api.W / 2, api.H * 0.55, Math.hypot(api.W, api.H) * 0.62);
      v.addColorStop(0, 'rgba(10,30,10,0)');
      v.addColorStop(1, 'rgba(10,30,10,0.45)');
      g.fillStyle = v;
      g.fillRect(0, 0, api.W, api.floor);
    },
  };
}
