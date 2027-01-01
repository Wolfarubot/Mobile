import { describe, expect, it } from 'vitest';
import {
  AREAS,
  ATTUNEMENTS,
  ATTUNE_PROC,
  DAMAGE_TYPES,
  EVENTS,
  GEAR,
  GUARDIAN_ENEMY,
  MAX_ATTUNEMENTS,
  areaEnemies,
  attunable,
  enemyDef,
  enemyDrops,
  gearArea,
  gearDef,
  gearTypes,
  pieceDef,
  typeMult,
  type DamageType,
  type MaterialId,
} from '../src/core/balance';
import { Game } from '../src/core/game';
import { deserialize, newGame, serialize } from '../src/core/state';

const game = () => {
  const g = new Game(newGame(0), () => 0.5);
  g.state.areas.glade.unlocked = true;
  for (const a of ATTUNEMENTS) g.state.attunements[a.attunes] = 2;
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
  it('are one for each damage type, held by the swarms', () => {
    const all = ATTUNEMENTS.map((a) => a.attunes);
    expect([...all].sort()).toEqual(Object.keys(DAMAGE_TYPES).sort());
    const holds = Object.fromEntries(AREAS.map((a) => [a.id, EVENTS.find((e) => e.area === a.id && e.kind === 'swarm')!.holds!]));
    expect(holds).toEqual({
      forest: ['fire', 'acid', 'physical'],
      glade: ['decay', 'radiant'],
      graveyard: ['decay', 'physical'],
      crypt: ['physical', 'void'],
      depths: ['void', 'lightning'],
      caves: ['fire', 'frost'],
      mines: ['acid', 'poison'],
      peaks: ['arcane', 'frost'],
      cliffs: ['radiant', 'lightning'],
      fortress: ['radiant', 'acid'],
      meteors: ['frost', 'radiant'],
      rift: ['radiant', 'arcane'],
    });
    // The Attune screen lists them in the order they're first met.
    expect(all).toEqual([...new Set(Object.values(holds).flat())]);
  });

  it('give nearly every monster a weakness you can hit by its area, and every Guardian one harnessed by then', () => {
    const made = (i: number) => new Set<DamageType>(GEAR.filter((d) => !d.starter && d.weaponClass && gearArea(d) === i + 1).flatMap(gearTypes));
    const holds = AREAS.map((a) => EVENTS.find((e) => e.area === a.id && e.kind === 'swarm')!.holds!);
    let missing = 0;
    AREAS.forEach((a, i) => {
      const harnessed = new Set(holds.slice(0, i + 1).flat());
      const can = new Set([...made(i), ...harnessed]);
      for (const e of areaEnemies(a.id)) if (!e.weak.some((t) => can.has(t))) missing++;
      expect(enemyDef(GUARDIAN_ENEMY[a.id]).weak.some((t) => harnessed.has(t)), `${a.id}'s Guardian`).toBe(true);
    });
    // (29 of 77 had none without them.)
    expect(missing).toBeLessThanOrEqual(1);
  });

  it('are crafted once a swarm with their element is open, from the first area that has one', () => {
    for (const a of ATTUNEMENTS) {
      const first = AREAS.find((ar) => EVENTS.some((e) => e.area === ar.id && e.holds?.includes(a.attunes)))!;
      const drops = areaEnemies(first.id).flatMap((e) => enemyDrops(e));
      for (const m of Object.keys(a.recipe) as MaterialId[]) expect(drops, `${m} for ${a.id}`).toContain(m);
    }
    const g = new Game(newGame(0), () => 0.5);
    const uid = armed(g, 'slimeSword');
    Object.assign(g.state.materials, { goo: 65, twig: 20, scrap: 6 });
    expect([g.attuneOpen, g.modifyOpen, g.modifiable(uid), g.canCraftAttunement('fire')]).toEqual([false, false, false, false]);
    g.state.bestiary.greenSlime.kills = 1000;
    expect([g.attuneOpen, g.modifyOpen, g.modifiable(uid), g.canCraftAttunement('fire')]).toEqual([true, true, true, true]);
    expect(g.attunementKnown('void')).toBe(false);
    expect(g.craftAttunement('void')).toBe(false);
    expect(g.craftAttunement('fire')).toBe(true);
    expect([g.state.materials.goo, g.state.materials.twig]).toEqual([45, 10]);
    // Crafted, but not ready until its element is harnessed.
    expect([g.unharnessed('fire'), g.attunementsHeld('fire')]).toEqual([1, 0]);
    expect(g.attune(uid, 'fire')).toBe(false);
    expect(g.swarmsFor('fire').map((e) => e.id)).toEqual(['slimeSwarm']);
    expect(g.canCraftAttunement('physical')).toBe(false);
  });

  it('are finished one a swarm, with an element picked from those crafted', () => {
    const g = new Game(newGame(0), () => 0.5);
    g.state.bestiary.greenSlime.kills = 1000;
    const swarm = () => {
      g.state.energy = 5;
      expect(g.startEvent('slimeSwarm')).toBe(true);
      for (let i = 0; i < 61; i++) g.tick(1);
    };
    // Nothing crafted: nothing to harness.
    swarm();
    expect(g.state.harnessing).toEqual([]);
    g.state.unharnessed = { fire: 1, acid: 2, void: 1 };
    expect(g.harnessable('slimeSwarm')).toEqual(['fire', 'acid']);
    expect(g.harness('slimeSwarm', 'fire')).toBe(false); // not survived yet
    swarm();
    expect(g.state.harnessing).toEqual(['slimeSwarm']);
    // The pop-up waits, through a save.
    const back = deserialize(serialize(g.state))!;
    expect([back.harnessing, back.unharnessed]).toEqual([['slimeSwarm'], { fire: 1, acid: 2, void: 1 }]);
    expect(g.harness('slimeSwarm', 'void')).toBe(false);
    expect(g.harness('slimeSwarm', 'acid')).toBe(true);
    expect([g.attunementsHeld('acid'), g.unharnessed('acid'), g.unharnessed('fire')]).toEqual([1, 1, 1]);
    expect(g.harness('slimeSwarm', 'fire')).toBe(false); // one a swarm
    // You can't hold more than MAX_ATTUNEMENTS of one, ready or not.
    Object.assign(g.state.materials, { goo: 1000, twig: 1000 });
    g.state.attunements.fire = MAX_ATTUNEMENTS - 1;
    expect(g.craftAttunement('fire')).toBe(false);
  });

  it('turn a weapon Physical too, and a Physical one back to itself', () => {
    const g = game();
    const uid = armed(g, 'sparkWand');
    expect(g.attune(uid, 'physical')).toBe(true);
    expect(g.damageTypesOf('main')).toEqual(['physical']);
    expect(pieceDef(g.gearItem(uid)!).name).toBe(`Serrated ${gearDef('sparkWand').name}`);
    expect(g.procFor('main', 'physical')).toBeGreaterThanOrEqual(ATTUNE_PROC);
    const sword = armed(g, 'slimeSword');
    expect(g.attune(sword, 'physical')).toBe(false);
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

  it('need the Attunement held, a weapon, and a type it isn’t already', () => {
    const g = new Game(newGame(0), () => 0.5);
    const uid = armed(g, 'slimeSword');
    g.state.bestiary.greenSlime.kills = 1000;
    expect(g.attune(uid, 'fire')).toBe(false);
    g.state.attunements.fire = 3;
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
    g.state.attunements.void = 40;
    const uid = armed(g, 'slimeSword');
    g.attune(uid, 'acid');
    const back = deserialize(serialize(g.state))!;
    expect(back.inventory.find((it) => it.uid === uid)!.attuned).toBe('acid');
    expect(back.attunements.void).toBe(40);
    const raw = JSON.parse(serialize(g.state));
    (raw.state ?? raw).inventory.find((it: { uid: number }) => it.uid === uid).attuned = 'cheese';
    expect(deserialize(JSON.stringify(raw))!.inventory.find((it) => it.uid === uid)!.attuned).toBeUndefined();
  });
});
