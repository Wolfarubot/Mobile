import { describe, expect, it } from 'vitest';
import { AREAS, ATTUNEMENTS, ATTUNE_PROC, GEAR, GUARDIAN_ENEMY, MAX_ATTUNEMENTS, itemCost, itemMaxStars, areaEnemies, attunable, enemyDef, enemyDrops, gearArea, gearDef, gearTypes, itemDef, pieceDef, typeMult, type DamageType, type MaterialId } from '../src/core/balance';
import { Game } from '../src/core/game';
import { deserialize, newGame, serialize } from '../src/core/state';

const game = () => {
  const g = new Game(newGame(0), () => 0.5);
  g.state.areas.glade.unlocked = true;
  for (const a of ATTUNEMENTS) g.state.items[a.id] = 2;
  return g;
};
/** A weapon of your own, in your hands. */
const armed = (g: Game, id: string) => {
  const uid = g.state.nextGearUid++;
  g.state.inventory.push({ uid, base: id as never, stars: 1 });
  g.equip('main', 0, uid);
  return uid;
};

describe('Attunements', () => {
  it('are one Upgrade a damage type but Physical, from monsters of one area, and you can hold several', () => {
    expect(ATTUNEMENTS.map((a) => a.attunes).sort()).toEqual(['acid', 'arcane', 'decay', 'fire', 'frost', 'lightning', 'poison', 'radiant', 'void']);
    for (const a of ATTUNEMENTS) {
      expect(a.once, a.id).toBeUndefined();
      expect(itemMaxStars(a), a.id).toBe(MAX_ATTUNEMENTS);
      expect(itemCost(a, 5), a.id).toEqual(a.recipe);
      const areas = (Object.keys(a.recipe) as MaterialId[]).map((m) => AREAS.filter((ar) => areaEnemies(ar.id).some((e) => enemyDrops(e).includes(m))).map((ar) => ar.id));
      expect(AREAS.some((ar) => areas.every((l) => l.includes(ar.id))), a.id).toBe(true);
    }
  });

  it('give nearly every monster a weakness you can hit in its own area, and every Guardian', () => {
    const made = (i: number) => new Set<DamageType>(GEAR.filter((d) => !d.starter && d.weaponClass && gearArea(d) === i + 1).flatMap(gearTypes));
    const at = (id: string) => AREAS.findIndex((ar) => areaEnemies(ar.id).some((e) => (Object.keys(itemDef(id as never).recipe) as MaterialId[]).every((m) => areaEnemies(ar.id).some((x) => enemyDrops(x).includes(m))) && e));
    let missing = 0;
    AREAS.forEach((a, i) => {
      const can = new Set([...made(i), ...ATTUNEMENTS.filter((x) => at(x.id) <= i).map((x) => x.attunes)]);
      for (const e of areaEnemies(a.id)) if (!e.weak.some((t) => can.has(t))) missing++;
      expect(enemyDef(GUARDIAN_ENEMY[a.id]).weak.some((t) => can.has(t)), `${a.id}'s Guardian`).toBe(true);
    });
    // (29 of 77 had none without them.)
    expect(missing).toBeLessThanOrEqual(3);
  });

  it('are used up turning all of one weapon’s damage to their type; going back is free', () => {
    const g = game();
    const uid = armed(g, 'slimeSword');
    const other = g.state.nextGearUid++;
    g.state.inventory.push({ uid: other, base: 'slimeSword', stars: 1 });
    expect(g.damageTypesOf('main')).toEqual(['physical']);
    expect(g.attune(uid, 'fire')).toBe(true);
    expect(g.attunementsHeld('fire')).toBe(1);
    expect(g.damageTypesOf('main')).toEqual(['fire']);
    // Only that one.
    expect(pieceDef(g.gearItem(other)!)).toBe(gearDef('slimeSword'));
    // Its status effect at least ATTUNE_PROC of the time, and its damage is what it was.
    expect(g.procFor('main', 'fire')).toBeGreaterThanOrEqual(ATTUNE_PROC);
    expect(g.typeMultVs('main', 'greenSlime')).toBeGreaterThan(typeMult('physical', 'greenSlime'));
    // Not twice over: it isn't wasted on a weapon of that type already.
    expect(g.attune(uid, 'fire')).toBe(false);
    expect(g.attunementsHeld('fire')).toBe(1);
    // Another type uses one of its own up, and the first isn't given back.
    expect(g.attune(uid, 'frost')).toBe(true);
    expect([g.attunementsHeld('fire'), g.attunementsHeld('frost')]).toEqual([1, 1]);
    expect(g.clearAttunement(uid)).toBe(true);
    expect(g.damageTypesOf('main')).toEqual(['physical']);
    expect([g.attunementsHeld('fire'), g.attunementsHeld('frost')]).toEqual([1, 1]);
    expect(g.clearAttunement(uid)).toBe(false);
  });

  it('name the weapon after its new type', () => {
    expect(pieceDef({ base: 'slimeSword', attuned: 'fire' }).name).toBe(`Burning ${gearDef('slimeSword').name}`);
    expect(pieceDef({ base: 'slimeSword', attuned: 'radiant' }).name).toBe(`Holy ${gearDef('slimeSword').name}`);
    const names = ATTUNEMENTS.map((a) => pieceDef({ base: 'slimeSword', attuned: a.attunes }).name);
    expect(new Set(names).size).toBe(ATTUNEMENTS.length);
  });

  it('leave an infusion its share of each hit', () => {
    const g = game();
    const id = GEAR.find((d) => d.rarity === 'legendary' && d.weaponClass && attunable(d) && !gearTypes(d).includes('frost') && !gearTypes(d).includes('void'))!.id;
    const uid = armed(g, id);
    g.gearItem(uid)!.mods = [{ kind: 'enchant', id: 'infuseVoid', q: 5, p: 5 }];
    expect(g.damageTypesOf('main')).toEqual([gearTypes(gearDef(id))[0], 'void']);
    g.attune(uid, 'frost');
    expect(g.damageTypesOf('main')).toEqual(['frost', 'void']);
  });

  it('need the Attunement crafted, a weapon, and a type it isn’t already', () => {
    const g = new Game(newGame(0), () => 0.5);
    const uid = armed(g, 'slimeSword');
    // Modify opens with the Fey Grove.
    expect([g.attuneOpen, g.modifyOpen, g.modifiable(uid)]).toEqual([false, false, false]);
    g.state.areas.glade.unlocked = true;
    expect([g.attuneOpen, g.modifyOpen, g.modifiable(uid)]).toEqual([true, true, true]);
    expect(g.attune(uid, 'fire')).toBe(false);
    g.state.items.fireAttunement = 3;
    expect(g.attune(uid, 'fire')).toBe(true);
    expect(g.attunementsHeld('fire')).toBe(2);
    const armor = g.state.nextGearUid++;
    g.state.inventory.push({ uid: armor, base: 'furCoat', stars: 1 });
    expect(g.attune(armor, 'fire')).toBe(false);
    expect(g.modifiable(armor)).toBe(false);
    const fiery = g.state.nextGearUid++;
    g.state.inventory.push({ uid: fiery, base: 'sparkWand', stars: 1 });
    expect(g.attune(fiery, 'fire')).toBe(false);
    expect(attunable(gearDef('elementalCataclysm'))).toBe(false);
  });

  it('say which helps most here, and how a weapon fares', () => {
    const g = game();
    for (const e of areaEnemies('caves')) g.state.bestiary[e.id].unlocked = true;
    const fire = GEAR.find((d) => gearArea(d) === 6 && d.weaponClass && d.damageType === 'fire')!;
    const before = g.matchup(['fire'], 'caves');
    const frost = g.matchup(['frost'], 'caves');
    expect(before.resisted).toBeGreaterThanOrEqual(5);
    expect(frost.strong).toBeGreaterThanOrEqual(5);
    expect(g.bestAttunement({ uid: 1, base: fire.id, stars: 1 }, ATTUNEMENTS.map((a) => a.attunes), 'caves')).toBe('frost');
  });

  it('are kept with the save, and a made-up type is dropped', () => {
    const g = game();
    g.state.items.voidAttunement = 40;
    const uid = armed(g, 'slimeSword');
    g.attune(uid, 'acid');
    const back = deserialize(serialize(g.state))!;
    expect(back.inventory.find((it) => it.uid === uid)!.attuned).toBe('acid');
    expect(back.items.voidAttunement).toBe(40);
    const raw = JSON.parse(serialize(g.state));
    (raw.state ?? raw).inventory.find((it: { uid: number }) => it.uid === uid).attuned = 'cheese';
    expect(deserialize(JSON.stringify(raw))!.inventory.find((it) => it.uid === uid)!.attuned).toBeUndefined();
  });
});
