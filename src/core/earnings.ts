import { runWorth, shardsPaid } from './regression';
import type { GameState } from './state';

/**
 * The earnings log (Account → Earnings, and in every save sent with feedback): what each stretch of play and each time
 * away brought in, for the last two days. It shows players what they've earned lately, and shows us, from a save, what
 * a time away really paid.
 */
export interface EarnEntry {
  /** 'p' a stretch of play, 'a' a time away, 'r' a Regression. */
  k: 'p' | 'a' | 'r';
  /** When it ended (epoch ms), and how long it lasted in real seconds. */
  t: number;
  sec: number;
  gold: number;
  /** Materials gained, of every kind together. */
  mats: number;
  /** Memory Shards a Regression would have paid before and after (a Regression: 0, and what it paid). */
  s0: number;
  s1: number;
  /** A time away: the seconds that counted (after the cap), the area, and whether its rates were measured (1) or estimated (0). */
  paid?: number;
  area?: string;
  m?: 0 | 1;
}

/** A stretch of play is logged in slices this long (s), joined into hours once they're PLAY_JOIN_AFTER (ms) old. */
const PLAY_SLICE = 300;
const PLAY_JOIN_AFTER = 2 * 3600_000;
const HOUR = 3600;
/** Times away shorter than this (s) count as part of the play around them. */
export const AWAY_LOGGED = 10;
const KEEP_MS = 48 * 3600_000;
const KEEP_ENTRIES = 150;

const matsTotal = (s: GameState): number => Object.values(s.stats.matGained).reduce<number>((a, n) => a + (n ?? 0), 0);
const shards = (s: GameState): number => shardsPaid(s, runWorth(s).total);
interface Mark {
  gold: number;
  mats: number;
  shards: number;
}
export const markEarnings = (s: GameState): Mark => ({ gold: s.stats.totalGold, mats: matsTotal(s), shards: shards(s) });

function push(s: GameState, e: EarnEntry): void {
  const old = e.t - PLAY_JOIN_AFTER;
  const out: EarnEntry[] = [];
  for (const x of [...s.earnings, e]) {
    if (x.t < e.t - KEEP_MS) continue;
    const last = out[out.length - 1];
    if (last && x !== e && x.k === 'p' && last.k === 'p' && x.t < old && last.sec + x.sec <= HOUR) out[out.length - 1] = { ...last, t: x.t, sec: last.sec + x.sec, gold: last.gold + x.gold, mats: last.mats + x.mats, s1: x.s1 };
    else out.push(x);
  }
  s.earnings = out.slice(-KEEP_ENTRIES);
}

/** Keeps a game's log: play as it goes on, each time away as it's paid. */
export class EarningsLog {
  private open: { entry: EarnEntry; from: Mark } | null = null;

  /** `dt` more seconds played (about once a second). */
  play(s: GameState, dt: number, now: number): void {
    const m = markEarnings(s);
    if (!this.open || this.open.entry.sec >= PLAY_SLICE || s.earnings[s.earnings.length - 1] !== this.open.entry) {
      // What came in since the last slice (this first second) starts the next one.
      const from = this.open?.from && s.earnings[s.earnings.length - 1] === this.open.entry ? { gold: this.open.from.gold + this.open.entry.gold, mats: this.open.from.mats + this.open.entry.mats, shards: this.open.entry.s1 } : m;
      const entry: EarnEntry = { k: 'p', t: now, sec: 0, gold: 0, mats: 0, s0: from.shards, s1: from.shards };
      push(s, entry);
      this.open = { entry, from };
    }
    const { entry, from } = this.open;
    entry.t = now;
    entry.sec += dt;
    entry.gold = Math.max(0, m.gold - from.gold);
    entry.mats = Math.max(0, m.mats - from.mats);
    entry.s1 = m.shards;
  }

  /** A time away was just paid; `from` is how things stood before it. */
  away(s: GameState, from: Mark, now: number, away: number, paid: number, measured: boolean): void {
    if (away < AWAY_LOGGED) return;
    const m = markEarnings(s);
    push(s, { k: 'a', t: now, sec: Math.round(away), paid: Math.round(paid), gold: m.gold - from.gold, mats: m.mats - from.mats, s0: from.shards, s1: m.shards, area: s.area, m: measured ? 1 : 0 });
    this.open = null;
  }

  /** The last time away was doubled (an ad): the extra is its, not the play's since. */
  doubled(s: GameState, from: Mark): void {
    const e = [...s.earnings].reverse().find((x) => x.k === 'a');
    if (!e) return;
    const m = markEarnings(s);
    e.gold += m.gold - from.gold;
    e.mats += m.mats - from.mats;
    e.s1 += m.shards - from.shards;
    if (this.open) this.open.from = { gold: this.open.from.gold + m.gold - from.gold, mats: this.open.from.mats + m.mats - from.mats, shards: this.open.from.shards };
  }
}

/** The log a new run starts with: the old one, and the Regression that ended it. */
export function regressEarnings(old: GameState, paid: number, now: number): EarnEntry[] {
  const s = { earnings: old.earnings.map((e) => ({ ...e })) } as GameState;
  push(s, { k: 'r', t: now, sec: 0, gold: 0, mats: 0, s0: 0, s1: paid });
  return s.earnings;
}

export interface EarnTotal {
  sec: number;
  gold: number;
  mats: number;
  shards: number;
}

/** What the last `period` seconds brought in, playing and away (a stretch only partly inside counts by its share). */
export function earningsOver(log: readonly EarnEntry[], period: number, now: number): { play: EarnTotal; away: EarnTotal } {
  const zero = (): EarnTotal => ({ sec: 0, gold: 0, mats: 0, shards: 0 });
  const out = { play: zero(), away: zero() };
  const since = now - period * 1000;
  for (const e of log) {
    if (e.k === 'r' || e.t <= since) continue;
    const share = e.sec > 0 ? Math.min(1, (e.t - since) / (e.sec * 1000)) : 1;
    const to = e.k === 'p' ? out.play : out.away;
    to.sec += e.sec * share;
    to.gold += e.gold * share;
    to.mats += e.mats * share;
    to.shards += Math.max(0, e.s1 - e.s0) * share;
  }
  return out;
}

/** A saved log, anything odd in it dropped. */
export function cleanEarnings(v: unknown): EarnEntry[] {
  if (!Array.isArray(v)) return [];
  const num = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n) && n >= 0;
  return v.filter((e): e is EarnEntry => !!e && typeof e === 'object' && ['p', 'a', 'r'].includes(e.k) && num(e.t) && num(e.sec) && num(e.gold) && num(e.mats) && num(e.s0) && num(e.s1)).slice(-KEEP_ENTRIES);
}
