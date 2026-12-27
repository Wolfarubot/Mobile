import { describe, expect, it } from 'vitest';
import { areaDef, GUARDIAN_TIME, ENEMIES, enemyUnlockKills, EVENTS, SPOKE2_LATE, GEAR, unboundCostMult, weaponHit, UNBOUND_GEAR, UNBOUND_GEAR_TIERS, gearTier, GEAR_WORTH_WEIGHT, gearCost, gearDef, HUNTERS, MATERIAL_WORTH, MATERIALS, regNode, REGRESSION_LINKS, REGRESSION_TREE, shardsFor, SHARD_POWER, TIME_EATER_GROWTH, timeEaterGrowth, type MaterialId } from '../src/core/balance';
import { Game } from '../src/core/game';
import { BREAK_FREE, Field, PERSIST, PERSIST_TIME } from '../src/core/field';
import { estimateInvested, gearInvested, regress, runWorth } from '../src/core/regression';
import { deserialize, newGame, serialize, type GameState } from '../src/core/state';

const noCrit = () => 0.99;

/** A late-ish run: gold, materials, a recruited Guild Hunter with training, Upgrades, areas and the Bestiary moving. */
function midRun(): GameState {
  const s = newGame(0);
  s.gold = 1e9;
  for (const m of MATERIALS) s.materials[m.id] = 1e6;
  s.main.trains = 500;
  s.main.skills = { root: 1 };
  s.hunters.ranger = { ...s.hunters.ranger, recruited: true, station: 'forest', trains: 120, skills: { root: 2 } };
  s.areas.glade.unlocked = true;
  s.areas.forest.kills = 5000;
  s.bestiary.greenSlime.empower = 7;
  s.bestiary.greenSlime.kills = 9000;
  for (const e of Object.values(s.events)) e.completed = 2;
  s.gems = 42;
  s.premium = ['offline1'];
  return s;
}

describe('Regression', () => {
  it('material worth rises with the area a material drops in', () => {
    expect(MATERIAL_WORTH.goo).toBeGreaterThan(0);
    expect(MATERIAL_WORTH.voidPrism).toBeGreaterThan(MATERIAL_WORTH.goo * 1e6);
  });

  it('shards grow slowly with worth: double the worth is about 15% more', () => {
    expect(shardsFor(0)).toBe(0);
    const w = 1e28;
    expect(shardsFor(2 * w) / shardsFor(w)).toBeCloseTo(2 ** SHARD_POWER, 1);
    // The paced first run earns about 3.5e30 gold by the Time Eater: about 130 shards.
    expect(shardsFor(3.5e30)).toBeGreaterThanOrEqual(100);
    expect(shardsFor(3.5e30)).toBeLessThanOrEqual(160);
  });

  it('crafting and starring a piece record what it cost; older pieces get an estimate', () => {
    const g = new Game(midRun(), noCrit);
    const bow = g.craftGear('forestBow')!;
    expect(bow.invested).toEqual({ gold: 0, mats: gearCost(gearDef('forestBow'), 0) });
    const gold = g.gearUpgradeGold(bow.uid)!;
    const step = gearCost(gearDef('forestBow'), 1);
    expect(g.upgradeGear(bow.uid)).toBe(true);
    expect(bow.invested!.gold).toBe(gold);
    for (const [m, n] of Object.entries(step) as [MaterialId, number][]) expect(bow.invested!.mats[m]).toBe((gearCost(gearDef('forestBow'), 0)[m] ?? 0) + n);
    // A piece from before it was tracked: its stars' recipes.
    const old = { uid: 99, base: 'forestBow' as const, stars: 2 };
    expect(gearInvested(old)).toEqual(estimateInvested(old));
    expect(estimateInvested(old).mats).toEqual(bow.invested!.mats);
    // Saved and loaded, the record stays.
    const back = deserialize(serialize(g.state))!;
    expect(back.inventory.find((it) => it.uid === bow.uid)!.invested).toEqual(bow.invested);
  });

  it("a run's worth counts gold earned, materials and gear (weighted), so crafting gains shards", () => {
    // Only the Woods' materials, so the bow's few are visible next to the rest.
    const s = newGame(0);
    s.inventory = [];
    s.gold = 1000;
    s.stats.totalGold = 1000;
    s.materials.goo = 500;
    s.materials.twig = 500;
    const g = new Game(s, noCrit);
    const before = runWorth(s);
    expect(before).toMatchObject({ gold: 1000, gear: 0 });
    expect(before.materials).toBe(500 * MATERIAL_WORTH.goo + 500 * MATERIAL_WORTH.twig);
    const bow = g.craftGear('forestBow')!;
    const spent = (Object.entries(bow.invested!.mats) as [MaterialId, number][]).reduce((sum, [m, n]) => sum + MATERIAL_WORTH[m] * n, 0);
    expect(spent).toBeGreaterThan(0);
    const after = runWorth(s);
    // The materials moved into the bow, which counts GEAR_WORTH_WEIGHT times over.
    expect(after.gear).toBe(spent * GEAR_WORTH_WEIGHT);
    expect(after.total - before.total).toBe(spent * (GEAR_WORTH_WEIGHT - 1));
  });

  it("a run's worth counts the gold earned this run, so spending it (training, Empower) never lowers the shards", () => {
    const s = midRun();
    s.stats.totalGold = 5e9;
    const before = runWorth(s);
    expect(before.gold).toBe(5e9);
    // Every coin on hand spent (on training, Empower...): the worth stays as it was.
    s.gold = 0;
    expect(runWorth(s).total).toBe(before.total);
    // After a Regression only what's earned from then on counts.
    s.regression.unlocked = true;
    const next = regress(s, 1).state;
    expect(next.regression.goldAtStart).toBe(5e9);
    expect(runWorth(next).gold).toBe(0);
    next.stats.totalGold += 1234;
    expect(runWorth(next).gold).toBe(1234);
  });

  it('recipes are found again after a Regression: only materials gathered this run (or on hand) make them known', () => {
    const s = midRun();
    s.regression.unlocked = true;
    s.materials.goo = 0;
    s.stats.matGained.goo = 500;
    s.seen.recipes = ['someRecipe', 'upgrade:whetstone'];
    expect(new Game(s).gatheredThisRun('goo')).toBe(true);
    const next = regress(s, 1).state;
    const g = new Game(next);
    expect(next.seen.recipes).toEqual([]);
    expect(g.gatheredThisRun('goo')).toBe(false);
    next.stats.matGained.goo = 501;
    expect(g.gatheredThisRun('goo')).toBe(true);
    // Kept through a save.
    expect(deserialize(serialize(next))!.regression.matsAtStart.goo).toBe(500);
  });

  it('a run begun before recipes reset: only what it holds now counts as gathered, and seen recipes are worked out again', () => {
    const s = midRun();
    s.regression.runs = 1;
    s.materials.goo = 0;
    s.materials.pelt = 7;
    s.stats.matGained.goo = 500;
    s.stats.matGained.pelt = 20;
    s.seen.init = true;
    s.seen.recipes = ['upgrade:whetstone'];
    const old = JSON.parse(serialize(s));
    delete old.regression.matsAtStart;
    const back = deserialize(JSON.stringify(old))!;
    const g = new Game(back);
    expect(g.gatheredThisRun('goo')).toBe(false);
    expect(g.gatheredThisRun('pelt')).toBe(true);
    expect(back.seen.init).toBe(false);
    expect(back.seen.recipes).toEqual([]);
  });

  it('after a Regression a Guild Hunter can be recruited once their home area is reached', () => {
    const s = midRun();
    s.regression.unlocked = true;
    for (const h of HUNTERS) s.hunters[h.id].met = true;
    const g = new Game(regress(s, 1).state);
    const open = (area: string) => HUNTERS.filter((h) => h.area === area).every((h) => g.hunterAvailable(h.id));
    // The Woods' Hunters straight away; the Fey Grove's only once it's reached; the Void Rift's Id last.
    expect(open('forest')).toBe(true);
    expect(open('glade')).toBe(false);
    expect(g.hunterAvailable('riftwalker')).toBe(false);
    expect(g.unlockProgress('druid')).toEqual({ have: 0, need: 1 });
    g.state.areas.glade.unlocked = true;
    expect(open('glade')).toBe(true);
    g.state.areas.rift.unlocked = true;
    expect(g.hunterAvailable('riftwalker')).toBe(true);
  });

  it("a recruit comes with every slot filled from their home area's earliest gear, whatever's been found", () => {
    const s = regress({ ...midRun(), regression: { ...midRun().regression, unlocked: true } }, 1).state;
    s.gold = 1e30;
    s.areas.glade.unlocked = true;
    const g = new Game(s);
    expect(g.recruit('alchemist')).toBe(true);
    expect(g.equipped('alchemist').map((it) => it && gearDef(it.base).name)).toEqual(['Shortbow', 'Light Armor', 'Sap Brew']);
    expect(g.recruit('druid')).toBe(true);
    expect(g.equipped('druid').every((it) => it && areaDef('glade') && gearTier(gearDef(it.base)) >= 2 && gearTier(gearDef(it.base)) < 3)).toBe(true);
  });

  it("a save from before a run's start was kept: the first run counts all it earned, a later one its gold on hand", () => {
    const first = midRun();
    first.stats.totalGold = 9e9;
    const raw1 = JSON.parse(serialize(first)) as { regression: Record<string, unknown> };
    delete raw1.regression.goldAtStart;
    expect(runWorth(deserialize(JSON.stringify(raw1))!).gold).toBe(9e9);
    const later = midRun();
    later.stats.totalGold = 9e9;
    later.regression.runs = 2;
    const raw2 = JSON.parse(serialize(later)) as { regression: Record<string, unknown> };
    delete raw2.regression.goldAtStart;
    expect(runWorth(deserialize(JSON.stringify(raw2))!).gold).toBe(later.gold);
  });

  it('you can regress only after the Time Eater swallows the first run', () => {
    const g = new Game(midRun(), noCrit);
    expect(g.canRegress).toBe(false);
    g.state.regression.unlocked = true;
    expect(g.canRegress).toBe(true);
  });

  it('regressing keeps levels, skills, gems and premium; resets gold, materials, gear, areas and monsters', () => {
    const old = midRun();
    const g = new Game(old, noCrit);
    g.craftGear('forestBow');
    old.regression.unlocked = true;
    const worth = runWorth(old).total;
    const snapshot = serialize(old);
    const { state: s, shards } = regress(old, 1_000_000);
    expect(serialize(old)).toBe(snapshot); // the old run is untouched
    expect(shards).toBe(shardsFor(worth));
    expect(shards).toBeGreaterThan(0);
    // The Account page's records: this run's length and shards.
    expect(s.stats.fastestRun).toBe((1_000_000 - old.regression.runStart) / 1000);
    expect(s.stats.mostShards).toBe(shards);
    // Kept.
    expect(s.main.trains).toBe(500);
    expect(s.main.skills).toEqual({ root: 1 });
    expect(s.hunters.ranger).toMatchObject({ recruited: false, station: null, trains: 120, skills: { root: 2 } });
    expect(s.gems).toBe(42);
    expect(s.premium).toEqual(['offline1']);
    expect(s.regression).toMatchObject({ unlocked: true, runs: 1, shards, totalShards: shards, runStart: 1_000_000 });
    // Reset.
    expect(s.gold).toBe(0);
    expect(Object.values(s.materials).every((n) => n === 0)).toBe(true);
    expect(s.area).toBe('forest');
    expect(s.areas.glade.unlocked).toBe(false);
    expect(s.areas.forest.kills).toBe(0);
    expect(s.bestiary.greenSlime).toMatchObject({ empower: 0, kills: 0 });
    expect(Object.values(s.events).every((e) => e.completed === 0)).toBe(true);
    for (const h of HUNTERS) expect(s.hunters[h.id].recruited).toBe(false);
    // The starting kit again, under new uids, worn.
    expect(s.inventory.every((it) => gearDef(it.base).starter)).toBe(true);
    expect(s.inventory.every((it) => it.uid >= old.nextGearUid)).toBe(true);
    const worn = (s.equipment.main ?? []).filter((u): u is number => u !== null);
    expect(worn.length).toBeGreaterThan(0);
    for (const u of worn) expect(s.inventory.some((it) => it.uid === u)).toBe(true);
    // A second Regression adds to the shards held.
    const again = regress(s, 2_000_000);
    expect(again.state.regression.runs).toBe(2);
    expect(again.state.regression.shards).toBe(shards + again.shards);
    // It loads back as it was.
    expect(deserialize(serialize(s))!.regression).toEqual(s.regression);
  });

  it('old saves load with no Regression yet', () => {
    const s = newGame(5);
    const data = JSON.parse(serialize(s)) as Record<string, unknown>;
    delete data.regression;
    const back = deserialize(JSON.stringify(data))!;
    expect(back.regression).toMatchObject({ unlocked: false, runs: 0, shards: 0, totalShards: 0, tree: {} });
  });
});

describe('Regression Tree', () => {
  it('the offline nodes come in over the first half hour away: hopping out of the app is no shortcut', () => {
    const earn = (sec: number, nodes: boolean, trips = 1) => {
      const s = midRun();
      s.premium = [];
      if (nodes) for (const id of ['dreamHunt', 'lucidDreams', 'eternalSleep']) s.regression.tree[id] = 1;
      const g = new Game(s, noCrit);
      const before = g.state.stats.totalGold;
      for (let i = 1; i <= trips; i++) g.applyOffline(i * sec * 1000);
      return g.state.stats.totalGold - before;
    };
    const mult = 8 * 30 * 60;
    // A minute away pays little more than it would without them; half an hour or more, all of it.
    expect(earn(60, true) / earn(60, false)).toBeLessThan(1.5);
    expect(earn(1800, true) / earn(1800, false)).toBeCloseTo(mult, -1);
    expect(earn(7200, true) / earn(7200, false)).toBeCloseTo(mult, -1);
    // Many short trips never beat one long one.
    expect(earn(60, true, 60)).toBeLessThan(earn(3600, true) / 1000);
  });

  it('Refine and Enchant cost the same in every run for the original pieces; an Unbound piece’s are ×unboundCostMult, in Unbound metals and gems', () => {
    const g = new Game(newGame(0));
    const def = gearDef('mithrilCrossbow');
    const base = g.modCostFor(def, 'refine');
    g.state.regression.tree = { keenRecall: 1, teemingWilds: 1, goldenMemory: 1 };
    expect(g.modCostFor(def, 'refine')).toEqual(base);
    const u = gearDef('u_mithrilCrossbow');
    const k = unboundCostMult(u);
    const uc = g.modCostFor(u, 'enchant');
    expect(Object.keys(uc).every((m) => m.startsWith('u_'))).toBe(true);
    for (const [m, n] of Object.entries(g.modCostFor(def, 'enchant'))) expect(uc[`u_${m}` as MaterialId]).toBe(Math.ceil(n! * k.mats));
    expect(g.modGoldFor(u, 'refine')).toBeCloseTo(Math.ceil(g.modGoldFor(def, 'refine') * k.gold), -30);
  });

  it('Familiar Faces and Old Rivals stand where Inheritance and Far Afield did; saves that bought those own these', () => {
    for (const gone of ['secondWind', 'farAfield', 'inheritance']) expect(regNode(gone)).toBeUndefined();
    expect(regNode('familiarFaces')).toMatchObject({ ring: 2, angle: -60, flag: 'familiarFaces' });
    expect(regNode('oldRivals')).toMatchObject({ ring: 2, angle: 60, flag: 'oldRivals' });
    const old = JSON.parse(serialize(newGame(0)));
    old.regression.tree = { inheritance: 1, farAfield: 1 };
    expect(deserialize(JSON.stringify(old))!.regression.tree).toEqual({ familiarFaces: 1, oldRivals: 1 });
    old.regression.tree = { secondWind: 1 };
    expect(deserialize(JSON.stringify(old))!.regression.tree).toEqual({ oldRivals: 1 });
  });

  it('Familiar Faces: a monster needs only its gold, not kills in its area', () => {
    const g = new Game(newGame(0));
    const def = ENEMIES.find((e) => !e.guardianOnly && enemyUnlockKills(e) > 0)!;
    g.state.areas[def.area].unlocked = true;
    g.state.gold = g.unlockCostOf(def.id);
    expect(g.unlockKillsLeft(def.id)).toBeGreaterThan(0);
    expect(g.canUnlockEnemy(def.id)).toBe(false);
    g.state.regression.tree = { familiarFaces: 1 };
    expect(g.unlockKillsOf(def.id)).toBe(0);
    expect(g.unlockKillsLeft(def.id)).toBe(0);
    expect(g.unlockEnemy(def.id)).toBe(true);
  });

  it('Old Rivals: a Guardian Challenge opens after half the kills (other events keep theirs)', () => {
    const g = new Game(newGame(0));
    const gid = 'guardian-forest';
    const full = EVENTS.find((e) => e.id === gid)!.unlockKills;
    g.state.events[gid].completed = 1; // met before, so only the kills stand in the way
    g.state.areas.forest.kills = Math.ceil(full / 2);
    expect(g.eventUnlocked(gid)).toBe(false);
    g.state.regression.tree = { oldRivals: 1 };
    expect(g.eventUnlockKills(gid)).toBe(Math.ceil(full / 2));
    expect(g.eventUnlocked(gid)).toBe(true);
    const other = EVENTS.find((e) => e.area === 'forest' && e.kind !== 'guardian' && e.kind !== 'minigame')!;
    expect(g.eventUnlockKills(other.id)).toBe(other.unlockKills);
  });

  it("the Monster Merchant asks more with your tree's drop and spawn bonuses, and for an Unbound area's Unbound materials", () => {
    const g = new Game(newGame(0));
    expect(g.merchantAmount).toBe(10_000_000);
    g.state.regression.tree = { keenRecall: 1, teemingWilds: 1 }; // drops ×5, spawns ×2.5
    expect(g.merchantAmount).toBe(130_000_000); // 125M, at two significant figures
    expect(g.merchantMaterial('goo')).toBe('goo');
    g.state.regression.tree['unbound-forest'] = 1;
    expect(g.merchantMaterial('goo')).toBe('u_goo');
  });

  it('an Unbound piece costs its original’s materials and gold, ×the income a player has once they own the drop-rate node past its area', () => {
    const u = gearDef('u_slimeSword');
    const k = unboundCostMult(u);
    // Out to the outer ring (drops ×5 ×15 ×25, spawns ×2.5 ×3 ×3), then through the first drop-rate node past the
    // Unbound Woods (Deep Recall, ×5).
    expect(k.mats).toBeCloseTo(1875 * 22.5 * 5);
    expect(gearCost(u, 1).u_goo).toBe(Math.ceil(gearCost(gearDef('slimeSword'), 1).goo! * k.mats));
    expect(gearCost(u, 0).u_goo).toBe(Math.ceil(gearDef('slimeSword').recipe.goo! * k.mats));
    // Further round the Unbound ring, more (the nodes before it: Deep Recall, Horde Eternal...).
    expect(unboundCostMult(gearDef('u_elementalCataclysm')).mats).toBeGreaterThan(k.mats * 1e4);
  });

  it('Item Prestige sits on the second ring (Second Nature went out to the outer ring for it); the Unbound Woods need it', () => {
    expect(regNode('itemPrestige')).toMatchObject({ ring: 2, flag: 'itemPrestige', cost: SPOKE2_LATE });
    expect(regNode('secondNature')).toMatchObject({ ring: 3, mult: { trainCost: 1 / 30 } });
    expect(regNode('masterTrainer')).toBeUndefined();
    expect(regNode('unbound-forest')!.needs).toBe('itemPrestige');
    expect(REGRESSION_LINKS.some(([a, b]) => (a === 'secondNature' && b === 'unbound-forest') || (b === 'secondNature' && a === 'unbound-forest'))).toBe(true);
    expect(regNode('apexMemory')!.mult).toEqual({ damage: 5, trainCost: 1 / 30 });
    // A save that bought Master Trainer owns Item Prestige; one past the Unbound Woods does too.
    const old = JSON.parse(serialize(newGame(0)));
    old.regression.tree = { stabilize: 1, masterTrainer: 1 };
    expect(deserialize(JSON.stringify(old))!.regression.tree).toEqual({ stabilize: 1, itemPrestige: 1 });
    old.regression.tree = { 'unbound-forest': 1 };
    expect(deserialize(JSON.stringify(old))!.regression.tree.itemPrestige).toBe(1);
  });

  const withShards = (n: number) => {
    const s = midRun();
    s.regression.unlocked = true;
    s.regression.shards = n;
    return new Game(s, noCrit);
  };

  it('is a web: Stabilize in the centre, every other node joined to it through the links', () => {
    expect(REGRESSION_TREE.filter((n) => n.ring === 0).map((n) => n.id)).toEqual(['stabilize']);
    const seen = new Set(['stabilize']);
    for (let changed = true; changed; ) {
      changed = false;
      for (const [a, b] of REGRESSION_LINKS)
        if (seen.has(a) !== seen.has(b)) {
          seen.add(a);
          seen.add(b);
          changed = true;
        }
    }
    expect(seen.size).toBe(REGRESSION_TREE.length);
    expect(new Set(REGRESSION_TREE.map((n) => n.id)).size).toBe(REGRESSION_TREE.length);
  });

  it('nodes open outward from Stabilize and cost shards', () => {
    const g = withShards(1000);
    expect(g.regReachable('goldenMemory')).toBe(false);
    expect(g.buyReg('goldenMemory')).toBe(false);
    expect(g.buyReg('stabilize')).toBe(true);
    expect(g.state.regression.shards).toBe(1000 - regNode('stabilize')!.cost);
    expect(g.buyReg('stabilize')).toBe(false); // one rank
    expect(g.buyReg('goldenMemory')).toBe(true);
    expect(g.ownsReg('goldenMemory')).toBe(true);
    expect(g.buyReg('goldenMemory')).toBe(false); // bought once
    expect(g.regCostOf('goldenMemory')).toBe(Infinity);
    for (const n of REGRESSION_TREE) expect(n.cost, n.id).toBeGreaterThan(0);
    expect(g.canBuyReg('unbound-forest')).toBe(false); // not for sale yet
    const poor = withShards(0);
    expect(poor.buyReg('stabilize')).toBe(false);
  });

  it('the web shows only what you own and the nodes joined to it; the Unbound timeline stays hidden', () => {
    const g = withShards(0);
    const shown = () => REGRESSION_TREE.filter((n) => g.regVisible(n.id)).map((n) => n.id);
    expect(shown()).toEqual(['stabilize']);
    g.state.regression.tree = { stabilize: 1 };
    // Stabilize opens three; each of those opens its neighbours on the first ring.
    expect(shown().sort()).toEqual(['stabilize', 'goldenMemory', 'muscleMemory', 'teemingWilds'].sort());
    g.state.regression.tree = { stabilize: 1, goldenMemory: 1 };
    expect(shown()).toEqual(expect.arrayContaining(['dreamHunt', 'honedInstinct', 'midasEcho']));
    expect(shown()).not.toContain('keenRecall');
    // The whole inner web owned: the Unbound Woods shows; the nodes past it wait on it.
    g.state.regression.tree = Object.fromEntries(REGRESSION_TREE.filter((n) => n.ring <= 3).map((n) => [n.id, 1]));
    expect(g.regVisible('unbound-forest')).toBe(true);
    expect(['ring-0-1', 'ring-0-2', 'ring-0-3'].map((id) => g.regVisible(id))).toEqual([false, false, false]);
    g.state.regression.tree['unbound-forest'] = 1;
    // Past an area: the inner and outer node beside it and the hub, not the far pair or the next area.
    expect(['ring-0-1', 'ring-0-2', 'ring-0-3'].map((id) => g.regVisible(id))).toEqual([true, true, true]);
    expect(['ring-0-4', 'ring-0-5', 'unbound-glade'].map((id) => g.regVisible(id))).toEqual([false, false, false]);
  });

  it("an Unbound material shows only once a monster that drops it is slain in its Unbound area", () => {
    const g = withShards(0);
    expect(g.unboundFound('u_goo')).toBe(false);
    // A Green Slime slain in the ordinary Woods finds nothing Unbound.
    g.registerKill('greenSlime', false);
    expect(g.unboundFound('u_goo')).toBe(false);
    g.state.regression.tree['unbound-forest'] = 1;
    expect(g.unboundFound('u_goo')).toBe(false);
    g.registerKill('greenSlime', false);
    expect(g.unboundFound('u_goo')).toBe(true);
    expect(g.state.regression.ubFound).toEqual(['u_goo']);
    // Kept through a save and a Regression.
    expect(deserialize(serialize(g.state))!.regression.ubFound).toEqual(['u_goo']);
    g.state.regression.unlocked = true;
    expect(regress(g.state, 1).state.regression.ubFound).toEqual(['u_goo']);
  });

  it('between two Unbound areas there is no one order: take a node beside the area or go straight for the hub', () => {
    const g = withShards(1e12);
    g.state.regression.tree = Object.fromEntries(REGRESSION_TREE.filter((n) => n.ring <= 3).map((n) => [n.id, 1]));
    g.state.regression.tree['unbound-forest'] = 1;
    const reach = (id: string) => g.regReachable(id);
    // From the Woods: either node beside it, or the hub.
    expect(['ring-0-1', 'ring-0-2', 'ring-0-3', 'ring-0-4', 'ring-0-5'].map(reach)).toEqual([true, true, true, false, false]);
    // The hub opens all four and the next area.
    g.state.regression.tree['ring-0-3'] = 1;
    expect(['ring-0-1', 'ring-0-2', 'ring-0-4', 'ring-0-5', 'unbound-glade'].map(reach)).toEqual([true, true, true, true, true]);
    // Without the hub, a node beside the Woods only leads on to the hub.
    delete g.state.regression.tree['ring-0-3'];
    g.state.regression.tree['ring-0-2'] = 1;
    expect(['ring-0-3', 'ring-0-4', 'ring-0-5', 'unbound-glade'].map(reach)).toEqual([true, false, false, false]);
    // The far pair lead on to the next area too.
    g.state.regression.tree = { 'ring-0-5': 1 };
    expect(reach('unbound-glade')).toBe(true);
    // The hub sits on the areas' own ring, halfway between them.
    expect(regNode('ring-0-3')).toMatchObject({ ring: regNode('unbound-forest')!.ring, angle: -75 });
  });

  it('the Unbound areas sit round a clock face, nodes between them, prices rising all the way round', () => {
    // (Nodes jutting outward from a hub sit off the ring.)
    const ring = REGRESSION_TREE.filter((n) => (n.id.startsWith('unbound-') || n.id.startsWith('ring-')) && !n.id.endsWith('-out'));
    // Clockwise all the way round, beyond the inner web and its fourth ring (at 4.25).
    for (let i = 1; i < ring.length; i++) expect(ring[i].angle).toBeGreaterThanOrEqual(ring[i - 1].angle);
    for (const n of ring) expect(n.ring).toBeGreaterThan(5);
    for (const n of ring) expect(n.ring).toBeLessThan(8);
    // Woods at 12 o'clock, then an hour per area, the Void Rift at 11.
    expect(ring[0].id).toBe('unbound-forest');
    expect(ring.filter((n) => n.area).pop()!.id).toBe('unbound-rift');
    // Past the Rift, the ring's five final nodes fill the gap round to the Woods.
    expect(ring.slice(-5).map((n) => n.id)).toEqual([1, 2, 3, 4, 5].map((j) => `ring-11-${j}`));
    for (const n of ring.slice(-5)) expect(n.angle).toBeGreaterThan(240), expect(n.angle).toBeLessThan(270);
    expect(ring.filter((n) => n.area).map((n) => n.angle)).toEqual(Array.from({ length: 12 }, (_, i) => -90 + 30 * i));
    for (let i = 1; i < ring.length; i++) {
      expect(ring[i].cost).toBeGreaterThan(ring[i - 1].cost);
    }
    // Between two areas, the five nodes in the middle come first.
    expect(ring.findIndex((n) => n.id === 'unbound-glade') - ring.findIndex((n) => n.id === 'unbound-forest')).toBe(6);
  });

  it('the starting kit has Unbound copies, only stronger: no built-in effects, as far past their originals as the Unbound Woods is past the Woods', () => {
    for (const id of ['shortSword', 'shortBow', 'trainingWand', 'commonClothes'] as const) {
      const u = gearDef(`u_${id}`);
      expect(u).toMatchObject({ name: gearDef(id).name, starter: true, unboundOf: id });
      expect(u.builtIn ?? []).toEqual([]);
    }
    const best = (cls: string, area: number, list: typeof UNBOUND_GEAR) => Math.max(...list.filter((g) => g.weaponClass === cls && Math.floor(gearTier(g)) === area && !g.starter).map((g) => weaponHit(g, 1)));
    const ratio = best('sword', 13, UNBOUND_GEAR) / best('sword', 1, GEAR);
    expect(weaponHit(gearDef('u_shortSword'), 1) / weaponHit(gearDef('shortSword'), 1)).toBeCloseTo(ratio, 0);
    expect(UNBOUND_GEAR.some((g) => g.starter)).toBe(false); // not craftable
  });

  it('buying the Unbound Woods turns your starting pieces Unbound, and every Regression after starts in them (one of each)', () => {
    const g = withShards(1e15);
    g.state.regression.tree = Object.fromEntries(REGRESSION_TREE.filter((n) => n.ring <= 3).map((n) => [n.id, 1]));
    g.state.inventory[0].stars = 3;
    expect(g.buyReg('unbound-forest')).toBe(true);
    expect(g.state.inventory.map((it) => [it.base, it.stars])).toEqual([['u_shortSword', 3], ['u_commonClothes', 1], ['u_shortBow', 1], ['u_trainingWand', 1]]);
    expect(g.equipped('main').map((it) => it?.base ?? null)).toEqual(['u_shortSword', 'u_commonClothes', null]);
    // A Regression keeps them (worn where they were) and adds no second set.
    const once = regress(g.state, 1e9).state;
    expect(once.inventory.map((it) => it.base).sort()).toEqual(['u_commonClothes', 'u_shortBow', 'u_shortSword', 'u_trainingWand']);
    const one = new Game(once, noCrit);
    expect(one.equipped('main').map((it) => it?.base ?? null)).toEqual(['u_shortSword', 'u_commonClothes', null]);
    expect(once.inventory.find((it) => it.base === 'u_shortSword')!.stars).toBe(3);
    // Salvaged meanwhile: the next Regression's kit is Unbound.
    once.inventory = once.inventory.filter((it) => it.base !== 'u_shortBow');
    const twice = regress(once, 2e9).state;
    expect(twice.inventory.map((it) => it.base).sort()).toEqual(['u_commonClothes', 'u_shortBow', 'u_shortSword', 'u_trainingWand']);
  });

  it('the Unbound areas are for sale, each opening the nodes past it; nothing past an area before it', () => {
    const g = withShards(1e15);
    g.state.regression.tree = Object.fromEntries(REGRESSION_TREE.filter((n) => n.ring <= 3).map((n) => [n.id, 1]));
    expect(g.canBuyReg('ring-0-1')).toBe(false);
    expect(g.buyReg('unbound-forest')).toBe(true);
    expect(g.isUnbound('forest')).toBe(true);
    // Past the Woods, straight to the hub, which opens the far pair and the Grove.
    expect(g.buyReg('ring-0-3')).toBe(true);
    expect(g.canBuyReg('ring-0-5')).toBe(true);
    expect(g.canBuyReg('unbound-glade')).toBe(true);
    expect(g.canBuyReg('ring-1-1')).toBe(false); // past the Grove: waits on it
    // All the way round: everything can be bought, and the final five stop short of the Woods.
    for (let pass = 0; pass < 40; pass++) for (const n of REGRESSION_TREE) g.buyReg(n.id);
    expect(REGRESSION_TREE.every((n) => g.ownsReg(n.id))).toBe(true);
    const joined = (a: string, b: string) => REGRESSION_LINKS.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
    expect(joined('unbound-rift', 'ring-11-3')).toBe(true);
    for (let j = 1; j <= 5; j++) expect(joined(`ring-11-${j}`, 'unbound-forest')).toBe(false);
  });

  it('the Unbound areas run in order round the web, each needing the one before, prices rising', () => {
    const order = ['forest', 'glade', 'graveyard', 'crypt', 'depths', 'caves', 'mines', 'peaks', 'cliffs', 'fortress', 'meteors', 'rift'];
    const nodes = order.map((a) => regNode(`unbound-${a}`)!);
    nodes.forEach((n, i) => {
      expect(n.area).toBe(order[i]);
      expect(n.needs).toBe(i ? `unbound-${order[i - 1]}` : 'itemPrestige');
      if (i) expect(n.cost).toBeGreaterThan(nodes[i - 1].cost);
    });
    // Each one is reachable through the web from the Woods.
    const seen = new Set(['unbound-forest']);
    for (let changed = true; changed; ) {
      changed = false;
      for (const [a, b] of REGRESSION_LINKS) {
        if (seen.has(a) === seen.has(b)) continue;
        const next = regNode(seen.has(a) ? b : a)!;
        // Nodes not for sale yet (Self-Forging) mustn't be the only way round.
        if (next.soon && !next.area) continue;
        seen.add(next.id);
        changed = true;
      }
    }
    for (const n of nodes) expect(seen.has(n.id), n.id).toBe(true);
  });

  it('Kindred Spirits keeps Guild Hunters recruited through Regression', () => {
    const g = withShards(0);
    g.state.regression.tree = { [REGRESSION_TREE.find((n) => n.flag === 'keepHunters')!.id]: 1 };
    expect(regress(g.state, 1).state.hunters.ranger).toMatchObject({ recruited: true, station: null, trains: 120 });
    // A Guild Hunter recruited in an earlier run (trained, but not recruited this run) comes back too; one never
    // recruited doesn't.
    g.state.hunters.blacksmith = { ...g.state.hunters.blacksmith, recruited: false, trains: 300 };
    g.state.hunters.riftwalker = { ...g.state.hunters.riftwalker, recruited: false, trains: 0 };
    const next = regress(g.state, 1).state;
    expect(next.hunters.blacksmith).toMatchObject({ recruited: true, trains: 300 });
    expect(next.hunters.riftwalker.recruited).toBe(false);
  });

  it('Stabilize only opens the web (for 1 shard); Golden Memory multiplies gold, Muscle Memory cuts training, Altered Evolution dearer Empowering; nodes stack', () => {
    const g = withShards(1e6);
    const gold = g.enemyStats('greenSlime').gold;
    const train = g.trainPurchase('main', 1).cost;
    expect(regNode('stabilize')!.cost).toBe(1);
    g.buyReg('stabilize');
    expect(g.enemyStats('greenSlime').gold).toBeCloseTo(gold);
    expect(g.trainPurchase('main', 1).cost).toBeCloseTo(train);
    g.buyReg('goldenMemory');
    expect(g.enemyStats('greenSlime').gold).toBeCloseTo(gold * 100);
    g.buyReg('muscleMemory');
    expect(g.trainPurchase('main', 1).cost / train).toBeCloseTo(1e-4);
    expect(regNode('muscleMemory')!.cost).toBe(50);
    g.buyReg('teemingWilds');
    expect(g.regMult('empowerCost')).toBeCloseTo(2);
    const dmg = g.damage;
    g.buyReg('honedInstinct');
    expect(g.damage).toBeCloseTo(dmg * regNode('honedInstinct')!.mult!.damage!);
  });

  it('shard nodes multiply what a Regression pays', () => {
    const g = withShards(1e6);
    const base = g.shardsNow;
    expect(base).toBeGreaterThan(0);
    g.state.regression.tree = { stabilize: 1, honedInstinct: 1, apexMemory: 1, goldenAge: 1, echoingMemories: 1 };
    const mult = regNode('goldenAge')!.mult!.shards! * regNode('echoingMemories')!.mult!.shards!;
    expect(regress(g.state, 1).shards).toBe(Math.floor(shardsFor(runWorth(g.state).total) * mult));
  });

  it('the tree survives Regression', () => {
    const g = withShards(1e6);
    g.buyReg('stabilize');
    g.buyReg('goldenMemory');
    g.buyReg('midasEcho');
    g.buyReg('familiarFaces');
    const { state } = regress(g.state, 1);
    expect(state.regression.tree).toMatchObject({ stabilize: 1, goldenMemory: 1, midasEcho: 1, familiarFaces: 1 });
  });

  it('Perpetual Growth buys Empower only while one costs at most the chosen share of gold', () => {
    const g = withShards(1e6);
    g.state.flags.empowerIntro = true;
    g.state.regression.tree = { stabilize: 1, autoEmpower: 1 };
    const cost = g.empowerPurchase('greenSlime', 1).cost;
    g.state.gold = cost * 10; // 5% of it won't cover one
    const before = g.state.bestiary.greenSlime.empower;
    g.tick(2.1);
    expect(g.state.bestiary.greenSlime.empower).toBe(before);
    g.setAutoShare(0.5);
    expect(g.state.regression.autoShare).toBe(0.5);
    g.setAutoShare(0.33); // not one of the choices
    expect(g.state.regression.autoShare).toBe(0.5);
    g.tick(2.1);
    expect(g.state.bestiary.greenSlime.empower).toBeGreaterThan(before);
  });
});

describe('The Time Eater', () => {
  it('grows by ×20 more with every Regression (×20, ×40, ×60...); other Guardians stay as they were', () => {
    const at = (area: 'rift' | 'meteors', runs: number) => {
      const s = newGame(0);
      s.area = area;
      s.regression.runs = runs;
      return new Game(s, noCrit).guardianHp;
    };
    expect(at('rift', 1) / at('rift', 0)).toBeCloseTo(TIME_EATER_GROWTH, 6);
    expect(at('rift', 2) / at('rift', 0)).toBeCloseTo(TIME_EATER_GROWTH * 2, 6);
    expect(at('rift', 3) / at('rift', 0)).toBeCloseTo(TIME_EATER_GROWTH * 3, 6);
    expect([1, 2, 3].map(timeEaterGrowth)).toEqual([20, 40, 60]);
    expect(at('meteors', 2)).toBe(at('meteors', 0));
  });

  it('persists at half its health: time stops, nine slams, the last shatters every shield and stuns every Hunter', () => {
    const s = newGame(0);
    s.area = 'rift';
    s.areas.rift.unlocked = true;
    s.stats.guardiansWon = ['rift']; // already beaten: no hyper armor to get in the way
    const g = new Game(s, noCrit);
    const f = new Field(g);
    f.setView(390, 420);
    s.areas.rift.kills = 1e12;
    s.events.shadowTide.completed = 1;
    s.energy = 10;
    expect(g.challengeGuardian()).toBe(true);
    for (let i = 0; i < 5 && !f.enemies.some((e) => e.boss); i++) f.update(0.05);
    const boss = f.enemies.find((e) => e.boss)!;
    const slams: unknown[] = [];
    boss.hp = boss.maxHp * 0.5 + 0.01;
    f.tap(boss.x, boss.y);
    expect(f.persisting?.e).toBe(boss);
    expect(boss.hp).toBe(boss.maxHp * 0.5);
    // No more harm comes to it while it plays out.
    f.tap(boss.x, boss.y);
    expect(boss.hp).toBe(boss.maxHp * 0.5);
    // A shield charge, just before the last slam: it's shattered, and the Hunter goes down anyway.
    let t = 0;
    const lastAt = PERSIST.first + (PERSIST.slams - 1) * PERSIST.gap;
    for (; t < lastAt - 0.1; t += 0.05) {
      f.update(0.05);
      slams.push(...f.events.filter((e) => e.type === 'quake'));
      f.events = [];
    }
    expect(f.stun).toBe(0);
    expect(f.freeze).toBeGreaterThan(0);
    f.guard = 3;
    for (; t < lastAt + 0.2; t += 0.05) {
      f.update(0.05);
      slams.push(...f.events.filter((e) => e.type === 'quake'));
      f.events = [];
    }
    expect(slams).toHaveLength(PERSIST.slams);
    expect(f.guard).toBe(0);
    expect(f.stun).toBeGreaterThan(0);
    expect(boss.persist).toBeGreaterThan(0);
    // Then it's gone, and beaten; its shards drop, but Regression waits on the Time Release.
    for (; t < PERSIST_TIME + 0.2; t += 0.05) f.update(0.05);
    expect(boss.hp).toBe(0);
    expect(f.persisting).toBeNull();
    expect(s.events['guardian-rift'].completed).toBe(1);
    expect(s.materials.timeShard).toBeGreaterThan(0);
    expect(g.canRegress).toBe(false);
  });

  it('the Time Release, crafted from Shards of Time, opens Regression (and is off the list once it is open)', () => {
    const g = new Game(newGame(0), noCrit);
    const events: string[] = [];
    g.on((e) => events.push(e.type));
    expect(g.canCraft('timeRelease')).toBe(false);
    g.state.materials.timeShard = 10;
    expect(g.canCraft('timeRelease')).toBe(true);
    expect(g.craft('timeRelease')).toBe(true);
    expect(g.canRegress).toBe(true);
    expect(events).toContain('regressionUnlocked');
    // A later run (Upgrades start over): it isn't offered again.
    g.state.items.timeRelease = 0;
    g.state.materials.timeShard = 10;
    expect(g.itemOffered('timeRelease')).toBe(false);
    expect(g.canCraft('timeRelease')).toBe(false);
  });

  it('is only driven back at half its health, until the Unbound Void Rift is yours: then it can be slain', () => {
    const run = (mortal: boolean) => {
      const s = newGame(0);
      s.area = 'rift';
      s.areas.rift.unlocked = true;
      if (mortal) s.regression.tree['unbound-rift'] = 1;
      s.stats.guardiansWon = [mortal ? 'u-rift' : 'rift']; // already beaten: no hyper armor to get in the way
      const g = new Game(s, noCrit);
      const f = new Field(g);
      f.setView(390, 420);
      const events: Array<{ type: string; slain?: boolean }> = [];
      g.on((e) => events.push(e as { type: string; slain?: boolean }));
      s.areas.rift.kills = 1e12;
      s.events.shadowTide.completed = 1;
      s.energy = 10;
      expect(g.challengeGuardian()).toBe(true);
      for (let i = 0; i < 5 && !f.enemies.some((e) => e.boss); i++) f.update(0.05);
      const boss = f.enemies.find((e) => e.boss)!;
      expect(boss?.type).toBe('timeEater');
      // A blow that takes it just past half its health.
      boss.hp = boss.maxHp * 0.5 + 0.01;
      f.tap(boss.x, boss.y);
      // Driven back, it persists first: time stops while it strikes the ground and fades away.
      const held = boss.hp;
      for (let t = 0; t < PERSIST_TIME + 0.2; t += 0.05) f.update(0.05);
      return { held, left: boss.hp, events };
    };
    const driven = run(false);
    expect(driven.held).toBeGreaterThan(0);
    expect(driven.left).toBe(0);
    expect(driven.events.find((e) => e.type === 'finalGuardian')).toEqual({ type: 'finalGuardian', slain: false });
    // With the Unbound Void Rift it fights on past half, to the death.
    const mortal = run(true);
    expect(mortal.left).toBeGreaterThan(0);
    expect(mortal.events.some((e) => e.type === 'finalGuardian')).toBe(false);
  });

  it("the Bound Time Eater rages at half its health: time stops, but your Hunter's shockwave throws it back before a slam lands", () => {
    const s = newGame(0);
    s.area = 'rift';
    s.areas.rift.unlocked = true;
    s.regression.tree['unbound-rift'] = 1;
    s.stats.guardiansWon = ['u-rift']; // already beaten: no hyper armor to get in the way
    const g = new Game(s, noCrit);
    const f = new Field(g);
    f.setView(390, 420);
    s.areas.rift.kills = 1e12;
    s.events.shadowTide.completed = 1;
    s.energy = 10;
    expect(g.challengeGuardian()).toBe(true);
    for (let i = 0; i < 5 && !f.enemies.some((e) => e.boss); i++) f.update(0.05);
    const boss = f.enemies.find((e) => e.boss)!;
    // Up close, as it is by the time a fight gets this far.
    boss.x = 0;
    boss.y = -120;
    boss.rush = false;
    boss.hp = boss.maxHp * 0.5 + 0.01;
    f.tap(boss.x, boss.y);
    // Time stops as it rages, held at half.
    expect(f.persisting?.e).toBe(boss);
    expect(f.freeze).toBeGreaterThan(0);
    expect(boss.hp).toBe(boss.maxHp * 0.5);
    const from = Math.hypot(boss.x, boss.y);
    const seen: string[] = [];
    for (let t = 0; t < BREAK_FREE.at + 0.1; t += 0.05) {
      f.update(0.05);
      seen.push(...f.events.map((e) => e.type));
      f.events = [];
    }
    // The shockwave: no slam landed, nobody down, time runs again, and it's thrown back from your Hunter.
    expect(seen).toContain('breakFree');
    expect(seen).not.toContain('quake');
    expect(f.stun).toBe(0);
    expect(f.persisting).toBeNull();
    expect(f.freeze).toBe(0);
    expect(boss.persist).toBe(0);
    for (let t = 0; t < 0.5; t += 0.05) f.update(0.05);
    expect(Math.hypot(boss.x, boss.y)).toBeGreaterThan(from + 60);
    // It rages once: the fight goes on, and taking it under half again starts nothing.
    boss.hp = boss.maxHp * 0.3;
    f.tap(boss.x, boss.y);
    expect(f.persisting).toBeNull();
    expect(boss.hp).toBeGreaterThan(0);
  });

  it("the Bound Time Eater's rage throws it back as far as the screen has room for, never off it", () => {
    const thrown = (w: number, h: number) => {
      const s = newGame(0);
      s.area = 'rift';
      s.areas.rift.unlocked = true;
      s.regression.tree['unbound-rift'] = 1;
      s.stats.guardiansWon = ['u-rift'];
      const g = new Game(s, noCrit);
      const f = new Field(g);
      f.setView(w, h);
      s.areas.rift.kills = 1e12;
      s.events.shadowTide.completed = 1;
      s.energy = 10;
      expect(g.challengeGuardian()).toBe(true);
      for (let i = 0; i < 5 && !f.enemies.some((e) => e.boss); i++) f.update(0.05);
      const boss = f.enemies.find((e) => e.boss)!;
      boss.x = 0;
      boss.y = -200;
      boss.rush = false;
      boss.hp = boss.maxHp * 0.5 + 0.01;
      f.tap(boss.x, boss.y);
      expect(f.persisting?.e).toBe(boss);
      let far = 0;
      for (let t = 0; t < 1.6; t += 1 / 30) {
        f.update(1 / 30);
        far = Math.max(far, Math.abs(boss.y));
      }
      return { far, edge: h / 2 / f.zoom };
    };
    // Upright, there's room for all of it; on a phone on its side it stops at the top edge.
    const upright = thrown(390, 420);
    expect(upright.far).toBeGreaterThan(550);
    expect(upright.far).toBeLessThan(upright.edge);
    const wide = thrown(700, 250);
    expect(wide.far).toBeGreaterThan(300);
    expect(wide.far).toBeLessThan(wide.edge);
  });

  it('the Bound Time Eater can be slain the first time too: its hyper armor lets its health fall past half', () => {
    const s = newGame(0);
    s.area = 'rift';
    s.areas.rift.unlocked = true;
    s.regression.tree['unbound-rift'] = 1;
    const g = new Game(s, noCrit);
    const f = new Field(g);
    f.setView(390, 420);
    s.areas.rift.kills = 1e12;
    s.events.shadowTide.completed = 1;
    s.energy = 10;
    const ends: unknown[] = [];
    g.on((e) => void (e.type === 'finalGuardian' && ends.push(e)));
    expect(g.challengeGuardian()).toBe(true);
    const dealt = f as unknown as { damage: (e: unknown, dmg: number, crit: boolean, x: number, y: number) => void };
    let armored = false;
    for (let t = 0; t < GUARDIAN_TIME && !ends.length; t += 0.05) {
      g.tick(0.05);
      f.update(0.05);
      const boss = f.enemies.find((e) => e.boss);
      armored ||= !!boss?.armor;
      // A team strong enough to bring it down in a few seconds, were it not for the armor.
      if (boss) dealt.damage(boss, boss.maxHp / 100, false, 0, 0);
    }
    expect(armored).toBe(true);
    expect(ends).toEqual([{ type: 'finalGuardian', slain: true }]);
  });
});


describe('Unbound areas', () => {
  const withShards = (n: number) => {
    const s = midRun();
    s.regression.unlocked = true;
    s.regression.shards = n;
    return new Game(s, noCrit);
  };

  it('an Unbound Woods: area-13 monsters dropping Unbound materials and loot; Unbound gear and materials last through Regression', () => {
    const g = withShards(1e15);
    const hp = g.enemyStats('greenSlime').hp;
    const gold = g.enemyStats('greenSlime').gold;
    g.state.regression.tree = { ...Object.fromEntries(REGRESSION_TREE.filter((n) => n.ring <= 3).map((n) => [n.id, 1])), 'unbound-forest': 1 };
    expect(g.isUnbound('forest')).toBe(true);
    expect(g.areaStats('forest').name).toBe('Unbound Wandering Woods');
    // Far tougher than the original Woods (set by the team a Regression starts with: UNBOUND_BUMP), and richer than the Void Rift.
    expect(g.enemyStats('greenSlime').hp / hp).toBeGreaterThan(areaDef('fortress').hp);
    expect(g.enemyStats('greenSlime').gold / gold).toBeGreaterThan(areaDef('rift').gold);
    expect(g.enemyStats('greenSlime').material).toBe('u_goo');
    expect(g.isUnbound('glade')).toBe(false);
    expect(g.enemyStats('pixie').material).not.toMatch(/^u_/);
    // Loot here is Unbound gear: the same piece, UNBOUND_GEAR_TIERS tiers stronger.
    expect(gearDef(g.dropLoot('forest', true).gear).unboundOf).toBeTruthy();
    expect(gearTier(gearDef('u_slimeSword'))).toBeCloseTo(gearTier(gearDef('slimeSword')) + UNBOUND_GEAR_TIERS, 2);
    expect(weaponHit(gearDef('u_slimeSword'), 1)).toBeGreaterThan(weaponHit(gearDef('slimeSword'), 1) * 5);
    // One more built-in effect than its original, on every piece (so even Common gear has one).
    for (const u of UNBOUND_GEAR) expect(u.builtIn?.length ?? 0).toBe((gearDef(u.unboundOf!).builtIn?.length ?? 0) + 1);
    // Through a Regression: Unbound materials and gear stay (worn pieces stay worn); ordinary ones go.
    g.state.materials.u_goo = 50;
    g.state.materials.goo = 50;
    const uid = g.state.nextGearUid++;
    g.state.inventory.push({ uid, base: 'u_slimeSword', stars: 2, invested: { gold: 0, mats: {} } });
    g.equip('main', 0, uid);
    g.state.regression.unlocked = true;
    const next = regress(g.state, 1000).state;
    expect(next.materials.u_goo).toBe(50);
    expect(next.materials.goo).toBe(0);
    expect(next.inventory.find((it) => it.uid === uid)?.stars).toBe(2);
    expect(next.equipment.main?.[0]).toBe(uid);
    // And it survives a save.
    const back = deserialize(serialize(next))!;
    expect(back.materials.u_goo).toBe(50);
    expect(back.inventory.some((it) => it.base === 'u_slimeSword')).toBe(true);
  });
});
