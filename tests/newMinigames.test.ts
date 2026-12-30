import { describe, expect, it } from 'vitest';
import { eventDef, EVENTS, GEAR, minigameStars, type MinigameId } from '../src/core/balance';
import { Game } from '../src/core/game';
import { boardFor } from '../src/core/leaderboards';
import { PRESTIGE } from '../src/core/prestige';
import { prestigeFeatText } from '../src/core/prestigeText';
import { deserialize, newGame, serialize } from '../src/core/state';
import { golemWorks, GW_POINTS, GW_TIME, PARTS, Pile } from '../src/ui/minigames/golemWorks';
import { RC_BULLETS, RC_EYES, RC_NESTS, ricochet } from '../src/ui/minigames/ricochet';
import type { MinigameApi } from '../src/ui/minigames/shell';
import { COLS, Slope, spiritSlide } from '../src/ui/minigames/spiritSlide';
import { starFill } from '../src/ui/minigames/starMeter';

/** A stage to play on, by hand: what's scored, and whether it's over. */
function stage(lives = 0, expert = false) {
  const s = { t: 0, score: 0, lives, over: false, points: [] as number[] };
  const api: MinigameApi = {
    W: 390, H: 844, floor: 844, top: 38, k: 0.975, layout: 'portrait', leftHanded: false, expert,
    get t() { return s.t; },
    get score() { return s.score; },
    get lives() { return s.lives; },
    addScore(n) { s.score += n; s.points.push(n); },
    loseLife() { if (--s.lives <= 0) s.over = true; },
    pop() {},
    end() { s.over = true; },
    icon: () => false,
  };
  return { s, api };
}
const rng = (seed: number) => () => (seed = (seed * 48271) % 2147483647) / 2147483647;

describe("Wilhelm's Ricochet", () => {
  it('has a hundred beholders in its nests', () => {
    expect(RC_NESTS.reduce((a, b) => a + b, 0)).toBe(RC_EYES);
  });

  it('each beholder in a shot is worth one more than the last; it ends when the bullets run out', () => {
    let best = 0;
    for (let run = 0; run < 6; run++) {
      const { s, api } = stage();
      const game = ricochet(api);
      let shots = 0;
      let quiet = 1;
      while (!s.over && s.t < 400) {
        if (quiet > 0.6) {
          // The next shot, anywhere but down.
          s.points.length = 0;
          const a = -0.3 - Math.random() * 2.5;
          game.tap(195 + Math.cos(a) * 200, 790 + Math.sin(a) * 200);
          game.up!();
          shots++;
          quiet = -2.4;
        }
        const before = s.points.length;
        s.t += 1 / 60;
        game.step(1 / 60);
        quiet = s.points.length > before ? Math.min(quiet, 0) : quiet + 1 / 60;
        // Counting up from 1 (a burst's own count carries on the same way), until a nest's bonus.
        const run1 = s.points.slice(0, Math.max(0, s.points.findIndex((n, i) => n !== i + 1)));
        best = Math.max(best, run1.length || s.points.length);
      }
      expect(s.over).toBe(true);
      expect(shots).toBeGreaterThanOrEqual(RC_BULLETS);
      expect(s.score).toBeGreaterThan(0);
    }
    expect(best).toBeGreaterThan(1);
  }, 20_000);
});

describe("Lilith's Spirit Slide", () => {
  it('there is always a way on down, whatever side passage is taken', () => {
    for (let seed = 1; seed <= 12; seed++) {
      const slope = new Slope(seed % 2 ? 0 : 1.6, rng(seed * 7919));
      while (slope.r < 160) slope.grow();
      // Every stop that can be slid to without touching a thorn, from the top.
      const seen = new Set(['3,1']);
      const from: Array<[number, number]> = [[3, 1]];
      const on = new Map<string, string[]>();
      while (from.length) {
        const [c, r] = from.pop()!;
        const next: string[] = [];
        for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]] as Array<[number, number]>) {
          const [a, b] = slope.slide(c, r, d);
          const at = slope.at(a, b)!;
          expect(at.open).toBe(true);
          expect(a >= 0 && a < COLS).toBe(true);
          if (at.spike || (a === c && b === r)) continue;
          next.push(`${a},${b}`);
          if (b < 140 && !seen.has(`${a},${b}`)) {
            seen.add(`${a},${b}`);
            from.push([a, b]);
          }
        }
        on.set(`${c},${r}`, next);
      }
      // From each of them, the bottom can still be reached.
      const good = new Set<string>();
      for (let grew = true; grew; ) {
        grew = false;
        for (const [k, to] of on) if (!good.has(k) && to.some((t) => good.has(t) || +t.split(',')[1] >= 140)) (good.add(k), (grew = true));
      }
      expect([...on.keys()].filter((k) => !good.has(k)), `seed ${seed}`).toEqual([]);
    }
  });

  it('swipes slide Lilith and score; standing still, the avalanche ends it', () => {
    const { s, api } = stage(3);
    const game = spiritSlide(api);
    for (let i = 0; !s.over && s.t < 120; i++) {
      s.t += 1 / 60;
      if (i < 240 && i % 24 === 0) {
        const [dx, dy] = [[40, 0], [0, 40], [-40, 0], [0, 40]][(i / 24) % 4];
        game.tap(195, 500);
        game.drag!(195 + dx, 500 + dy);
        game.up!();
      }
      game.step(1 / 60);
    }
    expect(s.score).toBeGreaterThan(0);
    expect(s.over).toBe(true);
    expect(s.lives).toBe(0);
  });
});

describe("Reginald's Golem Works", () => {
  it('two alike that touch become the next one up, worth more each time', () => {
    const made: number[] = [];
    const pile = new Pile(300, 360, (n) => made.push(n));
    pile.drop(2, 150, 20);
    for (let i = 0; i < 90; i++) pile.step(1 / 60);
    pile.drop(2, 152, 20);
    for (let i = 0; i < 90; i++) pile.step(1 / 60);
    expect(made).toEqual([3]);
    expect(pile.balls.map((b) => b.n)).toEqual([3]);
    // Two unalike only rest against each other.
    pile.drop(1, 150, 20);
    for (let i = 0; i < 120; i++) pile.step(1 / 60);
    expect(pile.balls.map((b) => b.n).sort()).toEqual([1, 3]);
    expect(GW_POINTS).toHaveLength(PARTS.length);
    for (let i = 1; i < GW_POINTS.length; i++) expect(GW_POINTS[i]).toBeGreaterThan(GW_POINTS[i - 1]);
  });

  it('a shift scores and ends on time (or sooner, if the pile spills over)', () => {
    const { s, api } = stage();
    const game = golemWorks(api);
    while (!s.over && s.t < GW_TIME + 5) {
      s.t += 1 / 60;
      if (Math.round(s.t * 60) % 40 === 0) {
        game.tap(60 + Math.random() * 270, 400);
        game.up!();
      }
      game.step(1 / 60);
    }
    expect(s.over).toBe(true);
    expect(s.score).toBeGreaterThan(50);
  }, 20_000);
});

describe('The star meter', () => {
  it('fills one star after another, each from the last one earned', () => {
    expect(starFill([35, 70, 105], 0)).toEqual([0, 0, 0]);
    expect(starFill([40, 80, 120], 20)).toEqual([0.5, 0, 0]);
    expect(starFill([40, 80, 120], 40)).toEqual([1, 0, 0]);
    expect(starFill([40, 80, 120], 90)).toEqual([1, 1, 0.25]);
    expect(starFill([40, 80, 120], 999)).toEqual([1, 1, 1]);
  });

  it('every minigame has three stars, and five on Expert, each asking for more', () => {
    for (const ev of EVENTS.filter((e) => e.kind === 'minigame'))
      for (const expert of [false, true]) {
        const at = minigameStars(ev, expert);
        expect(at).toHaveLength(expert ? 5 : 3);
        for (let i = 0; i < at.length; i++) expect(at[i]).toBeGreaterThan(i ? at[i - 1] : 0);
      }
  });
});

describe('Ricochet, Spirit Slide and Golem Works in the places of the Shooting Gallery, Icebreaker and Workbench Sort', () => {
  const NEW: Array<[MinigameId, string, string, number]> = [
    ['shootingGallery', "Wilhelm's Ricochet", 'ricochet', 100],
    ['icebreaker', "Lilith's Spirit Slide", 'spiritSlide', 200],
    ['clockworkTower', "Reginald's Golem Works", 'golemWorks', 600],
  ];
  const asks = (game: MinigameId) => GEAR.flatMap((gd) => PRESTIGE[gd.id].feats.flatMap((f, part) => (f.kind === 'minigame' && f.game === game ? [{ id: gd.id, name: gd.name, f, part }] : [])));
  const reload = (s: ReturnType<typeof newGame>, version: number) => {
    const old = JSON.parse(serialize(s));
    old.version = version;
    return deserialize(JSON.stringify(old))!;
  };

  it('go by their own names everywhere, Prestige feats too', () => {
    for (const [id, name] of NEW) {
      expect(eventDef(id).name).toBe(name);
      expect(new Set(asks(id).map((a) => a.f.measure))).toEqual(new Set(['plays', 'stars', 'score']));
      for (const a of asks(id)) expect(prestigeFeatText(a.f, a.name)).toContain(name);
    }
    expect(JSON.stringify(EVENTS)).not.toMatch(/Shooting Gallery|Icebreaker|Workbench/);
  });

  it('start their own best scores and leaderboards; having been played carries over', () => {
    for (const [id, , board] of NEW) {
      const s = newGame(0);
      s.events[id] = { ...s.events[id], best: 90, bestExpert: 70, played: true };
      const back = reload(s, 34).events[id];
      expect([back.best ?? 0, back.bestExpert ?? 0, back.played]).toEqual([0, 0, true]);
      expect(reload(s, 35).events[id].best).toBe(90);
      expect([boardFor(id)!.id, boardFor(id, true)!.id]).toEqual([board, `${board}-x`]);
    }
  });

  it("Prestige's point feats take about as many plays as the ones that count plays; points from before keep their share", () => {
    const was: Record<number, number> = { 1150: 460, 1200: 480, 1250: 500, 1300: 520, 2100: 420, 6600: 400 };
    for (const [id, , , run] of NEW) {
      const plays = asks(id).filter((a) => a.f.measure === 'plays').map((a) => a.f.count);
      const points = asks(id).filter((a) => a.f.measure === 'score');
      for (const a of points) {
        expect(a.f.count / run, a.id).toBeGreaterThanOrEqual(Math.min(...plays) - 1);
        expect(a.f.count / run, a.id).toBeLessThanOrEqual(Math.max(...plays) + 1);
      }
      const load = (share: number, version: number) => {
        const s = newGame(0);
        for (const a of points) s.regression.prestige.prog[a.id] = PRESTIGE[a.id].feats.map((_, i) => (i === a.part ? was[a.f.count] * share : 0));
        const back = reload(s, version);
        return points.map((a) => back.regression.prestige.prog[a.id][a.part]);
      };
      expect(load(0.5, 34)).toEqual(points.map((a) => a.f.count / 2));
      expect(load(1, 34)).toEqual(points.map((a) => a.f.count));
      expect(load(1, 35)).toEqual(points.map((a) => was[a.f.count]));
    }
  });

  it('pay gold as the others do up to 3 stars, then a fifth as much a point', () => {
    const g = new Game(newGame(0), () => 0.99);
    for (const [id] of NEW) {
      const par = eventDef(id).rewards!.par;
      const pay = (score: number) => g.minigameReward(id, score).gold / g.minigameReward(id, par).gold;
      const top = Math.max(...minigameStars(eventDef(id)));
      expect(pay(top)).toBeCloseTo(top / par, 3);
      expect(pay(top + par)).toBeCloseTo(top / par + 0.2, 3);
    }
  });
});
