import { describe, expect, it } from 'vitest';
import { ENEMIES, EVENTS, EXPERT_BUFFS, EXPERT_BUFF_CAP, EXPERT_CHARGES, EXPERT_CURTAIN, EXPERT_GIANT_MULT, EXPERT_LUCKY_CHARGES, EXPERT_TUNING, EXPERT_BUFF_PER, EXPERT_STAR_PAR, GEAR, PRESTIGE_SPECIALS, UNBOUND_GEAR, areaEnemies, eventDef, minigameStars, MOD_QUALITY_STEPS, WORN_FEATS, type GearId, type PrestigeDef } from '../src/core/balance';
import { Field } from '../src/core/field';
import { Game } from '../src/core/game';
import { PRESTIGE, PRESTIGE_SETS } from '../src/core/prestige';
import { prestigeBonusText, prestigeFeatText } from '../src/core/prestigeText';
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

/** Runs `f` with some pieces' Prestige data swapped for test feats (put back after). */
function withFeats(defs: Record<string, Partial<PrestigeDef>>, f: () => void): void {
  const saved = Object.fromEntries(Object.keys(defs).map((k) => [k, PRESTIGE[k]]));
  for (const [k, d] of Object.entries(defs)) PRESTIGE[k] = { ...PRESTIGE[k], ...d } as PrestigeDef;
  Game.resetPrestigeIndex();
  try {
    f();
  } finally {
    Object.assign(PRESTIGE, saved);
    Game.resetPrestigeIndex();
  }
}

describe('Item Prestige', () => {
  it('every piece of gear has a feat (1 to 3 parts) and a bonus, in words that say whether it must be worn', () => {
    for (const gd of GEAR) {
      const def = PRESTIGE[gd.id];
      expect(def, gd.id).toBeDefined();
      expect(def.feats.length, gd.id).toBeGreaterThan(0);
      expect(def.feats.length, gd.id).toBeLessThanOrEqual(3);
      for (const f of def.feats) {
        const text = prestigeFeatText(f, gd.name);
        expect(text, gd.id).not.toMatch(/undefined|NaN/);
        expect(f.count, gd.id).toBeGreaterThan(0);
        if (WORN_FEATS.has(f.kind) && f.kind !== 'farAfield' && f.kind !== 'ages') expect(text, gd.id).toMatch(/equipped/);
        if (!WORN_FEATS.has(f.kind)) expect(text, gd.id).not.toMatch(/equipped/);
        if (f.kind === 'kills') for (const e of f.enemies ?? []) expect(areaEnemies(f.area).some((x) => x.id === e), `${gd.id}: ${e}`).toBe(true);
        if (f.kind === 'set') expect(PRESTIGE_SETS[f.set]?.pieces, gd.id).toContain(gd.id);
      }
      expect(prestigeBonusText(def.bonus), gd.id).not.toMatch(/undefined|NaN|\{v\}/);
    }
    expect(Object.keys(PRESTIGE)).toHaveLength(GEAR.length);
    expect(prestigeFeatText({ kind: 'kills', area: 'forest', enemies: ['goblin'], count: 7_500_000 }, 'Belt')).toBe('Defeat 7.5 million Goblins in the Wandering Woods with the Belt equipped');
    expect(prestigeFeatText({ kind: 'minigame', game: 'huntingPractice', measure: 'stars', count: 120 }, 'Quiver')).toBe("Earn 120 stars in Galladair's Hunting Practice");
    expect(prestigeBonusText(PRESTIGE.shortSword.bonus)).toBe(PRESTIGE_SPECIALS.meleeExtra.replace('{v}', '1%'));
    expect(ENEMIES.length).toBeGreaterThan(0);
  });

  it('kills count only for the Hunter wearing the piece, in its area, of its monsters, once the node is owned', () => {
    withFeats({ slimeSword: { feats: [{ kind: 'kills', area: 'forest', enemies: ['greenSlime'], count: 100 }] } }, () => {
      const g = wearing('slimeSword');
      g.registerKill('greenSlime', false, 'main');
      g.registerKill('greenSlime', false, 'main');
      g.registerKill('wolf', false, 'main'); // not its monster
      g.registerKill('greenSlime', false, 'alchemist'); // not the wearer
      expect(g.prestigeProgress('slimeSword')).toEqual({ have: 2, need: 100 });
      const closed = wearing('slimeSword', false);
      closed.registerKill('greenSlime', false, 'main');
      expect(closed.prestigeProgress('slimeSword').have).toBe(0);
      g.state.area = 'glade';
      g.registerKill('greenSlime', false, 'main');
      expect(g.prestigeProgress('slimeSword').have).toBe(2);
    });
  });

  it('a feat done, the piece is Prestiged for its cost; then for good (through Regression), its bonus for every Hunter wielding its class', () => {
    withFeats({ slimeSword: { feats: [{ kind: 'kills', area: 'forest', enemies: ['greenSlime'], count: 2 }], cost: { goo: 50 } } }, () => {
      const g = wearing('slimeSword');
      const events: string[] = [];
      g.on((e) => (e.type === 'prestige' || e.type === 'prestigeReady') && events.push(`${e.type}:${e.gear}`));
      const before = g.gear('main').damage;
      g.registerKill('greenSlime', false, 'main');
      g.registerKill('greenSlime', false, 'main');
      expect(g.prestigeReady('slimeSword')).toBe(true);
      expect(g.prestigeDone('slimeSword')).toBe(false);
      g.state.materials.goo = 10;
      expect(g.prestigeItem('slimeSword')).toBe(false); // can't pay
      g.state.materials.goo = 60;
      expect(g.prestigeItem('slimeSword')).toBe(true);
      expect(g.state.materials.goo).toBe(10);
      expect(events).toEqual(['prestigeReady:slimeSword', 'prestige:slimeSword']);
      expect(g.prestigeDone('slimeSword')).toBe(true);
      expect(g.gear('main').damage).toBeCloseTo(before + (PRESTIGE.slimeSword.bonus as { v: number }).v);
      const next = regress(g.state, 1e9).state;
      expect(next.regression.prestige.done).toContain('slimeSword');
      expect(deserialize(serialize(next))!.regression.prestige.done).toContain('slimeSword');
    });
  });

  it('a Prestige cost can be paid in a material, its Unbound copy, or both (the material itself first)', () => {
    withFeats({ slimeSword: { feats: [{ kind: 'kills', area: 'forest', enemies: ['greenSlime'], count: 1 }], cost: { goo: 50 } } }, () => {
      const g = wearing('slimeSword');
      g.registerKill('greenSlime', false, 'main');
      g.state.materials.goo = 20;
      g.state.materials.u_goo = 20;
      expect(g.prestigeHave('goo')).toBe(40);
      expect(g.canPrestige('slimeSword')).toBe(false);
      g.state.materials.u_goo = 100;
      expect(g.canPrestige('slimeSword')).toBe(true);
      expect(g.prestigeItem('slimeSword')).toBe(true);
      expect(g.state.materials.goo).toBe(0);
      expect(g.state.materials.u_goo).toBe(70);
    });
  });

  it('every part of a multi-part feat must be done, each with its own progress (kept in a save; an old save’s number is part one)', () => {
    withFeats({ slimeSword: { feats: [{ kind: 'kills', area: 'forest', enemies: ['greenSlime'], count: 1 }, { kind: 'golden', area: 'forest', count: 1 }] } }, () => {
      const g = wearing('slimeSword');
      g.registerKill('greenSlime', false, 'main');
      expect(g.prestigeParts('slimeSword').map((p) => p.have)).toEqual([1, 0]);
      expect(g.prestigeReady('slimeSword')).toBe(false);
      g.registerKill('wolf', false, 'main', true); // a gold monster
      expect(g.prestigeReady('slimeSword')).toBe(true);
      const back = deserialize(serialize(g.state))!;
      expect(back.regression.prestige.prog.slimeSword).toEqual([1, 1]);
      const old = JSON.parse(serialize(g.state));
      old.regression.prestige.prog.slimeSword = 1;
      expect(deserialize(JSON.stringify(old))!.regression.prestige.prog.slimeSword).toEqual([1, 0]);
    });
  });

  it("an Unbound copy shares its original's feat and Prestige", () => {
    withFeats({ slimeSword: { feats: [{ kind: 'kills', area: 'forest', enemies: ['greenSlime'], count: 100 }] } }, () => {
      const g = wearing('u_slimeSword' as GearId);
      g.registerKill('greenSlime', false, 'main');
      expect(g.prestigeProgress('slimeSword').have).toBe(1);
      expect(g.prestigeProgress('u_slimeSword' as GearId).have).toBe(1);
      expect(UNBOUND_GEAR.length).toBeGreaterThan(0);
    });
  });

  it("a type's Prestiged pieces make every piece of that type give more", () => {
    const g = wearing('slimeSword');
    g.state.inventory.push({ uid: 98, base: 'ropeBelt', stars: 1, invested: { gold: 0, mats: {} } } as never);
    g.state.equipment.main![2] = 98;
    const before = g.gear('main').gold;
    g.state.regression.prestige.done.push('ropeBelt');
    const b = PRESTIGE.ropeBelt.bonus;
    expect(b.kind).toBe('typeStats');
    expect(g.gear('main').gold).toBeCloseTo(before * (1 + b.v));
  });

  it("Regressions count for the starting kit; Through the Ages for the Unbound pieces worn", () => {
    withFeats({ slimeSword: { feats: [{ kind: 'ages', count: 3 }] } }, () => {
      const s = newGame(0);
      s.regression.tree.itemPrestige = 1;
      s.regression.unlocked = true;
      s.inventory.push({ uid: 99, base: 'u_slimeSword', stars: 1, invested: { gold: 0, mats: {} } } as never);
      s.equipment.main = [99, s.equipment.main![1], null];
      const next = regress(s, 1e9).state;
      expect(next.regression.prestige.prog.shortSword).toEqual([1]);
      expect(next.regression.prestige.prog.slimeSword).toEqual([1]);
      expect(regress(newGame(0), 1e9).state.regression.prestige.prog.shortSword).toBeUndefined();
    });
  });

  it('stationed Hunters earn their share of kills, and their hours away count for Far Afield', () => {
    withFeats({ forestBow: { feats: [{ kind: 'kills', area: 'forest', count: 1e9 }, { kind: 'farAfield', count: 1000 }] }, slimeSword: { feats: [{ kind: 'kills', area: 'forest', count: 1e9 }] } }, () => {
      const g = wearing('slimeSword');
      const s = g.state;
      s.hunters.alchemist.recruited = true;
      s.inventory.push({ uid: 97, base: 'forestBow', stars: 1, invested: { gold: 0, mats: {} } } as never);
      s.equipment.alchemist = [97, null, null];
      g.station('alchemist', 'forest');
      s.area = 'glade';
      s.areas.glade.unlocked = true;
      for (let i = 0; i < 600; i++) g.tick(1);
      const [kills, hours] = g.prestigeParts('forestBow');
      expect(kills.have).toBeGreaterThan(0);
      expect(hours.have).toBeGreaterThan(0.05);
      expect(g.prestigeProgress('slimeSword').have).toBe(0);
    });
  });

  it('Guardians count for every wearer in the fight; minigames, salvage and hoards count whatever is worn; Perfected needs 5★ and every slot perfect', () => {
    withFeats(
      {
        slimeSword: { feats: [{ kind: 'guardian', area: 'forest', count: 10 }] },
        forestBow: { feats: [{ kind: 'minigame', game: 'huntingPractice', measure: 'stars', count: 100 }, { kind: 'minigame', game: 'huntingPractice', measure: 'plays', count: 100 }] },
        ropeBelt: { feats: [{ kind: 'salvage', type: 'sword', count: 10 }, { kind: 'hoard', material: 'goo', count: 1000 }] },
        cinderBow: { feats: [{ kind: 'perfected', count: 1 }] },
      },
      () => {
        const g = wearing('slimeSword');
        g.registerKill('kingSlime', true, 'main');
        expect(g.prestigeProgress('slimeSword').have).toBe(1);
        const par = eventDef('huntingPractice').rewards!.par;
        g.finishMinigame('huntingPractice', par * 3, true);
        expect(g.prestigeParts('forestBow').map((p) => p.have)).toEqual([5, 1]);
        g.state.inventory.push({ uid: 50, base: 'forestBlade', stars: 1, invested: { gold: 0, mats: {} } } as never);
        expect(g.salvageGear(50)).toBe(true);
        const hoard = g.prestigeParts('ropeBelt')[1].have;
        g.gainMaterial('goo', 400);
        expect(g.prestigeParts('ropeBelt').map((p) => p.have)).toEqual([1, hoard + 400]);
        // Perfected: 5★ and a perfect modifier in its one slot.
        g.state.inventory.push({ uid: 51, base: 'cinderBow', stars: 5, invested: { gold: 0, mats: {} }, pending: { slot: 0, kind: 'refine', options: [{ kind: 'refine', stat: 'damage', q: MOD_QUALITY_STEPS }] } } as never);
        g.chooseMod(51, 0);
        expect(g.prestigeReady('cinderBow')).toBe(true);
      },
    );
  });
});

describe('Perpetual Growth', () => {
  it('leaves Unbound monsters to you', () => {
    const s = newGame(0);
    s.regression.tree.autoEmpower = 1;
    s.regression.tree['unbound-forest'] = 1;
    s.regression.tree.stabilize = 1;
    s.areas.glade.unlocked = true;
    s.bestiary.toadstool.unlocked = true;
    s.flags.empowerIntro = true;
    s.gold = 1e60;
    const g = new Game(s, noCrit);
    for (let i = 0; i < 5; i++) g.tick(1);
    expect(s.bestiary.greenSlime.empower).toBe(0); // the Woods are Unbound
    expect(s.bestiary.toadstool.empower).toBeGreaterThan(0); // the Grove isn't
  });
});

describe('saves', () => {
  it("the starting kit's Unbound copies survive a save and load", () => {
    const s = newGame(0);
    s.inventory = [{ uid: 1, base: 'u_shortSword', stars: 1 } as never, { uid: 2, base: 'u_commonClothes', stars: 1 } as never];
    s.equipment.main = [1, 2, null];
    const back = deserialize(serialize(s))!;
    expect(back.inventory.map((i) => i.base)).toEqual(['u_shortSword', 'u_commonClothes']);
    expect(back.equipment.main).toEqual([1, 2, null]);
  });
});

describe('Item Prestige on the battlefield', () => {
  it('overkills, crowds and status effects count for the wearer as they happen', () => {
    withFeats({ slimeSword: { feats: [{ kind: 'overkill', mult: 0.001, count: 1e9 }, { kind: 'crowd', targets: 1, count: 1e9 }, { kind: 'status', dtype: 'physical', count: 1e9 }] } }, () => {
      const g = new Game((() => {
        const s = newGame(0);
        s.regression.tree.itemPrestige = 1;
        s.inventory.push({ uid: 99, base: 'slimeSword', stars: 1, invested: { gold: 0, mats: {} } } as never);
        s.equipment.main = [99, s.equipment.main![1], null];
        return s;
      })());
      const f = new Field(g);
      for (let t = 0; t < 30; t += 0.05) f.update(0.05);
      const [over, crowd] = g.prestigeParts('slimeSword');
      expect(over.have).toBeGreaterThan(0);
      expect(crowd.have).toBeGreaterThan(0);
      expect(crowd.have).toBeLessThanOrEqual(over.have);
    });
  });
});

describe('Expert minigames', () => {
  it('rate out of five stars, from a higher first bar; Expert plays fill the buff more and their own Expert buff', () => {
    const g = new Game(newGame(0), () => 0.99);
    const ev = eventDef('huntingPractice');
    const par = ev.rewards!.par;
    expect(minigameStars(ev, true)).toEqual(EXPERT_STAR_PAR.map((k) => Math.round((par * k) / 5) * 5));
    // Every star's score, normal or Expert, every minigame, ends in 5 or 0, and each is past the last.
    for (const e of EVENTS.filter((x) => x.kind === 'minigame' && !x.echo))
      for (const xs of [minigameStars(e), minigameStars(e, true)]) {
        for (const v of xs) expect(v % 5).toBe(0);
        for (let i = 1; i < xs.length; i++) expect(xs[i]).toBeGreaterThan(xs[i - 1]);
      }
    expect(minigameStars(ev, true)[0]).toBeGreaterThan(minigameStars(ev)[0]);
    expect(g.starsFor('huntingPractice', par * 3, true)).toBe(5);
    expect(g.buffGain('huntingPractice', 'huntingPractice', par * 3, true)).toBeGreaterThan(g.buffGain('huntingPractice', 'huntingPractice', par * 3));
    g.finishMinigame('huntingPractice', par * 3, true);
    expect(g.expertStars('huntingPractice')).toBe(5);
    expect(g.expertLeft('huntingPractice')).toBe(Math.min(EXPERT_BUFF_CAP, EXPERT_BUFF_PER * 5));
    g.tick(60);
    expect(g.expertLeft('huntingPractice')).toBeCloseTo(Math.min(EXPERT_BUFF_CAP, EXPERT_BUFF_PER * 5) - 60);
  });

  it('Marked Quarry: kills of the marked monster count twice toward feats; Echoing Hymn: an area’s kills count a bit more; Curtain Call: double pay from one monster; Gilded Graves: ×2 gold monsters at 5 stars', () => {
    const g = wearing('slimeSword');
    g.state.expertBuffs.huntingPractice = { left: 600, stars: 3 };
    g.setExpertTarget('huntingPractice', 'greenSlime');
    g.registerKill('greenSlime', false, 'main');
    expect(g.prestigeProgress('slimeSword').have).toBe(2);
    expect(g.expertPayChance('greenSlime')).toBe(0);
    g.state.expertBuffs.puppetShow = { left: 600, stars: 3 };
    g.setExpertTarget('puppetShow', 'greenSlime');
    expect(g.expertPayChance('greenSlime')).toBeCloseTo(3 * EXPERT_CURTAIN);
    expect(g.expertPayChance('wolf')).toBe(0);
    g.state.expertBuffs.pixieSerenade = { left: 600, stars: 4 };
    g.setExpertTarget('pixieSerenade', 'forest');
    expect(g.expertKillMult('greenSlime', 'forest')).toBeCloseTo(2 * 1.2);
    expect(g.expertKillMult('wolf', 'glade')).toBe(1);
    const base = g.goldenChance('forest', 'wolf');
    g.state.expertBuffs.graveRobbing = { left: 600, stars: 5 };
    expect(g.goldenChance('forest', 'wolf')).toBeCloseTo(base * 2);
  });

  it('charge Expert buffs: earned by stars, never run down with time, and capped', () => {
    const g = new Game(newGame(0), () => 0.99);
    const par = eventDef('icebreaker').rewards!.par;
    g.finishMinigame('icebreaker', par * 3, true);
    expect(g.expertCharges('icebreaker')).toBe(EXPERT_CHARGES[5]);
    g.tick(3600);
    expect(g.expertCharges('icebreaker')).toBe(EXPERT_CHARGES[5]);
    g.finishMinigame('icebreaker', par * 3, true);
    expect(g.expertCharges('icebreaker')).toBe(EXPERT_BUFFS.icebreaker!.cap);
    g.finishMinigame('highOrLow', eventDef('highOrLow').rewards!.par * 3, true);
    expect(g.expertCharges('highOrLow')).toBe(Math.min(EXPERT_BUFFS.highOrLow!.cap!, EXPERT_LUCKY_CHARGES * 5));
    const back = new Game(deserialize(serialize(g.state))!, () => 0.99);
    expect(back.expertCharges('icebreaker')).toBe(EXPERT_BUFFS.icebreaker!.cap);
  });

  it("Giant's Bane: the next Guardian kill counts three times over", () => {
    const g = new Game(newGame(0), noCrit);
    g.registerKill('kingSlime', true, 'main');
    const gold1 = g.state.stats.totalGold;
    const mat = g.enemyStats('kingSlime').material;
    const mats1 = g.state.materials[mat];
    expect(g.state.stats.guardians).toBe(1);
    g.state.expertBuffs.icebreaker = { left: 1, stars: 1 };
    g.registerKill('kingSlime', true, 'main');
    expect(g.state.stats.guardians).toBe(1 + EXPERT_GIANT_MULT);
    expect(g.state.stats.totalGold).toBeCloseTo(gold1 * (1 + EXPERT_GIANT_MULT));
    expect(g.state.materials[mat]).toBeCloseTo(mats1 * (1 + EXPERT_GIANT_MULT));
    expect(g.expertCharges('icebreaker')).toBe(0);
  });

  it("Wilhelm's Hunt: slays a beaten Guardian for its bounty and its feats, worn or not", () => {
    const g = wearing('slimeSword');
    g.state.equipment.main = [g.state.equipment.main![1] === 99 ? null : g.state.equipment.main![1], null, null];
    const saved = PRESTIGE.slimeSword;
    PRESTIGE.slimeSword = { ...saved, feats: [{ kind: 'guardian', area: 'forest', count: 5 }] };
    Game.resetPrestigeIndex();
    try {
      expect(g.huntableGuardians).toEqual([]);
      expect(g.wilhelmHunt('forest')).toBe(false);
      g.state.stats.guardiansWon = ['forest'];
      const gear = g.state.inventory.length;
      const par = eventDef('shootingGallery').rewards!.par;
      g.setExpertTarget('shootingGallery', 'forest');
      g.finishMinigame('shootingGallery', par * 3, true);
      expect(g.state.stats.guardians).toBe(1);
      expect(g.state.inventory.length).toBeGreaterThanOrEqual(gear);
      expect(g.prestigeProgress('slimeSword').have).toBe(1);
      // On the game screen its Guardian is picked once the play is over: the hunt waits for it.
      const r = g.finishMinigame('shootingGallery', par * 3, true, true);
      expect(r.hunt).toBe(true);
      expect(g.state.stats.guardians).toBe(1);
      expect(g.wilhelmHunt('forest')).toBe(true);
      expect(g.state.stats.guardians).toBe(2);
    } finally {
      PRESTIGE.slimeSword = saved;
    }
  });

  it('Immaculate Blessings roll once more; Fine Tuning halves a star; Lucky Streak sometimes pays', () => {
    const g = wearing('cinderBow');
    const s = g.state;
    s.hunters.blacksmith.recruited = true;
    s.gold = 1e17;
    for (const m of Object.keys(s.materials)) (s.materials as Record<string, number>)[m] = 1e9;
    const par = eventDef('forgeStrike').rewards!.par;
    g.finishMinigame('forgeStrike', par * 3, true);
    expect(g.blessingCharges('refine')).toBeGreaterThan(0);
    expect(g.expertCharges('forgeStrike')).toBe(g.blessingCharges('refine'));
    const imm = g.expertCharges('forgeStrike');
    g.rollMod(99, 0, 'refine');
    expect(g.expertCharges('forgeStrike')).toBe(imm - 1);
    const full = g.gearUpgradeGold(99)!;
    s.expertBuffs.clockworkTower = { left: 1, stars: 1 };
    expect(g.gearUpgradeGold(99)).toBeCloseTo(full * EXPERT_TUNING);
    const before = s.gold;
    expect(g.upgradeGear(99)).toBe(true);
    expect(before - s.gold).toBeCloseTo(full * EXPERT_TUNING);
    expect(g.expertCharges('clockworkTower')).toBe(0);
    const lucky = new Game(g.state, () => 0); // every roll lucky
    lucky.state.expertBuffs.highOrLow = { left: 2, stars: 1 };
    const g0 = lucky.state.gold;
    expect(lucky.upgradeGear(99)).toBe(true);
    expect(lucky.state.gold).toBe(g0);
    expect(lucky.expertCharges('highOrLow')).toBe(1);
  });

  it('Stardust doubles an hour away a charge, Starfall triples one first', () => {
    const run = (stardust: number, starfall: number, hours: number): number => {
      const s = newGame(0);
      if (stardust) s.buffs.meteorBounce = stardust;
      if (starfall) s.expertBuffs.meteorBounce = { left: starfall, stars: 1 };
      const g = new Game(s, noCrit);
      s.lastSeen = 0;
      return g.applyOffline(hours * 3600 * 1000).gold;
    };
    const plain = run(0, 0, 4);
    expect(run(1, 0, 4)).toBeCloseTo(plain * 1.25);
    expect(run(3, 0, 4)).toBeCloseTo(plain * 1.75);
    expect(run(1, 1, 4)).toBeCloseTo(plain * 1.75);
    expect(run(9, 0, 2)).toBeCloseTo(plain / 2 * 2);
  });
});
