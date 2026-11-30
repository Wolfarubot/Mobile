import { describe, expect, it } from 'vitest';
import { gearDef, GEAR, MOD_POWER, MOD_QUALITY_STEPS, modPowerAbove, modRoll, modValue, regNode, REGRESSION_LINKS } from '../src/core/balance';
import { Game } from '../src/core/game';
import { deserialize, newGame, serialize } from '../src/core/state';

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
    const ultimate = regNode('ring-5-3-out')!;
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

  it('Enhanced Modification sits on the fourth ring between Golden Age and Second Nature; Ultimate past the Ember Mines', () => {
    expect(regNode('enhancedMods')).toMatchObject({ ring: 4.25, flag: 'enhancedMods' });
    const joined = (a: string, b: string) => REGRESSION_LINKS.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
    expect(joined('goldenAge', 'enhancedMods')).toBe(true);
    expect(joined('secondNature', 'enhancedMods')).toBe(true);
    // Jutting outward from the hub of the cluster past the Unbound Ember Mines, on a ring of its own.
    expect(joined('ring-5-3', 'ring-5-3-out')).toBe(true);
    expect(regNode('ring-5-3-out')).toMatchObject({ angle: regNode('ring-5-3')!.angle, cost: regNode('ring-5-3')!.cost });
    expect(regNode('ring-5-3-out')!.ring).toBeGreaterThan(regNode('ring-5-2')!.ring);
    expect(regNode('ring-5-2')!.name).toBe('Horde Eternal III');
    expect(regNode('ring-5-1')!.flag).toBe('freeReroll');
  });
});
