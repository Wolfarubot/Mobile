import { describe, expect, it } from 'vitest';
import { earningsOver } from '../src/core/earnings';
import { Game } from '../src/core/game';
import { regress } from '../src/core/regression';
import { decodeSaveCode } from '../src/core/saveCode';
import { deserialize, newGame, serialize } from '../src/core/state';
import { SAVE_PART, saveParts } from '../src/ui/feedback';

const HOUR = 3600;
const game = () => {
  const g = new Game(newGame(0), () => 0.99);
  let now = 0;
  g.clock = () => now;
  const play = (sec: number, gold: number) => {
    for (let i = 0; i < sec; i++) {
      now += 1000;
      g.state.stats.totalGold += gold;
      g.notePlay(1);
    }
    g.state.lastSeen = now;
  };
  const away = (sec: number) => g.applyOffline((now += sec * 1000));
  return { g, play, away, now: () => now };
};

describe('The earnings log', () => {
  it('logs play and times away apart, with what each brought in', () => {
    const { g, play, away, now } = game();
    play(600, 5);
    const r = away(8 * HOUR);
    play(60, 5);
    const all = earningsOver(g.state.earnings, 24 * HOUR, now());
    expect(all.play.sec).toBeCloseTo(660);
    // (The first second of each stretch only opens it.)
    expect(all.play.gold).toBeGreaterThanOrEqual(3280);
    expect(all.play.gold).toBeLessThanOrEqual(3300);
    expect(all.away.gold).toBeCloseTo(r.gold);
    const a = g.state.earnings.find((e) => e.k === 'a')!;
    expect([a.sec, a.paid]).toEqual([8 * HOUR, Math.round(r.seconds)]);
    // Just the last minute: none of the time away.
    expect(earningsOver(g.state.earnings, 60, now()).away.sec).toBe(0);
  });

  it('adds a later doubling to the time away, and stays small', () => {
    const { g, play, away, now } = game();
    const r = away(HOUR);
    play(5, 0);
    g.doubleOffline(r);
    play(5, 0);
    const t = earningsOver(g.state.earnings, 24 * HOUR, now());
    expect(t.away.gold).toBeCloseTo(r.gold);
    expect(t.play.gold).toBeCloseTo(0);
    for (let i = 0; i < 400; i++) away(60);
    expect(g.state.earnings.length).toBeLessThanOrEqual(150);
  });

  it('lives through saving and a Regression, and drops anything odd', () => {
    const { g, away, now } = game();
    away(HOUR);
    const s = deserialize(serialize(g.state))!;
    expect(s.earnings).toEqual(g.state.earnings);
    const next = regress(s, now()).state;
    expect(next.earnings.map((e) => e.k)).toEqual(['a', 'r']);
    const bad = JSON.parse(serialize(g.state));
    bad.earnings = [{ k: 'a', t: 'x' }, null, 7];
    expect(deserialize(JSON.stringify(bad))!.earnings).toEqual([]);
  });

  it("a save sent with feedback loads again, without the Hunter's name or receipts", async () => {
    const { g, away } = game();
    away(HOUR);
    g.state.settings.name = 'Somebody';
    g.state.iapTx = ['receipt-1'];
    const parts = await saveParts(g.state);
    expect(parts.length).toBeGreaterThan(0);
    for (const p of parts) expect(p.length).toBeLessThanOrEqual(SAVE_PART);
    const back = (await decodeSaveCode(parts.join('')))!;
    expect([back.settings.name, back.iapTx]).toEqual(['', []]);
    expect(back.earnings).toEqual(g.state.earnings);
    expect([g.state.settings.name, g.state.iapTx.length]).toEqual(['Somebody', 1]);
  });
});
