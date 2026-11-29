import { describe, expect, it } from 'vitest';
import { ENEMIES, GEAR, PRESTIGE_SPECIALS, UNBOUND_GEAR, areaEnemies, gearDef, type GearId } from '../src/core/balance';
import { Game } from '../src/core/game';
import { PRESTIGE } from '../src/core/prestige';
import { prestigeBonusText, prestigeGoalText } from '../src/core/prestigeText';
import { regress } from '../src/core/regression';
import { deserialize, newGame, serialize } from '../src/core/state';

const noCrit = () => 0.99;
/** A game with Item Prestige owned (or not), your Hunter in the Woods wearing `base` in its first slot. */
function wearing(base: GearId, open = true): Game {
  const s = newGame(0);
  if (open) s.regression.tree.itemPrestige = 1;
  s.inventory.push({ uid: 99, base, stars: 1, invested: { gold: 0, mats: {} } } as never);
  const g = new Game(s, noCrit);
  s.equipment.main = [99, s.equipment.main![1], null];
  return g;
}

describe('Item Prestige', () => {
  it('every piece of gear has a feat and a bonus, in words', () => {
    for (const gd of GEAR) {
      const def = PRESTIGE[gd.id];
      expect(def, gd.id).toBeDefined();
      const goal = prestigeGoalText(def.goal, gd.name);
      const bonus = prestigeBonusText(def.bonus);
      expect(goal, gd.id).not.toMatch(/undefined|NaN/);
      expect(bonus, gd.id).not.toMatch(/undefined|NaN|\{v\}/);
      if (!('regressions' in def.goal)) {
        expect(def.goal.count, gd.id).toBeGreaterThan(0);
        for (const e of def.goal.enemies ?? []) expect(areaEnemies(def.goal.area).some((x) => x.id === e), `${gd.id}: ${e}`).toBe(true);
      }
    }
    expect(Object.keys(PRESTIGE)).toHaveLength(GEAR.length);
    expect(prestigeGoalText(PRESTIGE.slimeSword.goal, 'Sword')).toBe('Defeat 10 million Green Slimes in the Wandering Woods with the Sword equipped');
    expect(prestigeGoalText(PRESTIGE.ropeBelt.goal, 'Belt')).toBe('Defeat 7.5 million Goblins in the Wandering Woods with the Belt equipped');
    expect(prestigeBonusText(PRESTIGE.slimeSword.bonus)).toBe('Swords deal +3.3% damage');
    expect(prestigeBonusText(PRESTIGE.shortSword.bonus)).toBe(PRESTIGE_SPECIALS.meleeExtra.replace('{v}', '1%'));
    expect(ENEMIES.length).toBeGreaterThan(0);
  });

  it('kills count only for the Hunter wearing the piece, in its area, of its monsters, once the node is owned', () => {
    const g = wearing('slimeSword');
    g.registerKill('greenSlime', false, 'main');
    g.registerKill('greenSlime', false, 'main');
    g.registerKill('wolf', false, 'main'); // not its monster
    g.registerKill('greenSlime', false, 'alchemist'); // not the wearer
    expect(g.prestigeProgress('slimeSword')).toEqual({ have: 2, need: 10_000_000 });
    const closed = wearing('slimeSword', false);
    closed.registerKill('greenSlime', false, 'main');
    expect(closed.prestigeProgress('slimeSword').have).toBe(0);
    // Elsewhere: nothing.
    g.state.area = 'glade';
    g.registerKill('greenSlime', false, 'main');
    expect(g.prestigeProgress('slimeSword').have).toBe(2);
  });

  it('done, the piece is Prestiged for good (through Regression), and its bonus counts for every Hunter wielding its class', () => {
    const g = wearing('slimeSword');
    const events: string[] = [];
    g.on((e) => e.type === 'prestige' && events.push(e.gear));
    const before = g.gear('main').damage;
    g.state.regression.prestige.prog.slimeSword = 10_000_000 - 1;
    g.registerKill('greenSlime', false, 'main');
    expect(g.prestigeDone('slimeSword')).toBe(true);
    expect(events).toEqual(['slimeSword']);
    expect(g.gear('main').damage).toBeCloseTo(before + 0.0333);
    // It stays Prestiged after a Regression, and in a save.
    const next = regress(g.state, 1e9).state;
    expect(next.regression.prestige.done).toContain('slimeSword');
    expect(deserialize(serialize(next))!.regression.prestige.done).toContain('slimeSword');
  });

  it("an Unbound copy shares its original's feat and Prestige", () => {
    const g = wearing('u_slimeSword' as GearId);
    g.registerKill('greenSlime', false, 'main');
    expect(g.prestigeProgress('slimeSword').have).toBe(1);
    expect(g.prestigeProgress('u_slimeSword' as GearId).have).toBe(1);
    expect(UNBOUND_GEAR.length).toBeGreaterThan(0);
  });

  it("a type's Prestiged pieces make every piece of that type give more", () => {
    const g = wearing('slimeSword');
    g.state.inventory.push({ uid: 98, base: 'ropeBelt', stars: 1, invested: { gold: 0, mats: {} } } as never);
    g.state.equipment.main![2] = 98;
    const before = g.gear('main').gold;
    g.state.regression.prestige.done.push('ropeBelt'); // a Belt: Belts give more of their stats
    const b = PRESTIGE.ropeBelt.bonus;
    expect(b.kind).toBe('typeStats');
    expect(g.gear('main').gold).toBeCloseTo(before * (1 + b.v));
    expect(gearDef('ropeBelt').trinket).toBe('belt');
  });

  it("the starting kit's feats count Regressions made with the node owned", () => {
    const s = newGame(0);
    s.regression.tree.itemPrestige = 1;
    s.regression.unlocked = true;
    let next = regress(s, 1e9).state;
    expect(next.regression.prestige.prog.shortSword).toBe(1);
    next.regression.prestige.prog.shortSword = 99;
    next = regress(next, 1e9).state;
    expect(next.regression.prestige.done).toContain('shortSword');
    // Without the node, nothing.
    const off = newGame(0);
    expect(regress(off, 1e9).state.regression.prestige.prog.shortSword).toBeUndefined();
  });

  it('stationed Hunters earn their share of their area’s kills toward what they wear', () => {
    const g = wearing('slimeSword');
    const s = g.state;
    s.hunters.alchemist.recruited = true;
    s.inventory.push({ uid: 97, base: 'forestBow', stars: 1, invested: { gold: 0, mats: {} } } as never);
    s.equipment.alchemist = [97, null, null];
    g.station('alchemist', 'forest');
    s.area = 'glade';
    s.areas.glade.unlocked = true;
    for (let i = 0; i < 600; i++) g.tick(1);
    expect(g.prestigeProgress('forestBow').have).toBeGreaterThan(0);
    expect(g.prestigeProgress('slimeSword').have).toBe(0); // your Hunter is in the Fey Grove
  });
});
