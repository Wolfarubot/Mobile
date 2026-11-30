import { describe, expect, it } from 'vitest';
import { EXTRA_POTIONS, gearCost, itemDef, REGRESSION_TREE, type MaterialId, gearDef, GEAR, MOD_POWER, MOD_QUALITY_STEPS, modPowerAbove, modRoll, modValue, regNode, REGRESSION_LINKS } from '../src/core/balance';
import { Game } from '../src/core/game';
import { deserialize, newGame, serialize } from '../src/core/state';
import { capAway } from '../src/core/offline';
import { regress } from '../src/core/regression';

describe('Enhanced and Ultimate Modification', () => {
  it('the floor stays the gear’s own; the ceiling reaches one or two rarities higher (past Exalted too)', () => {
    const r: [number, number] = [0.1, 0.2];
    expect(modRoll(r, false, 'legendary', 0, 1)).toBeCloseTo(0.1 * MOD_POWER.legendary);
    expect(modRoll(r, false, 'legendary', MOD_QUALITY_STEPS, 1)).toBeCloseTo(0.2 * MOD_POWER.exotic);
    expect(modRoll(r, false, 'legendary', MOD_QUALITY_STEPS, 2)).toBeCloseTo(0.2 * MOD_POWER.relic);
    expect(modRoll(r, false, 'veryRare', MOD_QUALITY_STEPS, 1)).toBeCloseTo(0.2 * MOD_POWER.legendary);
    expect(modPowerAbove('exalted', 1)).toBe(2.5);
    expect(modPowerAbove('exalted', 2)).toBe(3);
    expect(modPowerAbove('artifact', 2)).toBe(2.5);
    // Without either node, nothing changes.
    expect(modRoll(r, false, 'relic', 7, 0)).toBeCloseTo((0.1 + 0.07) * MOD_POWER.relic);
  });

  it('new rolls carry the tiers (one per node), saved and loaded; the perfect chance is unchanged', () => {
    const g = new Game(newGame(0));
    const p0 = g.perfectChance();
    expect(g.modTiersUp).toBe(0);
    g.state.regression.tree = { enhancedMods: 1 };
    expect(g.modTiersUp).toBe(1);
    const ultimate = regNode('ring-8-3-out')!;
    expect(ultimate.flag).toBe('ultimateMods');
    g.state.regression.tree[ultimate.id] = 1;
    expect(g.modTiersUp).toBe(2);
    expect(g.perfectChance()).toBe(p0);
    const def = GEAR.find((d) => d.rarity === 'legendary' && d.kind === 'melee')!;
    const mod = { kind: 'refine' as const, stat: 'damage' as const, q: MOD_QUALITY_STEPS, t: 2 };
    expect(modValue(mod, def)).toBeGreaterThan(modValue({ ...mod, t: 0 }, def));
    const s = newGame(0);
    s.inventory.push({ uid: 999, base: def.id, stars: 1, mods: [mod] } as never);
    const back = deserialize(serialize(s))!;
    expect(back.inventory.find((i) => i.uid === 999)?.mods?.[0]).toMatchObject({ t: 2 });
    expect(gearDef(def.id).rarity).toBe('legendary');
  });

  it('Enhanced Modification sits on the fourth ring between Golden Age and Second Nature; Ultimate past the Ascendant Steps', () => {
    expect(regNode('enhancedMods')).toMatchObject({ ring: 4.25, flag: 'enhancedMods' });
    const joined = (a: string, b: string) => REGRESSION_LINKS.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
    expect(joined('goldenAge', 'enhancedMods')).toBe(true);
    expect(joined('secondNature', 'enhancedMods')).toBe(true);
    // Jutting outward from the hub of the cluster past the Unbound Ascendant Steps, on a ring of its own.
    expect(joined('ring-8-3', 'ring-8-3-out')).toBe(true);
    expect(regNode('ring-8-3-out')).toMatchObject({ angle: regNode('ring-8-3')!.angle, cost: regNode('ring-8-3')!.cost });
    expect(regNode('ring-8-3-out')!.ring).toBeGreaterThan(regNode('ring-8-2')!.ring);
    expect(regNode('ring-5-3-out')!.flag).not.toBe('ultimateMods'); // no longer past the Ember Mines
    expect(regNode('ring-5-1')!.flag).toBe('freeReroll');
  });
});

describe('the fourth ring and the gold-monster nodes', () => {
  it('fourth-ring nodes cost what a node partway round the Unbound ring does', () => {
    expect(regNode('enhancedMods')!.cost).toBe(regNode('ring-0-3')!.cost); // the middle of the Unbound Woods
    expect(regNode('glintOfGold')!.cost).toBe(regNode('ring-1-3')!.cost); // the middle of the Unbound Fey Grove
    expect(regNode('glintOfGold')!.cost).toBeGreaterThan(regNode('unbound-glade')!.cost);
    expect(regNode('glintOfGold')).toMatchObject({ ring: 4.25, angle: 180, flag: 'goldenOdds1' });
  });

  it('gold monsters: 1 in 10,000, then 9,000 with Glint of Gold, then 8,000 with Gilded Horde past the Frost Peaks', () => {
    const g = new Game(newGame(0));
    const base = g.goldenChance('forest', 'greenSlime');
    expect(g.goldenOdds).toBe(10_000);
    g.state.regression.tree = { glintOfGold: 1 };
    expect(g.goldenOdds).toBe(9_000);
    expect(g.goldenChance('forest', 'greenSlime')).toBeCloseTo((base * 10_000) / 9_000);
    const horde = regNode('ring-7-3-out')!; // past the Unbound Frost Peaks
    expect(horde).toMatchObject({ name: 'Gilded Horde', flag: 'goldenOdds2', cost: regNode('ring-7-3')!.cost });
    expect(regNode('ring-6-3-out')!.name).not.toBe('Gilded Horde');
    expect(REGRESSION_LINKS.some(([a, b]) => a === 'ring-7-3' && b === horde.id)).toBe(true);
    g.state.regression.tree[horde.id] = 1;
    expect(g.goldenOdds).toBe(8_000);
  });
});

describe('more choices per roll', () => {
  it('Wider Horizons (past the Unbound Woods) and Endless Possibilities (across, past the Venom Caverns), off their hubs: 2, 3, 4', () => {
    const wide = regNode('ring-0-3-out')!;
    const endless = regNode('ring-6-3-out')!;
    expect(wide).toMatchObject({ flag: 'moreChoices1', angle: regNode('ring-0-3')!.angle, cost: regNode('ring-0-3')!.cost });
    expect(endless).toMatchObject({ flag: 'moreChoices2', angle: regNode('ring-6-3')!.angle, cost: regNode('ring-6-3')!.cost });
    expect(Math.abs(endless.angle - wide.angle)).toBe(180);
    expect(REGRESSION_LINKS.some(([a, b]) => a === 'ring-0-3' && b === wide.id)).toBe(true);
    expect(REGRESSION_LINKS.some(([a, b]) => a === 'ring-6-3' && b === endless.id)).toBe(true);
    expect(regNode('unbound-forest-out')).toBeUndefined();
    const g = new Game(newGame(0));
    expect(g.modChoices).toBe(2);
    g.state.regression.tree = { [wide.id]: 1 };
    expect(g.modChoices).toBe(3);
    g.state.regression.tree[endless.id] = 1;
    expect(g.modChoices).toBe(4);
  });
});

describe('the new web nodes', () => {
  it('sit where planned: the fourth ring full but one spot; the rest off Unbound hubs', () => {
    expect(regNode('thriftyHands')).toMatchObject({ ring: 4.25, angle: 0, flag: 'fullSalvage', cost: regNode('ring-2-3')!.cost });
    expect(regNode('potionPotion')).toMatchObject({ ring: 4.25, angle: 60, flag: 'potionPotion', cost: 600_000 });
    expect(regNode('practiceMakesPerfect')).toMatchObject({ ring: 4.25, angle: 120, flag: 'keepExpert', cost: regNode('ring-5-3')!.cost });
    const outs = Object.fromEntries(REGRESSION_TREE.filter((n) => n.id.endsWith('-out')).map((n) => [n.id, n.flag]));
    expect(outs).toEqual({
      'ring-0-3-out': 'moreChoices1', 'ring-1-3-out': 'divine1', 'ring-2-3-out': 'masterwork', 'ring-3-3-out': 'keepEmpowerMore',
      'ring-4-3-out': 'reflex', 'ring-5-3-out': 'divine2', 'ring-6-3-out': 'moreChoices2', 'ring-7-3-out': 'goldenOdds2',
      'ring-8-3-out': 'ultimateMods', 'ring-9-3-out': 'divine3', 'ring-10-3-out': 'limitlessOffline', 'ring-11-3-out': 'bossRush',
    });
  });

  it('Thrifty Hands returns everything; Masterwork crafts at 2★, and that free star is never refunded', () => {
    const g = new Game(newGame(0));
    const def = GEAR.find((d) => !d.starter && d.rarity === 'rare' && d.weaponClass)!;
    for (const m of Object.keys(gearCost(def, 0)) as MaterialId[]) g.state.materials[m] = 1e12;
    g.state.regression.tree = { 'ring-2-3-out': 1 };
    const item = g.craftGear(def.id)!;
    expect(item).toMatchObject({ stars: 2, freeStar: true });
    const half = g.salvageValue(item.uid);
    g.state.regression.tree.thriftyHands = 1;
    const all = g.salvageValue(item.uid);
    for (const [m, n] of Object.entries(gearCost(def, 0))) {
      expect(all[m as MaterialId]).toBe(n); // the crafting cost back, not the free star
      expect(half[m as MaterialId]).toBe(Math.floor(n * 0.5));
    }
  });

  it('Potion Potion: twelve Elixirs, an hour each, craftable only with the node', () => {
    const g = new Game(newGame(0));
    expect(EXTRA_POTIONS.length).toBe(12);
    const id = EXTRA_POTIONS[0];
    for (const m of Object.keys(itemDef(id).recipe) as MaterialId[]) g.state.materials[m] = 1e12;
    expect(g.itemOffered(id)).toBe(false);
    expect(g.canCraft(id)).toBe(false);
    g.state.regression.tree = { potionPotion: 1 };
    const cap = g.offlineCapSec();
    expect(g.craft(id)).toBe(true);
    expect(g.offlineCapSec()).toBe(cap + 3600);
  });

  it('Limitless Slumber: full to the cap, fading to 25% at twice it, 25% after', () => {
    const h = 3600;
    expect(capAway(50 * h, 36 * h)).toEqual({ away: 50 * h, seconds: 36 * h });
    expect(capAway(30 * h, 36 * h, 0.25).seconds).toBe(30 * h);
    // 36 → 72 hours averages (1 + 0.25) / 2.
    expect(capAway(72 * h, 36 * h, 0.25).seconds).toBeCloseTo(36 * h + 36 * h * 0.625);
    expect(capAway(100 * h, 36 * h, 0.25).seconds).toBeCloseTo(36 * h + 36 * h * 0.625 + 28 * h * 0.25);
    // Halfway down the ramp (54 h): 18 h at an average of (1 + 0.625) / 2.
    expect(capAway(54 * h, 36 * h, 0.25).seconds).toBeCloseTo(36 * h + 18 * h * 0.8125);
  });

  it('Regression keeps Expert progress always, Expert buffs with Practice Makes Perfect, and half the Empower with Deep Memory', () => {
    const g = new Game(newGame(0));
    const ev = Object.keys(g.state.events)[0];
    g.state.events[ev].bestExpert = 4;
    g.state.events[ev].expert = true;
    g.state.expertBuffs = { forgeStrike: { left: 3, stars: 4 } } as never;
    g.state.bestiary.greenSlime.empower = 100;
    g.state.regression.tree = { 'ring-3-3-out': 1 };
    let s = regress(g.state, 1).state;
    expect(s.events[ev]).toMatchObject({ bestExpert: 4, expert: true });
    expect(s.expertBuffs).toEqual({});
    expect(s.bestiary.greenSlime.empower).toBe(50);
    g.state.regression.tree.practiceMakesPerfect = 1;
    s = regress(g.state, 1).state;
    expect(s.expertBuffs).toEqual({ forgeStrike: { left: 3, stars: 4 } });
  });
});
