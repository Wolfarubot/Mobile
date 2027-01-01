import { txt } from './textRegistry';
import './gameTexts';
import { PRESTIGE, PRESTIGE_SETS } from './prestige';
import { JOURNAL, type JournalEntry } from './journal';
import { DEV_FLAGS } from './devFlags';
import {
  ARROW_RAIN,
  SONG_WAVE_CROWD,
  HOLY_SPEAR_CROWD,
  weaponArchetype,
  withArchetype,
  modSlotCount,
  weaponOnlyEnchant,
  PHANTOM_ARTS,
  AUTO_UNLOCK_SHARE,
  unboundAreaDef,
  isUnboundId,
  unboundId,
  type BaseMaterialId,
  type BaseGearId,
  type AreaDef,
  AUTO_TRAIN_SHARE,
  AUTO_FORGE_SHARE,
  DOOM_MULT,
  SECOND_STATION_DAMAGE,
  EXTRA_POTIONS,
  DIVINE_ODDS,
  RUSH_ASSAULT_EVERY,
  RUSH_SPOILS,
  type RushMode,
  DIVINE_BEST_ODDS,
  DIVINE_COOLDOWN,
  divineCooldownOf,
  DIVINE_PAY,
  DIVINE_FIELD_KILLS,
  divineOf,
  type DivineDef,
  type DivineStat,
  EXTRA_POTION_SEC,
  LIMITLESS_FLOOR,
  REGRESSION_TREE,
  type RegNode,
  type WeaponClass,
  type MeleeArt,
  staffSpell,
  type SpellId,
  ASCEND_LEVEL,
  ASCEND_NODE,
  ASCENDED_TREES,
  MAIN_SLOTS,
  WEAPON_CLASSES,
  weaponUptime,
  weaponHitsPerAttack,
  type WeaponClassDef,
  dropsFrom,
  GOLDEN_DROPS,
  GOLDEN_GOLD,
  GOLDEN_ODDS,
  GOLDEN_ODDS_NODES,
  GOLDEN_PER_EMPOWER_LEVEL,
  GOLDEN_MAX_MULT,
  EXPERT_BUFFS,
  EXPERT_BUFF_CAP,
  EXPERT_BUFF_PER,
  EXPERT_GILDED,
  EXPERT_HYMN_DOUBLE,
  EXPERT_CHARGES,
  EXPERT_CURTAIN,
  EXPERT_GIANT_MULT,
  EXPERT_LUCKY_CHARGES,
  EXPERT_LUCKY_FREE,
  EXPERT_TUNING,
  STARDUST_HOUR,
  RALLY_RATE,
  EMPOWER_SESSIONS_PER_LEVEL,
  rollLoot,
  enemyExtraDrops,
  lootChance,
  LOOT_TWO_STAR,
  affordableCount,
  MAIN_ASCEND_LEVEL,
  MAIN_ASCEND_NODE,
  MAIN_MAX_LEVEL,
  mainBulkCost,
  SLAYER_TREE,
  MAIN_SESSIONS_TO_ASCEND,
  MAIN_SESSIONS_AFTER_ASCEND,
  MAX_LEVEL,
  SESSIONS_AFTER_ASCEND,
  SESSIONS_TO_ASCEND,
  type Rarity,
  ENEMIES,
  enemyDrops,
  AUTO_EMPOWER_SHARES,
  REGRESSION_LINKS,
  regTreeMult,
  LOOT_ACCRUE_CAP,
  regNode,
  type RegKind,
  ENERGY_AD,
  ENERGY_ADS_PER_DAY,
  ENERGY_MAX_NO_ADS,
  DAILY_QUEST_COUNT,
  DAILY_MINIGAME_STARS,
  DAILY_KILLS,
  WEEKLY_QUESTS,
  WEEKLY_QUEST_COUNT,
  WEEKLY_KILLS,
  WEEKLY_DAILIES,
  GEMS_DAILY,
  GEMS_WEEKLY,
  GEMS_CHECKIN,
  type Quest,
  PREMIUM_ITEMS,
  premiumItem,
  areaWalkMult,
  BOOST_IDS,
  BOOST_MAX_SEC,
  BOOST_TIERS,
  type BoostId,
  SHOP_DAILY_ITEMS,
  MERCHANT_AMOUNT,
  MERCHANT_DAILY,
  MERCHANT_GEMS,
  MERCHANT_MATERIALS,
  type PremiumId,
  type PremiumItem,
  type QuestKind,
  BUFF_CRIT,
  BUFF_CRIT_DMG,
  BUFF_ENCORE,
  RIFT_QUICKEN_STEP,
  BUFF_GOLD,
  BUFF_ALLURE,
  BUFF_KEEN_EYE,
  BUFF_OVERCLOCK,
  BUFF_LOOT,
  BUFF_LOOT_TWO_STAR,
  STARDUST_MIN_AWAY,
  ECHO_MULT,
  EXPERT_MULT,
  homeEvent,
  MINIGAME_BUFFS,
  minigameStars,
  parOf,
  songDef,
  type SongId,
  type MinigameId,
  ENERGY_MAX,
  ENERGY_REGEN,
  eventEnergyCost,
  IDLE_ENERGY_HOLD,
  SWARM_ENERGY,
  MINIGAME_ENERGY,
  SWARM_AWAY,
  MINIGAME_AWAY,
  EMPOWER_UNLOCK_KILLS,
  empowerMult,
  hpHold,
  EMPOWER_GROWTH,
  MAX_EMPOWER_SESSIONS,
  monsterLevel,
  empowerBaseCost,
  MONSTER_EVO_TREES,
  EVO_ROW_GATES,
  potionValue,
  evoNode,
  type EvoNode,
  type EvoStat,
  STATUS_MODEL,
  GUARDIAN_ENEMY,
  typeMult,
  type DamageType,
  type TapAbilityId,
  tapAbilityDef,
  slotAccepts,
  gearTier,
  GEAR,
  WEAPON_KINDS,
  BONUS_SLOTS,
  OFFHAND_RATE,
  GROUP_DAMAGE,
  weaponGroup,
  areaDef,
  areaEnemies,
  AREAS,
  TOTEM_MAX_SEC,
  TOTEM_WIN_SEC,
  totemId,
  BASE_CRIT_CHANCE,
  BASE_DROP_CHANCE,
  BASE_FIRE_RATE,
  BOSS_MATERIAL_DROP,
  CHEKHOV,
  DEFAULT_SLOTS,
  BOSS_STUN_TIME,
  bulkCost,
  CRIT_MULT,
  enemyDef,
  eventDef,
  type EventDef,
  EVENTS,
  enemyUnlockCost,
  MAX_STARS,
  modPerfect,
  itemMaxStars,
  GEAR_STUN_CAP,
  gearCost,
  gearStarPower,
  AOE_PER_LEVEL,
  MAX_EFFECTIVE_STARS,
  MOD_QUALITY_STEPS,
  MOD_CHOICES,
  REFINES,
  WEAPON_ONLY_REFINES,
  ENCHANTS,
  enchantTierHit,
  type EnchantDef,
  type EnchantId,
  modCost,
  modGold,
  gearUpgradeGold,
  modValue,
  modPower,
  type RefineStat,
  gearTypes,
  gearDef,
  gearStats,
  gearTotals,
  type GearDef,
  type PrestigeBonus,
  type PrestigeSpecial,
  type PrestigeFeat,
  type PrestigeFeatKind,
  WORN_FEATS,
  gearTypeKey,
  type GearEffect,
  type SummonType,
  SUMMON_ARCHETYPE,
  GUARDIAN_GOLD_MULT,
  MINIGAME_INCOME,
  MINIGAME_INCOME_NEW,
  GUARD_RECHARGE,
  GUARDIAN_TIME,
  HELPER_FIRE_RATE,
  helperBulkCost,
  helperMaxAffordable,
  helperTrainCost,
  levelFromTrains,
  hunterDef,
  HUNTERS,
  itemCost,
  itemDef,
  rowGates,
  isGolem,
  GOLEM_DROPS,
  GOLEM_SPAWN,
  MAIN_RANGE,
  maxAffordable,
  nextAreaOf,
  OFFLINE_BASE_SEC,
  OFFLINE_EFFICIENCY,
  offlineRamp,
  SAMPLE_MIN_SECONDS,
  OFFLINE_POTIONS,
  OFFLINE_POTION_SEC,
  powerDamage,
  UNARMED_HIT,
  weaponHit,
  SALVAGE_REFUND,
  STATION_CAPACITY,
  STATION_EFFICIENCY,
  STUN_IMMUNITY,
  STUN_TIME,
  SKILL_RECOVERY,
  TAP_DAMAGE_MULT,
  TAP_RADIUS,
  type AreaId,
  type Archetype,
  type EnemyId,
  type GearId,
  type GearStat,
  type HunterId,
  type ItemId,
  type ItemDef,
  type MaterialId,
  type SlotDef,
  SKILL_TREES,
  type SkillNode,
  type TreeStat,
  TREE_STATS,
  TWIN_POWER,
  TURRET,
  SWARM_SPAWN,
  timeEaterGrowth,
  HAMMER_AREA_SHARE,
  TAP_PACE_REF,
  lootPool,
  materialSources,
  gearArea,
  unboundBase,
  LOOT_UNCRAFTED_SHARE,
  LOOT_CURRENT_SHARE,
  enemyUnlockKills,
  OLD_RIVALS_SHARE,
  UNSTEADY_MASTERY,
  UNLOCK_SPAWN_BONUS,
  pieceDef,
  attunable,
  ATTUNEMENTS,
  attunementDef,
  MAX_ATTUNEMENTS,
} from './balance';
import { EarningsLog, markEarnings } from './earnings';
import { capAway, type OfflineResult } from './offline';
import { invest, runWorth, unboundKit, shardsNow, type RunWorth } from './regression';
import { type BuyAmount, type GameState, type GearItem, type GearMod, type PendingMod, type Training, type Wearer } from './state';

/** A piece's enchantments and refinements: its built-in effects first, then what's in its modifier slots. */
export function allMods(item: GearItem): Array<GearMod | null> {
  const def = gearDef(item.base);
  return [...(def.builtIn ?? []).map((b): GearMod => ({ kind: 'enchant', id: b.id, q: b.q, p: b.p })), ...(item.mods ?? [])];
}

export type GameEvent =
  | { type: 'prestige'; gear: GearId }
  /** Every part of a piece's feat is done: it can be Prestiged (for its cost). */
  | { type: 'prestigeReady'; gear: GearId }
  | { type: 'travel' }
  /** A Totem raised, or down again: taken down, or its charge spent (`spent`). */
  | { type: 'totem'; area: AreaId; up: boolean; spent?: boolean }
  /** A Guardian beaten charged its area's Totem. */
  | { type: 'totemCharged'; area: AreaId }
  | { type: 'guardianChallenge' }
  | { type: 'guardianFail' }
  | { type: 'areaUnlocked'; area: AreaId }
  | { type: 'unlock'; enemy: EnemyId }
  | { type: 'recruit'; hunter: HunterId }
  | { type: 'eventStart'; event: string }
  /** Daydreams spent waiting energy on a minigame's buff (as if played at par). */
  | { type: 'daydream'; event: string }
  /** A swarm survived paid `away` seconds of its area's offline gains. */
  | { type: 'swarmPaid'; event: string; away: number; gold: number; materials: Partial<Record<MaterialId, number>> }
  | { type: 'eventEnd'; event: string }
  | { type: 'eventComplete'; event: string }
  /** The last area's Guardian (the Time Eater) fell: the Void Rift is conquered. */
  | { type: 'finalGuardian'; slain: boolean }
  /** The Time Release was crafted: Regression is open. */
  | { type: 'regressionUnlocked' }
  /** A monster dropped a piece of gear (auto-salvaged into materials if its rarity is set to). */
  | { type: 'loot'; gear: GearId; stars: number; salvaged: boolean }
  /** Materials a kill on the field dropped (for the battlefield's pick-up pop-ups). */
  | { type: 'gains'; materials: Partial<Record<MaterialId, number>> }
  /** A finished minigame play or Boss Rush, for the leaderboards: its score (a time in seconds, for a timed rush). */
  | { type: 'score'; event: string; expert: boolean; score: number; /** The Pixie Serenade's song. */ song?: SongId };

/** Wilhelm's two weapon slots: 'long' is his primary weapon, 'short' the secondary he fires while it reloads. */
/** Which of a Hunter's skill trees: their first, or the one they grow after ascending. */
export type TreeKind = 'base' | 'ascended';

/** Which weapon: the primary ('long'), Wilhelm's secondary ('short'), or an Ascended Hunter's off-hand ('off'). */
export type GearMode = 'long' | 'short' | 'off';

/** Who fired a shot: your main Hunter or one of the recruited Hunters. */
export type Shooter = 'main' | HunterId;

export interface Purchase {
  count: number;
  cost: number;
}

/** What a minigame play paid: `away` seconds of offline gains (with their materials), or just gold. */
export interface MinigamePay {
  gold: number;
  away?: number;
  materials?: Partial<Record<MaterialId, number>>;
  /** Wilhelm's Hunt is waiting for its Guardian to be picked. */
  hunt?: boolean;
}

export interface KillReward {
  gold: number;
  material: MaterialId | null;
  amount: number;
  /** Ted's Double or Nothing, when it came up on this kill. */
  luck?: 'double' | 'bust';
}

/** Live stats for one enemy type. */
export interface EnemyStats {
  id: EnemyId;
  archetype: Archetype;
  hp: number;
  speed: number;
  gold: number;
  spawnRate: number;
  dropChance: number;
  material: MaterialId;
  /** Evolutions with their own behaviour on the battlefield (0: none). Chance a slain one splits in two. */
  split: number;
  /** Chance one that dies Burning leaves burning sticks behind. */
  fireTrail: number;
  /** Lunges at Hunters who come close. */
  lunge: boolean;
  /** Chance a slain one rises again (once, at half HP). */
  rise: number;
  /** Chance a slain one bursts, hurting the monsters around it. */
  burst: number;
}

/** Expected per-second yield of a group of Hunters farming an area. */
export interface FarmRates {
  kills: Partial<Record<EnemyId, number>>;
  killsTotal: number;
  gold: number;
  materials: Partial<Record<MaterialId, number>>;
  /** Times per second each Hunter gets stunned by monsters slipping through. */
  stuns: Partial<Record<Shooter, number>>;
  /** Fraction of the time each Hunter spends stunned (0..1). */
  stunned: Partial<Record<Shooter, number>>;
  /** Each Hunter's share of the kills (by damage dealt). */
  share: Partial<Record<Shooter, number>>;
}

/** Seconds of the battlefield the live DPS and gold meters average over, and the fewest before they show. */
/** Stationed groups' background farming: paid out this often (s); at most this many areas' rates worked out again a frame. */
const STATION_STEP = 0.5;
/** Time made up at once (Game.catchUp) moves on this many seconds at a time. */
const CATCH_UP_STEP = 5;
/** Goes up when samples are measured differently, so the ones in saves are measured again (2: gold counted from 0; 3: monsters' own new drops; 4: weaker gravity wells; 5: wells hold their monster, no merging). */
const SAMPLE_VERSION = 5;
const STATION_RECALCS = 2;
/** The minigame buffs that run on time (they scale farming rates while on). */
const TIMED_BUFFS = (Object.keys(MINIGAME_BUFFS) as MinigameId[]).filter((id) => MINIGAME_BUFFS[id].kind === 'timed');
const LIVE_WINDOW = 10;
const LIVE_MIN = 3;

/** The node to put the next point into: of those `can` allows, the one with the fewest ranks, first in `order` among equals. */
function evenPick<N>(order: N[], can: (node: N) => boolean, rank: (node: N) => number): N | undefined {
  let best: N | undefined;
  let low = Infinity;
  for (const node of order) {
    if (!can(node)) continue;
    const r = rank(node);
    if (r < low) {
      low = r;
      best = node;
    }
  }
  return best;
}

/**
 * The economy and progression rules. Positions, bullets and collisions live in
 * Field; Field reports kills/escapes here and reads combat stats from here.
 * Hunters stationed in areas you're not looking at farm here, analytically.
 */
/** An area's droppable loot (see Game.lootPools): kinds crafted before and new ones, each by tier. */
type LootSide = { all: GearDef[]; current: GearDef[]; older: GearDef[] };
type LootPools = { crafted: LootSide; fresh: LootSide };

export class Game {
  state: GameState;
  /** A Guardian challenge is in progress (the Field spawns it). */
  guardianActive = false;
  /** The Guardian is on the field (its timer is running). */
  bossAlive = false;
  bossTimer = 0;
  /** A timed event (e.g. Slime Swarm) running in the current area. */
  activeEvent: { id: string; left: number } | null = null;
  /**
   * Boss Rush running: its event and mode, seconds into it (not while time is frozen), and how many Guardians have
   * come out and been brought down.
   */
  rush: { id: string; mode: RushMode; t: number; out: number; down: number; from: AreaId } | null = null;
  /** Fractional kills/drops accumulated by stationed Hunters, per area+enemy. */
  private farmAcc = new Map<string, number>();
  /** Stationed Hunters' farm rates, refreshed about once a second (the model iterates, so don't redo it every frame). */
  private aoeCache = new Map<Shooter, { key: string; v: number }>();
  private stationRates = new Map<AreaId, { key: string; rates: FarmRates; pending: number }>();
  /** The wall clock (ms), for daily and weekly resets; tests set their own. */
  clock: () => number = () => Date.now();
  private questAge = 0;
  /** While true, timed buffs count as off (for working out how much they add to farming rates). */
  private noBuffs = false;
  /** While true, Alluring Hymn counts as off (to check it never lowers background farming). */
  private noHymn = false;
  /** goldPerSecond's last measure, and seconds since. */
  private goldRate: number | null = null;
  private goldRateAge = 0;
  /** Damage each Hunter has dealt on this game's battlefield (the background samples read it from their copies). */
  readonly dealt = new Map<Shooter, number>();
  /**
   * What the battlefield in view is actually doing: damage per Hunter and gold from kills, in one-second buckets
   * over the last LIVE_WINDOW seconds (started over when the area changes).
   */
  private live = { area: '' as string, t: 0, dmg: new Map<Shooter, number>(), gold: 0, past: [] as Array<{ dmg: Map<Shooter, number>; gold: number }> };
  private listeners: Array<(e: GameEvent) => void> = [];
  rng: () => number;
  /**
   * Derived stats remembered for one battlefield frame (see withFrameCache): monster stats, the spawn roster, gear and
   * evolution totals, area perks and which loot can drop. Off (null) outside a frame, so menus always see fresh numbers.
   */
  private frameCache = new Map<string, Map<unknown, unknown>>();
  private caching = false;
  /** Each area's loot pools (see lootPools), with what they were worked out from. */
  private lootCache = new Map<AreaId, { sig: string; pools: LootPools | null }>();

  constructor(state: GameState, rng: () => number = Math.random) {
    this.state = state;
    this.rng = rng;
    // Evolution trees change (the Skill Trees editor): ranks past a node's new max, or in a node that's gone, are
    // given back as points.
    for (const [id, b] of Object.entries(state.bestiary) as [EnemyId, GameState['bestiary'][EnemyId]][]) {
      const tree = MONSTER_EVO_TREES[id];
      if (!tree) continue;
      for (const [node, rank] of Object.entries(b.evo)) {
        const n = tree.find((x) => x.id === node);
        if (!n) delete b.evo[node];
        else if (rank > n.maxRank) b.evo[node] = n.maxRank;
      }
    }
    // The level curve changed (no restart after ascending): a Hunter now below the points they've spent gets their
    // ascended tree's points back to spend again (and, should that not be enough, their first tree's, Ascend kept).
    for (const who of ['main', ...HUNTERS.map((h) => h.id)] as Wearer[]) {
      const t = this.training(who);
      if (this.skillPoints(who) >= 0) continue;
      t.skills2 = {};
      if (this.skillPoints(who) < 0) t.skills = t.skills.ascend ? { ascend: t.skills.ascend } : {};
    }
    // Gear that no longer fits its slot (shields became accessories): moved to the wearer's free accessory slot,
    // or taken off.
    for (const [who, uids] of Object.entries(state.equipment) as [Wearer, Array<number | null>][]) {
      const slots = this.slotsOf(who);
      uids.forEach((uid, i) => {
        const item = uid != null ? state.inventory.find((it) => it.uid === uid) : undefined;
        if (!item || !slots[i] || slotAccepts(slots[i], gearDef(item.base))) return;
        uids[i] = null;
        const free = slots.findIndex((sl, j) => uids[j] == null && slotAccepts(sl, gearDef(item.base)));
        if (free >= 0) uids[free] = uid;
      });
    }
  }

  on(fn: (e: GameEvent) => void): void {
    this.listeners.push(fn);
  }

  private emit(e: GameEvent): void {
    for (const fn of this.listeners) fn(e);
  }


  /** Seconds away that count in full toward offline progress: 4 hours, 2 more an Energy Potion, 1 more an Elixir. */
  offlineCapSec(): number {
    return (
      OFFLINE_BASE_SEC +
      OFFLINE_POTIONS.filter((id) => this.state.items[id] > 0).length * OFFLINE_POTION_SEC +
      EXTRA_POTIONS.filter((id) => this.state.items[id] > 0).length * EXTRA_POTION_SEC
    );
  }

  /** Limitless Slumber: offline time isn't cut off at the cap, it fades (see offlineSeconds). */
  get offlineLimitless(): boolean {
    return this.hasRegFlag('limitlessOffline');
  }

  // ---- Combat stats (read by Field every frame) ----

  /**
   * Your main Hunter's damage per hit: their weapon's base damage (the starting Training Sword: 1), multiplied
   * by training, skills and the % damage on their armor and accessory.
   */
  get damage(): number {
    return this.weaponHitOf('main') * powerDamage(this.state.main.trains) * this.skillDamageMult('main') * (1 + this.gear('main').damage) * this.premiumMult('damage') * this.regMult('damage') * this.divineMult('damage');
  }

  /** Base damage per hit of the weapon a Hunter holds (UNARMED_HIT without one). */
  weaponHitOf(who: Shooter, mode: GearMode = 'long'): number {
    return this.memo2('weaponHit', who, mode, () => {
      const i = this.weaponSlot(who, mode);
      const item = i >= 0 ? this.equipped(who)[i] : null;
      const def = item ? gearDef(item.base) : null;
      return def?.weaponClass ? weaponHit(def, this.effStars(item!, who)) : UNARMED_HIT;
    });
  }

  get fireRate(): number {
    return BASE_FIRE_RATE * this.skillRateMult('main') * (1 + this.gear('main').rate) * this.inspireFor('main');
  }

  /**
   * Attack-rate multiplier from a Bard's song: Ba'al speeds up every other Hunter fighting in the same area
   * (you count wherever you are; Guild Hunters where they're stationed).
   */
  inspireFor(who: Shooter): number {
    const where = who === 'main' ? this.state.area : this.state.hunters[who].station;
    if (!where) return 1;
    let m = 1;
    for (const h of HUNTERS)
      if (h.inspire && h.id !== who && this.state.hunters[h.id].recruited && this.state.hunters[h.id].station === where) m *= 1 + h.inspire + this.tree(h.id).inspire;
    return m;
  }

  /**
   * Gear abilities (accessories, rarer armor) have their own base damage: this is what a Hunter's bonuses
   * multiply it by (training, skills, % damage, Guild Hunters' bane), everything their
   * weapon's own damage would get except the weapon itself.
   */
  abilityMult(who: Shooter, archetype?: Archetype): number {
    return this.memo2('abilityMult', who, archetype, () => this.abilityMultNow(who, archetype));
  }
  private abilityMultNow(who: Shooter, archetype?: Archetype): number {
    return (this.shotDamage(who, archetype) / Math.max(1e-9, this.weaponHitOf(who))) * (1 + this.abilityPower(who));
  }

  /**
   * Damage multiplier for a Hunter's summons of a type: Deku's Beasts and Theon's Constructs, and every bonus the
   * Hunter has against that kind of monster (their bane, their gear's and its Bane enchantments) also counts for
   * their summons of that kind (undead bonus damage, harder-biting undead). Spirits aren't a kind of monster.
   */
  summonMult(who: Shooter, type: SummonType): number {
    const b = who === 'main' ? undefined : hunterDef(who).summonBonus;
    const arch = SUMMON_ARCHETYPE[type];
    return (b && b.type === type ? b.mult : 1) * (arch ? this.baneMult(who, arch) : 1);
  }

  /** A Hunter's whole bonus against a kind of monster, as a multiplier: their own bane (and tree), and their gear's. */
  baneMult(who: Shooter, archetype: Archetype): number {
    const def = who === 'main' ? null : hunterDef(who);
    const own = def?.bane && def.bane.archetype === archetype ? def.bane.mult + this.tree(who).bane : 1;
    return own * (1 + this.gearBane(who, archetype));
  }

  /** The pieces a Hunter wears that have a special effect, with their stars. */
  /** Where a Hunter is fighting: your Hunter in your area, a Guild Hunter where they're stationed (null: nowhere). */
  areaOfHunter(who: Shooter): AreaId | null {
    return who === 'main' ? this.state.area : this.state.hunters[who].recruited ? this.state.hunters[who].station : null;
  }

  /** Extra stars on a Hunter's gear from an Artificer (Reginald) fighting in the same area. */
  tinkerFor(who: Shooter): number {
    const at = this.areaOfHunter(who);
    if (!at) return 0;
    let n = 0;
    for (const h of HUNTERS) if (h.tinker && this.state.hunters[h.id].recruited && this.state.hunters[h.id].station === at) n += h.tinker;
    return n;
  }

  /** The stars a piece works at for this wearer: its own, plus an Artificer's touch (up to one past 5★). */
  effStars(item: GearItem, who: Shooter): number {
    return Math.min(MAX_EFFECTIVE_STARS, item.stars + this.tinkerFor(who) + BUFF_OVERCLOCK * this.buffPower('clockworkTower'));
  }

  gearEffects(who: Shooter): Array<{ uid: number; def: GearDef; effect: GearEffect; stars: number }> {
    const out: Array<{ uid: number; def: GearDef; effect: GearEffect; stars: number }> = [];
    for (const item of this.equipped(who)) {
      const def = item ? gearDef(item.base) : null;
      if (!item || !def) continue;
      if (def.effect) out.push({ uid: item.uid, def, effect: def.effect, stars: this.effStars(item, who) });
      // Armor's own ability (a Robe's Pulse, Heavy armor's Thorns).
      if (def.identity) out.push({ uid: -(item.uid * 8 + 7), def, effect: def.identity, stars: this.effStars(item, who) });
      // Enchanted armor specials (Thorns, Evasion, Shield Burst): their rolled chance, and damage from their
      // rolled power × the piece's area.
      allMods(item).forEach((m, slot) => {
        const en = m?.kind === 'enchant' ? ENCHANTS[m.id] : null;
        if (!m || !en?.effect) return;
        const chance = modValue(m, def);
        const effect = (en.effect.kind === 'evade' ? { ...en.effect, chance } : 'base' in en.effect ? { ...en.effect, chance, base: modPower(m, def) * enchantTierHit(def) } : en.effect) as GearEffect;
        out.push({ uid: -(item.uid * 8 + slot + 1), def: { ...def, icon: en.icon, name: `${en.name} (${def.name})` }, effect, stars: 1 });
      });
    }
    return out;
  }

  /** The enchantments on a piece, with their rolled chance (`v`) and power (`p`), and the piece they're on. */
  private enchantsOf(item: GearItem | null): Array<{ en: EnchantDef; v: number; p: number; def: GearDef }> {
    if (!item) return [];
    return this.memo('enchants', item.uid, () => this.enchantsNow(item));
  }

  private enchantsNow(item: GearItem): Array<{ en: EnchantDef; v: number; p: number; def: GearDef }> {
    const def = gearDef(item.base);
    return allMods(item).flatMap((m) => (m?.kind === 'enchant' ? [{ en: ENCHANTS[m.id], v: modValue(m, def), p: modPower(m, def), def }] : []));
  }

  /** Pieces a Hunter wears that aren't weapons (their armor and accessories). */
  private wornNonWeapons(who: Shooter): GearItem[] {
    return this.equipped(who).filter((it): it is GearItem => !!it && !WEAPON_KINDS.includes(gearDef(it.base).kind));
  }

  /**
   * Enchantments that act on a Hunter's weapon (infusions, Potency, Fireburst): the weapon's own, and any on
   * their accessories (which can carry weapon enchantments for whatever weapon the wearer holds).
   */
  private weaponEnchants(who: Shooter, mode: GearMode = 'long'): Array<{ en: EnchantDef; v: number; p: number; def: GearDef }> {
    return this.memo2('weaponEnchants', who, mode, () => [this.weaponItem(who, mode), ...this.wornNonWeapons(who)].flatMap((it) => this.enchantsOf(it)));
  }

  /** Fireburst (on the weapon or an accessory): each kill has `chance` to burst for this much base damage around it. */
  killBurst(who: Shooter): { base: number; radius: number; damageType: DamageType; chance: number } | null {
    return this.memo('killBurst', who, () => this.killBurstNow(who));
  }
  private killBurstNow(who: Shooter): { base: number; radius: number; damageType: DamageType; chance: number } | null {
    const e = this.weaponEnchants(who).find(({ en }) => en.onKill);
    return e?.en.onKill ? { ...e.en.onKill, chance: e.v, base: e.p * enchantTierHit(e.def) } : null;
  }

  /** A Hunter's melee arts (enchantments on their melee weapon): each with its chance and power (× a hit). */
  meleeArts(who: Shooter, mode: GearMode = 'long'): Array<{ art: MeleeArt; chance: number; power: number }> {
    const item = this.weaponItem(who, mode);
    if (!item) return [];
    return this.enchantsOf(item).flatMap(({ en, v, p }) => (en.melee ? [{ art: en.melee, chance: v, power: p }] : []));
  }

  /** Phantom arts built into a Hunter's accessories (Phantom Spear, Phantom Glaive, Spectral Dagger), with the weapon each strikes as. */
  accessoryArts(who: Shooter): Array<{ art: MeleeArt; chance: number; power: number; cls: WeaponClass }> {
    return this.wornNonWeapons(who)
      .flatMap((it) => this.enchantsOf(it))
      .flatMap(({ en, v, p }) => (en.melee && PHANTOM_ARTS[en.melee] ? [{ art: en.melee, chance: v, power: p, cls: PHANTOM_ARTS[en.melee]! }] : []));
  }

  /** Enchantments set off by a Hunter's attacks (Thunder Call, the pulses), from anything they wear. */
  attackEnchants(who: Shooter): Array<{ effect: GearEffect; chance: number }> {
    const out: Array<{ effect: GearEffect; chance: number }> = [];
    for (const item of this.equipped(who))
      if (item)
        for (const { en, v, p } of this.enchantsOf(item))
          if (en.onAttack && 'base' in en.onAttack) out.push({ chance: v, effect: { ...en.onAttack, base: p * enchantTierHit(gearDef(item.base)) } as GearEffect });
    return out;
  }

  /**
   * Status chance of one damage type of a Hunter's hits: an infused type uses its infusion's rolled chance,
   * the weapon's own types its own; Potency adds to both.
   */
  procFor(who: Shooter, t: DamageType, mode: GearMode = 'long', special = false): number {
    if (special) return this.procOf(who, mode, true);
    const item = this.weaponItem(who, mode);
    const own = item ? gearTypes(pieceDef(item)) : [];
    const inf = this.weaponEnchants(who, mode).find(({ en }) => en.infuse === t && !own.includes(t));
    if (!inf) return this.procOf(who, mode);
    const potency = item ? this.weaponEnchants(who, mode).reduce((sum, { en, v }) => sum + (en.potency ? v : 0), 0) : 0;
    return Math.min(1, inf.v + potency + this.gear(who).statusChance);
  }

  /** Damage of a tap blast (Tap Power nodes, and the equipped tap ability). */
  get tapDamage(): number {
    const ab = this.tapAbility;
    return this.damage * this.tapPace * TAP_DAMAGE_MULT * (1 + this.tree('main').tapPower) * (ab ? tapAbilityDef(ab).damage : 1);
  }

  /**
   * How a tap's damage follows your weapon's pace: its hit times how many hits it lands a second (its class's rate,
   * reloads and volleys; not your attack speed bonuses), against TAP_PACE_REF. Every class deals about the same
   * damage a second, so a slow, heavy hammer or rifle no longer taps several times harder than a quick repeater.
   */
  get tapPace(): number {
    return this.weaponPace('main');
  }

  /**
   * A weapon's pace: how many hits its class lands a second (its rate, reloads and volleys; not attack speed
   * bonuses), against TAP_PACE_REF. Anything that runs on its own timer but strikes for the weapon's hit (a tap, a
   * Guild Hunter's special, Reginald's turret) takes it, so a slow, heavy weapon (a hammer, a rifle) whose every hit
   * is huge doesn't make it hit several times harder than a quick one: every class deals about the same a second.
   */
  weaponPace(who: Shooter, mode?: GearMode): number {
    const cls = this.weaponClassOf(who, mode);
    return cls ? (cls.rate * weaponUptime(cls) * weaponHitsPerAttack(cls)) / TAP_PACE_REF : 1;
  }

  /** The tap ability your Hunter has equipped, if it's still unlocked. */
  get tapAbility(): TapAbilityId | null {
    const id = this.state.main.tapAbility;
    return id && this.tapAbilityUnlocked(id) ? id : null;
  }

  /** A tap ability is unlocked by learning its node in your Hunter's skill tree. */
  tapAbilityUnlocked(id: TapAbilityId): boolean {
    const node = SKILL_TREES.main.find((n) => n.ability === id);
    if (node) return this.skill('main', node.id) > 0;
    // The stronger ones are in your Ascended tree.
    const asc = SLAYER_TREE.find((n) => n.ability === id);
    return !!asc && this.skill('main', asc.id, 'ascended') > 0;
  }

  /** Equips a tap ability (null = a plain blast in your weapon's damage type). */
  setTapAbility(id: TapAbilityId | null): boolean {
    if (id && !this.tapAbilityUnlocked(id)) return false;
    if (id) this.state.main.tapAbility = id;
    else delete this.state.main.tapAbility;
    return true;
  }

  /** The damage type of a tap blast: the equipped ability's element, else your weapon's. */
  get tapDamageType(): DamageType {
    const ab = this.tapAbility;
    return ab ? tapAbilityDef(ab).damageType : this.damageTypeOf('main');
  }

  /** Radius of a tap blast in world units (Tap Size nodes). */
  get tapRadius(): number {
    return TAP_RADIUS * (1 + this.tree('main').tapSize);
  }

  private skillDamageMult(who: Wearer): number {
    return 1 + this.tree(who).damage;
  }

  private skillRateMult(who: Wearer): number {
    return 1 + this.tree(who).rate;
  }

  /** tree()'s last answer per Hunter, kept while their skill ranks are unchanged. */
  private treeCache = new Map<Wearer, { key: string; out: Record<TreeStat, number> }>();

  /** Everything a Hunter's learned skill-tree nodes add up to (it's asked for on every hit: checked once a frame). */
  tree(who: Wearer): Record<TreeStat, number> {
    return this.memo('tree', who, () => this.treeNow(who));
  }

  private treeNow(who: Wearer): Record<TreeStat, number> {
    const t = this.training(who);
    let key = this.ascended(who) ? 'A' : 'B';
    for (const id in t.skills) key += `${id}${t.skills[id]},`;
    if (t.skills2) for (const id in t.skills2) key += `.${id}${t.skills2[id]},`;
    const hit = this.treeCache.get(who);
    if (hit && hit.key === key) return hit.out;
    const out = this.computeTree(who);
    this.treeCache.set(who, { key, out });
    return out;
  }

  private computeTree(who: Wearer): Record<TreeStat, number> {
    const out = Object.fromEntries(TREE_STATS.map((k) => [k, 0])) as Record<TreeStat, number>;
    for (const which of ['base', 'ascended'] as const)
      for (const node of this.skillTree(who, which)) {
        const rank = this.skill(who, node.id, which);
        if (rank > 0) for (const [k, v] of Object.entries(node.effect) as [TreeStat, number][]) out[k] += v * rank;
      }
    return out;
  }

  /** Crit chance: a base chance, plus what a Hunter's gear and skills add. */
  critChanceOf(shooter: Shooter): number {
    return this.memo('critChance', shooter, () => this.critChanceOfNow(shooter));
  }
  private critChanceOfNow(shooter: Shooter): number {
    const w = this.weaponItem(shooter);
    const arch = w ? (weaponArchetype(gearDef(w.base))?.crit ?? 0) : 0;
    const flurry = shooter === 'main' ? 0 : (hunterDef(shooter).flurry?.crit ?? 0);
    // Fated Strike (a Ring's Divine ability): every hit is a critical hit while it runs.
    if (this.divineActive('crit')) return 1;
    return BASE_CRIT_CHANCE + this.gear(shooter).crit + this.tree(shooter).crit + arch + flurry + BUFF_CRIT * this.buffPower('shootingGallery');
  }

  private critFactor(shooter: Shooter): number {
    return 1 + this.critChanceOf(shooter) * (this.critMultOf(shooter) - 1);
  }

  /** Extra enemies each shot passes through (gear, skills and the weapon class). */
  pierceOf(shooter: Shooter, mode?: GearMode): number {
    return Math.floor(this.gear(shooter, mode).pierce) + this.tree(shooter).pierce + (this.weaponClassOf(shooter, mode)?.pierce ?? 0);
  }

  /** Multiplier on a Hunter's area effects (fireballs, puddles, novas). */
  /**
   * A hammer slam's area bonus: area size counts half (HAMMER_AREA_SHARE), since the slam lands out in front with the
   * Hunter at its edge, so a bigger radius would push its far side out twice as far; this grows its width instead.
   */
  slamRadiusMult(who: Shooter): number {
    return 1 + (this.radiusMult(who) - 1) * HAMMER_AREA_SHARE;
  }

  radiusMult(shooter: Shooter): number {
    return (1 + this.gear(shooter).radius + this.tree(shooter).radius + this.enchantBoost(shooter, 'radius')) * this.aoeScale(shooter) * this.divineMult('radius');
  }

  /** Every area effect grows with the Hunter's level (AOE_PER_LEVEL), wherever they fight. */
  aoeScale(shooter: Shooter): number {
    // Called for every area hit: remember each Hunter's level until their training changes.
    const t = this.training(shooter);
    const key = `${t.trains}:${t.ascendAt ?? ''}`;
    let c = this.aoeCache.get(shooter);
    if (!c || c.key !== key) this.aoeCache.set(shooter, (c = { key, v: 1 + AOE_PER_LEVEL * (this.levelOf(shooter) - 1) }));
    return c.v;
  }

  /** Shield charges before a Hunter is stunned (skill tree, e.g. Lance's Rallying Oath + gear + rallies). */
  guardOf(shooter: Shooter): number {
    return this.tree(shooter).guard + Math.floor(this.gear(shooter).guard) + this.rallyFor(shooter) + Math.round(this.auraIn(this.areaOfHunter(shooter), 'reinforce', shooter));
  }

  /** Shield charges granted to `shooter` by the rally nodes of other Hunters in the same area (Lance's Zone of Protection). */
  rallyFor(shooter: Shooter): number {
    let n = 0;
    for (const h of HUNTERS) if (h.id !== shooter && this.sameArea(h.id, shooter)) n += this.tree(h.id).rally;
    return n;
  }

  /** Two Hunters fighting in the same area (your Hunter in yours; a Guild Hunter where they're stationed). */
  sameArea(a: Shooter, b: Shooter): boolean {
    const at = this.areaOfHunter(a);
    return !!at && at === this.areaOfHunter(b);
  }

  /** Enemies this Hunter has defeated (on the field, stationed and offline). */
  killsBy(who: Shooter): number {
    return this.state.stats.hunterKills[who] ?? 0;
  }

  /**
   * The share their Recovery Speed skills cut from a stun (0.05 for one 5% rank). The protection after a stun grows by
   * the same share.
   */
  recoveryCut(shooter: Shooter = 'main'): number {
    return 1 - SKILL_RECOVERY ** this.tree(shooter).recovery;
  }

  /**
   * Seconds a Hunter is stunned when an enemy reaches them. Their Recovery Speed skill and armor and other
   * gear reduce it per Hunter.
   */
  stunTime(boss = false, shooter: Shooter = 'main'): number {
    const recovery = 1 - this.recoveryCut(shooter);
    const gear = 1 - Math.min(GEAR_STUN_CAP, this.gear(shooter).stun);
    return (boss ? BOSS_STUN_TIME : STUN_TIME) * recovery * gear;
  }

  /**
   * Damage per shot of any Hunter against an archetype (archetype bonuses and gear included).
   * `mode` picks Wilhelm's weapon: 'long' (sniper, default) or 'short' (akimbo).
   */
  shotDamage(shooter: Shooter, archetype?: Archetype, mode?: GearMode): number {
    // A weapon's class weight is already in its base damage (a hammer's hits start higher than a dagger's).
    if (shooter === 'main') return this.damage * (1 + this.gearBane('main', archetype));
    const bane = archetype ? this.baneMult(shooter, archetype) : 1;
    return this.weaponHitOf(shooter, mode) * powerDamage(this.state.hunters[shooter].trains) * this.skillDamageMult(shooter) * bane * (1 + this.gear(shooter, mode).damage) * this.premiumMult('damage') * this.regMult('damage') * this.stationDamageMult(shooter) * this.divineMult('damage');
  }

  /**
   * Extra damage from a Hunter's gear against an archetype: built-in banes (the Fang Charm vs Beasts, the Slime
   * Vial vs Slimes) and Bane enchantments.
   */
  gearBane(who: Shooter, archetype?: Archetype): number {
    if (!archetype) return 0;
    return this.memo2('gearBane', who, archetype, () => {
      let b = 0;
      for (const item of this.equipped(who)) {
        if (!item) continue;
        const d = gearDef(item.base);
        if (d.bane?.archetype === archetype) b += d.bane.bonus * gearStarPower(d, this.effStars(item, who));
        for (const e of this.enchantsOf(item)) if (e.en.bane === archetype) b += e.v;
      }
      return b;
    });
  }

  /** Attacks per second. */
  shooterRate(shooter: Shooter, mode?: GearMode): number {
    const cls = this.weaponClassOf(shooter, mode)?.rate ?? 1;
    if (shooter === 'main') return this.fireRate * cls * this.divineMult('rate');
    return this.divineMult('rate') * HELPER_FIRE_RATE * this.skillRateMult(shooter) * (1 + this.gear(shooter, mode).rate) * cls * this.inspireFor(shooter) * this.fieldRateMult(shooter) * (mode === 'off' ? OFFHAND_RATE : 1);
  }

  /**
   * What's out on a Hunter's battlefield right now, as the field last counted it (`${who}:wolves`, `:copies`,
   * `:ghosts`): the skills that quicken them for each (Feral Bond, Mind Link, Soul Siphon) read it.
   */
  readonly fieldCounts = new Map<string, number>();

  /** Attack speed from what a Hunter has out on the field (Feral Bond, Mind Link, Soul Siphon). */
  private fieldRateMult(who: Shooter): number {
    const t = this.tree(who);
    if (!t.feral && !t.mindLink && !t.siphon) return 1;
    const n = (k: string) => this.fieldCounts.get(`${who}:${k}`) ?? 0;
    return 1 + t.feral * n('wolves') + (n('copies') > 0 ? t.mindLink : 0) + t.siphon * n('ghosts');
  }

  /** The total of a skill across the recruited Guild Hunters stationed in `area` (other than `except`). */
  private auraIn(area: AreaId | null, stat: TreeStat, except?: Shooter): number {
    if (!area) return 0;
    let v = 0;
    for (const h of HUNTERS) if (h.id !== except && this.state.hunters[h.id].recruited && this.state.hunters[h.id].station === area) v += this.tree(h.id)[stat];
    return v;
  }

  /** How much faster a Hunter's shield charges come back: Lance's Sanctuary, for those his Zone of Protection shields. */
  guardRechargeMult(who: Shooter): number {
    if (this.rallyFor(who) <= 0) return 1;
    let v = 0;
    for (const h of HUNTERS) if (h.id !== who && this.sameArea(h.id, who) && this.tree(h.id).rally > 0) v += this.tree(h.id).sanctuary;
    return 1 + v;
  }

  /**
   * How far a Hunter can attack, in world units. A shot's range is scaled by their weapon's class; a sweeping,
   * stabbing or bursting weapon reaches only as far as it does (range bonuses count a quarter).
   */
  shooterRange(shooter: Shooter, mode?: GearMode): number {
    const cls = this.weaponClassOf(shooter, mode);
    const bonus = this.gear(shooter, mode).range + this.tree(shooter).range;
    // A slam reaches as far as its (area-sized) ring.
    if (cls?.attack === 'slam') return cls.reach! * this.radiusMult(shooter) + bonus / 4;
    if (cls && (cls.attack === 'sweep' || cls.attack === 'stab' || cls.attack === 'nova')) return cls.reach! + bonus / 4;
    return MAIN_RANGE * (cls?.range ?? 1) + bonus;
  }

  /** The class of the weapon a Hunter has equipped (for Wilhelm, the one for `mode`), or null. */
  weaponClassOf(who: Shooter, mode: GearMode = 'long'): WeaponClassDef | null {
    const i = this.weaponSlot(who, mode);
    const item = i >= 0 ? this.equipped(who)[i] : null;
    const id = item ? gearDef(item.base).weaponClass : undefined;
    if (!id) return null;
    // Its archetype first (a Maul, a Carbine...), then its own tweaks.
    let cls = withArchetype(WEAPON_CLASSES[id], weaponArchetype(gearDef(item!.base)));
    // The weapon's own tweaks to its class: more stabs (and slower), more or fewer bolts before a staff's spell,
    // a focus that sends out a wave (reaching twice as far).
    const tw = gearDef(item!.base).tweak;
    if (tw) {
      cls = { ...cls };
      if (tw.thrusts) cls.thrusts = tw.thrusts;
      if (tw.rate) cls.rate *= tw.rate;
      if (tw.bolts && cls.spell) {
        cls.spell = { ...cls.spell, every: tw.bolts };
        cls.mag = tw.bolts + 1;
      }
      if (tw.wave) {
        cls.wave = true;
        cls.reach = (cls.reach ?? 110) * 2;
      }
      // Chekhov's Gun: one massive round, then a long reload (CHEKHOV).
      if (tw.creep) {
        cls.creep = true;
        cls.mag = 1;
        cls.reload = CHEKHOV.reload;
        cls.pierce = 0;
        cls.farm = (cls.farm ?? 1) * CHEKHOV.farm;
      }
    }
    // Refined knockback and magazine size change the class's own numbers for this piece.
    let knock = 0;
    let mag = 0;
    let reload = 0;
    let size = 0;
    // (Accessories can carry these for whatever weapon their wearer holds.)
    for (const it of [item!, ...this.wornNonWeapons(who)])
      for (const m of it.mods ?? [])
        if (m?.kind === 'refine' && (m.stat === 'knock' || m.stat === 'mag' || m.stat === 'reload' || m.stat === 'size')) {
          const v = modValue(m, gearDef(it.base));
          if (m.stat === 'knock') knock += v;
          else if (m.stat === 'mag') mag += v;
          else if (m.stat === 'size') size += v;
          else reload += v;
        }
    // Shot modifiers, from the weapon itself: Multishot and Ricochet refinements, and the built-in shot effects
    // (Multishot, Piercing Shots, Ricochet Shots).
    let multishot = 0;
    let bounces = 0;
    let pierce = 0;
    for (const m of item!.mods ?? [])
      if (m?.kind === 'refine' && (m.stat === 'multishot' || m.stat === 'ricochet')) {
        const v = modValue(m, gearDef(item!.base));
        if (m.stat === 'multishot') multishot += v;
        else bounces += v;
      }
    for (const { en, v } of this.enchantsOf(item!))
      if (en.shot === 'multishot') multishot += v;
      else if (en.shot === 'ricochet') bounces += v;
      else if (en.shot === 'pierce') pierce += v;
    // Ricochets from the Hunter's skill tree (Galladair's Curving Arrows).
    bounces += this.tree(who).bounces;
    if (!knock && !mag && !reload && !size && !multishot && !bounces && !pierce) return cls;
    // Quick Reload shortens reloads (and a staff's recharge), down to 40% at most.
    // Size lengthens a melee weapon's reach (its sweep, thrust, stabs or slam).
    const reach = cls.reach && gearDef(item!.base).kind === 'melee' ? cls.reach * (1 + size) : cls.reach;
    return {
      ...cls,
      knock: cls.knock && cls.knock * (1 + knock),
      mag: cls.mag && Math.round(cls.mag * (1 + mag)),
      reload: cls.reload && cls.reload * Math.max(0.4, 1 - reload),
      reach,
      multishot: multishot ? (cls.multishot ?? 0) + multishot : cls.multishot,
      bounces: bounces ? (cls.bounces ?? 0) + bounces : cls.bounces,
      pierce: pierce ? (cls.pierce ?? 0) + pierce : cls.pierce,
    };
  }

  /**
   * Expected damage per second of a Hunter against an archetype, ignoring overkill, travel time and stuns.
   * Each weapon class has a `farm` factor for how well it works against a crowd (AoE > 1).
   */
  dpsOf(shooter: Shooter, archetype?: Archetype): number {
    const cls = this.weaponClassOf(shooter);
    const perAttack = cls?.farm ?? 1;
    // Guns spend part of their time reloading.
    const uptime = weaponUptime(cls) * weaponHitsPerAttack(cls);
    // Lilith's Grave Touch: each strike's Decay on top (their ghosts' haunts come and go, so they aren't counted).
    const touch = 1 + (shooter === 'main' ? 0 : (hunterDef(shooter).haunt?.decay ?? 0));
    // Flurry (light armor): that share of attacks goes off twice.
    // Reginald's turrets: more of his attacks, for the share of the time they're out.
    const t = this.tree(shooter);
    const turrets = 1 + (t.turret * TURRET.life * TURRET.rate * (1 + t.ammoFeed)) / TURRET.every;
    return this.shotDamage(shooter, archetype) * (this.shooterRate(shooter) * turrets * (1 + this.gear(shooter).flurry) * perAttack * uptime * touch + this.specialHitRate(shooter) + this.songHitRate(shooter) + this.spearHitRate(shooter) + this.flurryHitRate(shooter)) * this.critFactor(shooter) * (1 + this.gear(shooter).rally * RALLY_RATE) + this.backupDps(shooter, archetype) + this.offhandDps(shooter, archetype);
  }

  /** An off-hand weapon: it attacks on its own, at OFFHAND_RATE of its speed (in shooterRate), with its full stats. */
  private offhandDps(shooter: Shooter, archetype?: Archetype): number {
    if (shooter === 'main' || !this.weaponItem(shooter, 'off')) return 0;
    const cls = this.weaponClassOf(shooter, 'off');
    const touch = 1 + (hunterDef(shooter).haunt?.decay ?? 0);
    return this.shotDamage(shooter, archetype, 'off') * this.shooterRate(shooter, 'off') * (cls?.farm ?? 1) * weaponUptime(cls) * weaponHitsPerAttack(cls) * touch * this.critFactor(shooter);
  }

  /** Wilhelm's secondary weapon: it fires while his primary reloads (never, if the primary doesn't reload). */
  private backupDps(shooter: Shooter, archetype?: Archetype): number {
    if (shooter === 'main' || !hunterDef(shooter).backupGun || !this.weaponItem(shooter, 'short')) return 0;
    const primary = this.weaponClassOf(shooter);
    if (this.weaponItem(shooter) && !primary?.mag) return 0;
    const share = this.weaponItem(shooter) ? 1 - weaponUptime(primary) : 1;
    const cls = this.weaponClassOf(shooter, 'short');
    // Its own reloads still take some of that time (both can be reloading at once).
    const own = Math.min(1, weaponUptime(cls) * weaponHitsPerAttack(cls) * (cls?.mag ? 1.25 : 1));
    return this.shotDamage(shooter, archetype, 'short') * this.shooterRate(shooter, 'short') * (cls?.farm ?? 1) * own * share * this.critFactor(shooter);
  }

  /**
   * The damage type a Hunter deals: their weapon's (for Wilhelm, the weapon of that mode), or Physical when
   * the slot is empty or holds an untyped piece. Specials have their own type, except summons, which copy the
   * weapon's.
   */
  damageTypeOf(who: Shooter, mode: GearMode = 'long', special = false): DamageType {
    return this.damageTypesOf(who, mode, special)[0];
  }

  /**
   * Every damage type a Hunter's attacks deal: their weapon's (several for a multi-type weapon), or Physical.
   * A hit is split evenly between them, unless the weapon fires one type per projectile (see perShotOf).
   */
  damageTypesOf(who: Shooter, mode: GearMode = 'long', special = false): DamageType[] {
    const sp = who === 'main' ? undefined : hunterDef(who).special;
    if (special && sp && !sp.summon) return [sp.damageType];
    const item = this.weaponItem(who, mode);
    // A weapon's own types (Physical bare-handed; the one it's attuned to), then any infusions add (from the weapon or an
    // accessory).
    const own = item ? gearTypes(pieceDef(item)) : [];
    const types: DamageType[] = own.length ? [...own] : ['physical'];
    for (const { en } of this.weaponEnchants(who, mode)) if (en.infuse && !types.includes(en.infuse)) types.push(en.infuse);
    return types;
  }

  /** Does a Hunter's multi-type weapon fire one type per projectile (rather than splitting each hit)? */
  perShotOf(who: Shooter, mode: GearMode = 'long'): boolean {
    const item = this.weaponItem(who, mode);
    return !!item && !!gearDef(item.base).perShot && this.damageTypesOf(who, mode).length > 1;
  }

  /** Multiplier on a Hunter's damage of one type, from their gear's type bonuses (on top of everything else). */
  typeBonus(who: Shooter, t: DamageType): number {
    return this.memo2('typeBonus', who, t, () => this.typeBonusNow(who, t));
  }
  private typeBonusNow(who: Shooter, t: DamageType): number {
    let b = 0;
    for (const item of this.equipped(who)) {
      const d = item ? gearDef(item.base) : null;
      if (item && d?.typeBonus?.type === t) b += d.typeBonus.bonus * gearStarPower(d, this.effStars(item, who));
      // An infusion's rolled bonus to its own type.
      for (const { en, p } of this.enchantsOf(item)) if (en.infuse === t) b += p;
    }
    return 1 + b;
  }

  /**
   * Average damage-type multiplier of a Hunter against an enemy (weakness/resistance), blending their normal
   * attacks and their special by how much of their damage each deals. Used by the background model.
   */
  typeMultVs(shooter: Shooter, enemy: EnemyId): number {
    // Status effects (burns, puddles, bursts...) add some damage on top, as often as they proc.
    // Several types (split hits or one type per projectile) average out over their share of the damage.
    const vs = (types: DamageType[], proc: number) =>
      types.reduce((sum, t) => sum + typeMult(t, enemy) * this.typeBonus(shooter, t) * (1 + ((STATUS_MODEL[t] ?? 1) - 1) * proc), 0) / types.length;
    const normal = vs(this.damageTypesOf(shooter), this.procOf(shooter));
    const sp = this.specialHitRate(shooter);
    if (!sp) return normal;
    const shots = this.shooterRate(shooter);
    return (shots * normal + sp * vs(this.damageTypesOf(shooter, 'long', true), this.procOf(shooter, 'long', true))) / (shots + sp);
  }

  /**
   * Chance a hit triggers its damage type's status effect: the weapon's own chance (for Wilhelm, that mode's
   * weapon), or none without one. Specials use their own chance (Glimmer's fireballs always burn).
   */
  procOf(who: Shooter, mode: GearMode = 'long', special = false): number {
    if (special && who !== 'main' && !this.summonSpecial(who)) return hunterDef(who).special?.proc ?? 0;
    const item = this.weaponItem(who, mode);
    if (!item) return 0;
    // Potency enchantments (on the weapon or an accessory) and accessories' status chance (potions too) add to the weapon's own chance.
    const potency = this.weaponEnchants(who, mode).reduce((sum, { en, v }) => sum + (en.potency ? v : 0), 0);
    return Math.min(1, (pieceDef(item).proc ?? 0) + potency + this.gear(who).statusChance);
  }

  /** Rarity behind a Hunter's status effects: their weapon's, or Common for their own attacks and specials. */
  procRarity(who: Shooter, mode: GearMode = 'long', special = false): Rarity {
    const item = special && !this.summonSpecial(who) ? null : this.weaponItem(who, mode);
    return item ? gearDef(item.base).rarity : 'common';
  }

  /**
   * Is a Hunter's special a summon (Deku's wolves, Theon's puppets)? Their creatures copy the Hunter's weapon:
   * its damage type, and its chance to inflict that type's status effect.
   */
  summonSpecial(who: Shooter): boolean {
    return who !== 'main' && !!hunterDef(who).special?.summon;
  }

  /** The piece in a Hunter's weapon slot for a mode, if any. */
  /** The spell a Hunter's staff casts after its bolts (null for other weapons, or a Physical staff). */
  spellOf(who: Shooter, mode: GearMode = 'long'): SpellId | null {
    const item = this.weaponItem(who, mode);
    return item ? staffSpell(gearDef(item.base)) : null;
  }

  weaponItem(who: Shooter, mode: GearMode = 'long'): GearItem | null {
    const i = this.weaponSlot(who, mode);
    return i >= 0 ? this.equipped(who)[i] : null;
  }

  // ---- Special attacks (Andrejz's potions, Glimmer's fireballs) ----

  /** Stats of the piece in a Hunter's weapon slot (zeros when empty). Its damage and attack speed power their special. */
  weaponStats(who: Shooter): Partial<Record<GearStat, number>> {
    const slots = this.slotsOf(who);
    const i = slots.findIndex((sl) => WEAPON_KINDS.includes(sl.kind));
    const item = i >= 0 ? this.equipped(who)[i] : null;
    return item ? gearStats(gearDef(item.base), this.effStars(item, who)) : {};
  }

  /** Seconds between special attacks, or null if the Hunter has none. */
  specialCooldown(shooter: Shooter): number | null {
    return shooter === 'main' ? null : (hunterDef(shooter).special?.cooldown ?? null);
  }

  /** Multiplier on shot damage for each hit of the special: its base × (1 + weapon damage). */
  specialDamageMult(shooter: Shooter): number {
    const sp = shooter === 'main' ? undefined : hunterDef(shooter).special;
    // The weapon powers it through the shot it multiplies (every hit starts from the weapon's damage), at the
    // weapon's pace (it strikes on its own timer, not the weapon's); Ability power on top.
    return sp ? sp.damage * this.weaponPace(shooter) * (1 + this.abilityPower(shooter)) : 0;
  }

  /** Radius of the special: its base × area bonuses (skills, gear, level); a weapon's attack speed doesn't widen it. */
  specialRadius(shooter: Shooter): number {
    const sp = shooter === 'main' ? undefined : hunterDef(shooter).special;
    return sp ? sp.radius * this.radiusMult(shooter) : 0;
  }

  /**
   * How much harder a Guild Hunter's summoned creatures bite: their skill tree's area nodes ("radius" skills) make
   * them fiercer. Gear area stats, area modifiers, attack speed and level grow the Hunter's other specials, not this
   * (level and gear already raise the damage it multiplies).
   */
  summonFerocity(shooter: Shooter): number {
    return 1 + this.tree(shooter).radius;
  }

  /** Projectiles a Hunter's shot fires: one, plus extra arrows from their skills and their gear. */
  projectilesOf(shooter: Shooter): number {
    return 1 + Math.round(this.tree(shooter).multishot) + Math.ceil(this.weaponClassOf(shooter)?.multishot ?? 0);
  }

  /** Arrow Rain: how wide the rain falls (piercing widens it) and how long it lasts (extra arrows lengthen it). */
  rainOf(shooter: Shooter): { radius: number; time: number } {
    return {
      radius: this.specialRadius(shooter) * (1 + ARROW_RAIN.perPierce * this.pierceOf(shooter)),
      time: (ARROW_RAIN.time + ARROW_RAIN.perShot * (this.projectilesOf(shooter) - 1)) * this.lastingMult(shooter),
    };
  }

  /** Ba'al's sound waves in shot-equivalents per second against a crowd (one every few attacks, wider with area size). */
  private songHitRate(shooter: Shooter): number {
    const sw = shooter === 'main' ? undefined : hunterDef(shooter).songWave;
    return sw ? (this.shooterRate(shooter) / sw.every) * sw.damage * SONG_WAVE_CROWD * this.radiusMult(shooter) : 0;
  }

  /**
   * Alias's Flurry of Knives in shot-equivalents per second: each attack crits at his crit chance, throwing a
   * flurry; each of its daggers crits in turn and may throw another, down to the flurry's depth.
   */
  private flurryHitRate(shooter: Shooter): number {
    const fl = shooter === 'main' ? undefined : hunterDef(shooter).flurry;
    if (!fl) return 0;
    const c = Math.min(1, this.critChanceOf(shooter));
    let daggers = 0;
    let wave = c * fl.daggers;
    for (let d = 0; d < fl.depth; d++, wave *= c * fl.daggers) daggers += wave;
    return this.shooterRate(shooter) * daggers * fl.damage;
  }

  /** Lance's holy spear in shot-equivalents per second against a crowd (one every few attacks, longer with area size). */
  private spearHitRate(shooter: Shooter): number {
    const sp = shooter === 'main' ? undefined : hunterDef(shooter).holySpear;
    return sp ? (this.shooterRate(shooter) / sp.every) * sp.damage * HOLY_SPEAR_CROWD * Math.sqrt(this.radiusMult(shooter)) : 0;
  }

  /** The special's damage in shot-equivalents per second against a crowd (for DPS and the farm model). */
  private specialHitRate(shooter: Shooter): number {
    const base = this.specialHitRateBase(shooter);
    if (!base) return 0;
    const sp = hunterDef(shooter as HunterId).special!;
    const t = this.tree(shooter);
    // One more creature, beam, rift, copy or charm (Pack Leader...) adds its share; casts again (Double Dose...) add theirs.
    const count = sp.summon ? (sp.summon.count ?? 2) : sp.kind === 'laser' ? 2 : sp.rift ? sp.rift.count : 1;
    return base * (1 + t.extra / count) * (1 + t.twin * (TWIN_POWER + t.twinPower));
  }

  private specialHitRateBase(shooter: Shooter): number {
    const sp = shooter === 'main' ? undefined : hunterDef(shooter).special;
    if (!sp) return 0;
    // Arrow Rain: each arrow hits about one monster wherever it lands (a wider rain spreads them, not more of them).
    if (sp.kind === 'rain') return (ARROW_RAIN.rate * this.rainOf(shooter).time * sp.crowd * this.specialDamageMult(shooter)) / (sp.cooldown * this.cooldownMult(shooter));
    // Astral Projection: a second Celeste attacking for its life, plus the blast it ends in.
    if (sp.kind === 'projection' && sp.projection) {
      const cls = this.weaponClassOf(shooter);
      const life = sp.projection.life * this.lastingMult(shooter);
      const attacks = this.shooterRate(shooter) * (cls?.farm ?? 1) * weaponUptime(cls) * weaponHitsPerAttack(cls) * life;
      const blast = sp.crowd * (this.specialRadius(shooter) / sp.radius) * this.specialDamageMult(shooter);
      return (attacks + blast) / (sp.cooldown * this.cooldownMult(shooter));
    }
    // Wider specials catch more of the crowd.
    const reach = sp.summon ? this.summonFerocity(shooter) : this.specialRadius(shooter) / sp.radius;
    return (sp.ticks * sp.crowd * reach * this.specialDamageMult(shooter)) / (sp.cooldown * this.cooldownMult(shooter));
  }

  /** Your main Hunter's DPS. */
  /** The battlefield in view's damage per second: every Hunter fighting on it together (the DPS counter). */
  get dps(): number {
    const past = this.live.past;
    if (past.length < LIVE_MIN) return 0;
    let sum = 0;
    for (const b of past) for (const v of b.dmg.values()) sum += v;
    return sum / past.length;
  }

  shooterGold(shooter: Shooter): number {
    return (shooter === 'main' ? 1 : (hunterDef(shooter).gold ?? 1)) * (1 + this.gear(shooter).gold + this.tree(shooter).gold);
  }

  shooterDrops(shooter: Shooter): number {
    return (shooter === 'main' ? 1 : (hunterDef(shooter).drops ?? 1)) * (1 + this.gear(shooter).drops + this.tree(shooter).drops);
  }

  // ---- Equipment ----

  /** A Hunter's equipment slots. */
  slotsOf(who: Wearer): SlotDef[] {
    const base = who === 'main' ? MAIN_SLOTS : (hunterDef(who).slots ?? DEFAULT_SLOTS);
    return this.bonusSlotOpen(who) ? (this.withBonus[who] ??= [...base, BONUS_SLOTS[who]]) : base;
  }
  private withBonus: Partial<Record<Wearer, SlotDef[]>> = {};

  /** Has a Hunter opened their second slot (the first node of their Ascended tree)? It comes after their own slots. */
  bonusSlotOpen(who: Wearer): boolean {
    return this.ascended(who) && this.skill(who, 'root', 'ascended') > 0;
  }

  /** Index of a Hunter's weapon slot for a mode (-1 if they have none): an off-hand only in its own slot. */
  weaponSlot(who: Wearer, mode: GearMode = 'long'): number {
    const slots = this.slotsOf(who);
    if (mode === 'off') return slots.findIndex((sl) => sl.role === 'off');
    return slots.findIndex((sl) => WEAPON_KINDS.includes(sl.kind) && sl.role !== 'off' && (!sl.role || sl.role === mode));
  }

  /** The slot a second slot sits beside (the first of the same kind), or -1 for a Hunter's own slots. */
  pairOf(who: Wearer, slot: number): number {
    const slots = this.slotsOf(who);
    const sl = slots[slot];
    if (!sl?.bonus) return -1;
    const family = (k: SlotDef['kind']) => (WEAPON_KINDS.includes(k) ? 'weapon' : k);
    return slots.findIndex((x) => !x.bonus && family(x.kind) === family(sl.kind));
  }

  gearItem(uid: number): GearItem | undefined {
    // An index from uid to position, rebuilt whenever it no longer matches the inventory (late saves hold thousands).
    const inv = this.state.inventory;
    let at = this.gearIndex.get(uid);
    if (at === undefined || inv[at]?.uid !== uid) {
      this.gearIndex = new Map(inv.map((g, i) => [g.uid, i]));
      at = this.gearIndex.get(uid);
    }
    return at === undefined ? undefined : inv[at];
  }
  private gearIndex = new Map<number, number>();

  /**
   * The slots of a Hunter that take the same gear as `slot` (Wilhelm's Primary and Secondary), `slot` among them, in
   * order. The gear picker shows them together, with an Equip button for each.
   */
  slotGroup(who: Wearer, slot: number): number[] {
    const slots = this.slotsOf(who);
    // A second slot pairs with the slot it sits beside (and that one with it).
    const bonus = slots.findIndex((sl) => sl.bonus);
    const pair = bonus >= 0 ? this.pairOf(who, bonus) : -1;
    if (bonus >= 0 && (slot === bonus || slot === pair)) return [pair, bonus];
    const key = (sl: SlotDef) => `${sl.kind}:${[...(sl.accepts ?? [sl.kind])].sort().join(',')}:${[...(sl.armorTypes ?? [])].sort().join(',')}`;
    const k = slots[slot] ? key(slots[slot]) : '';
    return slots.map((sl, i) => (key(sl) === k ? i : -1)).filter((i) => i >= 0);
  }

  /**
   * A Hunter's slots in the order they're shown: each one followed by the others of its group (Wilhelm's Secondary,
   * a second slot), which are drawn tucked behind it (`sub`).
   */
  slotOrder(who: Wearer): Array<{ i: number; sub: boolean }> {
    const out: Array<{ i: number; sub: boolean }> = [];
    this.slotsOf(who).forEach((_, i) => {
      const group = this.slotGroup(who, i);
      if (group[0] !== i) return;
      group.forEach((j, k) => out.push({ i: j, sub: k > 0 }));
    });
    return out;
  }

  /** The gear in each of a Hunter's slots (null = empty). */
  equipped(who: Wearer): Array<GearItem | null> {
    return this.memo('equipped', who, () => this.equippedNow(who));
  }

  private equippedNow(who: Wearer): Array<GearItem | null> {
    const uids = this.state.equipment[who] ?? [];
    return this.slotsOf(who).map((_, i) => (uids[i] != null ? (this.gearItem(uids[i]!) ?? null) : null));
  }

  /** Who is wearing a piece (and in which slot), if anyone. */
  wearerOf(uid: number): { who: Wearer; slot: number } | null {
    for (const [who, uids] of Object.entries(this.state.equipment) as [Wearer, Array<number | null>][]) {
      const slot = uids.indexOf(uid);
      // (Not a second slot that has closed again.)
      if (slot >= 0 && slot < this.slotsOf(who).length) return { who, slot };
    }
    return null;
  }

  /**
   * Summed gear stats of a Hunter. Slots with a role (Wilhelm's long/short weapons) only count in
   * their mode; with no mode given, the 'long' (default) weapon counts.
   */
  gear(who: Shooter, mode: GearMode = 'long'): Record<GearStat, number> {
    return this.memo2('gear', who, mode, () => this.gearNow(who, mode));
  }

  private gearNow(who: Shooter, mode: GearMode): Record<GearStat, number> {
    const total: Record<GearStat, number> = { damage: 0, rate: 0, range: 0, crit: 0, stun: 0, guard: 0, gold: 0, drops: 0, radius: 0, pierce: 0, cooldown: 0, critDamage: 0, duration: 0, abilityPower: 0, statusChance: 0, bowDamage: 0, gunDamage: 0, meleeDamage: 0, magicDamage: 0, knockback: 0, flurry: 0, rally: 0 };
    const slots = this.slotsOf(who);
    const wi = this.weaponSlot(who, mode);
    this.equipped(who).forEach((item, i) => {
      // One weapon counts (the mode's); other slots with a role only in their mode.
      if (!item || (WEAPON_KINDS.includes(slots[i].kind) ? i !== wi : slots[i].role && slots[i].role !== mode)) return;
      // Item Prestige: Prestiged pieces of a type make every piece of it give more.
      const d = gearDef(item.base);
      const more = 1 + this.prestigeTypeMult(d);
      for (const [k, v] of Object.entries(gearTotals(d, this.effStars(item, who))) as [GearStat, number][]) total[k] += v * more;
      // Refined stats add to the piece's own (knockback and magazine size change its weapon class instead).
      for (const m of item.mods ?? []) if (m?.kind === 'refine' && m.stat in total) total[m.stat as GearStat] += modValue(m, gearDef(item.base));
    });
    // Potions: in the farm model (stations, offline), each worn potion at its average over its cooldown; otherwise
    // those being felt right now.
    if (this.farmAverages) {
      for (const item of this.equipped(who)) {
        const ef = item && gearDef(item.base).effect;
        if (ef?.kind === 'potion') total[ef.stat] += potionValue(ef, this.effStars(item!, who), gearDef(item!.base)) * Math.min(1, ef.duration / ef.cooldown);
      }
    } else for (const p of this.potions.get(who) ?? []) total[p.stat] += p.value;
    // Quivers, Ammo Pouches, Gauntlets and Talismans: their group's damage counts only with a weapon of that group.
    const weapon = this.weaponItem(who, mode);
    const cls = weapon && gearDef(weapon.base).weaponClass;
    // Item Prestige: stats for every Hunter (some only with a weapon class or group, or in an armor), and damage
    // with a weapon class.
    const prest = this.prestigeBonuses();
    if (prest.length) {
      const armor = this.equipped(who).find((it) => it && gearDef(it.base).armorType);
      const armorType = armor ? gearDef(armor.base).armorType : undefined;
      for (const b of prest) {
        if (b.kind === 'damage') {
          if (cls === b.cls) total.damage += b.v;
        } else if (b.kind === 'stat') {
          if (b.cls && cls !== b.cls) continue;
          if (b.group && (!cls || weaponGroup(cls) !== b.group)) continue;
          if (b.armor && armorType !== b.armor) continue;
          for (const st of b.stats) total[st] += b.v;
        }
      }
    }
    if (cls) total.damage += total[GROUP_DAMAGE[weaponGroup(cls)]];
    return total;
  }

  // ---- Refinements that aren't plain gear stats: summed over everything a Hunter wears ----

  /** The total of one Refine stat across a Hunter's gear (accessories carry them for any weapon). */
  modStat(who: Shooter, stat: RefineStat): number {
    let v = 0;
    for (const it of this.equipped(who)) if (it) for (const m of it.mods ?? []) if (m?.kind === 'refine' && m.stat === stat) v += modValue(m, gearDef(it.base));
    return v;
  }

  /** A Hunter's crit damage multiplier (the Brutal refine and Brutal Criticals raise it). */
  critMultOf(who: Shooter): number {
    return this.memo('critMult', who, () => this.critMultOfNow(who));
  }
  private critMultOfNow(who: Shooter): number {
    return CRIT_MULT * (1 + this.modStat(who, 'critDmg') + this.tree(who).critDamage + this.gear(who).critDamage + BUFF_CRIT_DMG * this.buffPower('shootingGallery'));
  }

  // ---- Potions (accessories): drunk on their cooldown in a fight, a boost for a while ----

  private potions = new Map<Shooter, Array<{ uid: number; stat: GearStat; value: number; left: number }>>();
  /** While the farm model runs: gear() counts potions at their average over their cooldown. */
  private farmAverages = false;

  /** A Hunter drinks a potion: its boost (at the piece's stars) lasts its duration, longer with Extended Effects. */
  drinkPotion(who: Shooter, uid: number, e: Extract<GearEffect, { kind: 'potion' }>, stars: number, def?: GearDef): void {
    const list = (this.potions.get(who) ?? []).filter((p) => p.uid !== uid);
    list.push({ uid, stat: e.stat, value: potionValue(e, stars, def), left: e.duration * this.effectDurationMult(who) });
    this.potions.set(who, list);
  }

  /** Seconds left on each potion a Hunter is feeling, by the piece's uid. */
  potionsOn(who: Shooter): Array<{ uid: number; stat: GearStat; left: number }> {
    return this.potions.get(who) ?? [];
  }

  private tickPotions(dt: number): void {
    for (const [who, list] of this.potions) {
      const left = list.filter((p) => (p.left -= dt) > 0);
      if (left.length) this.potions.set(who, left);
      else this.potions.delete(who);
    }
  }

  /** How much stronger a Hunter's status effects are: more damage, or longer / stronger for ones that deal none (Virulence). */
  statusStrength(who: Shooter): number {
    // Virulence, and Status power (gear): damaging effects hit harder, the others take a firmer hold.
    return 1 + this.enchantBoost(who, 'status') + this.gear(who).duration;
  }

  /** Ability power (gear): gear and enchantment abilities and Hunter specials hit harder and last longer. */
  abilityPower(who: Shooter): number {
    return this.gear(who).abilityPower;
  }

  /** Multiplier on how long a Hunter's summons last (Binding, and Lingering). */
  summonDurationMult(who: Shooter): number {
    // Not Ability power: it already makes them hit harder, and a creature that stays longer also piles up with the
    // next call's (it counted twice, so summoners dealt about three times what they're balanced for).
    return 1 + this.enchantBoost(who, 'summonDur') + this.enchantBoost(who, 'duration');
  }

  /**
   * Multiplier on how long a Hunter's lasting effects stay (Lingering): puddles, zones, cracks, orbs, Arrow Rain, a
   * charm or a hold. Status effects take it too, with the rest of effectDurationMult.
   */
  lastingMult(who: Shooter): number {
    return 1 + this.enchantBoost(who, 'duration') + this.abilityPower(who);
  }

  /** The total of Virulence, Binding, Haste, Amplify or Lingering across a Hunter's gear (Enchantments). */
  private enchantBoost(who: Shooter, boost: 'status' | 'summonDur' | 'cooldown' | 'radius' | 'duration'): number {
    return this.memo2('boost', who, boost, () => {
      let v = 0;
      for (const it of this.equipped(who)) if (it) for (const e of this.enchantsOf(it)) if (e.en.boost === boost) v += e.v;
      return v;
    });
  }

  /**
   * Multiplier on a Hunter's cooldowns (specials, gear abilities, tap abilities): their own cuts (Haste, skills, gear),
   * never below 40%, then Id's Time Slip if he's fighting in their area, and the Puppet Show's Encore.
   */
  cooldownMult(who: Shooter): number {
    // Reginald's Overtuning: every Hunter in his area, him included.
    return Math.max(0.4, 1 - this.enchantBoost(who, 'cooldown') - this.tree(who).cooldown - this.gear(who).cooldown - this.auraIn(this.areaOfHunter(who), 'overtune')) * (1 - this.timeSlipFor(who)) * (1 - BUFF_ENCORE * this.buffPower('puppetShow'));
  }

  /**
   * Id's Time Slip: how much shorter every cooldown is for a Hunter fighting in his area (him included): his base
   * cut, plus a step once he's ascended and another with his ascended capstone (10%, 20%, 30%).
   */
  timeSlipFor(who: Shooter): number {
    const at = this.areaOfHunter(who);
    if (!at) return 0;
    let v = 0;
    for (const h of HUNTERS) if (h.quicken && this.state.hunters[h.id].recruited && this.state.hunters[h.id].station === at) v += this.timeSlipOf(h.id);
    return Math.min(0.5, v);
  }

  /** Id's own Time Slip cut, wherever he is: his base, and a step each for ascending and his ascended capstone. */
  timeSlipOf(id: HunterId): number {
    const base = hunterDef(id).quicken ?? 0;
    if (!base) return 0;
    return base + (this.ascended(id) ? RIFT_QUICKEN_STEP : 0) + (this.skill(id, 'capstone', 'ascended') > 0 ? RIFT_QUICKEN_STEP : 0) + this.tree(id).quicken;
  }

  /** How much longer the status effects a Hunter sets off last (Extended Effects, and gear). */
  effectDurationMult(who: Shooter): number {
    return 1 + this.tree(who).duration + this.gear(who).duration + this.enchantBoost(who, 'duration');
  }

  // ---- Modify: Refine (Kargesh) and Enchant (Marceline) roll random modifiers into a piece's slots ----

  /** Refine opens once Kargesh the Blacksmith is recruited. */
  get refineOpen(): boolean {
    return this.state.hunters.blacksmith.recruited;
  }

  /** Enchant opens once Marceline the Enchantress is recruited. */
  get enchantOpen(): boolean {
    return this.state.hunters.enchantress.recruited;
  }

  /** A piece's modifier slots, each empty (null) or holding its modifier. */
  modSlots(uid: number): Array<GearMod | null> {
    const item = this.gearItem(uid);
    if (!item) return [];
    const n = modSlotCount(gearDef(item.base));
    return Array.from({ length: n }, (_, i) => item.mods?.[i] ?? null);
  }

  /** Modify opens with the first of what it does: attuning, in the Fey Grove (Refine and Enchant come later). */
  get modifyOpen(): boolean {
    return this.attuneOpen || this.refineOpen || this.enchantOpen;
  }

  /** Can this piece be modified at all: refined or enchanted (it has slots), or attuned (a weapon)? */
  modifiable(uid: number): boolean {
    const item = this.gearItem(uid);
    return !!item && (((this.refineOpen || this.enchantOpen) && this.modSlots(uid).length > 0) || (this.attuneOpen && attunable(gearDef(item.base))));
  }

  /** Can this piece be refined at all (Refine open, and it has modifier slots)? */
  refinable(uid: number): boolean {
    return this.refineOpen && this.modSlots(uid).length > 0;
  }

  /** Refine stats that can roll on this piece. */
  refinesFor(uid: number): RefineStat[] {
    const item = this.gearItem(uid);
    // Accessories are flexible: they take every refinement (one with nothing to act on, like Magazine Size for a
    // Hunter without a gun, simply does nothing).
    return item ? (Object.keys(REFINES) as RefineStat[]).filter((st) => REFINES[st].fits(gearDef(item.base)) || (gearDef(item.base).kind === 'accessory' && !WEAPON_ONLY_REFINES.has(st))) : [];
  }

  /**
   * Enchantments that can roll into a slot of this piece: ones that fit it (an accessory takes any but spells and
   * melee arts), minus an infusion of a type it already deals and anything another slot already holds (one of
   * each per piece).
   */
  enchantsFor(uid: number, slot = -1): EnchantId[] {
    const item = this.gearItem(uid);
    if (!item) return [];
    const def = gearDef(item.base);
    const own = gearTypes(pieceDef(item));
    const others = this.modSlots(uid).filter((m, i) => i !== slot && m?.kind === 'enchant') as Array<{ kind: 'enchant'; id: EnchantId }>;
    return (Object.keys(ENCHANTS) as EnchantId[]).filter((id) => {
      const en = ENCHANTS[id];
      // Accessories take most enchantments, but not spells or melee arts (those belong to their weapons).
      return !en.builtInOnly && (en.fits(def) || (def.kind === 'accessory' && !weaponOnlyEnchant(en))) && !(en.infuse && own.includes(en.infuse)) && !others.some((m) => m.id === id) && !def.builtIn?.some((b) => b.id === id);
    });
  }

  /** A Refine's or Enchant's materials for a piece: some of its recipe, plus golem metals or gems (see modCost). */
  modCostFor(def: GearDef, kind: 'refine' | 'enchant'): Partial<Record<MaterialId, number>> {
    return modCost(def, kind);
  }

  /** Its gold (see modGold). */
  modGoldFor(def: GearDef, kind: 'refine' | 'enchant'): number {
    return modGold(def, kind);
  }

  /** Materials to refine a slot of this piece. */
  refineCostOf(uid: number): Partial<Record<MaterialId, number>> {
    const item = this.gearItem(uid);
    return item ? this.modCostFor(gearDef(item.base), 'refine') : {};
  }

  /** Materials to enchant a slot of this piece. */
  enchantCostOf(uid: number): Partial<Record<MaterialId, number>> {
    const item = this.gearItem(uid);
    return item ? this.modCostFor(gearDef(item.base), 'enchant') : {};
  }

  /** Gold a Refine or Enchant roll of this piece also costs. */
  modGoldOf(uid: number, kind: 'refine' | 'enchant'): number {
    const item = this.gearItem(uid);
    return item ? this.modGoldFor(gearDef(item.base), kind) : Infinity;
  }

  canRefine(uid: number, slot: number): boolean {
    return this.refinable(uid) && slot >= 0 && slot < this.modSlots(uid).length && this.refinesFor(uid).length > 0 && (this.freeRollFor(uid) || (this.hasMaterials(this.refineCostOf(uid)) && this.state.gold >= this.modGoldOf(uid, 'refine')));
  }

  canEnchant(uid: number, slot: number): boolean {
    return this.enchantOpen && slot >= 0 && slot < this.modSlots(uid).length && this.enchantsFor(uid, slot).length > 0 && (this.freeRollFor(uid) || (this.hasMaterials(this.enchantCostOf(uid)) && this.state.gold >= this.modGoldOf(uid, 'enchant')));
  }

  /** Enhanced Forging: this piece's next Refine or Enchant roll is free (the last one was paid for). */
  freeRollFor(uid: number): boolean {
    return this.hasRegFlag('freeReroll') && !!this.gearItem(uid)?.freeRoll;
  }

  /**
   * A random quality step (0 to MOD_QUALITY_STEPS, the top one a perfect roll). A blessing rolls it `extra` more
   * times and keeps the best, so a perfect roll is likelier.
   */
  private rollQuality(extra = 0): number {
    // Timeless Arsenal: one more try on every roll, on top of any others.
    if (this.hasRegFlag('betterRolls')) extra++;
    let q = 0;
    for (let i = 0; i <= extra && q < MOD_QUALITY_STEPS; i++) q = Math.max(q, Math.min(MOD_QUALITY_STEPS, Math.floor(this.rng() * (MOD_QUALITY_STEPS + 1))));
    return q;
  }

  // ---- Divine Modifications (see DIVINES) ----

  /** 1 in this many Refine or Enchant rolls is Divine (null until the Regression node past the Unbound Fey Grove). */
  get divineOdds(): number | null {
    return this.hasRegFlag('divine3') ? DIVINE_ODDS[2] : this.hasRegFlag('divine2') ? DIVINE_ODDS[1] : this.hasRegFlag('divine1') ? DIVINE_ODDS[0] : null;
  }

  /** The chance one roll is Divine, with `extra` blessed tries (no better than 1 in DIVINE_BEST_ODDS). */
  divineChance(extra = 0): number {
    const odds = this.divineOdds;
    if (!odds) return 0;
    return Math.min(1 / DIVINE_BEST_ODDS, 1 - (1 - 1 / odds) ** (extra + 1));
  }

  /** The pieces a Hunter wears that hold a Divine Modification. */
  divinesOf(who: Shooter): Array<{ uid: number; def: GearDef; dv: DivineDef }> {
    const out: Array<{ uid: number; def: GearDef; dv: DivineDef }> = [];
    for (const it of this.equipped(who)) {
      if (!it || !it.mods?.some((m) => m?.kind === 'enchant' && m.id === 'divine')) continue;
      const def = gearDef(it.base);
      const dv = divineOf(def);
      if (dv) out.push({ uid: it.uid, def, dv });
    }
    return out;
  }

  /** Seconds until a piece's Divine ability is ready (0: ready). */
  divineCd(uid: number): number {
    return this.state.divine.cd[uid] ?? 0;
  }

  divineHeld(uid: number): boolean {
    return this.state.divine.hold.includes(uid);
  }

  /** Hold (waits for a tap once ready) or let it go off by itself. */
  toggleDivineHold(uid: number): void {
    const h = this.state.divine.hold;
    this.state.divine.hold = h.includes(uid) ? h.filter((u) => u !== uid) : [...h, uid];
  }

  /** A piece's Divine cooldown in full (by its rarity: an hour on Very Rare gear, down to 15 minutes on Exalted). */
  divineCooldown(uid: number): number {
    const it = this.gearItem(uid);
    return it ? divineCooldownOf(gearDef(it.base)) : DIVINE_COOLDOWN;
  }

  /** It went off: back to its full cooldown. */
  spendDivine(uid: number): void {
    this.state.divine.cd[uid] = this.divineCooldown(uid);
  }

  /** While a Divine ability plays out, time stands still: the event and Guardian timers too (set by the field). */
  timeFrozen = false;
  /** Every kill pays this many times over (a Divine field clear, while it lands). */
  killPay = 1;
  /** Divine buffs running: each one's strength and seconds left. */
  divineBuffs: Partial<Record<DivineStat, { mult: number; left: number }>> = {};

  /** A Divine buff's strength while it runs (1 when none). */
  divineMult(stat: DivineStat): number {
    const b = this.divineBuffs[stat];
    return b && b.left > 0 ? b.mult : 1;
  }

  divineActive(stat: DivineStat): boolean {
    return (this.divineBuffs[stat]?.left ?? 0) > 0;
  }

  addDivineBuff(stat: DivineStat, mult: number, sec: number): void {
    this.divineBuffs[stat] = { mult, left: sec };
  }

  /** The Divine cooldowns run down (not while time is frozen), and Hunters stationed away let theirs go off. */
  private tickDivine(dt: number): void {
    if (this.timeFrozen) return;
    const cd = this.state.divine.cd;
    for (const k of Object.keys(cd)) {
      cd[k] -= dt;
      if (cd[k] <= 0) delete cd[k];
    }
    for (const k of Object.keys(this.divineBuffs) as DivineStat[]) {
      const b = this.divineBuffs[k]!;
      if ((b.left -= dt) <= 0) delete this.divineBuffs[k];
    }
    // Away from your field: a stationed Hunter's field clear pays as DIVINE_FIELD_KILLS kills there, ×DIVINE_PAY.
    for (const area of AREAS) {
      if (area.id === this.state.area) continue;
      const rates = this.stationRates.get(area.id)?.rates;
      if (!rates || !(rates.killsTotal > 0)) continue;
      for (const who of this.stationedIn(area.id))
        for (const d of this.divinesOf(who)) {
          if (this.divineCd(d.uid) > 0 || this.divineHeld(d.uid) || d.dv.effect.kind !== 'clear') continue;
          this.spendDivine(d.uid);
          this.accrue(area.id, rates, (DIVINE_FIELD_KILLS * DIVINE_PAY * (d.dv.effect.pay ?? 1)) / rates.killsTotal, true);
        }
    }
  }

  /** What time away pays over playing, in full: the shop's offline items and the Regression Tree's (see offlineRamp). */
  private get dream(): number {
    return this.premiumMult('offline') * this.regMult('offline');
  }

  /** `sec` of offline earnings at once (Elixir of Ages, events): where you are, and unless `here`, wherever Hunters are stationed. */
  skipTime(sec: number, here = false): { gold: number; materials: Partial<Record<MaterialId, number>> } {
    const s = this.state;
    const gold0 = s.gold;
    const mats0 = { ...s.materials };
    const dream = this.dream;
    this.accrue(s.area, this.ratesFor(s.area, ['main', ...this.helpersHere], OFFLINE_EFFICIENCY * dream), sec, true);
    for (const area of AREAS) {
      const group = this.stationedIn(area.id);
      if (here || area.id === s.area || !group.length) continue;
      this.accrue(area.id, this.ratesFor(area.id, group, this.stationEfficiency * OFFLINE_EFFICIENCY * dream), sec, true);
    }
    const materials: Partial<Record<MaterialId, number>> = {};
    for (const m of Object.keys(s.materials) as MaterialId[]) if (s.materials[m] > mats0[m]) materials[m] = s.materials[m] - mats0[m];
    return { gold: s.gold - gold0, materials };
  }

  /** Rarities above its gear a new Refine or Enchant roll can reach: one each for Enhanced and Ultimate Modification. */
  get modTiersUp(): number {
    return (this.hasRegFlag('enhancedMods') ? 1 : 0) + (this.hasRegFlag('ultimateMods') ? 1 : 0);
  }

  /** Chance one option of a roll comes out perfect, with `extra` blessed rolls. */
  perfectChance(extra = 0): number {
    return 1 - (MOD_QUALITY_STEPS / (MOD_QUALITY_STEPS + 1)) ** (extra + 1);
  }

  /**
   * How many choices a roll offers (pick one). 2 to start; crafted items will raise it, up to 5 by the
   * Void Rift.
   */
  /**
   * Choices a Refine or Enchant roll draws: 2, plus one each for Wider Horizons and Endless Possibilities (the
   * Regression web's only).
   */
  get modChoices(): number {
    const nodes = (this.hasRegFlag('moreChoices1') ? 1 : 0) + (this.hasRegFlag('moreChoices2') ? 1 : 0);
    return MOD_CHOICES + nodes;
  }

  /** The choices a piece is waiting on you to pick from (a roll you've paid for), if any. */
  pendingMod(uid: number): PendingMod | null {
    return this.gearItem(uid)?.pending ?? null;
  }

  /**
   * Rolls a slot, for gold: `modChoices` random modifiers that fit the piece (different ones while there are
   * enough), each at a random strength. They wait on the piece until you pick one (see chooseMod).
   */
  rollMod(uid: number, slot: number, kind: 'refine' | 'enchant', reroll = false): GearMod[] | null {
    const item = this.gearItem(uid);
    if (!item || item.pending || !(kind === 'refine' ? this.canRefine(uid, slot) : this.canEnchant(uid, slot))) return null;
    const options: GearMod[] = [];
    // A blessing from Kargesh's or Marceline's minigame: this roll's qualities get extra tries (a charge used up now).
    const bm: MinigameId = kind === 'refine' ? 'forgeStrike' : 'runeMatch';
    let extra = this.blessingCharges(kind) > 0 ? this.state.blessings[kind] : 0;
    // An Immaculate charge (the Expert play's): one more try.
    if (extra && this.spendExpert(bm)) extra++;
    if (extra) this.spendBuff(bm);
    // Enhanced / Ultimate Modification: this roll's ceiling reaches one or two rarities higher.
    const up = this.modTiersUp;
    const tier = up ? { t: up } : {};
    if (kind === 'refine') {
      let pool = this.refinesFor(uid);
      for (let i = 0; i < this.modChoices; i++) {
        if (!pool.length) pool = this.refinesFor(uid);
        const stat = pool[Math.min(pool.length - 1, Math.floor(this.rng() * pool.length))];
        pool = pool.filter((x) => x !== stat);
        options.push({ kind: 'refine', stat, q: this.rollQuality(extra), ...tier });
      }
    } else {
      let pool = this.enchantsFor(uid, slot);
      for (let i = 0; i < this.modChoices; i++) {
        if (!pool.length) pool = this.enchantsFor(uid, slot);
        const total = pool.reduce((sum, id) => sum + ENCHANTS[id].weight, 0);
        let r = this.rng() * total;
        const id = pool.find((x) => (r -= ENCHANTS[x].weight) < 0) ?? pool[pool.length - 1];
        pool = pool.filter((x) => x !== id);
        // A perfect chance rolls its power twice and keeps the better one.
        const q = this.rollQuality(extra);
        let p = this.rollQuality(extra);
        if (q >= MOD_QUALITY_STEPS && ENCHANTS[id].power) p = Math.max(p, this.rollQuality());
        options.push({ kind: 'enchant', id, q, p, ...tier });
      }
    }
    // A Divine Modification: one chance a roll (a piece holds one at most); it takes one of the choices' places.
    const others = this.modSlots(uid).filter((_, i) => i !== slot);
    if (!others.some((m) => m?.kind === 'enchant' && m.id === 'divine') && divineOf(gearDef(item.base)) && this.rng() < this.divineChance(extra)) {
      options[Math.floor(this.rng() * options.length)] = { kind: 'enchant', id: 'divine', q: MOD_QUALITY_STEPS };
    }
    // Enhanced Forging: every other roll is free (a paid roll earns the next).
    if (this.freeRollFor(uid)) item.freeRoll = undefined;
    else if (this.luckyFree()) {
      // Lucky Streak: this one cost nothing.
    } else {
      const mats = kind === 'refine' ? this.refineCostOf(uid) : this.enchantCostOf(uid);
      const gold = this.modGoldOf(uid, kind);
      this.spend(mats);
      this.state.gold -= gold;
      invest(item, gold, mats);
      if (this.hasRegFlag('freeReroll')) item.freeRoll = true;
    }
    item.pending = { slot, kind, options };
    const st = this.state.stats;
    if (reroll) st.rerolls++;
    else if (kind === 'refine') st.refines++;
    else st.enchants++;
    return options;
  }

  /** Picks one of a roll's choices: it goes into the rolled slot, replacing what was there. */
  chooseMod(uid: number, index: number): GearMod | null {
    const item = this.gearItem(uid);
    const p = item?.pending;
    const mod = p?.options[index];
    if (!item || !p || !mod) return null;
    item.mods = this.modSlots(uid);
    item.mods[p.slot] = mod;
    item.pending = undefined;
    this.changedWorn(uid);
    this.prestigeCheckPerfect(uid);
    return mod;
  }

  /** The waiting choices can be swapped for a fresh roll (it costs what a roll does). */
  canReroll(uid: number): boolean {
    const p = this.pendingMod(uid);
    return !!p && (p.kind === 'refine' ? this.canRefine(uid, p.slot) : this.canEnchant(uid, p.slot));
  }

  /** Rolls the waiting slot again, for the same cost as a roll: its choices are replaced by new ones. */
  rerollMod(uid: number): GearMod[] | null {
    const item = this.gearItem(uid);
    const p = item?.pending;
    if (!item || !p || !this.canReroll(uid)) return null;
    item.pending = undefined;
    const options = this.rollMod(uid, p.slot, p.kind, true);
    if (!options) item.pending = p;
    return options;
  }

  /** Refines a slot and takes the first choice (a quick roll; the Modify window lets you pick). */
  refine(uid: number, slot: number): GearMod | null {
    return this.rollMod(uid, slot, 'refine') ? this.chooseMod(uid, 0) : null;
  }

  /** Enchants a slot and takes the first choice. */
  enchant(uid: number, slot: number): GearMod | null {
    return this.rollMod(uid, slot, 'enchant') ? this.chooseMod(uid, 0) : null;
  }

  canCraftGear(id: GearId): boolean {
    return !gearDef(id).starter && this.hasMaterials(gearCost(gearDef(id), 0));
  }

  /** Crafts a new 1★ piece into the inventory (2★ with Masterwork). */
  craftGear(id: GearId): GearItem | null {
    if (!this.canCraftGear(id)) return null;
    const cost = gearCost(gearDef(id), 0);
    this.spend(cost);
    const item: GearItem = { uid: this.state.nextGearUid++, base: id, stars: 1, invested: { gold: 0, mats: { ...cost } } };
    // Masterwork: crafted at 2★ (where it can take stars), that star free.
    const d = gearDef(id);
    if (this.hasRegFlag('masterwork') && MAX_STARS >= 2 && (Object.keys(d.stats).length || d.weaponClass || d.effect)) {
      item.stars = 2;
      item.freeStar = true;
    }
    this.state.inventory.push(item);
    this.state.stats.gearCrafted++;
    if (!this.state.crafted.includes(id)) this.state.crafted.push(id);
    return item;
  }

  gearUpgradeCost(uid: number): Partial<Record<MaterialId, number>> | null {
    const item = this.gearItem(uid);
    // Pieces with no stats (Common Clothes) have nothing to improve.
    const def = item ? gearDef(item.base) : null;
    if (!item || !def || item.stars >= MAX_STARS || (!Object.keys(def.stats).length && !def.weaponClass && !def.effect)) return null;
    const cost = gearCost(gearDef(item.base), item.stars);
    // Fine Tuning (Reginald's Expert buff): a charge halves the next star.
    if (this.expertCharges('clockworkTower') > 0) for (const m of Object.keys(cost) as MaterialId[]) cost[m] = Math.ceil(cost[m]! * EXPERT_TUNING);
    return cost;
  }

  /** Gold to upgrade a piece to its next star (null when it can't be upgraded). */
  gearUpgradeGold(uid: number): number | null {
    const item = this.gearItem(uid);
    return item && this.gearUpgradeCost(uid) ? gearUpgradeGold(gearDef(item.base), item.stars) * (this.expertCharges('clockworkTower') > 0 ? EXPERT_TUNING : 1) : null;
  }

  /** Upgrading costs materials and gold. */
  canUpgradeGear(uid: number): boolean {
    const cost = this.gearUpgradeCost(uid);
    return !!cost && this.hasMaterials(cost) && this.state.gold >= (this.gearUpgradeGold(uid) ?? Infinity);
  }

  upgradeGear(uid: number): boolean {
    if (!this.canUpgradeGear(uid)) return false;
    const item = this.gearItem(uid)!;
    if (!this.luckyFree()) {
      const gold = this.gearUpgradeGold(uid)!;
      const mats = this.gearUpgradeCost(uid)!;
      this.state.gold -= gold;
      this.spend(mats);
      invest(item, gold, mats);
    }
    this.spendExpert('clockworkTower');
    item.stars++;
    this.state.stats.starsAdded++;
    this.changedWorn(uid);
    this.prestigeCheckPerfect(uid);
    return true;
  }

  /** The share of a piece's cost salvaging returns: half, or all of it with Thrifty Hands. */
  get salvageShare(): number {
    return this.hasRegFlag('fullSalvage') ? 1 : SALVAGE_REFUND;
  }

  /** Materials returned for salvaging a piece: half of everything spent on it (all with Thrifty Hands). */
  salvageValue(uid: number): Partial<Record<MaterialId, number>> {
    const item = this.gearItem(uid);
    const out: Partial<Record<MaterialId, number>> = {};
    if (!item) return out;
    // Starting gear was free: only its stars count.
    // (A star Masterwork gave free isn't returned either.)
    for (let l = gearDef(item.base).starter ? 1 : 0; l < item.stars; l++) {
      if (l === 1 && item.freeStar) continue;
      for (const [m, n] of Object.entries(gearCost(gearDef(item.base), l)) as [MaterialId, number][]) out[m] = (out[m] ?? 0) + n;
    }
    // The modifiers it holds now (not ones they replaced: those costs are gone) return what they cost too.
    for (const mod of this.modSlots(uid))
      if (mod) for (const [m, n] of Object.entries(this.modCostFor(gearDef(item.base), mod.kind)) as [MaterialId, number][]) out[m] = (out[m] ?? 0) + n;
    for (const m of Object.keys(out) as MaterialId[]) out[m] = Math.floor(out[m]! * this.salvageShare);
    return out;
  }

  /** Gold returned for salvaging a piece: half what its current modifiers cost. */
  salvageGold(uid: number): number {
    const item = this.gearItem(uid);
    if (!item) return 0;
    return Math.floor(this.modSlots(uid).reduce((sum, mod) => sum + (mod ? this.modGoldFor(gearDef(item.base), mod.kind) : 0), 0) * this.salvageShare);
  }

  /** Destroys a piece for some of its materials. Worn gear can't be salvaged: take it off first. */
  salvageGear(uid: number): boolean {
    if (!this.gearItem(uid) || this.wearerOf(uid)) return false;
    const refund = this.salvageValue(uid);
    this.state.gold += this.salvageGold(uid);
    for (const [m, n] of Object.entries(refund) as [MaterialId, number][]) this.state.materials[m] += n;
    const base = this.gearItem(uid)!.base;
    this.state.inventory = this.state.inventory.filter((g) => g.uid !== uid);
    this.state.stats.salvaged++;
    this.prestigeSalvage(base);
    return true;
  }

  /** Can this Hunter wear gear right now? (you always can; others once recruited) */
  canWear(who: Wearer): boolean {
    return who === 'main' || this.state.hunters[who].recruited;
  }

  /**
   * Puts a piece into a Hunter's slot (null empties it). The piece must fit the slot's kind;
   * if someone else was wearing it, it moves over.
   */
  equip(who: Wearer, slot: number, uid: number | null): boolean {
    const slots = this.slotsOf(who);
    if (!this.canWear(who) || slot < 0 || slot >= slots.length) return false;
    if (uid !== null) {
      const item = this.gearItem(uid);
      if (!item || !slotAccepts(slots[slot], gearDef(item.base))) return false;
      this.changedWorn(uid); // whoever wore it before loses it
      // Off whoever wears it (and out of any second slot that has closed since).
      for (const uids of Object.values(this.state.equipment)) if (uids) for (let j = 0; j < uids.length; j++) if (uids[j] === uid) uids[j] = null;
    }
    const list = (this.state.equipment[who] ??= slots.map(() => null));
    while (list.length < slots.length) list.push(null);
    list[slot] = uid;
    this.changedFor(who);
    return true;
  }

  private hasMaterials(cost: Partial<Record<MaterialId, number>>): boolean {
    return (Object.entries(cost) as [MaterialId, number][]).every(([m, n]) => this.state.materials[m] >= n);
  }

  private spend(cost: Partial<Record<MaterialId, number>>): void {
    for (const [m, n] of Object.entries(cost) as [MaterialId, number][]) this.state.materials[m] -= n;
  }

  // ---- Areas ----

  get area(): AreaId {
    return this.state.area;
  }

  isAreaUnlocked(id: AreaId): boolean {
    return this.state.areas[id].unlocked;
  }

  get unlockedAreas(): AreaId[] {
    return AREAS.filter((a) => this.isAreaUnlocked(a.id)).map((a) => a.id);
  }

  /** The next area this one's Guardian leads to, if it's still locked. */
  get lockedNext(): AreaId | null {
    const next = nextAreaOf(this.state.area);
    return next && !this.isAreaUnlocked(next.id) ? next.id : null;
  }

  /** The Guardian Challenge for this area can be started now. */
  get guardianReady(): boolean {
    return this.eventReady(`guardian-${this.state.area}`);
  }

  /** The Guardian is a giant version of the area's rarest monster. */
  get guardianType(): EnemyId {
    return GUARDIAN_ENEMY[this.state.area];
  }

  /** The Guardian's health: less with a Giant Slayer charge spent on this challenge (as if hit harder). */
  get guardianHp(): number {
    return this.guardianHpIn(this.state.area);
  }

  /** An area's Guardian's health. The Time Eater grows with every timeline it has swallowed (timeEaterGrowth). */
  guardianHpIn(area: AreaId): number {
    const fed = GUARDIAN_ENEMY[area] === 'timeEater' ? timeEaterGrowth(this.state.regression.runs) : this.doomMult;
    return this.areaStats(area).guardian * this.regMult('enemyHp') * fed;
  }

  /** Impending Doom: every Guardian but the Time Eater has more health and drops more (1 without it). */
  get doomMult(): number {
    return this.hasRegFlag('impendingDoom') ? DOOM_MULT : 1;
  }

  /** A Guardian's Bestiary entry shows once it has been challenged. */
  guardianMet(area: AreaId): boolean {
    return (this.state.events[`guardian-${area}`]?.runs ?? 0) > 0;
  }

  /** A Guardian's Bestiary entry wears its crown once it has been beaten (for the Time Eater, driven back). */
  guardianBeaten(area: AreaId): boolean {
    return (this.state.events[`guardian-${area}`]?.completed ?? 0) > 0;
  }

  /** In the Bound Void Rift (the Void Rift once its Regression node is owned): drawn in negative. */
  get boundHere(): boolean {
    return this.state.area === 'rift' && this.isUnbound('rift');
  }

  /** The Time Eater can be slain for good (not just driven back at half its health) once the Unbound Void Rift is yours. */
  get timeEaterMortal(): boolean {
    return this.ownsReg('unbound-rift');
  }

  travel(id: AreaId): boolean {
    if (!this.isAreaUnlocked(id) || id === this.state.area) return false;
    this.moveTo(id);
    return true;
  }

  /** Goes to an area (travel checks it's open; Boss Rush goes to the Bound Void Rift regardless, and back). */
  private moveTo(id: AreaId): void {
    this.state.area = id;
    this.endGuardian();
    this.endEvent();
    this.emit({ type: 'travel' });
    this.rev++;
  }

  /** Starts this area's Guardian Challenge event. */
  challengeGuardian(): boolean {
    return this.startEvent(`guardian-${this.state.area}`);
  }

  // ---- Events ----

  /**
   * Unlocked once enough monsters have been slain in its area (and the area is open). A Guardian Challenge also
   * waits for its area's first event to be survived once (unless that Guardian has been beaten before), and a
   * minigame opens once the Hunter who stars in it has been recruited.
   */
  eventUnlocked(id: string): boolean {
    const def = EVENTS.find((e) => e.id === id); // e.g. the final area has no Guardian Challenge
    // Boss Rush: open with its Regression node, from any area (it takes you to the Bound Void Rift).
    if (def?.kind === 'rush') return this.hasRegFlag('bossRush');
    if (!def || !this.isAreaUnlocked(def.area)) return false;
    // The Rift Echo opens once the Rift's Shadow Tide has been survived; other minigames once their Hunter is recruited.
    if (def.echo) return this.eventCompletions(def.requires!.event) >= def.requires!.times;
    if (def.kind === 'minigame') return !!def.hunter && this.state.hunters[def.hunter].recruited;
    if (def.requires && this.eventCompletions(def.requires.event) < def.requires.times && this.eventCompletions(id) === 0) return false;
    return this.eventProgress(id) >= this.eventUnlockKills(id);
  }

  /**
   * Kills an event needs to open: its own count, halved for a Guardian Challenge with Old Rivals, and more for an
   * Original Guardian in the second and third Regressions (UNSTEADY_MASTERY).
   */
  eventUnlockKills(id: string): number {
    const def = EVENTS.find((e) => e.id === id);
    if (!def) return 0;
    if (def.kind !== 'guardian') return def.unlockKills;
    const unsteady = def.area && !this.isUnbound(def.area) ? (UNSTEADY_MASTERY[this.state.regression.runs] ?? 1) : 1;
    return Math.ceil(def.unlockKills * unsteady * (this.hasRegFlag('oldRivals') ? OLD_RIVALS_SHARE : 1));
  }

  /** What still stands between an event and unlocking: the event it waits on, if its kills are done. */
  eventWaitingOn(id: string): EventDef | null {
    const def = EVENTS.find((e) => e.id === id);
    if (!def?.requires || this.eventCompletions(id) > 0 || this.eventCompletions(def.requires.event) >= def.requires.times) return null;
    return eventDef(def.requires.event);
  }

  /** Kills counting toward unlocking an event: every kill in its area, or only its archetype's (e.g. slimes). */
  eventProgress(id: string): number {
    const def = EVENTS.find((e) => e.id === id);
    if (!def) return 0;
    if (!def.unlockArchetype) return this.state.areas[def.area].kills;
    return ENEMIES.filter((e) => e.area === def.area && e.archetype === def.unlockArchetype).reduce((n, e) => n + this.state.bestiary[e.id].kills, 0);
  }

  /** Event energy now (fractional: the next point fills in over ENERGY_REGEN seconds). */
  get energy(): number {
    return this.state.energy;
  }

  /** Energy an event costs to start. */
  /**
   * Energy an event costs: a Guardian Challenge costs none while you hold a Giant Slayer charge (Lilith's Spirit Slide),
   * nor does the day's first minigame (Well Rested), nor a swarm (Call to Arms) or minigame (Daydreams) saved up while you were away.
   */
  energyCost(id: string): number {
    const def = eventDef(id);
    if (def.kind === 'guardian' && this.buffLeft('icebreaker') >= 1) return 0;
    if (def.kind === 'minigame' && (this.wellRested || this.state.freeMinigame)) return 0;
    if (def.kind === 'swarm' && this.state.freeSwarm) return 0;
    return eventEnergyCost(def);
  }

  /** Seconds until the next whole point of energy (0 when full). */
  get energyNextIn(): number {
    const e = this.state.energy;
    return e >= this.energyMax ? 0 : (Math.floor(e + 1e-9) + 1 - e) * this.energyRegen;
  }

  // ---- Minigame buffs ----

  /** A minigame buff's tank: seconds left (timed) or charges. */
  buffLeft(id: MinigameId): number {
    return this.state.buffs[id] ?? 0;
  }

  /** A buff is working: charges held, or time left (timed ones only while you play, not for time away). */
  buffOn(id: MinigameId): boolean {
    return this.buffLeft(id) > 0 && !(this.noBuffs && MINIGAME_BUFFS[id].kind === 'timed');
  }

  /** How strongly a buff works: 0 when off, 1 when on, ECHO_MULT while a Rift Echo play's doubled time lasts. */
  buffPower(id: MinigameId): number {
    if (!this.buffOn(id)) return 0;
    return MINIGAME_BUFFS[id].kind === 'timed' && (this.state.echo[id] ?? 0) > 0 ? ECHO_MULT : 1;
  }

  /** Seconds left of a timed buff's doubled strength (from a Rift Echo play). */
  echoLeft(id: MinigameId): number {
    return this.state.echo[id] ?? 0;
  }

  /** What a play of a minigame adds to its buff for a score (nothing for a score of 0). */
  buffGain(mg: MinigameId, id: string, score: number, expert = false, song?: SongId): number {
    const b = MINIGAME_BUFFS[mg];
    const def = eventDef(id);
    const par = parOf(def, song);
    if (score <= 0) return 0;
    // An Expert play fills more: as a normal play at 1 to 3 stars, then on up to ×3 at 5.
    const k = expert ? Math.max(0.5, 0.5 * (1 + this.starsFor(id, score, true, song))) : Math.max(0.5, Math.min(1.5, score / par));
    // The Rift Echo: twice the time, or twice the charges.
    const echo = def.echo ? ECHO_MULT : 1;
    if (b.kind === 'timed') return b.per * k * this.premiumMult('buffTime') * echo;
    const extra = this.premiumBonus('charges');
    // Forge Strike and Rune Match: only a score that earns a blessing.
    if (def.blessing) return this.blessingFor(id, score) > 0 ? (b.per + extra) * echo : 0;
    return (Math.max(1, Math.round(b.per * k)) + extra) * echo;
  }

  private fillBuff(mg: MinigameId, id: string, score: number, expert = false, song?: SongId): void {
    const add = this.buffGain(mg, id, score, expert, song);
    if (add <= 0) return;
    // A Rift Echo play can fill a tank to twice its usual cap, and a timed one works at double strength for its time.
    const echo = eventDef(id).echo;
    const cap = this.buffCap(mg) * (echo ? ECHO_MULT : 1);
    this.state.buffs[mg] = Math.max(this.buffLeft(mg), Math.min(cap, this.buffLeft(mg) + add));
    if (echo && MINIGAME_BUFFS[mg].kind === 'timed') this.state.echo[mg] = Math.min(cap, this.echoLeft(mg) + add);
  }

  /** The most a buff's tank holds (more with the Lasting Blessings and Overflowing Charges upgrades). */
  buffCap(id: MinigameId): number {
    const b = MINIGAME_BUFFS[id];
    return b.kind === 'timed' ? b.cap * this.premiumMult('buffTime') : b.cap + 3 * this.premiumBonus('charges');
  }

  // ---- Permanent upgrades (Exalted Gems) ----

  /** The items of a kind you own, added up (Overflowing Charges: extra charges a play). */
  premiumBonus(kind: PremiumId): number {
    let v = 0;
    for (const id of this.state.premium) {
      const it = premiumItem(id);
      if (it?.kind === kind) v += it.value;
    }
    return v;
  }

  /** A kind's multiplier, on top of everything else: 1 + its items' bonuses, times a boost running for it. */
  premiumMult(kind: PremiumId): number {
    return (1 + this.premiumBonus(kind)) * (1 + this.boostBonus(kind as BoostId));
  }

  // ---- Boosts (Exalted Gems): a temporary bonus per kind ----

  /** A boost's bonus while it runs (0 otherwise, and for kinds that have none). */
  boostBonus(kind: BoostId): number {
    const b = this.state.boosts[kind];
    return b && b.left > 0 ? b.value : 0;
  }

  /** Seconds left of a kind's boost (0 when none runs). */
  boostLeft(kind: BoostId): number {
    return this.state.boosts[kind]?.left ?? 0;
  }

  /** How much of a kind's boost is left, 1 (just bought) to 0 (none runs). */
  boostShare(kind: BoostId): number {
    const b = this.state.boosts[kind];
    return b && b.left > 0 ? Math.min(1, b.left / b.full) : 0;
  }

  /** Whether a tier (BOOST_TIERS index) can be bought: none of that kind running, or the same tier (adding time). */
  canBoost(kind: BoostId, tier: number): boolean {
    const t = BOOST_TIERS[tier];
    if (!t || this.state.gems < t.gems) return false;
    const b = this.state.boosts[kind];
    return !b || b.left <= 0 || (b.value === t.gems / 100 && b.left + t.minutes * 60 <= BOOST_MAX_SEC);
  }

  /** Buys a boost: its bonus for its time (or its time added to the same tier already running). */
  buyBoost(kind: BoostId, tier: number): boolean {
    if (!BOOST_IDS.includes(kind) || !this.canBoost(kind, tier)) return false;
    const t = BOOST_TIERS[tier];
    this.state.gems -= t.gems;
    const left = this.boostLeft(kind);
    const full = left + t.minutes * 60;
    this.state.boosts[kind] = { value: t.gems / 100, left: full, full };
    this.rev++;
    return true;
  }

  /** Boosts run down (`dt` seconds), ending at 0. */
  private tickBoosts(dt: number): void {
    for (const id of Object.keys(this.state.boosts) as BoostId[]) {
      const b = this.state.boosts[id]!;
      b.left -= dt;
      if (b.left <= 0) {
        delete this.state.boosts[id];
        this.rev++;
      }
    }
  }

  ownsPremium(id: string): boolean {
    return this.state.premium.includes(id);
  }

  /** Today's items on sale (picked when the day turns; bought ones stay on the stall, sold). */
  get shopItems(): PremiumItem[] {
    this.rollQuests();
    return this.state.shop.items.map((id) => premiumItem(id)!).filter(Boolean);
  }

  /** Buys one of today's items. */
  buyPremium(id: string): boolean {
    const it = premiumItem(id);
    if (!it || this.ownsPremium(id) || !this.state.shop.items.includes(id) || this.state.gems < it.cost) return false;
    this.state.gems -= it.cost;
    this.state.premium.push(id);
    this.rev++;
    return true;
  }

  /** A day's six items: a shuffle of the ones you don't own, seeded by the date so it holds all day. */
  private stockShop(day: string): void {
    let h = 2166136261;
    for (let i = 0; i < day.length; i++) h = Math.imul(h ^ day.charCodeAt(i), 16777619);
    const rand = () => {
      h = Math.imul(h ^ (h >>> 15), 2246822507);
      h = Math.imul(h ^ (h >>> 13), 3266489909);
      h ^= h >>> 16;
      return (h >>> 0) / 4294967296;
    };
    const pool = PREMIUM_ITEMS.filter((it) => !this.ownsPremium(it.id)).map((it) => it.id);
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    this.state.shop = { day, items: pool.slice(0, SHOP_DAILY_ITEMS) };
  }

  /** The Monster Merchant's materials today (a shuffle seeded by the date, so they hold all day). */
  get merchantOffers(): MaterialId[] {
    const day = dayKey(this.clock());
    if (this.state.merchant.day !== day) {
      const offers = shuffle([...MERCHANT_MATERIALS], seeded(`merchant:${day}`)).slice(0, MERCHANT_DAILY);
      this.state.merchant = { day, offers, traded: [] };
    }
    return this.state.merchant.offers;
  }

  /**
   * What the Monster Merchant asks of a material: MERCHANT_AMOUNT, ×your Regression Tree's drop and spawn bonuses (so a
   * trade always takes about as much farming as in the first run), at two significant figures.
   */
  get merchantAmount(): number {
    const raw = MERCHANT_AMOUNT * this.regMult('drops') * this.regMult('spawn');
    const e = 10 ** Math.max(0, Math.floor(Math.log10(raw)) - 1);
    return Math.round(raw / e) * e;
  }

  /** The material a day's offer stands for: once its area is Unbound (the original no longer drops), its Unbound copy. */
  merchantMaterial(m: MaterialId): MaterialId {
    const source = ENEMIES.find((e) => enemyDrops(e).includes(m));
    return source && this.isUnbound(source.area) && !isUnboundId(m) ? (unboundId(m as BaseMaterialId) as MaterialId) : m;
  }

  /** Whether today's offer for a material is open and you have the amount he asks. */
  canTrade(m: MaterialId): boolean {
    return this.merchantOffers.includes(m) && !this.state.merchant.traded.includes(m) && this.state.materials[this.merchantMaterial(m)] >= this.merchantAmount;
  }

  /** Trades the amount he asks of a material (or its Unbound copy) for MERCHANT_GEMS gems (once a day each). */
  tradeMaterial(m: MaterialId): boolean {
    if (!this.canTrade(m)) return false;
    this.state.materials[this.merchantMaterial(m)] -= this.merchantAmount;
    this.state.merchant.traded.push(m);
    this.state.gems += MERCHANT_GEMS;
    return true;
  }

  /** The run's worth toward Memory Shards (gold, materials, gear and Upgrades, in gold). */
  get runWorth(): RunWorth {
    return runWorth(this.state);
  }

  /** Memory Shards a Regression would pay now. */
  get shardsNow(): number {
    return shardsNow(this.state);
  }

  /** You can regress once the Time Release is crafted (from the shards of the Time Eater, brought to half its health). */
  get canRegress(): boolean {
    return this.state.regression.unlocked;
  }

  // ---- Regression Tree ----

  private regCache: { tree: Record<string, number>; version: number; mult: Partial<Record<RegKind, number>> } | null = null;
  private regVersion = 0;
  /**
   * Goes up whenever something that changes what a group earns happens: training, skill points, gear (equipped,
   * upgraded, refined or enchanted, crafted upgrades), the monsters' levels and evolutions, who's stationed where,
   * Regression and shop perks. A stationed group's rates are worked out again only when it (or the group's sample,
   * or which timed buffs are on) has changed, never on a timer.
   */
  rev = 0;
  /** The same, per area: a change to one area's Hunters or monsters (see changedIn). */
  private areaRev = new Map<AreaId, number>();

  /** Something about `area`'s Hunters or monsters changed (null: nowhere that's farmed, e.g. a resting Hunter). */
  private changedIn(area: AreaId | null): void {
    if (!area) return;
    // The best area's monsters set a raised area's too (areaBoost).
    const raised = this.state.totem?.area;
    for (const a of new Set([area, ...(raised && area === this.totemTop(raised) ? [raised] : [])])) this.areaRev.set(a, (this.areaRev.get(a) ?? 0) + 1);
  }

  /** A Hunter changed (trained, learned, re-geared): their area's numbers. */
  private changedFor(who: Wearer): void {
    this.changedIn(this.areaOfHunter(who as Shooter));
  }

  /** A piece of gear changed: its wearer's area, if anyone wears it. */
  private changedWorn(uid: number): void {
    const who = this.wearerOf(uid);
    if (who) this.changedFor(who.who);
  }

  /** Which version of `area`'s Hunters and monsters this is (it goes up with any change there, or anywhere). */
  areaVersion(area: AreaId): string {
    return `${this.rev}.${this.areaRev.get(area) ?? 0}`;
  }
  private autoAge = 0;
  /** Seconds before Call to Arms and Daydreams may spend a full energy bar again (set on coming back). */
  private idleHold = 0;

  /** Owns a Regression Tree node. */
  // ---- Item Prestige: one feat per piece (PRESTIGE), its bonus for good; an Unbound copy shares its original's ----

  /** Item Prestige is open (its node is owned): feats count from then on. */
  get prestigeOpen(): boolean {
    return this.ownsReg('itemPrestige');
  }

  /** The original piece a piece's prestige belongs to. */
  prestigeKey(id: GearId): string {
    return unboundBase(id);
  }

  prestigeDone(id: GearId): boolean {
    return this.state.regression.prestige.done.includes(this.prestigeKey(id));
  }

  /** Each part of a piece's feat: how far along it is, and how far it has to go. */
  prestigeParts(id: GearId): Array<{ feat: PrestigeFeat; have: number; need: number }> {
    const key = this.prestigeKey(id);
    const def = PRESTIGE[key];
    if (!def) return [];
    const prog = this.state.regression.prestige.prog[key] ?? [];
    const done = this.prestigeDone(id);
    return def.feats.map((feat, i) => ({ feat, have: done ? feat.count * this.partScale(feat) : Math.min(feat.count * this.partScale(feat), prog[i] ?? 0), need: feat.count * this.partScale(feat) }));
  }

  /** A part's progress is counted in units of this many (a Hand It Down: its count on each of its Hunters). */
  private partScale(feat: PrestigeFeat): number {
    return feat.kind === 'handDown' ? feat.hunters : 1;
  }

  /** How far a piece is toward its whole feat (every part added up), and how far it has to go. */
  prestigeProgress(id: GearId): { have: number; need: number } {
    let have = 0;
    let need = 0;
    for (const p of this.prestigeParts(id)) {
      have += p.have;
      need += p.need;
    }
    return { have, need };
  }

  /** Every part of a piece's feat is done (it still has to be Prestiged, for its cost). */
  prestigeReady(id: GearId): boolean {
    if (this.prestigeDone(id)) return false;
    const parts = this.prestigeParts(id);
    return parts.length > 0 && parts.every((p) => p.have >= p.need);
  }

  /** What Prestiging a piece costs, once its feat is done. */
  prestigeCost(id: GearId): Partial<Record<MaterialId, number>> {
    return PRESTIGE[this.prestigeKey(id)]?.cost ?? {};
  }

  /**
   * What a Prestige can pay with for a material in its cost: the material itself and its Unbound copy, either or both
   * (an Unbound area's own materials stop dropping, so its copies count the same).
   */
  prestigeHave(m: MaterialId): number {
    const held = (id: string) => this.state.materials[id as MaterialId] ?? 0;
    return held(m) + (isUnboundId(m) ? 0 : held(unboundId(m)));
  }

  canPrestige(id: GearId): boolean {
    return this.prestigeReady(id) && (Object.entries(this.prestigeCost(id)) as [MaterialId, number][]).every(([m, n]) => this.prestigeHave(m) >= n);
  }

  /** Prestiges a piece whose feat is done: pays its cost, and its bonus is yours for good. */
  prestigeItem(id: GearId): boolean {
    if (!this.canPrestige(id)) return false;
    const key = this.prestigeKey(id);
    // The material itself first (it no longer drops once its area is Unbound), then its Unbound copy.
    for (const [m, n] of Object.entries(this.prestigeCost(id)) as [MaterialId, number][]) {
      const own = Math.min(n, this.state.materials[m] ?? 0);
      this.state.materials[m] -= own;
      if (n > own) this.state.materials[unboundId(m) as MaterialId] -= n - own;
    }
    const p = this.state.regression.prestige;
    delete p.prog[key];
    for (const k of Object.keys(p.hands ?? {})) if (k.startsWith(`${key}#`)) delete p.hands![k];
    p.done.push(key);
    this.prestigeCache = null;
    this.emit({ type: 'prestige', gear: key as GearId });
    return true;
  }

  /** Adds toward one part of a piece's feat (`set`: puts it there instead, for parts that are measured, not added up). */
  private prestigeAdd(key: string, part: number, n: number, set = false): void {
    const p = this.state.regression.prestige;
    const def = PRESTIGE[key];
    if (!def || !(n > 0 || set) || p.done.includes(key)) return;
    const feat = def.feats[part];
    if (!feat) return;
    const need = feat.count * this.partScale(feat);
    const prog = (p.prog[key] ??= def.feats.map(() => 0));
    const was = prog[part] ?? 0;
    if (was >= need) return;
    prog[part] = Math.min(need, set ? n : was + n);
    if (prog[part] >= need && def.feats.every((f, i) => (prog[i] ?? 0) >= f.count * this.partScale(f))) this.emit({ type: 'prestigeReady', gear: key as GearId });
  }

  /** Every feat part of one kind, for feats that count whatever's worn (minigames, salvage, hoarding). */
  private static unwornFeats: Map<PrestigeFeatKind, Array<{ key: string; part: number; feat: PrestigeFeat }>> | null = null;
  /** Forgets the index of unworn feats (for tests that change PRESTIGE). */
  static resetPrestigeIndex(): void {
    Game.unwornFeats = null;
  }
  private unworn(kind: PrestigeFeatKind): Array<{ key: string; part: number; feat: PrestigeFeat }> {
    let m = Game.unwornFeats;
    if (!m) {
      m = new Map();
      for (const [key, def] of Object.entries(PRESTIGE))
        def.feats.forEach((feat, part) => {
          if (WORN_FEATS.has(feat.kind)) return;
          const list = m!.get(feat.kind) ?? [];
          list.push({ key, part, feat });
          m!.set(feat.kind, list);
        });
      Game.unwornFeats = m;
    }
    return m.get(kind) ?? [];
  }

  private wornCache = new Map<Shooter, { sig: string; list: Array<{ key: string; part: number; feat: PrestigeFeat }>; keys: Set<string> }>();
  /** The feat parts of the pieces `who` wears (each piece once), and the pieces themselves. */
  private wornFeats(who: Shooter): { list: Array<{ key: string; part: number; feat: PrestigeFeat }>; keys: Set<string> } {
    return this.memo('wornFeats', who, () => this.wornFeatsNow(who));
  }
  private wornFeatsNow(who: Shooter): { list: Array<{ key: string; part: number; feat: PrestigeFeat }>; keys: Set<string> } {
    const eq = this.state.equipment[who] ?? [];
    const sig = `${eq.join(',')}|${this.state.regression.prestige.done.length}`;
    const c = this.wornCache.get(who);
    if (c && c.sig === sig) return c;
    const list: Array<{ key: string; part: number; feat: PrestigeFeat }> = [];
    const keys = new Set<string>();
    for (const it of eq) {
      const item = it === null ? undefined : this.gearItem(it);
      if (!item) continue;
      const key = this.prestigeKey(item.base);
      if (keys.has(key)) continue;
      keys.add(key);
      if (this.state.regression.prestige.done.includes(key)) continue;
      PRESTIGE[key]?.feats.forEach((feat, part) => {
        if (WORN_FEATS.has(feat.kind)) list.push({ key, part, feat });
      });
    }
    const out = { sig, list, keys };
    this.wornCache.set(who, out);
    return out;
  }

  /** `who` has a worn feat part of this kind (a quick check for the battlefield's busy paths). */
  prestigeWants(who: Shooter, kind: PrestigeFeatKind): boolean {
    return this.prestigeOpen && this.wornFeats(who).list.some((f) => f.feat.kind === kind);
  }

  /**
   * Kills of `enemy` in `area` by `who` (`golden` of them gold monsters): toward the kill, bane, set, Hand It Down
   * and gold-monster feats of the pieces they wear.
   */
  prestigeKills(who: Shooter, area: AreaId, enemy: EnemyId, n: number, golden = 0): void {
    if (n <= 0 || !this.prestigeOpen) return;
    const mult = this.expertKillMult(enemy, area);
    const { list, keys } = this.wornFeats(who);
    for (const { key, part, feat } of list) {
      switch (feat.kind) {
        case 'kills':
          if (feat.area === area && (!feat.enemies || feat.enemies.includes(enemy))) this.prestigeAdd(key, part, n * mult);
          break;
        case 'bane':
          if (enemyDef(enemy).archetype === feat.archetype) this.prestigeAdd(key, part, n * mult);
          break;
        case 'golden':
          if (feat.area === area && golden > 0) this.prestigeAdd(key, part, golden);
          break;
        case 'set': {
          const set = PRESTIGE_SETS[feat.set];
          if (feat.area === area && set && set.pieces.every((pc) => keys.has(pc))) this.prestigeAdd(key, part, n * mult);
          break;
        }
        case 'handDown': {
          if (feat.area !== area) break;
          const p = this.state.regression.prestige;
          const hk = `${key}#${part}`;
          const h = ((p.hands ??= {})[hk] ??= {});
          h[who] = Math.min(feat.count, (h[who] ?? 0) + n * mult);
          const top = Object.values(h).map((v) => v ?? 0).sort((a, b) => b - a).slice(0, feat.hunters);
          this.prestigeAdd(key, part, top.reduce((sum, v) => sum + v, 0), true);
          break;
        }
      }
    }
  }

  /** A Guardian slain in `area` (`mult`: Giant's Bane): every Hunter in the fight wearing a Guardian feat counts it. */
  prestigeGuardian(area: AreaId, group: Shooter[], mult = 1): void {
    if (!this.prestigeOpen) return;
    for (const who of group) for (const { key, part, feat } of this.wornFeats(who).list) if (feat.kind === 'guardian' && feat.area === area) this.prestigeAdd(key, part, mult);
  }

  /** A swarm or Guardian fight won in `area`: Untouchable feats of the Hunters who were never stunned in it. */
  prestigeUntouched(area: AreaId, group: Shooter[]): void {
    if (!this.prestigeOpen) return;
    for (const who of group) for (const { key, part, feat } of this.wornFeats(who).list) if (feat.kind === 'untouchable' && feat.area === area) this.prestigeAdd(key, part, 1);
  }

  /** A hit or attack on the battlefield: an overkill (`v`: × the monster's health), a crowd (`v` monsters) or a status. */
  prestigeHit(who: Shooter, kind: 'overkill' | 'crowd' | 'status', v: number, dtype?: DamageType): void {
    if (!this.prestigeOpen) return;
    for (const { key, part, feat } of this.wornFeats(who).list) {
      if (feat.kind !== kind) continue;
      if (feat.kind === 'overkill' && v >= feat.mult) this.prestigeAdd(key, part, 1);
      else if (feat.kind === 'crowd' && v === feat.targets) this.prestigeAdd(key, part, 1);
      else if (feat.kind === 'status' && dtype === feat.dtype) this.prestigeAdd(key, part, 1);
    }
  }

  /** The thresholds `who`'s worn crowd feats ask for (the battlefield reports an attack reaching each). */
  crowdTargets(who: Shooter): number[] {
    if (!this.prestigeOpen) return [];
    return this.wornFeats(who).list.flatMap((f) => (f.feat.kind === 'crowd' ? [f.feat.targets] : []));
  }

  /** The overkill an attack by `who` must reach to count, if they wear an Overkill feat (the lowest). */
  overkillAt(who: Shooter): number {
    if (!this.prestigeOpen) return Infinity;
    let m = Infinity;
    for (const f of this.wornFeats(who).list) if (f.feat.kind === 'overkill') m = Math.min(m, f.feat.mult);
    return m;
  }

  /** Seconds a Hunter spent stationed away from you: toward Far Afield feats (counted in hours). */
  prestigeStationed(who: Shooter, seconds: number): void {
    if (!this.prestigeOpen || seconds <= 0) return;
    for (const { key, part, feat } of this.wornFeats(who).list) if (feat.kind === 'farAfield') this.prestigeAdd(key, part, seconds / 3600);
  }

  /** A minigame play (any, worn or not): its plays, stars and points. */
  prestigeMinigame(game: MinigameId, stars: number, score: number): void {
    if (!this.prestigeOpen) return;
    for (const { key, part, feat } of this.unworn('minigame')) {
      if (feat.kind !== 'minigame' || feat.game !== game) continue;
      this.prestigeAdd(key, part, feat.measure === 'plays' ? 1 : feat.measure === 'stars' ? stars : score);
    }
  }

  /** Pieces salvaged (by hand or automatically): toward the Salvage feats of their type. */
  prestigeSalvage(base: GearId, n = 1): void {
    if (!this.prestigeOpen) return;
    const type = gearTypeKey(gearDef(base));
    for (const { key, part, feat } of this.unworn('salvage')) if (feat.kind === 'salvage' && feat.type === type) this.prestigeAdd(key, part, n);
  }

  private hoardIndex: Map<MaterialId, Array<{ key: string; part: number }>> | null = null;
  /** A material gathered: toward the Hoard feats that ask for it. */
  prestigeHoard(m: MaterialId, n: number): void {
    if (!this.prestigeOpen || n <= 0) return;
    if (!this.hoardIndex) {
      this.hoardIndex = new Map();
      for (const f of this.unworn('hoard')) if (f.feat.kind === 'hoard') this.hoardIndex.set(f.feat.material, [...(this.hoardIndex.get(f.feat.material) ?? []), f]);
    }
    for (const f of this.hoardIndex.get(m) ?? []) this.prestigeAdd(f.key, f.part, n);
  }

  /** A piece changed (a star, a modifier): its Perfected feat is done once it's at 5★ with a perfect modifier in every slot. */
  private prestigeCheckPerfect(uid: number): void {
    if (!this.prestigeOpen) return;
    const item = this.gearItem(uid);
    if (!item || item.stars < MAX_STARS) return;
    const slots = this.modSlots(uid);
    if (!slots.length || !slots.every((m) => m && modPerfect(m))) return;
    const key = this.prestigeKey(item.base);
    PRESTIGE[key]?.feats.forEach((feat, part) => {
      if (feat.kind === 'perfected') this.prestigeAdd(key, part, 1);
    });
  }

  private prestigeCache: { done: string[]; n: number; bonuses: PrestigeBonus[]; special: Map<PrestigeSpecial, number> } | null = null;
  /** The bonuses of every Prestiged piece. */
  prestigeBonuses(): PrestigeBonus[] {
    const done = this.state.regression.prestige.done;
    let c = this.prestigeCache;
    if (!c || c.done !== done || c.n !== done.length) {
      const bonuses = done.flatMap((k) => (PRESTIGE[k] ? [PRESTIGE[k].bonus] : []));
      const special = new Map<PrestigeSpecial, number>();
      for (const b of bonuses) if (b.kind === 'special') special.set(b.id, (special.get(b.id) ?? 0) + b.v);
      this.prestigeCache = c = { done, n: done.length, bonuses, special };
    }
    return c.bonuses;
  }

  /** The total of one special across every Prestiged piece (0 without any). */
  prestigeSpecial(id: PrestigeSpecial): number {
    this.prestigeBonuses();
    return this.prestigeCache!.special.get(id) ?? 0;
  }

  /** How much more of every stat a piece gives, from Prestiged pieces of its type. */
  prestigeTypeMult(def: GearDef): number {
    let v = 0;
    for (const b of this.prestigeBonuses())
      if (b.kind === 'typeStats' && ((b.armor && b.armor === def.armorType) || (b.acc && b.acc === def.accType) || (b.trinket && b.trinket === def.trinket))) v += b.v;
    return v;
  }

  ownsReg(id: string): boolean {
    return (this.state.regression.tree[id] ?? 0) > 0;
  }

  /** Everything the Regression Tree multiplies a kind by (1 with nothing bought). */
  regMult(kind: RegKind): number {
    const tree = this.state.regression.tree;
    if (!this.regCache || this.regCache.tree !== tree || this.regCache.version !== this.regVersion) {
      this.regCache = { tree, version: this.regVersion, mult: {} };
    }
    return (this.regCache.mult[kind] ??= regTreeMult(tree, kind));
  }

  /**
   * A node can be bought once a node it's linked to is owned (the centre needs nothing). An Unbound area that isn't
   * for sale yet lets you through: once it's within reach, the nodes past it open as if it were owned.
   */
  regReachable(id: string, seen: Set<string> = new Set()): boolean {
    const n = regNode(id);
    if (!n) return false;
    if (n.ring === 0) return true;
    seen.add(id);
    const through = (other: string) => this.ownsReg(other) || (!seen.has(other) && !!regNode(other)?.soon && this.regReachable(other, seen));
    return REGRESSION_LINKS.some(([a, b]) => (a === id && through(b)) || (b === id && through(a)));
  }

  /** Shards a node costs (Infinity once owned, or not for sale yet). */
  regCostOf(id: string): number {
    const n = regNode(id);
    return !n || n.soon || this.ownsReg(id) ? Infinity : n.cost;
  }

  canBuyReg(id: string): boolean {
    const needs = regNode(id)?.needs;
    // An area waiting on one that isn't for sale yet is waiting on nothing.
    const met = !needs || this.ownsReg(needs) || !!regNode(needs)?.soon;
    return this.regReachable(id) && met && this.state.regression.shards >= this.regCostOf(id);
  }

  /** The web shows what you own and the nodes joined to it, nothing further (so the Unbound timeline stays hidden). */
  regVisible(id: string): boolean {
    return this.ownsReg(id) || this.regReachable(id);
  }

  /** Buys a node with Memory Shards. */
  buyReg(id: string): boolean {
    if (!this.canBuyReg(id)) return false;
    const r = this.state.regression;
    r.shards -= this.regCostOf(id);
    if (this.state.totem && this.state.totem.area === regNode(id)?.area) this.lowerTotem(true);
    r.tree[id] = 1;
    // An area turned Unbound takes a Totem of its own kind: the original's is gone.
    const area = regNode(id)?.area;
    if (area) {
      delete this.state.totemCharge[area];
      const old = totemId(area);
      if (old) this.state.items[old] = 0;
    }
    // The Unbound Woods: your starting pieces become their Unbound copies.
    if (id === 'unbound-forest') unboundKit(this.state, this.state.inventory.map((it) => it.uid));
    this.regVersion++;
    this.rev++;
    return true;
  }

  /** Perpetual Growth: the most of your gold one purchase may cost. */
  setAutoShare(share: number): void {
    if ((AUTO_EMPOWER_SHARES as readonly number[]).includes(share)) this.state.regression.autoShare = share;
  }

  /** Is this area Unbound (its node on the Unbound ring owned)? It takes the original's place, far stronger. */
  isUnbound(area: AreaId): boolean {
    return this.ownsReg(`unbound-${area}`);
  }

  /** Where you are became Unbound and you haven't been here since: the first arrival is still to be shown. */
  get newlyUnbound(): boolean {
    return this.isUnbound(this.state.area) && !this.state.regression.ubEntered.includes(this.state.area);
  }

  /** The small line under an area's name: "Unbound" ("Bound", the Void Rift), or nothing. */
  areaTag(area: AreaId): string {
    return this.isUnbound(area) ? txt(area === 'rift' ? 'game.areaTag.bound' : 'game.areaTag.unbound') : '';
  }

  /** An area's numbers: its own, or its Unbound self's (area 13 and on) once it's Unbound. */
  areaStats(area: AreaId): AreaDef {
    return this.isUnbound(area) ? unboundAreaDef(area) : areaDef(area);
  }

  // ---- Totems ----

  /**
   * What a Totem raises its area to: the best area you've opened of its own kind (the one whose monsters pay the most).
   * An original area's never reaches an Unbound one's health and gold; an Unbound area's has a Totem of its own for that.
   */
  totemTop(area: AreaId): AreaId {
    const unbound = this.isUnbound(area);
    return this.unlockedAreas.filter((a) => this.isUnbound(a) === unbound).reduce((best, a) => (this.areaStats(a).gold > this.areaStats(best).gold ? a : best), area);
  }

  /** The Totem an area takes now: its original's, its Unbound self's, or none (the Void Rift). */
  totemOf(area: AreaId): ItemDef | null {
    const id = totemId(area, this.isUnbound(area));
    return id && itemDef(id);
  }

  /** Whether an area's Totem has been crafted. */
  ownsTotem(area: AreaId): boolean {
    const it = this.totemOf(area);
    return !!it && this.state.items[it.id] > 0;
  }

  /** Whether an area's Totem is standing. */
  totemUp(area: AreaId): boolean {
    return this.state.totem?.area === area;
  }

  /** Seconds an area's Totem can still stand: its Guardian, beaten, adds to it (chargeTotem). */
  totemCharge(area: AreaId): number {
    return this.state.totemCharge[area] ?? 0;
  }

  /** The area's Guardian beaten `wins` times over: its Totem, once crafted, gains charge. */
  private chargeTotem(area: AreaId, wins: number): void {
    if (!this.ownsTotem(area)) return;
    this.state.totemCharge[area] = Math.min(TOTEM_MAX_SEC, this.totemCharge(area) + TOTEM_WIN_SEC * wins);
    this.emit({ type: 'totemCharged', area });
  }

  /**
   * Whether an area's Totem can be raised: charged, not in the best area of its kind (there's nothing to raise it to), and not
   * while an event runs where you are if that would change the monsters there (they're replaced by new ones).
   */
  canRaiseTotem(area: AreaId): boolean {
    if (!this.ownsTotem(area) || !(this.totemCharge(area) > 0) || !this.isAreaUnlocked(area) || area === this.totemTop(area) || this.totemUp(area)) return false;
    return !this.eventRunning || (this.state.area !== area && !this.totemUp(this.state.area));
  }

  /** Raises an area's Totem; one standing elsewhere comes down, keeping the charge it has left. */
  raiseTotem(area: AreaId): boolean {
    if (!this.canRaiseTotem(area)) return false;
    this.lowerTotem();
    // What was measured there was against the monsters as they were: kept for when the Totem comes down.
    const s = this.state;
    const sample = s.samples[area];
    delete s.samples[area];
    s.totem = { area, ...(sample ? { sample } : {}) };
    this.rev++;
    this.changedIn(area);
    this.emit({ type: 'totem', area, up: true });
    return true;
  }

  /** Whether the Totem standing can be taken down now (see canRaiseTotem). */
  get canTakeDownTotem(): boolean {
    return !!this.state.totem && !(this.eventRunning && this.totemUp(this.state.area));
  }

  /** Takes the standing Totem down, keeping the charge it has left. */
  takeDownTotem(): boolean {
    if (!this.canTakeDownTotem) return false;
    this.lowerTotem();
    return true;
  }

  /** Brings the standing Totem down. Its charge `spent`, it's used up: another has to be crafted. */
  private lowerTotem(spent = false): void {
    const s = this.state;
    if (!s.totem) return;
    const { area, sample } = s.totem;
    s.totem = null;
    if (spent) {
      const it = this.totemOf(area);
      if (it) s.items[it.id] = 0;
      delete s.totemCharge[area];
    }
    delete s.samples[area];
    if (sample) s.samples[area] = sample;
    this.rev++;
    this.changedIn(area);
    this.emit({ type: 'totem', area, up: false, ...(spent ? { spent } : {}) });
  }

  /**
   * The standing Totem's charge running down: real time, whether or not it's doing you any good. An event where it stands
   * is played out first.
   */
  private tickTotem(dt: number): void {
    const area = this.state.totem?.area;
    if (!area) return;
    this.state.totemCharge[area] = Math.max(0, this.totemCharge(area) - dt);
    if (!this.totemCharge(area) && this.canTakeDownTotem) this.lowerTotem(true);
  }

  /**
   * How much more health and gold than their own a raised area's monsters have (×1 without its Totem standing): what
   * brings all the health and gold it sends a second up to the best area's, levels, evolutions and how many monsters
   * come counted. A team that keeps up there earns the same as in the best area, never more. (The areas' own numbers
   * wouldn't do: old monsters at high levels pay ×30 the gold for ×7 the health and come ×7 as often, so they'd earn up
   * to 40 times the best area's.)
   */
  areaBoost(area: AreaId): { hp: number; gold: number } {
    return this.totemUp(area) ? this.totemBoost(area) : { hp: 1, gold: 1 };
  }

  /** What an area's Totem does to its monsters' health and gold, standing or not. */
  totemBoost(area: AreaId): { hp: number; gold: number } {
    const best = this.totemTop(area);
    if (area === best) return { hp: 1, gold: 1 };
    const own = this.areaFlow(area);
    const top = this.areaFlow(best);
    return { hp: Math.max(1, top.hp / own.hp), gold: Math.max(1, top.gold / own.gold) };
  }

  /** The health and gold an area's unlocked monsters send a second in all, without its Totem, events or buffs. */
  private areaFlow(area: AreaId): { hp: number; gold: number } {
    return this.memo('areaFlow', area, () => {
      const base = this.areaStats(area);
      const all = areaEnemies(area).filter((e) => !e.guardianOnly);
      const unlocked = all.filter((e) => this.state.bestiary[e.id].unlocked);
      const open = unlocked.length ? unlocked : all.slice(0, 1);
      let hp = 0;
      let gold = 0;
      for (const def of open) {
        const evo = this.evo(def.id);
        const emp = (stat: 'hp' | 'gold' | 'spawn') => empowerMult(stat, Math.min(this.state.bestiary[def.id].empower, MAX_EMPOWER_SESSIONS));
        const spawn = def.spawn * emp('spawn') * (1 + evo.spawn) * (isGolem(def) ? GOLEM_SPAWN : 1);
        hp += spawn * def.hp * this.hpGrowth(def.id);
        gold += spawn * def.gold * emp('gold') * (1 + evo.gold);
      }
      const horde = this.hordeBonus(area, open.length);
      return { hp: base.hp * hp * horde, gold: base.gold * gold * horde };
    });
  }

  /** What a material drops as in an area: its Unbound copy there once the area is Unbound. */
  /** A monster slain in an Unbound area: the Unbound materials it drops are found (they show in Materials from now on). */
  private findUnbound(type: EnemyId): void {
    const def = enemyDef(type);
    if (!this.isUnbound(def.area)) return;
    const found = this.state.regression.ubFound;
    for (const m of [def.material, ...enemyExtraDrops(def).map((d) => d.material)]) {
      const u = this.dropIn(m, def.area);
      if (isUnboundId(u) && !found.includes(u)) found.push(u);
    }
  }

  /** An Unbound material you've found (or held): it shows in Materials. */
  unboundFound(m: MaterialId): boolean {
    return this.state.regression.ubFound.includes(m) || this.state.materials[m] > 0 || (this.state.stats.matGained[m] ?? 0) > 0;
  }

  dropIn(m: MaterialId, area: AreaId): MaterialId {
    return this.isUnbound(area) && !isUnboundId(m) ? unboundId(m as BaseMaterialId) : m;
  }

  /** Gold to unlock a monster (an Unbound area's are dearer, as its monsters pay more). */
  unlockCostOf(id: EnemyId): number {
    const def = enemyDef(id);
    return enemyUnlockCost(def, this.areaStats(def.area).gold);
  }

  /** Owns a Regression node with this switch (an Unbound cluster's own node, wherever it sits on the ring). */
  hasRegFlag(flag: NonNullable<RegNode['flag']>): boolean {
    return REGRESSION_TREE.some((n) => n.flag === flag && this.ownsReg(n.id));
  }

  /** How well Hunters stationed away from you farm (their full strength; offline time has its own cut). */
  get stationEfficiency(): number {
    // Far Afield (Regression Tree): ×1.5.
    return STATION_EFFICIENCY * this.regMult('station');
  }

  /** Second Station: a Hunter stationed away from you hits harder. */
  private stationDamageMult(who: HunterId): number {
    const at = this.state.hunters[who].station;
    return at && at !== this.state.area && this.hasRegFlag('fullStation') ? 1 + SECOND_STATION_DAMAGE : 1;
  }

  /** Eager Trainer: sessions for your Hunters, cheapest first, while one costs at most AUTO_TRAIN_SHARE of your gold. */
  private autoTrain(): void {
    if (!this.hasRegFlag('autoTrain')) return;
    const who: Wearer[] = ['main', ...HUNTERS.filter((h) => this.state.hunters[h.id].recruited).map((h) => h.id)];
    for (let guard = 0; guard < 200; guard++) {
      let best: { w: Wearer; cost: number } | null = null;
      for (const w of who) {
        const p = this.trainPurchase(w, 1);
        if (p.count > 0 && (!best || p.cost < best.cost)) best = { w, cost: p.cost };
      }
      if (!best || best.cost > AUTO_TRAIN_SHARE * this.state.gold || !this.train(best.w, 1)) break;
    }
  }

  /** Auto Forge: a star on gear your Hunters wear, cheapest first, while it costs at most AUTO_FORGE_SHARE of your gold. */
  private autoForge(): void {
    if (!this.hasRegFlag('autoForge')) return;
    const who: Wearer[] = ['main', ...HUNTERS.filter((h) => this.state.hunters[h.id].recruited).map((h) => h.id)];
    for (let guard = 0; guard < 100; guard++) {
      let best: { uid: number; gold: number } | null = null;
      for (const w of who)
        for (const it of this.equipped(w)) {
          if (!it || !this.canUpgradeGear(it.uid)) continue;
          const gold = this.gearUpgradeGold(it.uid) ?? 0;
          if (!best || gold < best.gold) best = { uid: it.uid, gold };
        }
      if (!best || best.gold > AUTO_FORGE_SHARE * this.state.gold || !this.upgradeGear(best.uid)) break;
    }
  }

  /**
   * Energy that would go to waste (it's full): Call to Arms starts the current area's swarm if it's ready; failing
   * that, Daydreams spends a play on a random minigame you have, filling its buff as if played at par. Neither does
   * until you've been back from being away for IDLE_ENERGY_HOLD (while away: see applyOffline).
   */
  private idleEnergy(): void {
    if (this.idleHold > 0 || this.state.energy < this.energyMax) return;
    if (this.hasRegFlag('callToArms') && !this.eventRunning && !this.guardianActive) {
      const swarm = EVENTS.find((e) => e.area === this.state.area && e.kind === 'swarm' && this.eventReady(e.id));
      // It pays its energy: a free swarm saved up while away is kept for one you start yourself.
      if (swarm && this.startEvent(swarm.id, true)) return;
    }
    const spent = this.daydream(this.state.energy);
    if (spent) this.state.energy -= eventEnergyCost(spent);
  }

  /** Daydreams: a play of a random minigame you have, if `energy` pays for it (the caller takes it off). */
  private daydream(energy: number): EventDef | null {
    if (!this.hasRegFlag('daydreams')) return null;
    const games = EVENTS.filter((e) => e.kind === 'minigame' && !e.echo && e.minigame && this.eventReady(e.id));
    if (!games.length) return null;
    const ev = games[Math.floor(this.rng() * games.length)];
    // A daydream always pays its energy: the Well Rested free play is kept for one you play yourself.
    if (energy < eventEnergyCost(ev)) return null;
    this.fillBuff(ev.minigame!, ev.id, ev.rewards?.par ?? 1);
    this.emit({ type: 'daydream', event: ev.id });
    return ev;
  }

  /**
   * Wild Awakening: unlocks monsters in the areas you've reached, cheapest first, while one costs at most
   * AUTO_UNLOCK_SHARE of your gold (Perpetual Growth then grows them).
   */
  private autoUnlock(): void {
    if (!this.hasRegFlag('autoUnlock')) return;
    const locked = ENEMIES.filter((e) => !e.guardianOnly && !this.state.bestiary[e.id].unlocked && this.isAreaUnlocked(e.area)).sort((a, b) => this.unlockCostOf(a.id) - this.unlockCostOf(b.id));
    for (const e of locked) {
      if (this.unlockCostOf(e.id) > AUTO_UNLOCK_SHARE * this.state.gold) break;
      // One still waiting on its area's kills is passed over (not the end: a cheaper one elsewhere may be ready).
      this.unlockEnemy(e.id);
    }
  }

  /**
   * Perpetual Growth: buys Empower sessions (cheapest first) while one costs at most the chosen share of your
   * gold, then spends evolution points on the first nodes that can be bought.
   */
  private autoEmpower(): void {
    if (!this.ownsReg('autoEmpower') || !this.empowerUnlocked) return;
    const share = this.state.regression.autoShare;
    // Unbound monsters are left to you (their Empower is priced in Unbound gold, and would run away with it).
    const open = ENEMIES.filter((e) => this.isUnlocked(e.id) && !e.guardianOnly && !this.isUnbound(e.area));
    for (let guard = 0; guard < 200; guard++) {
      let best: { id: EnemyId; cost: number } | null = null;
      for (const e of open) {
        const p = this.empowerPurchase(e.id, 1);
        if (p.count > 0 && (!best || p.cost < best.cost)) best = { id: e.id, cost: p.cost };
      }
      if (!best || best.cost > share * this.state.gold || !this.empower(best.id, 1)) break;
    }
    for (const e of open)
      for (let guard = 0; guard < 50 && this.evoPoints(e.id) > 0; guard++) {
        const pick = this.evoTree(e.id).find((n) => this.canEvolve(e.id, n.id));
        if (!pick || !this.evolve(e.id, pick.id)) break;
      }
  }

  /** Seconds for a point of energy (less with the Energy Recharge items). */
  get energyRegen(): number {
    return ENERGY_REGEN / (this.premiumMult('recharge') * this.regMult('energy'));
  }

  /** Spends a charge of a charge buff; false if there was none. */
  private spendBuff(id: MinigameId): boolean {
    const n = this.buffLeft(id);
    if (n < 1) return false;
    this.state.buffs[id] = n - 1;
    if (n - 1 <= 0) {
      delete this.state.buffs[id];
      if (id === 'forgeStrike') this.state.blessings.refine = 0;
      if (id === 'runeMatch') this.state.blessings.enchant = 0;
      delete this.state.expertBuffs[id];
    }
    return true;
  }

  /** Blessed Refines or Enchants left. */
  blessingCharges(kind: 'refine' | 'enchant'): number {
    return this.buffLeft(kind === 'refine' ? 'forgeStrike' : 'runeMatch');
  }

  /** The most energy refills to on its own: 5, or 20 once ads are removed, and up to 10 more from the Vigor items. */
  get energyMax(): number {
    return (this.state.noAds ? ENERGY_MAX_NO_ADS : ENERGY_MAX) + this.premiumBonus('vigor');
  }

  /** Energy ads left today (none once ads are removed). */
  get adsLeft(): number {
    this.rollQuests();
    return this.state.noAds ? 0 : Math.max(0, ENERGY_ADS_PER_DAY - this.state.quests.ads);
  }

  /** A rewarded ad was watched: ENERGY_AD more energy, past the max if need be (3 a day). */
  adEnergy(): boolean {
    if (this.adsLeft <= 0) return false;
    this.state.energy += ENERGY_AD;
    this.state.quests.ads++;
    return true;
  }

  /** Ads removed (a purchase): no more ad offers, and a bar of 20 (more with Vigor items) that refills all the way. */
  removeAds(): void {
    this.state.noAds = true;
  }

  // ---- Exalted Gems and daily / weekly quests ----

  /** Gems bought in the store. */
  addGems(n: number): void {
    this.state.gems += n;
  }

  /**
   * A store purchase, once per transaction `key`: Remove Ads, or a pack's gems. Returns what it gave ('dup' if
   * that transaction was already delivered, null for an unknown product).
   */
  deliverPurchase(productId: string, key: string, gemsFor: (id: string) => number | undefined): 'noAds' | 'gems' | 'dup' | null {
    if (this.state.iapTx.includes(key)) return 'dup';
    let got: 'noAds' | 'gems' | null = null;
    if (productId === 'remove_ads') {
      if (this.state.noAds) return 'dup';
      this.removeAds();
      got = 'noAds';
    } else {
      const n = gemsFor(productId);
      if (!n) return null;
      this.addGems(n);
      got = 'gems';
    }
    this.state.iapTx.push(key);
    if (this.state.iapTx.length > 200) this.state.iapTx.splice(0, this.state.iapTx.length - 200);
    return got;
  }

  /** Starts a new day's (and week's) quests when the local date moves on. */
  rollQuests(): void {
    const q = this.state.quests;
    const now = this.clock();
    const day = dayKey(now);
    const week = weekKey(now);
    if (q.week !== week) {
      q.week = week;
      q.weekly = this.makeWeekly(week);
      q.weeklyClaimed = false;
      q.weekKills = this.state.stats.totalKills;
    }
    if (this.state.shop.day !== day) this.stockShop(day);
    if (q.day !== day) {
      q.day = day;
      q.daily = this.makeDaily(day);
      q.dailyClaimed = false;
      q.checkIn = false;
      q.dailyDone = false;
      q.ads = 0;
      q.dayKills = this.state.stats.totalKills;
    }
  }

  /** The unlocked events of a kind (a minigame once its Hunter is recruited, the Rift Echo after the Shadow Tide). */
  private openEvents(kind: EventDef['kind']): EventDef[] {
    return EVENTS.filter((e) => e.kind === kind && this.eventUnlocked(e.id));
  }

  /**
   * A day's quests: DAILY_QUEST_COUNT unlocked events by name, minigames and battles (swarms and Guardians) taking
   * turns, in a shuffle seeded by the date (so they hold all day); monster slaying fills in if fewer are open.
   */
  private makeDaily(day: string): Quest[] {
    const rand = seeded(`daily:${day}`);
    const games = shuffle(this.openEvents('minigame'), rand);
    const fights = shuffle([...this.openEvents('swarm'), ...this.openEvents('guardian')], rand);
    const out: Quest[] = [];
    for (let i = 0; out.length < DAILY_QUEST_COUNT && (games.length || fights.length); i++) {
      const from = (i % 2 === 0 && games.length) || !fights.length ? games : fights;
      const ev = from.shift()!;
      out.push(ev.kind === 'minigame' ? { kind: 'minigame', need: 1, have: 0, event: ev.id, stars: DAILY_MINIGAME_STARS } : { kind: ev.kind as QuestKind, need: 1, have: 0, event: ev.id });
    }
    if (out.length < DAILY_QUEST_COUNT) out.push({ kind: 'kills', need: DAILY_KILLS, have: 0 });
    return out;
  }

  /**
   * A week's quests: WEEKLY_QUEST_COUNT of the bigger goals whose events are open (seeded by the week), monster slaying
   * if fewer are, and finishing every daily on WEEKLY_DAILIES days. Playing different minigames asks for as many as
   * are open, up to its goal.
   */
  private makeWeekly(week: string): Quest[] {
    const games = this.openEvents('minigame').filter((e) => !e.echo).length;
    const open = (kind: QuestKind) => (kind === 'stars' || kind === 'variety' ? games > 0 : this.openEvents(kind as EventDef['kind']).length > 0);
    const picks = shuffle(WEEKLY_QUESTS.filter((d) => open(d.kind)), seeded(`weekly:${week}`)).slice(0, WEEKLY_QUEST_COUNT);
    const out: Quest[] = picks.map((d) => ({ ...d, need: d.kind === 'variety' ? Math.min(d.need, games) : d.need, have: 0, ...(d.kind === 'variety' ? { got: [] } : {}) }));
    if (out.length < WEEKLY_QUEST_COUNT) out.push({ kind: 'kills', need: WEEKLY_KILLS, have: 0 });
    out.push({ kind: 'dailies', need: WEEKLY_DAILIES, have: 0 });
    return out;
  }

  /**
   * An event finished (a minigame with the stars its score earned): counts toward the quests it meets. A Rift Echo
   * play counts as its game too.
   */
  private questEvent(id: string, stars = 0): void {
    this.rollQuests();
    const def = eventDef(id);
    const mini = def.kind === 'minigame';
    const home = def.echo && def.minigame ? homeEvent(def.minigame).id : null;
    const bump = (quest: Quest) => (quest.have = Math.min(quest.need, quest.have + 1));
    for (const quest of [...this.state.quests.daily, ...this.state.quests.weekly]) {
      if (quest.kind === 'minigame' && mini && (!quest.event || quest.event === id || quest.event === home) && stars >= (quest.stars ?? 1)) bump(quest);
      else if ((quest.kind === 'swarm' || quest.kind === 'guardian') && def.kind === quest.kind && (!quest.event || quest.event === id)) bump(quest);
      else if (quest.kind === 'stars' && mini && stars >= (quest.stars ?? 1)) bump(quest);
      else if (quest.kind === 'variety' && mini && stars >= (quest.stars ?? 1)) {
        const got = (quest.got ??= []);
        const key = home ?? id;
        if (!got.includes(key)) got.push(key);
        quest.have = Math.min(quest.need, got.length);
      }
    }
    this.checkQuests();
  }

  /** Kill quests catch up with your kills; finishing every daily counts a day toward the week's. */
  private checkQuests(): void {
    const q = this.state.quests;
    const kills = this.state.stats.totalKills;
    for (const quest of q.daily) if (quest.kind === 'kills') quest.have = Math.min(quest.need, Math.max(0, kills - q.dayKills));
    for (const quest of q.weekly) if (quest.kind === 'kills') quest.have = Math.min(quest.need, Math.max(0, kills - q.weekKills));
    if (!q.dailyDone && questsDone(q.daily)) {
      q.dailyDone = true;
      for (const quest of q.weekly) if (quest.kind === 'dailies') quest.have = Math.min(quest.need, quest.have + 1);
    }
  }

  /** Today's quests (refreshed). */
  get dailyQuests(): Quest[] {
    this.rollQuests();
    this.checkQuests();
    return this.state.quests.daily;
  }

  get weeklyQuests(): Quest[] {
    this.rollQuests();
    this.checkQuests();
    return this.state.quests.weekly;
  }

  /** Collects GEMS_DAILY once every daily quest is done (once a day). */
  claimDaily(): boolean {
    const q = this.state.quests;
    if (q.dailyClaimed || !questsDone(this.dailyQuests)) return false;
    q.dailyClaimed = true;
    this.state.stats.dailies++;
    this.state.gems += GEMS_DAILY;
    return true;
  }

  claimWeekly(): boolean {
    const q = this.state.quests;
    if (q.weeklyClaimed || !questsDone(this.weeklyQuests)) return false;
    q.weeklyClaimed = true;
    this.state.stats.weeklies++;
    this.state.gems += GEMS_WEEKLY;
    return true;
  }

  /** The daily check-in bonus (after an ad, or straight away once ads are removed), once a day. */
  claimCheckIn(): boolean {
    this.rollQuests();
    if (this.state.quests.checkIn) return false;
    this.state.quests.checkIn = true;
    this.state.gems += GEMS_CHECKIN;
    return true;
  }

  /**
   * The quest log (daily and weekly quests, the check-in) opens once you first arrive in the Restless Graveyard,
   * and stays open.
   */
  get questsOpen(): boolean {
    const at = (id: AreaId) => AREAS.findIndex((a) => a.id === id);
    return this.state.flags.questsIntro || at(this.state.area) >= at('graveyard');
  }

  /** The quest log opens: today's and this week's quests start fresh (nothing earlier counts). */
  openQuestLog(): void {
    if (this.state.flags.questsIntro) return;
    this.state.flags.questsIntro = true;
    const q = this.state.quests;
    q.day = '';
    q.week = '';
    this.rollQuests();
  }

  /** Something in the quest log waiting to be collected. */
  get questsClaimable(): boolean {
    if (!this.questsOpen) return false;
    const q = this.state.quests;
    return (!q.checkIn && this.state.quests.day === dayKey(this.clock())) || (!q.dailyClaimed && questsDone(this.dailyQuests)) || (!q.weeklyClaimed && questsDone(this.weeklyQuests));
  }

  /** Well Rested: the day's free minigame play hasn't been used yet (it comes back at local midnight). */
  get wellRested(): boolean {
    return this.state.freePlayDay !== dayKey(this.clock());
  }

  /** Seconds until there's enough energy for an event (0 if there already is). */
  energyWait(id: string): number {
    if (DEV_FLAGS.energy) return 0;
    return Math.max(0, (this.energyCost(id) - this.state.energy) * this.energyRegen);
  }

  /** Something (a Guardian or a timed event) is running right now. */
  get eventRunning(): boolean {
    return this.guardianActive || this.activeEvent !== null;
  }

  eventReady(id: string): boolean {
    // Nothing starts while a Guardian fight or a timed event (a swarm) is on, minigames included.
    return this.eventUnlocked(id) && this.energyWait(id) <= 0 && !this.eventRunning;
  }

  /** The minigame started last, until it's played or cancelled: what starting it spent, for cancelMinigame. */
  private minigameStart: { id: string; spent: number; freePlayDay: string; freeMinigame: boolean } | null = null;

  /**
   * A minigame backed out of before it began (Cancel on its intro card): its energy comes back, a free play stays
   * unused, and it doesn't count as played.
   */
  cancelMinigame(id: string): void {
    const m = this.minigameStart;
    this.minigameStart = null;
    if (!m || m.id !== id) return;
    this.state.energy += m.spent;
    this.state.freePlayDay = m.freePlayDay;
    this.state.freeMinigame = m.freeMinigame;
    const st = this.state.events[id];
    if (st && st.runs > 0) st.runs--;
  }

  /** Starts an event, travelling to its area first, and spends its energy (`pays`: even if it could have been free). */
  startEvent(id: string, pays = false): boolean {
    if (!this.eventReady(id)) return false;
    const def = eventDef(id);
    const st = this.state.events[id];
    // Well Rested: the day's first minigame play is free.
    const free = def.kind === 'minigame' && this.wellRested;
    const before = { energy: this.state.energy, freePlayDay: this.state.freePlayDay, freeMinigame: this.state.freeMinigame };
    if (!DEV_FLAGS.energy) this.state.energy = Math.max(0, this.state.energy - (pays ? eventEnergyCost(def) : this.energyCost(id)));
    if (def.kind === 'swarm' && !pays) this.state.freeSwarm = false;
    if (free) this.state.freePlayDay = dayKey(this.clock());
    else if (def.kind === 'minigame') this.state.freeMinigame = false;
    if (def.kind === 'minigame') {
      // Played on its own screen; its rewards come from finishMinigame (or cancelMinigame takes it back).
      st.runs++;
      this.minigameStart = { id, spent: before.energy - this.state.energy, freePlayDay: before.freePlayDay, freeMinigame: before.freeMinigame };
      this.emit({ type: 'eventStart', event: id });
      return true;
    }
    const from = this.state.area;
    if (def.area !== this.state.area) {
      // Boss Rush is fought in the Bound Void Rift, open this run or not (and you go back where you were after).
      if (def.kind === 'rush' && !this.isAreaUnlocked(def.area)) this.moveTo(def.area);
      else this.travel(def.area);
    }
    st.runs++;
    this.fightStunned.clear();
    if (def.kind === 'guardian') {
      this.guardianActive = true;
      // Lilith's Giant Slayer: a charge pays for this challenge (it cost no energy).
      this.spendBuff('icebreaker');
      this.emit({ type: 'guardianChallenge' });
    } else {
      this.activeEvent = { id, left: def.duration };
      if (def.kind === 'rush') this.rush = { id, mode: def.rush!, t: 0, out: 0, down: 0, from };
    }
    this.emit({ type: 'eventStart', event: id });
    return true;
  }

  // ---- Boss Rush ----

  /** Every Guardian, in the order of their areas (Time Attack's order). */
  get rushGuardians(): EnemyId[] {
    return AREAS.map((a) => GUARDIAN_ENEMY[a.id]).filter((e): e is EnemyId => !!e);
  }

  /** A Boss Rush Guardian's health: the Bound Time Eater's in Time Attack, else its own area's (Unbound by then). */
  rushHp(type: EnemyId): number {
    if (this.rush?.mode === 'timeAttack') return this.guardianHpIn('rift');
    const area = AREAS.find((a) => GUARDIAN_ENEMY[a.id] === type)?.id ?? 'rift';
    return this.guardianHpIn(area);
  }

  /** The field asks which Guardians come out now (`alive`: how many of the rush's are still standing). */
  rushSpawns(alive: number): EnemyId[] {
    const r = this.rush;
    if (!r) return [];
    const all = this.rushGuardians;
    const random = (not: EnemyId[] = []) => {
      const pool = all.filter((e) => !not.includes(e));
      return pool[Math.min(pool.length - 1, Math.floor(this.rng() * pool.length))];
    };
    const out: EnemyId[] = [];
    if (r.mode === 'timeAttack') {
      if (alive === 0 && r.out < all.length) out.push(all[r.out]);
    } else if (r.mode === 'assault') {
      while (r.out + out.length <= r.t / RUSH_ASSAULT_EVERY) out.push(random());
    } else if (r.out === 0) {
      const a = random();
      out.push(a, random([a]));
    }
    r.out += out.length;
    return out;
  }

  /** A Boss Rush Guardian brought down: its bounty (×RUSH_SPOILS), and the rush won once its last one falls. */
  rushDown(type: EnemyId): KillReward {
    const r = this.rush;
    const s = this.state;
    const area = AREAS.find((a) => GUARDIAN_ENEMY[a.id] === type)?.id ?? 'rift';
    const got: Partial<Record<MaterialId, number>> = {};
    const { gold, amount } = this.guardianSpoils(area, RUSH_SPOILS, (m, n) => {
      if (n <= 0) return;
      this.gainMaterial(m, n);
      got[m] = (got[m] ?? 0) + n;
    });
    if (Object.keys(got).length) this.emit({ type: 'gains', materials: got });
    s.stats.totalKills++;
    if (r) {
      r.down++;
      if ((r.mode === 'timeAttack' && r.down >= this.rushGuardians.length) || (r.mode === 'tagTeam' && r.down >= 2)) this.endRush(true);
    }
    return { gold, material: enemyDef(type).material, amount };
  }

  /** Boss Rush over: won (or Guardian Assault's time up), its best kept: the fastest time, or the most brought down. */
  endRush(won: boolean): void {
    const r = this.rush;
    if (!r) return;
    const st = this.state.events[r.id];
    if (r.mode === 'assault') st.best = Math.max(st.best ?? 0, r.down);
    else if (won) st.best = Math.min(st.best ?? Infinity, Math.max(1, Math.round(r.t)));
    const score = r.mode === 'assault' ? r.down : won ? Math.max(1, Math.round(r.t)) : 0;
    if (score > 0) this.emit({ type: 'score', event: r.id, expert: false, score });
    this.rush = null;
    this.activeEvent = null;
    if (won) this.completeEvent(r.id);
    this.emit({ type: 'eventEnd', event: r.id });
    // Back where you were, if the Rift isn't open this run.
    if (this.state.area !== r.from && !this.isAreaUnlocked(this.state.area)) this.moveTo(r.from);
  }

  /** Seconds of its area's offline gains a swarm survived pays: none until you own an offline node. */
  get swarmAway(): number {
    return this.regMult('offline') > 1 ? SWARM_AWAY : 0;
  }

  /** Ends the running timed event; `completed` if it ran its full length. */
  private endEvent(completed = false): void {
    if (!this.activeEvent) return;
    const id = this.activeEvent.id;
    this.activeEvent = null;
    if (completed) this.completeEvent(id);
    // A swarm survived: Untouchable feats of the Hunters it never stunned, and its pay.
    if (completed && eventDef(id).kind === 'swarm') {
      this.prestigeUntouched(eventDef(id).area, this.untouchedHere());
      // (Its element is picked in a pop-up, for one of the Attunements crafted.)
      if (this.harnessable(id).length) this.state.harnessing.push(id);
      const away = this.swarmAway;
      if (away) this.emit({ type: 'swarmPaid', event: id, away, ...this.skipTime(away, true) });
    }
    this.emit({ type: 'eventEnd', event: id });
  }

  /**
   * A minigame's rewards for a score: gold (and its buffs, given in finishMinigame). `par` points earn
   * MINIGAME_INCOME_NEW seconds of your gold income while its area is the furthest you've reached, MINIGAME_INCOME
   * seconds' after that (so it keeps up with your income), and never less than its old pay of Guardian bounties of the
   * furthest area per point. Once MINIGAME_AWAY seconds' offline gains per `par` come to more gold, it pays those
   * instead (`away` seconds of them, materials and all: see finishMinigame). Points past the top star's score pay a
   * `past` share, in a game that sets one (Norm's Stampede, whose runs go on for minutes).
   */
  minigameReward(id: string, score: number, expert = false, song?: SongId): { gold: number; away?: number } {
    const def = eventDef(id);
    const r = def.rewards;
    if (!r || score <= 0) return { gold: 0 };
    const ex = expert ? EXPERT_MULT : 1;
    const par = parOf(def, song);
    const stars = minigameStars(def, expert, song);
    const over = Math.max(0, score - stars[stars.length - 1]);
    const points = score - over * (1 - (r.past ?? 1));
    const top = this.unlockedAreas[this.unlockedAreas.length - 1];
    const floor = Math.max(this.areaStats(def.area).gold, this.areaStats(top).gold) * GUARDIAN_GOLD_MULT * r.gold * points * (r.par / par);
    const income = this.goldPerSecond() * (def.area === top ? MINIGAME_INCOME_NEW : MINIGAME_INCOME) * (points / par);
    const mult = (def.echo ? ECHO_MULT : 1) * ex;
    const away = MINIGAME_AWAY * (points / par) * mult;
    const gains = this.goldPerSecond() * OFFLINE_EFFICIENCY * this.dream * away;
    const gold = Math.max(floor, income) * mult;
    return gains > gold ? { gold: gains, away } : { gold };
  }

  /** A hit landed on the battlefield: counted toward that Hunter's damage. */
  noteDealt(who: Shooter, dmg: number): void {
    if (!(dmg > 0) || !Number.isFinite(dmg)) return;
    this.dealt.set(who, (this.dealt.get(who) ?? 0) + dmg);
    this.live.dmg.set(who, (this.live.dmg.get(who) ?? 0) + dmg);
  }

  /** Gold a kill on the battlefield paid. */
  noteFieldGold(gold: number): void {
    if (gold > 0 && Number.isFinite(gold)) this.live.gold += gold;
  }

  /** Moves the live window along (every tick). */
  private tickLive(dt: number): void {
    const lv = this.live;
    if (lv.area !== this.state.area) Object.assign(lv, { area: this.state.area, t: 0, dmg: new Map(), gold: 0, past: [] });
    lv.t += dt;
    if (lv.t < 1) return;
    lv.past.push({ dmg: lv.dmg, gold: lv.gold });
    if (lv.past.length > LIVE_WINDOW) lv.past.shift();
    Object.assign(lv, { t: 0, dmg: new Map(), gold: 0 });
  }

  /** Damage per second a Hunter is actually dealing on the battlefield in view (null until a few seconds are in). */
  liveDps(who: Shooter): number | null {
    const past = this.live.past;
    if (past.length < LIVE_MIN) return null;
    return past.reduce((sum, b) => sum + (b.dmg.get(who) ?? 0), 0) / past.length;
  }

  /** Gold per second the battlefield in view is actually earning from its kills (null until a few seconds are in). */
  liveGold(): number | null {
    const past = this.live.past;
    if (past.length < LIVE_MIN) return null;
    return past.reduce((sum, b) => sum + b.gold, 0) / past.length;
  }

  /**
   * A Hunter's damage per second as it actually happens: on the battlefield in view for you and the Hunters beside
   * you, and on their area's background battlefield for a Hunter stationed elsewhere. Null for a resting Hunter, or
   * before there's anything measured.
   */
  actualDps(who: Shooter): number | null {
    if (who === 'main' || this.helpersHere.includes(who)) return this.liveDps(who);
    const station = this.state.hunters[who].station;
    const smp = station ? this.state.samples[station] : undefined;
    if (!smp?.damage || !smp.group.includes(who) || !(smp.seconds > 0)) return null;
    return (smp.damage[who] ?? 0) / smp.seconds;
  }

  /**
   * Gold per second an area brings in: where you are, what its battlefield is actually earning (you and the Hunters
   * beside you); elsewhere, what the Hunters stationed there earn (their background battlefield, at the stationed
   * rate). 0 for an area nobody is farming.
   */
  areaGoldPerSecond(area: AreaId): number {
    if (area === this.state.area) return this.liveGold() ?? this.ratesFor(area, ['main', ...this.helpersHere]).gold;
    const group = this.stationedIn(area);
    return group.length ? (this.cachedStationRates(area, group) ?? this.ratesFor(area, group, this.stationEfficiency)).gold : 0;
  }

  /**
   * Your gold income per second: where you are (with the Hunters beside you) plus every stationed group. Measured
   * from the farming rates, refreshed every few seconds.
   */
  goldPerSecond(): number {
    if (this.goldRate === null || this.goldRateAge >= 5) {
      const s = this.state;
      let gold = this.ratesFor(s.area, ['main', ...this.helpersHere]).gold;
      for (const area of AREAS) {
        const group = area.id === s.area ? [] : this.stationedIn(area.id);
        if (group.length) gold += (this.cachedStationRates(area.id, group) ?? this.ratesFor(area.id, group, this.stationEfficiency)).gold;
      }
      this.goldRate = gold;
      this.goldRateAge = 0;
    }
    return this.goldRate;
  }

  /** Counts seconds of play and keeps the best DPS and gold per second seen (the Account page's records). */
  notePlay(dt: number): void {
    const st = this.state.stats;
    st.played += dt;
    st.bestDps = Math.max(st.bestDps, this.dps);
    st.bestGps = Math.max(st.bestGps, this.goldPerSecond());
    this.earningsLog.play(this.state, dt, this.clock());
  }
  /** What play and times away bring in, kept in the save (Account → Earnings). */
  private earningsLog = new EarningsLog();

  /** Stars (0 to 3) a minigame score earns. */
  starsFor(id: string, score: number, expert = false, song?: SongId): number {
    return score > 0 ? minigameStars(eventDef(id), expert, song).filter((t) => score >= t).length : 0;
  }

  // ---- Ba'al's songs (the Pixie Serenade's) ----

  /** A song's open once you've reached its area, in this run or one before (you've been everywhere once you regress). */
  songOpen(id: SongId): boolean {
    return id === 'magicTemple' || this.state.regression.runs > 0 || this.isAreaUnlocked(songDef(id).area);
  }

  /** The song the next Pixie Serenade plays: the last one picked. */
  get songPick(): SongId {
    return this.songOpen(this.state.songs.pick) ? this.state.songs.pick : 'magicTemple';
  }

  pickSong(id: SongId): void {
    if (this.songOpen(id)) this.state.songs.pick = id;
  }

  /** A song's best score (0 if never played). */
  songBest(id: SongId, expert = false): number {
    const st = this.state.events[homeEvent('pixieSerenade').id];
    return (id === 'magicTemple' ? (expert ? st?.bestExpert : st?.best) : this.state.songs[expert ? 'bestExpert' : 'best'][id]) ?? 0;
  }

  // ---- Expert buffs (EXPERT_BUFFS): earned by Expert plays, on top of the minigame's own buff ----

  /** A timed Expert buff's strength (the stars of the play that last filled it), or 0 while it's empty or off. */
  expertStars(mg: MinigameId): number {
    const b = this.state.expertBuffs[mg];
    return b && b.left > 0 && !this.noBuffs && EXPERT_BUFFS[mg]?.kind === 'timed' ? b.stars : 0;
  }

  /** Charges left of a charge Expert buff (Immaculate Blessings: how many of the blessing's charges are Immaculate). */
  expertCharges(mg: MinigameId): number {
    if (EXPERT_BUFFS[mg]?.kind !== 'charges') return 0;
    const n = Math.floor(this.state.expertBuffs[mg]?.left ?? 0);
    if (mg === 'forgeStrike' || mg === 'runeMatch') return Math.min(n, this.buffLeft(mg));
    return n;
  }

  /** The most charges a charge Expert buff holds (an Immaculate Blessing: as many as the blessing holds). */
  expertCap(mg: MinigameId): number {
    const b = EXPERT_BUFFS[mg];
    return b?.cap ?? this.buffCap(mg);
  }

  /** Spends a charge of a charge Expert buff; false if there was none. */
  private spendExpert(mg: MinigameId): boolean {
    const n = this.expertCharges(mg);
    if (n < 1) return false;
    if (n - 1 <= 0) delete this.state.expertBuffs[mg];
    else this.state.expertBuffs[mg] = { left: n - 1, stars: 1 };
    return true;
  }

  private addExpertCharges(mg: MinigameId, n: number): void {
    if (n <= 0) return;
    this.state.expertBuffs[mg] = { left: Math.min(this.expertCap(mg), this.expertCharges(mg) + n), stars: 1 };
  }

  /** Lucky Streak (Ted's Expert buff): an upgrade or modification spends a charge, with a chance it's free. */
  private luckyFree(): boolean {
    return this.spendExpert('highOrLow') && this.rng() < EXPERT_LUCKY_FREE;
  }

  /** The Guardians Wilhelm's Hunt can slay: those you've beaten (their areas). */
  get huntableGuardians(): AreaId[] {
    const won = this.state.stats.guardiansWon ?? [];
    return AREAS.map((a) => a.id).filter((a) => won.includes(a) || won.includes(`u-${a}`));
  }

  /** Seconds left of an Expert buff. */
  expertLeft(mg: MinigameId): number {
    return this.state.expertBuffs[mg]?.left ?? 0;
  }

  /** What an aimable Expert buff is aimed at: the monster or area chosen, or (until one is) where you are. */
  expertTarget(mg: MinigameId): string {
    const t = this.state.expertTargets[mg];
    if (t) return t;
    const kind = EXPERT_BUFFS[mg]?.target;
    if (kind === 'guardian') {
      const h = this.huntableGuardians;
      return h.includes(this.state.area) ? this.state.area : (h[h.length - 1] ?? this.state.area);
    }
    return kind === 'monster' ? areaEnemies(this.state.area)[0].id : this.state.area;
  }

  setExpertTarget(mg: MinigameId, target: string): void {
    if (EXPERT_BUFFS[mg]?.target) this.state.expertTargets[mg] = target;
  }

  /** The chance a kill of `enemy` pays double gold and materials (Curtain Call, Puppet Show's Expert buff). */
  expertPayChance(enemy: EnemyId): number {
    const c = this.expertStars('puppetShow');
    return c && this.expertTarget('puppetShow') === enemy ? Math.min(1, EXPERT_CURTAIN * c) : 0;
  }

  /** How much a kill of `enemy` in `area` counts toward kill feats: ×2 for the Marked Quarry, and Echoing Hymn's chance on average. */
  expertKillMult(enemy: EnemyId, area: AreaId): number {
    const q = this.expertStars('huntingPractice');
    const h = this.expertStars('pixieSerenade');
    return (q && this.expertTarget('huntingPractice') === enemy ? 2 : 1) * (h && this.expertTarget('pixieSerenade') === area ? 1 + EXPERT_HYMN_DOUBLE * h : 1);
  }

  /** Extra quality rolls a minigame score earns (0 to 3), for the ones that bless Refine or Enchant. */
  blessingFor(id: string, score: number): number {
    const b = eventDef(id).blessing;
    return b ? b.tiers.filter((t) => score >= t).length : 0;
  }

  /**
   * A minigame's Expert version is open: once its area is Unbound. The Rift Echo's opens with the Void Rift Unbound,
   * and plays the hour's game in its Expert version.
   */
  expertUnlocked(id: string): boolean {
    const def = eventDef(id);
    return def.kind === 'minigame' && (DEV_FLAGS.expert || this.isUnbound(def.area));
  }

  /** The Play button plays the Expert version (chosen, and open). */
  playsExpert(id: string): boolean {
    return this.expertUnlocked(id) && !!this.state.events[id]?.expert;
  }

  /** Chooses which version the Play button plays (Expert only once it's open). */
  setExpert(id: string, on: boolean): void {
    const st = this.state.events[id];
    if (!st) return;
    if (on && this.expertUnlocked(id)) st.expert = true;
    else delete st.expert;
  }

  /**
   * A minigame ended with `score` (`expert`: its Expert version): pays out its rewards and counts as completed.
   * `pickHunt`: Wilhelm's Hunt waits for its Guardian to be picked (the game screen asks once it closes, then calls
   * wilhelmHunt); otherwise it goes after the one picked last. `hunt` says it's waiting.
   */
  finishMinigame(id: string, score: number, expert = false, pickHunt = false, songPlayed?: SongId): MinigamePay {
    this.minigameStart = null;
    const song = eventDef(id).minigame === 'pixieSerenade' ? (songPlayed ?? 'magicTemple') : undefined;
    const reward: MinigamePay = this.minigameReward(id, score, expert, song);
    let hunt = false;
    const s = this.state;
    if (reward.away) Object.assign(reward, this.skipTime(reward.away));
    else {
      s.gold += reward.gold;
      s.stats.totalGold += reward.gold;
    }
    if (score > 0) {
      this.completeEvent(id);
      this.questEvent(id, this.starsFor(id, score, expert, song));
    }
    // Item Prestige: every play counts toward the minigame feats (its plays, stars and points), whatever's worn.
    const mgDef = eventDef(id);
    if (mgDef.minigame) this.prestigeMinigame(mgDef.minigame, this.starsFor(id, score, expert, song), score);
    // Kargesh's and Marceline's minigames: a blessing on the next Refine / Enchant, by score (the better one stays).
    const def = eventDef(id);
    if (def.blessing) {
      const tier = this.blessingFor(id, score);
      if (tier > 0) s.blessings[def.blessing.kind] = Math.max(this.blessingCharges(def.blessing.kind) > 0 ? s.blessings[def.blessing.kind] : 0, tier);
    }
    const blessed = def.minigame ? this.buffLeft(def.minigame) : 0;
    if (def.minigame) this.fillBuff(def.minigame, id, score, expert, song);
    // An Expert play also earns its Expert buff, by its stars (a timed one: the latest play's stars set its strength).
    const eb = def.minigame && expert ? EXPERT_BUFFS[def.minigame] : undefined;
    const xs = eb ? this.starsFor(id, score, true, song) : 0;
    if (eb && xs > 0) {
      const mg = def.minigame!;
      if (eb.kind === 'timed') s.expertBuffs[mg] = { left: Math.min(EXPERT_BUFF_CAP, this.expertLeft(mg) + EXPERT_BUFF_PER * xs), stars: xs };
      else if (eb.kind === 'instant') {
        if (pickHunt && this.huntableGuardians.length) hunt = true;
        else this.wilhelmHunt(this.expertTarget(mg) as AreaId);
      }
      // Immaculate Blessings: as many of the blessing's charges as the play earned.
      else if (def.blessing) this.addExpertCharges(mg, Math.max(this.buffGain(mg, id, score, expert, song), this.buffLeft(mg) - blessed));
      else this.addExpertCharges(mg, mg === 'highOrLow' ? EXPERT_LUCKY_CHARGES * xs : EXPERT_CHARGES[xs]);
    }
    if (score > 0) this.emit({ type: 'score', event: def.echo && def.minigame ? homeEvent(def.minigame).id : id, expert, score, ...(song ? { song } : {}) });
    const st = s.events[id];
    if (st) st.played = true;
    // Every song but the first keeps its own best scores.
    if (song && song !== 'magicTemple') {
      const best = s.songs[expert ? 'bestExpert' : 'best'];
      if (score > 0) best[song] = Math.max(best[song] ?? 0, score);
      if (def.echo) s.events[homeEvent('pixieSerenade').id].played = true;
      if (hunt) reward.hunt = true;
      return reward;
    }
    if (st && expert) st.bestExpert = Math.max(st.bestExpert ?? 0, score);
    else if (st) st.best = Math.max(st.best ?? 0, score);
    // A Rift Echo score is also that game's own score (its best and star rank).
    if (def.echo && def.minigame) {
      const hs = s.events[homeEvent(def.minigame).id];
      if (hs) hs.played = true;
      if (hs && expert) hs.bestExpert = Math.max(hs.bestExpert ?? 0, score);
      else if (hs) hs.best = Math.max(hs.best ?? 0, score);
    }
    if (hunt) reward.hunt = true;
    return reward;
  }

  private completeEvent(id: string): void {
    const st = this.state.events[id];
    if (!st) return;
    st.completed++;
    const kind = eventDef(id).kind;
    if (kind === 'swarm') this.state.stats.swarms++;
    else if (kind === 'minigame') this.state.stats.minigames++;
    // Minigames count toward quests from finishMinigame, with their stars.
    if (eventDef(id).kind !== 'minigame') this.questEvent(id);
    this.emit({ type: 'eventComplete', event: id });
  }

  /** The Events tab opens once the Forest's first event (the Slime Swarm, then its Guardian Challenge) unlocks, and stays open. */
  get eventsOpen(): boolean {
    return this.state.flags.eventsIntro || EVENTS.some((e) => e.area === 'forest' && this.eventUnlocked(e.id)) || this.isAreaUnlocked('graveyard');
  }

  /** Times an event has been completed (Guardians beaten, swarms survived). */
  eventCompletions(id: string): number {
    return this.state.events[id]?.completed ?? 0;
  }

  /** Refills event energy (also used for time away). */
  private coolEvents(seconds: number): void {
    // Refills up to the max; an overcharged bar (from an ad) just waits to be spent.
    if (this.state.energy < this.energyMax) this.state.energy = Math.min(this.energyMax, this.state.energy + seconds / this.energyRegen);
    this.goldRateAge += seconds;
  }

  /** Field calls this when it puts the Guardian on the field. */
  /** A Guardian's key in stats.guardiansWon: its area's id, `u-<area>` once the area is Unbound (a Guardian of its own). */
  guardianKey(area: AreaId = this.state.area): string {
    return `${this.isUnbound(area) ? 'u-' : ''}${area}`;
  }

  /** Does this area's Guardian still fight in hyper armor (never beaten)? */
  guardianArmored(area: AreaId = this.state.area): boolean {
    return !(this.state.stats.guardiansWon ?? []).includes(this.guardianKey(area));
  }

  /** Seconds since the Guardian appeared (its fight's clock). */
  get guardianElapsed(): number {
    return GUARDIAN_TIME - this.bossTimer;
  }

  bossSpawned(): void {
    this.bossAlive = true;
    this.bossTimer = GUARDIAN_TIME;
  }

  private endGuardian(): void {
    this.guardianActive = false;
    this.bossAlive = false;
    this.bossTimer = 0;
  }

  // ---- Enemies ----

  isUnlocked(id: EnemyId): boolean {
    return this.state.bestiary[id].unlocked && this.isAreaUnlocked(enemyDef(id).area);
  }

  /** A monster's stats; `calm` leaves out the event running in its area (its usual spawn rate, for swarms). */
  /** A monster's stats, for reading only: within a battlefield frame, everyone who asks gets the same ones. */
  statsOf(id: EnemyId, calm = false): Readonly<EnemyStats> {
    return this.memo2('enemyStats', id, calm, () => this.enemyStatsNow(id, calm));
  }

  enemyStats(id: EnemyId, calm = false): EnemyStats {
    return this.caching ? { ...this.statsOf(id, calm) } : this.enemyStatsNow(id, calm);
  }

  private enemyStatsNow(id: EnemyId, calm: boolean): EnemyStats {
    const def = enemyDef(id);
    const area = this.areaStats(def.area);
    const boost = this.areaBoost(def.area);
    const b = this.state.bestiary[id];
    // A swarm event here: only its archetype spawns, more of them and faster.
    const ev = !calm && this.activeEvent && def.area === this.state.area ? eventDef(this.activeEvent.id) : null;
    const swarm = ev?.kind === 'swarm' ? (def.archetype === ev.archetype ? { spawn: ev.spawnMult ?? 1, speed: ev.speedMult ?? 1 } : { spawn: 0, speed: 1 }) : { spawn: 1, speed: 1 };
    const evo = this.evo(id);
    const emp = (stat: 'hp' | 'gold' | 'drops' | 'spawn' | 'speed') => empowerMult(stat, Math.min(b.empower, MAX_EMPOWER_SESSIONS));
    return {
      id,
      archetype: def.archetype,
      hp: area.hp * boost.hp * def.hp * this.hpGrowth(id) * this.regMult('enemyHp'),
      speed: area.speed * areaWalkMult(def.area) * def.speed * emp('speed') * (1 + evo.speed) * swarm.speed,
      gold: area.gold * boost.gold * def.gold * emp('gold') * (1 + evo.gold) * this.areaPerk(def.area).gold * (1 + BUFF_GOLD * this.buffPower('graveRobbing')) * this.premiumMult('gold') * this.regMult('gold'),
      spawnRate: b.unlocked ? Math.max(def.spawn * emp('spawn') * (1 + evo.spawn) * (isGolem(def) ? GOLEM_SPAWN : 1) * swarm.spawn * this.regMult('spawn') * (this.noHymn ? 1 : 1 + BUFF_ALLURE * this.buffPower('pixieSerenade')), swarm.spawn ? (ev?.minSpawn?.[id] ?? 0) : 0) : 0,
      dropChance: BASE_DROP_CHANCE * (isGolem(def) ? GOLEM_DROPS : 1) * emp('drops') * (1 + evo.drops) * (1 + BUFF_KEEN_EYE * this.buffPower('huntingPractice')) * this.premiumMult('drops') * this.regMult('drops'),
      material: this.dropIn(def.material, def.area),
      split: Math.min(1, evo.split),
      fireTrail: Math.min(1, evo.fireTrail),
      lunge: evo.lunge > 0,
      rise: Math.min(1, evo.rise),
      burst: Math.min(1, evo.burst),
    };
  }

  /** What a monster's Empower levels and evolution multiply its health by, held back while its area has more to unlock (hpHold). */
  private hpGrowth(id: EnemyId): number {
    return Math.min(this.hpGrown(id), this.hpHoldIn(enemyDef(id).area));
  }

  private hpGrown(id: EnemyId): number {
    return empowerMult('hp', Math.min(this.state.bestiary[id].empower, MAX_EMPOWER_SESSIONS)) * (1 + this.evo(id).hp);
  }

  private hpHoldIn(area: AreaId): number {
    const all = areaEnemies(area).filter((e) => !e.guardianOnly);
    return hpHold(all.filter((e) => this.state.bestiary[e.id].unlocked).length, all.length);
  }

  /** A monster whose health is being held back: what at, and the monster to unlock next. Null when it isn't. */
  hpHeld(id: EnemyId): { at: number; next: EnemyId } | null {
    const def = enemyDef(id);
    const at = this.hpHoldIn(def.area);
    if (def.guardianOnly || this.hpGrown(id) <= at) return null;
    const next = areaEnemies(def.area)
      .filter((e) => !e.guardianOnly && !this.state.bestiary[e.id].unlocked)
      .sort((a, b) => a.unlock - b.unlock)[0];
    return next ? { at, next: next.id } : null;
  }

  /** Unlocked enemies of an area (defaults to where you are). */
  roster(area: AreaId = this.state.area): EnemyStats[] {
    return this.memo('roster', area, () => this.rosterNow(area));
  }

  /**
   * A growing horde: from the Restless Graveyard on, every monster unlocked past the first brings more of the whole
   * area (UNLOCK_SPAWN_BONUS each), so each unlock speeds up the kills toward its Guardian.
   */
  private hordeBonus(area: AreaId, unlocked: number): number {
    return 1 + (AREAS.findIndex((a) => a.id === area) >= 2 ? UNLOCK_SPAWN_BONUS * Math.max(0, unlocked - 1) : 0);
  }

  private rosterNow(area: AreaId): EnemyStats[] {
    const here = areaEnemies(area).filter((e) => this.state.bestiary[e.id].unlocked);
    const list = here.map((e) => this.enemyStats(e.id));
    const horde = this.hordeBonus(area, here.length);
    if (horde > 1) for (const e of list) e.spawnRate *= horde;
    // A swarm brings at least SWARM_SPAWN times the area's usual monsters a second (all of its archetype), however
    // busy the area already is.
    const ev = this.activeEvent && area === this.state.area ? eventDef(this.activeEvent.id) : null;
    if (ev?.kind === 'swarm') {
      const usual = here.reduce((sum, e) => sum + this.enemyStats(e.id, true).spawnRate, 0);
      const total = list.reduce((sum, e) => sum + e.spawnRate, 0);
      if (total > 0 && total < usual * SWARM_SPAWN) for (const e of list) e.spawnRate *= (usual * SWARM_SPAWN) / total;
    }
    return list;
  }

  get spawnRate(): number {
    // Boss Rush: only its Guardians come out.
    if (this.rush) return 0;
    return this.roster().reduce((sum, e) => sum + e.spawnRate, 0);
  }

  /** Weighted random pick of which enemy type the next pack is. */
  pickEnemy(): EnemyId {
    const roster = this.roster();
    let roll = this.rng() * roster.reduce((sum, e) => sum + e.spawnRate, 0);
    for (const e of roster) {
      roll -= e.spawnRate;
      if (roll <= 0) return e.id;
    }
    return roster[roster.length - 1]?.id ?? areaEnemies(this.state.area)[0].id;
  }

  // ---- Simulation hooks ----

  /**
   * Runs `fn` (a battlefield frame) with derived stats remembered until it returns: they're asked for thousands of
   * times a frame in a big horde and change only when something is bought, equipped or evolved, which doesn't happen
   * mid-frame (a potion drunk mid-frame counts from the next frame).
   */
  withFrameCache<T>(fn: () => T): T {
    if (this.caching) return fn();
    for (const m of this.frameCache.values()) m.clear();
    this.caching = true;
    try {
      return fn();
    } finally {
      this.caching = false;
    }
  }

  /** `make`'s answer for `key`, worked out once a frame. (`what` is what's asked for: one key made of both would be a new string every time.) */
  private memo<T>(what: string, key: unknown, make: () => T): T {
    if (!this.caching) return make();
    let m = this.frameCache.get(what);
    if (!m) this.frameCache.set(what, (m = new Map()));
    let v = m.get(key) as T | undefined;
    if (v === undefined) {
      v = make();
      m.set(key, v);
    }
    return v;
  }

  private memo2<T>(what: string, a: unknown, b: unknown, make: () => T): T {
    if (!this.caching) return make();
    const m = this.memo(what, a, () => new Map<unknown, T>());
    let v = m.get(b);
    if (v === undefined) {
      v = make();
      m.set(b, v);
    }
    return v;
  }

  tick(dt: number): void {
    this.withFrameCache(() => this.tickNow(dt));
  }

  /**
   * Makes up `seconds` the game stood still for (behind a minigame: see boot.ts), so playing one costs nothing: every
   * clock moves on and stationed Hunters are paid, as in `tick`, and your own group farms at the rates measured for
   * it (its fight wasn't played out). Not time away: nothing here is an offline gain.
   */
  catchUp(seconds: number): void {
    for (let left = seconds; left > 0; left -= CATCH_UP_STEP) {
      const dt = Math.min(left, CATCH_UP_STEP);
      this.withFrameCache(() => {
        this.accrue(this.state.area, this.ratesFor(this.state.area, ['main', ...this.helpersHere]), dt);
        this.tickNow(dt, true);
      });
    }
  }

  /** `unseen`: no fight went on, so the live damage and gold readings are left as they were. */
  private tickNow(dt: number, unseen = false): void {
    const s = this.state;
    if (!unseen) this.tickLive(dt);
    this.coolEvents(dt);
    this.idleHold = Math.max(0, this.idleHold - dt);
    this.autoAge += dt;
    if (this.autoAge >= 2) {
      this.autoAge = 0;
      this.autoUnlock();
      this.autoEmpower();
      this.autoTrain();
      this.autoForge();
      this.idleEnergy();
    }
    this.tickPotions(dt);
    this.questAge += dt;
    if (this.questAge >= 5) {
      this.questAge = 0;
      this.rollQuests();
      this.checkQuests();
    }
    this.tickBoosts(dt);
    this.tickTotem(dt);
    // Timed minigame buffs run down while you play.
    for (const id of Object.keys(s.buffs) as MinigameId[]) if (MINIGAME_BUFFS[id].kind === 'timed') s.buffs[id] = Math.max(0, s.buffs[id]! - dt);
    for (const id of Object.keys(s.expertBuffs) as MinigameId[]) {
      if (EXPERT_BUFFS[id]?.kind !== 'timed') continue;
      s.expertBuffs[id]!.left -= dt;
      if (s.expertBuffs[id]!.left <= 0) delete s.expertBuffs[id];
    }
    for (const id of Object.keys(s.echo) as MinigameId[]) {
      s.echo[id] = Math.min(this.buffLeft(id), s.echo[id]! - dt);
      if (s.echo[id]! <= 0) delete s.echo[id];
    }
    this.tickDivine(dt);
    // A Divine ability playing out stops every clock that counts down a fight.
    if (this.activeEvent && !this.timeFrozen) {
      this.activeEvent.left -= dt;
      if (this.rush) this.rush.t += dt;
      // Boss Rush out of time: Guardian Assault is done (its score stands); the others are lost.
      if (this.activeEvent.left <= 0) {
        if (this.rush) this.endRush(this.rush.mode === 'assault');
        else this.endEvent(true);
      }
    }
    if (this.bossAlive && !this.timeFrozen) {
      this.bossTimer -= dt;
      if (this.bossTimer <= 0) {
        this.endGuardian();
        this.emit({ type: 'guardianFail' });
      }
    }
    // Hunters stationed elsewhere keep farming in the background, together per area. Their rates are worked out
    // once and kept until something that changes them happens (see stationKey): nothing is re-checked on a timer.
    // At most STATION_RECALCS areas are worked out again in one frame (a change that touches every area spreads
    // over a few frames), and what they earn is paid every STATION_STEP seconds rather than every frame (the same
    // total: accrue carries the fractions).
    const buffs = this.timedBuffKey();
    let recalcs = 0;
    for (const area of AREAS) {
      if (area.id === s.area) continue;
      const group = this.stationedIn(area.id);
      if (!group.length) continue;
      const key = this.stationKey(area.id, group, buffs);
      let cached = this.stationRates.get(area.id);
      if (!cached || (cached.key !== key && recalcs < STATION_RECALCS)) {
        recalcs++;
        // What was earned at the old rates is paid first.
        if (cached && cached.pending > 0) this.accrue(area.id, cached.rates, cached.pending);
        cached = { key, rates: this.ratesFor(area.id, group, this.stationEfficiency), pending: 0 };
        this.stationRates.set(area.id, cached);
      }
      cached.pending += dt;
      if (cached.pending >= STATION_STEP) {
        this.accrue(area.id, cached.rates, cached.pending);
        cached.pending = 0;
      }
    }
  }

  /** A stationed group's rates as last worked out (see tick), if they're for this group. */
  private cachedStationRates(area: AreaId, group: Shooter[]): FarmRates | null {
    const c = this.stationRates.get(area);
    return c && c.key === this.stationKey(area, group, this.timedBuffKey()) ? c.rates : null;
  }

  /**
   * What a stationed group's rates were worked out for: the group, any change to its Hunters or the area's monsters
   * (areaVersion), its background sample (a new run counts at once), and which timed buffs are on (they scale the
   * rates; one starting or running out is a change too).
   */
  private stationKey(area: AreaId, group: Shooter[], buffs: string): string {
    return `${group.join(',')}|${this.areaVersion(area)}|${this.state.samples[area]?.seconds ?? 0}|${buffs}`;
  }

  /** The timed buffs on now, and how strongly (a Rift Echo doubles one). */
  private timedBuffKey(): string {
    let key = '';
    for (const id of TIMED_BUFFS) {
      const p = this.buffPower(id);
      if (p > 0) key += `${id}${p},`;
    }
    return key;
  }

  /**
   * Area-wide perks of the Guild Hunters stationed there (Alias the Thief): ×gold for every kill in the area,
   * ×loot chance. Your current area counts the Hunters stationed with you.
   */
  areaPerk(area: AreaId): { gold: number; loot: number } {
    return this.memo('areaPerk', area, () => this.areaPerkNow(area));
  }

  private areaPerkNow(area: AreaId): { gold: number; loot: number } {
    // Loaded Dice (Ted's Card Hop): loot drops twice as often everywhere.
    const out = { gold: 1, loot: 1 + BUFF_LOOT * this.buffPower('highOrLow') };
    for (const h of HUNTERS) {
      if (!this.state.hunters[h.id].recruited || this.state.hunters[h.id].station !== area) continue;
      out.gold *= 1 + (h.areaGold ?? 0);
      out.loot *= 1 + (h.areaLoot ?? 0);
    }
    return out;
  }

  /**
   * A monster in `area` dropped gear: a random piece for the area (see rollLoot), 1★ or sometimes 2★. If its
   * rarity is set to Auto Salvage, it's salvaged straight away (half its materials, like salvaging by hand).
   */
  dropLoot(area: AreaId, quiet = false): { gear: GearId; salvaged: boolean } {
    const rolled = this.pickLoot(area);
    // An Unbound area's loot is the Unbound copy of its piece.
    const def = this.isUnbound(area) && !rolled.unboundOf ? gearDef(unboundId(rolled.id as BaseGearId)) : rolled;
    const stars = this.rng() < LOOT_TWO_STAR + BUFF_LOOT_TWO_STAR * this.buffPower('highOrLow') ? 2 : 1;
    const salvaged = this.state.settings.autoSalvage.includes(def.rarity);
    if (salvaged) {
      this.state.stats.salvaged++;
      this.prestigeSalvage(def.id);
      for (let l = 0; l < stars; l++)
        for (const [m, n] of Object.entries(gearCost(def, l)) as [MaterialId, number][]) this.gainMaterial(m, Math.floor(n * this.salvageShare));
    } else this.state.inventory.push({ uid: this.state.nextGearUid++, base: def.id, stars, invested: { gold: 0, mats: {} } });
    this.state.stats.looted = (this.state.stats.looted ?? 0) + 1;
    if (!quiet) this.emit({ type: 'loot', gear: def.id, stars, salvaged });
    return { gear: def.id, salvaged };
  }

  /**
   * The piece an area's loot brings: from the area's pool (its tier and older, see lootPool), only gear whose every
   * material comes from a monster you've unlocked (a Guardian's only once it's beaten), so loot never runs ahead of
   * what you could craft there. Mostly (all but LOOT_UNCRAFTED_SHARE) a kind you've crafted before; within that,
   * mostly the newest tier among them (LOOT_CURRENT_SHARE).
   */
  private pickLoot(area: AreaId): GearDef {
    const roll = this.rng();
    const tierRoll = this.rng();
    const pick = this.rng();
    const pools = this.lootPools(area);
    if (!pools) return rollLoot(area, tierRoll, pick);
    const side = !pools.fresh.all.length || (pools.crafted.all.length && roll >= LOOT_UNCRAFTED_SHARE) ? pools.crafted : pools.fresh;
    const set = tierRoll < LOOT_CURRENT_SHARE || !side.older.length ? side.current : side.older;
    return set[Math.floor(pick * set.length) % set.length];
  }

  /**
   * An area's loot, sorted the way pickLoot draws from it: reachable pieces of kinds crafted before and new ones, each
   * split into the newest tier and the older ones. Kept until a monster is unlocked, an area opened, a Guardian beaten
   * or a new kind crafted (null: nothing reachable yet).
   */
  private lootPools(area: AreaId): LootPools | null {
    const s = this.state;
    let beaten = 0;
    for (const a of AREAS) if (this.guardianBeaten(a.id)) beaten++;
    let unlocked = 0;
    for (const b of Object.values(s.bestiary)) if (b.unlocked) unlocked++;
    const sig = `${unlocked}:${this.unlockedAreas.length}:${beaten}:${s.crafted.length}`;
    const hit = this.lootCache.get(area);
    if (hit && hit.sig === sig) return hit.pools;
    const reachable = lootPool(area).filter((g) => this.lootReachable(g));
    let pools: LootPools | null = null;
    if (reachable.length) {
      const done = new Set(s.crafted.map((id) => (isUnboundId(id) ? unboundBase(id) : id)));
      const split = (all: GearDef[]) => {
        const top = Math.max(...all.map(gearArea));
        return { all, current: all.filter((g) => gearArea(g) === top), older: all.filter((g) => gearArea(g) < top) };
      };
      pools = { crafted: split(reachable.filter((g) => done.has(g.id))), fresh: split(reachable.filter((g) => !done.has(g.id))) };
    }
    this.lootCache.set(area, { sig, pools });
    return pools;
  }


  /** Whether a piece's every material comes from a monster you've unlocked (a Guardian's: one you've beaten). */
  private lootReachable(g: GearDef): boolean {
    return this.memo('reachable', g.id, () => this.lootReachableNow(g));
  }

  private lootReachableNow(g: GearDef): boolean {
    return (Object.keys(g.recipe) as MaterialId[]).every((m) => {
      const from = materialSources(isUnboundId(m) ? (unboundBase(m) as MaterialId) : m);
      return !from.length || from.some((e) => (e.guardianOnly ? this.guardianBeaten(e.area) : this.isUnlocked(e.id)));
    });
  }

  /** Everything a hand-picked batch of pieces gives back (worn pieces are skipped): materials and gold. */
  salvageTotal(uids: Iterable<number>): { mats: Partial<Record<MaterialId, number>>; gold: number } {
    const mats: Partial<Record<MaterialId, number>> = {};
    let gold = 0;
    for (const uid of uids) {
      if (!this.gearItem(uid) || this.wearerOf(uid)) continue;
      for (const [m, n] of Object.entries(this.salvageValue(uid)) as [MaterialId, number][]) mats[m] = (mats[m] ?? 0) + n;
      gold += this.salvageGold(uid);
    }
    return { mats, gold };
  }

  /** Mass Salvage: salvages the hand-picked pieces (worn ones stay). Returns how many went. */
  salvageMany(uids: Iterable<number>): number {
    const doomed = new Set<number>();
    for (const uid of uids) if (this.gearItem(uid) && !this.wearerOf(uid)) doomed.add(uid);
    if (!doomed.size) return 0;
    const { mats, gold } = this.salvageTotal(doomed);
    this.state.gold += gold;
    for (const [m, n] of Object.entries(mats) as [MaterialId, number][]) this.state.materials[m] += n;
    // One pass over the inventory, not one per piece: a batch can be thousands of pieces.
    this.state.inventory = this.state.inventory.filter((it) => !doomed.has(it.uid));
    this.state.stats.salvaged += doomed.size;
    return doomed.size;
  }

  /** Salvages every unequipped piece of the given rarities. Returns how many went. */
  salvageRarities(rarities: Rarity[]): number {
    const doomed = this.state.inventory.filter((it) => rarities.includes(gearDef(it.base).rarity) && !this.wearerOf(it.uid));
    for (const it of doomed) this.salvageGear(it.uid);
    return doomed.length;
  }

  /** Auto Salvage shows up once you've reached the Restless Graveyard. */
  get autoSalvageOpen(): boolean {
    return this.state.areas.graveyard.unlocked;
  }

  /** Ted the Gambler's odds in an area (where he's stationed, your area included): double, bust. */
  gambleIn(area: AreaId): { double: number; bust: number } | null {
    return this.memo('gamble', area, () => this.gambleInNow(area));
  }
  private gambleInNow(area: AreaId): { double: number; bust: number } | null {
    for (const h of HUNTERS) if (h.gamble && this.state.hunters[h.id].recruited && this.state.hunters[h.id].station === area) return h.gamble;
    return null;
  }

  /** What Double or Nothing pays on average in an area (1 without Ted there), for the estimated farm rates. */
  gambleMult(area: AreaId): number {
    const g = this.gambleIn(area);
    return g ? 1 + g.double - g.bust : 1;
  }

  /** Field calls this for every enemy killed. */
  registerKill(type: EnemyId, boss: boolean, shooter: Shooter = 'main', golden = false): KillReward {
    const s = this.state;
    const e = this.statsOf(type);
    // The kill's drops, gathered up for one 'gains' event (not the auto-salvaged gear's refunds).
    const got: Partial<Record<MaterialId, number>> = {};
    const gain = (m: MaterialId, n: number): void => {
      if (n <= 0) return;
      this.gainMaterial(m, n);
      got[m] = (got[m] ?? 0) + n;
    };
    const told = (): void => {
      if (Object.keys(got).length) this.emit({ type: 'gains', materials: got });
    };
    s.stats.totalKills++;
    s.stats.hunterKills[shooter] = (s.stats.hunterKills[shooter] ?? 0) + 1;
    // Giant's Bane (Lilith's Expert buff): a charge makes this Guardian kill count ×EXPERT_GIANT_MULT.
    const bane = boss && this.spendExpert('icebreaker') ? EXPERT_GIANT_MULT : 1;
    this.prestigeKills(shooter, s.area, type, bane, golden ? bane : 0);
    if (boss) {
      // Item Prestige: every Hunter in the fight counts the Guardian; those never stunned, Untouchable.
      this.prestigeGuardian(s.area, ['main', ...this.helpersHere], bane);
      this.prestigeUntouched(s.area, this.untouchedHere());
      const { gold, amount } = this.guardianSpoils(s.area, bane, gain);
      // Beaten: it loses its hyper armor for good (GUARDIAN_ARMOR).
      const won = (s.stats.guardiansWon ??= []);
      if (!won.includes(this.guardianKey(s.area))) won.push(this.guardianKey(s.area));
      this.chargeTotem(s.area, bane);
      const next = this.lockedNext;
      this.endGuardian();
      // Every Guardian carries a piece: dropped once the fight's over, so its pop-up shows (loot's are hidden during it).
      this.dropLoot(s.area);
      told(); // once the fight's over, so its drops pop up (the pop-ups are hidden during the fight)
      this.completeEvent(`guardian-${s.area}`);
      if (next) {
        s.areas[next].unlocked = true;
        if (s.totem) this.changedIn(s.totem.area); // raised to the new area from now on
        this.emit({ type: 'areaUnlocked', area: next });
      } else if (!nextAreaOf(s.area)) {
        // The Time Eater persists (slain for good only with the Unbound Void Rift): its shards craft the Time
        // Release, which opens Regression.
        this.emit({ type: 'finalGuardian', slain: this.timeEaterMortal });
      }
      return { gold, material: e.material, amount };
    }
    // Double or Nothing (Ted in this area): the kill pays twice, or nothing at all.
    const odds = this.gambleIn(enemyDef(type).area);
    const roll = odds ? this.rng() : 1;
    const luck = odds && roll < odds.double ? 'double' : odds && roll < odds.double + odds.bust ? 'bust' : undefined;
    // Curtain Call (Puppet Show's Expert buff): a chance of double gold and materials.
    const pay = this.expertPayChance(type);
    const lm = (luck === 'double' ? 2 : luck === 'bust' ? 0 : 1) * (pay > 0 && this.rng() < pay ? 2 : 1) * this.killPay;
    const gold = e.gold * this.shooterGold(shooter) * lm * (golden ? GOLDEN_GOLD : 1);
    s.gold += gold;
    s.stats.totalGold += gold;
    s.areas[enemyDef(type).area].gold += gold;
    s.bestiary[type].kills++;
    this.findUnbound(type);
    // Past 100% a kill drops several: each full 100% is a sure drop, the rest the chance of one more.
    const chance = e.dropChance * this.shooterDrops(shooter) * (golden ? GOLDEN_DROPS : 1);
    const amount = dropsFrom(chance, this.rng()) * lm;
    gain(e.material, amount);
    // More drops (a Forest Wolf's Beast Bone, a golem's rarer stones), each at its share of the chance.
    for (const d of enemyExtraDrops(enemyDef(type))) gain(d.material, dropsFrom(chance * d.share, this.rng()) * lm);
    // Legacies of fully evolved monsters of its archetype (every slime's chance at Green Slime).
    for (const d of this.legacyDrops(enemyDef(type).archetype)) gain(d.material, dropsFrom(chance * d.share, this.rng()) * lm);
    s.areas[enemyDef(type).area].kills++;
    // Gear that finds extra materials (GearDef.findDrop).
    for (const item of this.equipped(shooter)) {
      const fd = item ? gearDef(item.base).findDrop : undefined;
      if (item && fd && item.stars >= fd.stars && enemyDef(type).archetype === fd.archetype && this.rng() < fd.chance) gain(fd.material, 1);
    }
    told();
    // Scavenged Goods (a Goblin evolution): its own extra chance of a piece of loot from its area.
    const loot = (lootChance(type) + this.evo(type).loot) * this.areaPerk(enemyDef(type).area).loot;
    if (loot > 0 && this.rng() < loot) this.dropLoot(enemyDef(type).area);
    return { gold, material: amount > 0 ? e.material : null, amount, luck };
  }

  /** A Guardian's bounty, `mult` times over: its gold and materials, and its count among Guardians slain. */
  private guardianSpoils(area: AreaId, mult: number, gain: (m: MaterialId, n: number) => void): { gold: number; amount: number } {
    const s = this.state;
    const doom = GUARDIAN_ENEMY[area] === 'timeEater' ? 1 : this.doomMult;
    const gold = this.areaStats(area).gold * GUARDIAN_GOLD_MULT * this.regMult('gold') * doom * mult;
    s.gold += gold;
    s.stats.totalGold += gold;
    s.areas[area].gold += gold;
    const amount = BOSS_MATERIAL_DROP * doom * mult;
    gain(this.enemyStats(GUARDIAN_ENEMY[area]).material, amount);
    s.stats.guardians += mult;
    return { gold, amount };
  }

  /**
   * Wilhelm's Hunt (Ricochet's Expert buff): Wilhelm slays a Guardian you've beaten, on his own. Its
   * bounty and piece drop at once, and it counts toward every Item Prestige feat that asks for that Guardian (worn or not).
   */
  wilhelmHunt(area: AreaId): boolean {
    if (!this.huntableGuardians.includes(area)) return false;
    const got: Partial<Record<MaterialId, number>> = {};
    this.guardianSpoils(area, 1, (m, n) => {
      if (n <= 0) return;
      this.gainMaterial(m, n);
      got[m] = (got[m] ?? 0) + n;
    });
    this.dropLoot(area);
    if (Object.keys(got).length) this.emit({ type: 'gains', materials: got });
    if (this.prestigeOpen)
      for (const [key, def] of Object.entries(PRESTIGE))
        def.feats.forEach((feat, part) => {
          if (feat.kind === 'guardian' && feat.area === area) this.prestigeAdd(key, part, 1);
        });
    return true;
  }

  /** Field calls this when a fleeing enemy leaves the screen with its loot. */
  registerEscape(): void {
    this.state.stats.escaped++;
    this.state.areas[this.state.area].escaped++;
  }

  /** Field calls this when a monster knocks out (stuns) a Hunter here. */
  registerKnockout(who?: Shooter): void {
    this.state.areas[this.state.area].knockouts++;
    if (who) this.fightStunned.add(who);
  }

  /** Hunters stunned in the swarm or Guardian fight going on (for Untouchable feats). */
  private fightStunned = new Set<Shooter>();
  /** The Hunters in the fight here who were never stunned in it. */
  private untouchedHere(): Shooter[] {
    return (['main', ...this.helpersHere] as Shooter[]).filter((w) => !this.fightStunned.has(w));
  }

  registerTap(): void {
    this.state.stats.taps++;
  }

  // ---- Background farming ----

  /**
   * Expected yield per second of `shooters` farming `area`, modelling the same pressure as the live field
   * (calibrated against it in tests/calibrate.test.ts):
   *
   * 1. Kills are limited by *shots*, not just damage: every monster needs at least one hit, so a
   *    Hunter's kill rate is shots/s ÷ hits-per-kill (area attacks count for more via their `crowd` factor).
   * 2. A monster walks for `range / speed` seconds between entering the Hunters' range and reaching them.
   *    It slips through if the Hunters can't keep up overall, or can't clear a whole pack in that window.
   * 3. A monster that slips through stuns a Hunter (shields absorb some). Stuns don't stack: monsters
   *    arriving while they're dazed or immune just run off. With arrivals at rate λ and stun time T,
   *    a Hunter is down T out of every T + immunity + 1/λ seconds.
   * 4. When overwhelmed, damage is wasted on monsters that get away half-dead (more so when kills take many hits).
   * 5. Stunned Hunters don't attack, so more slips through. We iterate that feedback to a steady state.
   *
   * So Hunters that are too weak for an area spend most of their time stunned and earn little,
   * online or offline. `efficiency` scales the result (stationing / offline rates).
   */
  farmRates(area: AreaId, shooters: Shooter[], efficiency = 1): FarmRates {
    // Alluring Hymn brings more monsters; a group that can't keep up would only be swamped by them, so it never
    // farms worse for it (it farms as if the hymn weren't playing).
    if (!this.noHymn && this.buffOn('pixieSerenade')) {
      const on = this.farmRatesAt(area, shooters, efficiency);
      this.noHymn = true;
      const off = this.farmRatesAt(area, shooters, efficiency);
      this.noHymn = false;
      return on.killsTotal >= off.killsTotal ? on : off;
    }
    return this.farmRatesAt(area, shooters, efficiency);
  }

  private farmRatesAt(area: AreaId, shooters: Shooter[], efficiency: number): FarmRates {
    // Potions count at their average uptime here (gear()), not as whatever happens to be drunk right now.
    const was = this.farmAverages;
    this.farmAverages = true;
    try {
      return this.farmRatesWith(area, shooters, efficiency);
    } finally {
      this.farmAverages = was;
    }
  }

  private farmRatesWith(area: AreaId, shooters: Shooter[], efficiency: number): FarmRates {
    const roster = this.roster(area);
    const out: FarmRates = { kills: {}, killsTotal: 0, gold: 0, materials: {}, stuns: {}, stunned: {}, share: {} };
    if (!shooters.length || !roster.length) return out;

    const hunters = shooters.map((sh) => {
      return {
        sh,
        stunTime: this.stunTime(false, sh),
        // A shield regains one charge every GUARD_RECHARGE seconds, however many it holds.
        guardRate: this.guardOf(sh) > 0 ? 1 / GUARD_RECHARGE : 0,
        /** Effective hits per second, counting pellets and how many monsters each attack reaches. */
        shots: this.shooterRate(sh) + this.specialHitRate(sh),
        down: 0, // fraction of time stunned
        stunRate: 0,
      };
    });
    const range = Math.max(...shooters.map((sh) => this.shooterRange(sh)));
    const packs = new Map(roster.map((e) => [e.id, (this.packOf(e.id)[0] + this.packOf(e.id)[1]) / 2]));
    // Hits each Hunter needs to kill one of each enemy type (crits averaged in).
    const hitsToKill = (sh: Shooter, e: EnemyStats) => {
      const dmg = this.shotDamage(sh, e.archetype) * this.typeMultVs(sh, e.id) * this.critFactor(sh);
      return dmg > 0 ? Math.max(1, Math.ceil(e.hp / dmg - 1e-9)) : Infinity;
    };
    const hits = new Map(roster.map((e) => [e.id, hunters.map((h) => hitsToKill(h.sh, e))]));

    let killFrac = new Map<EnemyId, number>();
    for (let iter = 0; iter < 24; iter++) {
      // Kills per second the group manages if it focuses one enemy type.
      const killRate = (e: EnemyStats) => hunters.reduce((sum, h, i) => sum + (h.shots * (1 - h.down)) / hits.get(e.id)![i], 0);
      // Seconds of combined fire needed per second of spawns (> 1 means overwhelmed).
      let load = 0;
      for (const e of roster) {
        const k = killRate(e);
        load += k > 0 ? e.spawnRate / k : Infinity;
      }
      const capacity = Math.min(1, 1 / load);
      killFrac = new Map();
      let leak = 0;
      for (const e of roster) {
        const window = range / Math.max(1, e.speed);
        const burst = Math.min(1, (window * killRate(e)) / packs.get(e.id)!);
        // When overwhelmed, hits spread over monsters that then run off half-dead: that damage is wasted.
        // The waste grows with how many hits a kill takes and how swamped the Hunters are:
        // f → f^(1 + (1−f)²·(1 − 1/hits)). One-hit kills waste nothing. Calibrated against the live field.
        const reach = Math.max(0, Math.min(capacity, burst));
        const h = Math.min(...hits.get(e.id)!);
        const f = reach ** (1 + (1 - reach) ** 2 * (1 - 1 / h));
        killFrac.set(e.id, f);
        leak += e.spawnRate * (1 - f);
      }
      // Leaks spread across the Hunters; shields soak some. A stun runs its course, then immunity,
      // then the next arrival stuns again: one cycle lasts T + immunity + 1/λ.
      for (const h of hunters) {
        const lambda = Math.max(0, leak / hunters.length - h.guardRate);
        let down = 0;
        h.stunRate = 0;
        if (lambda > 1e-9) {
          const cycle = h.stunTime + STUN_IMMUNITY + 1 / lambda;
          down = h.stunTime / cycle;
          h.stunRate = 1 / cycle;
        }
        h.down = 0.5 * h.down + 0.5 * down; // damped to converge
      }
    }

    // Gold/drop perks apply in proportion to each shooter's share of the damage.
    const total = shooters.reduce((sum, sh) => sum + this.dpsOf(sh), 0) || 1;
    const goldPerk = shooters.reduce((sum, sh) => sum + (this.dpsOf(sh) / total) * this.shooterGold(sh), 0);
    const dropPerk = shooters.reduce((sum, sh) => sum + (this.dpsOf(sh) / total) * this.shooterDrops(sh), 0);
    const luck = this.gambleMult(area);
    for (const e of roster) {
      const k = e.spawnRate * killFrac.get(e.id)! * efficiency;
      out.kills[e.id] = k;
      out.killsTotal += k;
      out.gold += k * e.gold * goldPerk * luck;
      this.addDrops(out.materials, e, k, dropPerk * luck);
    }
    for (const h of hunters) {
      out.stuns[h.sh] = h.stunRate * efficiency;
      out.stunned[h.sh] = h.down;
      out.share[h.sh] = (this.dpsOf(h.sh) * (1 - h.down)) / hunters.reduce((sum, x) => sum + this.dpsOf(x.sh) * (1 - x.down), 0) || 1 / hunters.length;
    }
    return out;
  }

  /** A monster's drops for `k` kills (a second): its own material and its extra ones, at `perk` × its drop chance. */
  private addDrops(into: Partial<Record<MaterialId, number>>, e: EnemyStats, k: number, perk: number): void {
    into[e.material] = (into[e.material] ?? 0) + k * e.dropChance * perk;
    const area = enemyDef(e.id).area;
    for (const d of [...enemyExtraDrops(enemyDef(e.id)), ...this.legacyDrops(e.archetype)]) {
      const m = this.dropIn(d.material, area);
      into[m] = (into[m] ?? 0) + k * e.dropChance * perk * d.share;
    }
  }

  /**
   * What a group's background battlefield sample (sampler.ts) depends on, written as the things themselves rather
   * than numbers worked out from them: each Hunter's level (and whether they've ascended), the skills they've
   * learned, the gear they wear (each piece, its stars and its modifiers), the area's monsters (which are unlocked,
   * their levels and evolutions), the Regression and shop perks, and the area's Totem. A sample is measured again only when one of
   * these changes; anything else (training that doesn't reach a level, a timed buff, gold) leaves it be.
   */
  sampleSig(area: AreaId, group: Shooter[]): string {
    const hunters = group.map((sh) => {
      const t = this.training(sh);
      return [
        sh,
        this.levelOf(sh),
        this.ascended(sh) ? 1 : 0,
        t.skills,
        (t as { skills2?: Record<string, number> }).skills2 ?? {},
        this.equipped(sh).map((it) => (it ? [it.base, it.stars, (it.mods ?? []).map((m) => (m ? JSON.stringify(m) : ''))] : '')),
      ];
    });
    const monsters = this.roster(area).map((e) => [e.id, this.monsterLevelInfo(e.id).level, this.state.bestiary[e.id].evo]);
    return JSON.stringify([SAMPLE_VERSION, hunters, monsters, this.state.regression.tree, this.state.premium, this.areaBoost(area)]);
  }

  /**
   * Rates measured on an area's background battlefield for this group (whatever strength it was measured at),
   * scaled by `efficiency`; null if there's no sample of this group there yet.
   */
  measuredRates(area: AreaId, group: Shooter[], efficiency = 1): FarmRates | null {
    const smp = this.state.samples[area];
    if (!smp || smp.seconds < SAMPLE_MIN_SECONDS || smp.group.length !== group.length || !group.every((sh) => smp.group.includes(sh))) return null;
    const per = efficiency / smp.seconds;
    const out: FarmRates = { kills: {}, killsTotal: 0, gold: smp.gold * per, materials: {}, stuns: {}, stunned: {}, share: {} };
    for (const [id, n] of Object.entries(smp.kills) as [EnemyId, number][]) {
      out.kills[id] = n * per;
      out.killsTotal += n * per;
    }
    for (const [m, n] of Object.entries(smp.materials) as [MaterialId, number][]) out.materials[m] = n * per;
    // A rare monster (a Possessed Armor, a golem) may not have been slain in the sample at all: it still turns
    // up while you're away, so its kills, gold and drops come from the estimate, at the sample's pace.
    const est = this.farmRates(area, group, efficiency);
    const pace = est.killsTotal > 0 ? out.killsTotal / est.killsTotal : 1;
    const total = group.reduce((sum, sh) => sum + this.dpsOf(sh), 0) || 1;
    const dropPerk = group.reduce((sum, sh) => sum + (this.dpsOf(sh) / total) * this.shooterDrops(sh), 0) * this.gambleMult(area);
    const goldPerk = group.reduce((sum, sh) => sum + (this.dpsOf(sh) / total) * this.shooterGold(sh), 0) * this.gambleMult(area);
    for (const e of this.roster(area)) {
      if ((smp.kills[e.id] ?? 0) > 0 || !(est.kills[e.id] ?? 0)) continue;
      const k = est.kills[e.id]! * pace;
      out.kills[e.id] = k;
      out.killsTotal += k;
      out.gold += k * e.gold * goldPerk;
      this.addDrops(out.materials, e, k, dropPerk);
    }
    const hk = group.reduce((sum, sh) => sum + (smp.hunterKills[sh] ?? 0), 0);
    for (const sh of group) {
      out.stuns[sh] = (smp.stuns[sh] ?? 0) * per;
      out.stunned[sh] = Math.min(1, (smp.down[sh] ?? 0) / smp.seconds);
      out.share[sh] = hk > 0 ? (smp.hunterKills[sh] ?? 0) / hk : 1 / group.length;
    }
    return out;
  }

  /**
   * A group's farming rates in an area: measured on its background battlefield if it has been (samples run without
   * timed buffs), scaled by what the timed minigame buffs running now add; else estimated, buffs and all.
   */
  ratesFor(area: AreaId, group: Shooter[], efficiency = 1): FarmRates {
    const measured = this.measuredRates(area, group, efficiency);
    if (!measured) return this.farmRates(area, group, efficiency);
    if (!(Object.keys(MINIGAME_BUFFS) as MinigameId[]).some((id) => MINIGAME_BUFFS[id].kind === 'timed' && this.buffOn(id))) return measured;
    // What the buffs add, from the estimate with and without them: more kills (attack speed, crits, cooldowns,
    // gear stars), more gold, more materials.
    const on = this.farmRates(area, group, efficiency);
    this.noBuffs = true;
    const off = this.farmRates(area, group, efficiency);
    this.noBuffs = false;
    const ratio = (a: number, b: number) => (b > 0 ? a / b : 1);
    const k = ratio(on.killsTotal, off.killsTotal);
    const out: FarmRates = { ...measured, kills: {}, killsTotal: measured.killsTotal * k, gold: measured.gold * ratio(on.gold, off.gold), materials: {} };
    for (const [id, n] of Object.entries(measured.kills) as [EnemyId, number][]) out.kills[id] = n * k;
    for (const [m, n] of Object.entries(measured.materials) as [MaterialId, number][]) out.materials[m] = n * (off.materials[m] ? ratio(on.materials[m] ?? 0, off.materials[m]!) : k);
    return out;
  }

  /** Applies `seconds` of farming yield, carrying fractions so slow trickles still pay out. */
  private accrue(
    area: AreaId,
    rates: FarmRates,
    seconds: number,
    quiet = false,
  ): { kills: number; gold: number; materials: Partial<Record<MaterialId, number>>; knockouts: Partial<Record<Shooter, number>>; loot: Array<{ gear: GearId; salvaged: boolean }> } {
    const s = this.state;
    const take = (key: string, amount: number) => {
      const v = (this.farmAcc.get(key) ?? 0) + amount;
      const whole = Math.floor(v);
      this.farmAcc.set(key, v - whole);
      return whole;
    };
    let kills = 0;
    let lootRate = 0;
    for (const [id, rate] of Object.entries(rates.kills) as [EnemyId, number][]) {
      const n = take(`${area}:k:${id}`, rate * seconds);
      kills += n;
      s.bestiary[id].kills += n;
      if (n > 0) this.findUnbound(id);
      lootRate += rate * (lootChance(id) + this.evo(id).loot);
    }
    const loot: Array<{ gear: GearId; salvaged: boolean }> = [];
    const pieces = take(`${area}:loot`, lootRate * this.areaPerk(area).loot * seconds);
    for (let i = 0; i < Math.min(pieces, LOOT_ACCRUE_CAP); i++) loot.push(this.dropLoot(area, quiet));
    for (const [sh, share] of Object.entries(rates.share) as [Shooter, number][]) {
      const n = take(`${area}:hk:${sh}`, rates.killsTotal * share * seconds);
      if (n > 0) s.stats.hunterKills[sh] = (s.stats.hunterKills[sh] ?? 0) + n;
      // Item Prestige: each Hunter's share of each monster's kills (fractions count: feats run to millions).
      // Gold monsters at their chance; and a Hunter stationed away from you counts toward Far Afield.
      if (this.prestigeOpen) {
        for (const [id, rate] of Object.entries(rates.kills) as [EnemyId, number][]) {
          const k = rate * share * seconds;
          this.prestigeKills(sh, area, id, k, k * this.goldenChance(area, id));
        }
        if (sh !== 'main' && !this.helpersHere.includes(sh as HunterId)) this.prestigeStationed(sh, seconds);
      }
    }
    const gold = rates.gold * seconds;
    const materials: Partial<Record<MaterialId, number>> = {};
    for (const [m, rate] of Object.entries(rates.materials) as [MaterialId, number][]) {
      const n = take(`${area}:m:${m}`, rate * seconds);
      if (n > 0) {
        this.gainMaterial(m, n);
        materials[m] = n;
      }
    }
    const knockouts: Partial<Record<Shooter, number>> = {};
    for (const [sh, rate] of Object.entries(rates.stuns) as [Shooter, number][]) {
      const n = take(`${area}:s:${sh}`, rate * seconds);
      if (n > 0) knockouts[sh] = n;
    }
    s.gold += gold;
    s.stats.totalGold += gold;
    s.stats.totalKills += kills;
    s.areas[area].kills += kills;
    s.areas[area].gold += gold;
    for (const n of Object.values(knockouts)) s.areas[area].knockouts += n ?? 0;
    return { kills, gold, materials, knockouts, loot };
  }

  // ---- Training & skills ----

  training(who: Wearer): Training {
    return who === 'main' ? this.state.main : this.state.hunters[who];
  }

  /** Level from training, and sessions done / needed toward the next one (the curve starts over after ascending). */
  levelInfo(who: Wearer): { level: number; into: number; need: number } {
    // One curve all the way (it never starts over): ascending just opens the levels past the cap. Training past the
    // cap without ascending (older saves) holds at the cap until they do.
    const info = levelFromTrains(this.training(who).trains, who === 'main' ? MAIN_ASCEND_LEVEL : ASCEND_LEVEL);
    const cap = this.maxLevel(who);
    return info.level >= cap ? { level: cap, into: 0, need: 1 } : info;
  }

  levelOf(who: Wearer): number {
    return this.levelInfo(who).level;
  }

  /** Has this Hunter ascended (your Hunter: become the Slayer)? */
  ascended(who: Wearer): boolean {
    return this.training(who).ascendAt !== undefined;
  }

  /** Highest level they can train to: Guild Hunters stop at Lv 50 until they ascend, then Lv 100; your Hunter Lv 100, then 200. */
  maxLevel(who: Wearer): number {
    if (who === 'main') return this.ascended(who) ? MAIN_MAX_LEVEL : MAIN_ASCEND_LEVEL;
    return this.ascended(who) ? MAX_LEVEL : ASCEND_LEVEL;
  }

  /** Training sessions left before they hit their level cap. */
  sessionsLeft(who: Wearer): number {
    const t = this.training(who);
    const asc = this.ascended(who);
    const total = who === 'main' ? MAIN_SESSIONS_TO_ASCEND + (asc ? MAIN_SESSIONS_AFTER_ASCEND : 0) : SESSIONS_TO_ASCEND + (asc ? SESSIONS_AFTER_ASCEND : 0);
    return Math.max(0, total - t.trains);
  }

  /** Their title: Guild Hunters take a new one when they ascend; your Hunter becomes the Slayer. */
  titleOf(who: Wearer): string {
    if (who === 'main') return this.ascended(who) ? txt('game.titleOf.slayer') : txt('game.titleOf.hunter');
    const def = hunterDef(who);
    return this.ascended(who) ? def.ascendedTitle : def.title;
  }

  /** Ranks in a skill-tree node (their first tree, or the one they grow after ascending). */
  skill(who: Wearer, id: string, which: TreeKind = 'base'): number {
    if (which === 'base' && id === 'ascend') return this.ascended(who) ? 1 : 0;
    const t = this.training(who);
    return (which === 'base' ? t.skills : (t.skills2 ?? {}))[id] ?? 0;
  }

  /** A Hunter's skill tree: their first (with the Ascend node for Guild Hunters), or their ascended one. */
  skillTree(who: Wearer, which: TreeKind = 'base'): SkillNode[] {
    if (which === 'ascended') return who === 'main' ? SLAYER_TREE : ASCENDED_TREES[who];
    return [...SKILL_TREES[who], who === 'main' ? MAIN_ASCEND_NODE : ASCEND_NODE];
  }

  private treeNode(who: Wearer, id: string, which: TreeKind): SkillNode | undefined {
    return this.skillTree(who, which).find((n) => n.id === id);
  }

  /** Unspent skill points: one per level above 1, less what's been spent (each node rank costs its `cost`). */
  skillPoints(who: Wearer): number {
    let spent = 0;
    for (const which of ['base', 'ascended'] as const)
      for (const n of this.skillTree(who, which)) spent += this.skill(who, n.id, which) * (n.cost ?? 1);
    return this.levelOf(who) - 1 - spent;
  }

  /** Is every node of their first tree maxed (so the Ascend node shows)? */
  baseTreeComplete(who: Wearer): boolean {
    return SKILL_TREES[who].every((n) => this.skill(who, n.id) >= n.maxRank);
  }

  /**
   * A node is reachable once any node it hangs from has a rank (the root always is) and its row is open: enough
   * points spent in this tree (see rowGates). Ascend needs the whole first tree.
   */
  nodeReachable(who: Wearer, id: string, which: TreeKind = 'base'): boolean {
    if (which === 'base' && id === 'ascend') return this.baseTreeComplete(who);
    const node = this.treeNode(who, id, which);
    return !!node && this.rowOpen(who, node.row, which) && (node.requires.length === 0 || node.requires.some((r) => this.skill(who, r, which) > 0));
  }

  /** Points spent in one of a Hunter's trees. */
  pointsIn(who: Wearer, which: TreeKind = 'base'): number {
    return this.skillTree(who, which).reduce((a, n) => a + this.skill(who, n.id, which) * (n.cost ?? 1), 0);
  }

  /** Points needed in a tree before a row of it opens (0 if it's open from the start). */
  rowGate(who: Wearer, row: number, which: TreeKind = 'base'): number {
    return rowGates(which === 'base' ? who : `${who}+`)[row] ?? 0;
  }

  rowOpen(who: Wearer, row: number, which: TreeKind = 'base'): boolean {
    return this.pointsIn(who, which) >= this.rowGate(who, row, which);
  }

  /** Whether any of their skill points can be spent now (not when every node they could reach costs more than they have). */
  canSpendSkill(who: Wearer): boolean {
    if (this.skillPoints(who) <= 0) return false;
    for (const which of ['base', 'ascended'] as const) {
      if (which === 'ascended' && !this.ascended(who)) continue;
      if (this.skillTree(who, which).some((n) => this.canLearn(who, n.id, which))) return true;
    }
    return false;
  }

  canLearn(who: Wearer, id: string, which: TreeKind = 'base'): boolean {
    const node = this.treeNode(who, id, which);
    if (!node) return false;
    if (who !== 'main' && !this.state.hunters[who].recruited) return false;
    if (which === 'ascended' && !this.ascended(who)) return false;
    return this.skillPoints(who) >= (node.cost ?? 1) && this.skill(who, id, which) < node.maxRank && this.nodeReachable(who, id, which);
  }

  learn(who: Wearer, id: string, which: TreeKind = 'base'): boolean {
    if (!this.canLearn(who, id, which)) return false;
    const t = this.training(who);
    if (which === 'base' && id === 'ascend') {
      // Ascend: keep the level (Lv 50, or Lv 100 for your Hunter) and its training, and open the levels past it and the next tree.
      t.ascendAt = t.trains;
      t.skills2 = {};
      this.changedFor(who);
      return true;
    }
    const ranks = which === 'base' ? t.skills : (t.skills2 ??= {});
    ranks[id] = (ranks[id] ?? 0) + 1;
    this.changedFor(who);
    return true;
  }

  /**
   * Spends a Hunter's skill points evenly, one at a time: always on the skill they can learn with the fewest ranks
   * (the first in reading order, top row then left to right, among equals), so every skill within reach gets a rank
   * before any gets a second, and skills a row gate opens along the way are evened out too. The first tree, then
   * the ascended one. Never Ascends: that's left to the player. At most `limit` ranks; returns how many were learned.
   */
  autoLearn(who: Wearer, limit = Infinity): number {
    let n = 0;
    for (const which of ['base', 'ascended'] as const) {
      const order = this.skillTree(who, which)
        .filter((node) => !(which === 'base' && node.id === 'ascend'))
        .sort((a, b) => a.row - b.row || a.col - b.col);
      for (let guard = 0; guard < 2000 && n < limit; guard++) {
        const pick = evenPick(order, (node) => this.canLearn(who, node.id, which), (node) => this.skill(who, node.id, which));
        if (!pick || !this.learn(who, pick.id, which)) break;
        n++;
      }
    }
    if (n) this.changedFor(who);
    return n;
  }

  /** Can autoLearn learn anything right now? */
  canAutoLearn(who: Wearer): boolean {
    return (['base', 'ascended'] as const).some((which) => this.skillTree(who, which).some((node) => !(which === 'base' && node.id === 'ascend') && this.canLearn(who, node.id, which)));
  }

  /** Cost of the next `amount` training sessions (`buyAmount` by default), stopping at their level cap. */
  trainPurchase(who: Wearer, amount: BuyAmount = this.state.buyAmount): Purchase {
    const done = this.training(who).trains;
    const left = this.sessionsLeft(who);
    if (left <= 0) return { count: 0, cost: Infinity };
    if (who === 'main') {
      // Your Hunter: costs taper past Lv 30 too (more gently than a Guild Hunter's climb), up to the level cap.
      const m = this.regMult('trainCost');
      const cost = (n: number) => mainBulkCost(done, n) * m;
      const wanted = amount === 'max' ? Math.max(1, affordableCount(cost, this.state.gold, left)) : amount;
      const count = Math.min(wanted, left);
      return { count, cost: cost(count) };
    }
    // Guild Hunters: costs taper past Lv 30, and training stops at their level cap.
    const base = helperTrainCost(hunterDef(who));
    const m = this.regMult('trainCost');
    const wanted = amount === 'max' ? Math.max(1, helperMaxAffordable(base, done, this.state.gold / m, left)) : amount;
    const count = Math.min(wanted, left);
    return { count, cost: helperBulkCost(base, done, count) * m };
  }

  /** Adds materials to your stock and to the all-time count of that material gained. */
  gainMaterial(id: MaterialId, n: number): void {
    if (n <= 0) return;
    this.state.materials[id] += n;
    this.state.stats.matGained[id] = (this.state.stats.matGained[id] ?? 0) + n;
    this.prestigeHoard(id, n);
  }

  /** Trains a Hunter `amount` times (the ×1/×10/×100/MAX switch by default). False if they can't afford it (or aren't recruited). */
  train(who: Wearer, amount: BuyAmount = this.state.buyAmount): boolean {
    if (who !== 'main' && !this.state.hunters[who].recruited) return false;
    const p = this.trainPurchase(who, amount);
    if (p.count <= 0 || this.state.gold < p.cost) return false;
    this.state.gold -= p.cost;
    this.training(who).trains += p.count;
    this.changedFor(who);
    return true;
  }

  // ---- Hunters ----

  /** Whether a Journal entry has been unlocked: met now, or met before (it stays, through Regressions too). */
  journalUnlocked(e: JournalEntry): boolean {
    const found = this.state.seen.journalFound;
    if (found.includes(e.id)) return true;
    if (!this.journalMet(e)) return false;
    found.push(e.id);
    return true;
  }

  /** Whether a Journal entry's unlock condition is met right now. */
  private journalMet(e: JournalEntry): boolean {
    const u = e.unlock;
    switch (u.kind) {
      case 'start':
        return true;
      case 'kills':
        return (this.state.bestiary[u.enemy]?.kills ?? 0) >= u.count;
      case 'monster':
        return !!this.state.bestiary[u.enemy]?.unlocked;
      case 'area':
        return !!this.state.areas[u.area]?.unlocked;
      case 'event':
        return this.eventCompletions(u.event) >= u.times;
      case 'hunter':
        return !!this.state.hunters[u.hunter]?.recruited;
      case 'level':
        return this.levelOf('main') >= u.level;
      case 'regressions':
        return this.state.regression.runs >= u.count;
      case 'unbound':
        return this.isUnbound(u.area) && this.isAreaUnlocked(u.area);
      case 'unboundGuardian':
        // Events start over each run, and an Unbound area stays Unbound: a Guardian beaten this run while its area
        // is Unbound is the Unbound Guardian.
        return this.isUnbound(u.area) && this.eventCompletions(`guardian-${u.area}`) > 0;
    }
  }

  /** Journal entries unlocked but not yet read. */
  unreadJournal(): JournalEntry[] {
    return JOURNAL.filter((e) => this.journalUnlocked(e) && !this.state.seen.journal.includes(e.id));
  }

  /**
   * Met what it takes to recruit them (see HunterUnlock). Once met it stays met, so spending the gold, or a reset
   * that lowers a count, doesn't lock them away again.
   */
  hunterAvailable(id: HunterId): boolean {
    const st = this.state.hunters[id];
    if (st.recruited) return true;
    // After a Regression a Guild Hunter is found again in their home area: reach it and they can be recruited.
    if (this.state.regression.runs > 0) return this.state.areas[hunterDef(id).area].unlocked;
    if (st.met) return true;
    const { have, need } = this.unlockProgress(id);
    if (have < need) return false;
    st.met = true;
    return true;
  }

  /** How far along a Hunter's unlock is: what you have of it, and what it needs. */
  unlockProgress(id: HunterId): { have: number; need: number } {
    const u = hunterDef(id).unlock;
    if (this.state.regression.runs > 0) return { have: this.state.areas[hunterDef(id).area].unlocked ? 1 : 0, need: 1 };
    if ('event' in u) return { have: this.eventCompletions(u.event), need: u.times };
    if ('enemy' in u) return { have: this.state.bestiary[u.enemy]?.kills ?? 0, need: u.kills };
    if ('archetype' in u) return { have: ENEMIES.filter((e) => e.area === u.area && e.archetype === u.archetype).reduce((n, e) => n + (this.state.bestiary[e.id]?.kills ?? 0), 0), need: u.kills };
    if ('trains' in u) return { have: this.totalTrains(), need: u.trains };
    return { have: this.state.gold, need: u.gold };
  }

  /** Every training session so far: your Hunter's and every recruited Guild Hunter's together. */
  totalTrains(): number {
    let n = this.state.main.trains;
    for (const h of HUNTERS) if (this.state.hunters[h.id].recruited) n += this.state.hunters[h.id].trains;
    return n;
  }

  /** Gold to recruit a Guild Hunter (less with Old Friends). */
  recruitCost(id: HunterId): number {
    return hunterDef(id).recruitCost * this.regMult('recruitCost');
  }

  canRecruit(id: HunterId): boolean {
    return !this.state.hunters[id].recruited && this.hunterAvailable(id) && this.state.gold >= this.recruitCost(id);
  }

  /** Hunters a completion of this event would make available (the next time it's completed). */
  huntersUnlockedBy(id: string): HunterId[] {
    // (After a Regression, Hunters are found by reaching their area instead.)
    if (this.state.regression.runs > 0) return [];
    const next = this.eventCompletions(id) + 1;
    return HUNTERS.filter((h) => 'event' in h.unlock && h.unlock.event === id && h.unlock.times === next).map((h) => h.id);
  }

  recruit(id: HunterId): boolean {
    if (!this.canRecruit(id)) return false;
    this.state.gold -= this.recruitCost(id);
    this.state.hunters[id].recruited = true;
    this.state.stats.recruits++;
    this.outfitRecruit(id);
    // New recruits join you where you are, if there's room.
    this.station(id, this.state.area);
    this.emit({ type: 'recruit', hunter: id });
    this.rev++;
    return true;
  }

  /**
   * A new recruit comes kitted out: every empty slot gets the earliest piece from their home area that fits it (the
   * Woods' Hunters a Forest Bow, a Fur Cloak...), at 1★. A slot nothing from that area fits takes the latest piece
   * that fits from the areas before it (or failing that, the earliest after).
   */
  private outfitRecruit(id: HunterId): void {
    const s = this.state;
    const home = AREAS.findIndex((a) => a.id === hunterDef(id).area) + 1;
    const pool = GEAR.filter((gd) => !gd.starter && !gd.special);
    this.slotsOf(id).forEach((slot, i) => {
      if (this.equipped(id)[i]) return;
      const fits = pool.filter((gd) => slotAccepts(slot, gd));
      if (!fits.length) return;
      const earliest = (list: GearDef[]) => list.reduce((a, b) => (gearTier(b) < gearTier(a) ? b : a));
      const here = fits.filter((gd) => gearArea(gd) === home);
      const before = fits.filter((gd) => gearArea(gd) < home);
      const pick = here.length ? earliest(here) : before.length ? before.reduce((a, b) => (gearTier(b) > gearTier(a) ? b : a)) : earliest(fits);
      const item: GearItem = { uid: s.nextGearUid++, base: pick.id, stars: 1 };
      s.inventory.push(item);
      this.equip(id, i, item.uid);
    });
  }

  /** Hunters stationed in an area (up to STATION_CAPACITY). */
  stationedIn(area: AreaId): HunterId[] {
    return HUNTERS.filter((h) => this.state.hunters[h.id].recruited && this.state.hunters[h.id].station === area).map((h) => h.id);
  }

  /** Room for another Hunter in this area (one already there always "fits"). */
  canStation(id: HunterId, area: AreaId): boolean {
    const here = this.stationedIn(area);
    return here.includes(id) || here.length < STATION_CAPACITY;
  }

  /** Station a Hunter in an area (or pass null to call them back). Fails if the area is full. */
  station(id: HunterId, area: AreaId | null): boolean {
    const was = this.state.hunters[id]?.station ?? null;
    const h = this.state.hunters[id];
    if (!h.recruited || (area && (!this.isAreaUnlocked(area) || !this.canStation(id, area)))) return false;
    h.station = area;
    this.changedIn(was);
    this.changedIn(area);
    return true;
  }

  /** Recruited Hunters fighting next to you in the current area. */
  /**
   * The chance a monster of this kind spawns as a gold monster in an area: 1 in GOLDEN_ODDS, ×(1 + its Empower levels ×
   * GOLDEN_PER_EMPOWER_LEVEL + the gold-finding Lenses worn by Hunters in that area).
   */
  goldenChance(area: AreaId, enemy: EnemyId): number {
    return this.memo2('golden', area, enemy, () => this.goldenChanceNow(area, enemy));
  }
  private goldenChanceNow(area: AreaId, enemy: EnemyId): number {
    const level = Math.floor(Math.min(this.state.bestiary[enemy]?.empower ?? 0, MAX_EMPOWER_SESSIONS) / EMPOWER_SESSIONS_PER_LEVEL);
    let lens = 0;
    const here: Shooter[] = area === this.state.area ? ['main', ...this.helpersHere] : this.stationedIn(area);
    for (const who of here)
      for (const it of this.equipped(who)) {
        const d = it && gearDef(it.base);
        if (d?.golden) lens += d.golden * gearStarPower(d, this.effStars(it!, who));
      }
    // Gilded Graves (Expert Grave Robbing) multiplies what Empower and Lenses reach.
    return (Math.min(GOLDEN_MAX_MULT, 1 + level * GOLDEN_PER_EMPOWER_LEVEL + lens) * (1 + EXPERT_GILDED * this.expertStars('graveRobbing'))) / this.goldenOdds;
  }

  /** 1 in this many monsters is a gold monster, before Empower and Lenses: fewer with Glint of Gold, then Gilded Horde. */
  get goldenOdds(): number {
    return this.hasRegFlag('goldenOdds2') ? GOLDEN_ODDS_NODES[1] : this.hasRegFlag('goldenOdds1') ? GOLDEN_ODDS_NODES[0] : GOLDEN_ODDS;
  }

  get helpersHere(): HunterId[] {
    return this.stationedIn(this.state.area);
  }

  // ---- Bestiary ----

  /** Kills a monster asks for in its area before it can be unlocked (see enemyUnlockKills; 0: only its gold). */
  unlockKillsOf(id: EnemyId): number {
    // Familiar Faces: monsters only want their gold.
    return this.hasRegFlag('familiarFaces') ? 0 : enemyUnlockKills(enemyDef(id));
  }

  /** Kills still needed in a monster's area before it can be unlocked (0 once there). */
  unlockKillsLeft(id: EnemyId): number {
    return Math.max(0, this.unlockKillsOf(id) - this.state.areas[enemyDef(id).area].kills);
  }

  /** A monster can be unlocked now: its area reached, its kills done there, and its gold in hand. */
  canUnlockEnemy(id: EnemyId): boolean {
    const def = enemyDef(id);
    return !this.state.bestiary[id].unlocked && this.isAreaUnlocked(def.area) && this.unlockKillsLeft(id) <= 0 && this.state.gold >= this.unlockCostOf(id);
  }

  unlockEnemy(id: EnemyId): boolean {
    const b = this.state.bestiary[id];
    const cost = this.unlockCostOf(id);
    if (!this.canUnlockEnemy(id)) return false;
    this.state.gold -= cost;
    b.unlocked = true;
    this.emit({ type: 'unlock', enemy: id });
    this.changedIn(enemyDef(id).area);
    return true;
  }

  // ---- Monster Empower & evolution ----

  /** Slimes slain in all (any slime monster, anywhere). */
  get slimeKills(): number {
    return ENEMIES.filter((e) => e.archetype === 'slime').reduce((n, e) => n + this.state.bestiary[e.id].kills, 0);
  }

  /** Empower opens once you've slain EMPOWER_UNLOCK_KILLS slimes. */
  get empowerUnlocked(): boolean {
    return this.state.flags.empowerIntro || this.slimeKills >= EMPOWER_UNLOCK_KILLS;
  }

  /** Cost of the next `amount` Empower sessions for a monster (the Empower switch's choice by default). */
  empowerPurchase(id: EnemyId, amount: BuyAmount = this.state.empowerAmount): Purchase {
    const base = empowerBaseCost(enemyDef(id), this.areaStats(enemyDef(id).area).gold) * this.regMult('empowerCost');
    const done = this.state.bestiary[id].empower;
    // Never past the top level.
    const left = Math.max(0, MAX_EMPOWER_SESSIONS - done);
    const count = Math.min(left, amount === 'max' ? Math.max(1, maxAffordable(base, EMPOWER_GROWTH, done, this.state.gold)) : amount);
    return { count, cost: bulkCost(base, EMPOWER_GROWTH, done, count) };
  }

  /** Empowers a monster (the Empower switch's sessions by default): more HP, gold and material drops; levels earn evolution points. */
  empower(id: EnemyId, amount: BuyAmount = this.state.empowerAmount): boolean {
    const p = this.empowerPurchase(id, amount);
    if (!this.empowerUnlocked || !this.isUnlocked(id) || p.count <= 0 || this.state.gold < p.cost) return false;
    this.state.gold -= p.cost;
    this.state.bestiary[id].empower += p.count;
    this.state.stats.empowers += p.count;
    this.changedIn(enemyDef(id).area);
    return true;
  }

  /** A monster's level from Empower sessions (5 per level, up to MAX_MONSTER_LEVEL), and progress to the next. */
  monsterLevelInfo(id: EnemyId): { level: number; into: number; need: number } {
    return monsterLevel(this.state.bestiary[id].empower);
  }

  /** A monster's own evolution tree (its archetype's nodes, ending in its own Legacy). */
  evoTree(id: EnemyId): EvoNode[] {
    return MONSTER_EVO_TREES[id];
  }

  /** The drops every monster of an archetype gains from the Legacies of its fully evolved monsters. */
  legacyDrops(archetype: Archetype): Array<{ material: MaterialId; share: number }> {
    return this.memo('legacyDrops', archetype, () => this.legacyDropsNow(archetype));
  }
  private legacyDropsNow(archetype: Archetype): Array<{ material: MaterialId; share: number }> {
    const out: Array<{ material: MaterialId; share: number }> = [];
    for (const e of ENEMIES) {
      if (e.archetype !== archetype || e.guardianOnly) continue;
      const cap = MONSTER_EVO_TREES[e.id].find((n) => n.legacy);
      if (cap?.legacy && this.evoRank(e.id, cap.id) > 0) out.push(cap.legacy);
    }
    return out;
  }

  evoRank(id: EnemyId, node: string): number {
    return this.state.bestiary[id].evo[node] ?? 0;
  }

  /** Unspent evolution points: one per level above 1. */
  evoPoints(id: EnemyId): number {
    return this.monsterLevelInfo(id).level - 1 - this.evoSpent(id);
  }

  /** Evolution points spent in a monster's tree. */
  evoSpent(id: EnemyId): number {
    const tree = this.evoTree(id);
    return Object.entries(this.state.bestiary[id].evo).reduce((a, [node, rank]) => a + rank * (tree.find((n) => n.id === node)?.cost ?? 1), 0);
  }

  /** Points needed in a monster's tree before a row of it opens (EVO_ROW_GATES; 0 if open from the start). */
  evoRowGate(row: number): number {
    return EVO_ROW_GATES[row] ?? 0;
  }

  /** A node is reachable once a node it hangs from has a rank (the root always is) and its row is open. */
  evoReachable(id: EnemyId, node: string): boolean {
    const n = evoNode(id, node);
    return !!n && this.evoSpent(id) >= this.evoRowGate(n.row) && (n.requires.length === 0 || n.requires.some((r) => this.evoRank(id, r) > 0));
  }

  /** Whether any of a monster's evolution points can be spent now (not when every node it could reach costs more). */
  canSpendEvo(id: EnemyId): boolean {
    return this.evoPoints(id) > 0 && this.evoTree(id).some((n) => this.canEvolve(id, n.id));
  }

  canEvolve(id: EnemyId, node: string): boolean {
    const n = evoNode(id, node);
    return (
      !!n &&
      this.isUnlocked(id) &&
      this.evoPoints(id) >= (n.cost ?? 1) &&
      this.evoRank(id, node) < n.maxRank &&
      this.evoReachable(id, node)
    );
  }

  evolve(id: EnemyId, node: string): boolean {
    if (!this.canEvolve(id, node)) return false;
    const evo = this.state.bestiary[id].evo;
    evo[node] = (evo[node] ?? 0) + 1;
    this.state.stats.evolves++;
    this.changedIn(enemyDef(id).area);
    return true;
  }

  /**
   * Spends a monster's evolution points evenly, one at a time, the way autoLearn spends a Hunter's skill points:
   * always on the evolution with the fewest ranks it can buy (reading order among equals). Returns how many ranks
   * were bought (at most `limit`).
   */
  autoEvolve(id: EnemyId, limit = Infinity): number {
    const order = [...this.evoTree(id)].sort((a, b) => a.row - b.row || a.col - b.col);
    let n = 0;
    for (let guard = 0; guard < 2000 && n < limit; guard++) {
      const pick = evenPick(order, (node) => this.canEvolve(id, node.id), (node) => this.evoRank(id, node.id));
      if (!pick || !this.evolve(id, pick.id)) break;
      n++;
    }
    if (n) this.changedIn(enemyDef(id).area);
    return n;
  }

  /** Can autoEvolve buy anything right now? */
  canAutoEvolve(id: EnemyId): boolean {
    return this.evoTree(id).some((node) => this.canEvolve(id, node.id));
  }

  /** Summed evolution effects of a monster. */
  evo(id: EnemyId): Record<EvoStat, number> {
    return this.memo('evo', id, () => this.evoNow(id));
  }

  private evoNow(id: EnemyId): Record<EvoStat, number> {
    const total: Record<EvoStat, number> = { hp: 0, gold: 0, drops: 0, spawn: 0, pack: 0, speed: 0, split: 0, fireTrail: 0, lunge: 0, loot: 0, rise: 0, burst: 0 };
    const ranks = this.state.bestiary[id].evo;
    for (const n of this.evoTree(id)) {
      const r = ranks[n.id] ?? 0;
      if (r) for (const [k, v] of Object.entries(n.effect) as [EvoStat, number][]) total[k] += v * r;
    }
    return total;
  }

  /** Pack size range of a monster, after evolutions that make it arrive in bigger hordes. */
  packOf(id: EnemyId): [number, number] {
    const [lo, hi] = enemyDef(id).pack;
    const extra = Math.floor(this.evo(id).pack);
    return [lo + extra, hi + extra];
  }

  // ---- Forge ----

  /** A material on hand or gathered this run (since the last Regression): what makes its recipes known. */
  gatheredThisRun(m: MaterialId): boolean {
    return this.state.materials[m] > 0 || (this.state.stats.matGained[m] ?? 0) > (this.state.regression.matsAtStart[m] ?? 0);
  }

  /**
   * Whether an Upgrade is on offer in Crafting at all (the Time Release only until Regression is open, an area's Totem
   * only of the kind the area is, and an Unbound one's only once there's a better Unbound area to raise it to).
   */
  itemOffered(id: ItemId): boolean {
    const def = itemDef(id);
    if (def.raises && this.totemOf(def.raises)?.id !== id) return false;
    if (this.state.items[id] > 0) return true;
    if (def.needsFlag && !this.hasRegFlag(def.needsFlag)) return false;
    if (def.unboundOf && !AREAS.some((a) => this.isUnbound(a.id) && this.areaStats(a.id).gold > this.areaStats(def.raises!).gold)) return false;
    return id !== 'timeRelease' || !this.state.regression.unlocked;
  }

  /**
   * What crafting an Upgrade (or its next star) takes now. A material that only drops in Unbound areas any more is paid
   * with its Unbound copy, unless you still hold enough of the original.
   */
  itemCostNow(id: ItemId): Partial<Record<MaterialId, number>> {
    return this.costNow(itemCost(itemDef(id), this.state.items[id]));
  }

  private costNow(recipe: Partial<Record<MaterialId, number>>): Partial<Record<MaterialId, number>> {
    const out: Partial<Record<MaterialId, number>> = {};
    for (const [m, n] of Object.entries(recipe) as [MaterialId, number][]) {
      const from = ENEMIES.filter((e) => enemyDrops(e).includes(m));
      const gone = from.length > 0 && from.every((e) => this.isUnbound(e.area));
      out[gone && this.state.materials[m] < n ? unboundId(m as BaseMaterialId) : m] = n;
    }
    return out;
  }

  canCraft(id: ItemId): boolean {
    if (!this.itemOffered(id) || this.state.items[id] >= itemMaxStars(itemDef(id))) return false;
    return (Object.entries(this.itemCostNow(id)) as [MaterialId, number][]).every(([m, n]) => this.state.materials[m] >= n);
  }

  craft(id: ItemId): boolean {
    if (!this.canCraft(id)) return false;
    for (const [m, n] of Object.entries(this.itemCostNow(id)) as [MaterialId, number][]) this.state.materials[m] -= n;
    this.state.items[id]++;
    this.state.stats.upgrades++;
    if (id === 'timeRelease') {
      this.state.regression.unlocked = true;
      this.emit({ type: 'regressionUnlocked' });
    }
    this.rev++;
    return true;
  }

  // ---- Attunements ----

  /** Attuning (and Modify with it) opens with the first swarm, whose elements are the first Attunements you can craft. */
  get attuneOpen(): boolean {
    return ATTUNEMENTS.some((a) => this.attunementKnown(a.attunes));
  }

  /** Attunements of a type ready to use: crafted and harnessed. */
  attunementsHeld(type: DamageType): number {
    return this.state.attunements[type] ?? 0;
  }

  /** Attunements of a type crafted, whose element is still to be harnessed from a swarm. */
  unharnessed(type: DamageType): number {
    return this.state.unharnessed[type] ?? 0;
  }

  /** The swarms you've opened that hold a type: the one where you are first, then the furthest along. */
  swarmsFor(type: DamageType): EventDef[] {
    const open = EVENTS.filter((e) => e.holds?.includes(type) && this.eventUnlocked(e.id)).reverse();
    return open.sort((a, b) => Number(b.area === this.state.area) - Number(a.area === this.state.area));
  }

  /** Can this type's Attunement be crafted at all: a swarm that holds its element is open (or you've some already)? */
  attunementKnown(type: DamageType): boolean {
    return this.attunementsHeld(type) > 0 || this.unharnessed(type) > 0 || this.swarmsFor(type).length > 0;
  }

  attunementCost(type: DamageType): Partial<Record<MaterialId, number>> {
    return this.costNow(attunementDef(type).recipe);
  }

  canCraftAttunement(type: DamageType): boolean {
    if (!this.attunementKnown(type) || this.attunementsHeld(type) + this.unharnessed(type) >= MAX_ATTUNEMENTS) return false;
    return (Object.entries(this.attunementCost(type)) as [MaterialId, number][]).every(([m, n]) => this.state.materials[m] >= n);
  }

  /** Crafts one, for its element to be harnessed from a swarm. */
  craftAttunement(type: DamageType): boolean {
    if (!this.canCraftAttunement(type)) return false;
    for (const [m, n] of Object.entries(this.attunementCost(type)) as [MaterialId, number][]) this.state.materials[m] -= n;
    this.state.unharnessed[type] = this.unharnessed(type) + 1;
    this.rev++;
    return true;
  }

  /** The elements a swarm could be harnessed for now: those it holds that you've an Attunement crafted for. */
  harnessable(id: string): DamageType[] {
    return (eventDef(id).holds ?? []).filter((t) => this.unharnessed(t) > 0);
  }

  /** Finishes an Attunement with the element of a swarm you've survived (state.harnessing). */
  harness(id: string, type: DamageType): boolean {
    const i = this.state.harnessing.indexOf(id);
    if (i < 0 || !this.harnessable(id).includes(type)) return false;
    this.state.harnessing.splice(i, 1);
    this.state.unharnessed[type] = this.unharnessed(type) - 1;
    this.state.attunements[type] = this.attunementsHeld(type) + 1;
    this.rev++;
    return true;
  }

  /** Whether a weapon could take on a type (any but the specials, and not the type it is now). */
  canTakeOn(uid: number, type: DamageType): boolean {
    const item = this.gearItem(uid);
    return !!item && this.attuneOpen && attunable(gearDef(item.base)) && !gearTypes(pieceDef(item)).includes(type);
  }

  /** Uses up an Attunement on a weapon: all its damage is that type from then on (see pieceDef). */
  attune(uid: number, type: DamageType): boolean {
    if (!this.canTakeOn(uid, type) || this.attunementsHeld(type) < 1) return false;
    const item = this.gearItem(uid)!;
    this.state.attunements[type] = this.attunementsHeld(type) - 1;
    // (Its own type again: just as it was made.)
    if (gearTypes(gearDef(item.base)).includes(type)) delete item.attuned;
    else item.attuned = type;
    this.rev++;
    return true;
  }

  /** Gives a weapon back the type it was made with, for nothing (the Attunement on it is gone). */
  clearAttunement(uid: number): boolean {
    const item = this.gearItem(uid);
    if (!item?.attuned) return false;
    delete item.attuned;
    this.changedWorn(uid);
    return true;
  }

  /**
   * How damage of these types (split evenly between them) does in an area against the monsters you've unlocked
   * there: how many take more and how many less, of how many, and what it averages (by how much health of each comes).
   */
  matchup(types: DamageType[], area: AreaId = this.state.area): { strong: number; resisted: number; of: number; average: number } {
    const out = { strong: 0, resisted: 0, of: 0, average: 1 };
    let sum = 0;
    let weight = 0;
    for (const e of this.roster(area)) {
      const m = types.reduce((n, t) => n + typeMult(t, e.id), 0) / types.length;
      if (m > 1) out.strong++;
      if (m < 1) out.resisted++;
      out.of++;
      const w = Math.max(1e-9, e.hp * e.spawnRate);
      sum += m * w;
      weight += w;
    }
    if (weight) out.average = sum / weight;
    return out;
  }

  /** The type of `from` that would help a weapon most in an area; null if it does best as it is. */
  bestAttunement(item: GearItem, from: readonly DamageType[], area: AreaId = this.state.area): DamageType | null {
    const now = gearTypes(pieceDef(item));
    let best: DamageType | null = null;
    let most = this.matchup(now, area).average + 1e-6;
    for (const t of from) {
      const m = now.includes(t) ? 0 : this.matchup([t], area).average;
      if (m > most) [best, most] = [t, m];
    }
    return best;
  }

  // ---- Offline ----

  /**
   * Doubles a time-away's gold and materials (after watching an ad), once. The report's numbers double with them.
   */
  doubleOffline(r: OfflineResult): boolean {
    if (r.doubled || (r.gold <= 0 && !Object.keys(r.materials).length)) return false;
    r.doubled = true;
    const before = r.logged ? markEarnings(this.state) : null;
    this.state.gold += r.gold;
    this.state.stats.totalGold += r.gold;
    r.gold *= 2;
    for (const [m, n] of Object.entries(r.materials) as [MaterialId, number][]) {
      this.gainMaterial(m, n);
      r.materials[m] = n * 2;
    }
    for (const a of r.areas) {
      a.gold *= 2;
      for (const m of Object.keys(a.materials) as MaterialId[]) a.materials[m]! *= 2;
    }
    if (before) this.earningsLog.doubled(this.state, before);
    return true;
  }

  /**
   * Applies progress for time spent away: you (plus anyone stationed with you) and every stationed Hunter. Timed
   * minigame buffs work while you're away and run down as they would in play: the time away is split where each one
   * runs out, and every stretch is farmed with the buffs still going then.
   */
  applyOffline(now = Date.now()): OfflineResult {
    const s = this.state;
    const { away, seconds } = capAway((now - s.lastSeen) / 1000, this.offlineCapSec(), this.offlineLimitless ? LIMITLESS_FLOOR : undefined);
    // Energy that came in past a full bar (it had nowhere to go).
    let spare = away / this.energyRegen - Math.max(0, this.energyMax - s.energy);
    this.coolEvents(away);
    this.idleHold = IDLE_ENERGY_HOLD;
    s.stats.away += seconds;
    const before = markEarnings(s);
    const measured = !!this.measuredRates(s.area, ['main', ...this.helpersHere]);
    const result: OfflineResult = { away, seconds, kills: 0, gold: 0, materials: {}, areas: [], knockouts: 0, loot: [] };
    const add = (area: AreaId, hunters: Shooter[], r: ReturnType<Game['accrue']>) => {
      result.kills += r.kills;
      result.gold += r.gold;
      for (const [m, n] of Object.entries(r.materials) as [MaterialId, number][]) result.materials[m] = (result.materials[m] ?? 0) + n;
      for (const n of Object.values(r.knockouts)) result.knockouts += n ?? 0;
      result.loot.push(...r.loot);
      // One line per area, however many stretches it was farmed in.
      const row = result.areas.find((x) => x.area === area);
      if (!row) {
        result.areas.push({ area, hunters, ...r, materials: { ...r.materials }, knockouts: { ...r.knockouts }, loot: [...r.loot] });
        return;
      }
      row.kills += r.kills;
      row.gold += r.gold;
      for (const [m, n] of Object.entries(r.materials) as [MaterialId, number][]) row.materials[m] = (row.materials[m] ?? 0) + n;
      for (const [k, n] of Object.entries(r.knockouts) as [Shooter, number][]) row.knockouts[k] = (row.knockouts[k] ?? 0) + n;
      row.loot.push(...r.loot);
    };
    const withYou: Shooter[] = ['main', ...this.helpersHere];
    // The Dreamcatcher upgrades: more of everything earned while away. The Regression Tree's come in over the first half
    // hour (offlineRamp), so leaving the app for a moment isn't worth hours of play.
    const dream = this.premiumMult('offline') * offlineRamp(this.regMult('offline'), away);
    // The timed buffs' time left (and a Rift Echo's doubled time) at the start; the stretches end where one runs out.
    const timed = (Object.keys(MINIGAME_BUFFS) as MinigameId[]).filter((id) => MINIGAME_BUFFS[id].kind === 'timed');
    const left0 = Object.fromEntries(timed.map((id) => [id, s.buffs[id] ?? 0])) as Record<MinigameId, number>;
    const echo0 = { ...s.echo };
    // Boosts too: each stretch is farmed with the boosts still running then.
    const boost0 = Object.fromEntries(Object.entries(s.boosts).map(([k, b]) => [k, { ...b! }])) as GameState['boosts'];
    const boostEnds = Object.values(boost0).map((b) => b!.left);
    // And the standing Totem: its area farms as raised until its charge is spent.
    const raised = s.totem?.area;
    const totemEnd = raised ? this.totemCharge(raised) : 0;
    const cuts = [...new Set([0, seconds, ...[...timed.flatMap((id) => [left0[id], echo0[id] ?? 0]), ...boostEnds, totemEnd].filter((t) => t > 0 && t < seconds)])].sort((x, y) => x - y);
    for (let i = 0; i + 1 < cuts.length; i++) {
      const from = cuts[i];
      const span = cuts[i + 1] - from;
      if (span <= 0) continue;
      if (s.totem && from >= totemEnd) this.lowerTotem(true);
      for (const id of timed) s.buffs[id] = Math.max(0, left0[id] - from);
      for (const id of Object.keys(echo0) as MinigameId[]) s.echo[id] = Math.max(0, echo0[id]! - from);
      for (const id of Object.keys(boost0) as BoostId[]) s.boosts[id] = { ...boost0[id]!, left: boost0[id]!.left - from };
      add(s.area, withYou, this.accrue(s.area, this.ratesFor(s.area, withYou, OFFLINE_EFFICIENCY * dream), span, true));
      for (const area of AREAS) {
        const group = this.stationedIn(area.id);
        if (area.id === s.area || !group.length) continue;
        add(area.id, group, this.accrue(area.id, this.ratesFor(area.id, group, this.stationEfficiency * OFFLINE_EFFICIENCY * dream), span, true));
      }
    }
    // Divine abilities kept going off while you were away (not held ones): each field clear pays as
    // DIVINE_FIELD_KILLS kills in its area, ×DIVINE_PAY, at the rates farmed there.
    const groups: Array<[AreaId, Shooter[], number]> = [[s.area, withYou, OFFLINE_EFFICIENCY * dream]];
    for (const area of AREAS) {
      const group = this.stationedIn(area.id);
      if (area.id !== s.area && group.length) groups.push([area.id, group, this.stationEfficiency * OFFLINE_EFFICIENCY * dream]);
    }
    for (const [area, group, eff] of groups) {
      let clears = 0;
      for (const who of group)
        for (const d of this.divinesOf(who)) {
          if (this.divineHeld(d.uid)) continue;
          const left = this.divineCd(d.uid);
          if (seconds < left) {
            s.divine.cd[d.uid] = left - seconds;
            continue;
          }
          const full = this.divineCooldown(d.uid);
          const n = 1 + Math.floor((seconds - left) / full);
          s.divine.cd[d.uid] = full - ((seconds - left) % full);
          if (d.dv.effect.kind === 'clear') clears += n * (d.dv.effect.pay ?? 1);
        }
      if (!clears) continue;
      const rates = this.ratesFor(area, group, eff);
      if (rates.killsTotal > 0) add(area, group, this.accrue(area, rates, (clears * DIVINE_FIELD_KILLS * DIVINE_PAY) / rates.killsTotal, true));
    }
    // The Totem, buffs and boosts ran down over the whole time away, past the offline limit too.
    this.tickTotem(away);
    if (raised && !s.totem) result.totem = raised;
    s.boosts = {};
    for (const id of Object.keys(boost0) as BoostId[]) if (boost0[id]!.left - away > 0) s.boosts[id] = { ...boost0[id]!, left: boost0[id]!.left - away };
    for (const id of timed) if (left0[id] > 0) s.buffs[id] = Math.max(0, left0[id] - away);
    for (const id of Object.keys(s.expertBuffs) as MinigameId[]) {
      if (EXPERT_BUFFS[id]?.kind !== 'timed') continue;
      s.expertBuffs[id]!.left -= away;
      if (s.expertBuffs[id]!.left <= 0) delete s.expertBuffs[id];
    }
    for (const id of Object.keys(echo0) as MinigameId[]) {
      const e = Math.max(0, echo0[id]! - away);
      if (e > 0) s.echo[id] = e;
      else delete s.echo[id];
    }
    s.lastSeen = now;
    // Stardust (Norm's Stampede): after a long enough time away, each charge doubles an hour of it (a part hour
    // uses a whole one). Starfall charges (its Expert buff) go first, each tripling an hour.
    if (seconds >= STARDUST_MIN_AWAY && (result.gold > 0 || Object.keys(result.materials).length)) {
      let rest = seconds;
      let extra = 0;
      while (rest > 0 && this.spendExpert('meteorBounce')) {
        extra += 2 * Math.min(STARDUST_HOUR, rest);
        rest -= STARDUST_HOUR;
      }
      while (rest > 0 && this.spendBuff('meteorBounce')) {
        extra += Math.min(STARDUST_HOUR, rest);
        rest -= STARDUST_HOUR;
      }
      const k = extra / seconds;
      if (k > 0) {
        result.stardust = true;
        const more = result.gold * k;
        result.gold += more;
        s.gold += more;
        s.stats.totalGold += more;
        for (const [m, n] of Object.entries(result.materials) as [MaterialId, number][]) {
          const add = Math.floor(n * k);
          this.gainMaterial(m, add);
          result.materials[m] = n + add;
        }
      }
    }
    // With ads removed, the gold and materials come doubled (what watching the ad would do).
    if (s.noAds) this.doubleOffline(result);
    this.earningsLog.away(s, before, now, away, seconds, measured);
    result.logged = true;
    // That spare energy is what Call to Arms and Daydreams have while you're away (the bar is still full, as the
    // notification said): first a free swarm, then a free minigame, one of each saved at most.
    if (this.hasRegFlag('callToArms') && !s.freeSwarm && spare >= SWARM_ENERGY) {
      s.freeSwarm = result.freeSwarm = true;
      spare -= SWARM_ENERGY;
    }
    if (this.hasRegFlag('daydreams') && !s.freeMinigame && spare >= MINIGAME_ENERGY) s.freeMinigame = result.freeMinigame = true;
    return result;
  }
}

/** The local date as YYYY-MM-DD (daily quests reset at local midnight). */
export function dayKey(t: number): string {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** The local date of the week's Monday (weekly quests reset at midnight going into Monday). */
/** A random number source seeded by a key (the same numbers for the same key, e.g. a date). */
function seeded(key: string): () => number {
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) h = Math.imul(h ^ key.charCodeAt(i), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}

/** A shuffled copy of a list. */
function shuffle<T>(list: T[], rand: () => number): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function weekKey(t: number): string {
  const d = new Date(t);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return dayKey(d.getTime());
}

export const questsDone = (list: Quest[]): boolean => list.length > 0 && list.every((q) => q.have >= q.need);
