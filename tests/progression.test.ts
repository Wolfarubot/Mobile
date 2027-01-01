import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { EVENTS, AREAS, ENEMIES, enemyUnlockCost, gearDef, HUNTERS, ITEMS, RARITIES, REGRESSION_TREE, STATION_EFFICIENCY, type AreaId,
  type DamageType, type Rarity, type HunterId, type ItemId,
  eventEnergyCost,
  eventDef,
  ATTUNEMENTS,
  attunable,
  pieceDef,
  gearTypes,
} from '../src/core/balance';
import { Field } from '../src/core/field';
import { Game, type Shooter } from '../src/core/game';
import { mergeSample, runSample, sameGroup, SAMPLE_SETTLED } from '../src/core/sampler';
import { deserialize, newGame, serialize, type Wearer } from '../src/core/state';
import { botGear } from './botGear';
import { regress } from '../src/core/regression';

/** Small deterministic PRNG so pacing results are reproducible. */
function mulberry(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Spend skill points down the tree: root, then Attack Speed and Power in turn (some Recovery), then the rest. */
function botSkills(game: Game): void {
  const wearers: Wearer[] = ['main', ...HUNTERS.filter((h) => game.state.hunters[h.id].recruited).map((h) => h.id)];
  for (const who of wearers) {
    for (let guard = 0; guard < 100 && game.skillPoints(who) > 0; guard++) {
      const lv = (k: string) => game.skill(who, k);
      const order = ['root', lv('speed') <= lv('power') ? 'speed' : 'power', lv('recovery') * 3 < lv('power') ? 'recovery' : 'power', 'speed', 'power2', 'speed2', 'capstone', 'recovery2', 'recovery'];
      const pick = order.find((k) => game.canLearn(who, k));
      if (pick) {
        if (!game.learn(who, pick)) break;
        continue;
      }
      // Past the core: the rest of the first tree in order, then Ascend, then the ascended tree.
      const next = (['base', 'ascended'] as const).flatMap((w) => game.skillTree(who, w).map((n) => [w, n.id] as const)).find(([w, id]) => game.canLearn(who, id, w));
      if (!next || !game.learn(who, next[1], next[0])) break;
    }
  }
}

/** Empower unlocked monsters while it's cheap, and evolve them: root, then gold, then materials, then everything else (capstone included). */
function botMonsters(game: Game): void {
  for (const e of ENEMIES) {
    if (!game.isUnlocked(e.id)) continue;
    for (let guard = 0; guard < 50 && game.empowerPurchase(e.id, 1).cost < game.state.gold * 0.01; guard++) game.empower(e.id, 1);
    for (let guard = 0; guard < 50 && game.evoPoints(e.id) > 0; guard++) {
      const pick = ['root', 'wealth2', 'wealth', 'harvest', 'harvest2', 'horde', 'horde2', 'capstone'].find((n) => game.canEvolve(e.id, n)) ?? game.evoTree(e.id).find((n) => game.canEvolve(e.id, n.id))?.id;
      if (!pick || !game.evolve(e.id, pick)) break;
    }
  }
}

/** The bot's decisions, run once per simulated second while it's playing (and on each return from offline). */
function botShop(game: Game, t: number, memo: { lastChallenge: number; lastHeavy?: number }): void {
  const s = game.state;
  // An area's Guardian waits on its first event (a swarm of its monsters): run that once when it's ready.
  const first = EVENTS.find((e) => e.area === game.area && e.kind === 'swarm');
  if (first && game.eventCompletions(first.id) === 0 && game.eventReady(first.id) && t - memo.lastChallenge > 60) {
    game.startEvent(first.id);
    memo.lastChallenge = t;
  }
  // Guardian: challenge when ready (retry every 60s); after winning, move to the newest area.
  // SIM_NO_CHALLENGE: never challenge (to stay in an area, levelling and gearing up).
  // (Not again in an older area it's only back in for a swarm's Attunement.)
  const errand = game.eventCompletions(`guardian-${game.area}`) > 0 && game.area !== game.unlockedAreas[game.unlockedAreas.length - 1] && !game.isUnbound(game.area);
  if (!process.env.SIM_NO_CHALLENGE && !errand && game.guardianReady && !game.eventRunning && t - memo.lastChallenge > 60) {
    game.challengeGuardian();
    memo.lastChallenge = t;
  }
  // Run the events that make new Hunters available (back in older areas if need be), every one as soon as it's ready:
  // players unlock their recruits as soon as they can.
  for (const h of HUNTERS) {
    if (s.hunters[h.id].recruited || game.hunterAvailable(h.id)) continue;
    // (Hunters unlocked by slaying, training or gold come along on their own.)
    if (!('event' in h.unlock)) continue;
    const ev = EVENTS.find((e) => e.id === (h.unlock as { event: string }).event)!;
    // A minigame (Kargesh comes for Wilhelm's Ricochet): play a round at its par.
    if (ev.kind === 'minigame') {
      if (game.eventReady(ev.id) && game.startEvent(ev.id)) game.finishMinigame(ev.id, ev.rewards?.par ?? 1);
      continue;
    }
    if (!game.eventRunning && game.eventReady(h.unlock.event) && t - memo.lastChallenge > 60) {
      game.startEvent(h.unlock.event);
      memo.lastChallenge = t;
    }
  }
  // Auto Salvage every rarity once it opens (the bot crafts what it wears), and clear what piled up before.
  if (game.autoSalvageOpen && s.settings.autoSalvage.length === 0) {
    s.settings.autoSalvage = Object.keys(RARITIES) as Rarity[];
    game.salvageRarities(s.settings.autoSalvage);
  }
  // Once an Unbound area is yours, its gold far outweighs every original area's: stay and farm where gold per kill
  // is highest (SIM_NO_FARM: carry on to the newest area as before).
  const unboundHome = process.env.SIM_NO_FARM ? undefined : [...game.unlockedAreas].filter((a) => game.isUnbound(a)).sort((a, b) => game.areaStats(b).gold - game.areaStats(a).gold)[0];
  const newest = unboundHome ?? game.unlockedAreas[game.unlockedAreas.length - 1];
  if (newest !== game.area && !game.eventRunning) game.travel(newest);

  for (const e of ENEMIES) if (game.isAreaUnlocked(e.area) && !s.bestiary[e.id].unlocked && enemyUnlockCost(e) < s.gold * 0.1) game.unlockEnemy(e.id);
  // Recruit every Hunter the moment they can be afforded.
  for (const h of HUNTERS) if (game.canRecruit(h.id)) game.recruit(h.id);
  s.buyAmount = 1;
  for (const h of HUNTERS) while (s.hunters[h.id].recruited && game.trainPurchase(h.id, 1).cost < s.gold * 0.03) game.train(h.id);
  for (let guard = 0; guard < 400 && game.train('main'); guard++);
  botSkills(game);
  botMonsters(game);
  // Every Upgrade the moment its materials are in.
  for (const it of ITEMS) while (game.craft(it.id as ItemId));
  // Each weapon worn attuned to what does best where it's fighting, if that's worth an Attunement (a tenth more damage;
  // SIM_NO_ATTUNE: none ever is). Short of one, it's crafted and its element harnessed from a swarm (wherever it is), keeping
  // enough energy back for the Guardian here.
  if (!process.env.SIM_NO_ATTUNE) {
    for (const id of [...s.harnessing]) game.harness(id, game.harnessable(id)[0]);
    let want: DamageType | null = null;
    for (const who of ['main' as const, ...HUNTERS.filter((h) => s.hunters[h.id].recruited).map((h) => h.id)]) {
      const area = who === 'main' ? game.area : game.areaOfHunter(who);
      if (!area) continue;
      for (const it of game.equipped(who)) {
        if (!it || !attunable(gearDef(it.base))) continue;
        const can = ATTUNEMENTS.map((a) => a.attunes).filter((e) => game.attunementsHeld(e) > 0 || game.unharnessed(e) > 0 || game.canCraftAttunement(e));
        const type = game.bestAttunement(it, can, area);
        if (!type || game.matchup([type], area).average < 1.1 * game.matchup(gearTypes(pieceDef(it)), area).average) continue;
        if (game.attunementsHeld(type) > 0) game.attune(it.uid, type);
        else want ??= type;
      }
    }
    const swarm = want && game.swarmsFor(want).find((e) => game.eventReady(e.id));
    if (want && swarm && s.energy >= 1 + eventEnergyCost(eventDef(`guardian-${game.area}`)) && t - memo.lastChallenge > 60 && (game.unharnessed(want) > 0 || game.craftAttunement(want))) {
      game.startEvent(swarm.id);
      memo.lastChallenge = t;
    }
  }
  // Crafting gear and re-stationing Hunters are slow to work out, and a player does them now and then:
  // once a minute while playing (and on every return).
  if (memo.lastHeavy !== undefined && t - memo.lastHeavy < 60 && t >= memo.lastHeavy) return;
  memo.lastHeavy = t;
  botGear(game);

  // Station Hunters the way players do: three Guild Hunters beside you in the newest area (to take on its
  // difficulty bump), one in the Woods, then two in every other older area, newest first, each area taking the
  // remaining Hunters that earn the most there; anyone left over fills a third spot wherever they earn the most.
  const free = HUNTERS.filter((h) => s.hunters[h.id].recruited).map((h) => h.id);
  for (const id of free) game.station(id, null);
  const left = new Set(free);
  const earns = (id: HunterId, area: AreaId) => game.farmRates(area, [id], area === game.area ? 1 : STATION_EFFICIENCY).gold;
  // The Woods' one Hunter is placed right after your own area: when there aren't Hunters enough for every area yet,
  // the oldest other areas go short instead.
  const older = [...game.unlockedAreas].reverse().filter((a) => a !== game.area && a !== 'forest');
  const areas = [game.area, ...(game.area !== 'forest' ? (['forest'] as AreaId[]) : []), ...older];
  for (const area of areas) {
    const best = [...left].sort((x, y) => earns(y, area) - earns(x, area));
    let n = 0;
    for (const id of best) {
      if (n >= (area === game.area ? 3 : area === 'forest' ? 1 : 2)) break;
      if (game.station(id, area)) {
        left.delete(id);
        n++;
      }
    }
  }
  const extra = [...left].flatMap((id) => areas.map((area) => ({ id, area, gold: earns(id, area) }))).sort((x, y) => y.gold - x.gold);
  for (const { id, area } of extra) if (left.has(id) && (area !== 'forest' || area === game.area) && game.station(id, area)) left.delete(id);
}

/**
 * A bot playing the real battlefield headless for `seconds`, tapping `tapsPerSec` and shopping
 * once a second. Records when areas unlock (at clock time `clock + elapsed`).
 */
/** SIM_DT: the battlefield's step while the bot plays (default 0.05s). SIM_SAMPLE_DT: the background samples' step. */
const PLAY_DT = Number(process.env.SIM_DT ?? 0.05);
const SAMPLE_STEP = process.env.SIM_SAMPLE_DT ? Number(process.env.SIM_SAMPLE_DT) : undefined;
/** SIM_PROFILE: real time spent playing and sampling (ms), logged with each farm day. */
const prof = { play: 0, sample: 0 };

function play(game: Game, field: Field, seconds: number, clock: number, tapsPerSec: number, memo: { lastChallenge: number; lastHeavy?: number }, unlockedAt: Partial<Record<AreaId, number>>, onShop?: () => void): void {
  const dt = PLAY_DT;
  const t0 = Date.now();
  let tapAcc = 0;
  let viewed: AreaId | null = null;
  for (let t = 0; t < seconds; t += dt) {
    // The screen shows as much of the field as the area's zoom does (the game sets it every frame).
    if (viewed !== game.area) {
      viewed = game.area;
      field.setView(field.view.w, field.view.h);
    }
    game.tick(dt);
    field.update(dt);
    field.drainEvents();
    tapAcc += dt * tapsPerSec;
    while (tapAcc >= 1) {
      tapAcc -= 1;
      const e = field.enemies.find((x) => x.boss) ?? field.enemies[0];
      if (e) field.tap(e.x, e.y);
    }
    for (const a of AREAS) if (!(a.id in unlockedAt) && game.isAreaUnlocked(a.id)) unlockedAt[a.id] = clock + t;
    // The bot shops once a simulated second, whatever the step.
    if (Math.round(t / dt) % Math.max(1, Math.round(1 / dt)) === 0) {
      botShop(game, clock + t, memo);
      onShop?.();
    }
  }
  prof.play += Date.now() - t0;
}

/**
 * What the game's background sampler (ui/samplerHost.ts) does while you play: measure each farming group on a
 * hidden copy of its battlefield, so offline gains and stationed Hunters earn at measured rates. The bot does it
 * as a session ends, one 60s run per group whose sample is missing, stale (another group or strength) or short.
 */
function sampleGroups(game: Game, rng: () => number): void {
  const t0 = Date.now();
  sampleGroupsNow(game, rng);
  prof.sample += Date.now() - t0;
}
function sampleGroupsNow(game: Game, rng: () => number): void {
  const groups: Array<{ area: AreaId; group: Shooter[] }> = [{ area: game.area, group: ['main', ...game.helpersHere] }];
  for (const area of game.unlockedAreas) if (area !== game.area && game.stationedIn(area).length) groups.push({ area, group: game.stationedIn(area) });
  for (const { area, group } of groups) {
    const sig = game.sampleSig(area, group);
    const smp = game.state.samples[area];
    if (smp && smp.sig === sig && sameGroup(smp.group, group) && smp.seconds >= SAMPLE_SETTLED) continue;
    const run = runSample({ save: serialize(game.state), area, group, seconds: 60, view: { w: 390, h: 420 }, dt: SAMPLE_STEP }, rng);
    game.state.samples[area] = mergeSample(game.state.samples[area], group, sig, run);
  }
}
const sampleRng = mulberry(7);

function newBot() {
  const game = new Game(newGame(0), mulberry(42));
  const field = new Field(game);
  field.setView(390, 420);
  return { game, field, memo: { lastChallenge: -Infinity }, unlockedAt: { forest: 0 } as Partial<Record<AreaId, number>> };
}

/** Nonstop optimal play (no offline time). Returns when each area unlocked, in seconds. */
export function simulate(maxSec: number, tapsPerSec = 2) {
  const bot = newBot();
  for (let t = 0; t < maxSec && !AREAS.every((a) => a.id in bot.unlockedAt); t += 600) play(bot.game, bot.field, 600, t, tapsPerSec, bot.memo, bot.unlockedAt);
  return { unlockedAt: bot.unlockedAt, game: bot.game };
}

const H = 3600;
/**
 * A typical player: a 40-minute first session in the evening (18:00), then check-ins every day
 * at 08:00 (15 min), 13:00 (10 min) and 18:00 (20 min), tapping about once a second.
 * Offline progress (capped at 8h) is applied between sessions. Times are in seconds since the first launch.
 */
export function simulatePlayer(days: number) {
  const bot = newBot();
  const sessions: Array<[number, number]> = [[0, 40 * 60]];
  for (let d = 0; d < days; d++) sessions.push([d * 24 * H + 14 * H, 15 * 60], [d * 24 * H + 19 * H, 10 * 60], [d * 24 * H + 24 * H, 20 * 60]);
  let activeSec = 0;
  const activeAt: Partial<Record<AreaId, number>> = {};
  for (const [start, length] of sessions) {
    if (AREAS.every((a) => a.id in bot.unlockedAt)) break;
    // Coming back: collect offline gains, then shop before playing.
    bot.game.applyOffline(start * 1000);
    botShop(bot.game, start, bot.memo);
    const before = new Set(Object.keys(bot.unlockedAt));
    play(bot.game, bot.field, length, start, 1, bot.memo, bot.unlockedAt);
    for (const a of AREAS) if (a.id in bot.unlockedAt && !before.has(a.id)) activeAt[a.id] = activeSec + (bot.unlockedAt[a.id]! - start);
    activeSec += length;
    sampleGroups(bot.game, sampleRng);
    bot.game.state.lastSeen = (start + length) * 1000;
  }
  return { unlockedAt: bot.unlockedAt, activeAt, game: bot.game };
}

describe('progression pacing', () => {
  it('a typical player opens the Fey Grove on day one, then new areas every day or few', () => {
    const { unlockedAt: r } = simulatePlayer(14);
    // SIM_OUT=file.json writes when each area unlocked, in hours.
    if (process.env.SIM_OUT) writeFileSync(process.env.SIM_OUT, JSON.stringify(Object.fromEntries(Object.entries(r).map(([k, v]) => [k, +(v! / 3600).toFixed(1)]))));
    // The Forest Guardian opens at the first check-in (day 0.6), so the Glade opens on day one, not in the first session.
    expect(r.glade).toBeGreaterThan(40 * 60);
    expect(r.glade).toBeLessThan(24 * H);
    // Then the original timeline: the Graveyard about day 2.6, the Crypt 5.6, the Depths 10.5, the Caves 18.
    expect(r.graveyard).toBeGreaterThan(1.5 * 24 * H);
    expect(r.graveyard).toBeLessThan(3.5 * 24 * H);
    expect(r.crypt).toBeGreaterThan(4.5 * 24 * H);
    expect(r.crypt).toBeLessThan(7 * 24 * H);
    expect(r.depths).toBeGreaterThan(9 * 24 * H);
    expect(r.depths).toBeLessThan(13 * 24 * H);
    expect(r.caves ?? Infinity).toBeGreaterThan(14 * 24 * H);
  }, 1_500_000);
});

const fmtT = (sec: number | undefined) =>
  sec === undefined ? '-' : sec < 3 * H ? `${(sec / 60).toFixed(0)}m` : sec < 48 * H ? `${(sec / H).toFixed(1)}h` : `${(sec / 86400).toFixed(1)}d`;

// `SIM_SWEEP=1 npx vitest run tests/progression.test.ts --silent=false` prints pacing tables for balancing.
it.runIf(!!process.env.SIM_SWEEP)('pacing sweep', () => {
  const started = Date.now();
  const player = simulatePlayer(21);
  console.log('Typical player (since first launch):', AREAS.map((a) => `${a.name}: ${fmtT(player.unlockedAt[a.id])}`).join(' | '));
  console.log('  ...of which actively playing:     ', AREAS.map((a) => `${a.name}: ${fmtT(player.activeAt[a.id])}`).join(' | '));
  const s = player.game.state;
  console.log('  end state: area', s.area, 'main', JSON.stringify(s.main), 'items', JSON.stringify(s.items));
  console.log('  hunters', JSON.stringify(Object.fromEntries(Object.entries(s.hunters).filter(([, h]) => h.recruited).map(([id, h]) => [id, `${h.trains}@${h.station}`]))));
  const nonstop = simulate(12 * H);
  console.log('Nonstop optimal play:', AREAS.map((a) => `${a.name}: ${fmtT(nonstop.unlockedAt[a.id])}`).join(' | '));
  console.log(`(sim took ${((Date.now() - started) / 1000).toFixed(1)}s)`);
}, 0);

/**
 * The Dev menu's progress phases (Settings → Dev → Progress), recorded from a typical player's bot run:
 * each area's start (right after arriving and crafting with the last Guardian's materials) and its end
 * (just before the Guardian challenge that wins). Regenerate after balance or content changes with
 * `npm run presets` (writes src/dev/presets.json; takes a while).
 */
it.runIf(!!process.env.PRESETS_OUT)('dev progress presets', () => {
  const bot = newBot();
  const g = bot.game;
  const presets: Record<string, string> = {};
  const take = (key: string, save: string) => {
    if (!presets[key]) presets[key] = save;
  };
  take('forest-start', serialize(g.state));
  // The save from just before each Guardian challenge; kept once that challenge wins.
  let pending: { area: AreaId; save: string } | null = null;
  const challenge = g.challengeGuardian.bind(g);
  g.challengeGuardian = () => {
    pending = { area: g.state.area, save: serialize(g.state) };
    return challenge();
  };
  g.on((e) => {
    if (e.type === 'eventComplete' && pending && e.event === `guardian-${pending.area}`) take(`${pending.area}-end`, pending.save);
  });
  const onShop = () => take(`${g.state.area}-start`, serialize(g.state));
  const sessions: Array<[number, number]> = [[0, 40 * 60]];
  for (let d = 0; d < 200; d++) sessions.push([d * 24 * H + 14 * H, 15 * 60], [d * 24 * H + 19 * H, 10 * 60], [d * 24 * H + 24 * H, 20 * 60]);
  for (const [start, length] of sessions) {
    if (presets['rift-end']) break;
    g.applyOffline(start * 1000);
    botShop(g, start, bot.memo);
    onShop();
    play(g, bot.field, length, start, 1, bot.memo, bot.unlockedAt, onShop);
    sampleGroups(g, sampleRng);
    g.state.lastSeen = (start + length) * 1000;
    writeFileSync(process.env.PRESETS_OUT!, JSON.stringify(Object.fromEntries(AREAS.flatMap((a) => [`${a.id}-start`, `${a.id}-end`]).filter((k) => presets[k]).map((k) => [k, JSON.parse(presets[k])]))));
  }
  expect(Object.keys(presets)).toHaveLength(AREAS.length * 2);
}, 0);

/**
 * Spends Memory Shards on the Regression Tree the way a player would: a node that multiplies the shards themselves
 * (Echoing Memories, Golden Age) the moment it's affordable, then whatever's for sale, cheapest first, the strongest
 * kinds first among equals (damage, gold, training, then the rest). Returns the names bought.
 */
function botTree(game: Game): string[] {
  const rank = (id: string) => {
    const m = REGRESSION_TREE.find((n) => n.id === id)!.mult ?? {};
    return m.damage ? 0 : m.gold ? 1 : m.trainCost ? 2 : m.shards ? 3 : 4;
  };
  const out: string[] = [];
  for (let guard = 0; guard < 200; guard++) {
    // Shard nodes first, then the inner web (cheapest first), saving up for it rather than spending on the Unbound
    // ring's perks, which come only once the web is full.
    // (A node marked "coming soon" can't be bought yet: it isn't waited for.)
    const isInner = (n: (typeof REGRESSION_TREE)[number]) => n.ring <= 3 && !/^(unbound-|ring-)/.test(n.id) && !n.soon;
    const open = REGRESSION_TREE.filter((n) => game.canBuyReg(n.id));
    const innerLeft = REGRESSION_TREE.some((n) => isInner(n) && !game.ownsReg(n.id));
    const choices = innerLeft ? open.filter(isInner) : open;
    const pick = choices.find((n) => n.mult?.shards) ?? choices.sort((a, b) => game.regCostOf(a.id) - game.regCostOf(b.id) || rank(a.id) - rank(b.id))[0];
    if (!pick || !game.buyReg(pick.id)) break;
    out.push(pick.name);
  }
  return out;
}

/** How many Regression Tree nodes botTree would buy with `budget` shards (on a copy of the save). */
function plannedBuys(game: Game, budget: number): number {
  const s = deserialize(serialize(game.state))!;
  s.regression.shards = budget;
  return botTree(new Game(s, () => 0.5)).length;
}

/**
 * Starting over (a "New Game+"): a fresh game that keeps every Hunter's training and skill nodes (yours and the
 * Guild Hunters', ascensions included) from `save`, and nothing else: no gear, gold, materials, areas or monster
 * levels. Guild Hunters still have to be unlocked and recruited again, and come back at their old levels.
 */
function newGamePlus(save: string) {
  const old = deserialize(save)!;
  const s = newGame(0);
  const keep = <T extends { trains: number; skills: Record<string, number>; ascendAt?: number; skills2?: Record<string, number> }>(to: T, from: T) => {
    to.trains = from.trains;
    to.skills = { ...from.skills };
    if (from.ascendAt !== undefined) to.ascendAt = from.ascendAt;
    if (from.skills2) to.skills2 = { ...from.skills2 };
  };
  keep(s.main, old.main);
  s.main.tapAbility = old.main.tapAbility;
  for (const h of HUNTERS) keep(s.hunters[h.id], old.hunters[h.id]);
  return s;
}

/**
 * The whole game, start to Time Eater, as the typical player (same check-ins as simulatePlayer). Slow: hours.
 * `SIM_FULL=log.txt npx vitest run tests/progression.test.ts -t "full game"` appends a line as each area opens,
 * a status line every few days, and the day the Time Eater falls. The player never watches an ad, buys gems or
 * spends any on the Shop: events wait on energy like a free player's (5, one back every 20 minutes).
 * SIM_END=file.json saves the game when the Time Eater falls; SIM_NGP=that file starts over from it, keeping
 * every Hunter's levels and skills but no gear (see newGamePlus).
 */
it.runIf(!!process.env.SIM_FULL)('full game: a typical player beats the Time Eater', () => {
  const out = process.env.SIM_FULL!;
  const log = (line: string) => writeFileSync(out, line + '\n', { flag: 'a' });
  const bot = newBot();
  if (process.env.SIM_NGP) {
    const end = JSON.parse(readFileSync(process.env.SIM_NGP, 'utf8')) as { save: string };
    bot.game = new Game(newGamePlus(end.save), mulberry(42));
    bot.field = new Field(bot.game);
    bot.field.setView(390, 420);
    const s = bot.game.state;
    log(`New Game+: you Lv ${bot.game.levelOf('main')}, Guild Hunters ${HUNTERS.map((h) => `${h.id}:${bot.game.levelOf(h.id)}`).join(' ')} (to recruit again), no gear but the starter kit, ${s.gold} gold`);
  }
  // SIM_REGRESS=rift-end (a key of public/dev-presets.json) or a SIM_END file: regress that save with the game's own
  // Regression, spend the Memory Shards on the tree (botTree), and play the next run.
  if (process.env.SIM_REGRESS) {
    const src = process.env.SIM_REGRESS;
    const save = existsSync(src)
      ? (JSON.parse(readFileSync(src, 'utf8')) as { save: string }).save
      : JSON.stringify((JSON.parse(readFileSync('public/dev-presets.json', 'utf8')) as Record<string, unknown>)[src]);
    const old = deserialize(save)!;
    old.regression.unlocked = true;
    const r = regress(old, 0);
    bot.game = new Game(r.state, mulberry(42));
    bot.field = new Field(bot.game);
    bot.field.setView(390, 420);
    const bought = botTree(bot.game);
    // SIM_MIN_BUYS=n: top the shards up until botTree has bought n nodes (to rebase a run after a price change).
    let granted = 0;
    for (let guard = 0; guard < 20 && bought.length < Number(process.env.SIM_MIN_BUYS ?? 0); guard++) {
      const have = bot.game.state.regression.shards;
      let hi = have + 1;
      while (plannedBuys(bot.game, hi) === 0) hi *= 2;
      let lo = have;
      while (hi - lo > 1) {
        const mid = Math.floor((lo + hi) / 2);
        if (plannedBuys(bot.game, mid) > 0) hi = mid;
        else lo = mid;
      }
      bot.game.state.regression.shards = hi;
      granted += hi - have;
      bought.push(...botTree(bot.game));
    }
    log(`Regression ${r.state.regression.runs} from ${src}: run worth ${r.worth.total.toExponential(2)} gold, ${r.shards} Memory Shards${granted ? ` (+${granted} granted by SIM_MIN_BUYS)` : ''}; bought ${bought.join(', ') || 'nothing'} (${bot.game.state.regression.shards} left)`);
    {
      const gm = bot.game;
      const innerLeft = REGRESSION_TREE.filter((n) => n.ring <= 3 && !/^(unbound-|ring-)/.test(n.id) && !gm.ownsReg(n.id));
      log(`  inner web: ${innerLeft.length ? `${innerLeft.length} node${innerLeft.length === 1 ? '' : 's'} left (${innerLeft.map((n) => `${n.name} ${n.cost}`).join(', ')})` : 'complete'}; Unbound Wandering Woods ${gm.regReachable('unbound-forest') ? 'within reach' : 'not yet within reach'}`);
    }
    log(`  you Lv ${bot.game.levelOf('main')}, Guild Hunters ${HUNTERS.map((h) => `${h.id}:${bot.game.levelOf(h.id)}`).join(' ')} (to recruit again), starting gold ${bot.game.state.gold}`);
  }
  log('No ads watched, no gems bought or spent: events run on energy alone.');
  // SIM_FROM=checkpoint.json resumes from a checkpoint written by SIM_SNAP=dir (one per area as it opens, one just
  // before each area's first Guardian challenge, and the latest session).
  const from = process.env.SIM_FROM ? (JSON.parse(readFileSync(process.env.SIM_FROM, 'utf8')) as { clock: number; save: string; unlockedAt: Partial<Record<AreaId, number>>; masteries?: Partial<Record<AreaId, number>>; farm?: { days: number[]; last: number; at: number } }) : null;
  if (from) {
    bot.game = new Game(deserialize(from.save, from.clock * 1000)!, mulberry(42));
    bot.field = new Field(bot.game);
    bot.field.setView(390, 420);
    bot.unlockedAt = from.unlockedAt;
  }
  const g = bot.game;
  let beaten: number | null = null;
  // A later run's first loss to the Time Eater: a player who can't beat it regresses anyway (on shards alone), with
  // the same wait for the next node as after a win. SIM_NO_LOSS_REGRESS keeps playing until it's beaten.
  let lostAt: number | null = null;
  let now = 0;
  // SIM_PRESETS=public/dev-presets.json records the Dev menu's progress phases from this run, as `npm run presets`
  // does (each area's start, and the save just before the Guardian challenge that wins), written after every session.
  const presets: Record<string, string> = {};
  // A resumed run (SIM_FROM) keeps the phases already recorded.
  if (from && process.env.SIM_PRESETS && existsSync(process.env.SIM_PRESETS))
    for (const [k, v] of Object.entries(JSON.parse(readFileSync(process.env.SIM_PRESETS, 'utf8')) as Record<string, unknown>)) presets[k] = JSON.stringify(v);
  const takePreset = (key: string) => {
    if (process.env.SIM_PRESETS && !presets[key]) presets[key] = serialize(g.state);
  };
  if (process.env.SIM_PRESETS) {
    if (!from) takePreset('forest-start');
    let pending: { area: AreaId; save: string } | null = null;
    const challenge = g.challengeGuardian.bind(g);
    g.challengeGuardian = () => {
      pending = { area: g.state.area, save: serialize(g.state) };
      return challenge();
    };
    g.on((e) => {
      if (e.type === 'eventComplete' && pending && e.event === `guardian-${pending.area}` && !presets[`${pending.area}-end`]) presets[`${pending.area}-end`] = pending.save;
    });
  }
  const writePresets = () => {
    if (!process.env.SIM_PRESETS) return;
    writeFileSync(process.env.SIM_PRESETS, JSON.stringify(Object.fromEntries(AREAS.flatMap((a) => [`${a.id}-start`, `${a.id}-end`]).filter((k) => presets[k]).map((k) => [k, JSON.parse(presets[k])]))));
  };
  g.on((e) => {
    if (e.type === 'finalGuardian' && beaten === null) beaten = now;
  });
  // When each Attunement is finished.
  const harness = g.harness.bind(g);
  g.harness = (id, type) => {
    const ok = harness(id, type);
    if (ok) log(`  ${type} harnessed (day ${(now / 86400).toFixed(2)}, ${eventDef(id).name})`);
    return ok;
  };
  const days = Number(process.env.SIM_DAYS ?? 150);
  const sessions: Array<[number, number]> = [[0, 40 * 60]];
  for (let d = 0; d < days; d++) sessions.push([d * 24 * H + 14 * H, 15 * 60], [d * 24 * H + 19 * H, 10 * 60], [d * 24 * H + 24 * H, 20 * 60]);
  const seen = new Set<string>(Object.keys(bot.unlockedAt));
  let lastStatus = 0;
  // SIM_PACE={"glade":1.5,...} finds masteries for a schedule: each listed area's Guardian Challenge stays locked
  // until the day given (when the next area should open, less a little for the fight), then its mastery is set to
  // the kills made there by then, so it unlocks on time. Logs each mastery found.
  const pace = process.env.SIM_PACE ? (JSON.parse(process.env.SIM_PACE) as Partial<Record<AreaId, number>>) : null;
  const paced = new Set<AreaId>();
  if (pace) for (const a of Object.keys(pace) as AreaId[]) EVENTS.find((e) => e.id === `guardian-${a}`)!.unlockKills = Infinity;
  // Masteries already found before a checkpoint stay as found.
  const found: Partial<Record<AreaId, number>> = { ...from?.masteries };
  for (const [a, k] of Object.entries(found) as [AreaId, number][]) {
    EVENTS.find((e) => e.id === `guardian-${a}`)!.unlockKills = k;
    paced.add(a);
  }
  // SIM_MASTERY={"mines":1047000} tries other masteries (overriding the game's and any found above).
  if (process.env.SIM_MASTERY)
    for (const [a, k] of Object.entries(JSON.parse(process.env.SIM_MASTERY) as Record<AreaId, number>) as [AreaId, number][]) {
      EVENTS.find((e) => e.id === `guardian-${a}`)!.unlockKills = k;
      found[a] = k;
      paced.add(a);
    }
  // SIM_GUARDIAN={"mines":10} multiplies Guardians' health, to see when the team could first beat a tougher one.
  if (process.env.SIM_GUARDIAN)
    for (const [a, k] of Object.entries(JSON.parse(process.env.SIM_GUARDIAN) as Record<AreaId, number>) as [AreaId, number][]) AREAS.find((x) => x.id === a)!.guardian *= k;
  let stopped = false;
  // Each Guardian challenge: when, the team's levels, and how much of the Guardian's health was left on a loss.
  {
    const end = (g as unknown as { endGuardian: () => void }).endGuardian.bind(g);
    (g as unknown as { endGuardian: () => void }).endGuardian = () => {
      const boss = bot.field.enemies.find((e) => e.boss && e.hp > 0);
      if (boss) log(`  guardian ${g.state.area} lost (day ${(now / 86400).toFixed(2)}): ${Math.round((boss.hp / boss.maxHp) * 100)}% of its health left`);
      if (boss && g.state.area === 'rift' && g.state.regression.runs > 0 && !process.env.SIM_NO_LOSS_REGRESS) lostAt ??= now;
      end();
    };
    g.on((e) => {
      // SIM_STOP_CHALLENGE=file: the save at the first Guardian challenge (as its mastery is reached; SIM_STOP_AREA:
      // that area's), then stop.
      if (e.type === 'guardianChallenge' && process.env.SIM_STOP_CHALLENGE && !stopped && (!process.env.SIM_STOP_AREA || g.state.area === process.env.SIM_STOP_AREA)) {
        stopped = true;
        writeFileSync(process.env.SIM_STOP_CHALLENGE, JSON.stringify({ clock: now, area: g.state.area, save: serialize(g.state) }));
      }
      if (e.type === 'guardianChallenge') log(`  guardian ${g.state.area} challenged (day ${(now / 86400).toFixed(2)}) · you Lv ${g.levelOf('main')} · ${HUNTERS.filter((h) => g.state.hunters[h.id].recruited).map((h) => `${h.id}:${g.levelOf(h.id)}`).join(' ')}`);
      if (e.type === 'eventComplete' && e.event.startsWith('guardian-')) log(`  guardian ${e.event.slice(9)} beaten (day ${(now / 86400).toFixed(2)})`);
      // Item Prestige: each piece whose feat is done, and each one Prestiged.
      if (e.type === 'prestigeReady') log(`  prestige ready: ${gearDef(e.gear).name} (day ${(now / 86400).toFixed(2)})`);
      if (e.type === 'prestige') log(`  prestiged: ${gearDef(e.gear).name} (day ${(now / 86400).toFixed(2)})`);
    });
  }
  // SIM_SNAP: a checkpoint right before each area's first Guardian challenge (<dir>/<area>-guardian.json), so a
  // Guardian fight can be tried again (SIM_FROM) without playing the days before it.
  if (process.env.SIM_SNAP) {
    const snapped = new Set<AreaId>();
    const challengeNow = g.challengeGuardian.bind(g);
    g.challengeGuardian = () => {
      const area = g.state.area;
      if (!snapped.has(area) && g.guardianReady && !g.eventRunning) {
        snapped.add(area);
        writeFileSync(`${process.env.SIM_SNAP}/${area}-guardian.json`, JSON.stringify({ clock: now, save: serialize(g.state), unlockedAt: bot.unlockedAt, masteries: found }));
        log(`  checkpoint: ${area}-guardian.json (day ${(now / 86400).toFixed(2)})`);
      }
      return challengeNow();
    };
  }
  // After beating the Time Eater a player plays on until a Regression would buy one more Regression Tree node than
  // it would have the moment it fell (rather than regressing with shards left over that buy nothing), then regresses.
  // SIM_NO_WAIT: regress the moment it falls.
  const wantNodes = { at: -1 };
  const regressReady = (): boolean => {
    if (process.env.SIM_NO_WAIT) return true;
    const budget = g.state.regression.shards + g.shardsNow;
    const n = plannedBuys(g, budget);
    if (wantNodes.at < 0) {
      // Play on for one more node only if it's close: within SIM_CLOSE (default 25%) more shards than there are now.
      // Further off, regress now (shards grow slowly with a run's worth, so waiting for a far node takes weeks).
      let hi = budget * 2;
      for (let k = 0; k < 40 && plannedBuys(g, hi) <= n; k++) hi *= 2;
      let lo = budget;
      for (let k = 0; k < 30 && hi - lo > 1; k++) {
        const mid = (lo + hi) / 2;
        if (plannedBuys(g, mid) > n) hi = mid;
        else lo = mid;
      }
      const close = Number(process.env.SIM_CLOSE ?? 1.25);
      const near = hi <= budget * close;
      wantNodes.at = near ? n + 1 : n;
      log(`  ${farming ? 'Farming' : `Time Eater ${beaten !== null ? 'down' : 'lost to'}`}: a Regression now would pay ${g.shardsNow} shards (${budget} to spend) for ${n} node${n === 1 ? '' : 's'}; a ${n + 1}${n + 1 === 1 ? 'st' : n + 1 === 2 ? 'nd' : n + 1 === 3 ? 'rd' : 'th'} needs ${Math.ceil(hi)}: ${near ? 'close, playing on for it' : 'too far off, regressing now'}`);
    }
    if (n < wantNodes.at) return false;
    log(`  ready to regress (day ${(now / 86400).toFixed(2)}): ${g.shardsNow} shards (${budget} to spend) buy ${n} nodes`);
    logPrestige();
    return true;
  };
  // A resumed run that has already brought the Time Eater down this run carries on from there.
  if (from && (g.state.events['guardian-rift']?.completed ?? 0) > 0) beaten = from.clock;
  const started = Date.now();
  // SIM_UNTIL=90 plays on to that day (past the Time Eater too) and stops there.
  const until = process.env.SIM_UNTIL ? Number(process.env.SIM_UNTIL) * 86400 : null;
  // The Unbound loop: with an Unbound area owned, the run stays there farming (no Time Eater) and regresses the way
  // it would after a Time Eater win: once the shards buy at least one node, playing on for one more if it's close.
  const farming = !process.env.SIM_NO_FARM && AREAS.some((a) => g.isUnbound(a.id));
  // Its next Unbound area; once the whole ring of areas is bought, the cheapest node still left.
  const nextUnbound =
    REGRESSION_TREE.find((n) => n.id.startsWith('unbound-') && n.area && !g.ownsReg(n.id)) ??
    REGRESSION_TREE.filter((n) => !g.ownsReg(n.id)).sort((a, b) => g.regCostOf(a.id) - g.regCostOf(b.id))[0];
  let lastFarmLog = -1;
  // At each Regression: Item Prestige so far.
  const logPrestige = () => {
    if (!g.prestigeOpen) return;
    const p = g.state.regression.prestige;
    const waiting = Object.keys(p.prog).filter((k) => g.prestigeReady(k as never));
    log(`  prestige: ${p.done.length} Prestiged in all; ${waiting.length} ready but short of materials${waiting.length ? ` (${waiting.map((k) => gearDef(k as never).name).join(', ')})` : ''}; ${Object.keys(p.prog).length - waiting.length} under way`);
  };
  // This run's shards at the start of each day farmed (for when to bank them).
  // A resumed run carries on from the days its checkpoint recorded (and from the last session's time, until it plays one).
  const farmDays: number[] = [...(from?.farm?.days ?? [])];
  let lastFarmDay = from?.farm?.last ?? -1;
  const farmReady = (): boolean => {
    if (!nextUnbound) return false;
    const budget = g.state.regression.shards + g.shardsNow;
    const day = Math.floor(Math.max(now, from?.farm?.at ?? 0) / 86400);
    if (day !== lastFarmLog) {
      lastFarmLog = day;
      log(`  [farm day ${day}] in ${g.areaStats(g.state.area).name}: ${g.shardsNow} shards this run (${budget} to spend); ${nextUnbound.name} costs ${g.regCostOf(nextUnbound.id)}`);
      if (process.env.SIM_PROFILE) log(`    real time so far: playing ${Math.round(prof.play / 1000)}s, sampling ${Math.round(prof.sample / 1000)}s`);
    }
    // Nothing to buy yet: banking shards still beats farming on, once the run has slowed. Unspent shards carry over,
    // and a run pays most over its first day, so it regresses once the last day earned less than the run's daily
    // average so far (and saves up across runs).
    if (day !== lastFarmDay) {
      farmDays.push(g.shardsNow);
      lastFarmDay = day;
    }
    // Slowed: the last day earned less than the run's daily average so far. A run still working its way back to the
    // best area it owns hasn't slowed, however little it has earned: most of its shards come once it's there.
    const n = farmDays.length;
    const back = day >= 6 || AREAS.every((a) => !g.isUnbound(a.id) || g.isAreaUnlocked(a.id));
    const lastDay = n >= 3 ? farmDays[n - 1] - farmDays[n - 2] : Infinity;
    const slowed = back && n >= 3 && lastDay < farmDays[n - 1] / (n - 1);
    if (slowed) {
      const buys = plannedBuys(g, budget);
      log(`  ${buys ? 'run slowed' : 'saving up'}: the last day earned ${lastDay} shards, under the run's ${Math.round(farmDays[n - 1] / (n - 1))} a day: regressing (day ${(now / 86400).toFixed(2)})`);
      log(`  ready to regress (day ${(now / 86400).toFixed(2)}): ${g.shardsNow} shards (${budget} to spend) buy ${buys} nodes`);
      logPrestige();
      return true;
    }
    if (plannedBuys(g, budget) < 1) return false;
    // Shards carried over can pay for a node before this run has earned much: keep farming until the run itself has
    // earned at least as much as was carried in (a run's payout climbs steeply over its first day).
    if (g.shardsNow < g.state.regression.shards) return false;
    return regressReady();
  };
  for (const [start, length] of sessions) {
    if (stopped || (until !== null ? start >= until : farming ? farmReady() : (beaten !== null || lostAt !== null) && regressReady())) break;
    if (from && start + length <= from.clock) continue;
    now = start;
    g.applyOffline(start * 1000);
    const day = pace?.[g.state.area];
    if (day !== undefined && !paced.has(g.state.area) && start / 86400 >= day - 0.25) {
      paced.add(g.state.area);
      const ev = EVENTS.find((e) => e.id === `guardian-${g.state.area}`)!;
      ev.unlockKills = Math.max(1, g.eventProgress(ev.id));
      found[g.state.area] = ev.unlockKills;
      log(`  mastery ${g.state.area}: ${Math.round(ev.unlockKills)} (day ${(start / 86400).toFixed(2)})`);
    }
    botShop(g, start, bot.memo);
    // Item Prestige: every piece whose feat is done is Prestiged as soon as its materials are in hand.
    for (const key of Object.keys(g.state.regression.prestige.prog)) if (g.canPrestige(key as never)) g.prestigeItem(key as never);
    takePreset(`${g.state.area}-start`);
    play(g, bot.field, length, start, 1, bot.memo, bot.unlockedAt, () => {
      now = start;
      takePreset(`${g.state.area}-start`);
    });
    sampleGroups(g, sampleRng);
    g.state.lastSeen = (start + length) * 1000;
    writePresets();
    // A checkpoint after every session (resume with SIM_FROM=<dir>/latest.json if the run is cut off).
    if (process.env.SIM_SNAP) writeFileSync(`${process.env.SIM_SNAP}/latest.json`, JSON.stringify({ clock: start + length, save: serialize(g.state), unlockedAt: bot.unlockedAt, masteries: found, farm: { days: farmDays, last: lastFarmDay, at: start } }));
    for (const a of AREAS) if (a.id in bot.unlockedAt && !seen.has(a.id)) {
      seen.add(a.id);
      log(`${a.name}: day ${(bot.unlockedAt[a.id]! / 86400).toFixed(1)}`);
      if (process.env.SIM_SNAP) writeFileSync(`${process.env.SIM_SNAP}/${a.id}.json`, JSON.stringify({ clock: start + length, save: serialize(g.state), unlockedAt: bot.unlockedAt, masteries: found }));
    }
    if (start - lastStatus >= 5 * 86400) {
      lastStatus = start;
      const s = g.state;
      const hunters = HUNTERS.filter((h) => s.hunters[h.id].recruited).map((h) => `${h.id}:${g.levelOf(h.id)}`).join(' ');
      const ev = EVENTS.find((e) => e.id === `guardian-${s.area}`);
      const prog = ev ? ` (${Math.min(100, Math.round((g.eventProgress(ev.id) / ev.unlockKills) * 100))}% to its Guardian)` : '';
      log(`  [day ${(start / 86400).toFixed(0)}] area ${s.area}${prog} · you Lv ${g.levelOf('main')} · gold ${s.gold.toExponential(2)} · ${hunters} · wall ${((Date.now() - started) / 60000).toFixed(0)}m`);
    }
  }
  log(beaten !== null ? `TIME EATER BEATEN: day ${(beaten / 86400).toFixed(1)}` : lostAt !== null ? `TIME EATER NOT BEATEN: first lost on day ${(lostAt / 86400).toFixed(1)}, regressed on shards alone (day ${(now / 86400).toFixed(1)})` : `Time Eater not beaten in ${days} days`);
  // A free player: no ads, no gems.
  expect(g.state.noAds).toBe(false);
  expect(g.state.premium).toEqual([]);
  if (process.env.SIM_END) writeFileSync(process.env.SIM_END, JSON.stringify({ clock: now, save: serialize(g.state) }));
}, 0);
