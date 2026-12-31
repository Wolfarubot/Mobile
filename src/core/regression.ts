import { PRESTIGE } from './prestige';
import { isUnboundId, unboundBase, unboundId, type BaseGearId, KEEP_EMPOWER_MORE, KEEP_EMPOWER_SHARE, OLD_HAUNTS, GEAR_WORTH_WEIGHT, gearCost, gearDef, HUNTERS, itemCost, itemDef, ITEMS, MATERIAL_WORTH, modCost, modGold, REGRESSION_TREE, regTreeMult, shardsFor, UNBOUND_TOTEMS, type MaterialId } from './balance';
import { regressEarnings } from './earnings';
import { newGame, type GameState, type GearItem, type Invested } from './state';

/**
 * Regression: going back to day 1 in the Wandering Woods for Memory Shards. Your Hunter and every Guild Hunter keep
 * their training, levels and skill trees (Guild Hunters must be recruited again, and come back as they were); gold,
 * materials, gear, Upgrades, areas, events and the Bestiary start over (but each event's best scores, Expert
 * mode, and whether it was ever played). Gems, premium items, quests, minigame buffs, settings and the Regression Tree are kept. Shards are paid on the run's worth: gold, materials and
 * everything invested in gear and Upgrades, in gold (MATERIAL_WORTH prices each material; gear counts
 * GEAR_WORTH_WEIGHT times over, so the time spent on it pays off).
 */

/** Adds a spend to a piece's record (started, for pieces from before it was kept, from its estimate). */
export function invest(item: GearItem, gold: number, mats: Partial<Record<MaterialId, number>>): void {
  const inv = (item.invested ??= estimateInvested(item));
  inv.gold += gold;
  for (const [m, n] of Object.entries(mats) as [MaterialId, number][]) inv.mats[m] = (inv.mats[m] ?? 0) + n;
}

/**
 * What a piece from before spending was tracked probably cost: its stars (not the first, for starting gear) and
 * the modifiers it holds now. Rolls that were replaced are gone from the record, so this errs low.
 */
export function estimateInvested(item: GearItem): Invested {
  const def = gearDef(item.base);
  const out: Invested = { gold: 0, mats: {} };
  const add = (cost: Partial<Record<MaterialId, number>>) => {
    for (const [m, n] of Object.entries(cost) as [MaterialId, number][]) out.mats[m] = (out.mats[m] ?? 0) + n;
  };
  for (let l = def.starter ? 1 : 0; l < item.stars; l++) add(gearCost(def, l));
  for (const mod of item.mods ?? [])
    if (mod) {
      add(modCost(def, mod.kind));
      out.gold += modGold(def, mod.kind);
    }
  return out;
}

/** What a piece has cost so far. */
export const gearInvested = (item: GearItem): Invested => item.invested ?? estimateInvested(item);

/** Materials, in gold. */
const matsWorth = (mats: Partial<Record<MaterialId, number>>): number =>
  (Object.entries(mats) as [MaterialId, number][]).reduce((sum, [m, n]) => sum + (MATERIAL_WORTH[m] ?? 0) * n, 0);

/** A run's worth toward Memory Shards, in gold, by where it is. */
export interface RunWorth {
  gold: number;
  materials: number;
  /** Gear (crafting, stars, Refines and Enchants) and Upgrades (Idols and the rest), weighted GEAR_WORTH_WEIGHT×. */
  gear: number;
  total: number;
}

export function runWorth(s: GameState): RunWorth {
  // Gold earned this run, however it was spent since (training, Empower...), so spending never lowers the shards.
  const gold = runGold(s);
  const materials = matsWorth(s.materials);
  let gear = 0;
  for (const item of s.inventory) {
    // Unbound gear is kept through every Regression, so it isn't given up for shards (nor are Unbound materials,
    // which have no worth here).
    if (isUnboundId(item.base)) continue;
    const inv = gearInvested(item);
    gear += inv.gold + matsWorth(inv.mats);
  }
  for (const def of ITEMS) for (let star = 0; star < (s.items[def.id] ?? 0); star++) gear += matsWorth(itemCost(itemDef(def.id), star));
  gear *= GEAR_WORTH_WEIGHT;
  return { gold, materials, gear, total: gold + materials + gear };
}

/** Gold earned this run: everything earned since it began (Inheritance's starting gold isn't earned). */
export function runGold(s: GameState): number {
  return Math.max(0, s.stats.totalGold - (s.regression.goldAtStart ?? 0));
}

/** Gold a run starts with (Inheritance). */
export function startGold(s: GameState): number {
  let gold = 0;
  for (const n of REGRESSION_TREE) if (n.startGold && (s.regression.tree[n.id] ?? 0) > 0) gold = Math.max(gold, n.startGold);
  return gold;
}

/** Memory Shards for a worth, with the Regression Tree's shard nodes (Echoing Memories, Golden Age). */
export const shardsPaid = (s: GameState, worth: number): number => Math.floor(shardsFor(worth) * regTreeMult(s.regression.tree, 'shards'));

/** Memory Shards a Regression would pay right now. */
export const shardsNow = (s: GameState): number => shardsPaid(s, runWorth(s).total);

/**
 * The game after a Regression from `old` at `now` (epoch ms), and the shards it paid. `old` is left as it was.
 * Starts from a new game and carries over what's kept.
 */
export function regress(old: GameState, now: number): { state: GameState; shards: number; worth: RunWorth } {
  const worth = runWorth(old);
  const shards = shardsPaid(old, worth.total);
  const s = newGame(now);
  const copy = <T>(v: T): T => JSON.parse(JSON.stringify(v)) as T;
  // Your Hunter: training, skills, ascension and tap ability.
  s.main = copy(old.main);
  // Guild Hunters: training and skills, but not recruited or stationed. Kindred Spirits keeps every Guild Hunter
  // you've ever recruited (anyone with training) recruited, whether or not they were recruited this run.
  const owns = (flag: NonNullable<(typeof REGRESSION_TREE)[number]['flag']>) => REGRESSION_TREE.some((n) => n.flag === flag && (old.regression.tree[n.id] ?? 0) > 0);
  const keep = owns('keepHunters');
  for (const h of HUNTERS) {
    const o = old.hunters[h.id];
    const ever = o.recruited || o.trains > 0;
    s.hunters[h.id] = { ...copy(o), recruited: keep && ever, ...(keep && ever ? { met: true } : {}), station: null };
  }
  // The starting kit again, numbered after every piece ever made so no uid is reused.
  const renumber = new Map<number, number>();
  for (const item of s.inventory) {
    renumber.set(item.uid, old.nextGearUid + renumber.size);
    item.uid = renumber.get(item.uid)!;
  }
  for (const slots of Object.values(s.equipment)) if (slots) slots.forEach((u, i) => (slots[i] = u === null ? null : (renumber.get(u) ?? null)));
  s.nextGearUid = old.nextGearUid + renumber.size;
  // Unbound gear and materials last through every Regression: the pieces stay where they were worn (the starting
  // kit's piece in that slot goes to the inventory).
  for (const item of old.inventory) if (isUnboundId(item.base)) s.inventory.push(copy(item));
  for (const [who, slots] of Object.entries(old.equipment) as [keyof typeof old.equipment, Array<number | null>][]) {
    if (!slots) continue;
    slots.forEach((uid, i) => {
      const item = uid !== null ? old.inventory.find((it) => it.uid === uid) : undefined;
      if (!item || !isUnboundId(item.base)) return;
      const list = (s.equipment[who] ??= slots.map(() => null));
      while (list.length <= i) list.push(null);
      list[i] = uid;
    });
  }
  for (const [m, n] of Object.entries(old.materials)) if (isUnboundId(m) && n > 0) s.materials[m as keyof typeof s.materials] = n;
  // Unbound Totems too, with the charge they have left (the one standing comes down).
  for (const { id, raises } of UNBOUND_TOTEMS) {
    if (!(old.items[id] > 0)) continue;
    s.items[id] = old.items[id];
    if (old.totemCharge[raises!]) s.totemCharge[raises!] = old.totemCharge[raises!];
  }
  // With the Unbound Woods owned, the starting kit is its Unbound copies: a piece already kept takes its place.
  if ((old.regression.tree['unbound-forest'] ?? 0) > 0) unboundKit(s, [...renumber.values()]);
  // Kept as they were.
  s.settings = copy(old.settings);
  s.flags = copy(old.flags);
  s.stats = copy(old.stats);
  const ran = Math.max(0, (now - old.regression.runStart) / 1000);
  s.stats.fastestRun = s.stats.fastestRun > 0 ? Math.min(s.stats.fastestRun, ran) : ran;
  s.stats.mostShards = Math.max(s.stats.mostShards, shards);
  s.gems = old.gems;
  s.premium = [...old.premium];
  s.boosts = copy(old.boosts);
  s.noAds = old.noAds;
  s.shop = copy(old.shop);
  s.merchant = copy(old.merchant);
  s.quests = copy(old.quests);
  s.buffs = copy(old.buffs);
  s.freeSwarm = old.freeSwarm;
  s.freeMinigame = old.freeMinigame;
  s.echo = copy(old.echo);
  s.blessings = copy(old.blessings);
  s.energy = old.energy;
  s.buyAmount = old.buyAmount;
  // Recipes are found again (see matsAtStart below).
  s.seen = { ...copy(old.seen), gearUid: s.nextGearUid - 1, gearOpened: [], recipes: [], beasts: [], events: [] };
  s.lastSeen = now;
  s.earnings = regressEarnings(old, shards, now);
  s.regression = { ...copy(old.regression), runs: old.regression.runs + 1, shards: old.regression.shards + shards, totalShards: old.regression.totalShards + shards, runStart: now, goldAtStart: s.stats.totalGold, matsAtStart: copy(s.stats.matGained) };
  // Item Prestige: once its node is owned, each Regression counts toward the feats that ask for Regressions.
  // Through the Ages: so do the feats of the Unbound pieces worn as it happens (they come through it).
  if ((old.regression.tree.itemPrestige ?? 0) > 0) {
    const p = s.regression.prestige;
    const worn = new Set<string>();
    for (const list of Object.values(old.equipment))
      for (const uid of list ?? []) {
        const it = uid === null ? undefined : old.inventory.find((x) => x.uid === uid);
        if (it && gearDef(it.base).unboundOf) worn.add(unboundBase(it.base));
      }
    for (const [key, def] of Object.entries(PRESTIGE)) {
      if (p.done.includes(key)) continue;
      def.feats.forEach((feat, i) => {
        if (feat.kind !== 'regressions' && !(feat.kind === 'ages' && worn.has(key))) return;
        const prog = (p.prog[key] ??= def.feats.map(() => 0));
        prog[i] = Math.min(feat.count, (prog[i] ?? 0) + 1);
      });
    }
  }
  // Ancestral Memory: monsters keep a share of their Empower sessions (their evolutions start over, the points come back).
  // Deep Memory (past the Forbidden Crypt) keeps more.
  const keepShare = owns('keepEmpowerMore') ? KEEP_EMPOWER_MORE : owns('keepEmpower') ? KEEP_EMPOWER_SHARE : 0;
  if (keepShare) for (const [id, b] of Object.entries(old.bestiary)) if (s.bestiary[id as keyof typeof s.bestiary]) s.bestiary[id as keyof typeof s.bestiary].empower = Math.floor(b.empower * keepShare);
  // Expert mode stays open, with its best scores (a higher ranking, not progress to redo); every best score too.
  for (const [id, e] of Object.entries(old.events)) {
    const now = s.events[id];
    if (!now || !e) continue;
    if (e.best) now.best = e.best;
    if (e.bestExpert) now.bestExpert = e.bestExpert;
    if (e.expert) now.expert = true;
    if (e.played) now.played = true;
  }
  // Ba'al's songs too: the one picked, and their best scores.
  s.songs = JSON.parse(JSON.stringify(old.songs));
  // Practice Makes Perfect: the Expert buffs carry on too.
  if (owns('keepExpert')) s.expertBuffs = JSON.parse(JSON.stringify(old.expertBuffs));
  // Old Haunts: the first areas start open.
  if (owns('oldHaunts')) for (const a of OLD_HAUNTS) s.areas[a].unlocked = true;
  s.gold = startGold(s);
  return { state: s, shards, worth };
}

/**
 * Turns starting-kit pieces (by uid) into their Unbound copies. Where an Unbound copy of one is already owned, the
 * new piece goes and that copy takes its slot (if it isn't worn elsewhere).
 */
export function unboundKit(s: GameState, uids: number[]): void {
  const worn = (uid: number) => Object.values(s.equipment).some((slots) => slots?.includes(uid));
  for (const uid of uids) {
    const item = s.inventory.find((it) => it.uid === uid);
    if (!item || isUnboundId(item.base) || !gearDef(item.base).starter) continue;
    const ub = unboundId(item.base as BaseGearId);
    const have = s.inventory.find((it) => it.base === ub && it.uid !== uid);
    if (!have) {
      item.base = ub;
      continue;
    }
    s.inventory = s.inventory.filter((it) => it !== item);
    for (const slots of Object.values(s.equipment)) {
      if (!slots) continue;
      const i = slots.indexOf(uid);
      if (i >= 0) slots[i] = worn(have.uid) ? null : have.uid;
    }
  }
}
