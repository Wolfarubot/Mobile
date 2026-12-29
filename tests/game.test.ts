import { existsSync, readFileSync } from 'node:fs';
import { DEV_FLAGS } from '../src/core/devFlags';
import { GEAR_CATALOG } from '../src/core/gearCatalog';
import { GEAR_SPRITES } from '../src/core/gearSprites';
import { describe, expect, it } from 'vitest';
import { MINIGAME_AWAY, SWARM_AWAY, totemId, TOTEM_MAX_SEC, TOTEM_WIN_SEC, unboundId, ARMOR_MIXES, RALLY_BONUS, RALLY_RATE, AREA_STAR_MULT, AREA_WORTH, statShare, worthAt, WORTH_RATE, ARROW_RAIN, EFFECT_CAP, FOCUS_VIEW_SHARE, GUARDIAN_TAP_TAKEN, archetypeValue, WEAPON_ARCHETYPES, weaponArchetype, withArchetype, type WeaponClass, type EnemyId, BOOST_TIERS, areaWalkMult, screenZoom, TRINKET_TYPES, UNBOUND_GEAR, GOLDEN_ODDS, GOLDEN_PER_EMPOWER_LEVEL, EMPOWER_SESSIONS_PER_LEVEL, DIVINE_COOLDOWNS, divineCooldownOf, DIVINE_FREEZE_SEC, DIVINE_PAY, divineOf, RUSH_ASSAULT_TIME, regNode, REGRESSION_LINKS } from '../src/core/balance';
import {
  areaDef,
  AREAS,
  enemyDef,
  enemyDrops,
  modRoll,
  MOD_METALS,
  CRIT_MULT,
  modCost,
  modGold,
  MOD_GEMS,
  modValue,
  modPower,
  modPerfect,
  MOD_QUALITY_STEPS,
  REFINES,
  WEAPON_ONLY_REFINES,
  type RefineStat,
  ENCHANTS,
  accessoryBuiltIn,
  potionValue,
  type GearEffect,
  PHANTOM_ARTS,
  isUniqueEnchant,
  SPELLS,
  GEAR_VARIANTS,
  UNIQUE_EFFECTS,
  BUILT_IN_FROM_TIER,
  modSlotCount,
  MELEE_ARTS,
  TYPE_SPELLS,
  staffSpell,
  spellEnchantId,
  type SpellId,
  type EnchantId,
  enemyExtraDrops,
  dropRarity,
  areaEnemies,
  SWARM_SPAWN,
  enemyUnlockCost,
  GEAR,
  MATERIALS,
  GUARDIAN_TIME,
  GUARDIAN_ARMOR,
  GUARDIAN_ENEMY,
  GUARDIAN_GOLD_MULT,
  hunterDef,
  HUNTERS,
  EVO_ROW_GATES,
  GHOSTS,
  MAIN_RANGE,
  itemCost,
  itemDef,
  itemLevels,
  gearCost,
  gearStats,
  gearTotals,
  rollLoot,
  gearTier,
  gearArea,
  UNLOCK_SPAWN_BONUS,
  enemyUnlockKills,
  materialSources,
  LOOT_UNCRAFTED_SHARE,
  gearTypes,
  DAMAGE_TYPES,
  FLYING,
  fieldZoom,
  areaScale,
  DEEP_ZOOM_OUT,
  SHIELD_DEFLECT_PAUSE,
  lootChance,
  tomeSummonType,
  effectBase,
  MAX_STARS,
  OFFLINE_BASE_SEC,
  OFFLINE_POTIONS,
  RARITIES,
  ITEMS,
  STATION_EFFICIENCY,
  OFFLINE_EFFICIENCY,
  STUN_IMMUNITY,
  STUN_RELIEF,
  SHOT_SPLASH,
  ENERGY_AD,
  PREMIUM_ITEMS,
  premiumName,
  SHOP_DAILY_ITEMS,
  ENERGY_ADS_PER_DAY,
  ENERGY_MAX_NO_ADS,
  DAILY_KILLS,
  GEMS_DAILY,
  GEMS_WEEKLY,
  GEMS_CHECKIN,
  BUFF_CRIT,
  BUFF_CRIT_DMG,
  BUFF_ENCORE,
  BUFF_GOLD,
  BUFF_ALLURE,
  BUFF_KEEN_EYE,
  BUFF_LOOT_TWO_STAR,
  WEEKLY_DAILIES,
  questText,
  ECHO_MULT,
  EXPERT_MULT,
  echoGameAt,
  echoChangesIn,
  MINIGAME_IDS,
  setEchoClock,
  LOOT_TWO_STAR,
  MAX_EFFECTIVE_STARS,
  MINIGAME_BUFFS,
  ENERGY_MAX,
  ENERGY_REGEN,
  eventEnergyCost,
  MINIGAME_INCOME,
  MINIGAME_INCOME_NEW,
  eventDef,
  ENEMIES,
  REGRESSION_TREE,
  trainsForLevel,
  DOOM_MULT,
  RARE_MATERIALS,
  IDOL_DROP_STEPS,
  IDOL_ORE_STEPS,
  isGolem,
  ARCHETYPES,
  baneEnchantId,
  type Archetype,
  helperTrainCost,
  HELPER_TRAIN_GROWTH,
  HELPER_TAPER_GROWTH,
  powerDamage,
  TIER_HIT,
  weaponBoost,
  weaponHit,
  WEAPON_HIT_POWER,
  AOE_PER_LEVEL,
  GEAR_STAR_POWER,
  HELPER_TAPER_LEVEL,
  HELPER_TAPER_SESSIONS,
  helperBulkCost,
  helperMaxAffordable,
  levelFromTrains,
  ASCEND_LEVEL,
  MAIN_ASCEND_LEVEL,
  MAIN_MAX_LEVEL,
  MAIN_SESSIONS_TO_ASCEND,
  MAIN_SESSIONS_AFTER_ASCEND,
  mainBulkCost,
  SLAYER_TREE,
  WEAPON_CLASSES,
  weaponUptime,
  weaponHitsPerAttack,
  EVENTS,
  dropsFrom,
  ASCENDED_TREES,
  MAX_LEVEL,
  SESSIONS_AFTER_ASCEND,
  SESSIONS_TO_ASCEND,
  SKILL_TREES,
  gearDef,
  type GearId,
  type AreaId,
  type Rarity,
  EMPOWER,
  MAX_EMPOWER_SESSIONS,
  MAX_MONSTER_LEVEL,
  EMPOWER_UNLOCK_KILLS,
  EVO_TREES,
  MONSTER_EVO_TREES,
  evoLegacy,
  LEGACY_GUARDIAN_SHARE,
  LEGACY_EXTRA_SHARE,
  LEGACY_OWN_SHARE,
  RESIST_MULT,
  STATUS,
  FROST_TAP_CHILL,
  FROST_NOVA,
  TAP_EFFECTS,
  type DamageType,
  type MaterialId,
  typeMult,
  WEAK_MULT,
  MERCHANT_AMOUNT,
  MERCHANT_DAILY,
  MERCHANT_GEMS,
  MERCHANT_MATERIALS,
} from '../src/core/balance';
import { regress } from '../src/core/regression';
import { CHARM_MAX, CHARM_TIME, DICE_FLIGHT, Field, newestOfKind, puddleKind, PERSIST_TIME, SLAM_OFFSET, SUMMON_RUN, type Enemy } from '../src/core/field';
import { mergeSample, runSample, SAMPLE_KEEP } from '../src/core/sampler';
import { GATED } from '../src/core/gates';
import { boardCells, RM_BOARDS } from '../src/ui/minigames/runeMatch';
import { cardHop, cardPoints, followsOn } from '../src/ui/minigames/cardHop';
import { sortBin, workbenchSort, WS_TIME } from '../src/ui/minigames/workbenchSort';
import { dayKey as dayKeyOf, Game, questsDone, weekKey as weekKeyOf } from '../src/core/game';
import { deserialize, EMPOWER_AMOUNTS, FX_KEYS, newGame as startingGame, SAVE_VERSION, serialize, type GameState } from '../src/core/state';

/** Takes a recruit's starting kit off again (for tests that kit a Hunter out by hand). */
function unkit(g: Game, ...ids: Array<keyof GameState['hunters']>): void {
  for (const id of ids) {
    const slots = g.state.equipment[id];
    if (!slots) continue;
    const uids = new Set(slots.filter((u): u is number => u !== null));
    slots.fill(null);
    g.state.inventory = g.state.inventory.filter((it) => !uids.has(it.uid));
  }
  g.rev++;
}

/** A new game without the starting gear, so tests see a bare Hunter unless they add gear themselves. */
function newGame(now = 0): GameState {
  const s = startingGame(now);
  s.inventory = [];
  s.equipment = {};
  s.nextGearUid = 1;
  return s;
}

const noCrit = () => 0.99;

const enemy = (over: Partial<Enemy>): Enemy => ({
  id: 1,
  type: 'greenSlime',
  x: 100,
  y: 0,
  hp: 1,
  maxHp: 1,
  r: 10,
  speed: 0,
  boss: false,
  fleeing: false,
  flash: 0,
  kx: 0,
  ky: 0,
  phase: 0,
  ...over,
});

/** A game with plenty of gold and a strong Hunter. */
/** Every event completed a few times, and every other unlock met, so every Hunter can be recruited. */
function veteran(s: GameState): GameState {
  for (const e of Object.values(s.events)) e.completed = 5;
  for (const h of Object.values(s.hunters)) h.met = true;
  s.flags.trainIntro = true; // past the first 20 slimes, so training is open
  return s;
}

function rich(): Game {
  const s = veteran(newGame(0));
  s.gold = 1e20;
  s.main.trains = 200;
  return new Game(s, noCrit);
}

/** A weapon's class as its archetype shapes it (a Carbine's magazine, a Maul's reach). */
const shapedClass = (id: GearId) => withArchetype(WEAPON_CLASSES[gearDef(id).weaponClass!], weaponArchetype(gearDef(id)));

describe('Areas', () => {
  it('starts in the forest with only its first enemy', () => {
    const g = new Game(newGame(0), noCrit);
    expect(g.area).toBe('forest');
    expect(g.unlockedAreas).toEqual(['forest']);
    expect(g.roster().map((e) => e.id)).toEqual(['greenSlime']);
    expect(g.travel('graveyard')).toBe(false);
  });

  it('mastery kills make the Guardian available; beating it permanently unlocks the next area', () => {
    const g = new Game(newGame(0), noCrit);
    expect(g.guardianReady).toBe(false);
    for (let i = 0; i < areaDef('forest').mastery; i++) g.registerKill('greenSlime', false);
    // The Guardian waits for the area's first event (the Slime Swarm) to be survived once.
    expect(g.guardianReady).toBe(false);
    expect(g.eventWaitingOn('guardian-forest')?.id).toBe('slimeSwarm');
    expect(g.startEvent('slimeSwarm')).toBe(true);
    g.tick(eventDef('slimeSwarm').duration + 0.1);
    expect(g.guardianReady).toBe(true);
    expect(g.challengeGuardian()).toBe(true);
    g.bossSpawned();
    g.registerKill(g.guardianType, true);
    expect(g.isAreaUnlocked('glade')).toBe(true);
    expect(g.isAreaUnlocked('graveyard')).toBe(false); // one area at a time
    expect(g.lockedNext).toBeNull();
    expect(g.state.stats.guardians).toBe(1);
    // Travel both ways; nothing gets re-locked.
    expect(g.travel('glade')).toBe(true);
    expect(g.roster().map((e) => e.id)).toEqual(['toadstool']);
    expect(g.travel('forest')).toBe(true);
    expect(g.isAreaUnlocked('glade')).toBe(true);
  });

  it('a Guardian that times out just leaves; you can try again while you have the energy', () => {
    const s = newGame(0);
    s.areas.forest.kills = areaDef('forest').mastery;
    s.events.slimeSwarm.completed = 1;
    const g = new Game(s, noCrit);
    g.challengeGuardian();
    g.bossSpawned();
    g.tick(GUARDIAN_TIME + 1);
    expect(g.guardianActive).toBe(false);
    expect(g.isAreaUnlocked('graveyard')).toBe(false);
    expect(g.area).toBe('forest');
    g.state.energy = 0.5;
    expect(g.challengeGuardian()).toBe(false);
    g.tick(ENERGY_REGEN / 2);
    expect(g.challengeGuardian()).toBe(true);
  });

  it('every accessory has a type: a role of its own (ACC_TYPES) or a type tag (TRINKET_TYPES), never both', () => {
    for (const gd of [...GEAR, ...UNBOUND_GEAR].filter((g) => g.kind === 'accessory')) {
      expect(!!gd.accType !== !!gd.trinket, gd.id).toBe(true);
      if (gd.trinket) expect(TRINKET_TYPES[gd.trinket], gd.id).toBeDefined();
    }
    expect(gearDef('ropeBelt').trinket).toBe('belt');
    expect(gearDef('u_ropeBelt').trinket).toBe('belt');
  });

  it('a new game starts with a Training Sword and Common Garb on, and a Training Bow and Training Wand in the inventory', () => {
    const g = new Game(startingGame(0), noCrit);
    expect(g.equipped('main').map((it) => it?.base ?? null)).toEqual(['shortSword', 'commonClothes', null]);
    expect(g.state.inventory.map((it) => it.base)).toContain('shortBow');
    expect(g.state.inventory.map((it) => it.base)).toContain('trainingWand');
    expect(gearDef('trainingWand')).toMatchObject({ kind: 'magic', weaponClass: 'wand', starter: true });
    expect(weaponHit(gearDef('trainingWand'), 1)).toBe(weaponHit(gearDef('shortSword'), 1));
    expect(g.weaponClassOf('main')?.name).toBe('Sword');
    // One damage from the Short Sword, no bonuses: exactly a green slime's HP.
    expect(g.damage).toBe(1);
    expect(g.enemyStats('greenSlime').hp).toBe(1);
    expect(g.canCraftGear('shortSword')).toBe(false); // starting gear isn't craftable
    const clothes = g.equipped('main')[1]!;
    expect(g.gearUpgradeCost(clothes.uid)).toBeNull(); // no stats, nothing to upgrade
    expect(g.salvageValue(clothes.uid)).toEqual({}); // it was free
  });

  it('beating the Time Eater, the Void Rift Guardian, conquers the Void Rift', () => {
    const g = new Game(newGame(0), noCrit);
    for (const a of AREAS) g.state.areas[a.id].unlocked = true;
    g.travel('rift');
    expect(g.guardianType).toBe('timeEater');
    const events: string[] = [];
    g.on((e) => events.push(e.type));
    g.state.areas.rift.kills = AREAS[AREAS.length - 1].mastery;
    g.state.events.shadowTide.completed = 1;
    expect(g.challengeGuardian()).toBe(true);
    g.bossSpawned();
    g.registerKill('timeEater', true);
    expect(events).toContain('finalGuardian');
    expect(g.state.events['guardian-rift'].completed).toBe(1);
  });

  it('a never-beaten Guardian fights in hyper armor: an overwhelming team still takes about 30 seconds, a weak one is not slowed, and once beaten it is gone', () => {
    const setup = () => {
      const g = new Game(newGame(0), noCrit);
      g.state.areas.forest.kills = AREAS[0].mastery;
      (g as unknown as { eventUnlocked: () => boolean }).eventUnlocked = () => true;
      expect(g.challengeGuardian()).toBe(true);
      g.bossSpawned();
      const f = new Field(g);
      const max = 1e6;
      const boss = enemy({ id: 1, type: GUARDIAN_ENEMY.forest, boss: true, x: 0, y: -100, hp: max, maxHp: max, r: 30 });
      if (g.guardianArmored()) boss.armor = { dealt: 0, k: 1, set: false };
      f.enemies.push(boss);
      const hit = (dmg: number) => (f as unknown as { damage: (e: unknown, d: number, c: boolean, x: number, y: number) => void }).damage(boss, dmg, false, 0, 0);
      const clock = (t: number) => { (g as unknown as { bossTimer: number }).bossTimer = GUARDIAN_TIME - t; };
      return { g, boss, hit, clock, max };
    };
    // Overwhelming: a fifth of its health every tenth of a second (it would fall in half a second).
    const a = setup();
    expect(a.g.guardianArmored()).toBe(true);
    let fell = Infinity;
    for (let t = 0; t < 40 && fell === Infinity; t += 0.1) { a.clock(t); a.hit(a.max * 0.2); if (a.boss.hp <= 0) fell = t; }
    expect(fell).toBeGreaterThan(GUARDIAN_ARMOR.beatIn - 1);
    expect(fell).toBeLessThan(GUARDIAN_ARMOR.beatIn + 1);
    // Weak: it would take 40 seconds; after 10 it has lost a quarter, as it would without the armor.
    const b = setup();
    for (let t = 0; t < 10; t += 0.1) { b.clock(t); b.hit(b.max / 400); }
    expect(b.boss.hp / b.max).toBeCloseTo(0.75, 2);
    // Held back, then everything at once: it still loses no more than a second's share (3.3%) in any one second.
    const c = setup();
    c.clock(15);
    c.hit(c.max);
    expect(1 - c.boss.hp / c.max).toBeLessThanOrEqual(1 / GUARDIAN_ARMOR.beatIn + 1e-9);
    for (let t = 15.1; t < 16.05; t += 0.1) { c.clock(t); c.hit(c.max); }
    expect(1 - c.boss.hp / c.max).toBeLessThanOrEqual(2 / GUARDIAN_ARMOR.beatIn + 1e-9);
    // Beaten once (a lifetime record): the next fight has no armor.
    a.g.registerKill(GUARDIAN_ENEMY.forest, true);
    expect(a.g.state.stats.guardiansWon).toContain('forest');
    expect(a.g.guardianArmored('forest')).toBe(false);
  });

  it('the Time Eater is beaten once its HP falls to half', () => {
    const g = new Game(newGame(0), noCrit);
    for (const a of AREAS) g.state.areas[a.id].unlocked = true;
    g.travel('rift');
    g.state.areas.rift.kills = AREAS[AREAS.length - 1].mastery;
    g.state.events.shadowTide.completed = 1;
    g.challengeGuardian();
    g.bossSpawned();
    const events: string[] = [];
    g.on((e) => events.push(e.type));
    const f = new Field(g);
    const max = g.guardianHp;
    const boss = enemy({ id: 1, type: 'timeEater', boss: true, x: 100, hp: max * 0.5 + g.tapDamage * GUARDIAN_TAP_TAKEN * 0.5, maxHp: max, r: 40 });
    f.enemies.push(boss);
    f.tap(100, 0); // one tap (half of it taken, as by any Guardian) takes it just past half
    // It persists first (time stopped while it strikes the ground), then it's gone, beaten.
    expect(boss.hp).toBe(max * 0.5);
    expect(events).not.toContain('finalGuardian');
    for (let t = 0; t < PERSIST_TIME + 0.2; t += 0.05) f.update(0.05);
    expect(boss.hp).toBe(0);
    expect(events).toContain('finalGuardian');
  });

  it("a special strikes at its weapon's pace (as a tap does): a heavy, slow weapon's huge hit doesn't make it several times stronger", () => {
    const g = new Game(newGame(0), () => 0.5);
    const pace = (cls: string) => { (g as unknown as { weaponClassOf: () => unknown }).weaponClassOf = () => WEAPON_CLASSES[cls as keyof typeof WEAPON_CLASSES]; return g.weaponPace('druid'); };
    const perSecond = (cls: string) => WEAPON_CLASSES[cls as keyof typeof WEAPON_CLASSES].damage * pace(cls);
    // A rifle hits 3.2 times as hard as a shortbow, but its special per second is within a quarter of the bow's.
    expect(WEAPON_CLASSES.rifle.damage / WEAPON_CLASSES.shortbow.damage).toBeGreaterThan(3);
    expect(perSecond('rifle') / perSecond('shortbow')).toBeGreaterThan(0.8);
    expect(perSecond('rifle') / perSecond('shortbow')).toBeLessThan(1.25);
    const rifle = pace('rifle');
    expect(g.specialDamageMult('druid')).toBeCloseTo(hunterDef('druid').special!.damage * rifle * (1 + g.abilityPower('druid')), 6);
    expect(g.tapPace).toBe(g.weaponPace('main'));
  });

  it("a summon's lifetime doesn't take Ability power (it already hits harder; lasting longer too piled the calls up), and creatures strike a Guardian at most every SUMMON_RUN.bossRehit seconds", () => {
    const g = new Game(newGame(0), () => 0.5);
    const base = g.summonDurationMult('main');
    (g as unknown as { abilityPower: () => number }).abilityPower = () => 2;
    expect(g.summonDurationMult('main')).toBe(base);
    expect(SUMMON_RUN.bossRehit).toBeGreaterThan(SUMMON_RUN.rehit);
  });

  it("a Hunter's own creatures strike one monster no more often than their special's crowd allows (as a blast catches that crowd)", () => {
    const g = new Game(newGame(0), () => 0.5);
    g.state.hunters.druid.recruited = true;
    g.state.hunters.druid.station = 'forest';
    const f = new Field(g);
    const dummy = enemy({ id: 1, type: 'greenSlime', x: 0, y: -40, hp: 1e12, maxHp: 1e12 });
    f.enemies.push(dummy);
    const priv = f as unknown as { summons: unknown[]; summonHit: (...a: unknown[]) => void; chargeSummon: (s: unknown, dt: number) => void; clock: number };
    let hits = 0;
    priv.summonHit = () => { hits++; };
    const crowd = hunterDef('druid').special!.crowd;
    const wolf = { who: 'druid', type: 'beast', x: 0, y: -40, life: 100, maxLife: 100, bite: 0, look: 'wolf', dash: 0, dashHit: false, own: { bites: 1.5, speed: 0, mult: 1, crowd } };
    for (let t = 0; t < 10; t += 0.05) { priv.clock = t; dummy.x = 0; dummy.y = -40; priv.chargeSummon(wolf, 0.05); }
    // Ten seconds on top of one monster: once every 0.6 × crowd seconds (about 10 strikes), not every 0.6 (17).
    expect(hits).toBeLessThanOrEqual(Math.ceil(10 / (SUMMON_RUN.rehit * crowd)) + 1);
    expect(hits).toBeGreaterThanOrEqual(Math.floor(10 / (SUMMON_RUN.rehit * crowd)) - 1);
  });

  it("during the Frost Gargoyle's Wing Gust nothing is shot, and a ricocheting arrow (Ricochet Rain) doesn't trip on the missing shot", () => {
    const g = new Game(newGame(0), () => 0.5);
    const f = new Field(g);
    const a = enemy({ id: 1, type: 'greenSlime', x: 0, y: -80, hp: 1e9, maxHp: 1e9 });
    const b = enemy({ id: 2, type: 'greenSlime', x: 30, y: -80, hp: 1e9, maxHp: 1e9 });
    f.enemies.push(a, b);
    const priv = f as unknown as { gust: number; bullets: unknown[]; spellHit: (c: object, e: object, k: number, fx: number, fy: number) => void };
    priv.gust = 1;
    expect(() => priv.spellHit({ who: 'main', dtype: 'physical', special: true, mult: 1, bounce: 2 }, a, 1, 0, -80)).not.toThrow();
    expect(priv.bullets.length).toBe(0);
    priv.gust = 0;
    priv.spellHit({ who: 'main', dtype: 'physical', special: true, mult: 1, bounce: 2 }, a, 1, 0, -80);
    expect(priv.bullets.length).toBe(1); // it ricochets on, marked as having hit the first
  });

  it('a Fireburst chain thins out: each burst set off by a burst takes the chance again', () => {
    const g = new Game(newGame(0), () => 0.3);
    // A 50% Fireburst: the first kill bursts (0.3 < 0.5), a kill by that burst needs 0.3 < 0.25 and doesn't.
    g.killBurst = () => ({ base: 1e9, radius: 70, damageType: 'fire', chance: 0.5 });
    const f = new Field(g);
    f.enemies = [enemy({ id: 1, x: 0, y: 200, hp: 1, maxHp: 1 }), enemy({ id: 2, x: 60, y: 200, hp: 1, maxHp: 1 }), enemy({ id: 3, x: 120, y: 200, hp: 1, maxHp: 1 })];
    (f as unknown as { damage: (e: Enemy, d: number, c: boolean, x: number, y: number) => void }).damage(f.enemies[0], 10, false, 0, 0);
    expect(f.enemies.find((e) => e.id === 2)!.hp).toBeLessThanOrEqual(0); // caught in the first burst
    expect(f.enemies.find((e) => e.id === 3)!.hp).toBe(1); // the second burst didn't go off
  });

  it('a Guardian charges in until it reaches a Hunter, then walks; it takes only part of a tap', () => {
    const g = new Game(newGame(0), noCrit);
    g.state.areas.forest.kills = AREAS[0].mastery;
    g.state.events.slimeSwarm.completed = 1;
    g.state.stats.guardiansWon = ['forest']; // already beaten: no hyper armor to get in the way
    g.challengeGuardian();
    const f = new Field(g);
    f.setView(390, 420);
    f.enemies = [];
    f.update(1 / 30);
    const boss = f.enemies.find((e) => e.boss)!;
    expect(boss.rush).toBe(true);
    const from = Math.hypot(boss.x, boss.y);
    for (let t = 0; t < 1; t += 1 / 30) f.update(1 / 30);
    // Ten times its walk: well over a hundred units in a second (a walk covers about twenty).
    expect(from - Math.hypot(boss.x, boss.y)).toBeGreaterThan(boss.speed * 5);
    for (let t = 0; t < 10 && boss.rush; t += 1 / 30) f.update(1 / 30);
    expect(boss.rush).toBe(false);
    expect(Math.hypot(boss.x, boss.y)).toBeLessThan(boss.r + 60);
    // A tap: the Woods' Guardian takes 15% of it, a monster all of it.
    const hp = boss.hp;
    f.tap(boss.x, boss.y);
    expect(hp - boss.hp).toBeCloseTo(g.tapDamage * areaDef('forest').guardianTap!, 5);
  });

  it('the Guardian is tuned to the next area and later areas are tougher and richer', () => {
    const g = new Game(newGame(0), noCrit);
    // The Guardian is a wall: tougher than anything in the next area.
    expect(g.guardianHp).toBeGreaterThan(areaDef('glade').hp * 3);
    // Arriving somewhere new is a wall, but kills there pay in proportion: gold per point of health keeps growing.
    for (let i = 1; i < AREAS.length; i++) expect(AREAS[i].gold / AREAS[i].hp).toBeGreaterThan(AREAS[i - 1].gold / AREAS[i - 1].hp);
    // Each area is tougher and far richer than the last (its monsters a wall when you arrive), HP and gold growing
    // exponentially overall.
    for (let i = 1; i < AREAS.length; i++) {
      expect(AREAS[i].hp).toBeGreaterThan(AREAS[i - 1].hp);
      expect(AREAS[i].gold).toBeGreaterThan(AREAS[i - 1].gold * 10);
      if (i < AREAS.length - 1) expect(AREAS[i].guardian).toBeGreaterThan(AREAS[i + 1].hp * 2);
    }
    expect(AREAS[AREAS.length - 1].hp).toBeGreaterThan(AREAS[0].hp * 1e5);
  });
});

describe('Enemies & archetypes', () => {
  it("kills drop the enemy's own material and count toward its area's mastery", () => {
    const g = new Game(newGame(0), () => 0);
    g.registerKill('wolf', false);
    expect(g.state.materials.pelt).toBe(1);
    expect(g.state.areas.forest.kills).toBe(1);
  });

  it("a kill reports its drops in one 'gains' event, for the battlefield's pick-up pop-ups", () => {
    const g = new Game(newGame(0), () => 0);
    const gains: Array<Partial<Record<string, number>>> = [];
    g.on((e) => {
      if (e.type === 'gains') gains.push(e.materials);
    });
    const before = { ...g.state.materials };
    g.registerKill('wolf', false);
    expect(gains).toHaveLength(1);
    for (const [m, n] of Object.entries(gains[0])) expect(g.state.materials[m as keyof typeof before] - before[m as keyof typeof before]).toBe(n);
    expect(gains[0].pelt).toBe(1);
  });

  it("a Guardian's drops are reported once its fight is over, for the pick-up pop-ups", () => {
    const g = rich();
    let during: boolean | null = null;
    g.on((e) => {
      if (e.type === 'gains') during = g.guardianActive;
    });
    g.guardianActive = true;
    g.registerKill(g.guardianType, true);
    expect(during).toBe(false);
  });

  it('bestiary: unlock enemies in unlocked areas; Empower makes them tougher but richer and levels them up', () => {
    const g = rich();
    expect(g.unlockEnemy('zombie')).toBe(false); // graveyard still locked
    const spawn = g.spawnRate;
    expect(g.unlockEnemy('wolf')).toBe(true);
    expect(g.spawnRate).toBeGreaterThan(spawn);
    expect(enemyUnlockCost(enemyDef('greenSlime'))).toBe(0);

    const before = g.enemyStats('wolf');
    g.state.buyAmount = 1;
    // Empower opens after 100 slimes.
    expect(g.empowerUnlocked).toBe(false);
    expect(g.empower('wolf')).toBe(false);
    g.state.bestiary.greenSlime.kills = 60;
    g.state.bestiary.umbralOoze.kills = 39; // every slime counts
    expect(g.empowerUnlocked).toBe(false);
    g.registerKill('greenSlime', false);
    expect(g.slimeKills).toBe(EMPOWER_UNLOCK_KILLS);
    expect(g.empowerUnlocked).toBe(true);
    const cost = g.empowerPurchase('wolf').cost;
    const gold = g.state.gold;
    expect(g.empower('wolf')).toBe(true);
    expect(g.state.gold).toBe(gold - cost);
    expect(g.empowerPurchase('wolf').cost).toBeGreaterThan(cost);
    const after = g.enemyStats('wolf');
    expect(after.hp).toBeCloseTo(before.hp * (1 + EMPOWER.hp));
    expect(after.gold).toBeCloseTo(before.gold * (1 + EMPOWER.gold));
    expect(after.dropChance).toBeCloseTo(before.dropChance * (1 + EMPOWER.drops));
    expect(after.spawnRate).toBeCloseTo(before.spawnRate * (1 + EMPOWER.spawn));
    expect(after.speed).toBeCloseTo(before.speed * (1 + EMPOWER.speed));
    // Every 5 sessions is a level; each level is an evolution point.
    expect(g.monsterLevelInfo('wolf').level).toBe(1);
    expect(g.evoPoints('wolf')).toBe(0);
    // The Empower switch has its own choice (×1 / ×5 / ×10 / MAX), apart from Train's.
    expect(EMPOWER_AMOUNTS).toEqual([1, 5, 10, 'max']);
    g.state.buyAmount = 100;
    g.state.empowerAmount = 10;
    g.empower('wolf');
    expect(g.state.bestiary.wolf.empower).toBe(11);
    expect(g.monsterLevelInfo('wolf').level).toBe(3);
    expect(g.evoPoints('wolf')).toBe(2);
    const lv3 = g.enemyStats('wolf');
    expect(lv3.gold).toBeCloseTo(before.gold * (1 + 11 * EMPOWER.gold));
    // Lv 42 is the top (enough points for any evolution tree): Empower stops there.
    g.state.gold = 1e300;
    g.state.empowerAmount = 'max';
    g.empower('wolf');
    expect(g.state.bestiary.wolf.empower).toBe(MAX_EMPOWER_SESSIONS);
    expect(g.monsterLevelInfo('wolf').level).toBe(MAX_MONSTER_LEVEL);
    expect(g.empower('wolf')).toBe(false);
    // Locked monsters can't be empowered.
    expect(g.empower('zombie')).toBe(false);
  });

  it('evolution trees: one per monster (its archetype\'s nodes), root first; slimes get HP and gold, then bigger hordes', () => {
    const g = rich();
    g.state.bestiary.greenSlime.empower = 30; // plenty of points
    // Only points (and the rows' point gates) hold evolutions back: no kills of the monster are needed.
    g.state.bestiary.greenSlime.kills = 0;
    expect(g.canEvolve('greenSlime', 'root')).toBe(true);
    expect(g.evoTree('greenSlime')).toBe(MONSTER_EVO_TREES.greenSlime);
    expect(g.canEvolve('greenSlime', 'horde')).toBe(false); // needs the root first
    const base = g.enemyStats('greenSlime');
    expect(g.evolve('greenSlime', 'root')).toBe(true);
    const rooted = g.enemyStats('greenSlime');
    expect(rooted.hp).toBeCloseTo(base.hp * 1.25);
    expect(rooted.gold).toBeCloseTo(base.gold * 1.25);
    expect(g.evolve('greenSlime', 'root')).toBe(false); // maxed at 1 rank
    expect(g.evolve('greenSlime', 'horde')).toBe(true);
    expect(g.evolve('greenSlime', 'ooze')).toBe(true); // Slime Squad
    expect(g.packOf('greenSlime')).toEqual([enemyDef('greenSlime').pack[0] + 1, enemyDef('greenSlime').pack[1] + 1]);
    const points = g.evoPoints('greenSlime');
    expect(points).toBe(g.monsterLevelInfo('greenSlime').level - 1 - 3);
    // Every archetype has a tree of its own shape (root first, capstone last, the same points in all), and every
    // monster its own copy.
    const pointsIn = (t: typeof EVO_TREES.slime) => t.reduce((a, n) => a + n.maxRank * (n.cost ?? 1), 0);
    const own = ['greenSlime', 'twiggling', 'wolf', 'goblin'];
    for (const a of Object.keys(ARCHETYPES) as Array<keyof typeof ARCHETYPES>) {
      const ids = EVO_TREES[a].map((n) => n.id);
      expect(ids[0]).toBe('root');
      expect(ids[ids.length - 1]).toBe('capstone');
      expect(pointsIn(EVO_TREES[a])).toBe(pointsIn(EVO_TREES.slime));
      for (const n of EVO_TREES[a].slice(1)) expect(n.requires.length).toBeGreaterThan(0);
    }
    // All laid out like the Woods trees: a root, three branches, an upper row whose centre (`sig`) needs all three
    // branches, then the capstone; each archetype names its own nodes.
    for (const t of Object.values(EVO_TREES)) {
      expect(t.map((n) => [n.row, n.col])).toEqual([[0, 1], [1, 0], [1, 1], [1, 2], [2, 0], [2, 1], [2, 2], [3, 1]]);
      expect(t[5].id).toBe('sig');
      expect(t[5].requires).toEqual([t[1].id, t[2].id, t[3].id]);
    }
    const names = Object.values(EVO_TREES).flatMap((t) => t.slice(0, -1).map((n) => n.name));
    expect(new Set(names).size).toBe(names.length);
    // Many monsters swap a signature of their own into the centre, worth the same points: the undead rise again,
    // elementals burst, predators lunge, hoarders drop loot, swarms split, plants leave burning debris.
    const sig = (id: string) => MONSTER_EVO_TREES[id as keyof typeof MONSTER_EVO_TREES].find((n) => n.id === 'sig')!;
    expect(sig('skeleton')).toMatchObject({ name: 'Reassemble', effect: { rise: 0.15 } });
    expect(sig('pixie').effect).toEqual({ burst: 0.15 });
    expect(sig('brownBear').effect).toMatchObject({ lunge: 1 });
    expect(sig('kobold').effect).toEqual({ loot: 0.025 });
    expect(sig('magmaSlime').effect).toEqual({ split: 0.25 });
    expect(sig('treant').effect).toEqual({ fireTrail: 0.1 });
    const signed = ENEMIES.filter((e) => !own.includes(e.id) && sig(e.id).name !== EVO_TREES[e.archetype][5].name);
    expect(signed.length).toBeGreaterThanOrEqual(40);
    for (const e of signed) expect(pointsIn(MONSTER_EVO_TREES[e.id])).toBe(pointsIn(EVO_TREES.slime));
    // Monsters with a tree of their own (the Skill Trees editor) keep its 29 points; the rest copy their archetype's.
    for (const e of ENEMIES)
      if (own.includes(e.id)) expect(pointsIn(MONSTER_EVO_TREES[e.id])).toBe(pointsIn(EVO_TREES.slime));
      else expect(MONSTER_EVO_TREES[e.id].map((n) => n.id)).toEqual(EVO_TREES[e.archetype].map((n) => n.id));
  });

  it('Legacies: a fully evolved monster gives every monster of its archetype a small chance at a material', () => {
    const g = rich();
    // Pixies pass on the Pixie Queen's material; others their rarest drop, or their only one (Green Slime).
    expect(evoLegacy(enemyDef('pixie'))).toEqual({ material: enemyDef('pixieQueen').material, share: LEGACY_GUARDIAN_SHARE });
    expect(evoLegacy(enemyDef('greenSlime'))).toEqual({ material: 'goo', share: LEGACY_OWN_SHARE });
    expect(evoLegacy(enemyDef('geodeGolem'))).toEqual({ material: 'diamond', share: 0.03 * LEGACY_EXTRA_SHARE });
    expect(evoLegacy(enemyDef('twiggling'))).toEqual({ material: 'twig', share: LEGACY_OWN_SHARE });
    const cap = MONSTER_EVO_TREES.greenSlime.find((n) => n.id === 'capstone')!;
    expect(cap.name).toBe("A Green Slime's Legacy");
    expect(cap.desc).toContain('drop Green Slime');
    expect(cap.effect).toEqual({ gold: 0.5, drops: 0.3 }); // its own bonus stays
    expect(g.legacyDrops('slime')).toEqual([]);
    g.state.bestiary.greenSlime.evo.capstone = 1;
    expect(g.legacyDrops('slime')).toEqual([{ material: 'goo', share: LEGACY_OWN_SHARE }]);
    expect(g.legacyDrops('beast')).toEqual([]);
    // Every slime now has the chance: a Magma Slime kill with the dice at 0 drops Green Slime.
    (g as unknown as { rng: () => number }).rng = () => 0;
    const before = g.state.materials.goo;
    const royal = g.state.materials.royalSlime;
    g.state.bestiary.magmaSlime.unlocked = true;
    g.registerKill('magmaSlime', false);
    expect(g.state.materials.goo).toBeGreaterThan(before);
    expect(g.state.materials.royalSlime).toBe(royal);
  });

  it('v10 -> v11: Swarm and Bounty levels carry over as Empower sessions', () => {
    const old = JSON.parse(serialize(newGame(0)));
    old.version = 10;
    old.bestiary.greenSlime = { unlocked: true, swarm: 3, bounty: 2 };
    old.bestiary.wolf = { unlocked: true, swarm: 0, bounty: 0 };
    const s = deserialize(JSON.stringify(old))!;
    expect(s.bestiary.greenSlime).toEqual({ unlocked: true, empower: 5, evo: {}, kills: 0 });
    expect(s.bestiary.wolf).toEqual({ unlocked: true, empower: 0, evo: {}, kills: 0 });
    // Current saves keep their evolutions (and drop ranks for nodes that don't exist).
    const cur = newGame(0);
    cur.bestiary.greenSlime = { unlocked: true, empower: 12, evo: { root: 1, horde: 2, bogus: 4 }, kills: 345 };
    expect(deserialize(serialize(cur))!.bestiary.greenSlime).toEqual({ unlocked: true, empower: 12, evo: { root: 1, horde: 2 }, kills: 345 });
  });

  it('enemies belong to archetypes: slimes are slimes, skeletons and zombies are undead', () => {
    expect(enemyDef('greenSlime').archetype).toBe('slime');
    expect(enemyDef('umbralOoze').archetype).toBe('slime');
    expect(enemyDef('skeleton').archetype).toBe('undead');
    expect(enemyDef('zombie').archetype).toBe('undead');
    expect(enemyDef('wolf').archetype).toBe('beast');
  });
});

describe('Hunters', () => {
  it("Hunters become available through their area's events: Andrejz after a Slime Swarm", () => {
    const s = newGame(0);
    s.gold = 1e9;
    s.areas.forest.kills = 1e6;
    const g = new Game(s, noCrit);
    expect(hunterDef('alchemist').unlock).toEqual({ event: 'slimeSwarm', times: 1 });
    expect(g.hunterAvailable('alchemist')).toBe(false);
    expect(g.recruit('alchemist')).toBe(false);
    expect(g.huntersUnlockedBy('slimeSwarm')).toEqual(['alchemist']);
    g.state.events.slimeSwarm.completed = 1;
    expect(g.hunterAvailable('alchemist')).toBe(true);
    expect(g.huntersUnlockedBy('guardian-forest')).toEqual(['ranger']);
    g.startEvent('guardian-forest');
    g.bossSpawned();
    g.registerKill(g.guardianType, true);
    expect(g.hunterAvailable('ranger')).toBe(true); // Galladair: one Forest Guardian win
    expect(g.recruit('alchemist')).toBe(true);
    expect(g.recruit('alchemist')).toBe(false);
    // Glimmer waits in the Forbidden Crypt for its Guardian to fall.
    expect(hunterDef('glimmer').area).toBe('crypt');
    expect(hunterDef('glimmer').unlock).toEqual({ event: 'guardian-crypt', times: 1 });
    expect(g.hunterAvailable('glimmer')).toBe(false);
    g.state.events['guardian-crypt'].completed = 1;
    expect(g.hunterAvailable('glimmer')).toBe(true);
  });

  it('the Shadowy Depths: Wilhelm after its Guardian, Celeste the Psion after 12,000 Gazing Eyes', () => {
    expect(hunterDef('wilhelm').area).toBe('depths');
    expect(hunterDef('wilhelm').unlock).toEqual({ event: 'guardian-depths', times: 1 });
    expect(hunterDef('wilhelm').story).toContain('a hundred eyes');
    const c = hunterDef('celeste');
    expect([c.name, c.title, c.area]).toEqual(['Celeste', 'Psion', 'depths']);
    expect(c.unlock).toEqual({ kills: 12_000, enemy: 'gazingEye' });
    expect(c.bane).toEqual({ archetype: 'dragon', mult: 1.5 });
  });

  it("Galladair's Curving Arrows ricochet her shots; Arrow Storm brings Arrow Rain sooner; Fan Shot adds arrows", () => {
    const g = new Game(newGame(0), noCrit);
    g.state.hunters.ranger.recruited = true;
    const sk = (g.state.hunters.ranger.skills = { root: 1, longshot: 3, piercing: 2, splitShot: 2 } as Record<string, number>);
    expect(g.tree('ranger').bounces).toBe(3);
    expect(g.tree('ranger').multishot).toBe(2);
    expect(g.cooldownMult('ranger')).toBeCloseTo(0.8);
    sk.longshot = 0;
    expect(g.tree('ranger').bounces).toBe(0);
  });

  it('every Hunter is unlocked in their home area (its events, its monsters), and not all by events', () => {
    for (const h of HUNTERS) {
      const u = h.unlock;
      // Another Hunter's minigame can bring one in from elsewhere (Kargesh, for Wilhelm's Shooting Gallery), and
      // Marceline is freed by the Guardian before her area, so Enchant is ready as you arrive.
      if (h.id === 'enchantress') expect(u).toEqual({ event: 'guardian-caves', times: 1 });
      else if ('event' in u && eventDef(u.event).kind !== 'minigame') expect(eventDef(u.event).area, h.id).toBe(h.area);
      else if ('enemy' in u) expect(enemyDef(u.enemy).area, h.id).toBe(h.area);
      else if ('archetype' in u) expect(u.area, h.id).toBe(h.area);
    }
    expect(hunterDef('blacksmith').unlock).toEqual({ event: 'shootingGallery', times: 1 });
    expect(HUNTERS[0].id).toBe('alchemist');
    const kinds = new Set(HUNTERS.map((h) => Object.keys(h.unlock).sort().join()));
    expect(kinds.size).toBeGreaterThanOrEqual(4);
  });

  it('Hunters unlock by slaying monsters, by training, or by holding gold, and stay unlocked once they have', () => {
    const g = new Game(newGame(0), noCrit);
    // Deku: Toadstools slain.
    expect(g.hunterAvailable('druid')).toBe(false);
    g.state.bestiary.toadstool.kills = 30_000;
    expect(g.hunterAvailable('druid')).toBe(true);
    // Lance: undead slain in the Graveyard, any of them.
    g.state.bestiary.skeleton.kills = 100_000;
    expect(g.hunterAvailable('lance')).toBe(false);
    g.state.bestiary.zombie.kills = 50_000;
    expect(g.hunterAvailable('lance')).toBe(true);
    // Theon: your Hunters' trainings together (recruited Guild Hunters' count).
    g.state.main.trains = 1_000;
    expect(g.hunterAvailable('puppeteer')).toBe(false);
    g.state.hunters.alchemist.recruited = true;
    g.state.hunters.alchemist.trains = 400;
    expect(g.totalTrains()).toBe(1_400);
    expect(g.hunterAvailable('puppeteer')).toBe(true);
    // Ted: gold in hand; spending it afterwards doesn't lock him again.
    g.state.gold = 1e25;
    expect(g.hunterAvailable('gambler')).toBe(false);
    g.state.gold = 2e25;
    expect(g.hunterAvailable('gambler')).toBe(true);
    g.state.gold = 0;
    expect(g.hunterAvailable('gambler')).toBe(true);
    expect(g.unlockProgress('gambler')).toEqual({ have: 0, need: 2e25 });
  });

  it('every kind of monster has a bane item at every rarity, from Uncommon (or from when the kind first shows up)', () => {
    const order = Object.keys(RARITIES) as Rarity[];
    for (const kind of Object.keys(ARCHETYPES) as Archetype[]) {
      const has = new Set(GEAR.filter((d) => d.bane?.archetype === kind).map((d) => d.rarity));
      const from = Math.min(...[...has].map((r) => order.indexOf(r)));
      expect(order.slice(Math.max(1, from), order.indexOf('exalted') + 1).filter((r) => !has.has(r)), kind).toEqual([]);
      const first = Math.min(...ENEMIES.filter((e) => e.archetype === kind && !e.guardianOnly).map((e) => AREAS.findIndex((x) => x.id === e.area)));
      const made = Math.min(...GEAR.filter((d) => d.bane?.archetype === kind).map(gearArea)) - 1;
      expect(made, kind).toBeLessThanOrEqual(first + 2);
    }
  });

  it('archetype bane multiplies damage only against that archetype', () => {
    const g = rich();
    g.recruit('alchemist');
    g.state.hunters.alchemist.trains = 10;
    // +50% to start, +100% with the first tree's bane node maxed, +150% with the Ascended one's too.
    const ratio = () => g.shotDamage('alchemist', 'slime') / g.shotDamage('alchemist', 'beast');
    expect(ratio()).toBeCloseTo(1.5);
    g.state.hunters.alchemist.skills.slimeBane = 4;
    expect(ratio()).toBeCloseTo(2);
    g.state.hunters.alchemist.skills2 = { ...(g.state.hunters.alchemist.skills2 ?? {}), recovery2: 6 };
    expect(ratio()).toBeCloseTo(2.5);
  });

  it("a stationed group's rates and sample are worked out again only when something changes in that area", () => {
    const g = rich();
    g.recruit('ranger');
    g.state.areas.glade.unlocked = true;
    expect(g.station('ranger', 'glade')).toBe(true);
    const cache = () => (g as unknown as { stationRates: Map<string, { rates: unknown }> }).stationRates.get('glade')?.rates;
    g.state.gold = 1000; // small enough that the Grove's gold shows up
    g.tick(0.1);
    const first = cache();
    expect(first).toBeTruthy();
    const gold = g.state.gold;
    for (let i = 0; i < 600; i++) g.tick(0.1); // a minute with nothing changing
    expect(cache()).toBe(first);
    expect(g.state.gold).toBeGreaterThan(gold); // still earning
    // A change elsewhere (your Hunter, in the Woods, trains) leaves the Fey Grove alone.
    const v = g.areaVersion('glade');
    g.state.gold = 1e20;
    expect(g.train('main', 1)).toBe(true);
    expect(g.areaVersion('glade')).toBe(v);
    g.tick(0.1);
    expect(cache()).toBe(first);
    g.station('ranger', 'glade');
    expect(g.areaVersion('glade')).not.toBe(v); // re-stationing counts as a change there
    g.tick(0.1);
    const second = cache();
    expect(second).not.toBe(first);
    const sig = g.sampleSig('glade', ['ranger']);
    // A training session that doesn't reach a level leaves the sample be; a level, or new gear, doesn't.
    const lv = g.levelOf('ranger');
    while (g.levelOf('ranger') === lv) {
      expect(g.sampleSig('glade', ['ranger'])).toBe(sig);
      g.state.hunters.ranger.trains++;
    }
    expect(g.sampleSig('glade', ['ranger'])).not.toBe(sig);
    expect(g.train('ranger', 1)).toBe(true);
    g.tick(0.1);
    expect(cache()).not.toBe(second);
  });

  it('up to 3 Hunters per area; stationed Hunters farm in the background, together', () => {
    const g = rich();
    for (const id of ['alchemist', 'ranger', 'glimmer', 'thief'] as const) g.recruit(id);
    g.state.areas.graveyard.unlocked = true;
    g.state.hunters.alchemist.trains = 50;
    g.state.gold = 1000; // small enough that forest gold still shows up
    expect(g.station('alchemist', 'forest')).toBe(true);
    expect(g.station('ranger', 'forest')).toBe(true);
    expect(g.station('glimmer', 'forest')).toBe(true);
    expect(g.stationedIn('forest')).toEqual(['alchemist', 'ranger', 'glimmer']);
    expect(g.station('thief', 'forest')).toBe(false); // full
    expect(g.canStation('ranger', 'forest')).toBe(true); // already there
    g.station('glimmer', null);
    expect(g.station('thief', 'forest')).toBe(true);

    g.travel('graveyard'); // you leave; they keep hunting in the forest
    const gold = g.state.gold;
    const kills = g.state.areas.forest.kills;
    for (let i = 0; i < 600; i++) g.tick(0.1);
    expect(g.state.gold).toBeGreaterThan(gold);
    expect(g.state.areas.forest.kills).toBeGreaterThan(kills);
    expect(g.state.materials.goo).toBeGreaterThan(0);
    // Together they can't kill more than the forest spawns.
    const spawns = g.roster('forest').reduce((sum, e) => sum + e.spawnRate, 0);
    expect(g.state.areas.forest.kills - kills).toBeLessThanOrEqual(spawns * 60 + 5);
  });

  it('offline, Hunters sharing an area are reported together', () => {
    const g = rich();
    for (const id of ['alchemist', 'ranger'] as const) g.recruit(id);
    g.state.areas.graveyard.unlocked = true;
    g.station('alchemist', 'graveyard');
    g.station('ranger', 'graveyard');
    g.state.lastSeen = 0;
    const r = g.applyOffline(3600 * 1000);
    expect(r.areas.find((a) => a.area === 'graveyard')?.hunters).toEqual(['alchemist', 'ranger']);
  });

  it('background battlefield samples: a hidden copy of the field measures a group, even one without you', () => {
    const g = rich();
    for (const id of ['alchemist', 'ranger'] as const) g.recruit(id);
    g.station('alchemist', 'forest');
    g.station('ranger', 'forest');
    const run = runSample({ save: serialize(g.state), area: 'forest', group: ['alchemist', 'ranger'], seconds: 20, view: { w: 390, h: 420 } }, () => 0.5);
    expect(run.seconds).toBeGreaterThanOrEqual(20);
    const kills = Object.values(run.kills).reduce((a, b) => a + (b ?? 0), 0);
    expect(kills).toBeGreaterThan(0);
    expect(run.gold).toBeGreaterThan(0);
    // Only the group fought: your Hunter wasn't on that field.
    expect(run.hunterKills.main).toBeUndefined();
    expect((run.hunterKills.alchemist ?? 0) + (run.hunterKills.ranger ?? 0)).toBe(kills);
  });

  it('DPS shown is what Hunters actually deal: live on the battlefield, from samples elsewhere; areas show their gold per second', () => {
    const g = rich();
    for (const id of ['alchemist', 'ranger'] as const) g.recruit(id);
    g.station('alchemist', 'forest');
    g.state.areas.glade.unlocked = true;
    g.station('ranger', 'glade');
    const f = new Field(g);
    f.setView(390, 420);
    expect(g.actualDps('main')).toBeNull(); // nothing measured yet
    for (let t = 0; t < 15; t += 1 / 30) {
      g.tick(1 / 30);
      f.update(1 / 30);
      f.drainEvents();
    }
    expect(g.actualDps('main')).toBeGreaterThan(0);
    expect(g.actualDps('alchemist')).toBeGreaterThan(0);
    // The DPS counter: you and the Hunters beside you together.
    expect(g.dps).toBeCloseTo(g.liveDps('main')! + g.liveDps('alchemist')!, 6);
    expect(g.areaGoldPerSecond('forest')).toBeGreaterThan(0);
    // Stationed elsewhere: measured on their area's background battlefield, once it's been sampled.
    expect(g.actualDps('ranger')).toBeNull();
    const run = runSample({ save: serialize(g.state), area: 'glade', group: ['ranger'], seconds: 20, view: { w: 390, h: 420 } }, () => 0.5);
    expect(run.damage?.ranger).toBeGreaterThan(0);
    g.state.samples.glade = mergeSample(undefined, ['ranger'], g.sampleSig('glade', ['ranger']), run);
    expect(g.actualDps('ranger')).toBeCloseTo(run.damage!.ranger! / run.seconds);
    expect(g.areaGoldPerSecond('glade')).toBe(g.ratesFor('glade', ['ranger'], g.stationEfficiency).gold);
    expect(g.areaGoldPerSecond('graveyard')).toBe(0);
  });

  it('samples add up for the same group and strength, and start over when either changes', () => {
    const run = { seconds: 30, kills: { greenSlime: 30 }, gold: 300, materials: { goo: 6 }, stuns: { main: 1 }, down: { main: 2 }, hunterKills: { main: 30 } };
    const a = mergeSample(undefined, ['main'], 'x', run);
    const b = mergeSample(a, ['main'], 'x', run);
    expect(b.seconds).toBe(60);
    expect(b.kills.greenSlime).toBe(60);
    expect(mergeSample(b, ['main'], 'y', run).seconds).toBe(30); // stronger now: measured afresh
    expect(mergeSample(b, ['main', 'alchemist'], 'x', run).seconds).toBe(30);
    // Past SAMPLE_KEEP seconds, older runs count for less (a rolling average).
    let c = a;
    for (let i = 0; i < 40; i++) c = mergeSample(c, ['main'], 'x', run);
    expect(c.seconds).toBeCloseTo(SAMPLE_KEEP);
    expect(c.kills.greenSlime! / c.seconds).toBeCloseTo(1);
  });

  it('offline gains and stationed Hunters use the measured rates once a group has been sampled', () => {
    const g = rich();
    g.state.lastSeen = 0;
    // Measured: 2 kills a second, no knockouts at all (the estimate may well have expected some).
    g.state.samples.forest = { group: ['main'], sig: g.sampleSig('forest', ['main']), seconds: 100, kills: { greenSlime: 200 }, gold: 1000, materials: { goo: 50 }, stuns: {}, down: {}, hunterKills: { main: 200 } };
    const rates = g.ratesFor('forest', ['main'], 1);
    expect(rates.killsTotal).toBeCloseTo(2);
    expect(rates.stuns.main).toBe(0);
    const r = g.applyOffline(3600 * 1000);
    expect(r.kills).toBe(Math.floor(2 * 3600 * OFFLINE_EFFICIENCY));
    expect(r.knockouts).toBe(0);
    expect(r.gold).toBeCloseTo(10 * 3600 * OFFLINE_EFFICIENCY);
    // Another group in the same area isn't this sample: the estimate stands in.
    expect(g.measuredRates('forest', ['main', 'alchemist'])).toBeNull();
  });

  it('samples survive a save and load; malformed ones are dropped', () => {
    const g = rich();
    g.state.samples.forest = { group: ['main'], sig: 's', seconds: 60, kills: { greenSlime: 10 }, gold: 5, materials: { goo: 2 }, stuns: { main: 1 }, down: { main: 3 }, hunterKills: { main: 10 } };
    (g.state.samples as Record<string, unknown>).glade = { group: ['nobody'], sig: 's', seconds: 60, gold: 1 };
    const back = deserialize(serialize(g.state))!;
    expect(back.samples.forest).toEqual(g.state.samples.forest);
    expect(back.samples.glade).toBeUndefined();
  });

  it('a Hunter stationed where you are fights on the field instead of farming twice', () => {
    const g = rich();
    g.recruit('alchemist');
    g.station('alchemist', 'forest');
    expect(g.helpersHere).toEqual(['alchemist']);
    const gold = g.state.gold;
    g.tick(10);
    expect(g.state.gold).toBe(gold); // no background accrual for your own area
  });

  it('farm rates respect the spawn rate and station efficiency, and weak Hunters let enemies escape', () => {
    const g = rich();
    g.recruit('alchemist');
    g.state.hunters.alchemist.trains = 300;
    const strong = g.farmRates('forest', ['alchemist'], STATION_EFFICIENCY);
    expect(strong.killsTotal).toBeCloseTo(g.spawnRate * STATION_EFFICIENCY);
    g.state.hunters.alchemist.trains = 0;
    const s = newGame(0);
    s.gold = 1e15;
    const weakGame = new Game(veteran(s), noCrit);
    weakGame.recruit('alchemist');
    weakGame.state.areas.graveyard.unlocked = true;
    const weak = weakGame.farmRates('graveyard', ['alchemist'], 1);
    expect(weak.killsTotal).toBeLessThan(weakGame.roster('graveyard')[0].spawnRate * 0.1);
  });

  it('gold perks boost their own kills (Alias\'s Sticky Fingers)', () => {
    const g = rich();
    g.state.hunters.thief.recruited = true;
    const plain = g.registerKill('greenSlime', false, 'main').gold;
    g.state.hunters.thief.trains = 50;
    expect(g.learn('thief', 'root')).toBe(true);
    expect(g.registerKill('greenSlime', false, 'thief').gold).toBeCloseTo(plain * 1.1);
  });

  it("Lance's shield is his Rallying Oath node; his Zone of Protection gives every other Hunter in his area a hit", () => {
    const g = rich();
    g.state.areas.graveyard.unlocked = true;
    g.recruit('ranger');
    expect(g.guardOf('main')).toBe(0);
    expect(g.guardOf('ranger')).toBe(0);
    g.recruit('lance');
    g.state.hunters.lance.trains = 100;
    expect(g.guardOf('lance')).toBe(0); // his shield comes from his skill tree
    expect(g.learn('lance', 'power')).toBe(false); // the root comes first
    expect(g.learn('lance', 'root')).toBe(true); // Rallying Oath
    expect(g.guardOf('lance')).toBe(3);
    expect(g.guardOf('main')).toBe(0);
    for (let i = 0; i < 4; i++) g.learn('lance', 'power'); // 5 points in: his third row opens
    expect(g.learn('lance', 'rally')).toBe(true); // Zone of Protection
    // Only the Hunters in his area get the shield: none while he rests.
    g.station('lance', null);
    g.station('ranger', null);
    expect(g.guardOf('main')).toBe(0);
    expect(g.station('lance', g.area)).toBe(true);
    expect(g.guardOf('main')).toBe(1); // you, with him in your area
    expect(g.guardOf('ranger')).toBe(0); // resting
    g.state.areas.glade.unlocked = true;
    expect(g.station('ranger', 'glade')).toBe(true);
    expect(g.guardOf('ranger')).toBe(0); // elsewhere
    expect(g.station('ranger', g.area)).toBe(true);
    expect(g.guardOf('ranger')).toBe(1); // beside him
    expect(g.guardOf('lance')).toBe(3); // his own shield isn't rallied
  });

  it('tracks gold, escapes and knockouts per area, live and while away', () => {
    const g = rich();
    g.registerKill('greenSlime', false);
    expect(g.state.areas.forest.gold).toBeGreaterThan(0);
    g.registerEscape();
    g.registerKnockout();
    expect(g.state.areas.forest.escaped).toBe(1);
    expect(g.state.areas.forest.knockouts).toBe(1);
    const s = newGame(0);
    s.main.trains = 20;
    s.areas.graveyard.unlocked = true;
    s.area = 'graveyard'; // too tough: knocked out while away
    const away = new Game(s, noCrit);
    const r = away.applyOffline(3600 * 1000);
    expect(away.state.areas.graveyard.knockouts).toBe(r.knockouts);
    expect(away.state.areas.graveyard.gold).toBeCloseTo(r.gold);
  });

  it('counts kills per Hunter, on the field and while away', () => {
    const g = rich();
    g.recruit('ranger');
    g.registerKill('greenSlime', false, 'main');
    g.registerKill('greenSlime', false, 'ranger');
    g.registerKill('greenSlime', false, 'ranger');
    expect(g.killsBy('main')).toBe(1);
    expect(g.killsBy('ranger')).toBe(2);
    expect(g.killsBy('glimmer')).toBe(0);
    g.state.hunters.ranger.trains = 60;
    g.station('ranger', 'forest'); // fights beside you: offline kills are shared by damage
    const before = { main: g.killsBy('main'), ranger: g.killsBy('ranger') };
    const r = g.applyOffline(3600 * 1000);
    const gained = g.killsBy('main') - before.main + g.killsBy('ranger') - before.ranger;
    expect(g.killsBy('main')).toBeGreaterThan(before.main);
    expect(g.killsBy('ranger')).toBeGreaterThan(before.ranger);
    expect(Math.abs(gained - r.kills)).toBeLessThanOrEqual(2); // rounding
  });
});

describe('Breaking projectiles', () => {
  it("a melee Hunter breaks only the projectiles fired at them, not one aimed at a Hunter beside them", () => {
    const g = new Game(newGame(0), noCrit);
    for (const m of Object.keys(g.state.materials) as Array<keyof typeof g.state.materials>) g.state.materials[m] = 1e6;
    g.state.gold = 1e40;
    g.state.hunters.puppeteer.recruited = true;
    g.equip('puppeteer', 0, g.craftGear('wolfTome')!.uid);
    g.station('puppeteer', g.state.area);
    g.equip('main', 0, g.craftGear('slimeSword')!.uid);
    const run = (at: 'main' | 'puppeteer') => {
      const f = new Field(g);
      f.setView(390, 420);
      f.update(0);
      const h = f.helpers[0];
      const tx = at === 'main' ? 0 : h.x;
      const ty = at === 'main' ? 0 : h.y;
      f.shots = [{ x: tx, y: ty - 120, vx: 0, vy: 120, life: 5, from: 'necromancer', at }];
      const broke: string[] = [];
      for (let i = 0; i < 60; i++) {
        f.update(1 / 30);
        const evs = f.drainEvents();
        for (const e of evs)
          if (e.type === 'parry') {
            broke.push(e.who);
            // ...with a swing of their weapon.
            expect(evs.some((x) => x.type === 'attack' && x.who === e.who)).toBe(true);
          }
      }
      return broke;
    };
    // Your Hunter's sword breaks what's fired at you...
    expect(run('main')).toEqual(['main']);
    // ...but not what's fired at Theon (holding a tome) beside you: that reaches Theon.
    expect(run('puppeteer')).toEqual([]);
  });

  it("a Hunter's shot in flight breaks a monster's projectile it passes through", () => {
    const g = new Game(newGame(0), noCrit);
    const f = new Field(g);
    f.setView(390, 420);
    f.update(0);
    f.enemies = [];
    // An arrow flying up the field, and a bolt coming down at it well away from any Hunter.
    f.bullets = [{ shooter: 'main', kind: 'arrow', x: 0, y: -60, vx: 0, vy: -500, crit: false, pierce: 0, life: 2, hits: [], dmg: 1 } as (typeof f.bullets)[number]];
    f.shots = [{ x: 0, y: -260, vx: 0, vy: 120, life: 5, from: 'necromancer', at: 'main' }];
    const broke: string[] = [];
    for (let i = 0; i < 20; i++) {
      f.update(1 / 30);
      for (const e of f.drainEvents()) if (e.type === 'parry') broke.push(e.who);
    }
    expect(broke).toEqual(['main']);
    expect(f.shots).toEqual([]);
  });

  it("a gravity well swallows a monster's projectile that flies into it", () => {
    const g = new Game(newGame(0), noCrit);
    const f = new Field(g);
    f.setView(390, 420);
    f.guard = 0;
    // A monster in a Void well between the shooter and your Hunter.
    const held = enemy({ id: 1, x: 0, y: -60, hp: 1e12, maxHp: 1e12, speed: 0 });
    held.well = 5;
    f.enemies = [held];
    f.shots = [{ x: 0, y: -200, vx: 0, vy: 150, life: 5, from: 'necromancer', at: 'main' }];
    const seen: string[] = [];
    for (let i = 0; i < 60; i++) {
      f.update(1 / 30);
      Object.assign(held, { x: 0, y: -60, kx: 0, ky: 0 });
      for (const e of f.drainEvents()) seen.push(e.type);
    }
    expect(seen).toContain('swallow');
    expect(f.shots).toHaveLength(0);
    expect(f.stun).toBe(0);
  });
});

describe('Loot carriers', () => {
  it('every area has a monster that carries gear and has a Loot node in its evolution tree', () => {
    for (const a of AREAS) {
      const ok = ENEMIES.filter((e) => e.area === a.id && !e.guardianOnly).filter((e) => lootChance(e.id) > 0 && MONSTER_EVO_TREES[e.id].some((n) => ((n.effect as Record<string, number>).loot ?? 0) > 0));
      expect(ok.map((e) => e.id), a.id).not.toHaveLength(0);
    }
  });
});

describe('Offline drops', () => {
  it("every unlocked monster's drops come in while you're away, even one the battlefield sample never slew", () => {
    const g = new Game(veteran(newGame(0)), noCrit);
    g.state.areas.crypt.unlocked = true;
    g.state.area = 'crypt';
    for (const e of ENEMIES) if (e.area === 'crypt' && !e.guardianOnly) g.state.bestiary[e.id].unlocked = true;
    const group = ['main' as const];
    // A sample that slew plenty, but no Possessed Armor (a rare spawn).
    const roster = g.roster('crypt').filter((e) => e.id !== 'possessedArmor');
    g.state.samples.crypt = {
      group: [...group],
      sig: g.sampleSig('crypt', [...group]),
      seconds: 60,
      kills: Object.fromEntries(roster.map((e) => [e.id, 30])),
      gold: 1000,
      materials: Object.fromEntries(roster.flatMap((e) => [e.material, ...enemyExtraDrops(enemyDef(e.id)).map((d) => d.material)]).map((m) => [m, 10])),
      stuns: {},
      down: {},
      hunterKills: { main: 30 * roster.length },
    };
    const r = g.ratesFor('crypt', [...group]);
    expect(r.kills.possessedArmor).toBeGreaterThan(0);
    expect(r.materials.enchantedScrap).toBeGreaterThan(0);
    // And every monster of the area brings its own material (and any extra drops).
    for (const e of g.roster('crypt')) {
      expect(r.materials[e.material] ?? 0).toBeGreaterThan(0);
      for (const d of enemyExtraDrops(enemyDef(e.id))) expect(r.materials[d.material] ?? 0).toBeGreaterThan(0);
    }
  });
});

describe('Spending all points from a held card', () => {
  it('a Hunter spreads points evenly: one at a time into the reachable skill with the fewest ranks, and never Ascends', () => {
    const g = new Game(veteran(newGame(0)), noCrit);
    g.state.main.trains = 60;
    const points = g.skillPoints('main');
    expect(points).toBeGreaterThan(0);
    expect(g.canAutoLearn('main')).toBe(true);
    // Point by point (same picks as all at once): each goes to a skill with no fewer ranks than any other it could take.
    const tree = g.skillTree('main').filter((n) => n.id !== 'ascend');
    let learned = 0;
    for (;;) {
      const before = new Map(tree.map((n) => [n.id, g.skill('main', n.id)]));
      const open = tree.filter((n) => g.canLearn('main', n.id));
      if (!open.length) break;
      const low = Math.min(...open.map((n) => before.get(n.id)!));
      expect(g.autoLearn('main', 1)).toBe(1);
      const got = tree.find((n) => g.skill('main', n.id) > before.get(n.id)!)!;
      expect(before.get(got.id)).toBe(low);
      learned++;
    }
    expect(learned).toBeGreaterThan(1);
    expect(g.canAutoLearn('main')).toBe(false);
    expect(g.ascended('main')).toBe(false);
    // All at once from scratch ends up the same.
    const h = new Game(veteran(newGame(0)), noCrit);
    h.state.main.trains = 60;
    expect(h.autoLearn('main')).toBe(learned);
    for (const n of tree) expect(h.skill('main', n.id), n.id).toBe(g.skill('main', n.id));
  });

  it('a monster spreads its evolution points evenly, every reachable evolution ranked before any gets a second', () => {
    const g = rich();
    g.state.bestiary.greenSlime.empower = 30;
    g.state.bestiary.greenSlime.kills = 1e6;
    const before = g.evoPoints('greenSlime');
    const bought = g.autoEvolve('greenSlime');
    expect(bought).toBeGreaterThan(0);
    expect(g.evoPoints('greenSlime')).toBeLessThan(before);
    expect(g.canAutoEvolve('greenSlime')).toBe(false);
    // Point by point (the same picks as all at once): each goes to an evolution with no more ranks than any other it could buy.
    const h = rich();
    h.state.bestiary.greenSlime.empower = 30;
    h.state.bestiary.greenSlime.kills = 1e6;
    const tree = h.evoTree('greenSlime');
    let steps = 0;
    for (;;) {
      const prev = new Map(tree.map((n) => [n.id, h.evoRank('greenSlime', n.id)]));
      const open = tree.filter((n) => h.canEvolve('greenSlime', n.id));
      if (!open.length) break;
      const low = Math.min(...open.map((n) => prev.get(n.id)!));
      expect(h.autoEvolve('greenSlime', 1)).toBe(1);
      const got = tree.find((n) => h.evoRank('greenSlime', n.id) > prev.get(n.id)!)!;
      expect(prev.get(got.id)).toBe(low);
      steps++;
    }
    expect(steps).toBe(bought);
    for (const n of tree) expect(h.evoRank('greenSlime', n.id), n.id).toBe(g.evoRank('greenSlime', n.id));
  });
});

describe('Skill tree row gates', () => {
  it('a row stays shut until enough points are spent in its tree: your third row takes 5', () => {
    const g = new Game(veteran(newGame(0)), noCrit);
    g.state.main.trains = 60;
    expect(g.rowGate('main', 2)).toBe(5);
    expect(g.learn('main', 'root')).toBe(true);
    expect(g.learn('main', 'power')).toBe(true);
    expect(g.pointsIn('main')).toBe(2);
    expect(g.nodeReachable('main', 'power2')).toBe(false); // 2/5: its row is still shut
    expect(g.learn('main', 'power2')).toBe(false);
    for (let i = 0; i < 3; i++) g.learn('main', 'power');
    expect(g.pointsIn('main')).toBe(5);
    expect(g.learn('main', 'power2')).toBe(true);
  });

  it("every tree's gates can be met from the rows above them", () => {
    const g = new Game(newGame(0));
    for (const who of ['main', ...HUNTERS.map((h) => h.id)] as const)
      for (const which of ['base', 'ascended'] as const) {
        const nodes = g.skillTree(who, which).filter((n) => n.id !== 'ascend');
        for (const row of new Set(nodes.map((n) => n.row))) {
          const above = nodes.filter((n) => n.row < row).reduce((a, n) => a + n.maxRank * (n.cost ?? 1), 0);
          expect(g.rowGate(who, row, which), `${who} ${which} row ${row}`).toBeLessThanOrEqual(above);
        }
      }
  });
});

describe('Shops', () => {
  it('the DPS counter adds up every Hunter on the battlefield in view', () => {
    const g = rich();
    g.tick(0.01); // starts the live window in this area
    for (let i = 0; i < 6; i++) {
      g.noteDealt('main', 100);
      g.noteDealt('alchemist', 50);
      g.tick(1);
    }
    expect(g.dps).toBeCloseTo(150);
    expect(g.liveDps('main')).toBeCloseTo(100);
  });

  it('big screens zoom the battlefield in a little; phones stay as they are', () => {
    expect(screenZoom(390, 307)).toBe(1); // a phone held upright
    expect(screenZoom(700, 380)).toBe(1); // a phone on its side
    expect(screenZoom(612, 787)).toBeCloseTo((612 / 400) ** 0.75); // an unfolded phone
    expect(screenZoom(1112, 847)).toBeCloseTo((847 / 400) ** 0.75); // a computer
    expect(screenZoom(4000, 2000)).toBe(2); // capped
  });

  it('monsters walk faster in bigger areas (a share of the extra view size)', () => {
    expect(areaWalkMult('forest')).toBe(1);
    expect(areaWalkMult('glade')).toBeCloseTo(1.035);
    expect(areaWalkMult('depths')).toBeCloseTo(1.35);
    expect(areaWalkMult('rift')).toBeCloseTo(1.595);
    const g = rich();
    g.state.areas.depths.unlocked = true;
    g.state.bestiary.gloomcrawler.unlocked = true;
    expect(g.enemyStats('gloomcrawler').speed).toBeCloseTo(g.areaStats('depths').speed * enemyDef('gloomcrawler').speed * 1.35, 5);
  });

  it('boosts: gems for a temporary bonus, as many percent as gems, longer for more; they run down, online and away', () => {
    const g = rich();
    g.state.gems = 0;
    expect(BOOST_TIERS.map((t) => [t.gems, t.minutes])).toEqual([[25, 15], [50, 30], [75, 60], [100, 90]]);
    expect(g.buyBoost('gold', 1)).toBe(false); // no gems
    g.state.gems = 300;
    const gold = g.enemyStats('greenSlime').gold;
    const dmg = g.damage;
    expect(g.buyBoost('gold', 1)).toBe(true);
    expect(g.state.gems).toBe(250);
    expect(g.boostLeft('gold')).toBe(30 * 60);
    expect(g.enemyStats('greenSlime').gold).toBeCloseTo(gold * 1.5);
    expect(g.damage).toBeCloseTo(dmg); // only the boosted kind
    // One boost a kind: another tier waits; the same tier adds its time.
    expect(g.buyBoost('gold', 3)).toBe(false);
    expect(g.buyBoost('gold', 1)).toBe(true);
    expect(g.boostLeft('gold')).toBe(60 * 60);
    expect(g.enemyStats('greenSlime').gold).toBeCloseTo(gold * 1.5);
    // Other kinds run alongside, multiplying on top of upgrades.
    g.state.premium = ['damage1'];
    expect(g.buyBoost('damage', 3)).toBe(true);
    expect(g.damage).toBeCloseTo(dmg * 1.1 * 2);
    g.state.premium = [];
    // Running down while you play, gone at 0.
    g.tick(60 * 60 - 1);
    expect(g.boostLeft('gold')).toBeCloseTo(1);
    g.tick(2);
    expect(g.boostLeft('gold')).toBe(0);
    expect(g.state.boosts.gold).toBeUndefined();
    expect(g.enemyStats('greenSlime').gold).toBeCloseTo(gold);
    // Away: the time away is farmed boosted only while the boost lasted.
    const a = rich();
    a.state.lastSeen = 0;
    const plain = a.applyOffline(2 * 3600 * 1000).gold;
    const b = rich();
    b.state.gems = 100;
    b.buyBoost('gold', 0); // +25% for 15 minutes
    b.state.lastSeen = 0;
    const boosted = b.applyOffline(2 * 3600 * 1000).gold;
    expect(boosted / plain).toBeCloseTo(1 + 0.25 * (15 / 120), 2);
    expect(b.state.boosts.gold).toBeUndefined();
    // Kept through a save, and through a Regression.
    const c = rich();
    c.state.gems = 100;
    c.buyBoost('drops', 2);
    expect(deserialize(serialize(c.state))!.boosts.drops).toEqual({ value: 0.75, left: 3600, full: 3600 });
  });

  it("a boost's share left (its icon) runs from full to nothing, starting over when time is added", () => {
    const g = rich();
    g.state.gems = 1000;
    expect(g.boostShare('gold')).toBe(0);
    g.buyBoost('gold', 1); // 30 minutes
    expect(g.boostShare('gold')).toBe(1);
    g.tick(15 * 60);
    expect(g.boostShare('gold')).toBeCloseTo(0.5);
    g.buyBoost('gold', 1); // 45 minutes in all
    expect(g.boostShare('gold')).toBe(1);
    g.tick(15 * 60);
    expect(g.boostShare('gold')).toBeCloseTo(2 / 3);
    // Kept through a save and time away.
    const back = new Game(deserialize(serialize(g.state))!, noCrit);
    expect(back.boostShare('gold')).toBeCloseTo(2 / 3);
    back.state.lastSeen = 0;
    back.applyOffline(15 * 60 * 1000);
    expect(back.boostShare('gold')).toBeCloseTo(1 / 3);
    // A save from before the full time was kept: the tier's own time, or what's left if that's more.
    const old = JSON.parse(serialize(g.state));
    old.boosts = { gold: { value: 0.5, left: 600 }, damage: { value: 0.5, left: 7200 } };
    const read = deserialize(JSON.stringify(old))!.boosts;
    expect(read.gold).toEqual({ value: 0.5, left: 600, full: 1800 });
    expect(read.damage).toEqual({ value: 0.5, left: 7200, full: 7200 });
  });

  it('training is open from the start', () => {
    const g = new Game(newGame(0), noCrit);
    g.state.gold = 1e9;
    expect(g.train('main')).toBe(true);
  });

  it('training to the max (holding Train on a card) buys every session the gold covers, whatever the ×1/×10 switch says', () => {
    const g = new Game(newGame(0), noCrit);
    g.state.buyAmount = 1;
    g.state.gold = 1e6;
    const p = g.trainPurchase('main', 'max');
    g.state.gold = p.cost;
    expect(p.count).toBeGreaterThan(1);
    expect(g.train('main', 'max')).toBe(true);
    expect(g.state.gold).toBe(0);
    expect(g.training('main').trains).toBe(p.count);
    expect(g.train('main', 'max')).toBe(false);
  });

  it('the Forest Guardian Challenge unlocks at 8,200 Forest kills (any monster); Twigglings cost 250 gold', () => {
    expect(areaDef('forest').mastery).toBe(8_200);
    expect(eventDef('guardian-forest').unlockKills).toBe(8_200);
    expect(enemyUnlockCost(enemyDef('twiggling'))).toBe(250);
  });

  it('training adds damage; levels need more sessions each time and earn skill points', () => {
    const g = new Game(newGame(0), noCrit);
    g.state.gold = 1e9;
    g.state.flags.trainIntro = true;
    expect(g.levelOf('main')).toBe(1);
    const dmg = g.damage;
    expect(g.train('main')).toBe(true);
    expect(g.damage).toBeGreaterThan(dmg);
    g.train('main');
    expect(g.levelInfo('main')).toEqual({ level: 1, into: 2, need: 3 });
    expect(g.skillPoints('main')).toBe(0);
    g.train('main'); // 3 sessions: Lv 2
    expect(g.levelOf('main')).toBe(2);
    expect(g.skillPoints('main')).toBe(1);
    for (let i = 0; i < 3; i++) g.train('main');
    expect(g.levelOf('main')).toBe(2); // Lv 2 → 3 takes 4 sessions
    g.train('main');
    expect(g.levelOf('main')).toBe(3);
    expect(g.trainPurchase('main', 1).cost).toBeGreaterThan(g.trainPurchase('main', 1).cost * 0); // costs gold
    const before = g.trainPurchase('main', 1).cost;
    g.train('main');
    expect(g.trainPurchase('main', 1).cost).toBeGreaterThan(before); // and gets pricier
  });

  it("every Guild Hunter's first tree costs 39 points: complete at Lv 40", () => {
    for (const h of HUNTERS) {
      const cost = SKILL_TREES[h.id].reduce((sum, n) => sum + n.maxRank * (n.cost ?? 1), 0);
      expect(cost, h.id).toBe(39);
      // The capstone is the last node: its cost is what's left after everything else at Lv 40.
    }
  });

  it('Guild Hunter training costs taper past Lv 30: +8.5% per session before, +1% after', () => {
    const base = 10;
    const k = HELPER_TAPER_SESSIONS;
    expect(levelFromTrains(k).level).toBe(HELPER_TAPER_LEVEL);
    const one = (n: number) => helperBulkCost(base, n, 1);
    expect(one(k - 1) / one(k - 2)).toBeCloseTo(HELPER_TRAIN_GROWTH);
    expect(one(k + 1) / one(k)).toBeCloseTo(HELPER_TAPER_GROWTH);
    expect(one(k) / one(k - 1)).toBeCloseTo(HELPER_TRAIN_GROWTH); // no jump at the switch
    // Bulk costs add up session by session, across the switch.
    let sum = 0;
    for (let n = k - 5; n < k + 5; n++) sum += one(n);
    expect(helperBulkCost(base, k - 5, 10) / sum).toBeCloseTo(1, 9);
    // MAX buys as many as the gold covers, within the level cap.
    const ten = helperBulkCost(base, k - 5, 10);
    expect(helperMaxAffordable(base, k - 5, ten, 100)).toBe(10);
    expect(helperMaxAffordable(base, k - 5, ten, 4)).toBe(4);
  });

  it('Ascension: gold node after a full tree (10 points = Lv 50), the curve climbs on from 30 a level, new tree to Lv 100', () => {
    const g = rich();
    g.recruit('alchemist');
    const t = g.state.hunters.alchemist;
    // Training stops at Lv 50 until they ascend.
    t.trains = SESSIONS_TO_ASCEND - 1;
    expect(g.trainPurchase('alchemist', 10).count).toBe(1);
    t.trains = SESSIONS_TO_ASCEND;
    expect(g.levelOf('alchemist')).toBe(ASCEND_LEVEL);
    expect(g.trainPurchase('alchemist', 1).count).toBe(0);
    expect(g.train('alchemist')).toBe(false);
    // Fill the first tree (39 points), leaving 10 for Ascend.
    expect(g.nodeReachable('alchemist', 'ascend')).toBe(false);
    for (const n of SKILL_TREES.alchemist) while (g.skill('alchemist', n.id) < n.maxRank) expect(g.learn('alchemist', n.id)).toBe(true);
    expect(g.skillPoints('alchemist')).toBe(10);
    expect(g.nodeReachable('alchemist', 'ascend')).toBe(true);
    const cost = g.trainPurchase('alchemist', 1);
    expect(g.titleOf('alchemist')).toBe('Alchemist');
    expect(g.learn('alchemist', 'ascend')).toBe(true);
    // Ascended: new title, still Lv 50, 30 sessions to Lv 51 (one more each level after, up to 50 at Lv 70), and the
    // price picks up where it was.
    expect(g.ascended('alchemist')).toBe(true);
    expect(g.titleOf('alchemist')).toBe(hunterDef('alchemist').ascendedTitle);
    expect(g.levelInfo('alchemist')).toEqual({ level: 50, into: 0, need: 30 });
    expect(trainsForLevel(51)).toBe(31);
    expect(trainsForLevel(70)).toBe(50);
    expect(trainsForLevel(90)).toBe(50);
    expect(g.skillPoints('alchemist')).toBe(0);
    const after = g.trainPurchase('alchemist', 1);
    expect(after.count).toBe(1);
    g.state.gold = 1e300;
    g.state.buyAmount = 1;
    expect(g.train('alchemist')).toBe(true);
    expect(g.levelOf('alchemist')).toBe(50);
    t.trains += 29;
    expect(g.levelOf('alchemist')).toBe(51);
    // The price carries on from where it was: the first session after ascending costs what the next one would have.
    const base = helperTrainCost(hunterDef('alchemist'));
    const expected = base * HELPER_TRAIN_GROWTH ** HELPER_TAPER_SESSIONS * HELPER_TAPER_GROWTH ** (SESSIONS_TO_ASCEND - HELPER_TAPER_SESSIONS);
    expect(after.cost / expected).toBeCloseTo(1, 6);
    void cost;
    // The ascended tree is 50 points with its capstone last: at Lv 100 exactly.
    expect(ASCENDED_TREES.alchemist.reduce((sum, n) => sum + n.maxRank * (n.cost ?? 1), 0)).toBe(50);
    t.trains = t.ascendAt! + SESSIONS_AFTER_ASCEND;
    expect(g.levelOf('alchemist')).toBe(MAX_LEVEL);
    expect(g.trainPurchase('alchemist', 1).count).toBe(0);
    expect(g.skillPoints('alchemist')).toBe(50);
    for (const n of ASCENDED_TREES.alchemist) while (g.skill('alchemist', n.id, 'ascended') < n.maxRank) expect(g.learn('alchemist', n.id, 'ascended')).toBe(true);
    expect(g.skillPoints('alchemist')).toBe(0);
    // It survives a save.
    const back = deserialize(serialize(g.state))!;
    expect(back.hunters.alchemist.ascendAt).toBe(t.ascendAt);
    expect(back.hunters.alchemist.skills2).toEqual(t.skills2);
  });

  it('a Hunter whose level fell under the points they had spent (the curve no longer restarts) gets their ascended tree back', () => {
    const s = rich().state;
    const t = s.hunters.alchemist;
    t.recruited = true;
    t.trains = SESSIONS_TO_ASCEND + 400; // Lv 61 on the new curve (30 + 31 + … + 40); Lv 77 on the old restarted one
    t.ascendAt = SESSIONS_TO_ASCEND;
    t.skills = Object.fromEntries(SKILL_TREES.alchemist.map((n) => [n.id, n.maxRank]));
    t.skills.ascend = 1;
    t.skills2 = Object.fromEntries(ASCENDED_TREES.alchemist.slice(0, 6).map((n) => [n.id, n.maxRank]));
    const g = new Game(s, noCrit);
    expect(g.levelOf('alchemist')).toBe(61);
    expect(g.skillPoints('alchemist')).toBeGreaterThanOrEqual(0);
    expect(g.ascended('alchemist')).toBe(true);
    expect(g.skill('alchemist', 'ascend')).toBe(1);
  });

  it("the Slayer: your Hunter's tree runs to Lv 90, Ascend at Lv 100, then the Slayer's tree to Lv 200", () => {
    const g = rich();
    const t = g.state.main;
    expect(g.titleOf('main')).toBe('Hunter');
    // The whole first tree costs 89 points, plus 10 for Ascend: Lv 100.
    expect(SKILL_TREES.main.reduce((sum, n) => sum + n.maxRank * (n.cost ?? 1), 0)).toBe(89);
    expect(SLAYER_TREE.reduce((sum, n) => sum + n.maxRank * (n.cost ?? 1), 0)).toBe(100);
    // Training stops at Lv 100.
    t.trains = MAIN_SESSIONS_TO_ASCEND - 1;
    expect(g.trainPurchase('main', 10).count).toBe(1);
    t.trains = MAIN_SESSIONS_TO_ASCEND;
    expect(g.levelOf('main')).toBe(MAIN_ASCEND_LEVEL);
    expect(g.trainPurchase('main', 1).count).toBe(0);
    expect(g.nodeReachable('main', 'ascend')).toBe(false);
    for (const n of [...SKILL_TREES.main].sort((a, b) => a.row - b.row)) while (g.skill('main', n.id) < n.maxRank) expect(g.learn('main', n.id)).toBe(true);
    expect(g.skillPoints('main')).toBe(10);
    expect(g.learn('main', 'ascend')).toBe(true);
    expect(g.titleOf('main')).toBe('Slayer');
    expect(g.levelInfo('main')).toEqual({ level: 100, into: 0, need: 30 });
    expect(trainsForLevel(101, MAIN_ASCEND_LEVEL)).toBe(31);
    expect(trainsForLevel(120, MAIN_ASCEND_LEVEL)).toBe(50);
    expect(g.trainPurchase('main', 1).count).toBe(1);
    t.trains = t.ascendAt! + MAIN_SESSIONS_AFTER_ASCEND;
    expect(g.levelOf('main')).toBe(MAIN_MAX_LEVEL);
    expect(g.trainPurchase('main', 1).count).toBe(0);
    const dmg = g.damage;
    for (const n of SLAYER_TREE) while (g.skill('main', n.id, 'ascended') < n.maxRank) expect(g.learn('main', n.id, 'ascended')).toBe(true);
    expect(g.skillPoints('main')).toBe(0);
    expect(g.damage).toBeGreaterThan(dmg * 1.5);
    const back = deserialize(serialize(g.state))!;
    expect(back.main.ascendAt).toBe(t.ascendAt);
    expect(back.main.skills2).toEqual(t.skills2);
  });

  it('past Lv 30 training keeps getting pricier at least as fast as it adds damage, and stays finite to the top', () => {
    const k = MAIN_SESSIONS_TO_ASCEND;
    const costStep = mainBulkCost(k, 1) / mainBulkCost(k - 1, 1);
    const dmgStep = (powerDamage(k + 25) / powerDamage(k)) ** (1 / 25);
    expect(costStep).toBeGreaterThanOrEqual(dmgStep);
    expect(Number.isFinite(mainBulkCost(0, MAIN_SESSIONS_TO_ASCEND + MAIN_SESSIONS_AFTER_ASCEND))).toBe(true);
    const base = helperTrainCost(hunterDef('alchemist'));
    expect(Number.isFinite(helperBulkCost(base, 0, SESSIONS_TO_ASCEND + SESSIONS_AFTER_ASCEND))).toBe(true);
  });

  it('skill trees: the root first, then branches; each node needs a point in the one it hangs from', () => {
    const g = rich();
    g.recruit('ranger');
    g.state.main.trains = 2000;
    g.state.hunters.ranger.trains = 100;
    const pts = g.skillPoints('main');
    expect(pts).toBeGreaterThan(5);
    const [dmg, rate, stun, tap, radius, crit] = [g.damage, g.fireRate, g.stunTime(), g.tapDamage, g.tapRadius, g.critChanceOf('main')];
    expect(g.learn('main', 'power')).toBe(false); // needs the root
    expect(g.learn('main', 'root')).toBe(true); // Hunter's Instinct: +5% crit
    expect(g.critChanceOf('main')).toBeCloseTo(crit + 0.05);
    expect(g.learn('main', 'power2')).toBe(false); // Tap Power hangs from Attack Power
    expect(g.learn('main', 'power')).toBe(true);
    expect(g.learn('main', 'power2')).toBe(false); // 2 points in: the third row opens at 5
    for (const k of ['speed', 'recovery', 'recovery', 'power2', 'recovery2']) expect(g.learn('main', k)).toBe(true);
    expect(g.skillPoints('main')).toBe(pts - 7);
    expect(g.damage).toBeCloseTo(dmg * 1.2);
    expect(g.fireRate).toBeCloseTo(rate * 1.05);
    expect(g.stunTime()).toBeLessThan(stun);
    expect(g.tapDamage).toBeGreaterThan(tap * 1.1);
    expect(g.tapRadius).toBeGreaterThan(radius);
    expect(g.learn('main', 'capstone')).toBe(false); // Apex Hunter closes the first diamond
    expect(g.learn('main', 'flameTap')).toBe(false); // its row opens at 10 points
    for (const k of ['power', 'power', 'power']) g.learn('main', k);
    expect(g.learn('main', 'flameTap')).toBe(true);
    expect(g.learn('main', 'wideTaps')).toBe(false); // its row opens at 15 points
    for (const k of ['speed', 'speed', 'speed', 'speed']) g.learn('main', k);
    for (const k of ['wideTaps', 'wideTaps', 'earthTap']) expect(g.learn('main', k)).toBe(true); // they hang from Flame Burst
    expect(g.learn('main', 'wideTaps')).toBe(false); // 2 ranks
    expect(g.learn('main', 'venomTap')).toBe(false); // hangs from Frost Nova
    expect(g.learn('main', 'recovery')).toBe(true);
    expect(g.learn('main', 'capstone')).toBe(false); // 19 points: its row opens at 20
    expect(g.learn('main', 'eagleEye')).toBe(true);
    expect(g.learn('main', 'capstone')).toBe(true); // reachable from any one of the row above, at 20 points
    expect(g.learn('main', 'thunderTap')).toBe(false); // the second diamond's wings come later
    // Every Hunter has their own tree, shaped around what they do: Galladair's pierces and splits his arrows.
    const ranger = g.skillTree('ranger').map((n) => n.id);
    expect(ranger[0]).toBe('root');
    expect(ranger.slice(-2)).toEqual(['capstone', 'ascend']);
    expect(ranger).toContain('splitShot');
    expect(ranger).toContain('piercing');
    expect(g.skillTree('glimmer').map((n) => n.id)).toContain('quickCast');
    expect(g.skillTree('ranger').find((n) => n.id === 'beastBane')!.name).toBe('Beast Bane');
    const vsBeast = g.shotDamage('ranger', 'beast');
    g.learn('ranger', 'root');
    for (let i = 0; i < 4; i++) g.learn('ranger', 'power');
    expect(g.learn('ranger', 'beastBane')).toBe(true);
    expect(g.shotDamage('ranger', 'beast')).toBeGreaterThan(vsBeast * 1.1);
    // Out of points: nothing more to learn.
    g.state.main.skills.speed = 10;
    g.state.main.skills.power = 10;
    g.state.main.skills.recovery = 5;
    g.state.main.skills.might = 100;
    expect(g.skillPoints('main')).toBeLessThanOrEqual(0);
    expect(g.learn('main', 'speed2')).toBe(false);
  });

  it('skills respect their max level', () => {
    const g = rich();
    g.state.main.trains = 5000;
    g.learn('main', 'root');
    for (let i = 0; i < 30; i++) g.learn('main', 'speed');
    expect(g.skill('main', 'speed')).toBe(5);
  });

  it('Upgrades have rarities; the area Idols are gone, and a save that crafted one gets back every star it cost', () => {
    for (const it of ITEMS) expect(Object.keys(RARITIES)).toContain(it.rarity);
    expect(ITEMS.some((it) => /Idol$/.test(it.id))).toBe(false);
    const old = JSON.parse(serialize(newGame(0)));
    old.items.forestIdol = 2;
    old.items.groveIdol = 1;
    const s2 = deserialize(JSON.stringify(old))!;
    const back = (m: MaterialId) => s2.materials[m] - (newGame(0).materials[m] ?? 0);
    expect(back('goo')).toBe(10_000 * (IDOL_DROP_STEPS[0] + IDOL_DROP_STEPS[1]));
    expect(back('spore')).toBe(500_000);
    expect(back('topaz')).toBe(120 * IDOL_ORE_STEPS[0]);
    expect('forestIdol' in s2.items).toBe(false);
  });

  it("gold monsters: 1 in 10,000, more with each level of the monster's Empower and with gold-finding Lenses worn in the area", () => {
    const g = new Game(newGame(0), noCrit);
    expect(g.goldenChance('forest', 'greenSlime')).toBeCloseTo(1 / GOLDEN_ODDS);
    g.state.bestiary.greenSlime.empower = 10 * EMPOWER_SESSIONS_PER_LEVEL;
    expect(g.goldenChance('forest', 'greenSlime')).toBeCloseTo((1 + 10 * GOLDEN_PER_EMPOWER_LEVEL) / GOLDEN_ODDS);
    expect(g.goldenChance('forest', 'wolf')).toBeCloseTo(1 / GOLDEN_ODDS); // only that monster
    g.state.inventory.push({ uid: 77, base: 'eagleEye', stars: 1, invested: { gold: 0, mats: {} } } as never);
    (g.state.equipment.main ??= [null, null, null])[2] = 77;
    expect(g.goldenChance('forest', 'wolf')).toBeCloseTo((1 + gearDef('eagleEye').golden!) / GOLDEN_ODDS);
    expect(g.goldenChance('glade', 'pixie')).toBeCloseTo(1 / GOLDEN_ODDS); // not where the wearer is
  });

  it('golems are rare: each spawns far less often than its area\'s first monster', () => {
    const golems = ENEMIES.filter(isGolem);
    expect(golems.length).toBe(10);
    for (const gd of golems) expect(gd.spawn).toBeLessThanOrEqual(0.05);
  });

  it('drop chances past 100% drop several: each 100% is guaranteed, the rest is a chance of one more', () => {
    expect(dropsFrom(0.5, 0.4)).toBe(1);
    expect(dropsFrom(0.5, 0.6)).toBe(0);
    expect(dropsFrom(1.5, 0.4)).toBe(2);
    expect(dropsFrom(1.5, 0.6)).toBe(1);
    expect(dropsFrom(3.5, 0.49)).toBe(4);
    expect(dropsFrom(3.5, 0.99)).toBe(3);
    expect(dropsFrom(2, 0.999)).toBe(2);
  });

  it('a new recruit joins you in your current area (if there is room)', () => {
    const g = rich();
    g.state.areas.graveyard.unlocked = true;
    g.state.area = 'graveyard';
    for (const h of ['alchemist', 'ranger'] as const) g.state.hunters[h].recruited = false;
    g.state.stats.guardians = 99;
    g.recruit('alchemist');
    expect(g.state.hunters.alchemist.station).toBe('graveyard');
  });

  it("crafting spends materials; the Upgrades are crafted once (Energy Potions and the like), never Hunters' stats", () => {
    const g = rich();
    g.recruit('alchemist');
    const cost = itemCost(itemDef('pixiePotion'), 0);
    for (const [m, n] of Object.entries(cost)) g.state.materials[m as keyof typeof g.state.materials] = n!;
    const helperDmg = g.shotDamage('alchemist');
    const rate = g.shooterRate('alchemist');
    expect(g.craft('pixiePotion')).toBe(true);
    expect(g.state.materials.dust).toBe(0);
    expect(g.shotDamage('alchemist')).toBe(helperDmg);
    expect(g.shooterRate('alchemist')).toBe(rate);
    expect(ITEMS.every((it) => it.once)).toBe(true);
    for (const id of ['whetstone', 'gloves', 'splitbow', 'bonemail', 'lance', 'lantern', 'graveWhetstone', 'batwingGloves', 'engine', 'lure', 'pouch', 'idol', 'forestIdol'])
      expect(ITEMS.some((it) => it.id === id)).toBe(false);
  });

  it("a standing Totem brings an old area's monsters up to the newest area's health and gold", () => {
    const g = rich();
    for (const a of ['glade', 'graveyard', 'crypt'] as const) g.state.areas[a].unlocked = true;
    for (const e of ENEMIES.filter((x) => !x.guardianOnly && ['forest', 'glade', 'crypt'].includes(x.area))) g.state.bestiary[e.id].unlocked = true;
    // Old monsters at high levels, a few levels on the newest area's.
    for (const e of areaEnemies('forest')) g.state.bestiary[e.id].empower = 100;
    for (const e of areaEnemies('crypt')) g.state.bestiary[e.id].empower = 10;
    // All the health and gold an area's monsters bring a second.
    const flow = (area: AreaId, k: 'hp' | 'gold') => g.roster(area).reduce((t, e) => t + e.spawnRate * e[k], 0);
    const was = { hp: flow('forest', 'hp'), gold: flow('forest', 'gold') };
    const wall = g.guardianHpIn('forest');
    const unlock = g.unlockCostOf(areaEnemies('forest')[1].id);
    // Nothing without the Totem; crafting it takes its Guardian's spoils and its monsters' drops.
    const charge = (area: AreaId, wins = 1) => (g as unknown as { chargeTotem(a: AreaId, n: number): void }).chargeTotem(area, wins);
    charge('forest');
    expect(g.totemCharge('forest')).toBe(0);
    expect(g.raiseTotem('forest')).toBe(false);
    for (const [m, n] of Object.entries(itemCost(itemDef('forestTotem'), 0))) g.state.materials[m as MaterialId] = n!;
    expect(g.craft('forestTotem')).toBe(true);
    expect(flow('forest', 'hp')).toBeCloseTo(was.hp);
    // Crafted, it still has to be charged: by its Guardian.
    expect(g.raiseTotem('forest')).toBe(false);
    charge('forest');
    expect(g.totemCharge('forest')).toBe(TOTEM_WIN_SEC);
    const sig = g.sampleSig('forest', ['main']);
    expect(g.raiseTotem('forest')).toBe(true);
    expect(g.sampleSig('forest', ['main'])).not.toBe(sig);
    expect(flow('forest', 'hp') / flow('crypt', 'hp')).toBeCloseTo(1, 5);
    // (Its areas' own perks aside, the gold matches as well.)
    expect(flow('forest', 'gold') / g.areaPerk('forest').gold / (flow('crypt', 'gold') / g.areaPerk('crypt').gold)).toBeCloseTo(1, 5);
    // The Guardian, the monsters' prices and what they drop stay the area's own.
    expect(g.guardianHpIn('forest')).toBe(wall);
    expect(g.unlockCostOf(areaEnemies('forest')[1].id)).toBe(unlock);
    expect(g.roster('forest').every((e) => enemyDef(e.id).material === e.material)).toBe(true);
    // The newest area's monsters grow: so do the raised ones.
    const before = flow('forest', 'gold');
    for (const e of areaEnemies('crypt')) g.state.bestiary[e.id].empower = 40;
    expect(flow('forest', 'gold')).toBeGreaterThan(before * 2);
    // One at a time: raising another takes the first down, which keeps its charge.
    g.tick(60);
    const left = g.totemCharge('forest');
    expect(left).toBeCloseTo(TOTEM_WIN_SEC - 60);
    g.state.items.gladeTotem = 1;
    charge('glade', 99);
    expect(g.totemCharge('glade')).toBe(TOTEM_MAX_SEC);
    expect(g.raiseTotem('glade')).toBe(true);
    expect(g.state.totem?.area).toBe('glade');
    expect(flow('forest', 'hp')).toBeCloseTo(was.hp);
    g.tick(60);
    expect(g.totemCharge('forest')).toBe(left);
    // It's all saved, and starts over with a Regression.
    const saved = deserialize(serialize(g.state))!;
    expect(saved.totem?.area).toBe('glade');
    expect(saved.totemCharge).toEqual(g.state.totemCharge);
    const fresh = regress(g.state, 0).state;
    expect([fresh.totem, fresh.totemCharge, fresh.items.gladeTotem]).toEqual([null, {}, 0]);
    // Not in your newest area, and not where you're fighting while an event runs there.
    g.state.items.cryptTotem = 1;
    charge('crypt');
    expect(g.canRaiseTotem('crypt')).toBe(false);
    expect(g.takeDownTotem()).toBe(true);
    g.state.area = 'forest';
    (g as unknown as { activeEvent: object | null }).activeEvent = { id: 'slimeSwarm' };
    expect(g.canRaiseTotem('forest')).toBe(false);
    expect(g.canRaiseTotem('glade')).toBe(true);
    (g as unknown as { activeEvent: object | null }).activeEvent = null;
    // Doing you no good (it's in your best area), its time runs all the same.
    g.state.totem = { area: 'crypt' };
    g.tick(1);
    expect(g.areaBoost('crypt')).toEqual({ hp: 1, gold: 1 });
    expect(g.totemCharge('crypt')).toBeCloseTo(TOTEM_WIN_SEC - 1);
    expect(g.takeDownTotem()).toBe(true);
    // Its charge spent, it's gone (another has to be crafted, then charged), and what was measured there before counts again.
    const sample = { group: ['main' as const], sig: 'x', seconds: 100, kills: { greenSlime: 200 }, gold: 1000, materials: { goo: 50 }, stuns: {}, down: {}, hunterKills: { main: 200 } };
    g.state.samples.forest = sample;
    expect(g.raiseTotem('forest')).toBe(true);
    expect(g.state.samples.forest).toBeUndefined();
    const seen: string[] = [];
    g.on((e) => e.type === 'totem' && seen.push(`${e.area} ${e.up} ${e.spent}`));
    g.state.totemCharge.forest = 5;
    g.tick(4);
    expect(g.totemUp('forest')).toBe(true);
    g.tick(2);
    expect(g.state.totem).toBeNull();
    expect(seen).toEqual(['forest false true']);
    expect(g.ownsTotem('forest')).toBe(false);
    charge('forest');
    expect(g.totemCharge('forest')).toBe(0);
    expect(g.canRaiseTotem('forest')).toBe(false);
    for (const [m, n] of Object.entries(itemCost(itemDef('forestTotem'), 0))) g.state.materials[m as MaterialId] = n!;
    expect(g.craft('forestTotem')).toBe(true);
    expect(g.canRaiseTotem('forest')).toBe(false);
    expect(g.state.samples.forest).toEqual(sample);
  });

  it("beating an area's Guardian charges its Totem, not another area's", () => {
    const g = rich();
    g.state.items.forestTotem = 1;
    g.state.items.gladeTotem = 1;
    g.state.areas.forest.kills = 1e9;
    expect(g.challengeGuardian()).toBe(true);
    g.registerKill('kingSlime', true);
    expect(g.totemCharge('forest')).toBe(TOTEM_WIN_SEC);
    expect(g.totemCharge('glade')).toBe(0);
  });

  it('away, a Totem stands until its charge is spent: the rest of the time pays as usual', () => {
    const away = (charge: number) => {
      const g = rich();
      g.state.areas.glade.unlocked = true;
      g.state.areas.graveyard.unlocked = true;
      g.state.items.forestTotem = 1;
      g.state.totemCharge.forest = charge;
      if (charge) expect(g.raiseTotem('forest')).toBe(true);
      const { gold, totem } = g.applyOffline(g.state.lastSeen + 2 * 3600_000);
      return { g, gold, totem };
    };
    const [none, half, full] = [0, 3600, 7200 + 60].map(away);
    expect(full.gold).toBeGreaterThan(none.gold * 1.5);
    expect(half.gold / ((none.gold + full.gold) / 2)).toBeCloseTo(1, 1);
    expect(half.g.state.totem).toBeNull();
    expect(half.g.totemCharge('forest')).toBe(0);
    expect(half.g.ownsTotem('forest')).toBe(false);
    expect([none.totem, half.totem, full.totem]).toEqual([undefined, 'forest', undefined]);
    // Its time is real time: past the offline limit it runs down (and out) too.
    const late = (hours: number) => {
      const g = rich();
      g.state.areas.glade.unlocked = true;
      g.state.items.forestTotem = 1;
      g.state.totemCharge.forest = TOTEM_MAX_SEC;
      g.raiseTotem('forest');
      const { seconds, totem } = g.applyOffline(g.state.lastSeen + hours * 3600_000);
      expect(seconds).toBeLessThan(hours * 3600);
      return { left: g.totemCharge('forest'), totem };
    };
    expect(late(10).left).toBeCloseTo(TOTEM_MAX_SEC - 10 * 3600);
    expect(late(13)).toEqual({ left: 0, totem: 'forest' });
    expect(full.g.totemUp('forest')).toBe(true);
    expect(full.g.totemCharge('forest')).toBeCloseTo(60);
  });

  it('every area but the Void Rift has a Totem, made of its own Guardian and monster materials, and an Unbound one', () => {
    expect([totemId('rift'), totemId('rift', true)]).toEqual([null, null]);
    for (const a of AREAS.filter((x) => x.id !== 'rift')) {
      const it = itemDef(totemId(a.id)!);
      expect(it.raises).toBe(a.id);
      expect(existsSync(`public/icons/${it.sprite}.png`), it.id).toBe(true);
      const own = new Set(ENEMIES.filter((e) => e.area === a.id).flatMap((e) => enemyDrops(e)));
      for (const m of Object.keys(it.recipe)) expect(own.has(m as MaterialId), `${it.id}: ${m}`).toBe(true);
      expect(Object.keys(it.recipe)[0]).toBe(enemyDef(GUARDIAN_ENEMY[a.id]).material);
      const ub = itemDef(totemId(a.id, true)!);
      expect([ub.raises, ub.unboundOf, ub.name, ub.sprite]).toEqual([a.id, it.id, it.name, it.sprite]);
      expect(Object.keys(ub.recipe)).toEqual(Object.keys(it.recipe).map((m) => unboundId(m)));
      // A few 5★ Unbound pieces' worth of what its monsters drop (at the areas' own rarities).
      for (const [m, n] of Object.entries(ub.recipe)) if (n > 30) expect(n, `${ub.id}: ${m}`).toBeGreaterThan(1e9);
    }
  });

  it('an original Totem never copies an Unbound area; an Unbound Totem raises one Unbound area to the best of them', () => {
    const s = rich().state;
    for (const a of ['glade', 'graveyard', 'crypt', 'depths'] as const) s.areas[a].unlocked = true;
    for (const e of ENEMIES) if (!e.guardianOnly && s.areas[e.area].unlocked) s.bestiary[e.id].unlocked = true;
    s.items.forestTotem = 1;
    s.totemCharge.forest = 100;
    s.regression.tree['unbound-glade'] = 1;
    let g = new Game(s);
    const flow = (area: AreaId, k: 'hp' | 'gold') => g.roster(area).reduce((t, e) => t + e.spawnRate * e[k], 0) / (k === 'gold' ? g.areaPerk(area).gold : 1);
    // The Unbound Grove pays far more than anywhere, but the Woods' Totem goes by the Depths.
    expect(flow('glade', 'gold')).toBeGreaterThan(flow('depths', 'gold') * 100);
    expect(g.totemTop('forest')).toBe('depths');
    expect(g.raiseTotem('forest')).toBe(true);
    for (const k of ['hp', 'gold'] as const) expect(flow('forest', k) / flow('depths', k)).toBeCloseTo(1, 5);
    // One Unbound area: nothing to raise it to, so its Totem isn't on offer, and neither is its original's.
    expect([g.itemOffered('gladeTotem'), g.itemOffered('u_gladeTotem'), g.itemOffered('u_forestTotem'), g.itemOffered('forestTotem')]).toEqual([false, false, false, true]);
    // The Woods turned Unbound: its Totem is gone, and it takes an Unbound one, charged by its Unbound Guardian.
    s.regression.shards = 1e30;
    for (const n of REGRESSION_TREE) if (!n.area && !n.soon) s.regression.tree[n.id] ??= 1;
    g = new Game(s);
    expect(g.buyReg('unbound-forest')).toBe(true);
    expect([s.items.forestTotem, s.totem, s.totemCharge.forest]).toEqual([0, null, undefined]);
    expect([g.itemOffered('forestTotem'), g.itemOffered('u_forestTotem')]).toEqual([false, true]);
    for (const [m, n] of Object.entries(itemCost(itemDef('u_forestTotem'), 0))) s.materials[m as MaterialId] = n!;
    expect(g.craft('u_forestTotem')).toBe(true);
    s.area = 'forest';
    s.areas.forest.kills = 1e12;
    s.energy = 5;
    expect(g.challengeGuardian()).toBe(true);
    g.registerKill('kingSlime', true);
    expect(g.totemCharge('forest')).toBeGreaterThanOrEqual(TOTEM_WIN_SEC);
    expect(g.raiseTotem('forest')).toBe(true);
    for (const k of ['hp', 'gold'] as const) expect(flow('forest', k) / flow('glade', k)).toBeCloseTo(1, 5);
    // Like everything Unbound, it lasts through a Regression, down but with its charge; and through a save.
    const left = g.totemCharge('forest');
    const next = regress(s, 1).state;
    expect([next.items.u_forestTotem, next.totemCharge.forest, next.totem]).toEqual([1, left, null]);
    expect(deserialize(serialize(s))!.items.u_forestTotem).toBe(1);
  });

  it('swarms and minigames pay in offline gains once those are worth more', () => {
    const own = (g: Game, id: string) => (g.state.regression.tree[id] = 1);
    const mk = (...nodes: string[]) => {
      const g = rich();
      for (const h of HUNTERS) g.state.hunters[h.id].recruited = true;
      g.state.areas.forest.kills = 1e9;
      for (const e of ENEMIES) g.state.bestiary[e.id].kills = 1e9;
      for (const n of nodes) own(g, n);
      return new Game(g.state);
    };
    // Without an offline node: a minigame's pay is what it was, and a swarm's only what it drops.
    const plain = mk();
    expect(plain.minigameReward('huntingPractice', 30)).toEqual({ gold: expect.any(Number) });
    expect(plain.swarmAway).toBe(0);
    const swarm = (g: Game) => {
      const paid: Array<{ away: number; gold: number; materials: object }> = [];
      g.on((e) => e.type === 'swarmPaid' && paid.push(e));
      g.state.energy = 5;
      expect(g.startEvent('slimeSwarm')).toBe(true);
      const gold = g.state.gold;
      for (let t = 0; t < 61; t++) g.tick(1);
      return { paid, gold: g.state.gold - gold };
    };
    expect(swarm(plain).paid).toEqual([]);
    // With them: as much as being away that long (the bonus in full), gold and materials.
    const g = mk('dreamHunt', 'lucidDreams', 'eternalSleep');
    const hour = mk('dreamHunt', 'lucidDreams', 'eternalSleep');
    const away = hour.applyOffline(hour.state.lastSeen + 3600_000);
    const r = g.minigameReward('huntingPractice', 30);
    expect(r.away).toBe(MINIGAME_AWAY);
    expect(r.gold / (away.gold / 3)).toBeCloseTo(1, 1);
    const [gold, goo, energy] = [g.state.gold, g.state.materials.goo, g.state.energy];
    expect(g.startEvent('huntingPractice')).toBe(true);
    const pay = g.finishMinigame('huntingPractice', 30);
    expect(g.state.gold - gold).toBeCloseTo(pay.gold, -3);
    expect(pay.gold / r.gold).toBeCloseTo(1, 1);
    expect(pay.materials!.goo).toBeGreaterThan(0);
    expect(g.state.materials.goo - goo).toBe(pay.materials!.goo);
    expect(g.state.energy).toBe(energy); // (the day's free play)
    // Expert plays pay for three times as long.
    expect(g.minigameReward('huntingPractice', 30, true).away).toBe(MINIGAME_AWAY * EXPERT_MULT);
    const s = swarm(g);
    expect(s.paid).toHaveLength(1);
    expect(s.paid[0].away).toBe(SWARM_AWAY);
    expect(s.paid[0].gold / away.gold).toBeGreaterThan(0.2);
    expect(Object.keys(s.paid[0].materials).length).toBeGreaterThan(0);
  });

  it("an Upgrade's material that only drops Unbound any more is paid with its Unbound copy", () => {
    const s = newGame(0);
    s.regression.tree['unbound-forest'] = 1;
    s.regression.tree['unbound-glade'] = 1;
    const g = new Game(s);
    for (const m of Object.keys(s.materials) as MaterialId[]) s.materials[m] = 0;
    expect(Object.keys(g.itemCostNow('pixiePotion'))).toEqual(expect.arrayContaining([unboundId('regalEssence'), unboundId('dust')]));
    for (const [m, n] of Object.entries(g.itemCostNow('pixiePotion'))) s.materials[m as MaterialId] = n!;
    expect(g.craft('pixiePotion')).toBe(true);
    // Another area's, or one you still have enough of, is paid as ever.
    expect(Object.keys(g.itemCostNow('bonePotion'))).toContain('bone');
    s.materials.goo = 1e6;
    expect(Object.keys(g.itemCostNow('forestTotem'))).toContain('goo');
  });

  it('Recovery Speed shortens stuns', () => {
    const g = new Game(veteran(newGame(0)), noCrit);
    const base = g.stunTime();
    g.state.main.skills.recovery = 10;
    expect(g.stunTime()).toBeLessThan(base * 0.6);
    expect(g.stunTime(true)).toBeGreaterThan(g.stunTime());
  });

});

describe('Equipment', () => {
  it('gear progression: more items each area; a few simple accessories in the Woods, firearms in the Depths', () => {
    const inArea = (i: number) => GEAR.filter((g) => !g.starter && gearArea(g) === i);
    const counts = AREAS.map((_, i) => inArea(i + 1).length);
    expect(counts[0]).toBeGreaterThanOrEqual(15);
    expect(counts[0]).toBeLessThanOrEqual(28); // (three of them potions)
    // Each area has at least as many items as the one before (players stay longer in later areas).
    for (let i = 1; i < counts.length; i++) expect(counts[i]).toBeGreaterThanOrEqual(counts[i - 1]);
    // The Woods: melee, bows, two wands, armor and a few plain accessories (no abilities but its potions and the boots' dodge); no robes, no firearms.
    const woods = inArea(1);
    expect(woods.filter((g) => g.kind === 'magic').map((g) => g.weaponClass)).toEqual(['wand', 'wand']);
    expect(woods.some((g) => g.armorType === 'robe')).toBe(false);
    expect(woods.filter((g) => g.kind === 'accessory' && g.effect && g.effect.kind !== 'potion' && g.accType !== 'boots')).toEqual([]);
    // Firearms start in the Shadowy Depths (5).
    expect(Math.min(...GEAR.filter((g) => ['pistol', 'rifle', 'repeater'].includes(g.weaponClass ?? '')).map(gearArea))).toBe(5);
    // Catalog items land in the area they're listed under, with materials that exist, and ids are unique.
    for (const c of GEAR_CATALOG) {
      expect(AREAS[gearArea(gearDef(c.id)) - 1].id, c.id).toBe(c.area);
      for (const m of Object.keys(c.recipe)) expect(MATERIALS.some((x) => x.id === m), `${c.id}: ${m}`).toBe(true);
    }
    expect(new Set(GEAR.map((g) => g.id)).size).toBe(GEAR.length);
  });

  /** A game with plenty of materials and some Hunters recruited. */
  const stocked = () => {
    const s = newGame(0);
    s.gold = 1e15;
    for (const m of Object.keys(s.materials) as Array<keyof typeof s.materials>) s.materials[m] = 1e6;
    for (const a of ['graveyard', 'caves'] as const) s.areas[a].unlocked = true;
    const g = new Game(veteran(s), noCrit);
    for (const id of ['glimmer', 'lance', 'wilhelm', 'ranger'] as const) g.recruit(id);
    unkit(g, 'glimmer', 'lance', 'wilhelm', 'ranger');
    return g;
  };

  it('crafting puts a level-1 piece in the inventory and spends materials; upgrading raises it', () => {
    const g = stocked();
    const twig = g.state.materials.twig;
    const bow = g.craftGear('forestBow')!;
    expect(bow.stars).toBe(1);
    expect(g.state.inventory).toHaveLength(1);
    expect(g.state.materials.twig).toBeLessThan(twig);
    expect(g.upgradeGear(bow.uid)).toBe(true);
    expect(g.gearItem(bow.uid)!.stars).toBe(2);
    const poor = new Game(newGame(0), noCrit);
    expect(poor.craftGear('forestBow')).toBeNull();
  });

  it('every Hunter has armor; Lance melee, Wilhelm two weapons and an accessory, Glimmer a magic weapon', () => {
    const g = stocked();
    const kinds = (who: Parameters<Game['slotsOf']>[0]) => g.slotsOf(who).map((sl) => sl.kind);
    expect(kinds('main')).toEqual(['weapon', 'armor', 'accessory']);
    expect(kinds('ranger')).toEqual(['weapon', 'armor', 'accessory']);
    expect(kinds('lance')).toEqual(['melee', 'armor', 'accessory']);
    expect(kinds('wilhelm')).toEqual(['weapon', 'weapon', 'armor', 'accessory']);
    expect(kinds('glimmer')).toEqual(['magic', 'armor', 'accessory']);
    for (const h of ['main', 'glimmer', 'lance', 'wilhelm', 'ranger'] as const) expect(kinds(h)).toContain('armor');
  });

  it('Reginald the Artificer: every Hunter in his area uses their gear a star better, a 5★ piece as if 6★', () => {
    expect(hunterDef('alchemist')).toMatchObject({ name: 'Andrejz', title: 'Alchemist' });
    expect(hunterDef('artificer')).toMatchObject({ name: 'Reginald', title: 'Artificer', area: 'cliffs', tinker: 1 });
    const g = stocked();
    // He takes any weapon.
    expect(g.slotsOf('artificer')[0].accepts).toEqual(['weapon', 'magic', 'melee']);
    const bow = g.craftGear('forestBow')!;
    bow.stars = MAX_STARS;
    g.equip('main', 0, bow.uid);
    const hit = g.weaponHitOf('main');
    const rate = g.gear('main').rate;
    expect(g.tinkerFor('main')).toBe(0);
    // Recruited, but stationed somewhere else: no help here.
    g.state.hunters.artificer.recruited = true;
    g.state.areas.glade.unlocked = true;
    g.state.hunters.artificer.station = 'glade';
    expect(g.tinkerFor('main')).toBe(0);
    // Stationed with you: your 5★ bow works as a 6★ one.
    g.state.hunters.artificer.station = g.area;
    expect(g.tinkerFor('main')).toBe(1);
    expect(g.effStars(bow, 'main')).toBe(MAX_STARS + 1);
    expect(g.weaponHitOf('main')).toBeCloseTo((hit * WEAPON_HIT_POWER[MAX_STARS + 1]) / WEAPON_HIT_POWER[MAX_STARS]);
    expect(WEAPON_HIT_POWER[MAX_STARS + 1]).toBeGreaterThan(WEAPON_HIT_POWER[MAX_STARS]);
    if (rate) expect(g.gear('main').rate).toBeCloseTo((rate * GEAR_STAR_POWER[MAX_STARS + 1]) / GEAR_STAR_POWER[MAX_STARS]);
    // A lower piece just counts one star higher; the piece itself doesn't change.
    bow.stars = 2;
    expect(g.effStars(bow, 'main')).toBe(3);
    expect(bow.stars).toBe(2);
    // Guild Hunters stationed with him are tuned too, and so is he.
    g.state.hunters.ranger.recruited = true;
    g.state.hunters.ranger.station = g.area;
    expect(g.tinkerFor('ranger')).toBe(1);
    expect(g.tinkerFor('artificer')).toBe(1);
  });

  it('gear only fits matching slots, and moves between Hunters instead of being shared', () => {
    const g = stocked();
    const bow = g.craftGear('forestBow')!;
    const spear = g.craftGear('ironSpear')!;
    expect(g.equip('lance', 0, bow.uid)).toBe(false); // Lance's first slot is melee
    expect(g.equip('lance', 0, spear.uid)).toBe(true);
    expect(g.equip('main', 0, bow.uid)).toBe(true);
    expect(g.equip('ranger', 0, bow.uid)).toBe(true);
    expect(g.equipped('main')[0]).toBeNull(); // moved to Galladair
    expect(g.wearerOf(bow.uid)).toEqual({ who: 'ranger', slot: 0 });
    expect(g.equip('thief', 1, null)).toBe(false); // not recruited
  });

  it('gear changes combat stats', () => {
    const g = stocked();
    const dmg = g.damage;
    const bow = g.craftGear('forestBow')!;
    g.equip('main', 0, bow.uid);
    // Every hit starts from the weapon's own damage (bare-handed: 1).
    expect(g.damage).toBeCloseTo(dmg * weaponHit(gearDef('forestBow'), 1));
    expect(weaponHit(gearDef('forestBow'), 1)).toBeGreaterThan(weaponHit(gearDef('shortBow'), 1)); // crafted beats starting gear
    const stun = g.stunTime();
    const vest = g.craftGear('boneArmor')!;
    g.equip('main', 1, vest.uid);
    expect(g.stunTime()).toBeLessThan(stun);
    const lens = g.craftGear('hawkeyeLens')!;
    const range = g.shooterRange('main');
    g.equip('main', 2, lens.uid);
    expect(g.shooterRange('main')).toBeCloseTo(range + gearTotals(gearDef('hawkeyeLens'), 1).range!);
  });

  it('magic weapons: Glimmer takes only magic, Andrejz takes ranged or magic, nobody else takes magic', () => {
    const g = stocked();
    g.recruit('alchemist');
    const wand = g.craftGear('slimeWand')!;
    const bow = g.craftGear('forestBow')!;
    expect(g.equip('glimmer', 0, bow.uid)).toBe(false);
    expect(g.equip('glimmer', 0, wand.uid)).toBe(true);
    expect(g.equip('alchemist', 0, bow.uid)).toBe(true);
    expect(g.equip('alchemist', 0, wand.uid)).toBe(true); // moves from Glimmer
    expect(g.equip('main', 0, wand.uid)).toBe(true); // your Hunter's weapon slot takes any weapon
    g.equip('alchemist', 0, wand.uid);
    expect(g.equip('ranger', 0, wand.uid)).toBe(false);
    expect(g.equip('lance', 0, wand.uid)).toBe(false);
  });

  it("a spellcaster's weapon damage powers their special; its attack speed doesn't widen it, area gear does", () => {
    const g = stocked();
    const dmg = g.shotDamage('glimmer') * g.specialDamageMult('glimmer');
    const r = g.specialRadius('glimmer');
    const dps = g.dpsOf('glimmer');
    const staff = g.craftGear('soulfireStaff')!; // its base damage, +15% rate
    g.equip('glimmer', 0, staff.uid);
    // (Unarmed she strikes once a second at pace 1; a staff's special takes its pace.)
    expect(g.shotDamage('glimmer') * g.specialDamageMult('glimmer')).toBeCloseTo(dmg * weaponHit(gearDef('soulfireStaff'), 1) * g.weaponPace('glimmer'));
    expect(g.specialRadius('glimmer')).toBeCloseTo(r);
    expect(g.dpsOf('glimmer')).toBeGreaterThan(dps * 1.5);
    // Area gear widens it, and Hunters without a special have none.
    const orb = g.craftGear('emberOrb')!;
    g.equip('glimmer', 2, orb.uid);
    expect(g.specialRadius('glimmer')).toBeCloseTo(r * (1 + gearTotals(gearDef('emberOrb'), 1).radius!));
    expect(g.specialCooldown('bard')).toBeNull();
    expect(g.specialDamageMult('bard')).toBe(0);
  });

  it("damage types: a Hunter deals their weapon's type, or Physical without one; specials keep their own", () => {
    const g = stocked();
    g.recruit('alchemist');
    expect(g.damageTypeOf('main')).toBe('physical');
    expect(g.damageTypeOf('glimmer')).toBe('physical');
    expect(g.damageTypeOf('alchemist')).toBe('physical');
    expect(g.damageTypeOf('alchemist', 'long', true)).toBe('poison'); // potions stay poison
    const staff = g.craftGear('voidScepter')!;
    g.equip('glimmer', 0, staff.uid);
    expect(g.damageTypeOf('glimmer')).toBe('void');
    expect(g.damageTypeOf('glimmer', 'long', true)).toBe('fire'); // fireballs stay fire
    const rifle = g.craftGear('frostRifle')!;
    g.equip('wilhelm', 1, rifle.uid); // short-range slot
    expect(g.damageTypeOf('wilhelm', 'long')).toBe('physical');
    expect(g.damageTypeOf('wilhelm', 'short')).toBe('frost');
    // Every weapon has a type; armor and accessories don't.
    for (const gd of GEAR) expect(!!gd.damageType).toBe(['weapon', 'melee', 'magic'].includes(gd.kind));
  });

  it('enemies take ×1.5 from types they are weak to and ×0.5 from types they resist', () => {
    expect(typeMult('fire', 'greenSlime')).toBe(WEAK_MULT);
    expect(typeMult('poison', 'greenSlime')).toBe(RESIST_MULT);
    expect(typeMult('physical', 'greenSlime')).toBe(1);
    for (const e of ENEMIES) {
      expect(e.weak.length).toBeGreaterThan(0);
      expect(e.weak.some((t) => e.resist.includes(t))).toBe(false);
    }
    // On the field: the same shot deals 1.5x to a weak enemy (Glimmer with a Spark Wand deals fire).
    const g = stocked();
    g.equip('glimmer', 0, g.craftGear('sparkWand')!.uid);
    const f = new Field(g);
    const hits: Array<{ dmg: number; affinity?: string | null }> = [];
    const at = (id: number, type: Enemy['type']) => enemy({ id, type, x: 0, y: -150, hp: 1e12, maxHp: 1e12 });
    const [slime, wolf, magma] = [at(1, 'greenSlime'), at(2, 'wolf'), at(3, 'magmaSlime')];
    for (const e of [slime, wolf, magma]) {
      f.enemies = [e];
      (f as unknown as { hitWith: (...a: unknown[]) => void }).hitWith('glimmer', e, 1, 0, 0, false);
      for (const ev of f.drainEvents()) if (ev.type === 'hit') hits.push(ev);
    }
    expect(hits.map((h) => h.affinity)).toEqual(['weak', 'weak', 'resist']);
    expect(hits[0].dmg / hits[2].dmg).toBeCloseTo(WEAK_MULT / RESIST_MULT);
  });

  it('monster evolutions with their own behaviour: Splitting Slime, Fire Starter, Hunter Hunter, Scavenged Goods, Reassemble, Pixie Dust Burst', () => {
    const g = stocked();
    const f = new Field(g);
    const api = f as unknown as { damage: (e: Enemy, dmg: number, crit: boolean, dx: number, dy: number) => void; moveEnemies: (dt: number) => void };
    (g as unknown as { rng: () => number }).rng = () => 0;
    // Splitting Slime: a slain Green Slime breaks into two halves, which don't split again.
    g.state.bestiary.greenSlime.evo.horde2 = 4;
    expect(g.enemyStats('greenSlime').split).toBe(1);
    const slime = enemy({ id: 1, type: 'greenSlime', x: 0, y: -200, hp: 10, maxHp: 10 });
    f.enemies = [slime];
    api.damage(slime, 100, false, 0, 0);
    const halves = f.enemies.filter((e) => e.hp > 0);
    expect(halves).toHaveLength(2);
    expect(halves.every((e) => e.half && e.maxHp === 5)).toBe(true);
    api.damage(halves[0], 100, false, 0, 0);
    expect(f.enemies.filter((e) => e.hp > 0)).toHaveLength(1);
    // Fire Starter: a Twiggling that dies Burning leaves burning sticks; one that isn't burning doesn't.
    g.state.bestiary.twiggling.evo.horde2 = 4;
    const twig = (id: number, burning: boolean) => enemy({ id, type: 'twiggling', x: 0, y: -200, hp: 10, maxHp: 10, ...(burning ? { burn: { dps: 1, left: 2, acc: 0 } as unknown as Enemy['burn'] } : {}) });
    f.puddles = [];
    const cold = twig(5, false);
    f.enemies = [cold];
    api.damage(cold, 100, false, 0, 0);
    expect(f.puddles).toHaveLength(0);
    const hot = twig(6, true);
    f.enemies = [hot];
    api.damage(hot, 100, false, 0, 0);
    expect(f.puddles).toHaveLength(1);
    expect(f.puddles[0]).toMatchObject({ sticks: true, dtype: 'fire', abs: 3 });
    // Hunter Hunter: wolves lunge, covering more ground than walking when a Hunter is close.
    const walk = (lunging: boolean) => {
      g.state.bestiary.wolf.evo.horde2 = lunging ? 1 : 0;
      const w = enemy({ id: 9, type: 'wolf', x: 0, y: -100, hp: 1e9, maxHp: 1e9, speed: 50, ...(lunging ? { lunge: { dash: 0, cd: 0 } } : {}) });
      f.enemies = [w];
      api.moveEnemies(0.1);
      return 100 + w.y;
    };
    expect(walk(true)).toBeGreaterThan(walk(false) * 2);
    // Scavenged Goods: Goblins get their own chance at loot from their area.
    g.state.bestiary.goblin.evo.bounties = 4;
    expect(g.evo('goblin').loot).toBeCloseTo(0.1);
    const before = g.state.inventory.length;
    g.state.bestiary.goblin.unlocked = true;
    g.registerKill('goblin', false);
    expect(g.state.inventory.length).toBeGreaterThan(before);
    // Reassemble: a slain Skeleton rises again once, at half its HP; the risen one stays down.
    g.state.bestiary.skeleton.evo.sig = 4;
    expect(g.enemyStats('skeleton').rise).toBeCloseTo(0.6);
    const bones = enemy({ id: 20, type: 'skeleton', x: 0, y: -200, hp: 10, maxHp: 10 });
    f.enemies = [bones];
    api.damage(bones, 100, false, 0, 0);
    const risen = f.enemies.filter((e) => e.hp > 0);
    expect(risen).toHaveLength(1);
    expect(risen[0]).toMatchObject({ type: 'skeleton', half: true, maxHp: 5 });
    api.damage(risen[0], 100, false, 0, 0);
    expect(f.enemies.filter((e) => e.hp > 0)).toHaveLength(0);
    // Pixie Dust Burst: a slain Pixie hurts the monsters close by for half its max HP (not far ones or Guardians).
    g.state.bestiary.pixie.evo.sig = 4;
    const pix = enemy({ id: 30, type: 'pixie', x: 0, y: -200, hp: 100, maxHp: 100 });
    const near = enemy({ id: 31, type: 'greenSlime', x: 20, y: -200, hp: 1e6, maxHp: 1e6 });
    const far = enemy({ id: 32, type: 'greenSlime', x: 400, y: -200, hp: 1e6, maxHp: 1e6 });
    const guard = enemy({ id: 33, type: 'greenSlime', x: -20, y: -200, hp: 1e6, maxHp: 1e6, boss: true });
    f.enemies = [pix, near, far, guard];
    api.damage(pix, 1000, false, 0, 0);
    expect(1e6 - near.hp).toBeGreaterThan(0);
    expect(far.hp).toBe(1e6);
    expect(guard.hp).toBe(1e6);
  });

  it("Void opens a gravity well: monsters around the one hit are pulled in to it (not Guardians or the Void-resistant)", () => {
    const g = stocked();
    const f = new Field(g);
    const api = f as unknown as { applyStatus: (e: Enemy, t: string, dmg: number, by: string) => void; tickStatus: (e: Enemy, dt: number) => void };
    const at = (id: number, x: number, type: Enemy['type'] = 'greenSlime', boss = false) => enemy({ id, type, x, y: -200, hp: 1e9, maxHp: 1e9, boss });
    const host = at(1, 0);
    const near = at(2, 60);
    const far = at(3, 400);
    const guardian = at(4, -60, 'greenSlime', true);
    const resists = ENEMIES.find((d) => d.resist.includes('void') && !d.guardianOnly);
    const holder = resists ? at(5, 0, resists.id) : null;
    if (holder) holder.y = -140;
    f.enemies = [host, near, far, guardian, ...(holder ? [holder] : [])];
    api.applyStatus(host, 'void', 100, 'main');
    expect(host.well).toBe(STATUS.well.duration);
    for (let i = 0; i < 30; i++) api.tickStatus(host, 1 / 30);
    // Pulled in until it touches the host, no further.
    expect(near.x).toBeCloseTo(host.r + near.r, 0);
    expect(far.x).toBe(400);
    expect(guardian.x).toBe(-60);
    if (holder) expect(holder.y).toBe(-140);
    for (let i = 0; i < 30; i++) api.tickStatus(host, 1 / 30);
    expect(host.well).toBe(0);
  });

  it('Refine (Kargesh): a random stat that fits the piece, rolled within a range that grows with rarity', () => {
    let roll = 0;
    const g = stocked();
    (g as unknown as { rng: () => number }).rng = () => roll;
    g.state.gold = 1e30;
    const bow = g.craftGear('cinderBow')!; // Very Rare: 1 slot
    const rifle = g.craftGear('frostRifle')!; // Legendary: 2 slots
    const plate = g.craftGear('voidPlate')!; // Exalted armor: 3 slots
    expect(g.modSlots(bow.uid)).toEqual([null]);
    expect(g.modSlots(rifle.uid)).toEqual([null, null]);
    expect(g.modSlots(plate.uid)).toEqual([null, null, null]);
    expect(g.modSlots(g.craftGear('slimeSword')!.uid)).toEqual([]);
    expect(g.refine(bow.uid, 0)).toBeNull(); // closed until Kargesh joins
    g.state.hunters.blacksmith.recruited = true;
    // Only stats that fit: no magazine on a bow; shields and stun time on armor, no knockback there.
    expect(g.refinesFor(bow.uid)).not.toContain('mag');
    expect(g.refinesFor(plate.uid)).toEqual(expect.arrayContaining(['guard', 'stun', 'rate', 'damage']));
    expect(g.refinesFor(plate.uid)).not.toContain('knock');
    expect(g.refinesFor(g.craftGear('cinderRing')!.uid)).toEqual(expect.arrayContaining(['gold', 'drops', 'range', 'radius']));
    // Legendary attack speed rolls 5% to 10%; rarer gear rolls higher.
    expect(modRoll(REFINES.rate.range, false, 'legendary', 0)).toBeCloseTo(0.05);
    expect(modRoll(REFINES.rate.range, false, 'legendary', MOD_QUALITY_STEPS)).toBeCloseTo(0.1);
    expect(modRoll(REFINES.rate.range, false, 'exalted', MOD_QUALITY_STEPS)).toBeGreaterThan(0.1);
    // A roll: the stat and its strength both come from the dice (0: the first stat, at its lowest).
    g.equip('main', 0, bow.uid);
    const before = g.gear('main');
    const gold = g.state.gold;
    roll = 0;
    const low = g.refine(bow.uid, 0)!;
    expect(low).toEqual({ kind: 'refine', stat: 'rate', q: 0 });
    expect(modPerfect(low)).toBe(false);
    // It costs gold, plus some of the bow's recipe and golem metal (Iron Ore, for Very Rare).
    expect(g.state.gold).toBe(gold - g.modGoldOf(bow.uid, 'refine'));
    expect(g.refineCostOf(bow.uid)).toMatchObject(MOD_METALS.veryRare!);
    expect(g.state.materials.ironOre).toBe(1e6 - MOD_METALS.veryRare!.ironOre!);
    expect(g.gear('main').rate).toBeCloseTo(before.rate + modRoll(REFINES.rate.range, false, 'veryRare', 0));
    // The top roll is perfect.
    roll = 0.9999;
    const top = g.refine(bow.uid, 0)!;
    expect(top.q).toBe(MOD_QUALITY_STEPS);
    expect(modPerfect(top)).toBe(true);
    // Stars don't change modifiers, and they survive a save.
    g.upgradeGear(bow.uid);
    expect(g.modSlots(bow.uid)).toEqual([top]);
    expect(deserialize(serialize(g.state))!.inventory.find((it) => it.uid === bow.uid)!.mods).toEqual([top]);
    // A rifle's Magazine Size refine grows its magazine.
    const pool = g.refinesFor(rifle.uid);
    roll = (pool.indexOf('mag') + 0.5) / pool.length;
    expect((g.refine(rifle.uid, 1) as { stat: string }).stat).toBe('mag');
    g.equip('main', 0, rifle.uid);
    const q = (g.modSlots(rifle.uid)[1] as { q: number }).q;
    expect(g.weaponClassOf('main')!.mag).toBe(Math.round(shapedClass('frostRifle').mag! * (1 + modRoll(REFINES.mag.range, false, 'legendary', q))));
  });

  it('Enchant (Marceline): a random enchantment that fits (one of each per piece), rolled; infusions, Potency, Fireburst, armor specials', () => {
    let roll = 0;
    const g = stocked();
    (g as unknown as { rng: () => number }).rng = () => roll;
    g.state.gold = 1e30;
    const bow = g.craftGear('cinderBow')!; // Fire, Very Rare: 1 slot
    const rifle = g.craftGear('frostRifle')!; // Frost, Legendary: 2 slots
    const plate = g.craftGear('voidPlate')!; // Exalted heavy armor: 3 slots
    expect(hunterDef('enchantress')).toMatchObject({ name: 'Marceline', area: 'mines', unlock: { event: 'guardian-caves', times: 1 } });
    expect(g.enchant(bow.uid, 0)).toBeNull(); // closed until she joins
    g.state.hunters.enchantress.recruited = true;
    // What fits: no infusing a type the weapon deals; armor gets armor specials, not weapon enchantments.
    expect(g.enchantsFor(bow.uid)).not.toContain('infuseFire');
    expect(g.enchantsFor(plate.uid)).toEqual(expect.arrayContaining(['thorns', 'evasion', 'shieldBurst', 'emberPulse']));
    expect(g.enchantsFor(plate.uid)).not.toContain('potency');
    // Picks the dice roll that lands on an enchantment (they're weighted).
    const rollFor = (uid: number, slot: number, id: EnchantId) => {
      const pool = g.enchantsFor(uid, slot);
      const total = pool.reduce((sum, x) => sum + ENCHANTS[x].weight, 0);
      let acc = 0;
      for (const x of pool) {
        if (x === id) return (acc + ENCHANTS[x].weight / 2) / total;
        acc += ENCHANTS[x].weight;
      }
      throw new Error(id);
    };
    // A Frost infusion on the Fire bow: hits split Fire/Frost, plus its rolled Frost bonus.
    g.equip('main', 0, bow.uid);
    const gold = g.state.gold;
    roll = rollFor(bow.uid, 0, 'infuseFrost');
    const m = g.enchant(bow.uid, 0)! as { id: string; q: number; p: number };
    expect(m.id).toBe('infuseFrost');
    expect(g.state.gold).toBe(gold - g.modGoldOf(bow.uid, 'enchant'));
    expect(g.modGoldOf(bow.uid, 'enchant')).toBe(g.modGoldOf(bow.uid, 'refine') * 2);
    // Enchanting costs golem gems (Quartz, for Very Rare) instead of metals, plus the same share of the recipe.
    expect(g.enchantCostOf(bow.uid)).toMatchObject(MOD_GEMS.veryRare!);
    expect(g.enchantCostOf(bow.uid).ironOre).toBeUndefined();
    expect(g.state.materials.quartz).toBe(1e6 - MOD_GEMS.veryRare!.quartz!);
    expect(g.damageTypesOf('main')).toEqual(['fire', 'frost']);
    // Two rolls: its Frost bonus (power) and its chance to chill (the one that decides Perfect).
    expect(g.typeBonus('main', 'frost')).toBeCloseTo(1 + modRoll(ENCHANTS.infuseFrost.power!, false, 'veryRare', m.p));
    expect(g.procFor('main', 'frost')).toBeCloseTo(modRoll(ENCHANTS.infuseFrost.range, false, 'veryRare', m.q));
    expect(g.procFor('main', 'fire')).toBe(g.procOf('main')); // the bow's own Fire keeps its own chance
    // Potency on the rifle: more status chance; what one slot holds can't roll into another.
    g.equip('main', 0, rifle.uid);
    const proc = g.procOf('main');
    roll = rollFor(rifle.uid, 0, 'potency');
    expect((g.enchant(rifle.uid, 0) as { id: string }).id).toBe('potency');
    expect(g.enchantsFor(rifle.uid, 1)).not.toContain('potency');
    const pq = (g.modSlots(rifle.uid)[0] as { q: number }).q;
    expect(g.procOf('main')).toBeCloseTo(proc + modRoll(ENCHANTS.potency.range, false, 'legendary', pq));
    // Fireburst: kills by the weapon burst around the monster.
    roll = rollFor(rifle.uid, 1, 'fireburst');
    expect((g.enchant(rifle.uid, 1) as { id: string }).id).toBe('fireburst');
    const f = new Field(g);
    const victim = enemy({ id: 1, x: 0, y: -100, hp: 1, maxHp: 1 });
    const bystander = enemy({ id: 2, x: 30, y: -100, hp: 1e9, maxHp: 1e9 });
    f.enemies = [victim, bystander];
    expect(g.killBurst('main')!.chance).toBeGreaterThanOrEqual(0.25);
    roll = 0; // the burst's chance comes up
    (f as unknown as { hitWith: (...a: unknown[]) => void }).hitWith('main', victim, 1, 0, 0, false);
    expect(victim.hp).toBeLessThanOrEqual(0);
    expect(bystander.hp).toBeLessThan(1e9);
    // Armor specials run like gear effects (Evasion's chance is its roll).
    g.equip('main', 1, plate.uid);
    roll = rollFor(plate.uid, 0, 'evasion');
    expect((g.enchant(plate.uid, 0) as { id: string }).id).toBe('evasion');
    const ev = g.gearEffects('main').find((e) => e.effect.kind === 'evade')!;
    expect((ev.effect as { chance: number }).chance).toBeCloseTo(modRoll(ENCHANTS.evasion.range, false, 'exalted', (g.modSlots(plate.uid)[0] as { q: number }).q));
  });

  it("Ted's Card Hop: higher cards score more; the next rank up (King to Ace) or a Joker either side follows on", () => {
    // 0 is the Ace, 12 the King, 13 a Joker.
    expect([0, 2, 3, 6, 7, 9, 10, 12, 13].map(cardPoints)).toEqual([1, 1, 2, 2, 3, 3, 4, 4, 2]);
    expect(followsOn(-1, 0)).toBe(true); // from the start, an Ace
    expect(followsOn(4, 5)).toBe(true);
    expect(followsOn(4, 6)).toBe(false);
    expect(followsOn(12, 0)).toBe(true); // King, then Ace
    expect(followsOn(5, 13)).toBe(true); // onto a Joker
    expect(followsOn(13, 9)).toBe(true); // and off it, to anything
    expect(followsOn(3, 3)).toBe(false);
  });

  it('Card Hop: tapping while the card above is out of reach makes Ted leap and fall (a heart), even from the table', () => {
    let t = 0;
    let lives = 3;
    let lost = 0;
    const api = {
      W: 400, H: 760, k: 1, layout: 'portrait' as const, leftHanded: false, expert: false,
      get t() { return t; }, get score() { return 0; }, get lives() { return lives; },
      addScore: () => {}, loseLife: () => { lost++; }, pop: () => {}, end: () => {}, icon: () => false,
    };
    const game = cardHop(api as never);
    // Tapping all the time: some taps find a card in reach (hops), others don't (falls); it never breaks.
    expect(() => {
      for (let i = 0; t < 30; i++) {
        t += 1 / 30;
        game.step(1 / 30);
        if (i % 4 === 0) game.tap(200, 400);
      }
    }).not.toThrow();
    expect(lost).toBeGreaterThan(0);
  });

  it("Reginald's Workbench Sort: each part's bin by type, rarity and element; a minute of play scores and ends", () => {
    const by = (id: GearId) => gearDef(id);
    expect(sortBin(by('shortSword'), 'type')).toBe(0);
    expect(sortBin(by('commonClothes'), 'type')).toBe(1);
    expect(sortBin(by('mithrilBand'), 'type')).toBe(2);
    expect(sortBin(by('shortSword'), 'rarity')).toBe(0); // common
    expect(sortBin(by('prismRing'), 'rarity')).toBe(2); // exalted
    const fire = GEAR.find((g) => g.damageType === 'fire' && !g.extraTypes?.length)!;
    expect(sortBin(fire, 'element')).toBe(0);
    // A minute on a stand-in stage, tapping the bins in turn: parts land (right or wrong), and it ends on time.
    let t = 0;
    let score = 0;
    let lives = 3;
    let ended = false;
    const api = {
      W: 400,
      H: 760,
      floor: 760,
      k: 1,
      layout: 'portrait' as const,
      leftHanded: false,
      expert: false,
      get t() {
        return t;
      },
      get score() {
        return score;
      },
      get lives() {
        return lives;
      },
      addScore: (n: number) => (score += n),
      loseLife: () => (lives = Math.max(0, lives - 1)),
      pop: () => {},
      end: () => (ended = true),
      icon: () => false,
    };
    const game = workbenchSort(api);
    let lost = 0;
    for (let i = 0; t < WS_TIME + 0.1; i++) {
      t += 1 / 30;
      game.step(1 / 30);
      if (i % 20 === 0) game.tap(60 + ((i / 20) % 3) * 133, 700);
      if (lives < 3) {
        lost += 3 - lives;
        lives = 3; // keep playing past the hearts, to run the whole minute
      }
    }
    expect(ended).toBe(true);
    expect(score).toBeGreaterThan(0);
    expect(lost).toBeGreaterThan(0);
  });

  it("Marceline's Rune Match boards grow 2x2, 3x3 (no middle), 4x4 ... 8x8, always an even number of cards", () => {
    expect(RM_BOARDS).toEqual([2, 3, 4, 5, 6, 7, 8]);
    expect(RM_BOARDS.map((n) => boardCells(n).length)).toEqual([4, 8, 16, 24, 36, 48, 64]);
    expect(boardCells(3)).not.toContain(4); // the middle of the 3x3
    expect(boardCells(7)).not.toContain(24);
  });

  it("Kargesh's and Marceline's minigames bless Refines / Enchants: charges of extra quality rolls by score, one used by each roll", () => {
    const g = stocked();
    g.state.gold = 1e30;
    g.state.hunters.blacksmith.recruited = true;
    g.state.hunters.enchantress.recruited = true;
    expect(eventDef('forgeStrike').blessing).toEqual({ kind: 'refine', tiers: [60, 120, 180] });
    expect(eventDef('runeMatch').blessing?.kind).toBe('enchant');
    expect([0, 59, 60, 119, 120, 179, 180, 800].map((s) => g.blessingFor('forgeStrike', s))).toEqual([0, 0, 1, 1, 2, 2, 3, 3]);
    expect(g.blessingFor('huntingPractice', 999)).toBe(0); // only the smithing games bless
    // Star ranks: half par, par and one and a half par (Hunting Practice's par is 30); the smithing games use their tiers.
    expect([0, 14, 15, 30, 44, 45, 99].map((s) => g.starsFor('huntingPractice', s))).toEqual([0, 0, 1, 2, 2, 3, 3]);
    expect([59, 60, 120, 180].map((s) => g.starsFor('forgeStrike', s))).toEqual([0, 1, 2, 3]);
    // Each extra roll keeps the best: a perfect roll goes from 1 in 11 to about 17%, 25% and 32%.
    expect(g.perfectChance(0)).toBeCloseTo(1 / 11);
    expect([1, 2, 3].map((k) => Math.round(g.perfectChance(k) * 100))).toEqual([17, 25, 32]);
    // A score of 150 gives 2 charges of blessing at 2 extra rolls; a weaker game later adds charges but keeps the tier.
    g.finishMinigame('forgeStrike', 150);
    expect(g.state.blessings).toEqual({ refine: 2, enchant: 0 });
    expect(g.blessingCharges('refine')).toBe(2);
    g.finishMinigame('forgeStrike', 70);
    expect(g.state.blessings.refine).toBe(2);
    expect(g.blessingCharges('refine')).toBe(4);
    g.finishMinigame('forgeStrike', 50); // no blessing, no charges
    expect(g.blessingCharges('refine')).toBe(4);
    // The blessed roll: each choice's quality is the best of 3 draws (here 0, 0, then a perfect 0.99).
    const rifle = g.craftGear('frostRifle')!;
    const draws = [0.1, 0, 0, 0.99, 0.6, 0, 0, 0.99]; // per choice: its stat, then three quality draws
    let i = 0;
    (g as unknown as { rng: () => number }).rng = () => draws[i++ % draws.length];
    const options = g.rollMod(rifle.uid, 0, 'refine')!;
    expect(options.every((m) => (m as { q: number }).q === MOD_QUALITY_STEPS)).toBe(true);
    expect(g.blessingCharges('refine')).toBe(3); // one charge used
    // The last charge used clears the blessing.
    g.state.buffs.forgeStrike = 1;
    rifle.pending = undefined;
    g.rollMod(rifle.uid, 1, 'refine');
    expect(g.blessingCharges('refine')).toBe(0);
    expect(g.state.blessings.refine).toBe(0);
    // It survives a save while it waits; a blessing from before charges becomes one charge.
    g.state.blessings.enchant = 3;
    g.state.buffs.runeMatch = 2;
    expect(deserialize(serialize(g.state))!.blessings).toEqual({ refine: 0, enchant: 3 });
    expect(deserialize(serialize(g.state))!.buffs.runeMatch).toBe(2);
    const old = JSON.parse(serialize(g.state));
    delete old.buffs;
    expect(deserialize(JSON.stringify(old))!.buffs.runeMatch).toBe(1);
  });

  it('Reroll swaps the waiting choices for a new roll of the same slot, for the same cost', () => {
    const g = stocked();
    g.state.gold = 1e30;
    g.state.hunters.blacksmith.recruited = true;
    const rifle = g.craftGear('frostRifle')!;
    expect(g.canReroll(rifle.uid)).toBe(false); // nothing waiting
    g.rollMod(rifle.uid, 1, 'refine');
    g.state.gold = 3 * g.modGoldOf(rifle.uid, 'refine');
    const gold = g.state.gold;
    const mats = { ...g.state.materials };
    let k = 0;
    (g as unknown as { rng: () => number }).rng = () => (k++ * 0.37) % 1;
    const again = g.rerollMod(rifle.uid)!;
    expect(again.length).toBe(g.modChoices);
    expect(g.pendingMod(rifle.uid)).toMatchObject({ slot: 1, kind: 'refine', options: again });
    expect(gold - g.state.gold).toBe(g.modGoldOf(rifle.uid, 'refine'));
    for (const [m, n] of Object.entries(g.refineCostOf(rifle.uid))) expect(mats[m as MaterialId] - g.state.materials[m as MaterialId]).toBe(n);
    // Can't pay: the choices stay as they were.
    g.state.gold = 0;
    expect(g.canReroll(rifle.uid)).toBe(false);
    expect(g.rerollMod(rifle.uid)).toBeNull();
    expect(g.pendingMod(rifle.uid)?.options).toEqual(again);
  });

  it('a roll draws 2 choices (different ones), paid up front; picking one fills the slot; unpicked choices survive a save', () => {
    const g = stocked();
    g.state.gold = 1e30;
    g.state.hunters.blacksmith.recruited = true;
    const rifle = g.craftGear('frostRifle')!;
    expect(g.modChoices).toBe(2);
    const gold = g.state.gold;
    const options = g.rollMod(rifle.uid, 1, 'refine')!;
    expect(options).toHaveLength(2);
    expect((options[0] as { stat: string }).stat).not.toBe((options[1] as { stat: string }).stat);
    expect(g.state.gold).toBe(gold - g.modGoldOf(rifle.uid, 'refine'));
    // A Legendary piece needs rarer metals: Silver Ore and the Venom Caverns' Cobalt Ore.
    expect(g.refineCostOf(rifle.uid)).toMatchObject(MOD_METALS.legendary!);
    // Nothing goes in until you pick, and no second roll meanwhile.
    expect(g.modSlots(rifle.uid)).toEqual([null, null]);
    expect(g.rollMod(rifle.uid, 0, 'refine')).toBeNull();
    // The choices wait on the piece, across a save.
    const back = deserialize(serialize(g.state))!;
    expect(back.inventory.find((it) => it.uid === rifle.uid)!.pending).toEqual({ slot: 1, kind: 'refine', options });
    expect(g.chooseMod(rifle.uid, 1)).toEqual(options[1]);
    expect(g.modSlots(rifle.uid)).toEqual([null, options[1]]);
    expect(g.pendingMod(rifle.uid)).toBeNull();
  });

  it('enchantments roll a chance to activate (top chance = Perfect) and a separate power; attack enchantments fire on attacks', () => {
    let roll = 0;
    const g = stocked();
    (g as unknown as { rng: () => number }).rng = () => roll;
    g.state.gold = 1e30;
    g.state.hunters.enchantress.recruited = true;
    const orb = g.craftGear('cinderRing')!; // Very Rare accessory
    const pool = g.enchantsFor(orb.uid, 0);
    const total = pool.reduce((sum, x) => sum + ENCHANTS[x].weight, 0);
    roll = (pool.slice(0, pool.indexOf('thunderCall')).reduce((sum, x) => sum + ENCHANTS[x].weight, 0) + 0.5) / total;
    expect((g.rollMod(orb.uid, 0, 'enchant')![0] as { id: string }).id).toBe('thunderCall');
    const m = g.chooseMod(orb.uid, 0)!;
    expect(m).toMatchObject({ kind: 'enchant', id: 'thunderCall' });
    // Perfect is decided by the chance roll alone.
    expect(modPerfect({ q: MOD_QUALITY_STEPS })).toBe(true);
    g.equip('main', 2, orb.uid);
    const [atk] = g.attackEnchants('main');
    expect(atk.chance).toBeCloseTo(modValue(m, gearDef('cinderRing')));
    expect((atk.effect as { base: number }).base).toBeCloseTo(modPower(m, gearDef('cinderRing')) * TIER_HIT[gearArea(gearDef('cinderRing')) - 1]);
    // An attack sets it off when its chance comes up: lightning strikes.
    const f = new Field(g);
    const e = enemy({ id: 1, x: 0, y: -120, hp: 1e9, maxHp: 1e9 });
    f.enemies = [e];
    roll = 0;
    (f as unknown as { weaponAttack: (...a: unknown[]) => void }).weaponAttack('main', 0, 0, -Math.PI / 2, e, null, { cls: null, ammo: 0, reload: 0 }, 300);
    expect(f.drainEvents().some((ev) => ev.type === 'beam' && (ev as { zigzag?: boolean }).zigzag)).toBe(true);
  });

  it('a perfect chance rolls the power twice and keeps the higher', () => {
    const rolls: number[] = [];
    const g = stocked();
    (g as unknown as { rng: () => number }).rng = () => rolls.shift() ?? 0;
    g.state.gold = 1e30;
    g.state.hunters.enchantress.recruited = true;
    const orb = g.craftGear('cinderRing')!;
    const pool = g.enchantsFor(orb.uid, 0);
    const total = pool.reduce((sum, x) => sum + ENCHANTS[x].weight, 0);
    const pick = (pool.slice(0, pool.indexOf('thunderCall')).reduce((sum, x) => sum + ENCHANTS[x].weight, 0) + 0.5) / total;
    // Choice 1: Thunder Call, a perfect chance, power 0.1 then a reroll of 0.75: keeps the reroll.
    // Choice 2: anything, chance not perfect, power 0.9: no reroll.
    rolls.push(pick, 0.9999, 0.1, 0.75, 0, 0.5, 0.9);
    const [a, b] = g.rollMod(orb.uid, 0, 'enchant') as Array<{ id: string; q: number; p: number }>;
    expect(a).toMatchObject({ id: 'thunderCall', q: MOD_QUALITY_STEPS, p: Math.floor(0.75 * (MOD_QUALITY_STEPS + 1)) });
    expect(b.q).toBeLessThan(MOD_QUALITY_STEPS);
    expect(b.p).toBe(Math.floor(0.9 * (MOD_QUALITY_STEPS + 1)));
  });

  it('Kargesh the Blacksmith replaces Sera; old saves move her over', () => {
    expect(hunterDef('blacksmith').name).toBe('Kargesh');
    expect(HUNTERS.some((h) => (h.id as string) === 'demonbane')).toBe(false);
    const old = JSON.parse(serialize(startingGame(0)));
    old.version = 20;
    old.hunters.demonbane = { recruited: true, trains: 12, skills: {}, station: null };
    delete old.hunters.blacksmith;
    expect(deserialize(JSON.stringify(old))!.hunters.blacksmith).toMatchObject({ recruited: true, trains: 12 });
  });

  it('a multi-type weapon splits each hit evenly between its types, each priced and rolling its effect on its own', () => {
    const sword = gearDef('slimeSword');
    const saved = { ...sword };
    try {
      Object.assign(sword, { damageType: 'fire', extraTypes: ['frost'], proc: 1 });
      const g = stocked();
      g.equip('main', 0, g.craftGear('slimeSword')!.uid);
      expect(g.damageTypesOf('main')).toEqual(['fire', 'frost']);
      const f = new Field(g);
      const e = enemy({ id: 1, type: 'wolf', x: 0, y: -50, hp: 1e9, maxHp: 1e9 }); // weak to Fire, resists Frost
      f.enemies = [e];
      (f as unknown as { hitWith: (...a: unknown[]) => void }).hitWith('main', e, 1, 0, 0, false);
      const hits = f.drainEvents().filter((ev) => ev.type === 'hit') as Array<{ dmg: number; dtype: string }>;
      const base = g.shotDamage('main', 'beast');
      expect(hits.map((h) => h.dtype)).toEqual(['fire', 'frost']);
      expect(hits[0].dmg).toBeCloseTo((base / 2) * WEAK_MULT);
      expect(hits[1].dmg).toBeCloseTo((base / 2) * RESIST_MULT);
      expect(1e9 - e.hp).toBeCloseTo(hits[0].dmg + hits[1].dmg);
      // The Fire half burns; the wolf resists Frost, so it can't be chilled.
      expect(e.burn).toBeDefined();
      expect(e.slow ?? 0).toBe(0);
    } finally {
      for (const k of Object.keys(sword)) delete (sword as unknown as Record<string, unknown>)[k];
      Object.assign(sword, saved);
    }
  });

  it('a weapon firing one type per projectile hands its types out in turn, each at full damage', () => {
    const bow = gearDef('forestBow');
    const saved = { ...bow };
    try {
      Object.assign(bow, { damageType: 'frost', extraTypes: ['lightning'], perShot: true });
      const g = stocked();
      g.equip('main', 0, g.craftGear('forestBow')!.uid);
      expect(g.perShotOf('main')).toBe(true);
      const f = new Field(g);
      const shoot = (f as unknown as { shoot: (...a: unknown[]) => void }).shoot.bind(f);
      for (let i = 0; i < 4; i++) shoot('main', 'arrow', 0, 0, 0, 500, 300, {});
      expect(f.bullets.map((b) => b.dtype)).toEqual(['frost', 'lightning', 'frost', 'lightning']);
      // A lightning arrow hits for the whole shot, as Lightning (no split).
      const e = enemy({ id: 1, type: 'greenSlime', x: 0, y: -50, hp: 1e9, maxHp: 1e9 });
      f.enemies = [e];
      (f as unknown as { hitWith: (...a: unknown[]) => void }).hitWith('main', e, 1, 0, 0, false, undefined, false, false, 'lightning');
      const hits = f.drainEvents().filter((ev) => ev.type === 'hit') as Array<{ dmg: number; dtype: string }>;
      expect(hits).toHaveLength(1);
      expect(hits[0].dtype).toBe('lightning');
      expect(hits[0].dmg).toBeCloseTo(g.shotDamage('main', 'slime') * typeMult('lightning', 'greenSlime'));
    } finally {
      for (const k of Object.keys(bow)) delete (bow as unknown as Record<string, unknown>)[k];
      Object.assign(bow, saved);
    }
  });

  it('Elemental Cataclysm (Exalted repeater): its bolts start with Arcane and cycle through every element; shown as Special', () => {
    const gd = gearDef('elementalCataclysm');
    expect(gd).toMatchObject({ rarity: 'exalted', weaponClass: 'repeater', special: true, perShot: true });
    expect(gearArea(gd)).toBe(12);
    const elements = (Object.keys(DAMAGE_TYPES) as DamageType[]).filter((t) => t !== 'physical');
    expect(new Set(gearTypes(gd))).toEqual(new Set(elements));
    const g = stocked();
    g.state.areas.rift.unlocked = true;
    g.equip('main', 0, g.craftGear('elementalCataclysm')!.uid);
    const f = new Field(g);
    const shoot = (f as unknown as { shoot: (...a: unknown[]) => void }).shoot.bind(f);
    for (let i = 0; i < elements.length + 1; i++) shoot('main', 'bolt', 0, 0, 0, 500, 300, {});
    const order = f.bullets.map((b) => b.dtype);
    expect(order[0]).toBe('arcane');
    expect(new Set(order.slice(0, elements.length))).toEqual(new Set(elements));
    expect(order[elements.length]).toBe('arcane'); // and round again
  });

  it('bonuses multiply: a bane × the weakness to the type × a bonus to that type', () => {
    const charm = gearDef('fangTalisman');
    const saved = { ...charm };
    try {
      Object.assign(charm, { typeBonus: { type: 'fire', bonus: 0.2 } });
      const g = stocked();
      g.equip('ranger', 0, g.craftGear('emberLongbow')!.uid); // Fire
      g.equip('ranger', 2, g.craftGear('fangTalisman')!.uid);
      const f = new Field(g);
      const e = enemy({ id: 1, type: 'wolf', x: 0, y: -50, hp: 1e12, maxHp: 1e12 }); // a Beast, weak to Fire
      f.enemies = [e];
      (f as unknown as { hitWith: (...a: unknown[]) => void }).hitWith('ranger', e, 1, 0, 0, false, undefined, false, false);
      const hit = f.drainEvents().find((ev) => ev.type === 'hit') as { dmg: number };
      // Galladair's ×3 vs Beasts and the talisman's +5% vs Beasts, then ×1.5 for the weakness, then +20% Fire.
      const plain = g.shotDamage('ranger');
      const bane = hunterDef('ranger').bane!.mult * (1 + g.gearBane('ranger', 'beast'));
      expect(g.shotDamage('ranger', 'beast')).toBeCloseTo(plain * bane);
      expect(hit.dmg).toBeCloseTo(plain * bane * WEAK_MULT * 1.2);
    } finally {
      for (const k of Object.keys(charm)) delete (charm as unknown as Record<string, unknown>)[k];
      Object.assign(charm, saved);
    }
  });

  it('status effects: burn, poison, chill, acid puddle, radiant burst, dark aura, arcane exposure', () => {
    const g = stocked();
    const f = new Field(g);
    const api = f as unknown as {
      applyStatus: (e: Enemy, t: string, dmg: number, by: string) => void;
      tickStatus: (e: Enemy, dt: number) => void;
      hitWith: (...a: unknown[]) => void;
    };
    const mk = (id: number, x = 0, type: Enemy['type'] = 'wolf') => enemy({ id, type, x, y: -300, hp: 1e6, maxHp: 1e6 });
    // Fire burns for 30% of the hit over 2s; a new burn refreshes rather than stacks.
    const a = mk(1, 0, 'bat'); // a Vampire Bat resists none of fire, poison, frost or acid
    f.enemies = [a];
    api.applyStatus(a, 'fire', 1000, 'glimmer');
    for (let i = 0; i < 90; i++) api.tickStatus(a, 1 / 30);
    // (The hit's own damage already includes weaknesses; the burn is a share of it.)
    expect(1e6 - a.hp).toBeCloseTo(1000 * STATUS.burn.share, 0);
    expect(a.burn).toBeUndefined();
    api.applyStatus(a, 'fire', 1000, 'glimmer');
    api.applyStatus(a, 'fire', 1000, 'glimmer');
    expect(a.burn!.left).toBe(STATUS.burn.duration);
    // Burns spread to monsters right next to the burning one (at half strength), never to ones further off.
    let roll = 0.5;
    const spread = new Game(veteran(newGame(0)), () => roll);
    const sf = new Field(spread);
    const sapi = sf as unknown as typeof api;
    const [src, touching, away] = [mk(10, 0), mk(11, 25), mk(12, 200)];
    sf.enemies = [src, touching, away];
    sapi.applyStatus(src, 'fire', 1000, 'glimmer');
    for (let i = 0; i < 20; i++) sapi.tickStatus(src, 1 / 30); // one tick; a roll of 0.5 is above the chance
    expect(touching.burn).toBeUndefined();
    roll = 0; // now every roll spreads
    for (let i = 0; i < 20; i++) sapi.tickStatus(src, 1 / 30);
    expect(touching.burn!.dps).toBeCloseTo(src.burn!.dps * STATUS.burn.spreadFalloff);
    expect(away.burn).toBeUndefined();
    // Poison and Frost.
    api.applyStatus(a, 'poison', 1000, 'alchemist');
    expect(a.poison!.left).toBe(STATUS.poison.duration);
    api.applyStatus(a, 'frost', 1000, 'lance');
    expect(a.slow).toBe(STATUS.chill.duration);
    // A monster that resists a type is immune to its effect: a Forest Wolf resists Frost, so it isn't chilled.
    const resists = mk(9);
    api.applyStatus(resists, 'frost', 1000, 'lance');
    expect(resists.slow ?? 0).toBe(0);
    // Acid drops a puddle at the monster that hurts everything in it.
    api.applyStatus(a, 'acid', 1000, 'scavenger');
    expect(f.puddles.some((p) => p.dtype === 'acid' && p.x === a.x)).toBe(true);
    // Radiant bursts: everything nearby is hit, not the target itself.
    const [t, near, far] = [mk(2, 0), mk(3, 30), mk(4, 400)];
    f.enemies = [t, near, far];
    api.applyStatus(t, 'radiant', 1000, 'thief');
    expect(t.hp).toBe(1e6);
    expect(near.hp).toBeCloseTo(1e6 - 1000 * STATUS.burst.share);
    expect(far.hp).toBe(1e6);
    // Decay: the monster's dark aura hurts those around it, not itself.
    const [bearer, n2, f2] = [mk(5, 0), mk(6, 30), mk(7, 400)];
    f.enemies = [bearer, n2, f2];
    api.applyStatus(bearer, 'decay', 1000, 'glimmer');
    for (let i = 0; i < 30; i++) api.tickStatus(bearer, 1 / 30);
    expect(bearer.hp).toBe(1e6);
    expect(n2.hp).toBeLessThan(1e6);
    expect(f2.hp).toBe(1e6);
    // Arcane strips resistances: a Wolf resists Frost until exposed (Lance with a Frostbite Blade deals frost).
    g.state.hunters.lance.recruited = true;
    g.equip('lance', 0, g.craftGear('frostbiteBlade')!.uid);
    const w = mk(8);
    f.enemies = [w];
    api.hitWith('lance', w, 1, 0, 0, false);
    const resisted = 1e6 - w.hp;
    api.applyStatus(w, 'arcane', 1000, 'blacksmith');
    const before = w.hp;
    api.hitWith('lance', w, 1, 0, 0, false);
    expect(before - w.hp).toBeCloseTo(resisted / RESIST_MULT);
  });

  it('poison also eats a share of max HP: more from rarer weapons, a tenth on Guardians', () => {
    const g = stocked();
    const f = new Field(g);
    const api = f as unknown as { applyStatus: (...a: unknown[]) => void; tickStatus: (e: Enemy, dt: number) => void };
    const run = (rarity: string, boss: boolean) => {
      const e = enemy({ id: 1, type: 'wolf', x: 0, y: -300, hp: 1e6, maxHp: 1e6, boss });
      f.enemies = [e];
      api.applyStatus(e, 'poison', 0, 'alchemist', rarity); // no hit damage: only the max-HP part
      for (let i = 0; i < 150; i++) api.tickStatus(e, 1 / 30);
      return 1e6 - e.hp;
    };
    expect(run('common', false)).toBeCloseTo(1e6 * STATUS.poison.maxHp.common, 0);
    expect(run('exalted', false)).toBeCloseTo(1e6 * STATUS.poison.maxHp.exalted, 0);
    expect(run('common', true)).toBeCloseTo(1e6 * STATUS.poison.maxHp.common * STATUS.poison.guardian, 0);
  });

  it('effects proc at the weapon\'s chance; Physical weapons never proc', () => {
    let roll = 0;
    const s = newGame(0);
    s.gold = 1e15;
    for (const m of Object.keys(s.materials) as Array<keyof typeof s.materials>) s.materials[m] = 1e6;
    const g = new Game(veteran(s), () => roll);
    g.recruit('glimmer');
    unkit(g, 'glimmer');
    expect(g.procOf('main')).toBe(0); // bare hands, physical
    const bow = g.craftGear('emberLongbow')!;
    g.equip('main', 0, bow.uid);
    expect(g.procOf('main')).toBe(gearDef('emberLongbow').proc);
    expect(g.procOf('glimmer')).toBe(0); // no weapon: a plain bolt
    expect(g.procOf('glimmer', 'long', true)).toBe(1); // fireballs always burn
    const f = new Field(g);
    const hit = (f as unknown as { hitWith: (...a: unknown[]) => void }).hitWith.bind(f);
    const e = enemy({ id: 1, type: 'wolf', x: 0, y: -300, hp: 1e9, maxHp: 1e9 });
    f.enemies = [e];
    roll = 0.99; // above the chance: no burn
    hit('main', e, 1, 0, 0, false);
    expect(e.burn).toBeUndefined();
    roll = 0; // under it: burns
    hit('main', e, 1, 0, 0, false);
    expect(e.burn).toBeDefined();
    // Physical's effect is bleeding: only blades (daggers, swords, spears) have a chance to cause it.
    for (const gd of GEAR) if (gd.damageType === 'physical' && gd.proc) expect(['dagger', 'sword', 'spear']).toContain(gd.weaponClass);
  });

  it('10 areas in order; saves from before the new areas open everything up to their furthest area', () => {
    expect(AREAS.map((a) => a.id)).toEqual(['forest', 'glade', 'graveyard', 'crypt', 'depths', 'caves', 'mines', 'peaks', 'cliffs', 'fortress', 'meteors', 'rift']);
    const old = JSON.parse(serialize(newGame(0)));
    old.version = 9;
    old.areas.graveyard.unlocked = true;
    old.areas.caves.unlocked = true;
    const s = deserialize(JSON.stringify(old))!;
    expect(AREAS.filter((a) => s.areas[a.id].unlocked).map((a) => a.id)).toEqual(['forest', 'glade', 'graveyard', 'crypt', 'depths', 'caves']);
  });

  it('golem metals and gems for Modify: each rarity needs ones from golems that live in areas you can have reached by then', () => {
    const golems = ['venomGolem', 'glacialGolem', 'crystalGolem', 'skyGolem', 'stormGolem', 'meteorGolem', 'voidGolem'] as const;
    expect(golems.map((id) => enemyDef(id).area)).toEqual(['mines', 'peaks', 'peaks', 'cliffs', 'fortress', 'meteors', 'rift']);
    for (const id of golems) expect(enemyDef(id).archetype).toBe('construct');
    // Every metal and gem a rarity needs drops from some golem, no later than that rarity's gear.
    for (const table of [MOD_METALS, MOD_GEMS])
      for (const [rarity, mats] of Object.entries(table))
        for (const m of Object.keys(mats!)) {
          const from = ENEMIES.filter((e) => enemyDrops(e).includes(m as MaterialId));
          expect(from.length, m).toBeGreaterThan(0);
          const earliest = Math.min(...from.map((e) => AREAS.findIndex((a) => a.id === e.area) + 1));
          const gearAreas = GEAR.filter((gd) => gd.rarity === rarity).map(gearArea);
          if (gearAreas.length) expect(earliest, `${m} for ${rarity}`).toBeLessThanOrEqual(Math.min(...gearAreas));
        }
  });

  it("golems are Constructs with tiered drops: each rarer material rolls on its own at a smaller share", () => {
    expect(areaEnemies('glade').map((e) => e.id)).toContain('stoneGolem');
    expect(areaEnemies('caves').map((e) => e.id)).toEqual(expect.arrayContaining(['oreGolem', 'geodeGolem']));
    for (const id of ['stoneGolem', 'oreGolem', 'geodeGolem'] as const) expect(enemyDef(id).archetype).toBe('construct');
    expect(enemyDrops(enemyDef('stoneGolem'))).toEqual(['awokenRock', 'obsidian', 'ironOre']);
    expect(enemyDrops(enemyDef('oreGolem'))).toEqual(['ironOre', 'silverOre', 'goldOre']);
    expect(enemyDrops(enemyDef('geodeGolem'))).toEqual(['quartz', 'amethyst', 'topaz', 'emerald', 'diamond']);
    const shares = enemyExtraDrops(enemyDef('geodeGolem')).map((d) => d.share);
    expect([...shares].sort((a, b) => b - a)).toEqual(shares);
    expect(shares.map(dropRarity)).toEqual(['uncommon', 'rare', 'veryRare', 'legendary']);
    // Kills hand out each drop at its share: over many kills, Iron Ore comes about a third as often as Obsidian.
    let roll = 0;
    const g = new Game(newGame(0), () => (roll = (roll * 9301 + 49297) % 233280) / 233280);
    for (let i = 0; i < 20_000; i++) g.registerKill('stoneGolem', false, 'main');
    const m = g.state.materials;
    expect(m.awokenRock).toBeGreaterThan(m.obsidian);
    expect(m.obsidian).toBeGreaterThan(m.ironOre);
    expect(m.ironOre).toBeGreaterThan(0);
    expect(m.ironOre / m.obsidian).toBeCloseTo(1 / 3, 0);
  });

  it('77 monsters, plus 9 Guardian-only bosses (the first six areas\', the Venom Caverns\' and Frost Peaks\', and the Time Eater); each with a weakness', () => {
    expect(ENEMIES).toHaveLength(86);
    expect(new Set(ENEMIES.map((e) => e.id)).size).toBe(86);
    // The Time Eater is only ever the Void Rift's Guardian: not in its horde or unlockable.
    expect(areaEnemies('rift').map((e) => e.id)).not.toContain('timeEater');
    expect(enemyUnlockCost(enemyDef('timeEater'))).toBe(Infinity);
    for (const a of AREAS) expect(ENEMIES.filter((e) => e.area === a.id).length).toBeGreaterThanOrEqual(5);
    const g = new Game(newGame(0), noCrit);
    expect(g.guardianType).toBe('kingSlime');
    // Guardian-only bosses never join the horde, can't be unlocked, and drop their own material.
    for (const id of ['kingSlime', 'pixieQueen', 'skeletonKing', 'awokenLich', 'beholdenWatcher', 'demonLord'] as const) {
      expect(enemyDef(id).guardianOnly).toBe(true);
      expect(areaEnemies(enemyDef(id).area).map((e) => e.id)).not.toContain(id);
    }
    const before = g.state.materials.royalSlime;
    g.challengeGuardian();
    g.registerKill('kingSlime', true);
    expect(g.state.materials.royalSlime).toBe(before + 10);
  });

  it("Wilhelm's long and short weapons each power one mode", () => {
    const g = stocked();

    const rifle = g.craftGear('frostRifle')!;
    const bow = g.craftGear('forestBow')!;
    const baseLong = g.shotDamage('wilhelm', undefined, 'long');
    const baseShort = g.shotDamage('wilhelm', undefined, 'short');
    g.equip('wilhelm', 0, rifle.uid); // long-range slot
    g.equip('wilhelm', 1, bow.uid); // short-range slot
    // Each weapon's stats and its class (rifle: heavy and long; shortbow: light and short) apply to its mode.
    expect(g.shotDamage('wilhelm', undefined, 'long')).toBeCloseTo(baseLong * weaponHit(gearDef('frostRifle'), 1));
    expect(g.shotDamage('wilhelm', undefined, 'short')).toBeCloseTo(baseShort * weaponHit(gearDef('forestBow'), 1));
    // A class's weight is part of its weapons' base damage: a rifle hits harder than a bow of the same rarity.
    expect(weaponHit(gearDef('frostRifle'), 1) / weaponBoost(gearDef('frostRifle')) / TIER_HIT[7]).toBeCloseTo(WEAPON_CLASSES.rifle.damage * (weaponArchetype(gearDef('frostRifle'))!.damage ?? 1), 1);
    expect(g.shooterRange('wilhelm', 'long')).toBeCloseTo(MAIN_RANGE * shapedClass('frostRifle').range + 15);
  });

  it("armor and accessories follow one table: each area's 1★ is about the last area's 3.5★, 5★ eases from ×2 to ×1.5", () => {
    for (let a = 1; a < AREA_WORTH.length; a++) {
      const m = AREA_STAR_MULT[a - 1];
      const stars = 1 + (4 * (AREA_WORTH[a] / AREA_WORTH[a - 1] - 1)) / (m - 1);
      expect(stars, AREAS[a].id).toBeGreaterThan(2.9);
      expect(stars, AREAS[a].id).toBeLessThan(3.8);
    }
    expect(AREA_STAR_MULT[0]).toBe(2);
    expect(AREA_STAR_MULT[AREA_STAR_MULT.length - 1]).toBe(1.5);
    // A stat-only damage accessory is worth exactly its share of the table; armor gets half.
    const ring = gearDef('cinderRing');
    expect(gearStats(ring, 1).damage).toBeCloseTo(worthAt(gearTier(ring)) * statShare(ring), 2);
    const robe = gearDef('cinderShroud');
    expect(statShare(robe)).toBeLessThan(statShare(ring));
    // Each area's typical accessory, in damage worth (its damage-type stats, each at its exchange rate), beats the last
    // area's (a piece with fewer abilities and slots than its rarity's usual can out-stat the next area's that has more).
    const worth = (d: (typeof GEAR)[number]) => Object.entries(gearStats(d, 1)).reduce((sum, [k, v]) => sum + (k in WORTH_RATE ? v! / WORTH_RATE[k as keyof typeof WORTH_RATE]! : 0), 0);
    let prev = 0;
    for (let t = 1; t <= AREAS.length; t++) {
      const ws = GEAR.filter((d) => gearArea(d) === t && d.kind === 'accessory').map(worth).filter((w) => w > 0).sort((x, y) => x - y);
      const best = ws[Math.floor(ws.length / 2)];
      expect(best, AREAS[t - 1].id).toBeGreaterThan(prev);
      prev = best;
    }
  });

  it('light armor has Flurry: more attacks in the farm model, and every dodge sets one off', () => {
    const g = stocked();
    const dps = g.dpsOf('main');
    const coat = g.craftGear('furCoat')!;
    expect(g.gear('main').flurry).toBe(0);
    g.equip('main', 1, coat.uid);
    const fl = g.gear('main').flurry;
    expect(fl).toBeCloseTo(gearStats(gearDef('furCoat'), 1).flurry!);
    expect(g.dpsOf('main')).toBeGreaterThan(dps * (1 + fl));
    // Heavy armor's knockback is a stat too, and a Robe Rallies: more Rally damage for a rarer one.
    expect(GEAR.some((d) => d.armorType === 'heavy' && (d.stats.knockback ?? 0) > 0)).toBe(true);
    expect(gearDef('cinderShroud').identity).toBeUndefined();
    expect(gearDef('cinderShroud').stats.rally).toBe(RALLY_BONUS[gearDef('cinderShroud').rarity]);
    expect(RALLY_BONUS.exalted).toBeGreaterThan(RALLY_BONUS.common);
    expect(RALLY_RATE).toBeGreaterThan(0.15);
    expect(RALLY_RATE).toBeLessThan(0.25);
  });

  it("every area's weapons outclass the same kind from the areas before it", () => {
    for (const c of Object.keys(WEAPON_CLASSES)) {
      let best = 0;
      for (let t = 1; t <= AREAS.length; t++) {
        const hits = GEAR.filter((gd) => gd.weaponClass === c && gearArea(gd) === t).map((gd) => weaponHit(gd, 1));
        if (!hits.length) continue;
        if (best) {
          expect(Math.max(...hits)).toBeGreaterThanOrEqual(best * 1.49);
          expect(Math.min(...hits)).toBeGreaterThanOrEqual(best * 1.19);
        }
        best = Math.max(best, ...hits);
      }
    }
  });

  it('dagger archetypes spread their stabs over the standard burst; the Orb Scepter leaves orbs', () => {
    const [, stiletto, knife] = WEAPON_ARCHETYPES.dagger;
    const std = WEAPON_CLASSES.dagger;
    const burst = (c: { thrusts?: number; stabGap?: number }) => ((c.thrusts ?? 1) - 1) * (c.stabGap ?? 1);
    const s = withArchetype(std, stiletto);
    const k = withArchetype(std, knife);
    expect([s.thrusts, k.thrusts]).toEqual([2, 4]);
    expect(burst(s)).toBeCloseTo(burst(std));
    expect(burst(k)).toBeCloseTo(burst(std));
    expect(k.rate).toBeGreaterThan(std.rate); // the quick one
    // The Orb Scepter: no bounces, and an orb where each bolt lands that hurts what walks into it, once.
    const orb = withArchetype(WEAPON_CLASSES.scepter, WEAPON_ARCHETYPES.scepter[2]);
    expect(orb.orb).toBe(true);
    expect(orb.bounces).toBe(0);
    const g = new Game(newGame(0), () => 0.99);
    const f = new Field(g);
    f.setView(390, 420);
    f.update(0);
    f.enemies = [enemy({ id: 7, x: 150, y: 150, hp: 1e12, maxHp: 1e12, speed: 0 })];
    f.orbs = [{ who: 'main', x: 150, y: 150, r: 16, life: 1, max: 1, dmg: 0.5, crit: false, hit: new Set() }];
    (f as unknown as { tickOrbs(dt: number): void }).tickOrbs(0.1);
    const after = f.enemies[0].hp;
    expect(after).toBeLessThan(1e12);
    (f as unknown as { tickOrbs(dt: number): void }).tickOrbs(0.1);
    expect(f.enemies[0].hp).toBe(after); // once per monster
    (f as unknown as { tickOrbs(dt: number): void }).tickOrbs(1);
    expect(f.orbs).toHaveLength(0); // faded
  });

  it('weapon archetypes: three takes on each class, fair trades, in rotation, and they change how a weapon fights', () => {
    for (const cls of Object.keys(WEAPON_ARCHETYPES) as WeaponClass[]) {
      // Each variant lands within 12% of its standard's crowd DPS.
      for (const i of [1, 2] as const) {
        expect(archetypeValue(cls, i)).toBeGreaterThan(0.88);
        expect(archetypeValue(cls, i)).toBeLessThan(1.12);
      }
      // Every class has all three in the game, about evenly (the hand-tweaked weapons are extra standards).
      const list = GEAR.filter((g) => g.weaponClass === cls);
      const counts = [0, 1, 2].map((i) => list.filter((g) => (g.archetype ?? 0) === i).length);
      expect(Math.min(...counts)).toBeGreaterThan(0);
      expect(Math.max(...counts) - Math.min(...counts)).toBeLessThanOrEqual(3);
    }
    // Names that promise an archetype get it.
    for (const g of GEAR) {
      if (/\bmaul\b/i.test(g.name) && g.weaponClass === 'hammer') expect(weaponArchetype(g)!.name).toBe('Maul');
      if (/\b(pike|lance)\b/i.test(g.name) && g.weaponClass === 'spear') expect(weaponArchetype(g)!.name).toBe('Pike');
    }
    // A Marksman Rifle: 2 shots a magazine, +25% crit, much longer range and harder hits than its standard.
    const g = stocked();
    const marksman = GEAR.find((d) => d.weaponClass === 'rifle' && d.archetype === 2)!;
    const crit0 = g.critChanceOf('main');
    g.equip('main', 0, g.craftGear(marksman.id)!.uid);
    expect(g.weaponClassOf('main')!.mag).toBe(2);
    expect(g.critChanceOf('main')).toBeCloseTo(crit0 + 0.25);
    expect(g.shooterRange('main')).toBeCloseTo(MAIN_RANGE * WEAPON_CLASSES.rifle.range * 1.5 + g.gear('main').range + g.tree('main').range);
    expect(weaponHit(marksman, 1) / weaponHit({ ...marksman, archetype: 0 }, 1)).toBeCloseTo(1.65, 1);
    // A Maul slams 1.35x as far as a standard hammer.
    g.equip('main', 0, g.craftGear('boneMaul')!.uid);
    expect(g.weaponClassOf('main')!.reach).toBeCloseTo(WEAPON_CLASSES.hammer.reach! * 1.35);
  });

  it('armor of each kind comes in several stat mixes on its identity, taking turns through its pieces', () => {
    const keys = (st: Partial<Record<string, number>>) => Object.keys(st).filter((k) => k !== 'guard' && k !== 'flurry' && k !== 'rally').sort().join(',');
    for (const type of ['light', 'heavy', 'robe'] as const) {
      const mixes = ARMOR_MIXES[type];
      expect(new Set(mixes.map((m) => JSON.stringify(m))).size).toBe(mixes.length);
      for (const m of mixes) expect(Object.values(m).reduce((x, y) => x + y!, 0)).toBeCloseTo(1);
      // Each kind's main stat is in every mix: light's attack speed, heavy's shorter stuns, a robe's damage.
      const main = { light: 'rate', heavy: 'stun', robe: 'damage' }[type];
      for (const m of mixes) expect(m[main as keyof typeof m]).toBeGreaterThan(0);
      // Every mix shows up among the game's armor of that kind, and every piece wears one of them.
      const sigs = mixes.map((m) => Object.keys(m).sort().join(','));
      const used = GEAR.filter((d) => d.armorType === type && !d.starter).map((d) => sigs.indexOf(keys(d.stats)));
      expect(used.every((i) => i >= 0)).toBe(true);
      expect(new Set(used).size).toBe(mixes.length);
    }
    // Light armor always has Flurry, a Robe always Rallies and Heavy armor always has Thorns.
    for (const d of GEAR.filter((x) => x.armorType && !x.starter)) {
      if (d.armorType === 'light') expect(d.stats.flurry, d.id).toBeGreaterThan(0);
      else if (d.armorType === 'robe') expect(d.stats.rally, d.id).toBeGreaterThan(0);
      else expect(d.identity?.kind, d.id).toBe('thorns');
    }
    // The accessories that mirror armor (Shields, Boots, Hoods) still come in more than one mix.
    for (const type of ['shield', 'boots', 'hood'] as const) expect(new Set(GEAR.filter((d) => d.accType === type).map((d) => keys(d.stats))).size, type).toBeGreaterThan(1);
  });

  it('weapon classes: your Hunter attacks the way the weapon does; each class trades speed for weight', () => {
    // Sustained speed × damage (guns counting their reloads) is about the same for every class.
    for (const c of Object.values(WEAPON_CLASSES)) {
      const sustained = c.rate * c.damage * weaponUptime(c) * weaponHitsPerAttack(c);
      expect(sustained).toBeGreaterThan(0.9);
      expect(sustained).toBeLessThan(1.25);
    }
    for (const gd of GEAR) if (gd.kind === 'weapon' || gd.kind === 'melee' || gd.kind === 'magic') expect(gd.weaponClass).toBeDefined();
    const g = stocked();
    const base = { rate: g.shooterRate('main'), dmg: g.shotDamage('main'), range: g.shooterRange('main') };
    const long = g.craftGear('emberLongbow')!;
    g.equip('main', 0, long.uid);
    expect(g.shooterRate('main')).toBeLessThan(base.rate);
    expect(g.shooterRange('main')).toBeGreaterThan(base.range);
    const short = g.craftGear('sapBow')!; // a standard shortbow (the Forest Bow is a Hunting Bow: slower, longer)
    g.equip('main', 0, short.uid);
    expect(g.shooterRate('main')).toBeGreaterThan(base.rate);
    expect(g.shooterRange('main')).toBeLessThan(base.range);
    // A sword reaches only as far as the blade, but sweeps through several monsters (the standard sword's arc).
    const sword = g.craftGear('hornSword')!;
    g.equip('main', 0, sword.uid);
    expect(g.weaponClassOf('main')?.attack).toBe('sweep');
    expect(g.shooterRange('main')).toBeLessThan(120);
    const f = new Field(g);
    f.setView(390, 420);
    // Three monsters in front (one straight ahead, two to the sides), one behind: one sweep hits the three.
    const hp = 1e9;
    f.enemies.push(enemy({ id: 1, x: 60, y: 0, hp, maxHp: hp }), enemy({ id: 2, x: 45, y: 40, hp, maxHp: hp }), enemy({ id: 3, x: 45, y: -40, hp, maxHp: hp }), enemy({ id: 4, x: -60, y: 0, hp, maxHp: hp }));
    f.update(1 / g.shooterRate('main') + 0.01);
    expect(f.enemies.filter((e) => e.hp < hp).map((e) => e.id).sort()).toEqual([1, 2, 3]);
    expect(f.bullets).toHaveLength(0); // no projectiles: it's a blade
  });

  it('daggers stab 3 times at one monster and the last stab knocks it back; spears thrust wide and drive monsters back', () => {
    const g = stocked();
    g.state.hunters = Object.fromEntries(Object.entries(g.state.hunters).map(([k, h]) => [k, { ...h, station: null }])) as typeof g.state.hunters;
    g.equip('main', 0, g.craftGear('beastBlade')!.uid);
    const f = new Field(g);
    f.setView(390, 420);
    const hp = 1e12;
    f.enemies.push(enemy({ id: 1, x: 50, hp, maxHp: hp }));
    const hits: number[] = [];
    for (let t = 0; t < 1 / g.shooterRate('main') + 0.3; t += 0.01) {
      f.update(0.01);
      for (const e of f.drainEvents()) if (e.type === 'hit') hits.push(e.dmg);
    }
    expect(hits.length).toBe(WEAPON_CLASSES.dagger.thrusts);
    expect(f.enemies[0].kx).toBeGreaterThan(WEAPON_CLASSES.dagger.knock! * 0.5); // shoved back after the last stab
    // A spear hits everything in a wide band in front, and pushes each one back.
    const g2 = stocked();
    g2.state.hunters = g.state.hunters;
    g2.equip('main', 0, g2.craftGear('ironSpear')!.uid);
    const f2 = new Field(g2);
    f2.setView(390, 420);
    f2.enemies.push(enemy({ id: 1, x: 60, y: 0, hp, maxHp: hp }), enemy({ id: 2, x: 120, y: 18, hp, maxHp: hp }), enemy({ id: 3, x: 150, y: -15, hp, maxHp: hp }));
    for (let t = 0; t < 1 / g2.shooterRate('main') + 0.02; t += 0.01) f2.update(0.01);
    expect(f2.enemies.filter((e) => e.hp < hp)).toHaveLength(3);
    for (const e of f2.enemies) expect(e.kx).toBeGreaterThan(50);
  });

  it('a hammer is slow and crushing, and knocks monsters much further than other weapons', () => {
    const h = WEAPON_CLASSES.hammer;
    for (const [id, c] of Object.entries(WEAPON_CLASSES)) if (id !== 'hammer' && !c.summon) {
      expect(h.rate).toBeLessThan(c.rate);
      expect(h.knock ?? 0).toBeGreaterThan(c.knock ?? 0);
    }
    expect(h.damage).toBeGreaterThan(2);
  });

  it('magic: scepter bolts bounce; a staff casts a big spell every 6th attack; a focus bursts around the Hunter; a tome summons a spirit', () => {
    const fresh = (gear: Parameters<Game['craftGear']>[0]) => {
      const g = stocked();
      g.state.hunters = Object.fromEntries(Object.entries(g.state.hunters).map(([k, h]) => [k, { ...h, station: null }])) as typeof g.state.hunters;
      g.equip('main', 0, g.craftGear(gear)!.uid);
      const f = new Field(g);
      f.setView(390, 420);
      return { g, f };
    };
    const hp = 1e12;
    const run = (f: Field, secs: number) => {
      const ev: ReturnType<Field['drainEvents']> = [];
      for (let t = 0; t < secs; t += 0.01) {
        f.update(0.01);
        ev.push(...f.drainEvents());
      }
      return ev;
    };
    // Scepter: one bolt, three monsters close together: it bounces on to the other two.
    {
      const { g, f } = fresh('voidScepter');
      f.enemies.push(enemy({ id: 1, x: 150, hp, maxHp: hp }), enemy({ id: 2, x: 210, y: 40, hp, maxHp: hp }), enemy({ id: 3, x: 210, y: -40, hp, maxHp: hp }));
      run(f, 1 / g.shooterRate('main') + 0.6);
      expect(f.enemies.filter((e) => e.hp < hp)).toHaveLength(3);
    }
    // Staff: 5 bolts, then its element's spell (the Gravewood Staff's: Raise Dead, cursing the ground).
    {
      const { g, f } = fresh('gravewoodStaff');
      f.enemies.push(enemy({ id: 1, x: 150, r: 20, hp, maxHp: hp }));
      const ev = run(f, 6 / g.shooterRate('main') + 0.6);
      expect(staffSpell(gearDef('gravewoodStaff'))).toBe('raiseDead');
      expect(f.zones.filter((z) => z.kind === 'raiseDead')).toHaveLength(1);
      expect(f.weaponStatus('main')?.text).toBe('RECHARGING!'); // the staff's cooldown after its spell
      expect(ev.filter((e) => e.type === 'hit').length).toBeGreaterThanOrEqual(6);
    }
    // Focus: a burst hits everything around the Hunter, front and back.
    {
      const { g, f } = fresh('umbralFocus'); // (the Ember Focus sends a wave instead)
      f.enemies.push(enemy({ id: 1, x: 70, hp, maxHp: hp }), enemy({ id: 2, x: -70, hp, maxHp: hp }), enemy({ id: 3, x: 300, hp, maxHp: hp }));
      run(f, 1 / g.shooterRate('main') + 0.02);
      expect(f.enemies.filter((e) => e.hp < hp).map((e) => e.id).sort()).toEqual([1, 2]);
    }
    // Tome: a spirit appears, goes for a monster and bites it, then fades.
    {
      const { g, f } = fresh('wispTome');
      f.enemies.push(enemy({ id: 1, x: 200, hp, maxHp: hp }));
      run(f, 1 / g.shooterRate('main') + 0.05);
      expect(f.summons).toHaveLength(1);
      expect(f.weaponStatus('main')?.text).toBe('SUMMONING!'); // readying the next one
      run(f, 3);
      expect(f.enemies[0].hp).toBeLessThan(hp);
      f.enemies = [];
      run(f, shapedClass('wispTome').summon!.duration);
      expect(f.summons).toHaveLength(0);
    }
  });

  it("the Wolf Spirit tome's wolves lunge on a cooldown, striking for ×2.5 instead of the tome's hit; only that ability gets a cooldown icon", () => {
    const g = stocked();
    g.state.hunters = Object.fromEntries(Object.entries(g.state.hunters).map(([k, h]) => [k, { ...h, station: null }])) as typeof g.state.hunters;
    g.equip('main', 0, g.craftGear('wolfTome')!.uid);
    const f = new Field(g);
    f.setView(390, 420);
    const hp = 1e12;
    f.enemies.push(enemy({ id: 1, x: 220, hp, maxHp: hp }));
    const hits: number[] = [];
    for (let t = 0; t < 1 / g.shooterRate('main') + 2; t += 0.01) {
      f.update(0.01);
      for (const e of f.drainEvents()) if (e.type === 'hit') hits.push(e.dmg);
    }
    expect(f.summons[0]?.look).toBe('wolf');
    const strike = Math.min(...hits);
    expect(Math.max(...hits) / strike).toBeCloseTo(2.5 / WEAPON_CLASSES.tome.summon!.hit!); // the lunge
    const icons = f.cooldowns();
    expect(icons.map((c) => c.key)).toEqual(['item:wolfTome']); // the lunge, not the tome's own summoning
    expect(icons[0].progress).toBeLessThan(1);
  });

  it('a Guild Hunter holding a tome summons its creatures too (with their own lunge cooldown)', () => {
    const g = stocked();
    g.state.hunters = Object.fromEntries(Object.entries(g.state.hunters).map(([k, h]) => [k, { ...h, station: null }])) as typeof g.state.hunters;
    expect(g.station('glimmer', g.state.area)).toBe(true);
    g.equip('glimmer', 0, g.craftGear('wolfTome')!.uid);
    const f = new Field(g);
    f.setView(390, 420);
    const hp = 1e12;
    f.update(0);
    const gl = f.helpers.find((h) => h.id === 'glimmer')!;
    f.enemies.push(enemy({ id: 1, x: gl.x + 120, y: gl.y, hp, maxHp: hp }));
    for (let t = 0; t < 1 / g.shooterRate('glimmer') + 2; t += 0.01) {
      f.update(0.01);
      f.drainEvents();
      // Held where it is (your Hunter's shots would push it back out of reach).
      Object.assign(f.enemies[0], { kx: 0, ky: 0 });
    }
    expect(f.summons.some((s) => s.who === 'glimmer' && s.look === 'wolf')).toBe(true);
    expect(f.enemies[0].hp).toBeLessThan(hp);
    expect(f.weaponStatus('glimmer')?.text).toBe('SUMMONING!');
    expect(f.cooldowns().some((c) => c.key === 'item:glimmer:wolfTome')).toBe(true);
    // Unequipping the tome dismisses its creatures.
    g.equip('glimmer', 0, null);
    f.update(0.01);
    expect(f.summons.filter((s) => s.who === 'glimmer')).toHaveLength(0);
  });

  it('tap abilities: unlocked in the skill tree, equipped one at a time; each sets off its element on everything the blast hits', () => {
    let seed = 7;
    const g = new Game(newGame(0), () => ((seed = (seed * 16807) % 2147483647) / 2147483647));
    g.state.main.trains = 2000;
    expect(g.setTapAbility('flame')).toBe(false); // locked
    expect(g.tapAbility).toBeNull();
    // Flame Burst and Frost Nova sit on the first diamond's wings; Thunderclap and Melting Miasma on the second's.
    const path = [
      ...['root', 'power', 'power', 'power', 'power', 'power', 'speed', 'speed', 'speed', 'speed', 'speed', 'recovery', 'recovery', 'recovery'],
      ...['power2', 'recovery2', 'eagleEye', 'flameTap', 'frostTap', 'speed2', 'wideTaps', 'wideTaps', 'earthTap', 'venomTap', 'capstone'],
      ...['power2', 'power2', 'power2', 'power2', 'recovery2', 'recovery2', 'recovery2', 'eagleEye', 'prosperity', 'prosperity'],
      ...['reach', 'reach', 'reach', 'deadlyTaps', 'thunderTap', 'longShot', 'extendedEffects', 'meltingMiasma'],
    ];
    for (const k of path) expect(g.learn('main', k), k).toBe(true);
    const f = new Field(g);
    f.setView(390, 420);
    const hp = 1e12;
    const fresh = () => {
      f.enemies = [enemy({ id: 1, x: 0, y: 0, hp, maxHp: hp }), enemy({ id: 2, x: 60, y: 0, hp, maxHp: hp })];
      f.drainEvents();
    };
    // Plain blast: your weapon's damage type, no effect.
    fresh();
    f.tap(0, 0);
    expect(f.enemies[0].burn).toBeUndefined();
    expect(f.enemies[0].slow ?? 0).toBe(0);
    // Flame Burst: Fire, and everything hit burns.
    expect(g.setTapAbility('flame')).toBe(true);
    expect(g.tapDamageType).toBe('fire');
    fresh();
    f.tap(0, 0);
    expect(f.enemies[0].burn).toBeDefined();
    // Frost Nova: when it's ready, frozen in place, then chilled; the next taps (still recharging) just hurt.
    g.setTapAbility('frost');
    fresh();
    f.frostCd = 0;
    f.tap(0, 0);
    const hold = FROST_NOVA.freeze * g.effectDurationMult('main');
    expect(f.enemies[0].held).toBeCloseTo(hold);
    expect(f.enemies[0].slow).toBeCloseTo(hold + FROST_TAP_CHILL * g.effectDurationMult('main')); // longer with Extended Effects
    expect(f.drainEvents().some((e) => e.type === 'blast' && e.spell)).toBe(true);
    fresh();
    f.tap(0, 0);
    expect(f.enemies[0].held ?? 0).toBe(0);
    expect(f.drainEvents().some((e) => e.type === 'blast' && e.spell)).toBe(false);
    expect(f.cooldowns().some((c) => c.key === 'tap:frost')).toBe(true);
    // Thunderclap: when ready, every monster the tap hits arcs to another within twice the tap's reach, and the
    // thunder comes down (the blast's spell); then it recharges, and taps just deal Lightning damage.
    g.setTapAbility('thunder');
    fresh();
    f.tapCd = 0;
    f.tap(-2000, -2000); // hits nothing: no thunder, and it stays ready
    expect(f.drainEvents().some((e) => e.type === 'beam' || (e.type === 'blast' && e.spell))).toBe(false);
    // The second monster sits outside the tap but inside twice its radius.
    f.enemies[1].x = g.tapRadius * 1.6;
    f.tap(0, 0);
    const ev = f.drainEvents();
    expect(ev.some((e) => e.type === 'blast' && e.spell)).toBe(true);
    expect(ev.some((e) => e.type === 'beam' && e.zigzag && e.x2 === f.enemies[1].x)).toBe(true);
    expect(f.cooldowns().some((c) => c.key === 'tap:thunder')).toBe(true);
    fresh();
    f.tap(0, 0);
    expect(f.drainEvents().some((e) => e.type === 'beam' || (e.type === 'blast' && e.spell))).toBe(false); // recharging
    // Melting Miasma (Acid): everything hit is splashed with acid, and an acid puddle is left behind, at most once
    // per cooldown.
    g.setTapAbility('miasma');
    expect(g.tapDamageType).toBe('acid');
    fresh();
    f.enemies[0].type = 'wolf';
    f.puddles = [];
    f.miasmaCd = 0;
    f.tap(0, 0);
    expect(f.enemies[0].acidPuddle).toBeDefined();
    const left = (): number => f.puddles.filter((p) => p.dtype === 'acid' && p.shooter === 'main' && p.r === g.tapRadius).length;
    expect(left()).toBe(1);
    f.tap(0, 0);
    expect(left()).toBe(1); // still recharging
    expect(f.cooldowns().some((c) => c.key === 'tap:miasma')).toBe(true);
    // Unequip: back to a plain blast; and a save keeps the equipped one.
    g.setTapAbility('frost');
    expect(deserialize(serialize(g.state))!.main.tapAbility).toBe('frost');
    g.setTapAbility(null);
    expect(g.tapAbility).toBeNull();
  });

  it('the newer tap abilities: Earthshatter, Venom Cloud and the four Ascended ones each go off on their cooldown', () => {
    const g = new Game(newGame(0), () => 0.5);
    g.state.main.trains = 300;
    Object.assign(g.state.main.skills, { earthTap: 1, venomTap: 1 });
    g.state.main.skills2 = { sunTap: 1, witherTap: 1, echoTap: 1, collapseTap: 1 };
    for (const id of ['earth', 'venom', 'sun', 'wither', 'echo', 'collapse'] as const) expect(g.tapAbilityUnlocked(id), id).toBe(true);
    const f = new Field(g);
    f.setView(390, 420);
    const fresh = (hp = 1e12) => {
      f.enemies = [enemy({ id: 1, x: 0, y: 0, hp, maxHp: hp, type: 'wolf' }), enemy({ id: 2, x: 40, y: 0, hp, maxHp: hp, type: 'wolf' })];
      f.zones = [];
      f.spellHits = [];
      f.tapCd = 0;
      f.drainEvents();
    };
    // Earthshatter: Physical taps, and boulders roll out every way; a second tap while it recharges sends none.
    g.setTapAbility('earth');
    expect(g.tapDamageType).toBe('physical');
    fresh();
    f.tap(0, 0);
    expect(f.zones.filter((z) => z.kind === 'boulder')).toHaveLength(TAP_EFFECTS.earth.count);
    f.tap(0, 0);
    expect(f.zones.filter((z) => z.kind === 'boulder')).toHaveLength(TAP_EFFECTS.earth.count);
    expect(f.cooldowns().some((c) => c.key === 'tap:earth')).toBe(true);
    // Venom Cloud: poisons what it hits and leaves a cloud.
    g.setTapAbility('venom');
    fresh();
    f.tap(0, 0);
    expect(f.enemies[0].poison).toBeDefined();
    expect(f.zones.some((z) => z.kind === 'poisonMist')).toBe(true);
    // Sunburst: beams on the toughest monster near the tap.
    g.setTapAbility('sun');
    fresh();
    f.enemies[1].hp = 2e12;
    f.enemies[1].maxHp = 2e12;
    f.tap(0, 0);
    expect(f.spellHits).toHaveLength(TAP_EFFECTS.sun.hits);
    expect(f.spellHits.every((h) => h.x === 40)).toBe(true);
    // Withering Touch: curses what it hits, and a cursed monster's death passes the curse on.
    g.setTapAbility('wither');
    fresh();
    f.tap(0, 0);
    expect(f.enemies[0].wither).toBeDefined();
    f.enemies[1].wither = undefined;
    f.enemies.push(enemy({ id: 3, x: 20, y: 20, hp: 1e12, maxHp: 1e12, type: 'wolf' }));
    f.enemies[0].hp = 1;
    f.tap(0, 0); // recharging: no new curse, but it finishes off the cursed one
    expect(f.enemies.some((e) => e.id === 1)).toBe(false);
    expect(f.enemies.some((e) => e.wither)).toBe(true);
    // Arcane Echo: strips resistances, and the tap goes off again half a second later.
    g.setTapAbility('echo');
    fresh();
    f.tap(0, 0);
    expect(f.drainEvents().filter((e) => e.type === 'blast')).toHaveLength(1);
    f.update(TAP_EFFECTS.echo.delay + 0.05);
    expect(f.drainEvents().filter((e) => e.type === 'blast')).toHaveLength(1);
    // Collapse: a gravity well where the tap landed.
    g.setTapAbility('collapse');
    fresh();
    f.tap(0, 0);
    expect(f.zones.some((z) => z.kind === 'gravityAnchor' && z.x === 0 && z.y === 0)).toBe(true);
  });

  it("a tap ability's effect is shrugged off by Guardians like a tap is", () => {
    const g = new Game(newGame(0), () => 0.99);
    g.state.main.trains = 300;
    g.state.main.skills2 = { sunTap: 1 };
    g.setTapAbility('sun');
    const f = new Field(g);
    f.setView(390, 420);
    const hit = (boss: boolean): number => {
      f.enemies = [enemy({ id: 1, x: 0, y: 0, hp: 1e15, maxHp: 1e15, type: 'wolf', boss })];
      f.spellHits = [];
      f.tapCd = 0;
      f.tap(0, 0);
      const before = f.enemies[0].hp;
      f.update(1);
      return before - f.enemies[0].hp;
    };
    const plain = hit(false);
    expect(hit(true)).toBeLessThan(plain * 0.5);
  });

  it('your Hunter: Quick Casting shortens cooldowns, Extended Effects lengthens effects, Apex Hunter adds a shot', () => {
    const g = new Game(newGame(0), () => 0.5);
    g.state.main.trains = 300;
    const sk = g.state.main.skills;
    expect(g.cooldownMult('main')).toBe(1);
    expect(g.effectDurationMult('main')).toBe(1);
    Object.assign(sk, { will: 3, extendedEffects: 3 });
    expect(g.cooldownMult('main')).toBeCloseTo(0.7);
    expect(g.effectDurationMult('main')).toBeCloseTo(1.3);
    // Frost Nova's chill lasts 30% longer.
    Object.assign(sk, { frostTap: 1 });
    g.setTapAbility('frost');
    const f = new Field(g);
    f.setView(390, 420);
    f.enemies = [enemy({ id: 1, x: 0, y: 0, hp: 1e12, maxHp: 1e12 })];
    f.tap(0, 0);
    expect(f.enemies[0].slow).toBeCloseTo((FROST_NOVA.freeze + FROST_TAP_CHILL) * 1.3);
    // Apex Hunter: one more projectile per shot.
    expect(g.tree('main').multishot).toBe(0);
    sk.capstone = 1;
    expect(g.tree('main').multishot).toBe(1);
  });

  it('Brutal Criticals raise crit damage; Flame Burst ignites on a cooldown; Guild Hunters\' cooldown nodes speed up their specials', () => {
    const g = new Game(newGame(0), () => 0.99); // no crits
    g.state.main.trains = 300;
    const sk = g.state.main.skills;
    expect(g.critMultOf('main')).toBeCloseTo(CRIT_MULT);
    sk.brutalCriticals = 1;
    expect(g.critMultOf('main')).toBeCloseTo(CRIT_MULT * 1.5);
    // Flame Burst: every tap deals Fire damage, but only a ready one sets monsters ablaze.
    Object.assign(sk, { flameTap: 1 });
    g.setTapAbility('flame');
    const f = new Field(g);
    f.setView(390, 420);
    f.enemies = [enemy({ id: 1, x: 0, y: 0, hp: 1e12, maxHp: 1e12, type: 'wolf' })];
    f.tap(0, 0);
    expect(f.enemies[0].burn).toBeTruthy();
    f.enemies[0].burn = undefined;
    f.tap(0, 0);
    expect(f.enemies[0].burn).toBeFalsy();
    expect(f.cooldowns().some((c) => c.key === 'tap:flame')).toBe(true);
    // Glimmer's Quick Incantation: fireballs come 5% sooner per rank.
    g.state.hunters.glimmer.skills = { quickCast: 4 };
    expect(g.cooldownMult('glimmer')).toBeCloseTo(0.8);
  });

  it('spells: every element has one; each spell hits, staffs cast their element\'s, and ranged and magic weapons can be enchanted with them', () => {
    const g = new Game(newGame(0), () => 0.5);
    g.state.main.trains = 50;
    for (const t of Object.keys(TYPE_SPELLS) as Array<keyof typeof TYPE_SPELLS>) if (t !== 'physical') expect(TYPE_SPELLS[t].length).toBeGreaterThan(0);
    for (const id of Object.keys(SPELLS) as SpellId[]) {
      const f = new Field(g);
      f.setView(390, 420);
      // A pack of tough wolves in front of the Hunter, close together.
      f.enemies = Array.from({ length: 6 }, (_, i) => enemy({ id: i + 1, type: 'wolf', x: (i % 3) * 18 - 18, y: -120 - Math.floor(i / 3) * 18, hp: 1e9, maxHp: 1e9 }));
      const api = f as unknown as { castSpell: (...a: unknown[]) => void };
      api.castSpell('main', 0, 0, id, f.enemies[0], { base: 100 });
      for (let i = 0; i < 7 * 30; i++) f.update(1 / 30);
      const dealt = f.enemies.reduce((a, e) => a + (1e9 - e.hp), 0);
      expect(dealt, id).toBeGreaterThan(0);
    }
    // Plague spreads by touch.
    {
      const f = new Field(g);
      f.setView(390, 420);
      f.enemies = [enemy({ id: 1, type: 'wolf', x: 0, y: -150, hp: 1e9, maxHp: 1e9 }), enemy({ id: 2, type: 'wolf', x: 200, y: -150, hp: 1e9, maxHp: 1e9 })];
      (f as unknown as { castSpell: (...a: unknown[]) => void }).castSpell('main', 0, 0, 'plague', f.enemies[0], { base: 100 });
      expect(f.enemies[0].plague).toBeTruthy();
      expect(f.enemies[1].plague).toBeFalsy();
      f.enemies[1].x = 15; // walks into it
      f.update(1 / 30);
      expect(f.enemies[1].plague).toBeTruthy();
    }
    // Cast by the very blow that slays its target, with no other monster near: it lands where the target fell, and
    // the monsters elsewhere are left where they are (an average of no monsters is no place at all).
    for (const id of ['gravityAnchor', 'acidRain', 'raiseDead'] as SpellId[]) {
      const f = new Field(g);
      f.setView(390, 420);
      f.enemies = [enemy({ id: 1, type: 'wolf', x: 120, y: -150, hp: 0, maxHp: 1 }), enemy({ id: 2, type: 'wolf', x: -180, y: 190, hp: 1e9, maxHp: 1e9 })];
      (f as unknown as { castSpell: (...a: unknown[]) => void }).castSpell('main', 120, -150, id, f.enemies[0], { base: 100 });
      expect([f.zones[0].x, f.zones[0].y], id).toEqual([120, -150]);
      for (let i = 0; i < 30; i++) f.update(1 / 30);
      for (const e of f.enemies) expect(Number.isFinite(e.x + e.y + e.kx + e.ky), id).toBe(true);
    }
    // Raise Dead: a monster dying on cursed ground gets back up for the Hunter.
    {
      const f = new Field(g);
      f.setView(390, 420);
      f.enemies = [enemy({ id: 1, type: 'wolf', x: 0, y: -150, hp: 1e9, maxHp: 1e9 }), enemy({ id: 2, type: 'wolf', x: 10, y: -150, hp: 1, maxHp: 1 })];
      (f as unknown as { castSpell: (...a: unknown[]) => void }).castSpell('main', 0, 0, 'raiseDead', f.enemies[0], { base: 100 });
      f.update(0.6);
      expect(f.summons.some((s) => s.risen?.enemy === 'wolf')).toBe(true);
    }
    // Staffs cast their element's spell, neighbouring staffs of one element taking turns.
    const staffs = GEAR.filter((d) => d.weaponClass === 'staff');
    for (const d of staffs) if (d.damageType !== 'physical') expect(TYPE_SPELLS[d.damageType!]).toContain(staffSpell(d));
    expect(new Set(staffs.filter((d) => d.damageType === 'fire').map(staffSpell)).size).toBe(2);
    // Spell enchantments fit bows and staffs, not swords or armor.
    const ench = ENCHANTS[spellEnchantId('fireball')];
    expect(ench.fits(gearDef('emberLongbow'))).toBe(true);
    expect(ench.fits(staffs[0])).toBe(true);
    expect(ench.fits(GEAR.find((d) => d.weaponClass === 'sword')!)).toBe(false);
    expect(ench.fits(gearDef('bonePlate'))).toBe(false);
  });

  it('new spell effects: Lightning Ball zaps then bursts, Poison Spray poisons its cone, and the Eye of Flame beams through a line', () => {
    const g = new Game(newGame(0), () => 0.5);
    g.state.main.trains = 50;
    type Api = { castSpell: (...a: unknown[]) => void; unique: (...a: unknown[]) => boolean };
    // Lightning Ball: drifts out, zapping what's near it, then bursts at the end of its life.
    {
      const f = new Field(g);
      f.setView(390, 420);
      f.enemies = Array.from({ length: 4 }, (_, i) => enemy({ id: i + 1, type: 'wolf', x: i * 20 - 30, y: -110, hp: 1e9, maxHp: 1e9 }));
      (f as unknown as Api).castSpell('main', 0, 0, 'lightningBall', f.enemies[0], { base: 100 });
      expect(f.zones.some((z) => z.kind === 'lightningBall')).toBe(true);
      const ev: ReturnType<Field['drainEvents']> = [];
      for (let i = 0; i < 4 * 30; i++) {
        f.update(1 / 30);
        ev.push(...f.drainEvents());
      }
      expect(ev.some((e) => e.type === 'beam' && e.zigzag)).toBe(true);
      expect(ev.some((e) => e.type === 'spell' && e.fx === 'lburst')).toBe(true);
      expect(f.zones.some((z) => z.kind === 'lightningBall')).toBe(false);
    }
    // Poison Spray: everything in the cone in front is hit and poisoned, nothing behind.
    {
      const f = new Field(g);
      f.setView(390, 420);
      f.enemies = [enemy({ id: 1, type: 'wolf', x: 0, y: -100, hp: 1e9, maxHp: 1e9 }), enemy({ id: 2, type: 'wolf', x: 0, y: 100, hp: 1e9, maxHp: 1e9 })];
      (f as unknown as Api).castSpell('main', 0, 0, 'poisonSpray', f.enemies[0], { base: 100 });
      expect(f.enemies[0].hp).toBeLessThan(1e9);
      expect(f.enemies[0].poison).toBeTruthy();
      expect(f.enemies[1].hp).toBe(1e9);
    }
    // Eye of Flame: an eye opens, and a moment later its beam hits every monster on its line (the one it looked at too).
    {
      const f = new Field(g);
      f.setView(390, 420);
      f.enemies = Array.from({ length: 5 }, (_, i) => enemy({ id: i + 1, type: 'wolf', x: 0, y: -40 - i * 30, hp: 1e9, maxHp: 1e9 }));
      expect((f as unknown as Api).unique('main', 0, 0, 'eyeOfFlame', 100)).toBe(true);
      const ev = f.drainEvents();
      expect(ev.some((e) => e.type === 'spell' && e.fx === 'eye')).toBe(true);
      expect(f.enemies.every((e) => e.hp === 1e9)).toBe(true); // not yet: the eye is still opening
      for (let i = 0; i < 30; i++) f.update(1 / 30);
      expect(f.enemies.filter((e) => e.hp < 1e9).length).toBeGreaterThanOrEqual(1);
    }
    // Only the Supernova Rifle carries the Eye of Flame; the new spells aren't drawn into any piece's built-ins.
    expect(GEAR.filter((d) => d.builtIn?.some((b) => b.id === 'eyeOfFlame')).map((d) => d.id)).toEqual(['supernovaRifle']);
    expect(GEAR.some((d) => d.builtIn?.some((b) => b.id === 'spellLightningBall' || b.id === 'spellPoisonSpray'))).toBe(false);
    // A magic weapon's shots carry their element's look, and a gear pulse names its element.
    {
      const f = new Field(g);
      f.setView(390, 420);
      (f as unknown as { shoot: (...a: unknown[]) => void }).shoot('main', 'spark', 0, 0, 0, 300, 300, { dtype: 'fire' });
      expect(f.bullets[0].art).toBe('fire');
      f.enemies = [enemy({ id: 1, type: 'wolf', x: 40, y: 0, hp: 1e9, maxHp: 1e9 })];
      (f as unknown as { abilityBurst: (...a: unknown[]) => void }).abilityBurst('main', 0, 0, 90, 100, 'lightning');
      expect(f.drainEvents().some((e) => e.type === 'nova' && e.pulse === 'lightning')).toBe(true);
    }
  });

  it('summoners: the Broodmother keeps her distance and sends spiders (more when she dies), Cultists stop to raise a skeleton, Necromancers raise two; minions are worth nothing', () => {
    const g = new Game(newGame(0), () => 0.5);
    const setUp = (type: EnemyId, x: number) => {
      const f = new Field(g);
      f.setView(390, 420);
      const def = enemyDef(type);
      const e = enemy({ id: 1, type, x, y: 0, hp: 1e6, maxHp: 1e6, r: def.radius, speed: 40, summon: { cd: 0.1, stop: 0 } });
      f.enemies = [e];
      return { f, e };
    };
    // The Broodmother stops short of the Hunters, sends spiders (in their own art, up to her cap) and never stuns.
    {
      const { f, e } = setUp('fireDrake', 400);
      for (let i = 0; i < 20 * 30; i++) f.update(1 / 30);
      expect(Math.hypot(e.x, e.y)).toBeGreaterThanOrEqual(enemyDef('fireDrake').summoner!.standoff! - 2);
      expect(e.fleeing).toBe(false);
      const spiders = () => f.enemies.filter((o) => o.minion === e.id && o.hp > 0);
      expect(spiders().length).toBeGreaterThan(0);
      expect(spiders().length).toBeLessThanOrEqual(enemyDef('fireDrake').summoner!.max);
      expect(spiders().every((o) => o.art === 'spider-black' && !o.summon)).toBe(true);
      // A spider's kill is worth nothing: no gold and no kill credit.
      const kills = g.state.bestiary.fireDrake.kills;
      const gold = g.state.gold;
      const s = spiders()[0];
      (f as unknown as { damage: (...a: unknown[]) => void }).damage(s, 1e9, false, 0, 0, 'main', 'physical');
      expect(g.state.bestiary.fireDrake.kills).toBe(kills);
      expect(g.state.gold).toBe(gold);
      // When she dies, out comes the rest of her brood.
      f.enemies = f.enemies.filter((o) => o.minion !== e.id);
      (f as unknown as { damage: (...a: unknown[]) => void }).damage(e, 1e9, false, 0, 0, 'main', 'physical');
      expect(f.enemies.filter((o) => o.minion === e.id).length).toBe(enemyDef('fireDrake').summoner!.onDeath);
    }
    // A Cultist stops to chant, then a skeleton rises beside it; it walks on afterwards.
    {
      const { f, e } = setUp('cultist', 250);
      f.update(0.2);
      expect(e.summon!.stop).toBeGreaterThan(0);
      const x = e.x;
      f.update(0.3);
      expect(e.x).toBe(x); // standing still
      for (let i = 0; i < 30; i++) f.update(1 / 30);
      expect(f.enemies.filter((o) => o.minion === e.id && o.type === 'skeleton').length).toBe(1);
      expect(e.summon!.stop).toBeLessThanOrEqual(0); // done chanting: it walks on
    }
    // A Necromancer raises two skeletons at a time.
    {
      const { f, e } = setUp('necromancer', 250);
      f.update(0.2);
      expect(f.enemies.filter((o) => o.minion === e.id && o.type === 'skeleton').length).toBe(2);
    }
  });

  it('stone magic: Physical magic weapons hurl rocks, stone tomes raise golems, and a boulder rolls until the monsters stop it', () => {
    const g = new Game(newGame(0), () => 0.5);
    g.state.main.trains = 50;
    // A boulder crushes each monster in its path once, slowing each time, then stops and breaks.
    const f = new Field(g);
    f.setView(390, 420);
    f.enemies = Array.from({ length: 7 }, (_, i) => enemy({ id: i + 1, type: 'wolf', x: 0, y: -60 - i * 40, hp: 1e9, maxHp: 1e9 }));
    (f as unknown as { castSpell: (...a: unknown[]) => void }).castSpell('main', 0, 0, 'boulder', f.enemies[0], { base: 100 });
    const ev: ReturnType<Field['drainEvents']> = [];
    for (let i = 0; i < 6 * 30; i++) {
      f.update(1 / 30);
      ev.push(...f.drainEvents());
    }
    expect(f.enemies.filter((e) => e.hp < 1e9).length).toBeGreaterThanOrEqual(3);
    expect(ev.some((e) => e.type === 'spell' && e.fx === 'break')).toBe(true);
    expect(f.zones.some((z) => z.kind === 'boulder')).toBe(false);
    // Physical staffs cast stone spells; stone tomes summon stone golems (Constructs).
    expect(TYPE_SPELLS.physical).toEqual(['boulder', 'rockfall']);
    expect(staffSpell(gearDef('boulderStaff'))).toBe('boulder');
    expect(gearDef('boulderStaff').damageType).toBe('physical');
    // Tomes call up a monster of their area: the Tome of the Golem the Ore Golems of the Cinder Caves (Constructs).
    expect(gearDef('golemTome').summon).toMatchObject({ look: 'monster', art: 'oreGolem', name: 'ore golem' });
    expect(gearDef('golemTome').summonType).toBe('construct');
    expect(gearDef('featherTome').summon?.art).toBe('harpy');
    expect(gearDef('featherTome').summonType).toBe('beast');
    // A Pebble Wand's bolts are rocks.
    const s = g.state;
    s.inventory.push({ uid: 900, base: 'pebbleWand', stars: 1 } as (typeof s.inventory)[number]);
    g.equip('main', 0, 900);
    const f2 = new Field(g);
    f2.setView(390, 420);
    f2.enemies = [enemy({ id: 1, x: 0, y: -150, hp: 1e9, maxHp: 1e9 })];
    for (let i = 0; i < 30 && !f2.bullets.length; i++) f2.update(1 / 30);
    expect(f2.bullets[0]?.kind).toBe('rock');
  });

  it('melee arts: enchanted melee weapons send out waves, phantom spears and glaives, aftershocks, spectral and blast daggers in their element', () => {
    const setup = (base: Parameters<Game['craftGear']>[0], id: keyof typeof ENCHANTS) => {
      const g = new Game(newGame(0), () => 0); // every chance goes off
      g.state.main.trains = 50;
      g.state.inventory.push({ uid: 900, base, stars: 1, mods: [{ kind: 'enchant', id, q: 5, p: 5 }] } as (typeof g.state.inventory)[number]);
      g.equip('main', 0, 900);
      const f = new Field(g);
      f.setView(390, 420);
      return { g, f };
    };
    // Each art only fits its own kind of weapon.
    expect(ENCHANTS.artWave.fits(gearDef('slimeSword'))).toBe(true);
    expect(ENCHANTS.artWave.fits(gearDef('boneSpear'))).toBe(false);
    expect(ENCHANTS.artBlastDaggers.fits(gearDef('beastBlade'))).toBe(true);
    expect(ENCHANTS.artAftershock.fits(gearDef('emberLongbow'))).toBe(false);
    const fire = (g: Game, f: Field) => {
      const art = g.meleeArts('main')[0];
      (f as unknown as { meleeArt: (...a: unknown[]) => void }).meleeArt('main', 0, 0, -Math.PI / 2, art.art, art.power, g.weaponClassOf('main'), 'long');
    };
    const line = (n: number, gap: number) => Array.from({ length: n }, (_, i) => enemy({ id: i + 1, type: 'wolf', x: 0, y: -60 - i * gap, hp: 1e9, maxHp: 1e9 }));
    // Sword: a wave that flies out through every monster in its path.
    {
      const { g, f } = setup('slimeSword', 'artWave');
      f.enemies = line(3, 50);
      fire(g, f);
      expect(f.bullets.some((b) => b.kind === 'slash')).toBe(true);
      for (let i = 0; i < 30; i++) f.update(1 / 30);
      expect(f.enemies.filter((e) => e.hp < 1e9)).toHaveLength(3);
    }
    // Spear: a phantom spear stabbing out twice as far as the spear reaches.
    {
      const { g, f } = setup('boneSpear', 'artSpear');
      f.enemies = [enemy({ id: 1, type: 'wolf', x: 0, y: -300, hp: 1e9, maxHp: 1e9 })];
      expect(300).toBeGreaterThan(WEAPON_CLASSES.spear.reach! + 20);
      fire(g, f);
      expect(f.enemies[0].hp).toBeLessThan(1e9);
    }
    // Glaive: a phantom cleave far beyond the glaive's reach.
    {
      const { g, f } = setup('forestGlaive', 'artGlaive');
      f.enemies = [enemy({ id: 1, type: 'wolf', x: 0, y: -160, hp: 1e9, maxHp: 1e9 })];
      fire(g, f);
      expect(f.enemies[0].hp).toBeLessThan(1e9);
    }
    // Hammer: a second slam a moment later.
    {
      const { g, f } = setup('kingsMaul', 'artAftershock');
      f.enemies = [enemy({ id: 1, type: 'wolf', x: 0, y: -50, hp: 1e9, maxHp: 1e9 })];
      fire(g, f);
      expect(f.enemies[0].hp).toBe(1e9);
      for (let i = 0; i < 10; i++) f.update(1 / 30);
      expect(f.enemies[0].hp).toBeLessThan(1e9);
    }
    // Dagger: a spectral dagger through everything in its path.
    {
      const { g, f } = setup('beastBlade', 'artBigDagger');
      f.enemies = line(3, 60);
      fire(g, f);
      expect(f.bullets.some((b) => b.kind === 'bigDagger')).toBe(true);
      for (let i = 0; i < 30; i++) f.update(1 / 30);
      expect(f.enemies.filter((e) => e.hp < 1e9)).toHaveLength(3);
    }
    // Blast Daggers: a thrown dagger explodes, hurting the monsters around the one it hit.
    {
      const { f } = setup('beastBlade', 'artBlastDaggers');
      f.enemies = [enemy({ id: 1, type: 'wolf', x: 0, y: -200, hp: 1e9, maxHp: 1e9 }), enemy({ id: 2, type: 'wolf', x: 25, y: -215, hp: 1e9, maxHp: 1e9 })];
      for (let i = 0; i < 60; i++) f.update(1 / 30);
      expect(f.enemies[1].hp).toBeLessThan(1e9);
    }
  });

  it('ranged arts: Opening and Closing Shot hit harder, ammo and arrows explode, and Elemental Arrows burst with their element', () => {
    const setup = (base: Parameters<Game['craftGear']>[0], id: keyof typeof ENCHANTS) => {
      const g = new Game(newGame(0), () => 0); // every chance goes off
      g.state.main.trains = 50;
      g.state.inventory.push({ uid: 900, base, stars: 1, mods: [{ kind: 'enchant', id, q: 5, p: 5 }] } as (typeof g.state.inventory)[number]);
      g.equip('main', 0, 900);
      const f = new Field(g);
      f.setView(390, 420);
      return { g, f, api: f as unknown as Record<string, (...a: unknown[]) => unknown> };
    };
    // They fit guns or bows only.
    expect(ENCHANTS.artOpeningShot.fits(gearDef('bonePistol'))).toBe(true);
    expect(ENCHANTS.artOpeningShot.fits(gearDef('emberLongbow'))).toBe(false);
    expect(ENCHANTS.artElementalArrows.fits(gearDef('emberLongbow'))).toBe(true);
    expect(ENCHANTS.artElementalArrows.fits(gearDef('bonePistol'))).toBe(false);
    // Opening Shot: only the first round of a full magazine.
    {
      const { g, api } = setup('bonePistol', 'artOpeningShot');
      const cls = g.weaponClassOf('main')!;
      const full = (api.shotArts('main', cls, { cls: cls.name, ammo: cls.mag, reload: 0 }, 'long') as () => { dmg?: number })();
      const mid = (api.shotArts('main', cls, { cls: cls.name, ammo: cls.mag! - 1, reload: 0 }, 'long') as () => { dmg?: number })();
      expect(full.dmg).toBeGreaterThan(1.5);
      expect(mid.dmg).toBeUndefined();
    }
    // Closing Shot: only the last round.
    {
      const { g, api } = setup('frostRifle', 'artClosingShot');
      const cls = g.weaponClassOf('main')!;
      expect((api.shotArts('main', cls, { cls: cls.name, ammo: 1, reload: 0 }, 'long') as () => { dmg?: number })().dmg).toBeGreaterThan(1.5);
      expect((api.shotArts('main', cls, { cls: cls.name, ammo: cls.mag, reload: 0 }, 'long') as () => { dmg?: number })().dmg).toBeUndefined();
    }
    // Exploding Ammo: a round that hits blasts the monsters around.
    {
      const { f } = setup('bonePistol', 'artExplodingAmmo');
      f.enemies = [enemy({ id: 1, type: 'wolf', x: 0, y: -150, hp: 1e9, maxHp: 1e9 }), enemy({ id: 2, type: 'wolf', x: 25, y: -160, hp: 1e9, maxHp: 1e9 })];
      for (let i = 0; i < 45; i++) f.update(1 / 30);
      expect(f.enemies[1].hp).toBeLessThan(1e9);
    }
    // Elemental Arrows: a Fire bow's arrows explode in flame.
    {
      const { f } = setup('emberLongbow', 'artElementalArrows');
      f.enemies = [enemy({ id: 1, type: 'wolf', x: 0, y: -150, hp: 1e9, maxHp: 1e9 }), enemy({ id: 2, type: 'wolf', x: 30, y: -150, hp: 1e9, maxHp: 1e9 })];
      const ev: ReturnType<Field['drainEvents']> = [];
      for (let i = 0; i < 60; i++) {
        f.update(1 / 30);
        ev.push(...f.drainEvents());
      }
      expect(ev.some((e) => e.type === 'explode')).toBe(true);
      expect(f.enemies[1].hp).toBeLessThan(1e9);
    }
    // Every element's burst works (straight through the helper, an arrow of each type).
    {
      const { f, api } = setup('emberLongbow', 'artElementalArrows');
      for (const t of Object.keys(DAMAGE_TYPES) as Array<keyof typeof DAMAGE_TYPES>) {
        f.enemies = [enemy({ id: 1, type: 'wolf', x: 0, y: -150, hp: 1e9, maxHp: 1e9 }), enemy({ id: 2, type: 'wolf', x: 30, y: -150, hp: 1e9, maxHp: 1e9 })];
        api.elementalArrow({ shooter: 'main', kind: 'arrow', x: 0, y: -140, vx: 0, vy: -400, crit: false, pierce: 0, life: 1, hits: [], dmg: 1, dtype: t, elem: 1 }, f.enemies[0]);
        for (let i = 0; i < 30; i++) f.update(1 / 30);
        expect(f.enemies.some((e) => e.hp < 1e9) || f.enemies.some((e) => e.bleeds?.length), t).toBe(true);
      }
    }
  });

  it('more ranged arts: one pair per gun and bow', () => {
    const setup = (base: Parameters<Game['craftGear']>[0], id: keyof typeof ENCHANTS) => {
      const g = new Game(newGame(0), () => 0);
      g.state.main.trains = 50;
      g.state.inventory.push({ uid: 900, base, stars: 1, mods: [{ kind: 'enchant', id, q: 5, p: 5 }] } as (typeof g.state.inventory)[number]);
      g.equip('main', 0, 900);
      const f = new Field(g);
      f.setView(390, 420);
      return { g, f, api: f as unknown as Record<string, (...a: unknown[]) => unknown> };
    };
    const wolf = (id: number, x: number, y: number, hp = 1e9) => enemy({ id, type: 'wolf', x, y, hp, maxHp: 1e9 });
    const run = (f: Field, n: number) => {
      for (let i = 0; i < n; i++) f.update(1 / 30);
    };
    // Each fits its one weapon type.
    expect(ENCHANTS.artFanHammer.fits(gearDef('bonePistol'))).toBe(true);
    expect(ENCHANTS.artFanHammer.fits(gearDef('frostRifle'))).toBe(false);
    expect(ENCHANTS.artHarpoon.fits(gearDef('stringCrossbow'))).toBe(true);
    expect(ENCHANTS.artHarpoon.fits(gearDef('forestBow'))).toBe(false);
    // Pistol: Fan the Hammer empties the magazine at once; Point Blank hits harder up close.
    {
      const { f } = setup('bonePistol', 'artFanHammer');
      f.enemies = [wolf(1, 0, -100)];
      // One attack fans the whole magazine: a reload follows straight after the first shot.
      for (let i = 0; i < 30 && !f.bullets.length; i++) f.update(1 / 30);
      expect(f.bullets.length).toBeGreaterThan(1);
      expect(f.weaponStatus('main')?.text).toBe('RELOADING!');
    }
    {
      const { g, api } = setup('bonePistol', 'artPointBlank');
      const cls = g.weaponClassOf('main')!;
      const gun = { cls: cls.name, ammo: 3, reload: 0 };
      const near = (api.shotArts('main', cls, gun, 'long', 10, 200) as () => { dmg?: number })().dmg ?? 1;
      const far = (api.shotArts('main', cls, gun, 'long', 190, 200) as () => { dmg?: number })().dmg ?? 1;
      expect(near).toBeGreaterThan(far);
    }
    // Rifle: Overpenetration pierces one more per kill; Steady Aim builds crit chance until a reload.
    {
      const { f } = setup('frostRifle', 'artOverpenetration');
      f.enemies = [wolf(1, 0, -60, 1), wolf(2, 0, -100, 1), wolf(3, 0, -140, 1), wolf(4, 0, -180)];
      run(f, 75);
      expect(f.enemies.some((e) => e.id === 4 && e.hp < 1e9)).toBe(true);
    }
    {
      const { g, api } = setup('frostRifle', 'artSteadyAim');
      const cls = g.weaponClassOf('main')!;
      const fresh = (api.shotArts('main', cls, { cls: cls.name, ammo: 2, reload: 0, steady: 0 }, 'long') as () => { critBonus?: number })().critBonus ?? 0;
      const steady = (api.shotArts('main', cls, { cls: cls.name, ammo: 2, reload: 0, steady: 4 }, 'long') as () => { critBonus?: number })().critBonus ?? 0;
      expect(steady).toBeGreaterThan(fresh);
      expect((api.shotArts('main', cls, { cls: cls.name, ammo: 2, reload: 0, steady: 1e3 }, 'long') as () => { critBonus?: number })().critBonus).toBeCloseTo(MELEE_ARTS.steadyCap);
    }
    // Repeater: a bolt that misses ricochets to a monster; Suppressing Fire slows.
    {
      const { f, api } = setup('voidRepeater', 'artRicochet');
      // Fired off to the left, away from the monster: it misses, then bounces back toward it.
      f.enemies = [wolf(1, -160, -150)];
      api.shoot('main', 'bolt', 0, 0, Math.PI, 400, 100, { arts: { ricochet: true } });
      run(f, 40);
      expect(f.enemies[0].hp).toBeLessThan(1e9);
    }
    {
      const { f } = setup('thunderRepeater', 'artSuppressing');
      // (With every roll 0 the volley goes out at the edge of its fan: a second monster stands there.)
      f.enemies = [wolf(1, 0, -120), wolf(2, Math.cos(-Math.PI / 2 - 0.25) * 120, Math.sin(-Math.PI / 2 - 0.25) * 120)];
      run(f, 45);
      expect(f.enemies.some((e) => (e.slow ?? 0) > 0)).toBe(true);
    }
    // Shortbow: Double Nock looses a second arrow at another monster; Quick Draw stacks attack speed on kills.
    {
      const { f } = setup('forestBow', 'artDoubleNock');
      f.enemies = [wolf(1, 0, -100), wolf(2, 120, -40)];
      run(f, 30);
      expect(f.enemies.every((e) => e.hp < 1e9)).toBe(true);
    }
    {
      const { f, api } = setup('forestBow', 'artQuickDraw');
      const e = wolf(1, 0, -100, 1);
      f.enemies = [e];
      api.hitWith('main', e, 1, 0, 0);
      expect(api.frenzyMult('main')).toBeGreaterThan(1);
    }
    // Longbow: Volley of Rain brings arrows down around the target; Hunter's Mark makes it take more.
    {
      const { f, api } = setup('forestLongbow', 'artArrowRain');
      f.enemies = [wolf(1, 0, -150), wolf(2, 30, -150)];
      api.shoot('main', 'arrow', 0, 0, -Math.PI / 2, 400, 300, { arts: { rain: 0.5 } });
      run(f, 45);
      expect(f.enemies[1].hp).toBeLessThan(1e9);
    }
    {
      const { f, api } = setup('forestLongbow', 'artHuntersMark');
      const e = wolf(1, 0, -150);
      f.enemies = [e];
      api.shoot('main', 'arrow', 0, 0, -Math.PI / 2, 400, 300, { arts: { mark: 0.3 } });
      run(f, 30);
      expect(e.mark?.bonus).toBe(0.3);
      const before = e.hp;
      api.damage(e, 100, false, 0, 0);
      expect(before - e.hp).toBeCloseTo(130);
    }
    // Crossbow: Pinning Bolt holds it in place; Harpoon drags it back toward the Hunter.
    {
      const { f, api } = setup('stringCrossbow', 'artPinningBolt');
      const e = wolf(1, 0, -150);
      f.enemies = [e];
      api.shoot('main', 'arrow', 0, 0, -Math.PI / 2, 400, 300, { arts: { pin: 1 } });
      run(f, 15);
      expect(e.held).toBeGreaterThan(0);
    }
    {
      const { f, api } = setup('stringCrossbow', 'artHarpoon');
      const e = wolf(1, 0, -200);
      f.enemies = [e];
      api.shoot('main', 'arrow', 0, 0, -Math.PI / 2, 400, 300, { arts: { harpoon: true } });
      run(f, 20);
      expect(Math.abs(e.y)).toBeLessThan(170);
    }
  });

  it('multishot on ranged and magic; Piercing refines only on ranged, Ricochet only on magic; shot built-ins on either', () => {
    const bow = gearDef('sapBow');
    const staff = gearDef('soulfireStaff');
    const sword = gearDef('hornSword');
    expect([REFINES.multishot.fits(bow), REFINES.multishot.fits(staff), REFINES.multishot.fits(sword)]).toEqual([true, true, false]);
    expect([REFINES.pierce.fits(bow), REFINES.pierce.fits(staff)]).toEqual([true, false]);
    expect([REFINES.ricochet.fits(bow), REFINES.ricochet.fits(staff)]).toEqual([false, true]);
    for (const id of ['shotMultishot', 'shotPierce', 'shotRicochet'] as const) {
      expect([ENCHANTS[id].fits(bow), ENCHANTS[id].fits(staff), ENCHANTS[id].fits(sword)], id).toEqual([true, true, false]);
      expect(isUniqueEnchant(ENCHANTS[id]), id).toBe(false);
    }
    // A few pieces have one placed on them: ranged ones that ricochet or multishot, a wand that pierces.
    expect(gearDef('harpyBow').builtIn!.map((b) => b.id)).toContain('shotMultishot');
    expect(gearDef('voltPistol').builtIn!.map((b) => b.id)).toContain('shotRicochet');
    expect(gearDef('cometWand').builtIn!.map((b) => b.id)).toContain('shotPierce');
    // Enchanting never rolls them: they're only ever built in.
    const g = stocked();
    g.state.hunters = Object.fromEntries(Object.entries(g.state.hunters).map(([k, h]) => [k, { ...h, station: null }])) as typeof g.state.hunters;
    const item = g.craftGear('sapBow')!;
    expect(g.enchantsFor(item.uid).some((id) => id.startsWith('shot'))).toBe(false);
    // A Multishot refine: one more arrow per shot, at its share of the damage.
    g.equip('main', 0, item.uid);
    const share = modRoll(REFINES.multishot.range, false, bow.rarity, MOD_QUALITY_STEPS);
    item.mods = [{ kind: 'refine', stat: 'multishot', q: MOD_QUALITY_STEPS }];
    expect(g.weaponClassOf('main')!.multishot).toBeCloseTo(share);
    const f = new Field(g);
    f.setView(390, 420);
    f.enemies = [enemy({ id: 1, x: 0, y: -120, hp: 1e12, maxHp: 1e12 })];
    for (let t = 0; t < 3 && f.bullets.length < 2; t += 0.01) f.update(0.01);
    expect(f.bullets.length).toBe(2);
    expect(f.bullets.map((b) => b.dmg).sort()).toEqual([expect.closeTo(share), 1]);
    // Ricochet on a staff, and the shot built-ins, raise its bounces and pierce.
    const st = g.craftGear('soulfireStaff')!;
    g.equip('main', 0, st.uid);
    const before = g.weaponClassOf('main')!;
    st.mods = [{ kind: 'refine', stat: 'ricochet', q: MOD_QUALITY_STEPS }, { kind: 'enchant', id: 'shotPierce', q: MOD_QUALITY_STEPS, p: 0 }];
    const after = g.weaponClassOf('main')!;
    expect((after.bounces ?? 0) - (before.bounces ?? 0)).toBe(modRoll(REFINES.ricochet.range, true, staff.rarity, MOD_QUALITY_STEPS));
    expect((after.pierce ?? 0) - (before.pierce ?? 0)).toBe(modRoll(ENCHANTS.shotPierce.range, true, staff.rarity, MOD_QUALITY_STEPS));
  });

  it('gear variants: built-in effects and modifier slots follow each rarity\'s variants; Artifact and Exalted can be unique', () => {
    for (const d of GEAR) {
      if (d.starter) continue;
      // Very Rare and rarer armor's own ability (a Robe's Pulse, Heavy armor's Thorns) counts as its built-in effect, as when they were drawn.
      const own = d.effect || (d.identity && !['common', 'uncommon', 'rare'].includes(d.rarity)) ? 1 : 0;
      const fx = (d.builtIn?.length ?? 0) + own;
      const unique = d.builtIn?.some((b) => isUniqueEnchant(ENCHANTS[b.id])) ?? false;
      const variants = GEAR_VARIANTS[d.rarity];
      if (!variants) {
        expect(fx === own && modSlotCount(d) === 0, d.id).toBe(true);
        continue;
      }
      const ok = variants.some((v) => v.slots === modSlotCount(d) && (v.fx === 'unique' ? unique && d.builtIn!.length === 1 : !unique && (v.fx === fx || (v.fx === 0 && fx === own && d.rarity === 'rare'))));
      expect(ok, `${d.id} (${d.rarity}): ${fx} effects, ${modSlotCount(d)} slots`).toBe(true);
      // Rare gear before the middle of the Rare areas has none built in.
      if (d.rarity === 'rare' && gearTier(d) < BUILT_IN_FROM_TIER) expect(d.builtIn, d.id).toBeUndefined();
      // Built-in effects never repeat on a piece, and are ones that fit it.
      if (d.builtIn) {
        expect(new Set(d.builtIn.map((b) => b.id)).size).toBe(d.builtIn.length);
        for (const b of d.builtIn) expect(ENCHANTS[b.id].builtInOnly || ENCHANTS[b.id].fits(d) || accessoryBuiltIn(d, ENCHANTS[b.id]), `${d.id}: ${b.id}`).toBe(true);
      }
    }
    // The Elemental Cataclysm has the unique of its name.
    expect(gearDef('elementalCataclysm').builtIn).toEqual([expect.objectContaining({ id: 'cataclysm' })]);
    // Both kinds of Very Rare exist: a built-in effect, or a slot.
    const vr = GEAR.filter((d) => d.rarity === 'veryRare');
    expect(vr.some((d) => d.builtIn && modSlotCount(d) === 0)).toBe(true);
    expect(vr.some((d) => !d.builtIn && modSlotCount(d) === 1)).toBe(true);
    // A built-in effect works like an enchantment, and Enchant never rolls it again (or a unique) on the piece.
    const g = stocked();
    g.state.hunters.enchantress.recruited = true;
    const legend = GEAR.find((d) => d.rarity === 'legendary' && d.weaponClass && d.builtIn && modSlotCount(d) === 1)!;
    const item = g.craftGear(legend.id)!;
    expect(g.enchantsFor(item.uid)).not.toContain(legend.builtIn![0].id);
    expect(g.enchantsFor(item.uid).some((id) => ENCHANTS[id].builtInOnly)).toBe(false);
  });

  it('unique effects: each goes off and hurts (or raises) the monsters', () => {
    const g = new Game(newGame(0), () => 0.5);
    g.state.main.trains = 50;
    for (const id of Object.keys(UNIQUE_EFFECTS) as Array<keyof typeof UNIQUE_EFFECTS>) {
      const f = new Field(g);
      f.setView(390, 420);
      f.enemies = Array.from({ length: 6 }, (_, i) => enemy({ id: i + 1, type: 'wolf', x: (i % 3) * 20 - 20, y: -120 - Math.floor(i / 3) * 20, hp: 1e9, maxHp: 1e9 }));
      expect((f as unknown as { unique: (...a: unknown[]) => boolean }).unique('main', 0, 0, id, 100), id).toBe(true);
      if (id === 'eternalLegion') {
        // Nothing hurt: the dead rise anywhere on the field.
        const e = f.enemies[0];
        e.hp = 1;
        (f as unknown as { hitWith: (...a: unknown[]) => void }).hitWith('main', e, 10, 0, 0);
        expect(f.summons.some((s) => s.risen)).toBe(true);
        continue;
      }
      for (let i = 0; i < 4 * 30; i++) f.update(1 / 30);
      expect(f.enemies.some((e) => e.hp < 1e9), id).toBe(true);
    }
  });

  it('enchantment pools: spells only on magic and ranged weapons, melee arts only on melee weapons, ranged arts only on guns and bows, none of them on accessories', () => {
    const g = stocked();
    const pool = (base: Parameters<Game['craftGear']>[0]) => g.enchantsFor(g.craftGear(base)!.uid);
    const spells = (ids: string[]) => ids.filter((i) => i.startsWith('spell'));
    const arts = (ids: string[]) => ids.filter((i) => i.startsWith('art'));
    for (const base of ['koboldLongbow', 'gravewoodStaff'] as const) expect(spells(pool(base)).length, base).toBeGreaterThan(0);
    // Staffs have no arts; bows only ranged ones.
    expect(arts(pool('gravewoodStaff'))).toEqual([]);
    expect(arts(pool('koboldLongbow')).sort()).toEqual(['artArrowRain', 'artElementalArrows', 'artExplodingArrows', 'artHuntersMark']);
    for (const base of ['slimeSword', 'boneSpear'] as const) {
      expect(spells(pool(base)), base).toEqual([]);
      expect(arts(pool(base)).length, base).toBeGreaterThan(0);
    }
    const acc = pool('fangTalisman');
    expect(spells(acc)).toEqual([]);
    expect(arts(acc)).toEqual([]);
    expect(acc).toContain('thunderCall'); // accessories still take the rest
  });

  it('more melee arts: Whirlwind, Riposte, Executioner, Earthshatter, Momentum and Bloodthirst', () => {
    const setup = (base: Parameters<Game['craftGear']>[0], id: keyof typeof ENCHANTS, roll = 0) => {
      const g = new Game(newGame(0), () => roll);
      g.state.main.trains = 50;
      g.state.inventory.push({ uid: 900, base, stars: 1, mods: [{ kind: 'enchant', id, q: 5, p: 5 }] } as (typeof g.state.inventory)[number]);
      g.equip('main', 0, 900);
      const f = new Field(g);
      f.setView(390, 420);
      return { g, f, api: f as unknown as Record<string, (...a: unknown[]) => unknown> };
    };
    const wolf = (id: number, x: number, y: number, hp = 1e9) => enemy({ id, type: 'wolf', x, y, hp, maxHp: 1e9 });
    // Whirlwind: hits behind the Hunter too, and draws in monsters further out.
    {
      const { g, f, api } = setup('slimeSword', 'artWhirlwind');
      f.enemies = [wolf(1, 0, 60), wolf(2, 0, -150)];
      api.meleeArt('main', 0, 0, -Math.PI / 2, 'whirlwind', 1, g.weaponClassOf('main'), 'long');
      expect(f.enemies[0].hp).toBeLessThan(1e9);
      expect(Math.abs(f.enemies[1].y)).toBeLessThan(150);
    }
    // Riposte: a monster reaching the Hunter is struck first; if that kills it, no stun.
    {
      const { f, api } = setup('slimeSword', 'artRiposte');
      const e = wolf(1, 0, -10, 1);
      e.maxHp = 1;
      f.enemies = [e];
      api.contact(e, 'main', 0, -1);
      expect(e.hp).toBeLessThanOrEqual(0);
      expect(f.stunned).toBe(false);
    }
    // Executioner: near death, a hit finishes it off.
    {
      const { f, api } = setup('beastBlade', 'artExecutioner');
      const e = wolf(1, 0, -50, 1e9 * 0.2);
      f.enemies = [e];
      api.hitWith('main', e, 1e-9, 0, 0);
      expect(e.hp).toBeLessThanOrEqual(0);
      // Not a Guardian.
      const b = wolf(2, 0, -50, 1e9 * 0.2);
      b.boss = true;
      f.enemies = [b];
      api.hitWith('main', b, 1e-9, 0, 0);
      expect(b.hp).toBeGreaterThan(0);
    }
    // Earthshatter: a fissure that keeps hurting monsters on it.
    {
      const { g, f, api } = setup('kingsMaul', 'artEarthshatter');
      f.enemies = [wolf(1, 0, -150)];
      api.meleeArt('main', 0, 0, -Math.PI / 2, 'earthshatter', 0.3, g.weaponClassOf('main'), 'long');
      expect(f.fissures).toHaveLength(1);
      for (let i = 0; i < 30; i++) f.update(1 / 30);
      expect(f.enemies[0].hp).toBeLessThan(1e9);
    }
    // Momentum: thrusts at the same monster stack; a new one starts over.
    {
      const { api } = setup('boneSpear', 'artMomentum');
      const a = wolf(1, 0, -50);
      const b = wolf(2, 50, 0);
      const m1 = api.momentumOn('main', a, 'long') as number;
      const m2 = api.momentumOn('main', a, 'long') as number;
      const m3 = api.momentumOn('main', a, 'long') as number;
      expect(m1).toBe(1);
      expect(m3).toBeGreaterThan(m2);
      expect(m2).toBeGreaterThan(1);
      expect(api.momentumOn('main', b, 'long')).toBe(1);
      for (let i = 0; i < 20; i++) api.momentumOn('main', b, 'long');
      const per = (api.arts('main') as Array<{ chance: number }>)[0].chance;
      expect(api.momentumOn('main', b, 'long')).toBeCloseTo(1 + MELEE_ARTS.momentumMax * per);
    }
    // Bloodthirst: a kill speeds up attacks; while stunned it cuts the stun.
    {
      const { f, api } = setup('slimeSword', 'artBloodthirst');
      const e = wolf(1, 0, -50, 1);
      f.enemies = [e];
      api.hitWith('main', e, 1, 0, 0);
      expect(api.frenzyMult('main')).toBeGreaterThan(1);
      f.stun = 2;
      const e2 = wolf(2, 0, -50, 1);
      f.enemies = [e2];
      api.hitWith('main', e2, 1, 0, 0);
      expect(f.stun).toBeCloseTo(2 - MELEE_ARTS.stunCut);
    }
  });

  it('armor kinds: Light is quick, Heavy adds shield charges (no penalty), Robes add damage; any Hunter wears any kind', () => {
    const light = gearTotals(gearDef('gloomLeathers'), 1);
    const heavy = gearTotals(gearDef('bonePlate'), 1);
    const robe = gearTotals(gearDef('wrapRobe'), 1);
    expect(light.rate).toBeGreaterThan(0);
    expect(light.guard ?? 0).toBe(0);
    expect(heavy.guard).toBe(1);
    expect(heavy.rate ?? 0).toBe(0); // no attack speed penalty any more
    expect(robe.damage).toBeGreaterThan(light.damage ?? 0);
    expect(robe.guard ?? 0).toBe(0);
    // Every armor piece has a kind and its kind's own ability; light armor dodges too from Very Rare up. No shields are armor any more.
    for (const d of GEAR.filter((x) => x.kind === 'armor' && !x.starter)) {
      expect(d.armorType).toBeDefined();
      if (d.armorType === 'light') expect(!!d.effect, d.id).toBe(['veryRare', 'legendary', 'exotic', 'relic', 'artifact', 'exalted'].includes(d.rarity));
      else if (d.armorType === 'robe') expect(d.stats.rally, d.id).toBeGreaterThan(0);
      else expect(d.identity, d.id).toBeDefined();
    }
    // Glimmer wears any armor now.
    const g = new Game(newGame(0));
    g.state.gold = 1e30;
    for (const m of Object.keys(g.state.materials) as Array<keyof typeof g.state.materials>) g.state.materials[m] = 1e6;
    g.state.hunters.glimmer.recruited = true;
    expect(g.equip('glimmer', 1, g.craftGear('bonePlate')!.uid)).toBe(true);
    expect(g.equip('glimmer', 1, g.craftGear('wrapRobe')!.uid)).toBe(true);
    // Wearing heavy armor: more shield, and no slower.
    const rate = g.fireRate;
    g.equip('main', 1, g.craftGear('bonePlate')!.uid);
    expect(g.guardOf('main')).toBe(1);
    expect(g.fireRate).toBeCloseTo(rate);
  });

  it('shields are accessories (charges, no damage cost, block bursts from Very Rare); Boots dodge, Hoods channel; old saves move shields over', () => {
    const shield = gearTotals(gearDef('boneShield'), 1);
    expect(gearDef('boneShield').kind).toBe('accessory');
    expect(gearDef('boneShield').accType).toBe('shield');
    expect(shield.guard).toBe(2);
    expect(shield.damage ?? 0).toBeGreaterThanOrEqual(0);
    expect(gearTotals(gearDef('boneShield'), MAX_STARS).guard).toBe(4);
    for (const d of GEAR.filter((x) => x.accType === 'shield')) {
      expect(d.stats.guard, d.id).toBeGreaterThanOrEqual(2);
      expect(d.effect?.kind === 'block').toBe(['veryRare', 'legendary', 'exotic', 'relic', 'artifact', 'exalted'].includes(d.rarity));
    }
    // Boots: light armor's stats, smaller, and always a chance to dodge; Hoods: a robe's, smaller.
    for (const d of GEAR.filter((x) => x.accType === 'boots')) expect(d.effect?.kind, d.id).toBe('evade');
    const hood = gearDef('feyHood').stats;
    expect(hood.damage ?? hood.radius).toBeGreaterThan(0);
    // A save with a shield in the armor slot: it moves to the free accessory slot.
    const s = newGame(0);
    const uid = 9000;
    s.inventory.push({ uid, base: 'boneShield', stars: 1 });
    s.equipment.main = [s.equipment.main?.[0] ?? null, uid, null];
    const g = new Game(s);
    expect(g.state.equipment.main![1]).toBeNull();
    expect(g.state.equipment.main![2]).toBe(uid);
    expect(g.guardOf('main')).toBeGreaterThanOrEqual(2);
  });

  it('Quivers, Ammo Pouches, Gauntlets and Talismans boost only their weapon group, a bit more than plain damage', () => {
    const g = new Game(newGame(0), noCrit);
    g.state.gold = 1e30;
    for (const m of Object.keys(g.state.materials) as Array<keyof typeof g.state.materials>) g.state.materials[m] = 1e6;
    const quiver = gearDef('huntersQuiver');
    expect(quiver.accType).toBe('quiver');
    expect(quiver.stats.bowDamage).toBeGreaterThan(0);
    // Same area: group damage beats a plain damage accessory's damage.
    const plain = GEAR.find((d) => d.kind === 'accessory' && !d.accType && d.stats.damage && gearTier(d) === gearTier(quiver));
    if (plain) expect(quiver.stats.bowDamage!).toBeGreaterThan(plain.stats.damage!);
    g.equip('main', 2, g.craftGear('huntersQuiver')!.uid);
    const bow = g.craftGear('forestBow')!;
    g.equip('main', 0, bow.uid);
    expect(g.gear('main').damage).toBeCloseTo(gearTotals(quiver, 1).bowDamage!);
    g.equip('main', 0, g.craftGear('slimeSword')!.uid);
    expect(g.gear('main').damage).toBeCloseTo(0);
    g.equip('main', 2, g.craftGear('leatherGauntlets')!.uid);
    expect(g.gear('main').damage).toBeCloseTo(gearTotals(gearDef('leatherGauntlets'), 1).meleeDamage!);
    // Every group has its kind of accessory in each area it's around for.
    for (const t of ['quiver', 'ammo', 'gauntlet', 'talisman', 'boots', 'hood'] as const) expect(GEAR.filter((d) => d.accType === t).length, t).toBeGreaterThanOrEqual(8);
  });

  it("gear abilities have their own base damage: the Puppeteer's Doll's puppets bite the same whatever the weapon, and Hunter bonuses raise them", () => {
    const setup = (weapon: 'shortSword' | 'drakeHammer') => {
      const g = new Game(newGame(0), noCrit);
      g.state.gold = 1e30;
      for (const m of Object.keys(g.state.materials) as Array<keyof typeof g.state.materials>) g.state.materials[m] = 1e6;
      const w = weapon === 'shortSword' ? g.state.inventory.find((x) => x.base === 'shortSword') ?? g.craftGear('drakeHammer')! : g.craftGear('drakeHammer')!;
      g.equip('main', 0, w.uid);
      g.equip('main', 2, g.craftGear('puppetDoll')!.uid);
      const f = new Field(g);
      f.setView(390, 420);
      return { g, f };
    };
    const bite = (weapon: 'shortSword' | 'drakeHammer') => {
      const { g, f } = setup(weapon);
      g.state.main.trains = 0;
      f.enemies.push(enemy({ id: 1, x: 300, y: 300, hp: 1e12, maxHp: 1e12 }));
      const hits: number[] = [];
      for (let t = 0; t < 4; t += 0.01) {
        f.update(0.01);
        for (const e of f.drainEvents()) if (e.type === 'hit') hits.push(e.dmg);
      }
      expect(f.summons.some((s) => s.look === 'puppet' && s.gear)).toBe(true);
      expect(f.cooldowns().some((c) => c.key.startsWith('gear:main:'))).toBe(true);
      return { hits, g };
    };
    const a = bite('drakeHammer');
    const base = effectBase(gearDef('puppetDoll').effect!, 1);
    // The weapon is out of range; every hit is a puppet bite at the Doll's base × your bonuses.
    expect(a.hits.length).toBeGreaterThan(0);
    for (const h of a.hits) expect(h).toBeCloseTo(base * a.g.abilityMult('main', 'slime') * typeMult('physical', 'greenSlime'));
    expect(a.g.abilityMult('main')).toBeCloseTo(1); // no training, skills or Upgrades yet
    expect(effectBase(gearDef('puppetDoll').effect!, MAX_STARS)).toBeCloseTo(base * WEAPON_HIT_POWER[MAX_STARS]);
  });

  it('thorns, shield bursts, evasion, melee waves and lightning strikes', () => {
    const fresh = (ids: GearId[]) => {
      let seed = 3;
      const g = new Game(newGame(0), () => ((seed = (seed * 16807) % 2147483647) / 2147483647));
      g.state.gold = 1e30;
      for (const m of Object.keys(g.state.materials) as Array<keyof typeof g.state.materials>) g.state.materials[m] = 1e6;
      for (const id of ids) {
        const d = gearDef(id);
        const slot = d.kind === 'armor' ? 1 : d.kind === 'accessory' ? 2 : 0;
        g.equip('main', slot, g.craftGear(id)!.uid);
      }
      const f = new Field(g);
      f.setView(390, 420);
      return { g, f };
    };
    const contact = (f: Field, e: Enemy) => (f as unknown as { contact: (e: Enemy, who: string, ux: number, uy: number) => void }).contact(e, 'main', 1, 0);
    // Thorns (Chitin Carapace): whatever reaches you is hurt.
    {
      const { f } = fresh(['chitinCarapace']);
      const e = enemy({ id: 1, x: 14, y: 0, hp: 1e9, maxHp: 1e9 });
      f.enemies.push(e);
      contact(f, e);
      expect(e.hp).toBeLessThan(1e9);
    }
    // Shield burst (Drake Shield): a block blasts everything nearby with fire.
    {
      const { f } = fresh(['drakeShield']);
      f.guard = 3;
      const e = enemy({ id: 1, x: 14, y: 0, hp: 1e9, maxHp: 1e9 });
      const near = enemy({ id: 2, x: 40, y: 20, hp: 1e9, maxHp: 1e9 });
      f.enemies.push(e, near);
      contact(f, e);
      expect(f.guard).toBe(2);
      expect(near.hp).toBeLessThan(1e9);
      expect(near.burn).toBeDefined();
    }
    // Evasion (Griffin Hide): some contacts are slipped with no stun and no shield used.
    {
      const { f } = fresh(['griffinHide']);
      let dodged = 0;
      for (let i = 0; i < 200; i++) {
        f.stun = 0;
        f.immune = 0;
        const e = enemy({ id: i, x: 14, y: 0, hp: 10, maxHp: 10 });
        contact(f, e);
        if (f.stun === 0) dodged++;
      }
      expect(dodged).toBeGreaterThan(20);
      expect(dodged).toBeLessThan(90);
    }
    // Flame Crown: melee attacks sometimes send out a wave of fire.
    {
      const { f } = fresh(['flameBrand']);
      for (let i = 0; i < 40; i++) (f as unknown as { meleeWave: (w: string, x: number, y: number) => void }).meleeWave('main', 0, 0);
      expect(f.drainEvents().filter((e) => e.type === 'nova').length).toBeGreaterThan(3);
    }
    // Thunder Amulet: lightning strikes monsters in range on a cooldown.
    {
      const { f } = fresh(['thunderTotem']);
      const e = enemy({ id: 1, x: 200, y: 0, hp: 1e12, maxHp: 1e12 });
      f.enemies.push(e);
      f.update(0.01);
      expect(e.hp).toBeLessThan(1e12);
      expect(f.drainEvents().some((x) => x.type === 'beam' && x.zigzag)).toBe(true);
    }
    // Frostbite Cloak: monsters near you are chilled.
    {
      const { f } = fresh(['frostCharm']);
      const e = enemy({ id: 1, x: 60, y: 0, hp: 1e12, maxHp: 1e12 });
      f.enemies.push(e);
      f.update(0.01);
      expect(e.slow).toBeGreaterThan(0);
    }
  });

  it("the Fey Grove's Hunters: Ba'al's song speeds up the Hunters beside him, Deku calls spirit wolves", () => {
    expect(hunterDef('bard').unlock).toEqual({ event: 'guardian-glade', times: 1 });
    expect(hunterDef('druid').unlock).toEqual({ kills: 30_000, enemy: 'toadstool' });
    const g = new Game(newGame(0), noCrit);
    g.state.areas.glade.unlocked = true;
    for (const id of ['bard', 'druid', 'ranger'] as const) g.state.hunters[id].recruited = true;
    const you = g.fireRate;
    const ranger = g.shooterRate('ranger');
    g.station('ranger', 'forest');
    const rangerHere = g.shooterRate('ranger');
    expect(g.station('bard', 'forest')).toBe(true);
    expect(g.fireRate).toBeCloseTo(you * 1.15); // you're in the Forest with him
    expect(g.shooterRate('ranger')).toBeCloseTo(rangerHere * 1.15);
    expect(rangerHere).toBeCloseTo(ranger);
    g.station('bard', 'glade');
    expect(g.fireRate).toBeCloseTo(you); // he left
    // Deku: every 6s, two spirit wolves that bite for his damage.
    g.station('bard', null);
    expect(g.station('druid', 'forest')).toBe(true);
    const f = new Field(g);
    f.setView(390, 420);
    f.enemies.push(enemy({ id: 1, x: 120, y: 0, hp: 1e12, maxHp: 1e12 }));
    for (let t = 0; t < 3; t += 0.01) {
      f.update(0.01);
      f.drainEvents();
    }
    const wolves = f.summons.filter((s) => s.who === 'druid' && s.own);
    expect(wolves).toHaveLength(2);
    expect(f.cooldowns().some((c) => c.key === 'druid')).toBe(true);
    expect(f.enemies[0].hp).toBeLessThan(1e12);
  });

  it('loot: carriers drop gear of their area (or older); Guardians always drop a piece; Auto Salvage salvages chosen rarities as they drop', () => {
    // Loot comes from the area's tier, or older ones; never newer.
    for (const [area, tier] of [['forest', 1], ['crypt', 4], ['rift', 12]] as const) {
      for (let i = 0; i < 40; i++) expect(gearArea(rollLoot(area, i / 40, ((i * 7) % 40) / 40))).toBeLessThanOrEqual(tier);
      expect(gearArea(rollLoot(area, 0, 0.5))).toBe(Math.max(...GEAR.filter((x) => gearArea(x) <= tier).map(gearArea)));
    }
    expect(lootChance('zombie')).toBeGreaterThan(0);
    expect(lootChance('greenSlime')).toBe(0);
    // A goblin with a certain drop: loot goes into the inventory, and you hear about it.
    const g = new Game(newGame(0), () => 0);
    const events: string[] = [];
    g.on((e) => events.push(e.type));
    const before = g.state.inventory.length;
    g.registerKill('zombie', false);
    expect(g.state.inventory.length).toBe(before + 1);
    expect(events).toContain('loot');
    // Auto Salvage: that rarity turns into materials instead.
    const looted = gearDef(g.state.inventory[g.state.inventory.length - 1].base);
    g.state.settings.autoSalvage = [looted.rarity];
    const mats = { ...g.state.materials };
    g.registerKill('zombie', false);
    expect(g.state.inventory.length).toBe(before + 1);
    expect(Object.entries(g.state.materials).some(([m, n]) => n > mats[m as keyof typeof mats])).toBe(true);
    // Salvage now: unequipped pieces of the chosen rarities go; equipped gear stays.
    expect(g.salvageRarities([looted.rarity])).toBeGreaterThanOrEqual(1);
    expect(g.state.inventory.some((it) => gearDef(it.base).rarity === looted.rarity && !g.wearerOf(it.uid))).toBe(false);
    // The starting kit goes too once it's off (the Short Bow is Common).
    const kit = { uid: g.state.nextGearUid++, base: 'shortBow' as const, stars: 1 };
    g.state.inventory.push(kit);
    expect(g.salvageRarities(['common'])).toBe(1);
    expect(g.state.inventory.some((it) => it.uid === kit.uid)).toBe(false);
    // Auto Salvage opens at the Restless Graveyard.
    expect(g.autoSalvageOpen).toBe(false);
    g.state.areas.graveyard.unlocked = true;
    expect(g.autoSalvageOpen).toBe(true);
  });

  it("from the Restless Graveyard on, a monster unlocks only after enough kills in its area, however much gold you hold", () => {
    const g = new Game(newGame(0));
    g.state.areas.mines.unlocked = true;
    g.state.gold = 1e30;
    // The Venom Caverns: Basilisks at 89,000 kills there, the last monster at 850,000 (AREA_UNLOCK_KILLS).
    expect(enemyUnlockKills(enemyDef('basilisk'))).toBe(89_000);
    expect(enemyUnlockKills(enemyDef('kobold'))).toBe(0);
    expect(enemyUnlockKills(enemyDef('venomGolem'))).toBe(850_000);
    expect(enemyUnlockKills(enemyDef('twiggling'))).toBe(0); // the first two areas need none
    expect(g.unlockEnemy('basilisk')).toBe(false);
    expect(g.unlockKillsOf('basilisk')).toBe(89_000);
    expect(g.unlockKillsLeft('basilisk')).toBe(89_000);
    g.state.areas.mines.kills = 88_999;
    expect(g.canUnlockEnemy('basilisk')).toBe(false);
    g.state.areas.mines.kills = 89_000;
    const spawn = g.roster('mines').reduce((n, e) => n + e.spawnRate, 0);
    expect(g.unlockEnemy('basilisk')).toBe(true);
    // Every unlock brings more of the whole area (UNLOCK_SPAWN_BONUS), on top of the new monster's own spawns.
    const kobold = g.roster('mines').find((e) => e.id === 'kobold')!.spawnRate;
    expect(kobold).toBeCloseTo((spawn) * (1 + UNLOCK_SPAWN_BONUS));
    // Each wait is at least as long as the last (rounding can make two equal).
    const roster = ENEMIES.filter((e) => e.area === 'mines' && !e.guardianOnly).sort((a, b) => a.unlock - b.unlock).map(enemyUnlockKills);
    for (let i = 2; i < roster.length; i++) expect(roster[i] - roster[i - 1]).toBeGreaterThanOrEqual(roster[i - 1] - roster[i - 2]);
  });

  it("loot only brings gear made from unlocked monsters' (and beaten Guardians') materials, mostly kinds you've crafted", () => {
    let seed = 99;
    const g = new Game(newGame(0), () => ((seed = (seed * 1103515245 + 12345) % 2 ** 31) / 2 ** 31));
    g.state.areas.caves.unlocked = true;
    g.state.area = 'caves';
    // Every Ember Mines monster unlocked, but its Guardian (the Demon Lord) not beaten.
    for (const e of ENEMIES) if (e.area === 'caves' && !e.guardianOnly) g.state.bestiary[e.id].unlocked = true;
    const reachable = (id: GearId) =>
      (Object.keys(gearDef(id).recipe) as MaterialId[]).every((m) => materialSources(m).some((e) => (e.guardianOnly ? false : g.state.bestiary[e.id].unlocked)) || !materialSources(m).length);
    const counts = new Map<GearId, number>();
    for (let i = 0; i < 400; i++) {
      const { gear } = g.dropLoot('caves', true);
      counts.set(gear, (counts.get(gear) ?? 0) + 1);
    }
    // Nothing made with the Guardian's material (Forsaken Souls), nor anything else out of reach.
    for (const id of counts.keys()) expect(reachable(id), id).toBe(true);
    expect([...counts.keys()].some((id) => 'forsakenSoul' in gearDef(id).recipe)).toBe(false);
    // Craft one piece: from then on most loot is that kind (all but LOOT_UNCRAFTED_SHARE of it).
    const pick = [...counts.keys()].find((id) => !gearDef(id).starter && gearArea(gearDef(id)) === 6)!;
    g.state.crafted = [pick];
    let same = 0;
    for (let i = 0; i < 1000; i++) if (g.dropLoot('caves', true).gear === pick) same++;
    expect(same / 1000).toBeGreaterThan(1 - LOOT_UNCRAFTED_SHARE - 0.03);
    // Crafting records the kind; old saves count every piece in the inventory that cost materials.
    g.state.materials = { ...g.state.materials, ...Object.fromEntries(Object.keys(gearDef('slimeSword').recipe).map((m) => [m, 1e6])) };
    g.craftGear('slimeSword');
    expect(g.state.crafted).toContain('slimeSword');
    const old = JSON.parse(serialize(g.state));
    delete old.crafted;
    expect(deserialize(JSON.stringify(old))!.crafted).toContain('slimeSword');
  });

  it('Alias the Thief: his area pays 30% more gold and drops loot twice as often; old saves turn Alric into Alias', () => {
    const g = new Game(newGame(0));
    g.state.hunters.thief.recruited = true;
    const gold = g.enemyStats('greenSlime').gold;
    expect(g.areaPerk('forest')).toEqual({ gold: 1, loot: 1 });
    g.station('thief', 'forest');
    expect(g.areaPerk('forest')).toEqual({ gold: 1.3, loot: 2 });
    expect(g.enemyStats('greenSlime').gold).toBeCloseTo(gold * 1.3);
    expect(g.areaPerk('glade').gold).toBe(1);
    const old = JSON.parse(serialize(newGame(0)));
    old.version = 15;
    old.hunters.gravewarden = { recruited: true, trains: 77, skills: { root: 1 }, station: 'forest' };
    delete old.hunters.thief;
    old.stats.hunterKills = { gravewarden: 12 };
    const back = deserialize(JSON.stringify(old))!;
    expect(back.hunters.thief).toMatchObject({ recruited: true, trains: 77, station: 'forest' });
    expect(back.stats.hunterKills.thief).toBe(12);
  });

  it('Theon the Puppeteer: magic or melee weapons, and puppets every 6s; old saves turn Gus into Theon', () => {
    const g = new Game(newGame(0), noCrit);
    g.state.gold = 1e30;
    for (const m of Object.keys(g.state.materials) as Array<keyof typeof g.state.materials>) g.state.materials[m] = 1e6;
    g.state.hunters.puppeteer.recruited = true;
    expect(g.equip('puppeteer', 0, g.craftGear('slimeWand')!.uid)).toBe(true);
    expect(g.equip('puppeteer', 0, g.craftGear('slimeSword')!.uid)).toBe(true);
    expect(g.equip('puppeteer', 0, g.craftGear('forestBow')!.uid)).toBe(false); // no ranged weapons
    expect(g.station('puppeteer', 'forest')).toBe(true);
    const f = new Field(g);
    f.setView(390, 420);
    f.enemies.push(enemy({ id: 1, x: 120, y: 0, hp: 1e12, maxHp: 1e12 }));
    for (let t = 0; t < 3; t += 0.01) {
      f.update(0.01);
      f.drainEvents();
    }
    expect(f.summons.filter((s) => s.who === 'puppeteer' && s.own && s.look === 'puppet')).toHaveLength(2);
    expect(f.enemies[0].hp).toBeLessThan(1e12);
    const old = JSON.parse(serialize(newGame(0)));
    old.version = 16;
    old.hunters.prospector = { recruited: true, trains: 40, skills: {}, station: null };
    delete old.hunters.puppeteer;
    expect(deserialize(JSON.stringify(old))!.hunters.puppeteer).toMatchObject({ recruited: true, trains: 40 });
  });

  it("summons bite harder only with their Hunter's skill-tree area nodes, not with level, gear area or attack speed", () => {
    const g = new Game(newGame(0), noCrit);
    g.state.hunters.druid.recruited = true;
    expect(g.summonFerocity('druid')).toBe(1);
    // Levels and area gear widen his other area effects, but his wolves bite as hard.
    g.state.hunters.druid.trains = 400;
    expect(g.aoeScale('druid')).toBeGreaterThan(1);
    expect(g.summonFerocity('druid')).toBe(1);
    expect(g.summonFerocity('druid')).toBe(1 + g.tree('druid').radius);
  });

  it('summon types: Deku hits harder with Beast summons and Theon with Constructs, whatever summoned them', () => {
    const g = new Game(newGame(0), noCrit);
    expect(g.summonMult('druid', 'beast')).toBe(1.5);
    expect(g.summonMult('druid', 'construct')).toBe(1);
    expect(g.summonMult('puppeteer', 'construct')).toBe(1.5);
    expect(g.summonMult('main', 'beast')).toBeCloseTo(1 + g.gearBane('main', 'beast'));
    expect(tomeSummonType(gearDef('wolfTome'))).toBe('beast');
    expect(tomeSummonType(gearDef('wispTome'))).toBe('undead'); // Grave Wraiths
    expect(tomeSummonType(gearDef('necroTome'))).toBe('undead');
    // Every tome calls up a real monster (bar the Wolf Spirit's spirit wolves), and between them every kind.
    const tomes = GEAR.filter((d) => d.weaponClass === 'tome' && d.id !== 'wolfTome');
    for (const d of tomes) expect(enemyDef(d.summon!.art!).archetype).toBe(d.summonType);
    expect(new Set(tomes.map((d) => d.summonType))).toEqual(new Set(Object.keys(ARCHETYPES)));
    expect((gearDef('puppetDoll').effect as { type: string }).type).toBe('construct');
    // Deku with the Wolf Spirit tome: his tome wolves bite 1.5× what the same tome's wolves bite for Andrejz.
    g.state.gold = 1e30;
    for (const m of Object.keys(g.state.materials) as Array<keyof typeof g.state.materials>) g.state.materials[m] = 1e6;
    const bite = (who: 'druid' | 'puppeteer', tome: 'wolfTome' | 'wispTome') => {
      const f = new Field(g);
      f.setView(390, 420);
      const e = enemy({ id: 1, x: 100, y: 0, hp: 1e12, maxHp: 1e12, type: 'greenSlime' });
      f.enemies.push(e);
      g.station(who, g.state.area);
      (f as unknown as { syncHelpers: () => void }).syncHelpers();
      f.summons.push({ who, type: tomeSummonType(gearDef(tome)), x: 100, y: 0, life: 5, maxLife: 5, bite: 0.99, look: 'wolf', dash: 0, dashHit: false });
      (f as unknown as { runSummons: (dt: number) => void }).runSummons(0.02);
      return 1e12 - e.hp;
    };
    for (const id of ['druid', 'puppeteer'] as const) {
      g.state.hunters[id].recruited = true;
      g.equip(id, 0, g.craftGear(id === 'druid' ? 'wolfTome' : 'wispTome')!.uid);
    }
    // Same Hunter, same shot damage: Beast bites for Deku are ×1.5 of what a Spirit would do.
    g.equip('druid', 0, g.craftGear('wispTome')!.uid);
    const spirit = bite('druid', 'wispTome'); // Grave Wraiths: Undead, which Deku has no bonus for
    expect(bite('druid', 'wolfTome') / spirit).toBeCloseTo(1.5);
  });

  it('Forest gear: deeper materials make stronger gear; the Fang Charm and Slime Charm hit their archetypes harder', () => {
    expect(gearTier(gearDef('slimeSword'))).toBe(1);
    expect(gearTier(gearDef('forestBow'))).toBeGreaterThan(1);
    expect(gearTier(gearDef('slimeWand'))).toBeCloseTo(1.9);
    expect(weaponHit(gearDef('forestBlade'), 1)).toBeGreaterThan(weaponHit(gearDef('slimeSword'), 1));
    expect(weaponHit(gearDef('slimeWand'), 1)).toBeGreaterThan(weaponHit(gearDef('forestBow'), 1));
    expect(gearDef('forestBlade').weaponClass).toBe('sword');
    expect(GEAR.filter((x) => gearTier(x) < 2 && x.damageType === 'physical' && x.proc).map((x) => x.id)).toEqual(['beastBlade']); // only the Beast Blade bleeds
    expect(gearDef('sparkWand').damageType).toBe('fire');
    expect(gearDef('slimeWand').damageType).toBe('poison');
    expect(gearDef('commonClothes').name).toBe('Common Garb');
    const g = new Game(newGame(0), () => 0);
    g.state.gold = 1e30;
    for (const m of Object.keys(g.state.materials) as Array<keyof typeof g.state.materials>) g.state.materials[m] = 1e6;
    const vsBeast = g.shotDamage('main', 'beast');
    const tal = g.craftGear('fangTalisman')!;
    g.equip('main', 2, tal.uid);
    expect(g.shotDamage('main', 'beast')).toBeCloseTo(vsBeast * (1 + gearDef('fangTalisman').bane!.bonus));
    expect(g.shotDamage('main', 'slime')).toBeCloseTo(vsBeast);
    const vial = g.craftGear('slimeVial')!;
    g.equip('main', 2, vial.uid);
    expect(g.shotDamage('main', 'slime')).toBeCloseTo(vsBeast * (1 + gearDef('slimeVial').bane!.bonus));
    const royal = g.state.materials.royalSlime;
    g.registerKill('greenSlime', false);
    vial.stars = 5;
    g.registerKill('greenSlime', false);
    expect(g.state.materials.royalSlime).toBe(royal); // the King's alone
  });

  it("summoners' own creatures copy their weapon: Theon's puppets with a Spark Wand bite with Fire and can set monsters burning", () => {
    const g = new Game(newGame(0), () => 0); // every proc roll succeeds
    g.state.gold = 1e30;
    for (const m of Object.keys(g.state.materials) as Array<keyof typeof g.state.materials>) g.state.materials[m] = 1e6;
    g.state.hunters.puppeteer.recruited = true;
    expect(g.damageTypeOf('puppeteer', 'long', true)).toBe('physical'); // no weapon: Physical
    g.equip('puppeteer', 0, g.craftGear('sparkWand')!.uid);
    expect(g.damageTypeOf('puppeteer', 'long', true)).toBe('fire');
    expect(g.procOf('puppeteer', 'long', true)).toBe(gearDef('sparkWand').proc);
    expect(g.damageTypeOf('glimmer', 'long', true)).toBe('fire'); // Glimmer's fireballs keep his own type
    g.station('puppeteer', g.state.area);
    const f = new Field(g);
    f.setView(390, 420);
    (f as unknown as { syncHelpers: () => void }).syncHelpers();
    const e = enemy({ id: 1, x: 200, y: 0, hp: 1e12, maxHp: 1e12, type: 'greenSlime' });
    f.enemies.push(e);
    f.summons.push({ who: 'puppeteer', type: 'construct', x: 200, y: 0, life: 5, maxLife: 5, bite: 0.99, look: 'puppet', dash: 0, dashHit: false, own: { bites: 1.5, speed: 140, mult: 0.7 } });
    (f as unknown as { runSummons: (dt: number) => void }).runSummons(0.02);
    expect(e.hp).toBeLessThan(1e12);
    expect(e.burn).toBeDefined();
  });

  it('lightning arcs to a creature in its radius, striking every creature the bolt passes through', () => {
    let seed = 1;
    const g = new Game(newGame(0), () => ((seed = (seed * 16807) % 2147483647) / 2147483647));
    const f = new Field(g);
    f.setView(390, 420);
    const hp = 1e9;
    const src = enemy({ id: 1, x: 100, y: 0, hp, maxHp: hp });
    const mid = enemy({ id: 2, x: 150, y: 0, hp, maxHp: hp }); // in the bolt's way if it goes to #3
    const end = enemy({ id: 3, x: 200, y: 0, hp, maxHp: hp });
    const far = enemy({ id: 4, x: 100 + STATUS.arc.radius + 60, y: 200, hp, maxHp: hp }); // out of reach
    f.enemies.push(src, mid, end, far);
    const arc = (f as unknown as { arc: (e: Enemy, amount: number, by: string) => void }).arc.bind(f);
    for (let i = 0; i < 40; i++) arc(src, 10, 'main');
    expect(src.hp).toBe(hp); // it jumps away from the monster that was hit
    expect(far.hp).toBe(hp);
    expect(mid.hp).toBeLessThan(hp);
    // Every arc toward #3 crossed #2, so #2 was struck at least as often as #3.
    expect(hp - mid.hp).toBeGreaterThan(hp - end.hp);
    expect(end.hp).toBeLessThan(hp);
    expect(f.drainEvents().some((e) => e.type === 'beam' && e.zigzag)).toBe(true);
  });

  it('bleeding (Physical) is the only status that stacks; others refresh a single instance', () => {
    const g = new Game(newGame(0), noCrit);
    const f = new Field(g);
    f.setView(390, 420);
    const e = enemy({ id: 1, x: 200, hp: 1e9, maxHp: 1e9 });
    f.enemies.push(e);
    const apply = (t: DamageType, dmg = 100) => (f as unknown as { applyStatus: (e: Enemy, t: DamageType, d: number, by: string) => void }).applyStatus(e, t, dmg, 'main');
    apply('physical');
    apply('physical');
    apply('physical');
    expect(e.bleeds).toHaveLength(3);
    for (let i = 0; i < 20; i++) apply('physical');
    expect(e.bleeds).toHaveLength(STATUS.bleed.maxStacks);
    apply('decay', 100);
    apply('decay', 50); // weaker: the stronger aura stays
    expect(e.aura!.dps).toBeCloseTo((100 * STATUS.aura.share) / STATUS.tick);
    apply('acid');
    apply('acid');
    expect(f.puddles.filter((p) => p.dtype === 'acid')).toHaveLength(1);
    // Stacked bleeds each tick on their own.
    const hp = e.hp;
    f.update(STATUS.tick + 0.01);
    expect(hp - e.hp).toBeGreaterThan(STATUS.bleed.maxStacks * ((100 * STATUS.bleed.share) / STATUS.bleed.duration) * STATUS.tick * 0.9);
  });

  it('a repeater sprays a fan; extra bolts of one volley on the same monster hit harder (×1.5, ×2)', () => {
    const g = stocked();
    g.state.hunters = Object.fromEntries(Object.entries(g.state.hunters).map(([k, h]) => [k, { ...h, station: null }])) as typeof g.state.hunters;
    g.equip('main', 0, g.craftGear('thunderRepeater')!.uid);
    const f = new Field(g);
    f.setView(390, 420);
    // A huge monster right in front: the whole volley lands on it.
    f.enemies.push(enemy({ id: 1, x: 150, r: 50, hp: 1e12, maxHp: 1e12 }));
    const dmg: number[] = [];
    for (let t = 0; t < 1 / g.shooterRate('main') + 0.2; t += 0.005) {
      f.update(0.005);
      for (const e of f.drainEvents()) if (e.type === 'hit') dmg.push(e.dmg);
    }
    expect(dmg.length).toBe(WEAPON_CLASSES.repeater.volley);
    expect(dmg[1] / dmg[0]).toBeCloseTo(1.5);
    expect(dmg[2] / dmg[0]).toBeCloseTo(2);
  });

  it('guns fire a magazine, then reload; bows never stop', () => {
    const g = stocked();
    const pistol = g.craftGear('bonePistol')!;
    g.equip('main', 0, pistol.uid);
    const f = new Field(g);
    f.setView(390, 420);
    f.enemies.push(enemy({ id: 1, x: 120, hp: 1e12, maxHp: 1e12 }));
    const shotTime = 1 / g.shooterRate('main');
    const mag = WEAPON_CLASSES.pistol.mag!;
    let shots = 0;
    const mine = () => f.bullets.filter((b) => b.shooter === 'main').length;
    for (let t = 0; t < shotTime * (mag + 0.5); t += 0.01) {
      f.bullets = [];
      f.update(0.01);
      shots += mine();
    }
    expect(shots).toBe(mag);
    expect(f.drainEvents().some((e) => e.type === 'reload')).toBe(true);
    // The reload indicator's progress runs from 0 toward 1 over the reload.
    const p0 = f.reloadProgress('main')!;
    expect(p0).toBeGreaterThanOrEqual(0);
    f.update(0.1);
    expect(f.reloadProgress('main')!).toBeGreaterThan(p0);
    // No shots during the reload (the class's `reload` shots' worth of time), then a full magazine again.
    for (let t = 0; t < shotTime * (WEAPON_CLASSES.pistol.reload! - 0.6); t += 0.01) {
      f.bullets = [];
      f.update(0.01);
      expect(mine()).toBe(0);
    }
    let after = 0;
    for (let t = 0; t < shotTime * 2; t += 0.01) {
      f.bullets = [];
      f.update(0.01);
      after += mine();
    }
    expect(after).toBeGreaterThan(0);
  });

  it('longbow arrows carry on through their target into whatever is just behind', () => {
    const g = stocked();
    g.equip('main', 0, g.craftGear('emberLongbow')!.uid);
    const f = new Field(g);
    f.setView(390, 420);
    const hp = 1e12;
    // Two in a line, 30 apart: both hit. A third 150 further back: out of the follow-through.
    f.enemies.push(enemy({ id: 1, x: 150, hp, maxHp: hp }), enemy({ id: 2, x: 180, hp, maxHp: hp }), enemy({ id: 3, x: 330, hp, maxHp: hp }));
    g.state.hunters = Object.fromEntries(Object.entries(g.state.hunters).map(([k, h]) => [k, { ...h, station: null }])) as typeof g.state.hunters;
    // Small steps, so the arrow doesn't skip past them in one frame.
    for (let t = 0; t < 1 / g.shooterRate('main') + 0.6; t += 0.01) f.update(0.01);
    const hit = f.enemies.filter((e) => e.hp < hp).map((e) => e.id);
    expect(hit).toContain(1);
    expect(hit).toContain(2);
    expect(hit).not.toContain(3);
  });

  it('armor shields add Paladin-style charges', () => {
    const g = stocked();
    const plate = g.craftGear('bonePlate')!;
    while (g.gearItem(plate.uid)!.stars < 4) g.upgradeGear(plate.uid);
    g.equip('ranger', 1, plate.uid);
    expect(g.guardOf('ranger')).toBe(1);
    g.state.hunters.lance.skills = { root: 1 };
    expect(g.guardOf('lance')).toBe(3 + Math.floor(g.gear('lance').guard));
  });

  it('every piece of gear has a rarity, and all nine rarities are used', () => {
    for (const gd of GEAR) expect(Object.keys(RARITIES)).toContain(gd.rarity);
    expect(new Set(GEAR.map((gd) => gd.rarity)).size).toBe(Object.keys(RARITIES).length);
  });

  it('accessories take every refinement and every enchantment but spells, melee arts, Multishot and Ricochet, acting on whatever weapon the wearer holds (or doing nothing)', () => {
    const g = stocked();
    g.state.gold = 1e30;
    g.state.hunters.blacksmith.recruited = true;
    g.state.hunters.enchantress.recruited = true;
    const orb = g.craftGear('cinderRing')!; // a Very Rare accessory
    expect(g.refinesFor(orb.uid).sort()).toEqual((Object.keys(REFINES) as RefineStat[]).filter((st) => !WEAPON_ONLY_REFINES.has(st)).sort());
    expect(g.enchantsFor(orb.uid).sort()).toEqual((Object.keys(ENCHANTS) as Array<keyof typeof ENCHANTS>).filter((id) => !id.startsWith('spell') && !id.startsWith('art') && !ENCHANTS[id].builtInOnly).sort());
    // A Magazine Size refine on the accessory grows the wearer's gun magazine...
    orb.mods = [{ kind: 'refine', stat: 'mag', q: MOD_QUALITY_STEPS }];
    const rifle = g.craftGear('frostRifle')!;
    g.equip('main', 0, rifle.uid);
    g.equip('main', 2, orb.uid);
    expect(g.weaponClassOf('main')!.mag).toBe(Math.round(shapedClass('frostRifle').mag! * (1 + modRoll(REFINES.mag.range, false, 'veryRare', MOD_QUALITY_STEPS))));
    // ...and does nothing for a Hunter with no gun.
    g.equip('main', 0, g.craftGear('slimeSword')!.uid);
    expect(g.weaponClassOf('main')!.mag).toBeUndefined();
    // An infusion on the accessory adds its type to the wearer's weapon.
    orb.mods = [{ kind: 'enchant', id: 'infuseVoid', q: 5, p: 5 }];
    expect(g.damageTypesOf('main')).toContain('void');
    expect(g.procFor('main', 'void')).toBeCloseTo(modRoll(ENCHANTS.infuseVoid.range, false, 'veryRare', 5));
  });

  it('banes: an accessory for every kind of monster, early and late; Bane enchantments; and banes count for summons of their kind', () => {
    // Every kind of monster has a bane accessory, and the kinds that had one early have a later one too.
    const banes = GEAR.filter((d) => d.bane);
    for (const a of Object.keys(ARCHETYPES) as Archetype[]) expect(banes.some((d) => d.bane!.archetype === a), a).toBe(true);
    for (const a of ['beast', 'slime', 'undead', 'demon', 'humanoid', 'construct', 'elemental'] as Archetype[]) expect(banes.filter((d) => d.bane!.archetype === a).length, a).toBeGreaterThanOrEqual(2);
    // A Bane enchantment for every kind, on weapons and accessories but not armor.
    for (const a of Object.keys(ARCHETYPES) as Archetype[]) expect(ENCHANTS[baneEnchantId(a)].bane).toBe(a);
    expect(ENCHANTS.baneUndead.fits(gearDef('slimeSword'))).toBe(true);
    expect(ENCHANTS.baneUndead.fits(gearDef('cinderRing'))).toBe(true);
    expect(ENCHANTS.baneUndead.fits(gearDef('boneArmor'))).toBe(false);
    const g = stocked();
    g.state.gold = 1e30;
    const ward = g.craftGear('lichward')!;
    g.equip('main', 2, ward.uid);
    const gear = g.gearBane('main', 'undead');
    expect(gear).toBeCloseTo(gearDef('lichward').bane!.bonus);
    // The bonus against Undead also makes undead summons bite harder; Spirits (not a kind of monster) get nothing.
    expect(g.summonMult('main', 'undead')).toBeCloseTo(1 + gear);
    expect(g.summonMult('main', 'spirit')).toBe(1);
    expect(g.summonMult('main', 'beast')).toBeCloseTo(1 + g.gearBane('main', 'beast'));
    // A Bane enchantment on the weapon adds its roll.
    const sword = g.craftGear('slimeSword')!;
    g.equip('main', 0, sword.uid);
    sword.mods = [{ kind: 'enchant', id: 'baneUndead', q: 5, p: 5 }];
    const roll = modRoll(ENCHANTS.baneUndead.range, false, gearDef('slimeSword').rarity, 5);
    expect(g.gearBane('main', 'undead')).toBeCloseTo(gear + roll);
    expect(g.summonMult('main', 'undead')).toBeCloseTo(1 + gear + roll);
    // A Guild Hunter's own bane counts too: Galladair's bonus against Beasts makes his beast summons bite harder.
    expect(g.summonMult('ranger', 'beast')).toBeCloseTo(hunterDef('ranger').bane!.mult + g.tree('ranger').bane);
  });

  it('the roll-choice Upgrades are gone (choices come from the Regression web); a save that crafted them gets their materials back', () => {
    expect(ITEMS.some((i) => (i.id as string) === 'choiceCodex' || (i.id as string) === 'fateSigil')).toBe(false);
    const old = JSON.parse(serialize(newGame(0)));
    old.items.choiceCodex = 1;
    old.items.fateSigil = 1;
    const back = deserialize(JSON.stringify(old))!;
    expect(back.materials.plume).toBe(15_000);
    expect(back.materials.soul).toBe(20_000);
    expect('choiceCodex' in back.items).toBe(false);
    expect(new Game(back).modChoices).toBe(2);
  });

  it('every piece of gear has its own pixel icon, and every icon exists', () => {
    const seen = new Map<string, string>();
    for (const g of GEAR) {
      const key = GEAR_SPRITES[g.id];
      expect(key, g.id).toBeTruthy();
      expect(existsSync(`public/icons/${key}.png`), key).toBe(true);
      expect(seen.get(key), `${g.id} shares ${key}`).toBeUndefined();
      seen.set(key, g.id);
    }
  });

  it('accessory stats across the game, and potions: a timed boost on the wearer, drunk on their cooldown', () => {
    const g = stocked();
    g.state.gold = 1e30;
    // New accessory stats: cooldown, crit damage, status duration and status chance.
    const cd0 = g.cooldownMult('main'), crit0 = g.critMultOf('main'), dur0 = g.effectDurationMult('main');
    g.equip('main', 2, g.craftGear('timeEaterCrown')!.uid);
    expect(g.cooldownMult('main')).toBeLessThan(cd0);
    expect(g.critMultOf('main')).toBeGreaterThan(crit0);
    g.equip('main', 2, g.craftGear('eclipseAmulet')!.uid);
    expect(g.effectDurationMult('main')).toBeGreaterThan(dur0);
    g.equip('main', 0, g.craftGear('frostRifle')!.uid);
    g.equip('main', 2, g.craftGear('eclipseAmulet')!.uid);
    const proc0 = g.procOf('main');
    g.equip('main', 2, g.craftGear('prismRing')!.uid);
    expect(g.procOf('main')).toBeGreaterThan(proc0);
    // A potion raises its stat while it lasts, then wears off.
    const tonic = g.craftGear('bloodTonic')!;
    g.equip('main', 2, tonic.uid);
    const ef = gearDef(tonic.base).effect!;
    expect(ef.kind).toBe('potion');
    if (ef.kind !== 'potion') return;
    const before = g.gear('main').damage;
    g.drinkPotion('main', tonic.uid, ef, 1);
    expect(g.gear('main').damage).toBeCloseTo(before + ef.value);
    expect(g.potionsOn('main')).toHaveLength(1);
    g.tick(ef.duration * g.effectDurationMult('main') + 0.5);
    expect(g.potionsOn('main')).toHaveLength(0);
    expect(g.gear('main').damage).toBeCloseTo(before);
    // Some ~150 accessories in all, with plenty of potions and other abilities.
    const acc = GEAR.filter((d) => d.kind === 'accessory');
    expect(acc.length).toBeGreaterThanOrEqual(140);
    expect(acc.filter((d) => d.effect?.kind === 'potion').length).toBeGreaterThanOrEqual(15);
  });

  it('Quick Reload and Brutal refinements; Virulence, Binding and Haste enchantments', () => {
    const g = stocked();
    const top = (stat: string) => [{ kind: 'refine' as const, stat: stat as 'reload', q: MOD_QUALITY_STEPS }];
    // Which pieces they fit: reload on guns and staffs, summon duration on summoners, Haste on cooldown abilities.
    expect(REFINES.reload.fits(gearDef('frostRifle'))).toBe(true);
    expect(REFINES.reload.fits(gearDef('frostbiteBlade'))).toBe(false);
    // (Virulence and Binding are Enchantments now: on weapons, and on summoners.)
    expect('status' in REFINES || 'summonDur' in REFINES || 'cooldown' in REFINES).toBe(false);
    expect(ENCHANTS.binding.fits(gearDef('wolfTome'))).toBe(true);
    expect(ENCHANTS.binding.fits(gearDef('puppetDoll'))).toBe(true);
    expect(ENCHANTS.binding.fits(gearDef('frostRifle'))).toBe(false);
    expect(ENCHANTS.virulence.fits(gearDef('frostRifle'))).toBe(true);
    expect(ENCHANTS.haste.fits(gearDef('wolfTome'))).toBe(true); // the wolves' lunge
    expect(ENCHANTS.haste.fits(gearDef('emberRobe'))).toBe(true); // its pulse
    expect(ENCHANTS.haste.fits(gearDef('frostRifle'))).toBe(false);
    // Quick Reload shortens a gun's reload.
    const rifle = g.craftGear('frostRifle')!;
    g.equip('main', 0, rifle.uid);
    rifle.mods = top('reload');
    expect(g.weaponClassOf('main')!.reload).toBeCloseTo(WEAPON_CLASSES.rifle.reload! * (1 - modRoll(REFINES.reload.range, false, 'legendary', MOD_QUALITY_STEPS)));
    // Brutal raises crit damage.
    rifle.mods = [...top('critDmg'), null];
    expect(g.critMultOf('main')).toBeCloseTo(CRIT_MULT * (1 + modRoll(REFINES.critDmg.range, false, 'legendary', MOD_QUALITY_STEPS)));
    // Virulence: damaging effects hit harder; others (a chill) last longer.
    rifle.mods = [{ kind: 'enchant', id: 'virulence', q: MOD_QUALITY_STEPS, p: 0 }];
    const k = 1 + modRoll(ENCHANTS.virulence.range, false, 'legendary', MOD_QUALITY_STEPS);
    expect(g.statusStrength('main')).toBeCloseTo(k);
    const f = new Field(g);
    const e = enemy({ id: 1, type: 'bat', x: 0, y: -100, hp: 1e9, maxHp: 1e9 });
    f.enemies = [e];
    (f as unknown as { applyStatus: (...a: unknown[]) => void }).applyStatus(e, 'frost', 100, 'main');
    expect(e.slow).toBeCloseTo(STATUS.chill.duration * k);
    // Binding: summons last longer; Haste: shorter cooldowns.
    rifle.mods = [{ kind: 'enchant', id: 'binding', q: MOD_QUALITY_STEPS, p: 0 }];
    expect(g.summonDurationMult('main')).toBeCloseTo(1 + modRoll(ENCHANTS.binding.range, false, 'legendary', MOD_QUALITY_STEPS));
    // Lingering: everything that lasts lasts longer (status effects, summons, puddles, zones...).
    const before = g.effectDurationMult('main');
    rifle.mods = [{ kind: 'enchant', id: 'lingering', q: MOD_QUALITY_STEPS, p: 0 }];
    const ling = modRoll(ENCHANTS.lingering.range, false, 'legendary', MOD_QUALITY_STEPS);
    expect(g.lastingMult('main')).toBeCloseTo(1 + ling);
    expect(g.summonDurationMult('main')).toBeCloseTo(1 + ling);
    expect(g.effectDurationMult('main')).toBeCloseTo(before + ling);
    // Saves from when they were Refinements turn them into the Enchantments, keeping the roll.
    const old = JSON.parse(serialize(g.state));
    old.inventory.find((it: { uid: number }) => it.uid === rifle.uid).mods = [{ kind: 'refine', stat: 'status', q: 7 }, { kind: 'refine', stat: 'cooldown', q: 3 }];
    expect(deserialize(JSON.stringify(old))!.inventory.find((it) => it.uid === rifle.uid)!.mods).toEqual([
      { kind: 'enchant', id: 'virulence', q: 7, p: 7 },
      { kind: 'enchant', id: 'haste', q: 3, p: 3 },
    ]);
    rifle.mods = [{ kind: 'enchant', id: 'haste', q: MOD_QUALITY_STEPS, p: 0 }];
    expect(g.cooldownMult('main')).toBeCloseTo(1 - modRoll(ENCHANTS.haste.range, false, 'legendary', MOD_QUALITY_STEPS));
    // The SUMMONING! text is off by default.
    expect(startingGame(0).settings.summonText).toBe(false);
    // The Clarity Border is Low by default; saves from before it (or with a bad value) get Low, and a choice sticks.
    expect(startingGame(0).settings.clarity).toBe('low');
    const noClarity = JSON.parse(serialize(startingGame(0)));
    delete noClarity.settings.clarity;
    expect(deserialize(JSON.stringify(noClarity))!.settings.clarity).toBe('low');
    expect(deserialize(JSON.stringify({ ...noClarity, settings: { ...noClarity.settings, clarity: 'blinding' } }))!.settings.clarity).toBe('low');
    expect(deserialize(JSON.stringify({ ...noClarity, settings: { ...noClarity.settings, clarity: 'strong' } }))!.settings.clarity).toBe('strong');
  });

  it('walking monsters go around the scene\'s big objects (never through them); fliers pass straight over', () => {
    const run = (type: 'greenSlime' | 'bat') => {
      const g = new Game(newGame(0), noCrit);
      const f = new Field(g);
      f.setView(390, 420);
      // A rock right in the way, between the monster and the Hunter.
      f.obstacles = [{ x: 0, y: -120, r: 30 }];
      const e = enemy({ id: 7, type, x: 0, y: -260, hp: 1e9, maxHp: 1e9, speed: 60 });
      f.enemies = [e];
      let inside = false;
      let closest = Infinity;
      for (let t = 0; t < 8; t += 0.02) {
        (f as unknown as { moveEnemies: (dt: number) => void }).moveEnemies(0.02);
        if (Math.hypot(e.x, e.y + 120) < 30 + e.r * 0.6 - 0.01) inside = true;
        closest = Math.min(closest, Math.hypot(e.x, e.y));
      }
      return { inside, closest, wentAround: Math.abs(e.x) > 1 || closest < 40 };
    };
    const walker = run('greenSlime');
    expect(walker.inside).toBe(false);
    expect(walker.closest).toBeLessThan(40); // it still gets to the Hunter, around the rock
    const flier = run('bat');
    expect(flier.inside).toBe(true); // straight over it
    expect(FLYING.has('bat')).toBe(true);
    expect(FLYING.has('greenSlime')).toBe(false);
  });

  it('the Forbidden Crypt is gated: monsters come in only through the middle third of each side, and walkers are kept out of its corner walls', () => {
    expect(GATED.has('crypt')).toBe(true);
    expect(GATED.has('graveyard')).toBe(false);
    const s = newGame(0);
    s.areas.crypt.unlocked = true;
    s.area = 'crypt';
    let seed = 7;
    const g = new Game(s, () => ((seed = (seed * 16807) % 2147483647) / 2147483647));
    const f = new Field(g);
    f.setView(390, 420);
    expect(f.walls).toHaveLength(8);
    const z = fieldZoom('crypt');
    const halfW = 195 / z;
    const halfH = 210 / z;
    const seen = new Set<number>();
    const sides = new Set<string>();
    for (let t = 0; t < 60; t += 0.05) {
      f.update(0.05);
      for (const e of f.enemies) {
        if (!seen.has(e.id)) {
          seen.add(e.id);
          // Just outside a gate: across the middle third of that side.
          if (Math.abs(e.y) / halfH > Math.abs(e.x) / halfW) expect(Math.abs(e.x)).toBeLessThan(halfW / 3);
          else expect(Math.abs(e.y)).toBeLessThan(halfH / 3);
        }
        if (!FLYING.has(e.type)) for (const w of f.walls) expect(e.x > w.x0 + 0.01 && e.x < w.x1 - 0.01 && e.y > w.y0 + 0.01 && e.y < w.y1 - 0.01).toBe(false);
      }
    }
    expect(seen.size).toBeGreaterThan(0);
    // Every spawn point is outside a gate, and all four are used.
    for (let i = 0; i < 400; i++) {
      const at = (f as unknown as { edgePoint: () => { x: number; y: number } }).edgePoint();
      if (Math.abs(at.y) > halfH) expect(Math.abs(at.x)).toBeLessThanOrEqual(halfW / 3);
      else expect(Math.abs(at.y)).toBeLessThanOrEqual(halfH / 3);
      sides.add(Math.abs(at.y) > halfH ? (at.y < 0 ? 'top' : 'bottom') : at.x < 0 ? 'left' : 'right');
    }
    expect(sides.size).toBe(4);
    // A walker knocked into a corner wall is put back out of it, into the room or a gate.
    const e = enemy({ id: 999, type: 'mummy', x: -halfW + 5, y: -halfH + 5, hp: 1e9, maxHp: 1e9 });
    (f as unknown as { keepOut: (e: Enemy) => void }).keepOut(e);
    for (const w of f.walls) expect(e.x > w.x0 && e.x < w.x1 && e.y > w.y0 && e.y < w.y1).toBe(false);
    // Elsewhere, monsters still come from anywhere round the edge (no walls).
    const f2 = new Field(new Game(newGame(0), noCrit));
    f2.setView(390, 420);
    expect(f2.walls).toHaveLength(0);
  });

  it('ranged monsters stop at range and shoot; melee weapons break projectiles, shields deflect them (pausing attacks), otherwise they stun', () => {
    const necro = enemyDef('necromancer').ranged!;
    expect(necro).toBeDefined();
    expect(enemyDef('greenSlime').ranged).toBeUndefined();
    // In the Shadowy Depths, the Gazing Eye and the Shadow Haunt keep their distance and shoot too, and the view
    // zooms out a step further from there on (more open ground for them to stand in).
    expect(enemyDef('gazingEye').ranged).toBeDefined();
    expect(enemyDef('shadowWisp').ranged).toBeDefined();
    expect(fieldZoom('crypt') / fieldZoom('depths')).toBeCloseTo((areaScale('depths') + DEEP_ZOOM_OUT) / areaScale('crypt'));
    expect(fieldZoom('rift')).toBeLessThan(fieldZoom('meteors'));
    const step = (f: Field, secs: number) => {
      for (let t = 0; t < secs; t += 0.02) {
        (f as unknown as { moveEnemies: (dt: number) => void }).moveEnemies(0.02);
        (f as unknown as { moveShots: (dt: number) => void }).moveShots(0.02);
      }
    };
    // A bare Hunter: the Necromancer walks in to its range, stops, and its bolt stuns them; it never runs off.
    const bare = new Game(newGame(0), noCrit);
    const f = new Field(bare);
    f.setView(390, 420);
    f.guard = 0;
    const e = enemy({ id: 3, type: 'necromancer', x: 0, y: -400, hp: 1e9, maxHp: 1e9, speed: 60 });
    f.enemies = [e];
    step(f, 12);
    expect(Math.hypot(e.x, e.y)).toBeGreaterThan(necro.range * 0.85);
    expect(Math.hypot(e.x, e.y)).toBeLessThan(necro.range + e.r);
    expect(e.fleeing).toBe(false);
    expect(f.stun).toBeGreaterThan(0);

    // A shot heading straight at a Hunter, from just outside a sword's reach.
    const shotAt = (g: Game) => {
      const fx = new Field(g);
      fx.guard = 0;
      fx.fireAcc = 0.8;
      fx.shots = [{ x: 0, y: -120, vx: 0, vy: necro.speed, life: 5, from: 'necromancer' }];
      step(fx, 1.5);
      return fx;
    };
    const g = stocked();
    // A sword swats it out of the air: no stun, and the Hunter's attack charge isn't spent.
    g.equip('main', 0, g.craftGear('slimeSword')!.uid);
    let fx = shotAt(g);
    expect(fx.shots.length).toBe(0);
    expect(fx.stun).toBe(0);
    expect(fx.fireAcc).toBeGreaterThanOrEqual(0.8);
    // A shield (with a bow, so nothing breaks it first) deflects it, pausing attacks for a moment.
    g.equip('main', 0, g.craftGear('forestBow')!.uid);
    g.equip('main', 2, g.craftGear('forestShield')!.uid); // shields are accessories
    fx = shotAt(g);
    expect(fx.stun).toBe(0);
    expect(fx.fireAcc).toBeLessThan(0);
    expect(fx.fireAcc).toBeCloseTo(-SHIELD_DEFLECT_PAUSE * g.shooterRate('main'), 5);
    // Without either, it stuns.
    g.equip('main', 2, null);
    fx = shotAt(g);
    expect(fx.stun).toBeGreaterThan(0);
  });

  it('hammers slam the ground out in front (the Hunter at its edge): every monster in it is hit and thrown far back; Size, Range and Expanse', () => {
    const g = stocked();
    const maul = g.craftGear('boneMaul')!;
    g.equip('main', 0, maul.uid);
    expect(WEAPON_CLASSES.hammer.attack).toBe('slam');
    const f = new Field(g);
    const r = g.weaponClassOf('main')!.reach! * g.radiusMult('main');
    const front = enemy({ id: 1, x: 0, y: -50, hp: 1e9, maxHp: 1e9 });
    const beyond = enemy({ id: 2, x: 0, y: -r * 1.6, hp: 1e9, maxHp: 1e9 }); // past the Hunter's reach, inside the blast
    const behind = enemy({ id: 3, x: 0, y: 60, hp: 1e9, maxHp: 1e9 });
    const far = enemy({ id: 4, x: 0, y: -300, hp: 1e9, maxHp: 1e9 });
    f.enemies = [front, beyond, behind, far];
    (f as unknown as { weaponAttack: (...a: unknown[]) => void }).weaponAttack('main', 0, 0, -Math.PI / 2, front, g.weaponClassOf('main'), { cls: null, ammo: 0, reload: 0 }, g.shooterRange('main'));
    expect(front.hp).toBeLessThan(1e9);
    expect(beyond.hp).toBeLessThan(1e9);
    expect(behind.hp).toBe(1e9); // the smash lands in front, so behind the Hunter is clear
    expect(far.hp).toBe(1e9);
    expect(beyond.ky).toBeLessThan(0); // thrown away from where it landed
    const slam = f.drainEvents().find((e) => e.type === 'slam') as { x: number; y: number; r: number };
    expect(slam.y).toBeCloseTo(-r * SLAM_OFFSET); // out in front, by a share of its size
    expect(slam.r).toBeCloseTo(r);
    // Which weapons take Size, Range and Expanse.
    expect(REFINES.size.fits(gearDef('boneMaul'))).toBe(true);
    expect(REFINES.size.fits(gearDef('frostRifle'))).toBe(false);
    expect(REFINES.range.fits(gearDef('frostRifle'))).toBe(true);
    expect(REFINES.range.fits(gearDef('emberFocus'))).toBe(true);
    expect(REFINES.range.fits(gearDef('boneMaul'))).toBe(false);
    expect(REFINES.radius.fits(gearDef('boneMaul'))).toBe(true);
    expect(REFINES.radius.fits(gearDef('frostbiteBlade'))).toBe(false);
    // Size lengthens a melee weapon's reach.
    maul.mods = [{ kind: 'refine', stat: 'size', q: MOD_QUALITY_STEPS }];
    expect(g.weaponClassOf('main')!.reach).toBeCloseTo(shapedClass('boneMaul').reach! * (1 + modRoll(REFINES.size.range, false, 'uncommon', MOD_QUALITY_STEPS)));
  });

  it('weapon tweaks: more stabs (slower), staff bolts before the spell, focus waves; longbow follow-through grows with range; slam size', () => {
    const g = stocked();
    const dagger = g.craftGear('umbralDagger')!;
    g.equip('main', 0, dagger.uid);
    expect(g.weaponClassOf('main')!.thrusts).toBe(5);
    expect(g.weaponClassOf('main')!.rate).toBeCloseTo(WEAPON_CLASSES.dagger.rate * 0.65);
    g.equip('main', 0, g.craftGear('soulfireStaff')!.uid);
    expect(g.weaponClassOf('main')!.spell!.every).toBe(8);
    expect(g.weaponClassOf('main')!.mag).toBe(9);
    // A focus's wave: it expands and hits each monster once as it passes, reaching further than a burst.
    g.equip('main', 0, g.craftGear('emberFocus')!.uid);
    const cls = g.weaponClassOf('main')!;
    expect(cls.wave).toBe(true);
    expect(cls.reach).toBe(WEAPON_CLASSES.focus.reach! * 2);
    const f = new Field(g);
    const near = enemy({ id: 1, x: 0, y: -60, hp: 1e9, maxHp: 1e9, speed: 0 });
    const out = enemy({ id: 2, x: 0, y: -160, hp: 1e9, maxHp: 1e9, speed: 0 });
    f.enemies = [near, out];
    (f as unknown as { weaponAttack: (...a: unknown[]) => void }).weaponAttack('main', 0, 0, -Math.PI / 2, near, cls, { cls: null, ammo: 0, reload: 0 }, g.shooterRange('main'));
    expect(out.hp).toBe(1e9); // not reached yet
    (f as unknown as { runWaves: (dt: number) => void }).runWaves(0.2);
    expect(near.hp).toBeLessThan(1e9);
    const once = near.hp;
    (f as unknown as { runWaves: (dt: number) => void }).runWaves(0.3);
    expect(out.hp).toBeLessThan(1e9);
    expect(near.hp).toBe(once); // each monster is hit once
    // However big the Focus, its wave stops short of the field's edges (FOCUS_VIEW_SHARE of the way out).
    const api = f as unknown as { focusReach: (r: number) => number };
    expect(api.focusReach(1e6)).toBeCloseTo(FOCUS_VIEW_SHARE * 320);
    // A longbow's follow-through grows with range.
    g.equip('main', 0, g.craftGear('thornLongbow')!.uid);
    const f2 = new Field(g);
    const lb = g.weaponClassOf('main')!;
    const target = enemy({ id: 3, x: 0, y: -100, hp: 1e9, maxHp: 1e9 });
    (f2 as unknown as { weaponAttack: (...a: unknown[]) => void }).weaponAttack('main', 0, 0, -Math.PI / 2, target, lb, { cls: null, ammo: 0, reload: 0 }, MAIN_RANGE * lb.range * 1.5);
    expect(f2.bullets[0].followThrough).toBeCloseTo(lb.followThrough! * 1.5);
  });

  it("salvage returns half of what the piece's current modifiers cost (replaced ones are gone)", () => {
    const g = stocked();
    g.state.gold = 1e30;
    g.state.hunters.blacksmith.recruited = true;
    g.state.hunters.enchantress.recruited = true;
    const rifle = g.craftGear('frostRifle')!;
    const plain = g.salvageValue(rifle.uid);
    expect(g.salvageGold(rifle.uid)).toBe(0);
    g.refine(rifle.uid, 0);
    g.refine(rifle.uid, 0); // replaces the first: its cost is gone
    g.enchant(rifle.uid, 1);
    const gd = gearDef('frostRifle');
    expect(g.salvageGold(rifle.uid)).toBe(Math.floor((modGold(gd, 'refine') + modGold(gd, 'enchant')) * 0.5));
    const mods = { ...modCost(gd, 'refine') };
    for (const [m, n] of Object.entries(modCost(gd, 'enchant'))) mods[m as MaterialId] = (mods[m as MaterialId] ?? 0) + n!;
    const value = g.salvageValue(rifle.uid);
    expect(value.silverOre).toBe(Math.floor(mods.silverOre! * 0.5));
    expect(value.amethyst).toBe(Math.floor(mods.amethyst! * 0.5));
    expect(value.fur).toBe(Math.floor((gearCost(gd, 0).fur! + mods.fur!) * 0.5));
    expect(plain.silverOre).toBeUndefined();
    const gold = g.state.gold;
    const amethyst = g.state.materials.amethyst;
    expect(g.salvageGear(rifle.uid)).toBe(true);
    expect(g.state.gold).toBe(gold + Math.floor((modGold(gd, 'refine') + modGold(gd, 'enchant')) * 0.5));
    expect(g.state.materials.amethyst).toBe(amethyst + value.amethyst!);
  });

  it('upgrading costs materials and gold (doubling each star)', () => {
    const g = stocked();
    const bow = g.craftGear('forestBow')!;
    const gold = g.state.gold;
    const price = g.gearUpgradeGold(bow.uid)!;
    expect(price).toBeGreaterThan(0);
    expect(g.upgradeGear(bow.uid)).toBe(true);
    expect(g.state.gold).toBe(gold - price);
    expect(g.gearUpgradeGold(bow.uid)).toBe(price * 2);
    g.state.gold = 0;
    expect(g.canUpgradeGear(bow.uid)).toBe(false);
    expect(g.upgradeGear(bow.uid)).toBe(false);
  });

  it("salvaging refunds half the materials spent; worn gear can't be salvaged", () => {
    const g = stocked();
    const bow = g.craftGear('forestBow')!;
    g.upgradeGear(bow.uid);
    g.equip('main', 0, bow.uid);
    const twig = g.state.materials.twig;
    const refund = g.salvageValue(bow.uid).twig!;
    expect(refund).toBe(Math.floor((gearCost(gearDef('forestBow'), 0).twig! + gearCost(gearDef('forestBow'), 1).twig!) * 0.5));
    expect(g.salvageGear(bow.uid)).toBe(false); // worn: take it off first
    expect(g.state.inventory).toHaveLength(1);
    g.equip('main', 0, null);
    expect(g.salvageGear(bow.uid)).toBe(true);
    expect(g.state.materials.twig).toBe(twig + refund);
    expect(g.state.inventory).toHaveLength(0);
  });

  it('inventory and equipment survive a save round-trip; dangling references are dropped', () => {
    const g = stocked();
    const bow = g.craftGear('forestBow')!;
    g.equip('ranger', 0, bow.uid);
    const back = deserialize(serialize(g.state))!;
    expect(back.inventory).toEqual([bow]);
    expect(back.equipment.ranger?.[0]).toBe(bow.uid);
    const broken = JSON.parse(serialize(g.state));
    broken.inventory = [];
    const fixed = deserialize(JSON.stringify(broken))!;
    expect(fixed.equipment.ranger?.[0]).toBeNull();
  });
});

describe('Stuns in background & offline farming', () => {
  it('a Hunter strong enough for an area is never knocked out', () => {
    const s = newGame(0);
    s.main.trains = 150;
    const g = new Game(s, noCrit);
    const r = g.farmRates('forest', ['main'], 1);
    expect(r.stuns.main).toBe(0);
    expect(r.stunned.main).toBe(0);
    expect(r.killsTotal).toBeCloseTo(g.spawnRate);
  });

  it('a Hunter too weak for a new area is stunned often and kills little', () => {
    const s = newGame(0);
    s.main.trains = 20; // comfortable in the forest...
    s.areas.graveyard.unlocked = true;
    const g = new Game(s, noCrit);
    const forest = g.farmRates('forest', ['main'], 1);
    const graveyard = g.farmRates('graveyard', ['main'], 1);
    expect(forest.stunned.main).toBe(0);
    // ...but swamped in the graveyard: stunned again as soon as each immunity wears off (at most T / (T + immunity)).
    expect(graveyard.stunned.main).toBeGreaterThan(0.3);
    expect(graveyard.stuns.main).toBeGreaterThan(0);
    const spawns = g.roster('graveyard').reduce((sum, e) => sum + e.spawnRate, 0);
    expect(graveyard.killsTotal).toBeLessThan(spawns * 0.25);
  });

  it("going offline in an area you can't handle pays less than farming one you can", () => {
    const setup = (area: 'forest' | 'graveyard') => {
      const s = newGame(0);
      s.main.trains = 12;
      s.areas.graveyard.unlocked = true;
      s.area = area;
      return new Game(s, noCrit).applyOffline(8 * 3600 * 1000);
    };
    const easy = setup('forest');
    const hard = setup('graveyard');
    expect(hard.knockouts).toBeGreaterThan(1000);
    expect(easy.knockouts).toBe(0);
    expect(hard.gold).toBeLessThan(easy.gold); // despite graveyard monsters paying 25x more each
  });

  it('knockouts are reported per Hunter, only when they happened', () => {
    const s = newGame(0);
    s.gold = 1e12;
    s.main.trains = 150;
    s.areas.graveyard.unlocked = true;
    const g = new Game(veteran(s), noCrit);
    g.recruit('alchemist'); // level 0: hopeless in the graveyard
    g.station('alchemist', 'graveyard');
    const r = g.applyOffline(3600 * 1000);
    const forest = r.areas.find((a) => a.area === 'forest')!;
    const graveyard = r.areas.find((a) => a.area === 'graveyard')!;
    expect(forest.knockouts.main).toBeUndefined(); // strong enough: nothing to report
    expect(graveyard.knockouts.alchemist).toBeGreaterThan(0);
    expect(r.knockouts).toBe(graveyard.knockouts.alchemist);
  });

  it("Lance's shield soaks hits: less time stunned than the same Hunter without it", () => {
    const s = newGame(0);
    s.gold = 1e12;
    s.areas.graveyard.unlocked = true;
    const g = new Game(veteran(s), noCrit);
    g.recruit('lance');
    const stunnedAt = (withShield: boolean) => {
      g.state.hunters.lance.skills = withShield ? { root: 1 } : {};
      return g.farmRates('graveyard', ['lance'], 1).stunned.lance!;
    };
    // Find a strength where he's pressed but not hopeless in the graveyard.
    let level = 0;
    while (level < 400 && !(stunnedAt(false) > 0.05 && stunnedAt(false) < 0.9)) g.state.hunters.lance.trains = ++level;
    const shielded = stunnedAt(true);
    const bare = stunnedAt(false);
    expect(bare).toBeGreaterThan(0);
    expect(shielded).toBeLessThan(bare);
  });
});

describe('Offline', () => {
  it('pays out for you and every stationed Hunter, capped', () => {
    const s = newGame(0);
    s.main.trains = 30;
    s.gold = 1e9;
    const g = new Game(veteran(s), noCrit);
    g.state.areas.graveyard.unlocked = true;
    g.recruit('thief');
    g.state.hunters.thief.trains = 80_000; // strong enough for the Graveyard
    g.station('thief', 'graveyard');
    const gold = g.state.gold;
    const r = g.applyOffline(24 * 3600 * 1000);
    expect(r.seconds).toBe(OFFLINE_BASE_SEC); // 4 hours to start with
    expect(r.gold).toBeGreaterThan(0);
    expect(g.state.gold).toBeCloseTo(gold + r.gold);
    expect(r.materials.goo).toBeGreaterThan(0); // you, in the forest
    expect(r.materials.bone).toBeGreaterThan(0); // Alias, in the graveyard
  });

  it('starts at 4 hours; ten Energy Potions, crafted once each, add 2 hours apiece: 24 hours with all ten', () => {
    const g = new Game(newGame(0), noCrit);
    expect(OFFLINE_BASE_SEC).toBe(4 * 3600);
    expect(OFFLINE_POTIONS).toHaveLength(10);
    expect(g.offlineCapSec()).toBe(4 * 3600);
    // Crafted once: then it can't be crafted again.
    const first = itemDef(OFFLINE_POTIONS[0]);
    expect(first.once).toBe(true);
    for (const [m, n] of Object.entries(first.recipe)) g.state.materials[m as keyof typeof g.state.materials] = n! * 3;
    expect(g.craft(first.id)).toBe(true);
    expect(g.offlineCapSec()).toBe(6 * 3600);
    expect(g.canCraft(first.id)).toBe(false);
    expect(g.craft(first.id)).toBe(false);
    for (const id of OFFLINE_POTIONS) g.state.items[id] = 1;
    expect(g.offlineCapSec()).toBe(24 * 3600);
    const r = g.applyOffline(Date.now() + 48 * 3600 * 1000);
    expect(r.seconds).toBe(24 * 3600);
    // Old saves pick the Energy Potions up uncrafted.
    const old = JSON.parse(serialize(newGame(0)));
    for (const id of OFFLINE_POTIONS) delete old.items[id];
    expect(new Game(deserialize(JSON.stringify(old))!, noCrit).offlineCapSec()).toBe(4 * 3600);
  });
});

describe('Events', () => {
  it('Well Rested: the day\'s first minigame play is free, and it comes back the next day', () => {
    let now = new Date(2026, 10, 12, 9).getTime();
    const g = new Game(newGame(), () => 0.5);
    g.clock = () => now;
    g.state.hunters.ranger.recruited = true;
    expect(g.wellRested).toBe(true);
    expect(g.energyCost('huntingPractice')).toBe(0);
    const e = g.energy;
    expect(g.startEvent('huntingPractice')).toBe(true);
    expect(g.energy).toBeCloseTo(e);
    expect(g.wellRested).toBe(false);
    expect(g.energyCost('huntingPractice')).toBe(3);
    expect(g.startEvent('huntingPractice')).toBe(true);
    expect(g.energy).toBeCloseTo(e - 3);
    // Not other events: a swarm pays its energy while Well Rested.
    now += 86_400_000;
    expect(g.wellRested).toBe(true);
    expect(g.energyCost('slimeSwarm')).toBeGreaterThan(0);
  });

  it('every area: first a swarm of its own monsters, then its Guardian (waiting on that swarm), then its minigame', () => {
    for (const a of AREAS) {
      const evs = EVENTS.filter((e) => e.area === a.id && e.kind !== 'rush'); // (Boss Rush, fought in the Rift, has its own section)
      expect(evs[0].kind, a.id).toBe('swarm');
      // The swarm's monsters live in this area, and its first one is there from the start.
      expect(ENEMIES.some((e) => e.area === a.id && e.archetype === evs[0].archetype && e.unlock === 0), a.id).toBe(true);
      expect(evs[1].kind, a.id).toBe('guardian');
      expect(evs[1].requires, a.id).toEqual({ event: evs[0].id, times: 1 });
      expect(evs[0].unlockKills, a.id).toBeLessThan(evs[1].unlockKills);
      if (evs[2]) expect(evs[2].kind, a.id).toBe('minigame');
    }
  });

  it('a swarm brings at least SWARM_SPAWN times its area\'s usual monsters a second, all of its archetype', () => {
    const g = new Game(newGame(0), noCrit);
    g.state.area = 'graveyard';
    g.state.areas.graveyard.unlocked = true;
    for (const e of areaEnemies('graveyard')) g.state.bestiary[e.id].unlocked = true;
    const usual = g.spawnRate;
    const ev = EVENTS.find((e) => e.area === 'graveyard' && e.kind === 'swarm')!;
    g.activeEvent = { id: ev.id, left: ev.duration } as typeof g.activeEvent;
    expect(g.spawnRate).toBeGreaterThanOrEqual(usual * SWARM_SPAWN - 1e-9);
    expect(g.roster().every((e) => e.spawnRate === 0 || e.archetype === ev.archetype)).toBe(true);
    // A quiet area still gets its floor of the first monster a second (the Slime Swarm's 10).
    const w = new Game(newGame(0), noCrit);
    w.activeEvent = { id: 'slimeSwarm', left: 60 } as typeof w.activeEvent;
    expect(w.spawnRate).toBeCloseTo(10, 5);
  });

  it('an Unbound area opens its minigame\'s Expert version: a switch for Play, 3x the gold and materials, its own best', () => {
    const g = new Game(newGame(0), noCrit);
    g.state.hunters.ranger.recruited = true;
    expect(g.expertUnlocked('huntingPractice')).toBe(false);
    g.setExpert('huntingPractice', true);
    expect(g.playsExpert('huntingPractice')).toBe(false); // not open yet
    g.state.regression.tree['unbound-forest'] = 1;
    expect(g.isUnbound('forest')).toBe(true);
    expect(g.expertUnlocked('huntingPractice')).toBe(true);
    expect(g.expertUnlocked('pixieSerenade')).toBe(false); // only the Unbound area's own game
    g.setExpert('huntingPractice', true);
    expect(g.playsExpert('huntingPractice')).toBe(true);
    const normal = g.minigameReward('huntingPractice', 20);
    const expert = g.minigameReward('huntingPractice', 20, true);
    expect(expert.gold).toBeCloseTo(normal.gold * EXPERT_MULT);
    g.finishMinigame('huntingPractice', 12, true);
    expect(g.state.events.huntingPractice.bestExpert).toBe(12);
    expect(g.state.events.huntingPractice.best ?? 0).toBe(0);
    // The choice is kept in the save.
    const back = deserialize(serialize(g.state))!;
    expect(back.events.huntingPractice).toMatchObject({ bestExpert: 12, expert: true });
    g.setExpert('huntingPractice', false);
    expect(g.playsExpert('huntingPractice')).toBe(false);
  });

  it("the Rift Echo's Expert version opens with the Void Rift Unbound and plays the hour's game in Expert, 6x the pay", () => {
    const g = new Game(newGame(0), noCrit);
    const echo = EVENTS.find((e) => e.echo)!;
    expect(g.expertUnlocked(echo.id)).toBe(false);
    g.state.regression.tree['unbound-rift'] = 1;
    expect(g.expertUnlocked(echo.id)).toBe(true);
    g.setExpert(echo.id, true);
    expect(g.playsExpert(echo.id)).toBe(true);
    const normal = g.minigameReward(echo.id, 20);
    expect(g.minigameReward(echo.id, 20, true).gold).toBeCloseTo(normal.gold * EXPERT_MULT);
    // Its score is the hour's game's Expert best.
    const home = EVENTS.find((e) => !e.echo && e.minigame === echo.minigame)!;
    g.finishMinigame(echo.id, 9, true);
    expect(g.state.events[home.id].bestExpert).toBe(9);
  });

  it("Dev's switches open every Expert version and let events start without energy, whatever the save", () => {
    const g = new Game(newGame(0), noCrit);
    g.state.hunters.ranger.recruited = true;
    g.state.energy = 0;
    expect(g.expertUnlocked('huntingPractice')).toBe(false);
    expect(g.eventReady('huntingPractice')).toBe(g.wellRested);
    try {
      DEV_FLAGS.expert = true;
      DEV_FLAGS.energy = true;
      expect(g.expertUnlocked('huntingPractice')).toBe(true);
      expect(g.expertUnlocked('pixieSerenade')).toBe(true);
      g.state.freePlayDay = dayKeyOf(g.clock()); // the day's free play used
      expect(g.eventReady('huntingPractice')).toBe(true);
      expect(g.startEvent('huntingPractice')).toBe(true);
      expect(g.state.energy).toBe(0);
    } finally {
      DEV_FLAGS.expert = false;
      DEV_FLAGS.energy = false;
    }
    expect(g.expertUnlocked('huntingPractice')).toBe(false);
  });

  it("Galladair's Hunting Practice opens with Galladair, pays gold by your income (no materials), and keeps a best score", () => {
    const g = new Game(newGame(0), noCrit);
    const ev = eventDef('huntingPractice');
    expect(ev).toMatchObject({ area: 'forest', kind: 'minigame', hunter: 'ranger' });
    expect(g.eventUnlocked('huntingPractice')).toBe(false);
    g.state.hunters.ranger.recruited = true;
    expect(g.eventUnlocked('huntingPractice')).toBe(true);
    // Gold: an hour of your income per par score while the Forest is your furthest area, 20 minutes' after,
    // and never less than two Guardian bounties (of the furthest area) per 10 points.
    const par = ev.rewards!.par;
    const r = g.minigameReward('huntingPractice', 10);
    expect(g.goldPerSecond()).toBeGreaterThan(0);
    const floor = (area: AreaId) => 2 * areaDef(area).gold * GUARDIAN_GOLD_MULT;
    expect(r.gold).toBeCloseTo(Math.max(floor('forest'), (g.goldPerSecond() * MINIGAME_INCOME_NEW * 10) / par));
    expect(r.gold).toBeGreaterThan(floor('forest'));
    g.state.areas.graveyard.unlocked = true;
    expect(g.minigameReward('huntingPractice', 10).gold).toBeCloseTo(Math.max(floor('graveyard'), (g.goldPerSecond() * MINIGAME_INCOME * 10) / par));
    g.state.areas.graveyard.unlocked = false;
    // No materials: gold and the buffs only.
    expect(Object.keys(r)).toEqual(['gold']);
    // Nothing starts while a swarm (or a Guardian fight) is on, minigames included. Swarm 1 energy, minigame 3
    // (the day's first minigame play is free: Well Rested).
    g.state.bestiary.greenSlime.kills = 1000;
    expect(g.startEvent('slimeSwarm')).toBe(true);
    g.state.freePlayDay = dayKeyOf(g.clock());
    expect(g.eventReady('huntingPractice')).toBe(false);
    expect(g.startEvent('huntingPractice')).toBe(false);
    expect(g.activeEvent?.id).toBe('slimeSwarm');
    g.activeEvent = null;
    expect(g.startEvent('huntingPractice')).toBe(true);
    expect(g.energy).toBeCloseTo(ENERGY_MAX - 4);
    const gold = g.state.gold;
    const royal = g.state.materials.royalSlime;
    g.finishMinigame('huntingPractice', 23);
    expect(g.state.gold - gold).toBeCloseTo(r.gold * 2.3);
    expect(g.state.materials.royalSlime).toBe(royal); // no materials
    expect(g.state.events.huntingPractice).toMatchObject({ completed: 1, best: 23 });
    expect(g.eventReady('huntingPractice')).toBe(false); // 1 energy left, it needs 3
    g.finishMinigame('huntingPractice', 9);
    expect(g.state.events.huntingPractice.best).toBe(23);
  });

  it('minigame buffs: plays fill a capped tank by score, timed ones run down (in play and away), and each works', () => {
    const g = new Game(newGame(0), noCrit);
    g.state.hunters.ranger.recruited = true;
    const par = eventDef('huntingPractice').rewards!.par;
    const drop = g.enemyStats('greenSlime').dropChance;
    expect(g.buffOn('huntingPractice')).toBe(false);
    g.finishMinigame('huntingPractice', 0);
    expect(g.buffLeft('huntingPractice')).toBe(0); // nothing for 0 points
    g.finishMinigame('huntingPractice', par);
    expect(g.buffLeft('huntingPractice')).toBe(MINIGAME_BUFFS.huntingPractice.per); // 30 min for par
    g.finishMinigame('huntingPractice', par * 10); // at most 1.5× a play
    expect(g.buffLeft('huntingPractice')).toBe(MINIGAME_BUFFS.huntingPractice.per * 2.5);
    for (let i = 0; i < 5; i++) g.finishMinigame('huntingPractice', par);
    expect(g.buffLeft('huntingPractice')).toBe(MINIGAME_BUFFS.huntingPractice.cap); // 2 h at most
    expect(g.enemyStats('greenSlime').dropChance).toBeCloseTo(drop * (1 + BUFF_KEEN_EYE));
    g.tick(100);
    expect(g.buffLeft('huntingPractice')).toBeCloseTo(MINIGAME_BUFFS.huntingPractice.cap - 100);
    g.state.lastSeen = 0;
    g.applyOffline(3600 * 1000);
    expect(g.buffLeft('huntingPractice')).toBeCloseTo(MINIGAME_BUFFS.huntingPractice.cap - 100 - 3600); // and while away
    g.tick(1e6);
    expect(g.buffOn('huntingPractice')).toBe(false);
    // The others: spawns, kill gold, cooldowns, crits.
    const rate = g.shooterRate('main');
    const spawn = g.enemyStats('greenSlime').spawnRate;
    const gold = g.enemyStats('greenSlime').gold;
    const cd = g.cooldownMult('main');
    const crit = g.critChanceOf('main');
    const critMult = g.critMultOf('main');
    Object.assign(g.state.buffs, { pixieSerenade: 60, graveRobbing: 60, puppetShow: 60, shootingGallery: 60 });
    expect(g.enemyStats('greenSlime').spawnRate).toBeCloseTo(spawn * (1 + BUFF_ALLURE));
    expect(g.shooterRate('main')).toBeCloseTo(rate); // Alluring Hymn no longer speeds attacks
    // Alluring Hymn in the background: half again as many kills where the monsters are what's short, and never
    // fewer where a group is already swamped.
    {
      const strong = new Game(newGame(0), noCrit);
      strong.state.main.trains = 60;
      const calm = strong.farmRates('forest', ['main']).killsTotal;
      strong.state.buffs.pixieSerenade = 600;
      expect(strong.farmRates('forest', ['main']).killsTotal).toBeCloseTo(calm * (1 + BUFF_ALLURE), 1);
      const weak = new Game(newGame(0), noCrit);
      for (const e of areaEnemies('rift')) weak.state.bestiary[e.id].unlocked = true;
      const swamped = weak.farmRates('rift', ['main']).killsTotal;
      weak.state.buffs.pixieSerenade = 600;
      expect(weak.farmRates('rift', ['main']).killsTotal).toBeGreaterThanOrEqual(swamped);
    }
    expect(g.enemyStats('greenSlime').gold).toBeCloseTo(gold * (1 + BUFF_GOLD));
    expect(g.cooldownMult('main')).toBeCloseTo(cd * (1 - BUFF_ENCORE));
    expect(g.critChanceOf('main')).toBeCloseTo(crit + BUFF_CRIT);
    expect(g.critMultOf('main')).toBeCloseTo(critMult + CRIT_MULT * BUFF_CRIT_DMG);
    // Giant Slayer: a charge pays for the next Guardian Challenge instead of energy (the fight itself is as ever).
    g.state.hunters.haunter.recruited = true;
    g.state.areas.forest.kills = areaDef('forest').mastery;
    g.state.events.slimeSwarm.completed = 1;
    g.finishMinigame('icebreaker', eventDef('icebreaker').rewards!.par);
    expect(g.buffLeft('icebreaker')).toBe(1);
    expect(g.energyCost('guardian-forest')).toBe(0);
    g.state.energy = 0;
    expect(g.challengeGuardian()).toBe(true);
    expect(g.buffLeft('icebreaker')).toBe(0);
    expect(g.state.energy).toBe(0);
    expect(g.energyCost('guardian-forest')).toBeGreaterThan(0);
    expect(g.guardianHp).toBe(areaDef('forest').guardian);
    g.bossSpawned();
    expect(g.bossTimer).toBe(GUARDIAN_TIME);
  });

  it('timed minigame buffs work while you are away, for as long as they last, and run down over it', () => {
    const away = (buffed: boolean) => {
      const s = newGame(0);
      s.gold = 0;
      s.areas.forest.kills = 1e6;
      if (buffed) s.buffs.graveRobbing = 600; // Sticky Fingers: +gold, 10 minutes of it
      const g = new Game(s, noCrit);
      s.lastSeen = Date.now() - 3600 * 1000;
      const r = g.applyOffline(Date.now());
      return { r, g };
    };
    const plain = away(false).r;
    const { r, g } = away(true);
    expect(r.gold).toBeGreaterThan(plain.gold);
    // Only the first 10 minutes of the hour were boosted: (50 + 10 × (1 + BUFF_GOLD)) / 60 as much.
    expect(r.gold / plain.gold).toBeCloseTo((50 + 10 * (1 + BUFF_GOLD)) / 60, 2);
    expect(g.buffLeft('graveRobbing')).toBe(0);
    expect(r.areas.filter((a) => a.area === g.area)).toHaveLength(1);
  });

  it('the quest log opens once you reach the Restless Graveyard, with fresh quests', () => {
    const g = new Game(newGame(0), noCrit);
    const now = new Date(2026, 9, 21, 10).getTime();
    g.clock = () => now;
    expect(g.questsOpen).toBe(false);
    expect(g.questsClaimable).toBe(false); // the check-in waits too
    g.dailyQuests[0].have = g.dailyQuests[0].need; // done before it opened
    for (const a of ['glade', 'graveyard'] as const) g.state.areas[a].unlocked = true;
    expect(g.questsOpen).toBe(false); // unlocked isn't arrived
    expect(g.travel('graveyard')).toBe(true);
    expect(g.questsOpen).toBe(true);
    g.openQuestLog();
    expect(g.state.flags.questsIntro).toBe(true);
    expect(g.dailyQuests.every((q) => q.have === 0)).toBe(true); // nothing earlier counts
    expect(g.questsClaimable).toBe(true); // the day's check-in
    // It stays open back in the earlier areas.
    g.travel('forest');
    expect(g.questsOpen).toBe(true);
  });

  it('daily and weekly quests pay Exalted Gems, reset by local day and week; the check-in bonus once a day', () => {
    const g = new Game(newGame(0), noCrit);
    let now = new Date(2026, 9, 21, 10).getTime(); // a Wednesday
    g.clock = () => now;
    // Nothing open yet: the dailies are monster slaying.
    expect(g.dailyQuests.map((q) => q.kind)).toEqual(['kills']);
    expect(g.weeklyQuests.map((q) => q.kind)).toEqual(['kills', 'dailies']);
    g.state.stats.totalKills += DAILY_KILLS;
    expect(questsDone(g.dailyQuests)).toBe(true);
    expect(g.weeklyQuests.find((q) => q.kind === 'dailies')!.have).toBe(1); // a day of dailies done
    expect(g.claimDaily()).toBe(true);
    expect(g.state.gems).toBe(GEMS_DAILY);
    expect(g.claimDaily()).toBe(false); // once a day
    expect(g.claimCheckIn()).toBe(true);
    expect(g.claimCheckIn()).toBe(false);
    expect(g.state.gems).toBe(GEMS_DAILY + GEMS_CHECKIN);
    // The next day: new dailies (now with the events you've opened), the check-in again; the week carries on.
    g.state.hunters.ranger.recruited = true;
    g.state.bestiary.greenSlime.kills = 1000;
    g.state.areas.forest.kills = areaDef('forest').mastery;
    g.state.events.slimeSwarm.completed = 1;
    now += 24 * 3600 * 1000;
    // Each daily names an unlocked event: the minigame first (for a star or better), then the battles.
    const daily = g.dailyQuests;
    expect(daily[0]).toEqual({ kind: 'minigame', need: 1, have: 0, event: 'huntingPractice', stars: 1 });
    expect(daily.slice(1).map((q) => q.event).sort()).toEqual(['guardian-forest', 'slimeSwarm']);
    expect(questText(daily[0])).toBe("Play Galladair's Hunting Practice and earn 1★ or better");
    expect(g.state.quests.checkIn).toBe(false);
    g.state.energy = 20;
    g.startEvent('slimeSwarm');
    g.tick(eventDef('slimeSwarm').duration + 0.1);
    g.finishMinigame('huntingPractice', 5); // points, but no star: doesn't count
    expect(daily[0].have).toBe(0);
    g.finishMinigame('huntingPractice', eventDef('huntingPractice').rewards!.par);
    expect(g.dailyQuests.map((q) => [q.event, q.have])).toEqual(daily.map((q) => [q.event, q.event === 'guardian-forest' ? 0 : 1]));
    expect(g.weeklyQuests.filter((q) => q.kind === 'minigame' || q.kind === 'swarm').map((q) => q.have)).toEqual([]); // last week's weekly had none open
    // Monday: a new week, with the kinds now open.
    now = new Date(2026, 9, 26, 9).getTime();
    const weekly = g.weeklyQuests;
    expect(weekly).toHaveLength(4);
    expect(weekly[3]).toEqual({ kind: 'dailies', need: WEEKLY_DAILIES, have: 0 });
    for (const q of weekly.slice(0, 3)) expect(['stars', 'variety', 'swarm', 'guardian']).toContain(q.kind);
    expect(g.state.quests.weeklyClaimed).toBe(false);
    for (const q of g.state.quests.weekly) q.have = q.need;
    expect(g.claimWeekly()).toBe(true);
    expect(g.state.gems).toBe(GEMS_DAILY + GEMS_CHECKIN + GEMS_WEEKLY);
    // It all survives a save.
    const back = deserialize(serialize(g.state))!;
    expect(back.gems).toBe(g.state.gems);
    expect(back.quests).toEqual(g.state.quests);
  });

  it('permanent upgrades: separate items, six a day on sale, adding up into one multiplier on top of everything', () => {
    const g = new Game(newGame(0), noCrit);
    let now = new Date(2026, 9, 21, 10).getTime();
    g.clock = () => now;
    g.state.hunters.ranger.recruited = true;
    g.state.hunters.haunter.recruited = true;
    expect(PREMIUM_ITEMS.filter((it) => it.kind === 'offline').map((it) => [it.value, it.cost])).toEqual([
      [0.25, 100],
      [0.5, 200],
      [0.75, 350],
      [1, 500],
    ]);
    // Each item has its own name and icon; a kind's best item is Exalted, the ones below a rarity lower each.
    expect(new Set(PREMIUM_ITEMS.map((it) => premiumName(it))).size).toBe(PREMIUM_ITEMS.length);
    for (const it of PREMIUM_ITEMS) expect(existsSync(`public/icons/${it.icon}.png`), it.id).toBe(true);
    expect(PREMIUM_ITEMS.filter((it) => it.kind === 'offline').map((it) => it.rarity)).toEqual(['exotic', 'relic', 'artifact', 'exalted']);
    expect(PREMIUM_ITEMS.filter((it) => it.kind === 'gold').map((it) => it.rarity)).toEqual(['exotic', 'exotic', 'relic', 'artifact', 'exalted']);
    expect(PREMIUM_ITEMS.filter((it) => it.kind === 'charges').map((it) => it.rarity)).toEqual(['artifact', 'exalted']);
    // Six on sale, the same all day, none you own; a new six tomorrow.
    const today = g.shopItems.map((it) => it.id);
    expect(today).toHaveLength(SHOP_DAILY_ITEMS);
    expect(new Set(today).size).toBe(SHOP_DAILY_ITEMS);
    expect(g.buyPremium(today[0])).toBe(false); // no gems
    g.state.gems = 1e6;
    expect(g.buyPremium(today[0])).toBe(true);
    expect(g.buyPremium(today[0])).toBe(false); // owned
    expect(g.shopItems.map((it) => it.id)).toEqual(today); // still on the stall, sold
    const offStall = PREMIUM_ITEMS.find((it) => !today.includes(it.id))!;
    expect(g.buyPremium(offStall.id)).toBe(false); // not on sale today
    now += 24 * 3600 * 1000;
    expect(g.shopItems.some((it) => it.id === today[0])).toBe(false); // owned items don't come back
    // Every item owned: the bonuses add up, and multiply on top of the rest.
    g.state.premium = [];
    const dmg = g.damage;
    const gold = g.enemyStats('greenSlime').gold;
    const drop = g.enemyStats('greenSlime').dropChance;
    g.state.premium = PREMIUM_ITEMS.map((it) => it.id);
    expect(g.premiumMult('offline')).toBe(3.5); // +25% +50% +75% +100%
    expect(g.damage).toBeCloseTo(dmg * 2.5); // +10..50% = +150%
    expect(g.enemyStats('greenSlime').gold).toBeCloseTo(gold * 2.5);
    expect(g.enemyStats('greenSlime').dropChance).toBeCloseTo(drop * 2.5);
    expect(g.energyRegen).toBeCloseTo(ENERGY_REGEN / 1.5); // +5..20% = +50%
    expect(g.energyMax).toBe(ENERGY_MAX + 10); // +1..4
    const par = eventDef('huntingPractice').rewards!.par;
    g.finishMinigame('huntingPractice', par);
    expect(g.buffLeft('huntingPractice')).toBe(MINIGAME_BUFFS.huntingPractice.per * 3.5);
    expect(g.buffCap('huntingPractice')).toBe(MINIGAME_BUFFS.huntingPractice.cap * 3.5);
    g.finishMinigame('icebreaker', eventDef('icebreaker').rewards!.par);
    expect(g.buffLeft('icebreaker')).toBe(4); // 1 + 3 extra
    expect(g.buffCap('icebreaker')).toBe(MINIGAME_BUFFS.icebreaker.cap + 9);
    expect(deserialize(serialize(g.state))!.premium).toEqual(g.state.premium);
    // Saves from when upgrades had levels keep the same bonuses as items.
    const old = JSON.parse(serialize(g.state));
    old.premium = { offline: 2, gold: 1 };
    expect(deserialize(JSON.stringify(old))!.premium).toEqual(['offline1', 'offline2', 'gold1']);
    // All four Dreamcatchers: offline gains ×3.5.
    const away = (ids: string[]) => {
      const h = new Game(newGame(0), noCrit);
      h.state.premium = ids;
      h.state.lastSeen = 0;
      return h.applyOffline(2 * 3600 * 1000).gold;
    };
    expect(away(['offline1', 'offline2', 'offline3', 'offline4'])).toBeCloseTo(away([]) * 3.5, -1);
  });
  it('the Monster Merchant: six materials a day (no golem ores or gems), a huge pile of one for a few gems, once each', () => {
    const g = new Game(newGame(0), noCrit);
    let now = new Date(2026, 9, 21, 10).getTime();
    g.clock = () => now;
    expect(MERCHANT_MATERIALS).toContain('goo');
    for (const m of RARE_MATERIALS) expect(MERCHANT_MATERIALS).not.toContain(m);
    const today = [...g.merchantOffers];
    expect(today).toHaveLength(MERCHANT_DAILY);
    expect(new Set(today).size).toBe(MERCHANT_DAILY);
    for (const m of today) expect(MERCHANT_MATERIALS).toContain(m);
    const m = today[0];
    g.state.materials[m] = MERCHANT_AMOUNT - 1;
    expect(g.tradeMaterial(m)).toBe(false); // not enough
    g.state.materials[m] = MERCHANT_AMOUNT * 2 + 7;
    expect(g.tradeMaterial(m)).toBe(true);
    expect(g.state.gems).toBe(MERCHANT_GEMS);
    expect(g.state.materials[m]).toBe(MERCHANT_AMOUNT + 7);
    expect(g.tradeMaterial(m)).toBe(false); // once a day
    const off = MERCHANT_MATERIALS.find((x) => !today.includes(x))!;
    g.state.materials[off] = MERCHANT_AMOUNT;
    expect(g.tradeMaterial(off)).toBe(false); // not wanted today
    now += 3600 * 1000;
    expect(g.merchantOffers).toEqual(today); // the same all day
    // Saved and loaded, today's offers and trades hold.
    const back = new Game(deserialize(serialize(g.state))!, noCrit);
    back.clock = () => now;
    expect(back.merchantOffers).toEqual(today);
    expect(back.state.merchant.traded).toEqual([m]);
    now += 24 * 3600 * 1000;
    expect(g.merchantOffers).not.toEqual(today); // a new six tomorrow
    expect(g.state.merchant.traded).toEqual([]);
  });

  it('offline gains: an ad doubles the gold and materials once; with ads removed they come doubled', () => {
    const away = (noAds: boolean) => {
      const g = new Game(newGame(0), noCrit);
      g.state.noAds = noAds;
      g.state.lastSeen = 0;
      const r = g.applyOffline(2 * 3600 * 1000);
      return { g, r };
    };
    const { g, r } = away(false);
    expect(r.doubled).toBeFalsy();
    const gold = g.state.gold;
    const once = r.gold;
    const mats = { ...r.materials };
    expect(once).toBeGreaterThan(0);
    expect(g.doubleOffline(r)).toBe(true);
    expect(g.state.gold).toBeCloseTo(gold + once);
    expect(r.gold).toBeCloseTo(once * 2);
    for (const [m, n] of Object.entries(mats)) expect(r.materials[m as keyof typeof mats]).toBe(n! * 2);
    expect(g.doubleOffline(r)).toBe(false); // once
    const auto = away(true).r;
    expect(auto.doubled).toBe(true);
    expect(auto.gold).toBeCloseTo(once * 2, -1);
  });

  it('three energy ads a day; Remove Ads ends them, and the bar holds and refills to 20', () => {
    const g = new Game(newGame(0), noCrit);
    let now = new Date(2026, 9, 21, 10).getTime();
    g.clock = () => now;
    g.state.energy = 0;
    for (let i = 0; i < ENERGY_ADS_PER_DAY; i++) expect(g.adEnergy()).toBe(true);
    expect(g.adEnergy()).toBe(false);
    expect(g.energy).toBe(ENERGY_AD * ENERGY_ADS_PER_DAY);
    now += 24 * 3600 * 1000;
    expect(g.adsLeft).toBe(ENERGY_ADS_PER_DAY);
    g.removeAds();
    expect(g.adsLeft).toBe(0);
    expect(g.energyMax).toBe(ENERGY_MAX_NO_ADS);
    g.state.energy = 0;
    g.tick(ENERGY_REGEN * 30);
    expect(g.energy).toBe(ENERGY_MAX_NO_ADS);
    expect(deserialize(serialize(g.state))!.noAds).toBe(true);
  });

  it('the Events tab opens once the first event (the Slime Swarm) unlocks, and stays open', () => {
    const g = new Game(newGame(0), noCrit);
    expect(g.eventsOpen).toBe(false);
    g.state.bestiary.greenSlime.kills = eventDef('slimeSwarm').unlockKills;
    expect(g.eventsOpen).toBe(true);
    g.state.flags.eventsIntro = true;
    g.state.bestiary.greenSlime.kills = 0;
    expect(g.eventsOpen).toBe(true);
  });

  it('every area with a Guardian has a Guardian Challenge, unlocked at its mastery', () => {
    for (const a of AREAS.filter((x) => Number.isFinite(x.mastery))) {
      const ev = eventDef(`guardian-${a.id}`);
      expect(ev.kind).toBe('guardian');
      expect(ev.unlockKills).toBe(a.mastery);
    }
    const g = new Game(newGame(0), noCrit);
    expect(g.eventUnlocked('guardian-forest')).toBe(false);
    g.state.areas.forest.kills = areaDef('forest').mastery;
    expect(g.eventUnlocked('guardian-forest')).toBe(false); // the Slime Swarm comes first
    g.state.events.slimeSwarm.completed = 1;
    expect(g.eventUnlocked('guardian-forest')).toBe(true);
    expect(g.eventReady('guardian-graveyard')).toBe(false); // graveyard still locked
    // The final area has no Guardian.
    for (const a of AREAS) g.state.areas[a.id].unlocked = true;
    g.travel('rift');
    expect(g.guardianReady).toBe(false);
    expect(g.challengeGuardian()).toBe(false);
  });

  it('events cost energy (swarms 1, Guardians 1 to 3 by area, minigames 3), which refills over time, also while away', () => {
    expect(eventEnergyCost(eventDef('slimeSwarm'))).toBe(1);
    expect(AREAS.map((a) => eventEnergyCost(eventDef(`guardian-${a.id}`)))).toEqual([1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3]);
    for (const e of EVENTS.filter((x) => x.kind === 'minigame')) expect(eventEnergyCost(e)).toBe(3);
    const s = newGame(0);
    s.areas.forest.kills = areaDef('forest').mastery;
    s.events.slimeSwarm.completed = 1;
    const g = new Game(s, noCrit);
    expect(g.energy).toBe(ENERGY_MAX);
    expect(g.startEvent('guardian-forest')).toBe(true);
    expect(g.guardianActive).toBe(true);
    expect(g.energy).toBe(ENERGY_MAX - 1);
    expect(g.startEvent('guardian-forest')).toBe(false); // already running
    g.bossSpawned();
    g.registerKill(g.guardianType, true); // win: the Fey Grove opens
    expect(g.isAreaUnlocked('glade')).toBe(true);
    g.state.energy = 0.25;
    expect(g.eventReady('guardian-forest')).toBe(false); // out of energy
    expect(g.energyWait('guardian-forest')).toBeCloseTo(ENERGY_REGEN * 0.75);
    g.state.lastSeen = 0;
    g.applyOffline(ENERGY_REGEN * 0.75 * 1000);
    expect(g.eventReady('guardian-forest')).toBe(true);
    // It never fills past the top.
    g.tick(ENERGY_REGEN * 20);
    expect(g.energy).toBe(ENERGY_MAX);
    // An ad gives 5 more, overcharging past the max: 2 energy and an ad make 7. It never refills past the max,
    // and an overcharged bar doesn't drain on its own.
    g.state.energy = 2;
    g.adEnergy();
    expect(g.energy).toBe(2 + ENERGY_AD);
    g.tick(ENERGY_REGEN * 3);
    expect(g.energy).toBe(2 + ENERGY_AD);
    expect(deserialize(serialize(g.state))!.energy).toBe(2 + ENERGY_AD);
    // Repeat wins pay the bounty again.
    const gold = g.state.gold;
    g.startEvent('guardian-forest');
    g.bossSpawned();
    g.registerKill(g.guardianType, true);
    expect(g.state.gold).toBeGreaterThan(gold);
    expect(g.state.events['guardian-forest'].runs).toBe(2);
  });

  it('Slime Swarm unlocks later in the forest: only slimes, twice as many and twice as fast, for 60s', () => {
    const s = newGame(0);
    s.bestiary.wolf.unlocked = true;
    s.bestiary.twiggling.unlocked = true;
    const g = new Game(s, noCrit);
    const def = eventDef('slimeSwarm');
    expect(def.area).toBe('forest');
    // It unlocks at 1,000 slimes slain in the Forest (other monsters don't count), before the Guardian.
    expect(EVENTS.filter((e) => e.area === 'forest').map((e) => e.id)).toEqual(['slimeSwarm', 'guardian-forest', 'huntingPractice']);
    expect(def.unlockKills).toBe(1000);
    g.state.areas.forest.kills = 1e6;
    g.state.bestiary.greenSlime.kills = def.unlockKills - 1;
    expect(g.eventUnlocked('slimeSwarm')).toBe(false);
    g.state.bestiary.greenSlime.kills = def.unlockKills;
    const slime = g.enemyStats('greenSlime');
    expect(g.startEvent('slimeSwarm')).toBe(true);
    // Green Slimes: twice as many, but at least 10 a second.
    expect(g.enemyStats('greenSlime').spawnRate).toBeCloseTo(Math.max(10, slime.spawnRate * 2));
    expect(g.enemyStats('greenSlime').speed).toBeCloseTo(slime.speed * 2);
    expect(g.enemyStats('twiggling').spawnRate).toBe(0);
    expect(g.enemyStats('wolf').spawnRate).toBe(0); // only slimes
    expect(g.startEvent('guardian-forest')).toBe(false); // one event at a time
    g.tick(def.duration + 0.1);
    expect(g.activeEvent).toBeNull();
    expect(g.enemyStats('greenSlime').spawnRate).toBeCloseTo(slime.spawnRate);
    expect(g.eventReady('slimeSwarm')).toBe(true); // energy left for another
  });

  it('starting an event elsewhere travels there; leaving ends a swarm early', () => {
    const s = newGame(0);
    s.areas.graveyard.unlocked = true;
    s.area = 'graveyard';
    s.areas.forest.kills = 1e6;
    s.bestiary.greenSlime.kills = 1e6;
    const g = new Game(s, noCrit);
    expect(g.startEvent('slimeSwarm')).toBe(true);
    expect(g.area).toBe('forest');
    expect(g.activeEvent?.id).toBe('slimeSwarm');
    g.travel('graveyard');
    expect(g.activeEvent).toBeNull();
  });
});

describe('Field', () => {
  const run = (g: Game, f: Field, seconds: number) => {
    for (let i = 0; i < seconds * 30; i++) {
      g.tick(1 / 30);
      f.update(1 / 30);
    }
  };

  it('spawns a horde, shoots it down and reports kills', () => {
    const g = new Game(newGame(0), noCrit);
    g.state.main.trains = 30;
    const f = new Field(g);
    f.setView(390, 420);
    run(g, f, 20);
    const kills = f.drainEvents().filter((e) => e.type === 'kill').length;
    expect(kills).toBeGreaterThan(5);
    expect(g.state.stats.totalKills).toBe(kills);
  });

  it('an enemy reaching the Hunter stuns them and flees; unkilled runners escape', () => {
    const g = new Game(newGame(0), noCrit);
    g.state.areas.graveyard.unlocked = true;
    g.travel('graveyard'); // far too tough for a fresh Hunter
    const f = new Field(g);
    f.setView(390, 420);
    let stunned = false;
    for (let i = 0; i < 40 * 30; i++) {
      g.tick(1 / 30);
      f.update(1 / 30);
      stunned ||= f.stunned;
    }
    expect(stunned).toBe(true);
    expect(g.state.stats.escaped).toBeGreaterThan(0);
    expect(g.area).toBe('graveyard'); // no retreat, ever
  });

  it('the Hunter cannot shoot while stunned and is briefly immune afterwards', () => {
    const g = new Game(newGame(0), noCrit);
    const f = new Field(g);
    f.setView(390, 420);
    f.enemies.push(enemy({ id: 1, x: 20, hp: 1e9, maxHp: 1e9, speed: 40 }));
    f.update(1 / 30);
    expect(f.stunned).toBe(true);
    expect(f.enemies[0].fleeing).toBe(true);
    const bullets = f.bullets.length;
    f.update(0.3);
    expect(f.bullets.length).toBe(bullets);
    f.update(g.stunTime());
    expect(f.stunned).toBe(false);
    expect(f.immune).toBeCloseTo(STUN_IMMUNITY, 5);
    f.enemies.push(enemy({ id: 2, x: -20, hp: 1e9, maxHp: 1e9, speed: 40 }));
    f.update(1 / 30);
    expect(f.stunned).toBe(false);
    expect(f.enemies.find((e) => e.id === 2)?.fleeing).toBe(true);
  });

  it('challenging the Guardian spawns it; it stuns longer and bounces off instead of fleeing', () => {
    const s = newGame(0);
    s.areas.forest.kills = areaDef('forest').mastery;
    const g = new Game(veteran(s), noCrit);
    const f = new Field(g);
    f.setView(390, 420);
    g.challengeGuardian();
    f.update(1 / 30);
    const boss = f.enemies.find((e) => e.boss)!;
    expect(boss.maxHp).toBe(g.guardianHp);
    expect(g.bossAlive).toBe(true);
    boss.x = 30;
    boss.y = 0;
    f.update(1 / 30);
    expect(f.stun).toBeCloseTo(g.stunTime(true), 1);
    expect(boss.fleeing).toBe(false);
    expect(boss.kx).toBeGreaterThan(0);
  });

  /** A field with one Hunter stationed in the forest (you're there too). */
  const withHelper = (id: Parameters<Game['recruit']>[0]) => {
    const g = rich();
    g.state.areas.graveyard.unlocked = true;
    g.state.areas.caves.unlocked = true;
    g.state.areas[hunterDef(id).area].unlocked = true;
    g.state.gold = Math.max(g.state.gold, hunterDef(id).recruitCost);
    g.recruit(id);
    unkit(g, id);
    g.state.hunters[id].trains = 10;
    g.state.hunters[id].skills = { root: 1 }; // e.g. Lance's Zone of Protection
    g.station(id, 'forest');
    const f = new Field(g);
    f.setView(390, 420);
    g.state.bestiary.greenSlime.unlocked = false; // no random spawns: tests place enemies by hand
    return { g, f };
  };
  const tough = (over: Partial<Enemy>) => enemy({ hp: 1e12, maxHp: 1e12, ...over });

  /** A field in the Woods with Guild Hunters stationed there, recruited by hand, and tough monsters scattered about. */
  const thomasField = (here: Array<Parameters<Game['recruit']>[0]>, elsewhere: Array<Parameters<Game['recruit']>[0]> = []) => {
    const g = rich();
    // A seeded generator (the default never-crit one is constant, so every roll would come out the same).
    let seed = 12345;
    g.rng = () => ((seed = (seed * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
    for (const id of [...here, ...elsewhere]) {
      g.state.hunters[id].recruited = true;
      g.state.hunters[id].trains = 10;
    }
    for (const id of here) g.state.hunters[id].station = 'forest';
    g.state.bestiary.greenSlime.unlocked = false;
    const f = new Field(g);
    f.setView(390, 420);
    for (let i = 0; i < 40; i++) f.enemies.push(tough({ id: i + 1, x: ((i % 8) - 3.5) * 60, y: (Math.floor(i / 8) - 2) * 60, speed: 0 }));
    return { g, f };
  };

  it("Thomas's Recall: a tome opens on the field and casts a copy of another Hunter's special, mostly one fighting beside him", () => {
    expect(hunterDef('archivist')).toMatchObject({ name: 'Thomas', title: 'Archivist', area: 'cliffs' });
    expect(hunterDef('archivist').special?.kind).toBe('recall');
    const { g, f } = thomasField(['archivist', 'glimmer'], ['alchemist', 'thief']);
    expect(g.slotsOf('archivist')[0].kind).toBe('magic');
    const sources: string[] = [];
    let copiedFire = false;
    for (let t = 0; t < 600; t += 1 / 30) {
      const before = f.tomes.length;
      f.update(1 / 30);
      for (const tome of f.tomes.slice(before)) sources.push(tome.source);
      // A copied fireball flies as Thomas's, but keeps Glimmer's Fire.
      if (f.bullets.some((b) => b.shooter === 'archivist' && b.kind === 'fireball' && b.dtype === 'fire')) copiedFire = true;
      for (const e of f.enemies) e.hp = e.maxHp; // keep them all standing
    }
    expect(sources.length).toBeGreaterThan(50);
    // Glimmer is here; Andrejz is recruited elsewhere; Alias has no active special; Thomas never copies himself.
    expect(new Set(sources)).toEqual(new Set(['glimmer', 'alchemist']));
    const nearby = sources.filter((x) => x === 'glimmer').length / sources.length;
    expect(nearby).toBeGreaterThan(0.7);
    expect(nearby).toBeLessThan(0.97);
    expect(copiedFire).toBe(true);
    // Tomes open somewhere on the field, not at Thomas.
    expect(f.tomes.every((t) => Math.abs(t.x) <= 390 && Math.abs(t.y) <= 420)).toBe(true);
  });

  it("Thomas's tome copies any recruited Hunter's special when nobody beside him has one", () => {
    const { f } = thomasField(['archivist'], ['druid']);
    let wolves = 0;
    for (let t = 0; t < 30; t += 1 / 30) {
      f.update(1 / 30);
      wolves = Math.max(wolves, f.summons.filter((s) => s.who === 'archivist' && s.look === 'wolf').length);
    }
    expect(wolves).toBeGreaterThanOrEqual(2); // Deku's wolves, called from the tome
  });

  it('area effects grow with a Hunter level, wherever they fight, and with Expanse and Amplify', () => {
    const g = rich();
    g.state.hunters.glimmer.recruited = true;
    g.state.hunters.glimmer.station = 'forest';
    g.state.hunters.glimmer.trains = 0;
    expect(g.aoeScale('glimmer')).toBe(1);
    const lv1 = g.specialRadius('glimmer');
    // Levelled up: bigger, by AOE_PER_LEVEL a level, whichever area they're in.
    g.state.hunters.glimmer.trains = 400;
    const lv = g.levelOf('glimmer');
    expect(lv).toBeGreaterThan(20);
    expect(g.aoeScale('glimmer')).toBeCloseTo(1 + AOE_PER_LEVEL * (lv - 1));
    expect(g.specialRadius('glimmer')).toBeCloseTo(lv1 * (1 + AOE_PER_LEVEL * (lv - 1)));
    g.state.hunters.glimmer.station = 'rift';
    expect(g.aoeScale('glimmer')).toBeCloseTo(1 + AOE_PER_LEVEL * (lv - 1));
    // The size modifiers are worth chasing: Expanse rolls +15-30%, the Amplify enchantment +20-40%.
    expect(REFINES.radius.range).toEqual([0.15, 0.3]);
    expect(ENCHANTS.amplify).toMatchObject({ boost: 'radius', range: [0.2, 0.4] });
  });

  it("Norm's Smooth Talk: monsters near him turn on each other for a while (never the Guardian)", () => {
    expect(hunterDef('spaceslime')).toMatchObject({ name: 'Norm', title: 'Space Slime', area: 'meteors', unlock: { event: 'meteorShower', times: 1 } });
    const { g, f } = thomasField(['spaceslime']);
    g.rng = () => 0.99;
    // A pack right around Norm (the first stationed Hunter stands at -72, 42), a Guardian among them, and a
    // monster far off for the charmed ones to go after.
    f.enemies = [
      ...Array.from({ length: 7 }, (_, i) => tough({ id: i + 1, x: -72 + (i - 3) * 14, y: 42 + 55, speed: 0 })),
      tough({ id: 20, x: -72, y: 135, boss: true, speed: 0 }),
      tough({ id: 30, x: 200, y: 150, speed: 0, hp: 1e15, maxHp: 1e15 }),
    ];
    for (let t = 0; t < 1.5; t += 1 / 30) f.update(1 / 30);
    const charmed = f.enemies.filter((e) => e.charm);
    expect(CHARM_MAX).toBe(1); // one monster a cast (a skill node will raise it)
    expect(charmed.length).toBe(1);
    expect(f.enemies.find((e) => e.id === 20)!.charm).toBeUndefined();
    expect(charmed.every((e) => e.charm!.by === 'spaceslime')).toBe(true);
    // The charm wears off.
    for (let t = 0; t < CHARM_TIME + 0.5; t += 1 / 30) {
      f.update(1 / 30);
      if (t > CHARM_TIME - 1.4) for (const e of f.enemies) if (e.charm) e.charm.left = Math.min(e.charm.left, 0.05);
    }
    expect(charmed.every((e) => !e.charm || e.charm.left > CHARM_TIME - 1)).toBe(true);
  });

  it('a charmed monster bites the nearest other monster for a quarter of its own health, credited to Norm', () => {
    const { g, f } = thomasField(['spaceslime']);
    g.rng = () => 0.99;
    const ally = tough({ id: 1, x: -150, y: 150, speed: 40, hp: 1000, maxHp: 1000 });
    ally.charm = { left: 5, by: 'spaceslime', frac: 0.25, bite: 0 };
    const victim = tough({ id: 2, x: -150, y: 170, speed: 0, hp: 600, maxHp: 600 });
    f.enemies = [ally, victim];
    const kills = g.state.stats.hunterKills.spaceslime ?? 0;
    for (let t = 0; t < 1.2; t += 1 / 30) f.update(1 / 30);
    expect(victim.hp).toBeLessThanOrEqual(600 - 250 + 1e-6); // at least one bite of 250 (a quarter of 1,000)
    for (let t = 0; t < 3; t += 1 / 30) f.update(1 / 30);
    expect(victim.hp).toBeLessThanOrEqual(0);
    expect(g.state.stats.hunterKills.spaceslime ?? 0).toBeGreaterThan(kills);
  });

  it('Azir the Lich raises nine skeletal soldiers (Legion) that fight for 10s', () => {
    expect(hunterDef('lichlord')).toMatchObject({ name: 'Azir', title: 'Lich', area: 'fortress', unlock: { event: 'cloudburst', times: 2 } });
    const { g, f } = thomasField(['lichlord']);
    for (let t = 0; t < 1.5; t += 1 / 30) f.update(1 / 30);
    const legion = f.summons.filter((s) => s.who === 'lichlord' && s.own);
    expect(legion).toHaveLength(9);
    expect(legion.every((s) => s.look === 'skeleton' && s.type === 'undead')).toBe(true);
    expect(legion[0].maxLife).toBeCloseTo(10 * g.summonDurationMult('lichlord'));
  });

  it("Tonk the Alien's Eye Lasers pierce the whole field along their line, and nothing off it", () => {
    expect(hunterDef('alien')).toMatchObject({ name: 'Tonk', title: 'Alien', area: 'meteors', unlock: { kills: 1_500_000, enemy: 'meteorite' } });
    const { f } = thomasField(['alien']);
    // The first stationed Hunter stands at -72, 42: once the lasers are ready, one monster close by, one far down
    // the same line, one well off it.
    f.enemies = [];
    for (let t = 0; t < 1.5; t += 1 / 30) f.update(1 / 30);
    f.enemies = [tough({ id: 1, x: 28, y: 42, speed: 0 }), tough({ id: 2, x: 1500, y: 42, speed: 0 }), tough({ id: 3, x: 300, y: 260, speed: 0 })];
    f.update(1 / 30);
    expect(f.enemies.find((e) => e.id === 2)!.hp).toBeLessThan(1e12);
    expect(f.enemies.find((e) => e.id === 3)!.hp).toBe(1e12);
  });

  it("Id the Rift Walker's rifts loose homing void bolts that explode where they strike", () => {
    expect(hunterDef('riftwalker')).toMatchObject({ name: 'Id', title: 'Rift Walker', area: 'rift', unlock: { event: 'shadowTide', times: 1 } });
    const { f } = thomasField(['riftwalker']);
    f.enemies = [];
    for (let t = 0; t < 1.5; t += 1 / 30) f.update(1 / 30);
    // One monster off to the side: the rifts open around it and every bolt curves onto it.
    f.enemies = [tough({ id: 1, x: 80, y: -40, speed: 0 }), tough({ id: 2, x: 90, y: -30, speed: 0 })];
    f.update(1 / 30);
    const sp = hunterDef('riftwalker').special!;
    expect(f.rifts).toHaveLength(sp.rift!.count);
    let bolts = 0;
    let blasts = 0;
    for (let t = 0; t < 4; t += 1 / 30) {
      f.update(1 / 30);
      bolts = Math.max(bolts, f.bullets.filter((b) => b.kind === 'riftbolt').length);
      blasts += f.drainEvents().filter((e) => e.type === 'explode' && e.magic === 'void').length;
    }
    expect(bolts).toBeGreaterThan(0);
    expect(blasts).toBe(sp.rift!.count * sp.rift!.bolts);
    // Each blast catches the monster beside the one it struck too.
    expect(f.enemies.find((e) => e.id === 2)!.hp).toBeLessThan(1e12);
    expect(f.rifts).toHaveLength(0);
  });

  it('Ability power makes abilities hit harder and last longer; Status power makes statuses stronger; Lingering is never built in', () => {
    const g = rich();
    const base = { mult: g.abilityMult('main'), last: g.lastingMult('main'), status: g.statusStrength('main'), ext: g.effectDurationMult('main') };
    const realGear = g.gear.bind(g);
    g.gear = ((who: Parameters<Game['gear']>[0], mode?: Parameters<Game['gear']>[1]) => ({ ...realGear(who, mode), abilityPower: 0.5, duration: 0.4 })) as Game['gear'];
    expect(g.abilityMult('main')).toBeCloseTo(base.mult * 1.5);
    expect(g.lastingMult('main')).toBeCloseTo(base.last + 0.5);
    expect(g.statusStrength('main')).toBeCloseTo(base.status + 0.4);
    expect(g.effectDurationMult('main')).toBeCloseTo(base.ext + 0.4);
    expect(GEAR.some((d) => d.builtIn?.some((b) => b.id === 'lingering'))).toBe(false);
    expect(GEAR.filter((d) => d.stats.abilityPower).length).toBeGreaterThanOrEqual(5);
    // Accessories draw spells and Fireburst too, and a spell built into one is cast on attack like a weapon's.
    const acc = GEAR.filter((d) => d.kind === 'accessory' && d.builtIn?.some((b) => ENCHANTS[b.id].onAttack?.kind === 'spell'));
    expect(acc.length).toBeGreaterThan(10);
    const g2 = rich();
    const item = { uid: g2.state.nextGearUid++, base: acc[0].id, stars: 1, invested: { gold: 0, mats: {} } };
    g2.state.inventory.push(item);
    g2.equip('main', 2, item.uid);
    expect(g2.attackEnchants('main').some((a) => a.effect.kind === 'spell')).toBe(true);
    // ...and the phantom arts, struck as their own weapon on the wearer's attacks.
    const phantom = GEAR.find((d) => d.kind === 'accessory' && d.builtIn?.some((b) => ENCHANTS[b.id].melee && ENCHANTS[b.id].melee! in PHANTOM_ARTS))!;
    expect(phantom).toBeTruthy();
    const g3 = rich();
    const it3 = { uid: g3.state.nextGearUid++, base: phantom.id, stars: 1, invested: { gold: 0, mats: {} } };
    g3.state.inventory.push(it3);
    g3.equip('main', 2, it3.uid);
    expect(g3.accessoryArts('main').length).toBeGreaterThan(0);
    // Phantom Sword and Phantom Hammer roll on their own weapons, and every phantom art can be built into accessories.
    expect(ENCHANTS.artPhantomSword.fits(GEAR.find((d) => d.weaponClass === 'sword')!)).toBe(true);
    expect(ENCHANTS.artPhantomHammer.fits(GEAR.find((d) => d.weaponClass === 'hammer')!)).toBe(true);
    expect(Object.values(PHANTOM_ARTS).sort()).toEqual(['dagger', 'glaive', 'hammer', 'spear', 'sword']);
  });

  it('an accessory phantom art goes off by chance on the wearer\'s attacks, whatever the Hunter holds', () => {
    const g = rich();
    let seed = 7;
    g.rng = () => ((seed = (seed * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
    const phantom = GEAR.find((d) => d.kind === 'accessory' && d.builtIn?.some((b) => ENCHANTS[b.id].melee === 'spear'))!;
    const item = { uid: g.state.nextGearUid++, base: phantom.id, stars: 1, invested: { gold: 0, mats: {} } };
    g.state.inventory.push(item);
    g.equip('main', 2, item.uid);
    const chance = g.accessoryArts('main').find((a) => a.art === 'spear')!.chance;
    const f = new Field(g);
    f.setView(390, 420);
    f.enemies = [tough({ id: 1, x: 60, y: 0, speed: 0 })];
    let phantoms = 0;
    let attacks = 0;
    for (let t = 0; t < 300 && attacks < 200; t += 1 / 30) {
      f.update(1 / 30);
      for (const e of f.drainEvents()) {
        if (e.type === 'attack' && e.who === 'main') attacks++;
        if (e.type === 'phantom' && e.weapon === 'spear') phantoms++;
      }
    }
    // Roughly its chance of the attacks: not none, not all.
    expect(phantoms).toBeGreaterThan(attacks * chance * 0.4);
    expect(phantoms).toBeLessThan(attacks * chance * 2);
  });

  it('Wild Awakening, the Unbound Grove cluster\'s own node, unlocks monsters costing at most 20% of your gold', () => {
    const node = REGRESSION_TREE.find((n) => n.flag === 'autoUnlock')!;
    expect(node).toMatchObject({ id: 'ring-1-1', name: 'Wild Awakening' });
    expect(REGRESSION_TREE.find((n) => n.flag === 'keepHunters')!.id).toBe('ring-0-1');
    const g = new Game(newGame(0), noCrit);
    const woods = ENEMIES.filter((e) => e.area === 'forest' && !g.state.bestiary[e.id].unlocked && !e.guardianOnly).sort((a, b) => enemyUnlockCost(a) - enemyUnlockCost(b));
    const cheap = woods[0];
    g.state.gold = enemyUnlockCost(cheap) * 5; // exactly 20%
    g.tick(2.1);
    expect(g.state.bestiary[cheap.id].unlocked).toBe(false); // not without the node
    g.state.regression.tree[node.id] = 1;
    g.tick(2.1);
    expect(g.state.bestiary[cheap.id].unlocked).toBe(true);
    // One that costs more than 20% of what's left waits.
    const dear = woods[woods.length - 1];
    if (dear !== cheap) {
      g.state.gold = enemyUnlockCost(dear) * 4;
      g.tick(2.1);
      expect(g.state.bestiary[dear.id].unlocked).toBe(false);
    }
  });

  it('every Unbound cluster opens with its own node, in order round the ring', () => {
    const flags = ['keepHunters', 'autoUnlock', 'autoTrain', 'keepEmpower', 'callToArms', 'freeReroll', 'oldHaunts', 'impendingDoom', 'daydreams', 'fullStation', 'autoForge', 'betterRolls'];
    flags.forEach((f, i) => expect(REGRESSION_TREE.find((n) => n.flag === f)?.id, f).toBe(`ring-${i}-1`));
  });

  it('the Unbound cluster nodes: Eager Trainer, Impending Doom, Second Station, Call to Arms, Daydreams', () => {
    const own = (g: Game, flag: string) => (g.state.regression.tree[REGRESSION_TREE.find((n) => n.flag === flag)!.id] = 1);
    // Eager Trainer: a session costing at most 5% of your gold is bought by itself.
    const g = rich();
    const before = g.training('main').trains;
    g.tick(2.1);
    expect(g.training('main').trains).toBe(before);
    own(g, 'autoTrain');
    g.tick(2.1);
    expect(g.training('main').trains).toBeGreaterThan(before);
    // Impending Doom: Guardians (not the Time Eater) have ×3 health.
    const hp = g.guardianHpIn('forest');
    const te = g.guardianHpIn('rift');
    own(g, 'impendingDoom');
    expect(g.guardianHpIn('forest')).toBeCloseTo(hp * DOOM_MULT);
    expect(g.guardianHpIn('rift')).toBeCloseTo(te);
    // Stations farm at full strength; Second Station: +50% damage for Hunters stationed away, and 12 more offline hours.
    expect(g.stationEfficiency).toBe(1);
    g.state.hunters.ranger.recruited = true;
    g.state.hunters.ranger.station = 'glade';
    const dmg = g.shotDamage('ranger');
    const cap = g.offlineCapSec();
    own(g, 'fullStation');
    expect(g.shotDamage('ranger')).toBeCloseTo(dmg * 1.5);
    expect(g.offlineCapSec()).toBe(cap); // its offline hours went to Potion Potion's Elixirs
    g.state.hunters.ranger.station = g.state.area; // fighting beside you: no bonus
    expect(g.shotDamage('ranger')).toBeCloseTo(dmg);
    // Call to Arms: with energy full, the area's ready swarm starts by itself.
    const c = rich();
    c.state.energy = c.energyMax;
    c.state.areas.forest.kills = 1e9;
    for (const e of ENEMIES) c.state.bestiary[e.id].kills = 1e9;
    own(c, 'callToArms');
    const swarm = EVENTS.find((e) => e.area === c.state.area && e.kind === 'swarm')!;
    expect(c.eventReady(swarm.id)).toBe(true);
    c.tick(2.1);
    expect(c.eventRunning).toBe(true);
    // Daydreams: with energy full and no swarm to call, it fills a minigame's buff.
    const d = rich();
    for (const h of HUNTERS) d.state.hunters[h.id].recruited = true;
    d.state.energy = d.energyMax;
    own(d, 'daydreams');
    const buffsBefore = Object.keys(d.state.buffs).length;
    d.tick(2.1);
    expect(Object.keys(d.state.buffs).length).toBeGreaterThan(buffsBefore);
    expect(d.state.energy).toBeLessThan(d.energyMax);
  });

  it('Daydreams and Call to Arms leave the energy you come back to alone for a while; away, each saves up a free play', () => {
    const own = (g: Game, flag: string) => (g.state.regression.tree[REGRESSION_TREE.find((n) => n.flag === flag)!.id] = 1);
    const back = (hours: number, energy: number, flags = ['daydreams', 'callToArms']) => {
      const g = rich();
      for (const h of HUNTERS) g.state.hunters[h.id].recruited = true;
      g.state.areas.forest.kills = 1e9;
      for (const e of ENEMIES) g.state.bestiary[e.id].kills = 1e9;
      for (const f of flags) own(g, f);
      g.state.energy = energy;
      const now = Date.now();
      g.state.lastSeen = now - hours * 3600e3;
      let dreams = 0;
      g.on((e) => void (dreams += Number(e.type === 'daydream')));
      const r = g.applyOffline(now);
      expect(dreams, 'nothing plays itself while away').toBe(0);
      return { g, r };
    };
    // Half an hour a point: an empty bar (5) is full after 2.5 hours, the free swarm's 1 more has spilled at 3 (see
    // below), and a minigame's 3 more at 4.5.
    for (const hours of [0.01, 1, 2.6, 4.4]) expect(back(hours, 0).r.freeMinigame, `${hours} hours`).toBeUndefined();
    for (const hours of [4.6, 12, 72]) {
      const { g, r } = back(hours, 0);
      expect(r.freeMinigame, `${hours} hours`).toBe(true);
      expect(g.energy).toBe(g.energyMax);
      expect(Object.values(g.state.buffs).filter((n) => n! > 0)).toHaveLength(0);
    }
    // Without the node there's none, and with it alone the swarm's share isn't kept back.
    expect(back(72, 0, ['callToArms']).g.state.freeMinigame).toBe(false);
    const { g: m } = back(4.1, 0, ['daydreams']);
    expect(m.state.freeMinigame).toBe(true);
    m.state.lastSeen = Date.now() - 72 * 3600e3;
    expect(m.applyOffline().freeMinigame).toBeUndefined(); // still holding the one
    expect(deserialize(serialize(m.state))!.freeMinigame).toBe(true);
    expect(regress(m.state, 1).state.freeMinigame).toBe(true);
    // It's a play on top of the day's Well Rested one (which goes first) and of your energy.
    m.state.energy = 0;
    expect(m.wellRested).toBe(true);
    expect(m.startEvent('huntingPractice')).toBe(true);
    m.finishMinigame('huntingPractice', 30);
    expect([m.wellRested, m.state.freeMinigame, m.energyCost('huntingPractice')]).toEqual([false, true, 0]);
    expect(m.startEvent('huntingPractice')).toBe(true);
    expect(m.state.freeMinigame).toBe(false);
    m.cancelMinigame('huntingPractice'); // backed out of: it's still there
    expect(m.state.freeMinigame).toBe(true);
    expect(m.startEvent('huntingPractice')).toBe(true);
    m.finishMinigame('huntingPractice', 30);
    expect([m.energy, m.state.freeMinigame, m.energyCost('huntingPractice')]).toEqual([0, false, 3]);
    // Call to Arms saves up a free swarm: one, once its energy has spilled over a full bar.
    expect(back(2.9, 0).r.freeSwarm).toBeUndefined();
    expect(back(72, 0, ['daydreams']).g.state.freeSwarm).toBe(false);
    const { g: c, r } = back(3.1, 0, ['callToArms']);
    expect(r.freeSwarm).toBe(true);
    expect(c.energy).toBe(c.energyMax);
    c.state.lastSeen = Date.now() - 72 * 3600e3;
    expect(c.applyOffline().freeSwarm).toBeUndefined(); // still holding the one
    // It lasts through a save and a Regression, pays for a swarm even with no energy at all, and is then gone.
    expect(deserialize(serialize(c.state))!.freeSwarm).toBe(true);
    expect(regress(c.state, 1).state.freeSwarm).toBe(true);
    c.state.energy = 0;
    expect(c.energyCost('guardian-forest')).toBeGreaterThan(0);
    expect(c.energyCost('slimeSwarm')).toBe(0);
    expect(c.startEvent('slimeSwarm')).toBe(true);
    expect(c.energy).toBe(0);
    expect(c.state.freeSwarm).toBe(false);
    expect(c.energyCost('slimeSwarm')).toBe(1);
    // A swarm Call to Arms starts by itself pays its energy, and leaves you the free one.
    const { g: d } = back(3.1, 0, ['callToArms']);
    for (let i = 0; i < 610; i += 10) d.catchUp(10);
    expect(d.eventRunning).toBe(true);
    expect(d.energy).toBeLessThan(d.energyMax);
    expect(d.state.freeSwarm).toBe(true);
    // Back in the game: the full bar isn't touched for ten minutes, then the perks carry on.
    for (const flag of ['daydreams', 'callToArms']) {
      const { g } = back(3, 0, [flag]);
      for (let i = 0; i < 590; i += 10) g.catchUp(10);
      expect(g.energy, flag).toBe(g.energyMax);
      for (let i = 0; i < 20; i += 5) g.catchUp(5);
      expect(g.energy, flag).toBeLessThan(g.energyMax);
    }
  });

  it('Enhanced Forging makes every other roll free; Timeless Arsenal rolls twice and keeps the better', () => {
    const g = rich();
    g.state.regression.tree[REGRESSION_TREE.find((n) => n.flag === 'freeReroll')!.id] = 1;
    for (const h of HUNTERS) g.state.hunters[h.id].recruited = true;
    for (const m of Object.keys(g.state.materials)) g.state.materials[m as keyof typeof g.state.materials] = 1e9;
    const d = GEAR.find((x) => modSlotCount(x) > 0 && x.kind === 'accessory')!;
    const item = { uid: g.state.nextGearUid++, base: d.id, stars: 1, invested: { gold: 0, mats: {} } };
    g.state.inventory.push(item);
    g.state.gold = 1e40;
    expect(g.canEnchant(item.uid, 0)).toBe(true);
    const gold0 = g.state.gold;
    g.rollMod(item.uid, 0, 'enchant');
    const paid = gold0 - g.state.gold;
    expect(paid).toBeGreaterThan(0);
    expect(g.freeRollFor(item.uid)).toBe(true);
    g.chooseMod(item.uid, 0);
    const gold1 = g.state.gold;
    g.rollMod(item.uid, 0, 'enchant');
    expect(g.state.gold).toBe(gold1); // free
    expect(g.freeRollFor(item.uid)).toBe(false);
    // Timeless Arsenal: a low first try and a perfect second come out perfect.
    const t = rich();
    t.state.regression.tree[REGRESSION_TREE.find((n) => n.flag === 'betterRolls')!.id] = 1;
    const seq = [0, 0.999];
    t.rng = () => seq.shift() ?? 0;
    expect((t as unknown as { rollQuality: () => number }).rollQuality()).toBe(MOD_QUALITY_STEPS);
  });

  it('Ancestral Memory keeps a quarter of Empower, and Old Haunts opens the first three areas, through a Regression', () => {
    const g = rich();
    g.state.regression.unlocked = true;
    g.state.bestiary.greenSlime.empower = 40;
    g.state.regression.tree[REGRESSION_TREE.find((n) => n.flag === 'keepEmpower')!.id] = 1;
    g.state.regression.tree[REGRESSION_TREE.find((n) => n.flag === 'oldHaunts')!.id] = 1;
    const next = regress(g.state, 1000).state;
    expect(next.bestiary.greenSlime.empower).toBe(10);
    for (const a of ['forest', 'glade', 'graveyard'] as const) expect(next.areas[a].unlocked).toBe(true);
    expect(next.areas.crypt.unlocked).toBe(false);
  });

  it('the farm model counts each worn potion at its average over its cooldown', () => {
    const g = rich();
    const tonic = GEAR.find((d) => d.effect?.kind === 'potion' && d.effect.stat === 'damage')!;
    const ef = tonic.effect as Extract<GearEffect, { kind: 'potion' }>;
    const item = { uid: g.state.nextGearUid++, base: tonic.id, stars: 3, invested: { gold: 0, mats: {} } };
    g.state.inventory.push(item);
    g.equip('main', 2, item.uid);
    const live = g.gear('main').damage;
    const priv = g as unknown as { farmAverages: boolean };
    priv.farmAverages = true;
    expect(g.gear('main').damage).toBeCloseTo(live + potionValue(ef, 3, tonic) * (ef.duration / ef.cooldown));
    priv.farmAverages = false;
    // And farming with it pays at least as well as without it.
    const withIt = g.farmRates('forest', ['main']).gold;
    g.equip('main', 2, null);
    expect(withIt).toBeGreaterThanOrEqual(g.farmRates('forest', ['main']).gold);
  });

  it('a stronger chill slows a monster further', () => {
    const g = rich();
    const f = new Field(g);
    f.setView(390, 420);
    const e = tough({ id: 1, x: 200, y: 0, speed: 50 });
    f.enemies = [e];
    e.slow = 5;
    e.chill = 2;
    const x0 = e.x;
    f.update(0.1);
    // Half speed, halved again: an eighth of a full-speed step's distance or so (it walks toward the Hunter).
    expect(Math.abs(x0 - e.x)).toBeLessThan(50 * 0.1 * 0.3);
  });

  it('Wilhelm has four slots, and his two weapon slots group together in the picker', () => {
    const g = rich();
    expect(g.slotsOf('wilhelm').map((s) => s.label)).toEqual(['Primary', 'Secondary', 'Armor', 'Accessory']);
    expect(g.slotGroup('wilhelm', 0)).toEqual([0, 1]);
    expect(g.slotGroup('wilhelm', 1)).toEqual([0, 1]);
    expect(g.slotGroup('wilhelm', 3)).toEqual([3]);
    expect(g.slotGroup('main', 0)).toEqual([0]);
    // An older save's three-slot list grows to take the accessory.
    g.state.hunters.wilhelm.recruited = true;
    g.state.equipment.wilhelm = [null, null, null];
    const acc = { uid: g.state.nextGearUid++, base: GEAR.find((d) => d.kind === 'accessory')!.id, stars: 1, invested: { gold: 0, mats: {} } };
    g.state.inventory.push(acc);
    expect(g.equipped('wilhelm')).toHaveLength(4);
    expect(g.equip('wilhelm', 3, acc.uid)).toBe(true);
    expect(g.equipped('wilhelm')[3]?.uid).toBe(acc.uid);
  });

  it("Celeste's Astral Projection: a copy appears on the field, attacks as she does, then explodes", () => {
    const sp = hunterDef('celeste').special!;
    expect(sp).toMatchObject({ kind: 'projection', name: 'Astral Projection' });
    const { f, g } = thomasField(['celeste']);
    f.enemies = [];
    for (let t = 0; t < 1.5; t += 1 / 30) f.update(1 / 30);
    f.enemies = [tough({ id: 1, x: 120, y: -60, speed: 0 }), tough({ id: 2, x: -150, y: -90, speed: 0 })];
    f.update(1 / 30);
    expect(f.projections).toHaveLength(1);
    const p = f.projections[0];
    expect(p.by).toBe('celeste');
    const life = sp.projection!.life * g.lastingMult('celeste');
    expect(p.max).toBeCloseTo(life);
    // Count bolts fired from the copy's spot (not from Celeste's own).
    let fromCopy = 0;
    let blast = false;
    for (let t = 0; t < life + 0.5; t += 1 / 30) {
      const before = new Set(f.bullets);
      f.update(1 / 30);
      for (const b of f.bullets) if (!before.has(b) && b.shooter === 'celeste' && Math.hypot(b.x - p.x, b.y - p.y) < 60) fromCopy++;
      if (f.drainEvents().some((e) => e.type === 'nova' && 'burst' in e && e.burst && Math.hypot(e.x - p.x, e.y - p.y) < 1)) blast = true;
    }
    expect(fromCopy).toBeGreaterThan(0);
    expect(blast).toBe(true);
    expect(f.projections).toHaveLength(0);
  });

  it("Void's gravity well holds its monster in place; wells don't merge or drag each other", () => {
    const { f } = thomasField([]);
    const a = tough({ id: 1, x: 200, y: 0, speed: 60 });
    const b = tough({ id: 2, x: 260, y: 0, speed: 0 });
    const c = tough({ id: 3, x: 140, y: 40, speed: 0 });
    f.enemies = [a, b, c];
    // A Void hit opens a well on it and holds it where it stands (a Guardian a quarter as long).
    (f as unknown as { applyStatus: (e: typeof a, t: 'void', d: number, by: 'main') => void }).applyStatus(a, 'void', 1, 'main');
    expect(a.well).toBeGreaterThan(0);
    expect(a.held).toBeCloseTo(a.well!);
    c.well = 1.5; // a monster with a well of its own isn't pulled
    const gapC = Math.hypot(c.x - a.x, c.y - a.y);
    for (let t = 0; t < 1; t += 1 / 30) f.update(1 / 30);
    expect(Math.hypot(a.x - 200, a.y)).toBeLessThan(10); // it stays put (bar a nudge from the crowd) instead of walking its catch to the Hunter
    expect(Math.hypot(b.x - a.x, b.y - a.y)).toBeLessThan(60); // the free one is pulled in
    expect(Math.hypot(c.x - a.x, c.y - a.y)).toBeGreaterThan(gapC - 25); // not drawn in (shots still nudge it)
    expect(c.well).toBeGreaterThan(0); // no merging
    for (let t = 0; t < 2; t += 1 / 30) f.update(1 / 30);
    expect(a.well).toBe(0);
  });

  it("Id's Time Slip cuts every cooldown in his area by 10%, 20% once he ascends and 30% with his ascended capstone", () => {
    const { g } = thomasField(['riftwalker', 'glimmer'], ['alchemist']);
    g.state.hunters.alchemist.station = 'glade';
    const plain = (who: 'glimmer' | 'alchemist') => {
      const real = g.timeSlipFor.bind(g);
      g.timeSlipFor = () => 0;
      const v = g.cooldownMult(who);
      g.timeSlipFor = real;
      return v;
    };
    expect(g.cooldownMult('glimmer')).toBeCloseTo(plain('glimmer') * 0.9);
    expect(g.cooldownMult('riftwalker')).toBeLessThan(1);
    // Not in his area: no change.
    expect(g.cooldownMult('alchemist')).toBeCloseTo(plain('alchemist'));
    g.state.hunters.riftwalker.ascendAt = 1;
    expect(g.timeSlipFor('glimmer')).toBeCloseTo(0.2);
    g.state.hunters.riftwalker.skills2 = { capstone: 1 };
    expect(g.timeSlipFor('glimmer')).toBeCloseTo(0.3);
    expect(g.cooldownMult('glimmer')).toBeCloseTo(plain('glimmer') * 0.7);
  });

  it("Galladair's Arrow Rain grows with her piercing and lasts longer with every extra arrow", () => {
    const { g, f } = thomasField(['ranger']);
    const base = g.rainOf('ranger');
    expect(base.time).toBeCloseTo(ARROW_RAIN.time);
    // More piercing: a wider rain; another arrow per shot: a longer one.
    const tree = g.tree('ranger');
    const real = (g as unknown as { tree: (s: string) => typeof tree }).tree.bind(g);
    (g as unknown as { tree: (s: string) => typeof tree }).tree = (s) => (s === 'ranger' ? { ...tree, pierce: tree.pierce + 2, multishot: tree.multishot + 1 } : real(s));
    const more = g.rainOf('ranger');
    expect(more.radius).toBeGreaterThan(base.radius);
    expect(more.time).toBeCloseTo(base.time + ARROW_RAIN.perShot);
    (g as unknown as { tree: typeof real }).tree = real;
    // Once it's ready, a rain of arrows is called down around the monster, as long as the rain lasts.
    f.enemies = [];
    for (let t = 0; t < 1.5; t += 1 / 30) f.update(1 / 30);
    f.enemies = [tough({ id: 1, x: 60, y: 42, speed: 0 })];
    f.update(1 / 30);
    expect(f.rains).toMatchObject([{ x: 60, y: 42, left: Math.round(base.time * ARROW_RAIN.rate), k: 1 }]);
    f.drainEvents();
    // Every arrow lands, one by one, somewhere within it.
    const rain = f.rains[0];
    const arrows: Array<{ x: number; y: number }> = [];
    for (let t = 0; t < 3 && rain.left > 0; t += 1 / 30) {
      f.rains = [rain];
      f.update(1 / 30);
      for (const e of f.drainEvents()) if (e.type === 'spell' && e.fx === 'arrows') arrows.push(e);
    }
    expect(arrows.length).toBe(Math.round(base.time * ARROW_RAIN.rate));
    for (const h of arrows) expect(Math.hypot(h.x - 60, h.y - 42)).toBeLessThanOrEqual(base.radius + 1);
  });

  it('there are only so many effects on the field at once, and what joins to make room still deals its damage', () => {
    const { f } = thomasField(['ranger']);
    f.enemies = [];
    const c = { who: 'ranger' as const, dtype: 'acid' as const, mult: 0.01 };
    const of = <T,>(make: (i: number) => T): T[] => Array.from({ length: 500 }, (_, i) => make(i));
    const spot = (i: number) => ({ x: ((i * 37) % 300) - 150, y: ((i * 53) % 300) - 150 });
    f.puddles = of((i) => ({ shooter: 'ranger' as const, ...spot(i), r: 38, life: 50 + (i % 60), tick: 0.3, dmg: 0, dtype: 'acid' as const, abs: 1 + (i % 5) }));
    f.zones = of((i) => ({ kind: 'raiseDead' as const, c, ...spot(i), r: 50, vx: 0, vy: 0, life: 50 + (i % 60), max: 200, tick: 0.3, k: 0.1, touched: new Map() }));
    f.rains = of((i) => ({ c, ...spot(i), r: 60, next: 1, left: 100 + (i % 60), k: 1 }));
    f.spellHits = of((i) => ({ c, t: 1, ...spot(i), r: 20, k: 1 }));
    f.waves = of((i) => ({ who: 'ranger' as const, ...spot(i), r: 0, max: 300, hit: new Set<number>() }));
    f.orbs = of((i) => ({ who: 'ranger' as const, ...spot(i), r: 20, life: 5, max: 5, dmg: 1 + (i % 3), crit: false, hit: new Set<number>() }));
    f.fissures = of((i) => ({ who: 'ranger' as const, x1: i, y1: 0, x2: i, y2: 50, width: 20, life: 3 + (i % 4), tick: 0.3, power: 1, color: '#fff' }));
    f.rifts = of((i) => ({ by: 'ranger' as const, ...spot(i), t: 0, max: 9, left: 3 + (i % 4), every: 1, next: 1, dmg: 1, blast: 20 }));
    f.projections = of((i) => ({ by: 'ranger' as const, ...spot(i), t: 0, max: 5 + (i % 9), aim: 0, fireAcc: 0, gun: { cls: null, ammo: 0, reload: 0 }, dmg: 1, blast: 20 }));
    f.summons = of((i) => ({ who: 'ranger' as const, ...spot(i), life: 5 + (i % 9), maxLife: 14, bite: 0, look: 'wolf' as const, type: 'beast' as const, own: { bites: 1, speed: 0, mult: 1 }, dash: 0, dashHit: false }));
    const lists = () => ({ puddles: f.puddles, zones: f.zones, rains: f.rains, hits: f.spellHits, waves: f.waves, orbs: f.orbs, fissures: f.fissures, rifts: f.rifts, copies: f.projections, summons: f.summons });
    const sum = <T,>(l: T[], of: (x: T) => number) => l.reduce((s, x) => s + of(x), 0);
    const worth = (): Record<keyof ReturnType<typeof lists>, number> => ({
      puddles: sum(f.puddles, (p) => p.r * p.r * p.abs! * (p.life - p.tick)),
      zones: sum(f.zones, (z) => z.k * (z.life - z.tick)),
      rains: sum(f.rains, (r) => r.k * r.left),
      hits: sum(f.spellHits, (h) => h.k),
      waves: sum(f.waves, (w) => w.k ?? 1),
      orbs: sum(f.orbs, (o) => o.dmg),
      fissures: sum(f.fissures, (x) => x.power * (x.life - x.tick)),
      rifts: sum(f.rifts, (r) => r.dmg * r.left),
      copies: sum(f.projections, (p) => (p.worth ?? 1) * (p.max - p.t)),
      summons: sum(f.summons, (s) => (s.worth ?? 1) * s.life),
    });
    const before = worth();
    f.update(1e-6);
    const after = worth();
    for (const [k, l] of Object.entries(lists()) as Array<[keyof typeof before, unknown[]]>) {
      expect(l.length, k).toBeLessThanOrEqual(EFFECT_CAP[k].each);
      expect(l.length, k).toBeGreaterThan(0);
      expect(after[k] / before[k], k).toBeCloseTo(1, 3);
    }
    // Small puddles join into bigger ones first, then into stronger ones.
    expect(Math.max(...f.puddles.map((p) => p.r))).toBe(EFFECT_CAP.puddles.grow);
    // Everyone's together have a limit too, whoever's and whatever kind they are.
    f.clear();
    const whose = ['main', 'ranger', 'alchemist', 'glimmer', 'bard'] as const;
    const types = ['acid', 'poison', 'fire', 'frost'] as const;
    f.puddles = of((i) => ({ shooter: whose[i % 5], ...spot(i), r: 38, life: 50, tick: 0.3, dmg: 0, dtype: types[i % 4], abs: 1 }));
    const all = sum(f.puddles, (p) => p.r * p.r * p.abs! * (p.life - p.tick));
    f.update(1e-6);
    expect(f.puddles.length).toBeLessThanOrEqual(EFFECT_CAP.puddles.all);
    expect(new Set(f.puddles.map((p) => puddleKind(p))).size).toBe(20);
    expect(sum(f.puddles, (p) => p.r * p.r * p.abs! * (p.life - p.tick)) / all).toBeCloseTo(1, 3);
    // Ones that cover most of the field are drawn only until they lie a couple deep.
    const big = Array.from({ length: 10 }, () => ({ ...f.puddles[0], r: 337 }));
    expect(newestOfKind(big, puddleKind, 755 * 581)).toEqual(big.slice(-3));
    expect(newestOfKind(f.puddles, puddleKind, 755 * 581)).toBe(f.puddles);
  });

  it('a shot there is no room for gives its hit to the next of its kind', () => {
    const { f } = thomasField(['ranger']);
    f.enemies = [];
    const shoot = (kind: string, dmg: number) => (f as unknown as { shoot: (...a: unknown[]) => { strong?: number } | undefined }).shoot('ranger', kind, 0, 0, 0, 300, 400, { dmg });
    const most = EFFECT_CAP.shots.each;
    for (let i = 0; i < most; i++) expect(shoot('arrow', 1)).toBeTruthy();
    for (let i = 0; i < 10; i++) expect(shoot('arrow', 1)).toBeUndefined();
    expect(f.bullets).toHaveLength(most);
    // Another kind of shot still has room, and takes none of it.
    expect(shoot('knife', 1)!.strong).toBeUndefined();
    f.bullets.shift();
    // Worth 2 of them itself, it hits for the 10 before it as well; the one after is back to normal.
    expect(shoot('arrow', 2)!.strong).toBeCloseTo(6);
    f.bullets.shift();
    expect(shoot('arrow', 1)!.strong).toBeUndefined();
  });

  it("a monster's acid puddle that joined others isn't counted again when acid hits it once more", () => {
    const { f } = thomasField(['ranger']);
    const e = enemy({ id: 1, x: 200, hp: 1e9, maxHp: 1e9, speed: 0 });
    f.enemies = [e];
    const acid = (dmg: number) => (f as unknown as { applyStatus: (e: Enemy, t: DamageType, d: number, by: string) => void }).applyStatus(e, 'acid', dmg, 'ranger');
    const worth = () => f.puddles.reduce((s, p) => s + p.r * p.r * p.abs! * p.life, 0);
    acid(100);
    const one = worth();
    // Refreshed where it is while it's its own.
    acid(100);
    expect(f.puddles).toHaveLength(1);
    expect(worth()).toBeCloseTo(one);
    // Joined: hitting it again right away adds nothing, and a harder hit only the difference, either way.
    f.puddles[0].joined = true;
    for (let i = 0; i < 5; i++) acid(100);
    expect(worth() / one).toBeCloseTo(1);
    for (let i = 0; i < 5; i++) acid(200);
    expect(worth() / one).toBeCloseTo(2);
    expect(f.puddles.length).toBe(2);
  });

  it("Ted the Gambler throws dice at the monsters every few seconds", () => {
    expect(hunterDef('gambler')).toMatchObject({ name: 'Ted', title: 'Gambler', area: 'fortress', unlock: { gold: 2e25 } });
    const { f } = thomasField(['gambler']);
    let thrown = 0;
    let landed = 0;
    for (let t = 0; t < 12; t += 1 / 30) {
      f.update(1 / 30);
      thrown = Math.max(thrown, f.dice.length);
      landed += f.dice.filter((d) => d.landed).length > 0 ? 1 : 0;
      for (const d of f.dice) for (const v of d.faces) expect(v >= 1 && v <= 6).toBe(true);
    }
    expect(thrown).toBeGreaterThan(0);
    expect(landed).toBeGreaterThan(0);
  });

  it("Ted's roll decides it: double 6s hit the whole field, snake eyes daze him, other doubles hit twice as hard", () => {
    const setup = () => {
      const { g, f } = thomasField(['gambler']);
      g.rng = () => 0.99; // no crits, procs or Double or Nothing in the way
      f.enemies = [tough({ id: 1, x: 100, y: 0 }), tough({ id: 2, x: -300, y: 300 })];
      f.update(1 / 30); // Ted takes his place
      f.dice = [];
      return { g, f };
    };
    const throwAt = (f: Field, faces: [number, number]) => {
      f.dice.push({ by: 'gambler', special: hunterDef('gambler').special!, x0: 0, y0: 0, x1: 100, y1: 0, faces, turns: [0, 0], age: DICE_FLIGHT, landed: false, radius: 60, dmg: 1, id: 99 });
      const before = f.enemies.map((e) => e.hp);
      (f as unknown as { runDice(dt: number): void }).runDice(0);
      return f.enemies.map((e, i) => before[i] - e.hp);
    };
    // Double 6s: everything on the field, near or far.
    const jackpot = throwAt(setup().f, [6, 6]);
    expect(jackpot[0]).toBeGreaterThan(0);
    expect(jackpot[1]).toBeGreaterThan(0);
    // 3 + 3 hits twice what 2 + 4 does (same total), and only near where they land.
    const doubles = throwAt(setup().f, [3, 3]);
    const plain = throwAt(setup().f, [2, 4]);
    expect(plain[1]).toBe(0);
    expect(doubles[0]).toBeCloseTo(plain[0] * 2);
    // Snake eyes: nothing hit, and Ted is dazed.
    const s = setup();
    expect(throwAt(s.f, [1, 1])).toEqual([0, 0]);
    expect(s.f.isDown('gambler')).toBe(true);
  });

  it("Double or Nothing: with Ted in the area, a kill can pay twice the gold and drops, or nothing", () => {
    const pay = (rng: number, ted: boolean) => {
      const g = new Game(newGame(0), () => rng);
      if (ted) {
        g.state.hunters.gambler.recruited = true;
        g.state.hunters.gambler.station = 'forest';
      }
      const r = g.registerKill('wolf', false);
      return { gold: r.gold, pelt: g.state.materials.pelt, luck: r.luck };
    };
    const normal = pay(0.1, false);
    expect(normal.luck).toBeUndefined();
    const double = pay(0.1, true); // under 25%: double
    expect(double.luck).toBe('double');
    expect(double.gold).toBeCloseTo(normal.gold * 2);
    expect(double.pelt).toBe(normal.pelt * 2);
    const bust = pay(0.3, true); // 25-35%: nothing
    expect(bust.luck).toBe('bust');
    expect(bust.gold).toBe(0);
    expect(bust.pelt).toBe(0);
    // Ted's odds pay more on average, and the estimated farm rates count that.
    const g = new Game(newGame(0), () => 0.5);
    expect(g.gambleMult('forest')).toBe(1);
    g.state.hunters.gambler.recruited = true;
    g.state.hunters.gambler.station = 'forest';
    expect(g.gambleMult('forest')).toBeCloseTo(1.15);
  });

  it("the Hunter in the middle of a stationed group's background field uses their special too", () => {
    const { g } = thomasField(['glimmer']);
    const f = new Field(g, 'glimmer');
    f.setView(390, 420);
    f.enemies.push(tough({ id: 1, x: 120, y: 0 }));
    let fireballs = 0;
    for (let t = 0; t < 10; t += 1 / 30) {
      f.update(1 / 30);
      fireballs = Math.max(fireballs, f.bullets.filter((b) => b.shooter === 'glimmer' && b.kind === 'fireball').length);
    }
    expect(fireballs).toBeGreaterThan(0);
  });

  it('the view is zoomed out: enemies spawn far away and walk in', () => {
    const g = new Game(newGame(0), noCrit);
    const f = new Field(g);
    f.setView(390, 420);
    for (let i = 0; i < 60; i++) f.update(1 / 30);
    const d = Math.min(...f.enemies.map((e) => Math.hypot(e.x, e.y)));
    expect(d).toBeGreaterThan(300); // well beyond the old ~200px edge
  });

  it('your Hunter only shoots enemies within range', () => {
    const g = new Game(newGame(0), noCrit);
    g.state.bestiary.greenSlime.unlocked = false;
    const f = new Field(g);
    f.setView(390, 420);
    f.enemies.push(tough({ id: 1, x: g.shooterRange('main') + 60 }));
    for (let i = 0; i < 20; i++) f.update(1 / 30);
    expect(f.bullets.length).toBe(0);
    f.enemies[0].x = g.shooterRange('main') - 20;
    for (let i = 0; i < 20; i++) f.update(1 / 30);
    expect(f.bullets.length).toBeGreaterThan(0);
  });

  it('Andrejz attacks with his weapon (a plain bolt unarmed) and lobs a potion that leaves a damaging puddle on a cooldown', () => {
    const { f } = withHelper('alchemist');
    f.enemies.push(tough({ id: 1, x: -150, y: 150 }));
    let puddle = false;
    let spark = false;
    for (let i = 0; i < 90; i++) {
      f.update(1 / 30);
      puddle ||= f.puddles.some((p) => p.shooter === 'alchemist');
      spark ||= f.bullets.some((b) => b.shooter === 'alchemist' && b.kind === 'bolt');
    }
    expect(f.helpers.map((h) => h.id)).toEqual(['alchemist']);
    expect(puddle).toBe(true);
    // The potion is on a cooldown: in between, only bolts fly.
    expect(f.puddles.filter((p) => p.shooter === 'alchemist').length).toBeLessThanOrEqual(1);
    expect(f.helpers[0].specialCd).toBeGreaterThan(0);
    expect(spark).toBe(true);
    expect(f.enemies[0].hp).toBeLessThan(1e12);
  });

  it("Glimmer's fireballs explode and hit every enemy nearby", () => {
    const { f } = withHelper('glimmer');
    for (let i = 0; i < 3; i++) f.enemies.push(tough({ id: i + 1, x: -55 + (i - 1) * 20, y: -150 }));
    for (let i = 0; i < 90; i++) f.update(1 / 30);
    const events = f.drainEvents();
    expect(events.some((e) => e.type === 'explode')).toBe(true);
    // His hits are fire (he has no weapon, and fireballs are always fire).
    expect(events.some((e) => e.type === 'hit' && e.dtype === 'fire')).toBe(true);
    expect(f.enemies.every((e) => e.hp < 1e12)).toBe(true);
  });

  it("Sciirj's Mountain Fist waits for a monster in reach, then hits it hard and knocks it far back", () => {
    const { f, g } = withHelper('scavenger');
    expect(hunterDef('scavenger')).toMatchObject({ name: 'Sciirj', title: 'Monk' });
    f.update(1 / 30);
    const h = f.helpers[0];
    h.specialCd = 0;
    // Out of reach: no punch, and it stays ready.
    f.enemies.push(tough({ id: 1, x: h.x + g.specialRadius('scavenger') + 120, y: h.y }));
    f.update(1 / 30);
    expect(h.specialCd).toBe(0);
    // In reach: one punch, then the cooldown.
    f.enemies[0].x = h.x + 40;
    f.enemies[0].y = h.y;
    f.update(1 / 30);
    expect(h.specialCd).toBeCloseTo(hunterDef('scavenger').special!.cooldown, 1);
    expect(f.enemies[0].hp).toBeLessThan(1e12);
    expect(Math.hypot(f.enemies[0].kx, f.enemies[0].ky)).toBeGreaterThan(300);
    expect(f.drainEvents().some((e) => e.type === 'sweep' && e.heavy)).toBe(true);
  });

  it("Gideon's Bone Spikes hurt the monsters around their target and hold them in place", () => {
    const { f } = withHelper('osteomancer');
    expect(hunterDef('osteomancer')).toMatchObject({ name: 'Gideon', title: 'Osteomancer', area: 'mines' });
    f.update(1 / 30);
    const h = f.helpers[0];
    h.specialCd = 0;
    f.enemies.push(tough({ id: 1, x: h.x - 150, y: h.y }), tough({ id: 2, x: h.x - 160, y: h.y + 10 }));
    f.update(1 / 30);
    expect(h.specialCd).toBeGreaterThan(4);
    for (const e of f.enemies) {
      expect(e.hp).toBeLessThan(1e12);
      expect(e.held).toBeGreaterThan(1);
    }
    // Held: they don't walk toward the Hunters.
    const x = f.enemies[0].x;
    f.update(0.5);
    expect(f.enemies[0].x).toBeCloseTo(x, 0);
  });

  it("Gideon's stun raises a Bone Wall around every Hunter; monsters can't get through, and his spikes wait for it", () => {
    const { f } = withHelper('osteomancer');
    f.update(1 / 30);
    const h = f.helpers[0];
    const wall = hunterDef('osteomancer').wall!;
    // A monster reaches him: he's stunned and the wall goes up, on its own cooldown.
    f.enemies.push(tough({ id: 1, x: h.x + 10, y: h.y }));
    f.update(1 / 30);
    expect(h.stun).toBeGreaterThan(0);
    expect(f.boneWall).toBeCloseTo(wall.duration, 1);
    expect(h.wallCd).toBeCloseTo(wall.cooldown, 1);
    // While it stands, nothing reaches you (no stun) and monsters stop at the wall.
    f.enemies = [tough({ id: 2, x: 120, y: 0 })];
    h.specialCd = 0;
    for (let i = 0; i < 30; i++) f.update(1 / 30);
    expect(f.stun).toBe(0);
    expect(Math.hypot(f.enemies[0].x, f.enemies[0].y)).toBeGreaterThanOrEqual(wall.radius);
    expect(h.specialCd).toBe(0); // the spikes wait while the wall stands
    expect(f.enemies[0].held ?? 0).toBe(0);
    // Once it falls (and he's back on his feet), the spikes fire again.
    f.boneWall = 0;
    h.stun = 0;
    f.update(1 / 30);
    expect(h.specialCd).toBeGreaterThan(0);
  });

  it("Themus's Crimson Wave hurts and bleeds everything in its path; with Blood Rain its kills burst into blood bolts", () => {
    const { f, g } = withHelper('bloodblade');
    expect(hunterDef('bloodblade')).toMatchObject({ name: 'Themus', title: 'Blood Blade', area: 'peaks' });
    f.update(1 / 30);
    const h = f.helpers[0];
    h.specialCd = 0;
    // Two in a line toward the left, one well off to the side.
    f.enemies.push(tough({ id: 1, x: h.x - 60, y: h.y }), tough({ id: 2, x: h.x - 120, y: h.y + 5 }), tough({ id: 3, x: h.x, y: h.y - 150 }));
    f.update(1 / 30);
    expect(h.specialCd).toBeGreaterThan(4);
    const [a, b, c] = f.enemies;
    for (const e of [a, b]) {
      expect(e.hp).toBeLessThan(1e12);
      expect(e.bleeds?.length).toBeGreaterThan(0);
      expect(e.bleeds![0].dps).toBeGreaterThan(0);
    }
    expect(c.bleeds ?? []).toHaveLength(0);
    expect(f.bullets.some((x) => x.kind === 'blood')).toBe(false); // no kills, and no Blood Rain yet

    // Blood Rain: a monster the wave kills bursts into blood bolts that seek others and make them bleed.
    g.state.hunters.bloodblade.skills = { capstone: 1 };
    f.enemies = [{ ...tough({ id: 4, x: h.x - 60, y: h.y }), hp: 1, maxHp: 1 }, tough({ id: 5, x: h.x - 60, y: h.y - 150 })];
    h.specialCd = 0;
    f.update(1 / 30);
    expect(f.bullets.filter((x) => x.kind === 'blood').length).toBe(1); // one other monster to aim at
    for (let i = 0; i < 30; i++) f.update(1 / 30);
    expect(f.enemies.find((e) => e.id === 5)!.bleeds?.length).toBeGreaterThan(0);
  });

  it('a brand-new Hunter handles the opening slimes without being stunned', () => {
    let seed = 7;
    const rng = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const g = new Game(newGame(0), rng);
    const f = new Field(g);
    f.setView(390, 420);
    let stuns = 0;
    for (let i = 0; i < 120 * 30; i++) {
      f.update(1 / 30);
      for (const e of f.drainEvents()) if (e.type === 'stun') stuns++;
    }
    expect(stuns).toBe(0);
    expect(g.state.stats.escaped).toBe(0);
    expect(g.state.stats.totalKills).toBeGreaterThan(60);
  });

  it('a stun runs its course: more hits while stunned or immune never extend it', () => {
    const g = new Game(newGame(0), noCrit);
    const f = new Field(g);
    f.setView(390, 420);
    g.state.bestiary.greenSlime.unlocked = false;
    f.enemies = [tough({ id: 1, x: 20, y: 0 })];
    f.update(1 / 30);
    const t = g.stunTime();
    expect(f.stun).toBeCloseTo(t, 1);
    // Another monster arrives mid-stun: the timer keeps running down, and that monster still runs off.
    for (let i = 0; i < 15; i++) f.update(1 / 30);
    const left = f.stun;
    f.enemies = [tough({ id: 2, x: 20, y: 0 })];
    f.update(1 / 30);
    expect(f.stun).toBeLessThan(left);
    expect(f.enemies[0].fleeing).toBe(true);
    // Once it wears off, immunity protects for a moment.
    while (f.stun > 0) f.update(1 / 30);
    expect(f.immune).toBeGreaterThan(1);
    f.enemies = [tough({ id: 3, x: 20, y: 0 })];
    f.update(1 / 30);
    expect(f.stun).toBe(0);
  });

  it('a Hunter getting up from a stun shoves the crowd back, and knockouts in a row buy longer grace', () => {
    const { f } = withHelper('lance');
    f.update(1 / 30);
    const h = f.helpers[0];
    h.guard = 0;
    const hit = () => {
      f.enemies = [tough({ id: 50, x: h.x - 20, y: h.y + 5, speed: 40 })];
      f.update(1 / 30);
    };
    hit();
    expect(h.stun).toBeGreaterThan(0);
    expect(h.koStreak).toBe(1);
    // A monster right beside them as they get up is pushed away.
    const near = tough({ id: 51, x: h.x + 25, y: h.y, speed: 0 });
    f.enemies = [near];
    while (h.stun > 0) f.update(1 / 30);
    expect(near.kx).toBeGreaterThan(0);
    expect(h.immune).toBeCloseTo(STUN_IMMUNITY, 1);
    // Knocked out again straight after the grace: the next grace is longer.
    f.enemies = [];
    while (h.immune > 0) f.update(1 / 30);
    h.guard = 0;
    hit();
    expect(h.koStreak).toBe(2);
    while (h.stun > 0) f.update(1 / 30);
    expect(h.immune).toBeCloseTo(STUN_IMMUNITY + STUN_RELIEF.perStreak, 1);
  });

  it('ranged and magic shots splash onto monsters packed around what they hit, and push it back', () => {
    const { g, f } = withHelper('lance');
    g.state.hunters.lance.station = null;
    f.update(0);
    f.enemies = [tough({ id: 60, x: 100, y: 0, speed: 0 }), tough({ id: 61, x: 100, y: 22, speed: 0 }), tough({ id: 62, x: 100, y: 120, speed: 0 })];
    f.bullets = [];
    (f as unknown as { shoot: (...a: unknown[]) => void }).shoot('main', 'arrow', 0, 0, 0, 600, 400, {});
    const b = f.bullets[0];
    expect(b.splash).toBeCloseTo((SHOT_SPLASH.gap * g.shooterRange('main')) / MAIN_RANGE);
    for (let i = 0; i < 20 && f.bullets.length; i++) f.update(1 / 60);
    const [hitOne, beside, far] = f.enemies;
    expect(hitOne.hp).toBeLessThan(1e12);
    expect(beside.hp).toBeLessThan(1e12);
    expect(1e12 - beside.hp).toBeLessThan(1e12 - hitOne.hp); // a share of it
    expect(far.hp).toBe(1e12);
  });

  it("Ba'al's every 6th attack sends a sound wave of music notes round him, hitting everything close", () => {
    const { g, f } = withHelper('bard');
    f.update(1 / 30);
    const b = f.helpers[0];
    const sw = hunterDef('bard').songWave!;
    const reach = sw.reach * g.radiusMult('bard');
    // One monster to shoot at, one close beside him, one beyond the wave's reach.
    const near = tough({ id: 71, x: b.x + reach * 0.6, y: b.y + 10, speed: 0 });
    const far = tough({ id: 72, x: b.x - reach * 1.6, y: b.y, speed: 0 });
    f.enemies = [tough({ id: 70, x: b.x, y: b.y - 150, speed: 0 }), near, far];
    let waves = 0;
    for (let t = 0; t < 30 && waves === 0; t += 1 / 30) {
      f.update(1 / 30);
      waves += f.drainEvents().filter((e) => e.type === 'wave' && e.notes).length;
      for (const e of f.enemies) Object.assign(e, { kx: 0, ky: 0 });
    }
    expect(waves).toBe(1);
    for (let i = 0; i < 15; i++) f.update(1 / 30); // it spreads out
    expect(near.hp).toBeLessThan(1e12);
    expect(far.hp).toBe(1e12);
    expect(g.dpsOf('bard')).toBeGreaterThan(0);
  });

  it("Ba'al's sound wave shows as a cooldown icon that fills a step with each attack, and full when it goes off", () => {
    const { f } = withHelper('bard');
    f.update(1 / 30);
    const b = f.helpers[0];
    f.enemies = [tough({ id: 70, x: b.x, y: b.y - 150, speed: 0 })];
    const icon = () => f.cooldowns().find((c) => c.key === 'song:bard')!;
    expect(icon()).toBeDefined();
    expect(icon().tint).toEqual({ hunter: 'bard' });
    const seen: number[] = [];
    let fired = false;
    for (let t = 0; t < 30 && !fired; t += 1 / 30) {
      f.update(1 / 30);
      const p = icon().progress;
      if (seen[seen.length - 1] !== p) seen.push(p);
      fired = p === 1;
      for (const e of f.enemies) Object.assign(e, { kx: 0, ky: 0 });
    }
    // 0, 1/6, 2/6 ... 5/6, then full as it rings out.
    const every = hunterDef('bard').songWave!.every;
    expect(seen.slice(-every)).toEqual(Array.from({ length: every }, (_, i) => (i + 1 < every ? (i + 1) / every : 1)));
  });

  it("Lance's shield blocks hits before he is stunned, then recharges", () => {
    const { f } = withHelper('lance');
    f.update(1 / 30);
    const lance = f.helpers[0];
    expect(lance.guard).toBe(3);
    for (let i = 0; i < 3; i++) {
      f.enemies = [tough({ id: 10 + i, x: lance.x - 20, y: lance.y + 5, speed: 40 })];
      f.update(1 / 30);
      // Each block gives him a moment of grace, as a stun would: a hit then costs no charge.
      expect(lance.immune).toBeGreaterThan(0);
      if (i === 0) {
        const left = lance.guard;
        f.enemies = [tough({ id: 99, x: lance.x - 20, y: lance.y + 5, speed: 40 })];
        f.update(1 / 30);
        expect(lance.guard).toBe(left);
        expect(lance.stun).toBe(0);
      }
      lance.immune = 0;
    }
    expect(lance.guard).toBe(0);
    expect(lance.stun).toBe(0);
    f.enemies = [tough({ id: 20, x: lance.x - 20, y: lance.y + 5, speed: 40 })];
    f.update(1 / 30);
    expect(lance.stun).toBeGreaterThan(0);
    expect(f.enemies[0].fleeing).toBe(true);
    f.enemies = [];
    for (let i = 0; i < 5 * 30; i++) f.update(1 / 30);
    expect(lance.guard).toBeGreaterThan(0);
  });

  it("with Lance's Zone of Protection, your Hunter's rally shield blocks a hit before you're stunned", () => {
    const { g, f } = withHelper('lance');
    g.state.hunters.lance.skills = { root: 1, recovery: 1, rally: 1 };
    for (let i = 0; i < 5 * 30; i++) f.update(1 / 30);
    expect(f.guard).toBe(1);
    f.enemies = [tough({ id: 30, x: 20, y: -5, speed: 40 })];
    f.update(1 / 30);
    expect(f.guard).toBe(0);
    expect(f.stun).toBe(0);
    expect(f.immune).toBeGreaterThan(0);
    f.immune = 0;
    f.enemies = [tough({ id: 31, x: 20, y: -5, speed: 40 })];
    f.update(1 / 30);
    expect(f.stun).toBeGreaterThan(0);
  });

  it("Wilhelm fires his secondary weapon while his primary reloads", () => {
    // Runs him at a monster for a while; returns each switch: to the secondary (and whether the primary was
    // reloading then) and back (whether the secondary was reloading, and whether the primary was ready).
    const run = (primary: GearId | null, secondary: GearId | null) => {
      const { g, f } = withHelper('wilhelm');
      for (const m of Object.keys(g.state.materials) as Array<keyof typeof g.state.materials>) g.state.materials[m] = 1e6;
      if (primary) g.equip('wilhelm', 0, g.craftGear(primary)!.uid);
      if (secondary) g.equip('wilhelm', 1, g.craftGear(secondary)!.uid);
      f.update(0);
      const h = f.helpers[0];
      f.enemies = [tough({ id: 1, x: h.x, y: h.y - 150 })];
      const switches: Array<{ to: 'secondary' | 'primary'; primReloading: boolean; secReloading: boolean }> = [];
      let was = h.close;
      for (let i = 0; i < 30 * 40; i++) {
        f.update(1 / 30);
        Object.assign(f.enemies[0], { x: h.x, y: h.y - 150, kx: 0, ky: 0 });
        if (h.close !== was) switches.push({ to: h.close ? 'secondary' : 'primary', primReloading: h.gun.reload > 0, secReloading: h.gun2.reload > 0 });
        was = h.close;
      }
      return { switches, hp: f.enemies[0].hp };
    };
    // Pistol and pistol: over to the secondary as the primary reloads, back once the secondary empties in turn
    // (the primary ready by then).
    const guns = run('shadowPistol', 'bonePistol');
    expect(guns.switches.filter((x) => x.to === 'secondary').length).toBeGreaterThan(1);
    for (const x of guns.switches) {
      if (x.to === 'secondary') expect(x.primReloading).toBe(true);
      else expect(x.secReloading && !x.primReloading).toBe(true);
    }
    // A bow as the secondary: fired only while the pistol reloads, back as soon as the pistol's ready.
    const bow = run('shadowPistol', 'forestBow');
    expect(bow.switches.some((x) => x.to === 'secondary')).toBe(true);
    for (const x of bow.switches) expect(x.primReloading).toBe(x.to === 'secondary');
    // A primary that never reloads (a bow): he never switches.
    expect(run('forestBow', 'shadowPistol').switches).toHaveLength(0);
    expect(run('forestBow', 'shadowPistol').hp).toBeLessThan(1e12);
  });

  it("in the middle of an observed area or a background sample, Wilhelm still switches weapons and Gideon's wall still rises", () => {
    // Wilhelm leading the field: his secondary covers his primary's reloads, as beside you.
    const w = withHelper('wilhelm');
    for (const m of Object.keys(w.g.state.materials) as Array<keyof typeof w.g.state.materials>) w.g.state.materials[m] = 1e6;
    w.g.equip('wilhelm', 0, w.g.craftGear('shadowPistol')!.uid);
    w.g.equip('wilhelm', 1, w.g.craftGear('bonePistol')!.uid);
    const fw = new Field(w.g, 'wilhelm');
    fw.setView(390, 420);
    fw.update(0);
    expect(fw.helpers).toHaveLength(0);
    fw.enemies = [tough({ id: 1, x: 0, y: -150 })];
    let toSecondary = 0;
    let was = fw.leadArms.close;
    for (let i = 0; i < 30 * 40; i++) {
      fw.update(1 / 30);
      Object.assign(fw.enemies[0], { x: 0, y: -150, kx: 0, ky: 0 });
      if (fw.leadArms.close && !was) {
        toSecondary++;
        expect(fw.gunState.reload).toBeGreaterThan(0); // only while the primary reloads
      }
      was = fw.leadArms.close;
    }
    expect(toSecondary).toBeGreaterThan(1);
    // Gideon leading the field: his stun raises the Bone Wall, on its own cooldown, and it shows with the cooldowns.
    const o = withHelper('osteomancer');
    const fo = new Field(o.g, 'osteomancer');
    fo.setView(390, 420);
    fo.update(1 / 30);
    const wall = hunterDef('osteomancer').wall!;
    fo.enemies.push(tough({ id: 1, x: 10, y: 0 }));
    fo.update(1 / 30);
    expect(fo.stun).toBeGreaterThan(0);
    expect(fo.boneWall).toBeCloseTo(wall.duration, 1);
    expect(fo.leadWallCd).toBeCloseTo(wall.cooldown, 1);
    const keys = fo.cooldowns().map((c) => c.key);
    expect(keys).toContain('wall:osteomancer');
    expect(keys).toContain('osteomancer'); // his special
    expect(keys.some((k) => k.startsWith('tap:'))).toBe(false); // not your tap ability
  });

  it("Lance's holy spear thrusts out every 4th attack, piercing monsters far past his reach with Radiant damage", () => {
    const { g, f } = withHelper('lance');
    for (const m of Object.keys(g.state.materials) as Array<keyof typeof g.state.materials>) g.state.materials[m] = 1e6;
    g.equip('lance', 0, g.craftGear('boneSpear')!.uid);
    f.update(0);
    const h = f.helpers[0];
    const api = f as unknown as { weaponAttack: (...a: unknown[]) => void; drainEvents: () => Array<{ type: string; dtype?: string }> };
    const near = tough({ id: 1, x: h.x, y: h.y - 30 });
    const far = tough({ id: 2, x: h.x, y: h.y - 250 }); // well past a spear's reach, on the spear's line
    f.enemies = [near, far];
    const cls = g.weaponClassOf('lance');
    const attack = () => api.weaponAttack('lance', h.x, h.y, -Math.PI / 2, near, cls, h.gun, g.shooterRange('lance'));
    for (let i = 0; i < 3; i++) attack();
    expect(far.hp).toBe(1e12); // the first three attacks are his spear's own
    f.drainEvents();
    attack(); // the 4th: the holy spear
    expect(far.hp).toBeLessThan(1e12);
    expect(f.drainEvents().some((e) => e.type === 'hit' && (e as { dtype?: string }).dtype === 'radiant')).toBe(true);
    // It counts toward his damage estimate.
    const def = hunterDef('lance');
    expect(def.holySpear).toMatchObject({ every: 4, damage: 2, proc: 0.4 });
  });

  it('Guild Hunters attack the way their weapon does, not with an attack of their own', () => {
    const { g, f } = withHelper('lance');
    for (const m of Object.keys(g.state.materials) as Array<keyof typeof g.state.materials>) g.state.materials[m] = 1e6;
    const spear = g.craftGear('boneSpear')!;
    g.equip('lance', 0, spear.uid);
    f.update(0);
    const h = f.helpers[0];
    f.enemies = [tough({ id: 1, x: h.x, y: h.y - 40 })];
    for (let i = 0; i < 30; i++) f.update(1 / 30);
    // A spear's thrust is an instant line strike, no projectile.
    expect(f.bullets.filter((b) => b.shooter === 'lance').length).toBe(0);
    expect(f.enemies[0].hp).toBeLessThan(1e12);
    expect(g.shooterRange('lance')).toBeCloseTo(WEAPON_CLASSES.spear.reach! + g.gear('lance').range / 4 + g.tree('lance').range / 4);
  });

  it('stationed Hunters can be stunned too, and stop attacking while dazed', () => {
    const { f } = withHelper('ranger');
    f.update(1 / 30);
    const rin = f.helpers[0];
    f.enemies = [tough({ id: 1, x: rin.x - 20, y: rin.y + 5, speed: 40 })];
    f.update(1 / 30);
    expect(rin.stun).toBeGreaterThan(0);
    const before = f.bullets.filter((b) => b.shooter === 'ranger').length;
    f.enemies.push(tough({ id: 2, x: rin.x - 100, y: rin.y - 100 }));
    f.update(0.2);
    expect(f.bullets.filter((b) => b.shooter === 'ranger').length).toBe(before);
  });

  it('tap blasts damage enemies near the tap', () => {
    const g = new Game(newGame(0), noCrit);
    const f = new Field(g);
    f.enemies.push(enemy({ id: 1, x: 100 }));
    f.enemies.push(enemy({ id: 2, x: -100 }));
    f.tap(100, 5);
    expect(f.enemies.map((e) => e.id)).toEqual([2]);
    expect(g.state.stats.taps).toBe(1);
  });
});

describe('Saves', () => {
  it('every evolution tree completes exactly at Lv 30 (the capstone takes the points left over)', () => {
    expect(MAX_MONSTER_LEVEL).toBe(30);
    for (const tree of [...Object.values(EVO_TREES), ...Object.values(MONSTER_EVO_TREES)]) expect(tree.reduce((a, n) => a + n.maxRank * (n.cost ?? 1), 0)).toBe(MAX_MONSTER_LEVEL - 1);
  });

  it('v13 saves keep each monster\'s Empower level under the 5-sessions-a-level curve', () => {
    const old = JSON.parse(serialize(newGame(0)));
    old.version = 13;
    old.bestiary.wolf.empower = 11; // Lv 3 on the old curve (3 + 4 sessions for Lv 2 and 3)
    const s = deserialize(JSON.stringify(old))!;
    expect(s.bestiary.wolf.empower).toBe(10);
    expect(new Game(s).monsterLevelInfo('wolf').level).toBe(3);
  });

  it('v14 saves: Empower is capped at Lv 30 and evolution points are refunded (the trees were resized)', () => {
    const old = JSON.parse(serialize(newGame(0)));
    old.version = 14;
    old.bestiary.greenSlime.empower = 205;
    old.bestiary.greenSlime.evo = { root: 1, wealth: 10 };
    const s = deserialize(JSON.stringify(old))!;
    const g = new Game(s);
    expect(s.bestiary.greenSlime.empower).toBe(MAX_EMPOWER_SESSIONS);
    expect(s.bestiary.greenSlime.evo).toEqual({});
    expect(g.monsterLevelInfo('greenSlime').level).toBe(30);
    expect(g.evoPoints('greenSlime')).toBe(29);
  });

  it('round-trips and tolerates garbage', () => {
    const s = newGame(0);
    s.gold = 42;
    s.items.pixiePotion = 1;
    (s.items as Record<string, number>).whetstone = 2; // a removed Upgrade: refunded
    s.hunters.ranger = { recruited: true, trains: 4, skills: { root: 1, power: 1 }, station: 'forest' };
    s.main = { trains: 9, skills: { root: 1, power: 2, nope: 3 } };
    const back = deserialize(serialize(s));
    expect(back?.gold).toBe(42);
    expect(back?.items.pixiePotion).toBe(1);
    expect('whetstone' in back!.items).toBe(false);
    expect(back?.materials.goo).toBe(s.materials.goo + 4 + Math.ceil(4 * 1.45)); // its 1★ and 2★
    expect(back?.hunters.ranger).toEqual({ recruited: true, trains: 4, skills: { root: 1, power: 1 }, station: 'forest' });
    expect(back?.main).toEqual({ trains: 9, skills: { root: 1, power: 2 } }); // unknown nodes dropped
    expect(deserialize('not json')).toBeNull();
  });

  it('migrates v5: Power and Hunter levels become training sessions, skills start unspent', () => {
    const v5 = JSON.parse(serialize(newGame(0)));
    v5.version = 5;
    delete v5.main;
    v5.upgrades = { power: 40, haste: 12, nerves: 3 };
    v5.hunters.glimmer = { recruited: true, level: 30, station: 'forest' };
    const s = deserialize(JSON.stringify(v5))!;
    expect(s.version).toBe(SAVE_VERSION);
    expect(s.main).toEqual({ trains: 40, skills: {} });
    expect(s.hunters.glimmer).toEqual({ recruited: true, trains: 30, skills: {}, station: 'forest' });
    expect(s.hunters.ranger.trains).toBe(0);
    expect('upgrades' in s).toBe(false);
  });

  it('keeps event counts and energy (old saves start full, old cooldowns are dropped); v6 saves drop the old Arena (tickets, Stars, Frenzy)', () => {
    const s = newGame(0);
    s.events.slimeSwarm = { runs: 3, completed: 1 };
    s.energy = 2.5;
    expect(deserialize(serialize(s))!.events.slimeSwarm).toEqual({ runs: 3, completed: 1 });
    expect(deserialize(serialize(s))!.energy).toBe(2.5);
    const old = JSON.parse(serialize(s));
    delete old.energy;
    old.events.slimeSwarm.cooldown = 120;
    expect(deserialize(JSON.stringify(old))!.energy).toBe(ENERGY_MAX);
    expect(deserialize(JSON.stringify(old))!.events.slimeSwarm).toEqual({ runs: 3, completed: 1 });
    const v6 = { ...JSON.parse(serialize(newGame(0))), version: 6, tickets: 2, ticketProgress: 30, frenzyTime: 40, stars: 9, bh: { shield: 1 } };
    delete v6.events;
    const back = deserialize(JSON.stringify(v6))! as unknown as Record<string, unknown>;
    for (const k of ['tickets', 'ticketProgress', 'frenzyTime', 'stars', 'bh']) expect(k in back).toBe(false);
    expect((back.events as Record<string, unknown>)['guardian-forest']).toEqual({ runs: 0, completed: 0 });
  });

  it('older saves count a Guardian as beaten once when its next area is open', () => {
    const old = JSON.parse(serialize(newGame(0)));
    old.version = 6;
    delete old.events;
    old.areas.graveyard.unlocked = true;
    const s = deserialize(JSON.stringify(old))!;
    expect(s.events['guardian-forest'].completed).toBe(1);
    expect(s.events['guardian-graveyard'].completed).toBe(0);
  });

  it("Terminal is the default font; saves from before it that used the old default switch over, a later choice stays", () => {
    const old = JSON.parse(serialize(newGame(0)));
    old.version = 11;
    old.settings.font = 'pixel';
    expect(deserialize(JSON.stringify(old))!.settings.font).toBe('terminal');
    old.settings.font = 'jersey';
    expect(deserialize(JSON.stringify(old))!.settings.font).toBe('jersey');
    const now = newGame(0);
    now.settings.font = 'pixel';
    expect(deserialize(serialize(now))!.settings.font).toBe('pixel');
  });

  it('counts every material gained (spending does not lower it); older saves start from what they hold', () => {
    const g = rich();
    g.gainMaterial('goo', 30);
    g.state.materials.goo -= 20;
    expect(g.state.stats.matGained.goo).toBe(30);
    expect(deserialize(serialize(g.state))!.stats.matGained.goo).toBe(30);
    const old = JSON.parse(serialize(newGame(0)));
    old.version = 11;
    delete old.stats.matGained;
    old.materials.pelt = 12;
    expect(deserialize(JSON.stringify(old))!.stats.matGained).toEqual({ pelt: 12 });
  });

  it('effect settings: all on and fancy by default; switches survive a save', () => {
    const s = newGame(0);
    expect(FX_KEYS.every((k) => s.settings.fx[k])).toBe(true);
    expect(s.settings.aoeStyle).toBe('fancy');
    s.settings.fx.dmgCrit = false;
    s.settings.fx.status = false;
    s.settings.aoeStyle = 'basic';
    const back = deserialize(serialize(s))!.settings;
    expect([back.fx.dmgCrit, back.fx.status, back.fx.bleed, back.aoeStyle]).toEqual([false, false, true, 'basic']);
    // Saves from before these settings get everything on.
    const old = JSON.parse(serialize(newGame(0)));
    delete old.settings.fx;
    delete old.settings.aoeStyle;
    const o = deserialize(JSON.stringify(old))!.settings;
    expect(FX_KEYS.every((k) => o.fx[k])).toBe(true);
    expect(o.aoeStyle).toBe('fancy');
  });

  it('cooldown and reload indicator settings survive a save; junk falls back to the defaults', () => {
    const s = newGame(0);
    Object.assign(s.settings, { cooldowns: false, cooldownPos: 'left', reloads: false, reloadPos: 'below' });
    const back = deserialize(serialize(s))!.settings;
    expect([back.cooldowns, back.cooldownPos, back.reloads, back.reloadPos]).toEqual([false, 'left', false, 'below']);
    const junk = JSON.parse(serialize(newGame(0)));
    junk.settings.cooldownPos = 'sideways';
    junk.settings.reloadPos = 7;
    const j = deserialize(JSON.stringify(junk))!.settings;
    expect([j.cooldownPos, j.reloadPos]).toEqual(['top', 'above']);
  });

  it('the field reports recharging abilities and gun reloads', () => {
    const g = rich();
    for (const [m] of Object.entries(g.state.materials)) g.state.materials[m as keyof typeof g.state.materials] = 1e6;
    g.recruit('alchemist');
    g.station('alchemist', g.area);
    const f = new Field(g);
    f.setView(390, 420);
    f.update(0.01);
    const reg = f.cooldowns().find((c) => c.key === 'alchemist');
    expect(reg).toBeDefined();
    expect(reg!.progress).toBeGreaterThanOrEqual(0);
    expect(reg!.progress).toBeLessThanOrEqual(1);
    expect(f.reloadProgress('main')).toBeNull(); // no gun
  });

  it('keeps the orientation setting; an unknown one falls back to Rotate', () => {
    const s = newGame(0);
    s.settings.orientation = 'landscapeLeft';
    expect(deserialize(serialize(s))!.settings.orientation).toBe('landscapeLeft');
    const bad = JSON.parse(serialize(s));
    bad.settings.orientation = 'sideways';
    expect(deserialize(JSON.stringify(bad))!.settings.orientation).toBe('rotate');
  });

  it('keeps settings and tutorial flags; older saves get the defaults', () => {
    const s = newGame(0);
    s.settings.leftHanded = true;
    s.settings.name = 'Wolfa';
    s.flags.eventsIntro = true;
    const back = deserialize(serialize(s))!;
    expect(back.settings).toEqual({ leftHanded: true, name: 'Wolfa', look: { head: 's1', body: 's1', skin: 'golden', hair: 'natural', eyes: 'blue' }, tabOrder: ['hunters', 'inventory', 'beasts', 'events', 'areas'], font: 'terminal', dps: true, dpsCorner: 'tr', pickups: true, pickupCorner: 'bl', lootPopups: true, notifyOffline: true, notifyEnergy: true, lbUpload: null, hudPos: 'bottom', cooldowns: true, cooldownPos: 'top', reloads: true, reloadPos: 'above', reloadStyle: 'fancy', summonText: false, cooldownStyle: 'fancy', advancedTips: false, maxTrainPopup: true, salvageConfirm: true, autoSkillPopup: true, leaveUnboundPopup: true, autoEvoPopup: true, autoSalvage: [], fx: Object.fromEntries(FX_KEYS.map((k) => [k, true])), aoeStyle: 'fancy', uiStyle: 'parchment', clarity: 'low', haptics: 'medium', orientation: 'rotate', fps: 'auto', textSize: 'medium', popupPos: 'menu', craftCardBig: false, audio: { on: true, musicOn: true, sfxOn: true, master: 80, music: 70, sfx: 80 } });
    expect(back.flags).toEqual({ eventsIntro: true, welcome: false, trainIntro: false, empowerIntro: false, craftIntro: false, wolfIntro: false, minigameIntro: false, questsIntro: false, feedbackIntro: false, quickTrainIntro: false, salvageIntro: false, unboundIntro: false, salvageExplained: false });
    const old = JSON.parse(serialize(newGame(0)));
    delete old.settings;
    delete old.flags;
    expect(deserialize(JSON.stringify(old))!.settings).toEqual({ leftHanded: false, name: '', look: { head: 's1', body: 's1', skin: 'golden', hair: 'natural', eyes: 'blue' }, tabOrder: ['hunters', 'inventory', 'beasts', 'events', 'areas'], font: 'terminal', dps: true, dpsCorner: 'tr', pickups: true, pickupCorner: 'bl', lootPopups: true, notifyOffline: true, notifyEnergy: true, lbUpload: null, hudPos: 'bottom', cooldowns: true, cooldownPos: 'top', reloads: true, reloadPos: 'above', reloadStyle: 'fancy', summonText: false, cooldownStyle: 'fancy', advancedTips: false, maxTrainPopup: true, salvageConfirm: true, autoSkillPopup: true, leaveUnboundPopup: true, autoEvoPopup: true, autoSalvage: [], fx: Object.fromEntries(FX_KEYS.map((k) => [k, true])), aoeStyle: 'fancy', uiStyle: 'parchment', clarity: 'low', haptics: 'medium', orientation: 'rotate', fps: 'auto', textSize: 'medium', popupPos: 'menu', craftCardBig: false, audio: { on: true, musicOn: true, sfxOn: true, master: 80, music: 70, sfx: 80 } });
    // 60 was the default frame rate before Auto: it becomes Auto, and any other choice stays.
    for (const [was, now, version] of [['60', 'auto', 32], ['30', '30', 32], ['max', 'max', 32], ['60', '60', SAVE_VERSION]] as const) {
      const rated = JSON.parse(serialize(newGame(0)));
      rated.settings.fps = was;
      rated.version = version;
      expect(deserialize(JSON.stringify(rated))!.settings.fps).toBe(now);
    }
    // The old Sound effects / Music levels become the Audio card's switches and sliders; bad volumes are clamped.
    const oldAudio = JSON.parse(serialize(newGame(0)));
    delete oldAudio.settings.audio;
    Object.assign(oldAudio.settings, { sound: 'off', music: 'high' });
    expect(deserialize(JSON.stringify(oldAudio))!.settings.audio).toEqual({ on: true, musicOn: true, sfxOn: false, master: 80, music: 100, sfx: 80 });
    oldAudio.settings.audio = { on: false, musicOn: true, sfxOn: true, master: 250, music: -5, sfx: 'loud' };
    expect(deserialize(JSON.stringify(oldAudio))!.settings.audio).toEqual({ on: false, musicOn: true, sfxOn: true, master: 100, music: 0, sfx: 80 });
    // A hidden DPS meter stays hidden.
    const noDps = newGame(0);
    noDps.settings.dps = false;
    expect(deserialize(serialize(noDps))!.settings.dps).toBe(false);
    const moved = newGame(0);
    Object.assign(moved.settings, { dpsCorner: 'bl', hudPos: 'top', pickups: false, pickupCorner: 'tr', lootPopups: false });
    expect(deserialize(serialize(moved))!.settings).toMatchObject({ dpsCorner: 'bl', hudPos: 'top', pickups: false, pickupCorner: 'tr', lootPopups: false });
    // A saved tab order survives; junk is dropped and missing tabs are appended.
    const custom = newGame(0);
    custom.settings.tabOrder = ['areas', 'events', 'hunters', 'beasts', 'inventory'];
    expect(deserialize(serialize(custom))!.settings.tabOrder).toEqual(['areas', 'events', 'hunters', 'beasts', 'inventory']);
    const broken = JSON.parse(serialize(newGame(0)));
    broken.settings.tabOrder = ['areas', 'nope', 'areas', 'events', 'equipment'];
    expect(deserialize(JSON.stringify(broken))!.settings.tabOrder).toEqual(['areas', 'events', 'inventory', 'hunters', 'beasts']);
    expect(deserialize(JSON.stringify(old))!.flags.welcome).toBe(true); // existing players skip the welcome
    expect(newGame(0).flags.welcome).toBe(false); // a brand-new game shows it
    expect(deserialize(JSON.stringify(old))!.flags.trainIntro).toBe(true);
    expect(newGame(0).flags.trainIntro).toBe(false);
  });

  it('v7 saves: the old flat skills are refunded as unspent points', () => {
    const v7 = JSON.parse(serialize(newGame(0)));
    v7.version = 7;
    v7.main = { trains: 50, skills: { power: 3, speed: 2 } };
    const s = deserialize(JSON.stringify(v7))!;
    expect(s.main).toEqual({ trains: 50, skills: {} });
  });

  it("v8 -> v9: Glimmer's robe and first focus move over for his new magic weapon slot", () => {
    const v8 = JSON.parse(serialize(newGame(0)));
    v8.version = 8;
    v8.inventory = [
      { uid: 1, base: 'furCoat', level: 1 },
      { uid: 2, base: 'emberOrb', level: 2 },
      { uid: 3, base: 'fangTalisman', level: 1 },
    ];
    v8.equipment = { glimmer: [1, 2, 3], main: [null, null, 3] };
    const s = deserialize(JSON.stringify(v8))!;
    expect(s.equipment.glimmer).toEqual([null, 1, 2]);
    expect(s.equipment.main).toEqual([null, null, 3]);
    expect(s.inventory).toHaveLength(4); // the second focus stays in the inventory (and the Training Wand joins it)
    // Current saves aren't remapped again.
    expect(deserialize(serialize(s))!.equipment.glimmer).toEqual([null, 1, 2]);
  });

  it('keeps per-Hunter kills, and older saves start them empty', () => {
    const s = newGame(0);
    s.stats.hunterKills = { main: 12, ranger: 5 };
    expect(deserialize(serialize(s))!.stats.hunterKills).toEqual({ main: 12, ranger: 5 });
    const old = JSON.parse(serialize(newGame(0)));
    delete old.stats.hunterKills;
    old.stats.hunterKills = undefined;
    expect(deserialize(JSON.stringify(old))!.stats.hunterKills).toEqual({});
    old.stats.hunterKills = { main: 3, nobody: 9, ranger: 'x' };
    expect(deserialize(JSON.stringify(old))!.stats.hunterKills).toEqual({ main: 3 });
  });

  it('stars: gear and Upgrades go 1★ to 5★; old levels convert down to a star and refund the rest', () => {
    // Armor and accessories at 5★ are their 1★ × their area's star multiplier (×1.5 in the Void Rift), in even steps.
    const ring = gearDef('soulRing');
    const one = gearStats(ring, 1).damage!;
    expect(gearStats(ring, MAX_STARS).damage).toBeCloseTo(one * AREA_STAR_MULT[11]);
    expect(gearStats(ring, 3).damage).toBeCloseTo(one * (1 + (AREA_STAR_MULT[11] - 1) / 2));
    expect(gearStats(gearDef('ropeBelt'), MAX_STARS).gold).toBeCloseTo(gearStats(gearDef('ropeBelt'), 1).gold! * 2);
    const bow = gearDef('forestBow'); // a weapon's base damage grows with its stars too
    expect(weaponHit(bow, MAX_STARS)).toBeCloseTo(weaponHit(bow, 1) * WEAPON_HIT_POWER[MAX_STARS]);
    // A level-based Upgrade's stars: 1★ = Lv 1 and 5★ its max, geometric between.
    expect(itemLevels({ ...itemDef('pixiePotion'), id: 'testLevels' as never, once: false, maxLevel: 15 })).toEqual([0, 1, 2, 4, 8, 15]);
    // An old save: a Lv 5 bow becomes 3★ (Lv 4) + a refund; a Lv 10 one is 5★.
    const old = JSON.parse(serialize(newGame(0)));
    old.version = 12;
    old.inventory = [{ uid: 1, base: 'forestBow', level: 5 }, { uid: 2, base: 'forestBow', level: 10 }];
    old.items.lure = 15; // removed since (like the gloves): refunded
    old.items.gloves = 15;
    const s = deserialize(JSON.stringify(old))!;
    expect(s.inventory.map((it) => it.stars)).toEqual([3, 5, 1]); // and the Training Wand, new to the kit
    expect(s.materials.twig).toBe(old.materials.twig + Math.ceil(6 * 1.8 ** 4));
    expect('lure' in s.items).toBe(false);
    expect('gloves' in s.items).toBe(false);
    expect(s.materials.beastBone).toBeGreaterThan(old.materials.beastBone);
    expect(s.materials.goo).toBeGreaterThan(old.materials.goo);
  });

  it("your Hunter's trees are five wide; older saves get their points back but keep their tap abilities", () => {
    for (const tree of [SKILL_TREES.main, SLAYER_TREE]) {
      expect(Math.max(...tree.map((n) => n.col)) - Math.min(...tree.map((n) => n.col))).toBeGreaterThanOrEqual(3);
      expect(new Set(tree.map((n) => `${n.row}/${n.col}`)).size).toBe(tree.length);
    }
    const old = JSON.parse(serialize(newGame(0)));
    old.version = 22;
    old.main.skills = { root: 1, power: 5, flameTap: 1 };
    old.main.tapAbility = 'flame';
    const s = deserialize(JSON.stringify(old))!;
    expect(s.main.skills).toEqual({ flameTap: 1 });
    expect(s.main.tapAbility).toBe('flame');
  });

  it('Sciirj (who replaced Pip) keeps melee weapons from an old save and hands anything else back', () => {
    const old = JSON.parse(serialize(newGame(0)));
    old.version = 23;
    old.inventory = [{ uid: 1, base: 'forestBow', stars: 1 }, { uid: 2, base: 'slimeSword', stars: 1 }];
    old.equipment = { scavenger: [1, null, null] };
    expect(deserialize(JSON.stringify(old))!.equipment.scavenger).toEqual([null, null, null]);
    old.equipment = { scavenger: [2, null, null] };
    expect(deserialize(JSON.stringify(old))!.equipment.scavenger).toEqual([2, null, null]);
  });

  it('swaps held Adamantite and Orichalcum from saves before they traded places', () => {
    const old = JSON.parse(serialize(newGame(0)));
    old.version = 24;
    old.materials.adamantite = 50;
    old.materials.orichalcum = 7;
    const s = deserialize(JSON.stringify(old))!;
    expect(s.materials.orichalcum).toBe(50);
    expect(s.materials.adamantite).toBe(7);
    // A current save keeps them as they are.
    expect(deserialize(serialize(s))!.materials.orichalcum).toBe(50);
    expect(enemyDef('skyGolem').drops?.[0].material).toBe('orichalcum');
    expect(enemyDef('meteorGolem').drops?.[0].material).toBe('adamantite');
  });

  it('refunds evolutions and Guild Hunter skills from before the trees were redesigned, and keeps newer ones', () => {
    const old = JSON.parse(serialize(newGame(0)));
    old.version = 26;
    old.bestiary.lavaGolem.evo = { root: 1 };
    old.hunters.alchemist.skills = { root: 1, quickBrew: 3 };
    let s = deserialize(JSON.stringify(old))!;
    expect(s.bestiary.lavaGolem.evo).toEqual({});
    expect(s.hunters.alchemist.skills).toEqual({});
    // v27 -> v28: the trees were rebuilt on the Woods monsters' ones, which keep their ranks.
    old.version = 27;
    old.bestiary.greenSlime.evo = { root: 1 };
    s = deserialize(JSON.stringify(old))!;
    expect(s.bestiary.lavaGolem.evo).toEqual({});
    expect(s.bestiary.greenSlime.evo).toEqual({ root: 1 });
    expect(s.hunters.alchemist.skills).toEqual({ root: 1, quickBrew: 3 });
    old.version = 28;
    old.bestiary.treant.evo = { root: 1 };
    s = deserialize(JSON.stringify(old))!;
    expect(s.bestiary.treant.evo).toEqual({ root: 1 });
    // v29 -> v30: the Toxic Bloat (and the other new Monstrosities) moved to the Monstrosity tree, so refunded.
    expect(s.bestiary.lavaGolem.evo).toEqual({});
    old.version = 30;
    s = deserialize(JSON.stringify(old))!;
    expect(s.bestiary.lavaGolem.evo).toEqual({ root: 1 });
    expect(enemyDef('fireDrake').archetype).toBe('monstrosity');
    // v30 -> v31: the Training Wand joined the starting kit (once: a save that has it, or is past v30, gets none).
    expect(s.inventory.filter((it) => it.base === 'trainingWand')).toHaveLength(1);
    old.inventory = old.inventory.filter((it: { base: string }) => it.base !== 'trainingWand');
    old.version = 31;
    expect(deserialize(JSON.stringify(old))!.inventory.some((it) => it.base === 'trainingWand')).toBe(false);
  });

  it('migrates a stage-based save: keeps items and surviving materials', () => {
    const v3 = { version: 3, gold: 1e9, stage: 40, maxStage: 40, items: { lure: 4, whetstone: 4 }, materials: { goo: 50, bone: 20, ember: 5 }, stars: 7, stats: { totalKills: 123, deaths: 2 } };
    const s = deserialize(JSON.stringify(v3))!;
    expect(s.version).toBe(SAVE_VERSION);
    expect(s.area).toBe('forest');
    expect(s.gold).toBe(0);
    // The Monster Lure and the Whetstone are gone, and what they cost is refunded.
    expect('lure' in s.items).toBe(false);
    expect(s.materials.goo).toBeGreaterThan(50);
    expect(s.materials.bone).toBe(20);
    expect('stars' in s).toBe(false);
    expect(s.stats.totalKills).toBe(123);
    expect('deaths' in s.stats).toBe(false);
  });
});

describe('Dev progress phases (public/dev-presets.json)', () => {
  const file = 'public/dev-presets.json';
  const presets = existsSync(file) ? (JSON.parse(readFileSync(file, 'utf8')) as Record<string, unknown>) : {};
  it('every phase is an area start or end', () => {
    // (Being re-recorded: the full set of 24 is checked once the run is in.)
    const valid = AREAS.flatMap((a) => [`${a.id}-start`, `${a.id}-end`, `${a.id}-unbound`]);
    expect(Object.keys(presets).length).toBeGreaterThan(0);
    for (const k of Object.keys(presets)) expect(valid).toContain(k);
  });
  it("every phase loads: in its area, and at the end ready for (but not past) the area's Guardian", () => {
    for (const [key, raw] of Object.entries(presets)) {
      const [area, when] = key.split('-');
      const st = deserialize(JSON.stringify(raw))!;
      expect(st, key).not.toBeNull();
      const g = new Game(st);
      expect(st.area, key).toBe(area);
      expect(g.isAreaUnlocked(area as never), key).toBe(true);
      // An Unbound phase: just Unbound, after a Regression.
      if (when === 'unbound') {
        expect(g.isUnbound(area as never), key).toBe(true);
        continue;
      }
      expect(st.events[`guardian-${area}`]?.completed ?? 0, key).toBe(0);
      if (when === 'end') expect(g.guardianReady, key).toBe(true);
      // Everything worn is real gear.
      for (const who of ['main', ...HUNTERS.filter((h) => st.hunters[h.id].recruited).map((h) => h.id)] as const)
        for (const it of g.equipped(who as never)) if (it) expect(gearDef(it.base), key).toBeDefined();
    }
  });
});

describe('journal', () => {
  it('unlocks entries by their condition and tracks which are unread', async () => {
    const { JOURNAL } = await import('../src/core/journal');
    const g = new Game(newGame(0));
    const ids = (list: { id: string }[]) => list.map((e) => e.id);
    expect(ids(g.unreadJournal())).toEqual(['firstPage']);
    g.state.bestiary.greenSlime.kills = 100;
    g.state.areas.glade.unlocked = true;
    expect(ids(g.unreadJournal())).toEqual(['firstPage', 'slimeScience', 'feyGrove']);
    g.state.seen.journal.push('firstPage');
    expect(ids(g.unreadJournal())).toEqual(['slimeScience', 'feyGrove']);
    // Every entry's unlock names something that exists.
    for (const e of JOURNAL) expect(() => g.journalUnlocked(e)).not.toThrow();
  });

  it('has an entry for every Guild Hunter recruited and every area reached after the first', async () => {
    const { JOURNAL } = await import('../src/core/journal');
    const { HUNTERS, AREAS } = await import('../src/core/balance');
    const hunters = JOURNAL.flatMap((e) => (e.unlock.kind === 'hunter' ? [e.unlock.hunter] : []));
    expect([...hunters].sort()).toEqual(HUNTERS.map((h) => h.id).sort());
    const areas = JOURNAL.flatMap((e) => (e.unlock.kind === 'area' ? [e.unlock.area] : []));
    expect([...areas].sort()).toEqual(AREAS.slice(1).map((a) => a.id).sort());
    expect(new Set(JOURNAL.map((e) => e.id)).size).toBe(JOURNAL.length);
  });

  it('unlocks the Regression and Unbound entries, and keeps every unlocked entry through a Regression', async () => {
    const { JOURNAL } = await import('../src/core/journal');
    const entry = (id: string) => JOURNAL.find((e) => e.id === id)!;
    const g = new Game(newGame(0));
    g.state.areas.graveyard.unlocked = true;
    expect(g.journalUnlocked(entry('graveyard'))).toBe(true);
    expect(g.journalUnlocked(entry('regress-1'))).toBe(false);
    const g2 = new Game(regress(g.state, 1000).state);
    // The Regression locked the graveyard again, but its entry stays.
    expect(g2.isAreaUnlocked('graveyard')).toBe(false);
    expect(g2.journalUnlocked(entry('graveyard'))).toBe(true);
    expect(g2.journalUnlocked(entry('regress-1'))).toBe(true);
    expect(g2.journalUnlocked(entry('regress-5'))).toBe(false);
    g2.state.regression.runs = 5;
    expect(g2.journalUnlocked(entry('regress-5'))).toBe(true);
    // Unbound: the Woods once their node is bought; the Rift once reached as Unbound; the Time Eater once beaten there.
    expect(g2.journalUnlocked(entry('unbound-forest'))).toBe(false);
    g2.state.regression.tree['unbound-forest'] = 1;
    expect(g2.journalUnlocked(entry('unbound-forest'))).toBe(true);
    g2.state.regression.tree['unbound-rift'] = 1;
    expect(g2.journalUnlocked(entry('unbound-rift'))).toBe(false);
    g2.state.areas.rift.unlocked = true;
    expect(g2.journalUnlocked(entry('unbound-rift'))).toBe(true);
    expect(g2.journalUnlocked(entry('unbound-timeEater'))).toBe(false);
    g2.state.events['guardian-rift'].completed = 1;
    expect(g2.journalUnlocked(entry('unbound-timeEater'))).toBe(true);
  });
});

describe('gold monsters and size variety', () => {
  it('a gold monster pays 100x the gold and 100x the drop chance', async () => {
    const { GOLDEN_GOLD, GOLDEN_DROPS, artScale } = await import('../src/core/balance');
    const g = new Game(newGame(0), () => 0.5);
    const plain = g.registerKill('greenSlime', false, 'main', false);
    const gold = g.registerKill('greenSlime', false, 'main', true);
    expect(gold.gold).toBeCloseTo(plain.gold * GOLDEN_GOLD);
    // The slime's base chance is under 100%; ×100 it's guaranteed several.
    const chance = g.enemyStats('greenSlime').dropChance * GOLDEN_DROPS;
    expect(gold.amount).toBe(Math.floor(chance) + (0.5 < chance % 1 ? 1 : 0));
    expect(artScale(0, 0, 0)).toBe(0.5);
    expect(artScale(1, 1, 1)).toBe(1.5);
    expect(artScale(0.5, 0.5, 0.5)).toBe(1);
  });
});

describe('recruit gear', () => {
  it('a new recruit comes with gear that fits them, no better than yours', async () => {
    const { gearTier, slotAccepts } = await import('../src/core/balance');
    const g = rich();
    for (const m of Object.keys(g.state.materials) as Array<keyof typeof g.state.materials>) g.state.stats.matGained[m] = 1;
    g.state.events['guardian-forest'].completed = 5;
    g.state.events.slimeSwarm.completed = 5;
    // You wear a Forest Bow and a Fur Coat.
    g.state.inventory.push({ uid: 900, base: 'forestBow', stars: 1 }, { uid: 901, base: 'furCoat', stars: 1 });
    g.equip('main', 0, 900);
    g.equip('main', 1, 901);
    const before = g.state.inventory.length;
    expect(g.recruit('ranger')).toBe(true);
    const worn = g.equipped('ranger');
    const mine = Math.max(...g.equipped('main').filter(Boolean).map((it) => gearTier(gearDef(it!.base))));
    expect(worn.filter(Boolean).length).toBe(g.slotsOf('ranger').length);
    worn.forEach((it, i) => {
      expect(slotAccepts(g.slotsOf('ranger')[i], gearDef(it!.base))).toBe(true);
      // Weapon and armor match yours; with no accessory on, theirs is the lowest-tier one there is.
      if (i < 2) expect(gearTier(gearDef(it!.base))).toBeLessThanOrEqual(mine + 1e-9);
      expect(it!.stars).toBe(1);
    });
    expect(g.state.inventory.length).toBe(before + worn.length);
  });
});

it('a save with a huge inventory loads (no call-stack overflow)', () => {
  const s = startingGame(0);
  for (let i = 0; i < 200_000; i++) s.inventory.push({ uid: i + 10, base: s.inventory[0]?.base ?? 'shortBow', stars: 1 });
  const back = deserialize(serialize(s))!;
  expect(back.inventory).toHaveLength(s.inventory.length);
  expect(back.nextGearUid).toBe(200_010);
});

describe('Late minigames and the Rift Echo', () => {
  it('Overclock adds a star to everyone\'s gear, Loaded Dice doubles loot, Stardust doubles a time away', () => {
    const g = new Game(newGame(0), noCrit);
    const item = { uid: 999, base: 'shortBow' as const, stars: 2 };
    const stars = g.effStars(item, 'main');
    g.state.buffs.clockworkTower = 60;
    expect(g.effStars(item, 'main')).toBe(Math.min(MAX_EFFECTIVE_STARS, stars + 1));
    // Loaded Dice: loot twice as often, and more 2★ pieces.
    const loot = g.areaPerk('forest').loot;
    g.state.buffs.highOrLow = 60;
    expect(g.areaPerk('forest').loot).toBeCloseTo(loot * 2);
    let rolls = 0;
    const two = new Game(newGame(0), () => (rolls++ % 3 === 2 ? LOOT_TWO_STAR + BUFF_LOOT_TWO_STAR / 2 : 0));
    two.state.buffs.highOrLow = 60;
    two.state.settings.autoSalvage = [];
    two.dropLoot('forest', true);
    expect(two.state.inventory[two.state.inventory.length - 1].stars).toBe(2);
    // Stardust: a charge doubles an hour of a long time away (here 2 of 4 hours: ×1.5); a short one leaves it.
    const a = new Game(newGame(0), noCrit);
    const b = new Game(newGame(0), noCrit);
    b.state.buffs.meteorBounce = 2;
    a.state.lastSeen = b.state.lastSeen = 0;
    const ra = a.applyOffline(4 * 3600 * 1000);
    const goldB = b.state.gold;
    const rb = b.applyOffline(4 * 3600 * 1000);
    expect(rb.stardust).toBe(true);
    expect(rb.gold).toBeCloseTo(ra.gold * 1.5);
    expect(b.state.gold - goldB).toBeCloseTo(ra.gold * 1.5);
    expect(b.buffLeft('meteorBounce')).toBe(0);
    b.state.buffs.meteorBounce = 1;
    b.applyOffline(4 * 3600 * 1000 + 5 * 60 * 1000); // five minutes more
    expect(b.buffLeft('meteorBounce')).toBe(1);
  });

  it('the Rift Echo plays a new game every hour, the same for everyone, never twice running, every game each cycle', () => {
    const H = 3_600_000;
    const n = MINIGAME_IDS.length;
    expect(n).toBe(11);
    let prev = echoGameAt(0);
    for (let h = 1; h < n * 40; h++) {
      const now = h * H + 1234;
      expect(echoGameAt(now)).toBe(echoGameAt(h * H)); // the whole hour
      expect(echoGameAt(now)).not.toBe(prev);
      prev = echoGameAt(now);
    }
    for (let c = 0; c < 30; c++) expect(new Set(Array.from({ length: n }, (_, i) => echoGameAt((c * n + i) * H))).size).toBe(n);
    expect(echoChangesIn(5 * H + 600_000)).toBe(H - 600_000);
  });

  it('the Rift Echo opens after the Shadow Tide and pays double: gold, Void Rift materials, buff time and strength', () => {
    let now = 7 * 3_600_000;
    setEchoClock(() => now);
    try {
      // An hour that plays a timed-buff game.
      while (MINIGAME_BUFFS[eventDef('riftEcho').minigame!].kind !== 'timed') now += 3_600_000;
      const mg = eventDef('riftEcho').minigame!;
      const home = EVENTS.find((e) => e.minigame === mg && !e.echo)!;
      const g = new Game(newGame(0), noCrit);
      g.state.areas.rift.unlocked = true;
      expect(g.eventUnlocked('riftEcho')).toBe(false);
      g.state.events.shadowTide.completed = 1;
      expect(g.eventUnlocked('riftEcho')).toBe(true);
      const par = home.rewards!.par;
      expect(eventDef('riftEcho').rewards!.par).toBe(par);
      const plain = g.minigameReward(home.id, par);
      const echo = g.minigameReward('riftEcho', par);
      expect(echo.gold).toBeCloseTo(plain.gold * ECHO_MULT);
      // Twice the time a play adds, and double strength while that time lasts; the cap doubles too.
      const gain = g.buffGain(mg, home.id, par);
      g.finishMinigame('riftEcho', par);
      expect(g.buffLeft(mg)).toBeCloseTo(gain * ECHO_MULT);
      expect(g.buffPower(mg)).toBe(ECHO_MULT);
      for (let i = 0; i < 10; i++) g.finishMinigame('riftEcho', par * 2);
      expect(g.buffLeft(mg)).toBeCloseTo(g.buffCap(mg) * ECHO_MULT);
      g.tick(g.buffCap(mg) * ECHO_MULT - 1);
      expect(g.buffPower(mg)).toBe(ECHO_MULT);
      g.tick(2);
      expect(g.buffPower(mg)).toBe(0);
      // Its score is also that game's best.
      expect(g.state.events[home.id].best).toBe(par * 2);
      // A charge game: twice the charges.
      while (MINIGAME_BUFFS[eventDef('riftEcho').minigame!].kind !== 'charges' || eventDef('riftEcho').blessing) now += 3_600_000;
      const cm = eventDef('riftEcho').minigame!;
      const ch = EVENTS.find((e) => e.minigame === cm && !e.echo)!;
      const h = new Game(newGame(0), noCrit);
      h.finishMinigame('riftEcho', ch.rewards!.par);
      expect(h.buffLeft(cm)).toBe(h.buffGain(cm, ch.id, ch.rewards!.par) * ECHO_MULT);
      expect(h.buffLeft(cm)).toBe(MINIGAME_BUFFS[cm].per * ECHO_MULT);
    } finally {
      setEchoClock(() => Date.now());
    }
  });

  it('the new games each open with their area\'s Hunter and pay that area\'s materials', () => {
    const g = new Game(newGame(0), noCrit);
    for (const [id, area, hunter] of [['clockworkTower', 'cliffs', 'artificer'], ['highOrLow', 'fortress', 'gambler'], ['meteorBounce', 'meteors', 'spaceslime']] as const) {
      const def = eventDef(id);
      expect(def.area).toBe(area);
      expect(def.minigame).toBe(id);
      g.state.areas[area].unlocked = true;
      expect(g.eventUnlocked(id)).toBe(false);
      g.state.hunters[hunter].recruited = true;
      expect(g.eventUnlocked(id)).toBe(true);
      expect(g.minigameReward(id, def.rewards!.par).gold).toBeGreaterThan(0);
    }
  });
});

describe('Cancelling a minigame', () => {
  it('backing out before it begins gives back its energy, keeps the free play unused, and does not count it', () => {
    const g = new Game(newGame(0), noCrit);
    g.state.hunters.ranger.recruited = true;
    g.state.energy = 10;
    // The day's free play first: Cancel keeps it free.
    expect(g.wellRested).toBe(true);
    expect(g.startEvent('huntingPractice')).toBe(true);
    expect(g.wellRested).toBe(false);
    g.cancelMinigame('huntingPractice');
    expect(g.wellRested).toBe(true);
    expect(g.state.energy).toBe(10);
    expect(g.state.events.huntingPractice.runs).toBe(0);
    // The free play used, a paid one: its energy comes back.
    expect(g.startEvent('huntingPractice')).toBe(true);
    g.finishMinigame('huntingPractice', 10);
    const full = g.state.energy;
    expect(g.startEvent('huntingPractice')).toBe(true);
    expect(g.state.energy).toBeLessThan(full);
    g.cancelMinigame('huntingPractice');
    expect(g.state.energy).toBe(full);
    expect(g.state.events.huntingPractice.runs).toBe(1);
    // Once played, there's nothing to take back.
    expect(g.startEvent('huntingPractice')).toBe(true);
    g.finishMinigame('huntingPractice', 10);
    const after = g.state.energy;
    g.cancelMinigame('huntingPractice');
    expect(g.state.energy).toBe(after);
  });
});

describe('Quests', () => {
  it('dailies count only their own event (a minigame at a star or better, the Rift Echo as its game); weeklies count stars, variety and battles', () => {
    const g = new Game(newGame(0), noCrit);
    g.clock = () => new Date(2026, 9, 21, 10).getTime();
    const par = (id: string) => eventDef(id).rewards!.par;
    g.state.quests.daily = [
      { kind: 'minigame', need: 1, have: 0, event: 'icebreaker', stars: 1 },
      { kind: 'swarm', need: 1, have: 0, event: 'sporeBloom' },
      { kind: 'guardian', need: 1, have: 0, event: 'guardian-glade' },
    ];
    g.state.quests.weekly = [
      { kind: 'stars', need: 5, have: 0, stars: 2 },
      { kind: 'variety', need: 2, have: 0, stars: 1, got: [] },
      { kind: 'swarm', need: 8, have: 0 },
    ];
    g.state.quests.day = dayKeyOf(g.clock());
    g.state.quests.week = weekKeyOf(g.clock());
    // Another minigame doesn't count for the daily; it does for the weekly at 2 stars.
    g.finishMinigame('huntingPractice', par('huntingPractice'));
    expect(g.state.quests.daily[0].have).toBe(0);
    expect(g.state.quests.weekly.map((q) => q.have)).toEqual([1, 1, 0]);
    // The named one, through the Rift Echo while it plays Icebreaker.
    let now = 0;
    setEchoClock(() => now);
    try {
      while (eventDef('riftEcho').minigame !== 'icebreaker') now += 3_600_000;
      g.finishMinigame('riftEcho', Math.ceil(par('icebreaker') * 0.5));
    } finally {
      setEchoClock(() => Date.now());
    }
    expect(g.state.quests.daily[0].have).toBe(1);
    expect(g.state.quests.weekly.map((q) => q.have)).toEqual([1, 2, 0]); // 1 star: not 2; a second different game
    // The wrong swarm and Guardian count for the week only.
    g.state.events.slimeSwarm.completed = 0;
    (g as unknown as { completeEvent(id: string): void }).completeEvent('slimeSwarm');
    expect(g.state.quests.daily[1].have).toBe(0);
    expect(g.state.quests.weekly[2].have).toBe(1);
    (g as unknown as { completeEvent(id: string): void }).completeEvent('sporeBloom');
    (g as unknown as { completeEvent(id: string): void }).completeEvent('guardian-glade');
    expect(g.state.quests.daily.map((q) => q.have)).toEqual([1, 1, 1]);
    expect(questText(g.state.quests.daily[1])).toBe('Survive the Spore Bloom (Fey Grove)');
    expect(questText(g.state.quests.daily[2])).toBe('Beat the Fey Grove Guardian');
    expect(questText(g.state.quests.weekly[0])).toBe('Earn 2★ or better in minigames 5 times');
    // Saved and loaded, details kept.
    expect(deserialize(serialize(g.state))!.quests).toEqual(g.state.quests);
  });

  it('dailies hold all day and change with the date; only unlocked events are picked', () => {
    const mk = () => {
      // Every area open and slain through, and the minigames' Hunters recruited, but only the first four.
      const g = new Game(newGame(0), noCrit);
      for (const a of AREAS) Object.assign(g.state.areas[a.id], { unlocked: true, kills: 1e9 });
      for (const e of ENEMIES) g.state.bestiary[e.id].kills = 1e9;
      for (const e of EVENTS) if (e.kind === 'swarm') g.state.events[e.id].completed = 1;
      for (const id of ['ranger', 'bard', 'thief', 'puppeteer'] as const) g.state.hunters[id].recruited = true;
      return g;
    };
    const days = new Set<string>();
    for (let d = 0; d < 12; d++) {
      const t = new Date(2026, 9, 1 + d, 10).getTime();
      const a = mk();
      a.clock = () => t;
      const b = mk();
      b.clock = () => t + 3600_000;
      const ids = a.dailyQuests.map((q) => q.event);
      expect(b.dailyQuests.map((q) => q.event)).toEqual(ids); // same day, same quests
      for (const id of ids) expect(a.eventUnlocked(id!)).toBe(true);
      expect(ids.filter((id) => eventDef(id!).kind === 'minigame').length).toBe(2); // minigames and battles take turns
      expect(new Set(ids).size).toBe(3);
      days.add(ids.join());
    }
    expect(days.size).toBeGreaterThan(8); // they vary from day to day
  });
});

describe('Account stats', () => {
  const stocked = () => {
    const s = newGame(0);
    for (const m of Object.keys(s.materials) as Array<keyof typeof s.materials>) s.materials[m] = 1e6;
    return new Game(veteran(s), noCrit);
  };
  it('counts crafting, stars, refines, enchants, rerolls, salvage and Upgrades; play time and records', () => {
    const g = stocked();
    g.state.gold = 1e30;
    g.state.hunters.blacksmith.recruited = true;
    const bow = g.craftGear('cinderBow')!;
    expect(g.state.stats.gearCrafted).toBe(1);
    expect(g.upgradeGear(bow.uid)).toBe(true);
    expect(g.state.stats.starsAdded).toBe(1);
    expect(g.rollMod(bow.uid, 0, 'refine')).not.toBeNull();
    expect(g.rerollMod(bow.uid)).not.toBeNull();
    g.chooseMod(bow.uid, 0);
    expect(g.state.stats).toMatchObject({ refines: 1, rerolls: 1, enchants: 0 });
    expect(g.salvageGear(bow.uid)).toBe(true);
    expect(g.state.stats.salvaged).toBe(1);
    g.notePlay(2.5);
    expect(g.state.stats.played).toBe(2.5);
    expect(g.state.stats.bestDps).toBe(g.dps);
    expect(g.state.stats.bestGps).toBeGreaterThanOrEqual(0);
  });

  it('older saves get the new stats at zero and are dated from their run', () => {
    const old = JSON.parse(serialize(startingGame(5000))) as Record<string, unknown> & { stats: Record<string, unknown>; regression: { runStart: number } };
    old.stats = { totalKills: 9, totalGold: 1, taps: 0, escaped: 0, guardians: 0, hunterKills: {}, matGained: {} };
    old.regression.runStart = 1234;
    const s = deserialize(JSON.stringify(old), 99_999)!;
    expect(s.stats).toMatchObject({ totalKills: 9, started: 1234, played: 0, refines: 0, fastestRun: 0 });
  });
});

describe('Lilith the Haunter', () => {
  const setup = (roll: () => number) => {
    const s = newGame(0);
    for (const m of Object.keys(s.materials) as Array<keyof typeof s.materials>) s.materials[m] = 1e6;
    const g = new Game(veteran(s), roll);
    g.state.hunters.haunter.recruited = true;
    const f = new Field(g);
    const api = f as unknown as { hitWith: (...a: unknown[]) => void; tickGhosts: (dt: number) => void; tickPuddles: (dt: number) => void; damage: (...a: unknown[]) => void };
    return { g, f, api };
  };

  it('was Okrin: melee only, they/them, and an Okrin save becomes Lilith', () => {
    const def = HUNTERS.find((h) => h.id === 'haunter')!;
    expect(def).toMatchObject({ name: 'Lilith', title: 'Haunter', area: 'peaks', haunt: { decay: 0.4 } });
    expect(def.bane).toBeUndefined();
    expect(def.slots![0]).toMatchObject({ kind: 'melee' });
    expect(`${def.story} ${def.ability} ${def.short}`).not.toMatch(/\b(he|him|his|she|her)\b/i);
    const old = JSON.parse(serialize(startingGame(0))) as { hunters: Record<string, unknown>; stats: { hunterKills: Record<string, number> } };
    old.hunters.frostbreaker = { ...(old.hunters.haunter as object), recruited: true, trains: 77, skills: { root: 1, elementalBane: 2 } };
    delete old.hunters.haunter;
    old.stats.hunterKills = { frostbreaker: 123 };
    const s = deserialize(JSON.stringify(old))!;
    expect(s.hunters.haunter).toMatchObject({ recruited: true, trains: 77, skills: { root: 1, elementalBane: 2 } });
    expect(s.stats.hunterKills.haunter).toBe(123);
  });

  it('their strikes deal 40% extra Decay', () => {
    const { g, f, api } = setup(() => 0.99);
    g.equip('haunter', 0, g.craftGear('slimeSword')!.uid);
    const a = enemy({ id: 1, type: 'bat', x: 0, y: -100, hp: 1e9, maxHp: 1e9 });
    f.enemies = [a];
    api.hitWith('haunter', a, 1, 0, 0, false);
    const lilith = 1e9 - a.hp;
    g.state.hunters.lance.recruited = true;
    g.equip('lance', 0, g.craftGear('slimeSword')!.uid);
    const b = enemy({ id: 2, type: 'bat', x: 0, y: -100, hp: 1e9, maxHp: 1e9 });
    f.enemies = [b];
    api.hitWith('lance', b, 1, 0, 0, false);
    const base = (1e9 - b.hp) / g.shotDamage('lance', enemyDef('bat').archetype);
    expect(lilith / g.shotDamage('haunter', enemyDef('bat').archetype)).toBeCloseTo(base * (1 + 0.4 * typeMult('decay', 'bat') / typeMult('physical', 'bat')), 5);
  });

  it('a kill may release a ghost that flies off and haunts a spot; a death in the haunt may make another', () => {
    const { f, api } = setup(() => 0); // every roll succeeds
    const a = enemy({ id: 1, type: 'bat', x: 10, y: 20, hp: 5, maxHp: 5 });
    f.enemies = [a];
    api.damage(a, 10, false, 0, 0, 'haunter', 'physical');
    expect(f.ghosts).toHaveLength(1);
    expect(f.ghosts[0]).toMatchObject({ shooter: 'haunter', x: 10, y: 20 });
    for (let i = 0; i < 300 && f.ghosts.length; i++) api.tickGhosts(1 / 30);
    const haunt = f.puddles.find((p) => p.haunt)!;
    expect(haunt).toMatchObject({ shooter: 'haunter', dtype: 'decay' });
    expect(haunt.life).toBeCloseTo(GHOSTS.life);
    // Monsters in the haunt rot.
    const v = enemy({ id: 2, type: 'bat', x: haunt.x, y: haunt.y, hp: 1e9, maxHp: 1e9 });
    f.enemies = [v];
    api.tickPuddles(0.01);
    expect(v.hp).toBeLessThan(1e9);
    // Another Hunter's kill inside the haunt can still raise a ghost.
    const w = enemy({ id: 3, type: 'bat', x: haunt.x, y: haunt.y, hp: 5, maxHp: 5 });
    f.enemies = [w];
    api.damage(w, 10, false, 0, 0, 'main', 'physical');
    expect(f.ghosts).toHaveLength(1);
    // Never more than GHOSTS.max ghosts and haunts at once.
    for (let i = 0; i < 20; i++) api.damage(enemy({ id: 10 + i, type: 'bat', x: 0, y: 0, hp: 1, maxHp: 1 }), 10, false, 0, 0, 'haunter', 'physical');
    expect(f.ghosts.length + f.puddles.filter((p) => p.haunt).length).toBeLessThanOrEqual(GHOSTS.max);
  });
});

describe("Alias's Flurry of Knives", () => {
  const setup = (roll: () => number) => {
    const s = newGame(0);
    for (const m of Object.keys(s.materials) as Array<keyof typeof s.materials>) s.materials[m] = 1e6;
    const g = new Game(veteran(s), roll);
    g.state.hunters.thief.recruited = true;
    g.equip('thief', 0, g.craftGear('slimeSword')!.uid);
    const f = new Field(g);
    const api = f as unknown as { meleeHit: (...a: unknown[]) => void };
    return { g, f, api };
  };
  const fl = HUNTERS.find((h) => h.id === 'thief')!.flurry!;

  it('gives Alias more crit chance', () => {
    const { g } = setup(noCrit);
    g.state.hunters.lance.recruited = true;
    g.equip('lance', 0, g.craftGear('slimeSword')!.uid);
    expect(g.critChanceOf('thief') - g.critChanceOf('lance')).toBeCloseTo(fl.crit, 9);
  });

  it('a critical strike throws daggers at the monsters around it; a plain one does not', () => {
    const { f, api } = setup(noCrit);
    const a = enemy({ id: 1, type: 'bat', x: 0, y: -100, hp: 1e9, maxHp: 1e9 });
    const near = [2, 3, 4, 5, 6].map((id, i) => enemy({ id, type: 'bat', x: 40 + i * 10, y: -100, hp: 1e9, maxHp: 1e9 }));
    f.enemies = [a, ...near];
    // meleeHit rolls its own crit: noCrit never crits, so nothing is thrown.
    api.meleeHit('thief', a, 1, 0, 0, 0);
    expect(f.bullets.filter((b) => b.kind === 'dagger')).toHaveLength(0);
    // A crit (rigged via hitWith's crit argument, armed as a strike) throws a flurry, one dagger per nearby monster.
    const raw = f as unknown as { flurryArmed: boolean; flurryDepth: number; hitWith: (...a: unknown[]) => void };
    raw.flurryArmed = true;
    raw.flurryDepth = 0;
    raw.hitWith('thief', a, 1, 0, 0, true);
    const daggers = f.bullets.filter((b) => b.kind === 'dagger');
    expect(daggers).toHaveLength(fl.daggers);
    expect(daggers.every((b) => b.shooter === 'thief' && b.flurry === 1 && b.dmg === fl.damage && b.hits.includes(1))).toBe(true);
    // A dagger that crits throws the next flurry; one already at the flurry's depth throws none.
    raw.flurryArmed = true;
    raw.flurryDepth = 1;
    raw.hitWith('thief', near[0], 1, 0, 0, true);
    expect(f.bullets.filter((b) => b.flurry === 2)).toHaveLength(fl.daggers);
    raw.flurryArmed = true;
    raw.flurryDepth = fl.depth;
    raw.hitWith('thief', near[1], 1, 0, 0, true);
    expect(f.bullets.filter((b) => b.kind === 'dagger')).toHaveLength(fl.daggers * 2);
    // Splash, status and other hits aren't strikes: a crit there throws nothing.
    raw.flurryArmed = false;
    raw.flurryDepth = 0;
    raw.hitWith('thief', near[2], 1, 0, 0, true);
    expect(f.bullets.filter((b) => b.kind === 'dagger')).toHaveLength(fl.daggers * 2);
    // No cooldown: another crit straight away throws another flurry.
    raw.flurryArmed = true;
    raw.flurryDepth = 0;
    raw.hitWith('thief', near[3], 1, 0, 0, true);
    expect(f.bullets.filter((b) => b.kind === 'dagger')).toHaveLength(fl.daggers * 3);
  });

  it('counts toward his damage estimate', () => {
    const { g } = setup(noCrit);
    g.state.hunters.lance.recruited = true;
    g.equip('lance', 0, g.craftGear('slimeSword')!.uid);
    const per = (w: 'thief' | 'lance') => g.dpsOf(w) / g.shotDamage(w, 'beast');
    expect(per('thief')).toBeGreaterThan(per('lance'));
  });
});

describe('Tome summons', () => {
  it('charge through a crowd, striking every monster they pass, and a stun holds the summon back without losing it', () => {
    const s = newGame(0);
    for (const m of Object.keys(s.materials) as Array<keyof typeof s.materials>) s.materials[m] = 1e6;
    const g = new Game(veteran(s), noCrit);
    g.state.hunters = Object.fromEntries(Object.entries(g.state.hunters).map(([k, h]) => [k, { ...h, station: null }])) as typeof g.state.hunters;
    g.equip('main', 0, g.craftGear('wispTome')!.uid);
    const f = new Field(g);
    f.setView(390, 420);
    // A line of monsters held in place: a creature charging along it strikes each of them.
    for (let i = 0; i < 6; i++) f.enemies.push(enemy({ id: i + 1, x: 60 + i * 22, y: 0, hp: 1e12, maxHp: 1e12 }));
    for (let t = 0; t < 1 / g.shooterRate('main') + 3; t += 0.01) {
      f.update(0.01);
      f.drainEvents();
      for (const e of f.enemies) Object.assign(e, { x: 60 + (e.id - 1) * 22, y: 0, kx: 0, ky: 0, vx: 0, vy: 0 });
    }
    expect(f.summons.length).toBeGreaterThan(0);
    expect(f.enemies.filter((e) => e.hp < 1e12).length).toBeGreaterThanOrEqual(4);
    // A stun no longer throws away the summon's charge.
    const api = f as unknown as { fireAcc: number; stunned: boolean; stun: number };
    api.fireAcc = 0.8;
    Object.assign(f, { stun: 0.5 });
    f.update(0.01);
    expect(api.fireAcc).toBeGreaterThan(0.7);
  });

  it('a summon\'s strike knocks the monster away from the Hunter who summoned it', () => {
    const g = new Game(veteran(newGame(0)), noCrit);
    const f = new Field(g);
    f.setView(390, 420);
    const e = enemy({ id: 1, x: 80, y: -8, hp: 1e12, maxHp: 1e12 });
    const boss = enemy({ id: 2, x: 80, y: 8, hp: 1e12, maxHp: 1e12, boss: true });
    f.enemies.push(e, boss);
    f.summons.push({ who: 'main', type: 'spirit', x: 80, y: 0, life: 5, maxLife: 5, bite: 0, look: 'puppet', dash: 0, dashHit: false, own: { bites: 1.5, speed: 170, mult: 1 } });
    (f as unknown as { runSummons: (dt: number) => void }).runSummons(0.01);
    expect(e.hp).toBeLessThan(1e12);
    // Pushed out along the line from your Hunter (in the middle) through the monster.
    // (the strike itself also nudges it away from the summon, straight up here, so only the outward part is checked)
    expect(e.kx).toBeCloseTo((SUMMON_RUN.knock * 80) / Math.hypot(80, 8), 5);
    expect(e.ky).toBeLessThan(0);
    // A Guardian holds its ground.
    expect(boss.hp).toBeLessThan(1e12);
    expect(boss.kx).toBe(0);
  });

  it("a Hunter's own creatures (Deku's wolves) charge through the crowd too", () => {
    const s = newGame(0);
    const g = new Game(veteran(s), noCrit);
    g.state.hunters = Object.fromEntries(Object.entries(g.state.hunters).map(([k, h]) => [k, { ...h, station: null }])) as typeof g.state.hunters;
    g.state.hunters.druid.recruited = true;
    expect(g.station('druid', g.state.area)).toBe(true);
    const f = new Field(g);
    f.setView(390, 420);
    f.update(0);
    const druid = f.helpers.find((h) => h.id === 'druid')!;
    for (let i = 0; i < 6; i++) f.enemies.push(enemy({ id: i + 1, x: druid.x + 60 + i * 22, y: druid.y, hp: 1e12, maxHp: 1e12 }));
    f.summons.push({ who: 'druid', type: 'beast', x: druid.x, y: druid.y, life: 6, maxLife: 6, bite: 0, look: 'wolf', dash: 0, dashHit: false, own: { bites: 1.5, speed: 200, mult: 1 } });
    for (let t = 0; t < 3; t += 0.01) {
      f.update(0.01);
      f.drainEvents();
      for (const e of f.enemies) Object.assign(e, { x: druid.x + 60 + (e.id - 1) * 22, y: druid.y, kx: 0, ky: 0 });
    }
    expect(f.enemies.filter((e) => e.hp < 1e12).length).toBeGreaterThanOrEqual(4);
  });
});

describe('Evolution row gates', () => {
  it('the branches open with the root, the upper row at 10 points spent, the Legacy at 20', () => {
    const g = new Game(veteran(newGame(0)), noCrit);
    const id = 'greenSlime';
    const b = g.state.bestiary[id];
    Object.assign(b, { unlocked: true, empower: 1e6, kills: 1e12 });
    const tree = g.evoTree(id);
    const row = (r: number) => tree.filter((n) => n.row === r);
    expect(EVO_ROW_GATES).toEqual({ 1: 1, 2: 10, 3: 20 });
    expect(g.canEvolve(id, row(1)[0].id)).toBe(false); // the root first
    expect(g.evolve(id, 'root')).toBe(true);
    // Fill the branches up to 9 points: the upper row stays shut.
    const buyUntil = (nodes: typeof tree, spent: number) => {
      for (const n of nodes) while (g.evoSpent(id) < spent && g.canEvolve(id, n.id) && g.evoSpent(id) + (n.cost ?? 1) <= spent) g.evolve(id, n.id);
    };
    buyUntil(row(1), 9);
    expect(g.evoSpent(id)).toBe(9);
    for (const n of row(2)) expect(g.canEvolve(id, n.id)).toBe(false);
    buyUntil(row(1), 10);
    expect(row(2).some((n) => g.canEvolve(id, n.id))).toBe(true);
    // One upper node bought: still short of 20, so the Legacy waits.
    g.evolve(id, row(2)[1].id);
    const legacy = row(3)[0];
    expect(g.evoSpent(id)).toBeLessThan(20);
    expect(g.canEvolve(id, legacy.id)).toBe(false);
    buyUntil([...row(1), ...row(2)], 20);
    expect(g.evoSpent(id)).toBe(20);
    expect(g.canEvolve(id, legacy.id)).toBe(true);
  });
});

describe('Recovery Speed', () => {
  it('cuts the stun and lengthens the protection after it by the same share', () => {
    const g = new Game(veteran(newGame(0)), noCrit);
    const f = new Field(g);
    const api = f as unknown as { knockOut: (who: string, boss: boolean, x: number, y: number) => void; stun: number; immune: number };
    const protection = () => {
      api.knockOut('main', false, 0, 0);
      const stun = api.stun;
      for (let i = 0; i < 400 && api.stun > 0; i++) f.update(0.01);
      return { stun, immune: api.immune };
    };
    const plain = protection();
    for (let i = 0; i < 400 && api.immune > 0; i++) f.update(0.01);
    g.state.main.skills.recovery = 3; // three 5% ranks
    const cut = g.recoveryCut('main');
    expect(cut).toBeCloseTo(1 - 0.95 ** 3, 3);
    // Let the knock-out streak lapse, then stun again.
    for (let i = 0; i < 2000; i++) f.update(0.01);
    const fast = protection();
    expect(fast.stun).toBeCloseTo(plain.stun * (1 - cut), 5);
    expect(fast.immune).toBeGreaterThan(plain.immune * (1 + cut) - 0.05);
  });
});

describe('Plants leave their own drops', () => {
  it("a Toadstool dying Poisoned drops its poisonous caps; a Twiggling dying Burning still drops burning twigs", () => {
    const s = newGame(0);
    s.bestiary.toadstool.evo = { sig: 4 };
    s.bestiary.twiggling.evo = { horde2: 4 };
    const g = new Game(veteran(s), () => 0);
    expect(g.enemyStats('toadstool').fireTrail).toBeGreaterThan(0);
    const f = new Field(g);
    const api = f as unknown as { damage: (...a: unknown[]) => void };
    const cap = enemy({ id: 1, type: 'toadstool', x: 10, y: 10, hp: 5, maxHp: 5 });
    cap.poison = { dps: 1, left: 1, by: 'main', acc: 0, ticks: 2 };
    f.enemies = [cap];
    api.damage(cap, 10, false, 0, 0, 'main', 'physical');
    expect(f.puddles.find((p) => p.sticks)).toMatchObject({ look: 'spore', dtype: 'poison' });
    f.puddles = [];
    const twig = enemy({ id: 2, type: 'twiggling', x: 10, y: 10, hp: 5, maxHp: 5 });
    twig.burn = { dps: 1, left: 1, by: 'main', acc: 0, ticks: 2 };
    f.enemies = [twig];
    api.damage(twig, 10, false, 0, 0, 'main', 'physical');
    const sticks = f.puddles.find((p) => p.sticks)!;
    expect(sticks.dtype).toBe('fire');
    expect(sticks.look).toBeUndefined();
  });
});

describe('Reflex', () => {
  it('casts the tap blast by itself on the crowd: every second without a cooldown ability, never without the node', () => {
    const run = (owned: boolean) => {
      const g = new Game(newGame(0), () => 0.5);
      if (owned) g.state.regression.tree = { 'ring-4-3-out': 1 };
      const f = new Field(g);
      const e = enemy({ id: 1, x: 300, y: 300, hp: 1e9, maxHp: 1e9 });
      f.enemies.push(e);
      for (let t = 0; t < 0.5; t += 0.05) f.update(0.05);
      return 1e9 - e.hp;
    };
    expect(run(false)).toBe(0);
    expect(run(true)).toBeGreaterThan(0);
  });
});

describe('Divine Modifications', () => {
  const owned = (g: Game, ...flags: string[]) => {
    for (const n of REGRESSION_TREE) if (n.flag && flags.includes(n.flag)) g.state.regression.tree[n.id] = 1;
  };
  /** Your Hunter wearing a sword with a Divine Modification in its first slot. */
  const divineSword = (g: Game) => {
    const def = GEAR.find((d) => d.weaponClass === 'sword' && (d.slots ?? 0) > 0)!;
    const item = { uid: 900, base: def.id, stars: 1, mods: [{ kind: 'enchant' as const, id: 'divine' as const, q: 10 }] };
    g.state.inventory.push(item as never);
    g.equip('main', 0, 900);
    return item;
  };

  it('odds: none without the nodes, then 1 in 10,000 / 9,000 / 8,000, and blessings no better than 1 in 5,000', () => {
    const g = new Game(newGame(0));
    expect(g.divineChance()).toBe(0);
    owned(g, 'divine1');
    expect(g.divineChance()).toBeCloseTo(1 / 10_000);
    owned(g, 'divine2');
    expect(g.divineChance()).toBeCloseTo(1 / 9_000);
    owned(g, 'divine3');
    expect(g.divineChance()).toBeCloseTo(1 / 8_000);
    expect(g.divineChance(1)).toBeCloseTo(1 / 5_000);
    expect(g.divineChance(10)).toBeCloseTo(1 / 5_000);
    expect(divineOf(gearDef(GEAR.find((d) => d.weaponClass === 'sword')!.id))!.name).toBe('Mirror Legion');
  });

  it('a field clear slays every monster for ×10 their gold, takes 15% of a Guardian, and freezes time while it plays', () => {
    const g = new Game(newGame(0), () => 0.5);
    g.state.flags.welcome = true;
    divineSword(g);
    const f = new Field(g);
    const goldPer = g.enemyStats('greenSlime').gold * g.shooterGold('main');
    f.enemies.push(enemy({ id: 1, type: 'greenSlime', x: 200, y: 0, hp: 1e6, maxHp: 1e6 }), enemy({ id: 2, type: 'greenSlime', x: -200, y: 50, hp: 1e6, maxHp: 1e6 }));
    const gold0 = g.state.gold;
    f.update(0.016);
    expect(f.divineAct).not.toBeNull();
    expect(g.timeFrozen).toBe(true);
    expect(g.divineCd(900)).toBe(g.divineCooldown(900));
    for (let t = 0; t < DIVINE_FREEZE_SEC + 0.1; t += 0.05) f.update(0.05);
    expect(f.divineAct).toBeNull();
    expect(g.timeFrozen).toBe(false);
    expect(f.enemies.filter((e) => e.hp > 0)).toHaveLength(0);
    expect(g.state.gold - gold0).toBeCloseTo(2 * goldPer * DIVINE_PAY);
  });

  it('a Guardian loses 15% of its health (not killed outright); a held ability waits for a tap', () => {
    const g = new Game(newGame(0), () => 0.5);
    divineSword(g);
    g.toggleDivineHold(900);
    const f = new Field(g);
    const boss = enemy({ id: 1, type: 'greenSlime', boss: true, x: 200, y: 0, hp: 1000, maxHp: 1000, r: 40 });
    f.enemies.push(boss);
    for (let t = 0; t < 1; t += 0.05) f.update(0.05);
    expect(f.divineAct).toBeNull(); // held
    f.fireDivine(900);
    for (let t = 0; t < DIVINE_FREEZE_SEC + 0.2; t += 0.05) f.update(0.05);
    expect(boss.hp).toBeCloseTo(850);
  });

  it('a buff (Light armor: ×3 attack speed) and the offline clears', () => {
    const g = new Game(newGame(0), () => 0.5);
    const rate = g.shooterRate('main');
    g.addDivineBuff('rate', 3, 20);
    expect(g.shooterRate('main')).toBeCloseTo(rate * 3);
    g.tick(21);
    expect(g.shooterRate('main')).toBeCloseTo(rate);
    // Offline: a sword's Divine ability goes off every cooldown (by the piece's rarity) away, each paying as 30
    // kills ×10; what's left of its cooldown carries over (time away is capped).
    const plain = new Game(newGame(0), () => 0.5);
    const div = new Game(newGame(0), () => 0.5);
    divineSword(div);
    plain.state.lastSeen = div.state.lastSeen = 0;
    const away = 8 * 3600;
    const a = plain.applyOffline(away * 1000);
    const b = div.applyOffline(away * 1000);
    const full = div.divineCooldown(900);
    expect(b.gold).toBeGreaterThan(a.gold * 1.2);
    expect(div.divineCd(900)).toBeGreaterThan(0);
    expect(div.divineCd(900)).toBeLessThanOrEqual(full);
  });

  it('an Enchant roll can come up Divine (in one choice), never twice on a piece', () => {
    const g = new Game(newGame(0), () => 0);
    owned(g, 'divine1');
    g.state.hunters.enchantress.recruited = true;
    g.state.gold = 1e30;
    for (const m of Object.keys(g.state.materials)) g.state.materials[m as keyof typeof g.state.materials] = 1e15;
    const def = GEAR.find((d) => d.weaponClass === 'sword' && (d.slots ?? 0) >= 2)!;
    g.state.inventory.push({ uid: 901, base: def.id, stars: 1 } as never);
    const opts = g.rollMod(901, 0, 'enchant')!;
    expect(opts.filter((o) => o.kind === 'enchant' && o.id === 'divine')).toHaveLength(1);
    g.chooseMod(901, opts.findIndex((o) => o.kind === 'enchant' && o.id === 'divine'));
    const again = g.rollMod(901, 1, 'enchant')!;
    expect(again.some((o) => o.kind === 'enchant' && o.id === 'divine')).toBe(false);
  });

  it('a Divine Modification is saved with its piece', () => {
    const g = new Game(newGame(0), () => 0);
    owned(g, 'divine1');
    const item = divineSword(g);
    expect(g.divinesOf('main')).toHaveLength(1);
    const back = deserialize(serialize(g.state))!;
    expect(back.inventory.find((i) => i.uid === item.uid)!.mods![0]).toMatchObject({ kind: 'enchant', id: 'divine' });
  });
});

describe('Boss Rush and the Bound Void Rift', () => {
  const ready = () => {
    const g = new Game(newGame(0), () => 0.5);
    g.state.energy = 99;
    for (const n of REGRESSION_TREE) if (n.flag === 'bossRush' || n.id === 'unbound-rift') g.state.regression.tree[n.id] = 1;
    return g;
  };

  it('the Void Rift becomes Bound (not Unbound); Boss Rush hangs off the finale\'s middle node', () => {
    expect(regNode('unbound-rift')!.name).toBe('Bound Void Rift');
    expect(regNode('unbound-caves')!.name).toBe('Unbound Ember Mines');
    expect(regNode('ring-11-3-out')).toMatchObject({ name: 'Boss Rush', flag: 'bossRush' });
    expect(REGRESSION_LINKS.some(([a, b]) => a === 'ring-11-3' && b === 'ring-11-3-out')).toBe(true);
    const g = ready();
    g.state.area = 'rift';
    expect(g.areaStats('rift').name).toBe('Bound Void Rift');
    expect(g.boundHere).toBe(true);
  });

  it('opens only with its node, takes you to the Rift and back; Time Attack: twelve Guardians in turn, each with the Bound Time Eater\'s health', () => {
    const g = new Game(newGame(0), () => 0.5);
    expect(g.eventUnlocked('rushTimeAttack')).toBe(false);
    const r = ready();
    expect(r.eventUnlocked('rushTimeAttack')).toBe(true);
    expect(r.startEvent('rushTimeAttack')).toBe(true);
    expect(r.state.area).toBe('rift');
    expect(r.spawnRate).toBe(0);
    const f = new Field(r);
    f.update(0.05);
    const first = f.enemies.filter((e) => e.inRush);
    expect(first).toHaveLength(1);
    expect(first[0].type).toBe(r.rushGuardians[0]);
    expect(first[0].maxHp).toBe(r.guardianHpIn('rift'));
    // Each one down brings the next; all twelve down wins, with the time kept.
    for (let i = 0; i < 12; i++) {
      const boss = f.enemies.find((e) => e.inRush && e.hp > 0)!;
      expect(boss.type).toBe(r.rushGuardians[i]);
      boss.hp = 0;
      (f as unknown as { slain: (e: Enemy, s: string) => void }).slain(boss, 'main');
      f.enemies = f.enemies.filter((e) => e.hp > 0);
      r.tick(1);
      f.update(0.05);
    }
    expect(r.rush).toBeNull();
    expect(r.state.events.rushTimeAttack.completed).toBe(1);
    expect(r.state.events.rushTimeAttack.best).toBeGreaterThan(0);
    expect(r.state.area).toBe('forest'); // back home: the Rift isn't open this run
  });

  it('Guardian Assault: a new Guardian every 15 seconds; its score when time is up', () => {
    const r = ready();
    r.startEvent('rushAssault');
    const f = new Field(r);
    f.update(0.05);
    expect(f.enemies.filter((e) => e.inRush)).toHaveLength(1);
    for (let t = 0; t < 31; t += 0.5) {
      r.tick(0.5);
      f.update(0.05);
    }
    expect(f.enemies.filter((e) => e.inRush).length).toBe(3);
    const boss = f.enemies.find((e) => e.inRush)!;
    (f as unknown as { slain: (e: Enemy, s: string) => void }).slain(boss, 'main');
    for (let t = 0; t < RUSH_ASSAULT_TIME; t += 1) r.tick(1);
    expect(r.rush).toBeNull();
    expect(r.state.events.rushAssault.best).toBe(1);
    f.update(0.05);
    expect(f.enemies.some((e) => e.inRush)).toBe(false);
  });

  it('Tag Team: two different Guardians at once; both down wins', () => {
    const r = ready();
    r.startEvent('rushTagTeam');
    const f = new Field(r);
    f.update(0.05);
    const two = f.enemies.filter((e) => e.inRush);
    expect(two).toHaveLength(2);
    expect(two[0].type).not.toBe(two[1].type);
    for (const e of two) (f as unknown as { slain: (e: Enemy, s: string) => void }).slain(e, 'main');
    expect(r.rush).toBeNull();
    expect(r.state.events.rushTagTeam.completed).toBe(1);
  });
});

describe('Energy items: Recharge (5..20% faster) and Max Energy (+1..+4)', () => {
  it('the old 10/20/30% energy items come back as the gems they cost; the new ones stack to +50% and +10', () => {
    const s = newGame(0);
    const raw = JSON.parse(serialize(s));
    raw.gems = 7;
    raw.premium = ['energy1', 'energy3', 'gold1'];
    const back = deserialize(JSON.stringify(raw))!;
    expect(back.gems).toBe(7 + 150 + 500);
    expect(back.premium).toEqual(['gold1']);
    // Loaded again (saved since): nothing more.
    expect(deserialize(serialize(back))!.gems).toBe(657);
    const g = new Game(newGame(0), () => 0.5);
    expect(g.energyRegen).toBe(30 * 60);
    expect(g.energyMax).toBe(5);
    g.state.premium = ['recharge1', 'recharge2', 'recharge3', 'recharge4', 'vigor1', 'vigor2', 'vigor3', 'vigor4'];
    expect(g.energyRegen).toBeCloseTo(1200);
    expect(g.energyMax).toBe(15);
    g.state.noAds = true;
    expect(g.energyMax).toBe(30);
  });
});

describe('Divine cooldowns by rarity', () => {
  it('an hour on Very Rare gear, shorter at every rarity up, a quarter of an hour on Exalted', () => {
    expect(DIVINE_COOLDOWNS.veryRare).toBe(3600);
    expect(DIVINE_COOLDOWNS.exalted).toBe(900);
    const order = ['veryRare', 'legendary', 'exotic', 'relic', 'artifact', 'exalted'] as const;
    for (let i = 1; i < order.length; i++) expect(DIVINE_COOLDOWNS[order[i]]!).toBeLessThan(DIVINE_COOLDOWNS[order[i - 1]]!);
    expect(divineCooldownOf({ rarity: 'relic' })).toBe(25 * 60);
  });
});
