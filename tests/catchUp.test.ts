import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { Field } from '../src/core/field';
import { Game } from '../src/core/game';
import { mergeSample, sampleSteps } from '../src/core/sampler';
import { deserialize, serialize } from '../src/core/state';

/** A late save from the dev presets (Hunters recruited, geared and stationed). */
const late = () => {
  const raw = JSON.parse(readFileSync('public/dev-presets.json', 'utf8'))['meteors-start'];
  return deserialize(JSON.stringify(raw))!;
};
const seeded = (seed: number) => () => (seed = (seed * 48271) % 2147483647) / 2147483647;

describe('the time a minigame takes, made up (Game.catchUp)', () => {
  it('pays about what the fight would have, and leaves the live readings alone', () => {
    const start = late();
    // The area's group measured, as the background sampler does while you play.
    const g0 = new Game(start, seeded(7));
    const group = ['main' as const, ...g0.helpersHere];
    const run = sampleSteps({ save: serialize(start), area: start.area, group, seconds: 120, view: { w: 390, h: 420 } }, seeded(11));
    let r = run.next();
    while (!r.done) r = run.next();
    start.samples[start.area] = mergeSample(undefined, group, g0.sampleSig(start.area, group), r.value);

    const played = new Game(deserialize(serialize(start))!, seeded(3));
    const field = new Field(played);
    field.setView(390, 420);
    const paid = new Game(deserialize(serialize(start))!, seeded(3));
    const gold0 = start.stats.totalGold;
    const kills0 = start.stats.totalKills;
    for (let t = 0; t < 90; t += 0.05) {
      played.tick(0.05);
      field.update(0.05);
    }
    expect(paid.liveGold()).toBeNull();
    paid.catchUp(90);
    expect(paid.liveGold()).toBeNull();
    const ratio = (a: number, b: number) => a / b;
    const kills = ratio(paid.state.stats.totalKills - kills0, played.state.stats.totalKills - kills0);
    const gold = ratio(paid.state.stats.totalGold - gold0, played.state.stats.totalGold - gold0);
    expect(kills).toBeGreaterThan(0.85);
    expect(kills).toBeLessThan(1.2);
    expect(gold).toBeGreaterThan(0.8);
    expect(gold).toBeLessThan(1.3);
  }, 60_000);

  it('moves every clock on by the time it took, and nothing more', () => {
    const g = new Game(late(), seeded(5));
    g.state.buffs.huntingPractice = 100;
    g.state.energy = 0;
    const away = g.state.stats.away;
    const played = g.state.stats.played;
    g.catchUp(62);
    expect(g.state.buffs.huntingPractice).toBeCloseTo(38, 5);
    expect(g.state.energy).toBeCloseTo(62 / g.energyRegen, 5);
    expect(g.state.stats.away).toBe(away);
    expect(g.state.stats.played).toBe(played);
    // A buff that runs out part-way stops at nothing.
    g.catchUp(60);
    expect(g.state.buffs.huntingPractice).toBe(0);
  });
});
