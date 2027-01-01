import { describe, expect, it } from 'vitest';
import {
  AREAS, AREA_WORTH, BOSS_MATERIAL_DROP, CRIT_MULT, GEAR, GUARDIAN_EDGE, ITEMS, MOD_GEMS, MOD_METALS, RARITIES, WEAPON_CLASSES, WORTH_RATE,
  gearArea, gearCost, gearDef, gearStats, isGuardianGear, isSpoils, modCost, modRarity, scaleAt, statShare, unboundId, weaponArchetype, weaponHit, weaponHitsPerAttack, weaponUptime, withArchetype, worthAt,
  type GearDef, type GearStat, type MaterialId,
} from '../src/core/balance';

const ORDER = Object.keys(RARITIES);
const guardian = GEAR.filter((d) => isGuardianGear(d));
const others = (area: number) => GEAR.filter((d) => !d.starter && gearArea(d) === area && !isGuardianGear(d));
const spoilOf = (d: GearDef) => (Object.keys(d.recipe) as MaterialId[]).find(isSpoils)!;
/** What a weapon does to a crowd at 1★: its hits, how fast they come, how many each reaches, and its crits. */
const output = (d: GearDef) => {
  const a = weaponArchetype(d);
  const c = withArchetype(WEAPON_CLASSES[d.weaponClass!], a);
  return weaponHit(d, 1) * c.rate * weaponUptime(c) * weaponHitsPerAttack(c) * c.farm * (1 + (0.05 + (a?.crit ?? 0)) * (CRIT_MULT - 1));
};

describe('Guardian gear', () => {
  it('is made with what only a Guardian drops: the first eight areas’, and the Time Eater’s', () => {
    expect([...new Set(guardian.map(gearArea))].sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 12]);
    // The Ancient Ice Wyvern, Storm Titan and Star Eater drop what their areas' monsters do.
    for (const m of ['skystone', 'thunder', 'stardust'] as MaterialId[]) expect(isSpoils(m), m).toBe(false);
  });

  it('is a rarity above everything its area usually makes, when it is first found', () => {
    for (const d of guardian) {
      const rest = others(gearArea(d)).map((x) => ORDER.indexOf(x.rarity));
      const most = rest.filter((r) => r >= ORDER.indexOf(d.rarity)).length;
      // (The Void Rift is Exalted throughout; one Venom Caverns hammer and one Frost Peaks focus are as rare.)
      if (gearArea(d) < AREAS.length) expect(most, `${d.id} (${d.rarity})`).toBeLessThanOrEqual(1);
      if (gearArea(d) <= 6) expect(most, `${d.id} (${d.rarity})`).toBe(0);
    }
  });

  it('beats its area’s other weapons of its class, and the next area’s best of them still beat it', () => {
    for (const d of guardian.filter((x) => x.weaponClass && !x.tweak?.creep)) {
      const same = others(gearArea(d)).filter((x) => x.weaponClass === d.weaponClass && !x.tweak?.creep).map(output);
      if (same.length) expect(output(d), d.id).toBeGreaterThan(Math.max(...same) * 1.1);
      const next = others(gearArea(d) + 1).filter((x) => x.weaponClass === d.weaponClass).map(output);
      if (next.length) expect(output(d), d.id).toBeLessThan(Math.max(...next));
    }
  });

  it('has stronger armor and accessories: GUARDIAN_EDGE past the deepest of its area’s, for the same abilities and slots', () => {
    const budget = (d: GearDef) => {
      const top = gearArea(d) + 0.9;
      const s = Object.entries(gearStats(d, 1)) as [GearStat, number][];
      const sum = s.reduce((n, [k, v]) => n + (k === 'guard' || k === 'flurry' || k === 'rally' ? 0 : k in WORTH_RATE ? v / (worthAt(top) * WORTH_RATE[k]!) : v / scaleAt(k, top)), 0);
      return sum / statShare(d);
    };
    const plain = (d: GearDef) => !d.weaponClass && !d.starter && !d.bane && !d.typeBonus && !d.trinket && !d.golden && gearArea(d) <= AREA_WORTH.length;
    for (const d of guardian.filter(plain)) expect(budget(d), d.id).toBeCloseTo(GUARDIAN_EDGE, 1);
    for (const d of GEAR.filter((x) => plain(x) && !isGuardianGear(x))) expect(budget(d), d.id).toBeLessThan(1.06);
  });

  it('takes a few Guardian wins to reach 5★, not weeks of them, Unbound too', () => {
    for (const d of guardian) {
      const m = spoilOf(d);
      const total = [0, 1, 2, 3, 4].reduce((n, s) => n + gearCost(d, s)[m]!, 0);
      expect(total / BOSS_MATERIAL_DROP, d.id).toBeLessThanOrEqual(5);
      expect(gearCost(d, 0)[m]!, d.id).toBeLessThanOrEqual(3);
      // An Unbound Guardian drops as many as the original did, whatever the Regression Tree's drop bonuses.
      const u = gearDef(unboundId(d.id as never));
      expect(u.rarity).toBe(d.rarity);
      expect([0, 1, 2, 3, 4].reduce((n, s) => n + gearCost(u, s)[unboundId(m as never) as MaterialId]!, 0), u.id).toBe(total);
      expect(weaponHit(u, 1)).toBeGreaterThanOrEqual(weaponHit(d, 1));
    }
  });

  it('takes one of the Guardian’s spoils to Refine or Enchant, and its area’s usual metals and gems', () => {
    for (const d of guardian)
      for (const kind of ['refine', 'enchant'] as const) {
        const cost = modCost(d, kind);
        expect(cost[spoilOf(d)], d.id).toBe(1);
        for (const m of Object.keys((kind === 'refine' ? MOD_METALS : MOD_GEMS)[modRarity(d)] ?? {})) expect(cost[m as MaterialId], `${d.id} ${m}`).toBeGreaterThan(1);
      }
    // Very Rare in the Forbidden Crypt, whose golems drop none of a Very Rare piece's gems yet.
    expect(gearDef('necroTome').rarity).toBe('veryRare');
    expect(modCost(gearDef('necroTome'), 'enchant').quartz).toBeUndefined();
  });

  it('leaves the Energy Potions and Totems as they were: under a win for a potion, two or three for a Totem', () => {
    for (const it of ITEMS.filter((x) => !x.id.startsWith('u_')))
      for (const [m, n] of Object.entries(it.recipe ?? {}) as [MaterialId, number][]) if (isSpoils(m)) expect(n, it.id).toBeLessThanOrEqual(3 * BOSS_MATERIAL_DROP);
  });
});
