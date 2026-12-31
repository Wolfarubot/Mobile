import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { BOARDS, NAME_ADJECTIVES, NAME_NOUNS, boardFor, boardKey, boardName, better, periodEnds, periodKey, validScore, weekNumber, dayNumber } from '../src/core/leaderboards';
import { EVENTS, REGRESSION_TREE, homeEvent } from '../src/core/balance';
import { Game, type GameEvent } from '../src/core/game';
import { newGame, deserialize, serialize } from '../src/core/state';

describe('Leaderboards', () => {
  it('every minigame has a normal and an Expert board, every Boss Rush event one; timed ones are lower-is-better', () => {
    const games = EVENTS.filter((e) => e.kind === 'minigame' && !e.echo);
    for (const ev of games) {
      // (Games that took another's place have boards of their own.)
      const id = { meteorBounce: 'normStampede', shootingGallery: 'ricochet', icebreaker: 'spiritSlide', clockworkTower: 'golemWorks' }[ev.minigame as string] ?? ev.minigame;
      expect(boardFor(ev.id)?.id).toBe(id);
      expect(boardFor(ev.id, true)?.id).toBe(`${id}-x`);
    }
    // Ba'al's other two songs have a pair each too.
    expect(BOARDS).toHaveLength(games.length * 2 + 4 + 3);
    expect(boardFor('rushTimeAttack')).toMatchObject({ low: true, min: 12 });
    expect(boardFor('rushTagTeam')).toMatchObject({ low: true });
    expect(boardFor('rushAssault')).toMatchObject({ low: false });
    expect(boardFor(EVENTS.find((e) => e.kind === 'guardian')!.id)).toBeUndefined();
    const t = boardFor('rushTimeAttack')!;
    expect(better(t, 100, 120)).toBe(true);
    expect(better(t, 130, 120)).toBe(false);
    expect(better(boardFor('runeMatch')!, 130, 120)).toBe(true);
    expect(validScore(boardFor('runeMatch')!, 12.5)).toBe(false);
    expect(validScore(boardFor('runeMatch')!, 0)).toBe(false);
  });

  it('days and weeks are UTC, a week running Monday to Sunday', () => {
    const mon = Date.UTC(2026, 10, 30); // Monday 30 November 2026
    expect(new Date(mon).getUTCDay()).toBe(1);
    expect(weekNumber(mon - 1)).toBe(weekNumber(mon) - 1); // Sunday night is last week
    expect(weekNumber(mon + 6 * 86_400_000 + 86_399_000)).toBe(weekNumber(mon)); // Sunday night is still this week
    expect(periodKey('day', mon)).toBe(`d${dayNumber(mon)}`);
    expect(periodKey('all', mon)).toBe('all');
    expect(periodEnds('day', mon + 5000)).toBe(mon + 86_400_000);
    expect(periodEnds('week', mon + 3 * 86_400_000)).toBe(mon + 7 * 86_400_000);
    expect(boardKey('runeMatch-x', 'week', mon)).toBe(`runeMatch-x~w${weekNumber(mon)}`);
  });

  it('generated names: steady for an account, new with each reroll, only from the word lists', () => {
    expect(boardName('abc', 0)).toBe(boardName('abc', 0));
    const names = new Set(Array.from({ length: 50 }, (_, i) => boardName('abc', i)));
    expect(names.size).toBeGreaterThan(45);
    for (const n of names) {
      const [a, b, num] = n.split(' ');
      expect(NAME_ADJECTIVES).toContain(a);
      expect(NAME_NOUNS).toContain(b);
      expect(num).toMatch(/^#\d{4}$/);
    }
  });

  it('the database rules know the same boards and words as the game', () => {
    const rules = readFileSync('firestore.rules', 'utf8');
    const inRules = [...rules.matchAll(/'([\w-]+)': \[(\d+), (\d+), (true|false)\]/g)].map((m) => [m[1], +m[2], +m[3], m[4] === 'true']);
    // The boards of games since replaced stay open for players who haven't updated yet.
    const retired = ['meteorBounce', 'shootingGallery', 'icebreaker', 'clockworkTower'].flatMap((id) => [id, `${id}-x`]);
    expect(inRules.filter((b) => !retired.includes(b[0] as string))).toEqual(BOARDS.map((b) => [b.id, b.min, b.max, b.low]));
    expect(inRules.filter((b) => retired.includes(b[0] as string))).toHaveLength(8);
    const list = (fn: string) => [...rules.match(new RegExp(`function ${fn}\\(\\) \\{\\s*return \\[([^\\]]+)\\]`))![1].matchAll(/'(\w+)'/g)].map((m) => m[1]);
    expect(list('adjectives')).toEqual([...NAME_ADJECTIVES]);
    expect(list('nouns')).toEqual([...NAME_NOUNS]);
  });

  it('a finished play and a Boss Rush tell the leaderboards their score (a Rift Echo play, its own game\'s)', () => {
    const g = new Game(newGame(0), () => 0.5);
    const seen: GameEvent[] = [];
    g.on((e) => e.type === 'score' && seen.push(e));
    g.finishMinigame('huntingPractice', 23);
    g.finishMinigame('huntingPractice', 0);
    expect(seen).toEqual([{ type: 'score', event: 'huntingPractice', expert: false, score: 23 }]);
    const echo = EVENTS.find((e) => e.echo)!;
    g.finishMinigame(echo.id, 9, true);
    const home = homeEvent(EVENTS.find((e) => e.echo)!.minigame!);
    expect(seen[1]).toMatchObject({ event: home.id, expert: true, score: 9 });
    // Guardian Assault: however many were brought down.
    const r = new Game(newGame(0), () => 0.5);
    r.state.energy = 99;
    for (const n of REGRESSION_TREE) if (n.flag === 'bossRush' || n.id === 'unbound-rift') r.state.regression.tree[n.id] = 1;
    const got: GameEvent[] = [];
    r.on((e) => e.type === 'score' && got.push(e));
    expect(r.startEvent('rushAssault')).toBe(true);
    r.rush!.down = 4; // (as if four had fallen)
    r.endRush(false);
    expect(got).toEqual([{ type: 'score', event: 'rushAssault', expert: false, score: 4 }]);
    // A Time Attack that runs out of time isn't a time.
    expect(r.startEvent('rushTimeAttack')).toBe(true);
    r.endRush(false);
    expect(got).toHaveLength(1);
  });

  it('the name\'s reroll count rides along in the save', () => {
    const s = newGame(0);
    expect(s.lbRoll).toBe(0);
    s.lbRoll = 3;
    expect(deserialize(serialize(s))!.lbRoll).toBe(3);
  });

  it('leaderboard uploads: unasked (null) in a new save, then on or off as answered, kept in the save', () => {
    const s = newGame(0);
    expect(s.settings.lbUpload).toBeNull();
    expect(deserialize(serialize(s))!.settings.lbUpload).toBeNull();
    s.settings.lbUpload = false;
    expect(deserialize(serialize(s))!.settings.lbUpload).toBe(false);
    s.settings.lbUpload = true;
    expect(deserialize(serialize(s))!.settings.lbUpload).toBe(true);
  });
});
