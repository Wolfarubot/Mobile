import { MINIGAME_BUFFS, type AreaId, type EnemyId, type MaterialId, type MinigameId } from './balance';
import { Field } from './field';
import { Game, type Shooter } from './game';
import { deserialize, type FieldSample } from './state';

/**
 * Background battlefield samples: a hidden copy of an area's battlefield, run faster than real time with the
 * group farming there, measures what they actually manage (kills, gold, drops, knockouts). Offline gains and
 * stationed Hunters earn at the measured rates, so they match what you see when you watch them play.
 */

/** Simulated seconds before measuring (the field starts empty), and measured per run. */
export const SAMPLE_WARMUP = 10;
export const SAMPLE_RUN = 30;
/** Step size, as the live field runs at 30+ fps. */
export const SAMPLE_DT = 1 / 30;
/** Measured seconds after which a sample is settled (no more runs until the group or its strength changes). */
export const SAMPLE_SETTLED = 300;
/** Seconds kept at most: older runs count for less beyond this (a rolling average). */
export const SAMPLE_KEEP = 600;

/** One run's job: a copy of the save, the area, the group (its first Hunter stands in the middle), the view. */
export interface SampleJob {
  save: string;
  area: AreaId;
  group: Shooter[];
  seconds: number;
  view: { w: number; h: number };
  /** Step size (default SAMPLE_DT); the pacing sim can take bigger steps to run faster. */
  dt?: number;
}

export type SampleRun = Omit<FieldSample, 'sig' | 'group'>;

/** Runs a hidden battlefield for `job.seconds` (after the warm-up) and returns what happened in it. */
export function runSample(job: SampleJob, rng: () => number = Math.random): SampleRun {
  const run = sampleSteps(job, rng);
  for (;;) {
    const r = run.next();
    if (r.done) return r.value;
  }
}

/**
 * runSample a slice at a time: it yields after every step (a step is a millisecond or so of work), so whoever runs it can rest in between (the
 * worker does, to leave the game the processor) without changing the result.
 */
export function* sampleSteps(job: SampleJob, rng: () => number = Math.random): Generator<void, SampleRun> {
  const state = deserialize(job.save)!;
  state.area = job.area;
  // Only the group is on this field; everyone else stays home (and no background farming runs in the copy).
  for (const [id, h] of Object.entries(state.hunters)) h.station = h.recruited && job.group.includes(id as Shooter) ? job.area : null;
  // Without timed minigame buffs: the sample is the group's own pace, and the buffs running at any time scale it
  // (Game.ratesFor), so a buff ending doesn't leave a boosted sample behind.
  for (const id of Object.keys(state.buffs) as MinigameId[]) if (MINIGAME_BUFFS[id].kind === 'timed') delete state.buffs[id];
  state.echo = {};
  // A Totem standing there stays up for the whole sample.
  if (state.totem) state.totemCharge[state.totem.area] = Infinity;
  // Divine abilities stay held: what they bring in is added on its own (Game.tickDivine, applyOffline), not measured.
  state.divine = { cd: {}, hold: state.inventory.map((i) => i.uid) };
  const game = new Game(state, rng);
  const field = new Field(game, job.group[0]);
  field.setView(job.view.w, job.view.h);
  const dt = job.dt ?? SAMPLE_DT;
  const step = (): void => {
    game.tick(dt);
    field.update(dt);
  };
  for (let t = 0; t < SAMPLE_WARMUP; t += dt) {
    step();
    field.drainEvents();
    yield;
  }
  // The counters start from nothing (this is a copy): a late save's lifetime gold (10^23 and up) can't register a
  // few thousand more, so measuring the difference made an early area's gold come out as 0.
  state.stats.totalGold = 0;
  state.stats.matGained = {};
  state.stats.hunterKills = {};
  const kills0 = Object.fromEntries(Object.entries(state.bestiary).map(([id, b]) => [id, b.kills]));
  const gold0 = state.stats.totalGold;
  const mats0 = { ...state.stats.matGained };
  const hk0 = { ...state.stats.hunterKills };
  const dmg0 = new Map(game.dealt);
  const out: SampleRun = { seconds: 0, kills: {}, gold: 0, materials: {}, stuns: {}, down: {}, hunterKills: {} };
  let t = 0;
  for (; t < job.seconds; t += dt) {
    step();
    for (const e of field.drainEvents()) if (e.type === 'stun') out.stuns[e.who] = (out.stuns[e.who] ?? 0) + 1;
    for (const who of job.group) if (field.isDown(who)) out.down[who] = (out.down[who] ?? 0) + dt;
    yield;
  }
  out.seconds = t;
  for (const [id, b] of Object.entries(state.bestiary) as [EnemyId, { kills: number }][]) if (b.kills > kills0[id]) out.kills[id] = b.kills - kills0[id];
  out.gold = state.stats.totalGold - gold0;
  for (const [m, n] of Object.entries(state.stats.matGained) as [MaterialId, number][]) if (n > (mats0[m] ?? 0)) out.materials[m] = n - (mats0[m] ?? 0);
  for (const [sh, n] of Object.entries(state.stats.hunterKills) as [Shooter, number][]) if (n > (hk0[sh] ?? 0)) out.hunterKills[sh] = n - (hk0[sh] ?? 0);
  out.damage = {};
  for (const sh of job.group) out.damage[sh] = (game.dealt.get(sh) ?? 0) - (dmg0.get(sh) ?? 0);
  return out;
}

const addCounts = <K extends string>(a: Partial<Record<K, number>>, b: Partial<Record<K, number>>, k: number): Partial<Record<K, number>> => {
  const out: Partial<Record<K, number>> = {};
  for (const [id, n] of Object.entries(a) as [K, number][]) out[id] = n * k;
  for (const [id, n] of Object.entries(b) as [K, number][]) out[id] = (out[id] ?? 0) + n;
  return out;
};

/**
 * Adds a run to an area's sample. A sample for another group or strength is replaced; past SAMPLE_KEEP seconds
 * the older runs are scaled down, so the sample follows small changes the strength check rounds away.
 */
export function mergeSample(old: FieldSample | undefined, group: Shooter[], sig: string, run: SampleRun): FieldSample {
  // (A sample from before damage was measured starts over, so its damage and seconds cover the same runs.)
  const same = !!old && old.sig === sig && sameGroup(old.group, group) && (!!old.damage || !run.damage);
  const k = same ? Math.min(1, Math.max(0, SAMPLE_KEEP - run.seconds) / old!.seconds) : 0;
  const base: FieldSample = same ? old! : { group, sig, seconds: 0, kills: {}, gold: 0, materials: {}, stuns: {}, down: {}, hunterKills: {} };
  return {
    group,
    sig,
    seconds: base.seconds * k + run.seconds,
    kills: addCounts(base.kills, run.kills, k),
    gold: base.gold * k + run.gold,
    materials: addCounts(base.materials, run.materials, k),
    stuns: addCounts(base.stuns, run.stuns, k),
    down: addCounts(base.down, run.down, k),
    hunterKills: addCounts(base.hunterKills, run.hunterKills, k),
    ...(run.damage ? { damage: addCounts(base.damage ?? {}, run.damage, k) } : {}),
  };
}

/** The same Hunters, in any order. */
export function sameGroup(a: readonly string[], b: readonly string[]): boolean {
  return a.length === b.length && a.every((x) => b.includes(x));
}
