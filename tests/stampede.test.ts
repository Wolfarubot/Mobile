import { describe, expect, it } from 'vitest';
import { eventDef, EVENTS, GEAR, minigameStars, type GearId } from '../src/core/balance';
import { Game } from '../src/core/game';
import { boardFor } from '../src/core/leaderboards';
import { PRESTIGE } from '../src/core/prestige';
import { prestigeFeatText } from '../src/core/prestigeText';
import { deserialize, newGame, serialize } from '../src/core/state';
import { applyOp, StampedeRun, SHOWN } from '../src/ui/minigames/stampedeRun';

const rng = (seed: number) => () => (seed = (seed * 48271) % 2147483647) / 2147483647;
const median = (xs: number[]) => [...xs].sort((a, b) => a - b)[xs.length >> 1];

/** Plays a run with the test player: when each score is reached, and how it ended. */
function play(seed: number, expert: boolean, goal: number): { at: number; end: number; score: number; run: StampedeRun } {
  const run = new StampedeRun(expert, rng(seed * 7919 + 13));
  let score = 0;
  let at = Infinity;
  while (!run.over && run.t < 200) {
    run.steer();
    run.step(1 / 60);
    for (const e of run.events) if (e.type === 'points') score += e.n;
    run.events.length = 0;
    if (score >= goal && at === Infinity) at = run.t;
  }
  return { at, end: run.t, score, run };
}

describe("Norm's Stampede", () => {
  it('3 stars come within about 45 seconds, and good runs go on for minutes', () => {
    const stars = minigameStars(eventDef('meteorBounce'));
    const runs = Array.from({ length: 24 }, (_, i) => play(i, false, stars[2]));
    expect(median(runs.map((r) => r.at))).toBeLessThanOrEqual(45);
    expect(median(runs.map((r) => r.end))).toBeGreaterThan(90);
  }, 30_000);

  it("Expert's five stars take longer, but not much over a minute", () => {
    const stars = minigameStars(eventDef('meteorBounce'), true);
    const at = median(Array.from({ length: 24 }, (_, i) => play(i, true, stars[4]).at));
    expect(at).toBeGreaterThan(40);
    expect(at).toBeLessThan(80);
  });

  it('gates never take the last Norm; the crowd counts past the ones drawn', () => {
    expect(applyOp(1, { k: 'd', v: 3 })).toBe(1);
    expect(applyOp(5, { k: '-', v: 40 })).toBe(1);
    expect(applyOp(20_000, { k: 'x', v: 2 })).toBe(40_000);
    const { run } = play(3, false, 60);
    expect(run.best).toBeGreaterThan(SHOWN);
    expect(run.norms.length).toBeLessThanOrEqual(SHOWN);
  });

  it("left alone, a run ends (nobody steers round the Golem's rocks for you)", () => {
    const run = new StampedeRun(false, rng(5));
    for (let i = 0; i < 60 * 600 && !run.over; i++) run.step(1 / 60);
    expect(run.over).toBe(true);
    expect(run.n).toBe(0);
  });

  it("starts its own best scores and leaderboard: Meteor Bounce's don't carry over", () => {
    const s = newGame(0);
    s.events.meteorBounce = { ...s.events.meteorBounce, best: 90, bestExpert: 70, played: true };
    const old = JSON.parse(serialize(s));
    old.version = 31;
    const back = deserialize(JSON.stringify(old))!.events.meteorBounce;
    expect([back.best ?? 0, back.bestExpert ?? 0, back.played]).toEqual([0, 0, true]);
    expect(deserialize(serialize(s))!.events.meteorBounce.best).toBe(90);
    expect([boardFor('meteorBounce')!.id, boardFor('meteorBounce', true)!.id]).toEqual(['normStampede', 'normStampede-x']);
  });

  it("every Prestige feat that asked for Meteor Bounce's plays, stars or points goes by Norm's Stampede", () => {
    const asks = GEAR.flatMap((gd) => PRESTIGE[gd.id].feats.flatMap((f, part) => (f.kind === 'minigame' && f.game === 'meteorBounce' ? [{ id: gd.id, name: gd.name, f, part }] : [])));
    expect(new Set(asks.map((a) => a.f.measure))).toEqual(new Set(['plays', 'stars', 'score']));
    for (const a of asks) expect(prestigeFeatText(a.f, a.name)).toMatch(/Norm's Stampede/);
    expect(JSON.stringify(EVENTS)).not.toMatch(/Meteor Bounce/);
    const s = newGame(0);
    s.regression.tree.itemPrestige = 1;
    // Progress from Meteor Bounce is kept, and a Stampede run adds to it.
    const kept = asks.find((a) => a.f.measure === 'score')!;
    s.regression.prestige.prog[kept.id] = PRESTIGE[kept.id].feats.map((_, i) => (i === kept.part ? 100 : 0));
    const g = new Game(s, () => 0.99);
    g.finishMinigame('meteorBounce', 65);
    const got = (a: { id: GearId; part: number }) => g.state.regression.prestige.prog[a.id]?.[a.part] ?? 0;
    for (const a of asks) expect(got(a), a.id).toBe(a.f.measure === 'plays' ? 1 : a.f.measure === 'stars' ? 3 : a === kept ? 165 : 65);
  });

  it('pays gold as the other minigames do up to 3 stars, then a fifth as much a point', () => {
    const g = new Game(newGame(0), () => 0.99);
    const par = eventDef('meteorBounce').rewards!.par;
    for (const expert of [false, true]) {
      const pay = (score: number) => g.minigameReward('meteorBounce', score, expert).gold;
      const one = pay(par);
      const top = Math.max(...minigameStars(eventDef('meteorBounce'), expert));
      expect(one).toBeGreaterThan(0);
      expect(pay(top / 2) / one).toBeCloseTo(top / 2 / par);
      expect(pay(top) / one).toBeCloseTo(top / par);
      expect(pay(top + 100) / one).toBeCloseTo((top + 20) / par);
    }
    // A middling run (about 125 points) and a great one (350), against a par score's gold.
    const share = (score: number) => g.minigameReward('meteorBounce', score).gold / g.minigameReward('meteorBounce', par).gold;
    expect(share(125)).toBeCloseTo(1.825);
    expect(share(350)).toBeCloseTo(2.95);
    // The others pay the same for every point.
    const hp = eventDef('huntingPractice').rewards!.par;
    expect(g.minigameReward('huntingPractice', hp * 5).gold / g.minigameReward('huntingPractice', hp).gold).toBeCloseTo(5);
  });

  it("Prestige's point feats take about as many Stampede runs as the ones that count plays; points from before keep their share", () => {
    const asks = GEAR.flatMap((gd) => PRESTIGE[gd.id].feats.flatMap((f, part) => (f.kind === 'minigame' && f.game === 'meteorBounce' ? [{ id: gd.id, f, part }] : [])));
    const plays = asks.filter((a) => a.f.measure === 'plays').map((a) => a.f.count);
    const points = asks.filter((a) => a.f.measure === 'score');
    // A run by the middling test player pays about 125 points.
    for (const a of points) {
      expect(a.f.count / 125, a.id).toBeGreaterThanOrEqual(Math.min(...plays) - 1);
      expect(a.f.count / 125, a.id).toBeLessThanOrEqual(Math.max(...plays) + 1);
    }
    // Before v34 they asked for 480 and 520: half of that is still half, and what was met is still met.
    const was = (n: number): number => (n === 1500 ? 480 : 520);
    const load = (share: number, version: number) => {
      const s = newGame(0);
      for (const a of points) s.regression.prestige.prog[a.id] = PRESTIGE[a.id].feats.map((_, i) => (i === a.part ? was(a.f.count) * share : 0));
      const old = JSON.parse(serialize(s));
      old.version = version;
      const back = deserialize(JSON.stringify(old))!;
      return points.map((a) => back.regression.prestige.prog[a.id][a.part]);
    };
    expect(load(0.5, 31)).toEqual(points.map((a) => a.f.count / 2));
    expect(load(1, 33)).toEqual(points.map((a) => a.f.count));
    expect(load(1, 34)).toEqual(points.map((a) => was(a.f.count)));
  });
});
