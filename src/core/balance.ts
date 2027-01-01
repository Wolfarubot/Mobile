import { editableData, editableRecord, editableTree, plural, registerPlurals, registerText, txt } from './textRegistry';
import './gameTexts';
import { grouped } from './format';
import { GEAR_CATALOG, type CatalogGearId, type CatalogSpec, type CatalogAccEffect } from './gearCatalog';
import { TRINKETS } from './trinkets';

// All tunable numbers, content tables and pure formulas live here so balancing never touches game flow code.

// ---- Player & combat ----
export const BASE_FIRE_RATE = 1.6; // volleys per second
/** Monsters on the Wandering Woods' battlefield at most; bigger areas hold more (× areaScale). */
export const MAX_ENEMIES = 160;
export const BULLET_SPEED = 520;
export const BASE_CRIT_CHANCE = 0.05;
export const CRIT_MULT = 3;
export const TAP_DAMAGE_MULT = 2; // a tap blast deals this many shots of damage
/** The weapon pace (hits a second at base speed) whose taps deal TAP_DAMAGE_MULT of its hit: a standard Sword's. */
export const TAP_PACE_REF = 0.9;
export const TAP_RADIUS = 48;
/** An enemy that reaches the Hunter stuns them this long (seconds), then flees. */
export const STUN_TIME = 1.2;
/** Bosses don't flee: they stun longer and bounce off. */
export const BOSS_STUN_TIME = 2.5;
/**
 * Stuns never stack or extend: monsters that reach a stunned Hunter just run off. After a stun wears off
 * the Hunter can't be re-stunned for this long, so they always get some shots off.
 */
export const STUN_IMMUNITY = 1.2;
/**
 * Getting out from under a crowd. A Hunter who gets back up from a stun shoves the monsters within `shoveRange` of
 * them back (`shove`, Guardians hold their ground). Knocked out again within `window` seconds of the last time, their
 * grace afterwards lasts `perStreak` seconds longer for each knockout in the run (up to `maxStreak` of them).
 */
export const STUN_RELIEF = { shoveRange: 40, shove: 300, window: 5, perStreak: 0.6, maxStreak: 4 };
/**
 * Ranged and magic projectiles: a direct hit pushes the monster back `knock` more than other hits do, and splashes
 * `share` of its damage onto monsters packed around it: those within `gap` of its edge (× the weapon's range
 * over a bow's). Every hit splashes, so a piercing or ricocheting shot splashes at each monster it hits.
 */
export const SHOT_SPLASH = { knock: 80, gap: 12, share: 0.35 };
/** Fleeing enemies run this much faster than they approached. */
export const FLEE_SPEED_MULT = 1.4;
export const BASE_DROP_CHANCE = 0.07; // chance an enemy drops its material
export const BOSS_MATERIAL_DROP = 10;
/** Seconds to defeat an area's Guardian once challenged. */
export const GUARDIAN_TIME = 45;
/**
 * A Guardian you've never beaten fights in hyper armor: for its first `measure` seconds it takes your full damage
 * (it can't be wiped, though: its health never falls below a straight line from full to beaten over `beatIn`
 * seconds), then every hit on it is scaled so the rest takes the rest of `beatIn` at that pace. A team too weak to
 * beat it in `beatIn` isn't slowed at all. Once beaten (a lifetime record, kept through Regression; each Unbound
 * Guardian counts on its own), it fights without it.
 */
export const GUARDIAN_ARMOR = { measure: 2, beatIn: 30 };
/**
 * The Time Eater can't be killed, only driven back, and every timeline it swallows feeds it: its health is
 * ×TIME_EATER_GROWTH for each Regression so far (×20, ×40, ×60...), so it stays a close fight run after run. Paced, the
 * team at its first challenge comes 75-100% of the way on the second run (×20) and the third (×40); a player can
 * regress at any time, so it needn't be beaten every run. Only once the Unbound Void Rift is yours can it be slain.
 */
export const TIME_EATER_GROWTH = 20;
/** How much health the Time Eater has gained after `runs` Regressions. */
export const timeEaterGrowth = (runs: number): number => (runs > 0 ? TIME_EATER_GROWTH * runs : 1);
/** Gold for slaying a Guardian, in kills' worth of the area's basic enemy. */
export const GUARDIAN_GOLD_MULT = 50;
/** A gold monster: 1 in GOLDEN_ODDS ordinary monsters, paying GOLDEN_GOLD × the gold and GOLDEN_DROPS × the drop chance. */
export const GOLDEN_ODDS = 10_000;
/**
 * Divine Modifications: 1 in DIVINE_ODDS[i] Refine or Enchant rolls (one chance a roll, however many choices it
 * offers), as the nodes past the Unbound Fey Grove, Ember Mines and Cloud Fortress are owned; blessings' extra tries
 * raise it no further than 1 in DIVINE_BEST_ODDS. A Divine ability goes off every DIVINE_COOLDOWNS seconds, by its piece's rarity.
 */
export const DIVINE_ODDS = [10_000, 9_000, 8_000];
export const DIVINE_BEST_ODDS = 5_000;
/**
 * How often a Divine ability can go off, by its piece's rarity (seconds): an hour on Very Rare gear (the first that
 * holds a modifier), down to a quarter of an hour on Exalted, so better gear is worth moving a Divine roll up to.
 */
export const DIVINE_COOLDOWNS: Partial<Record<Rarity, number>> = { veryRare: 60 * 60, legendary: 45 * 60, exotic: 35 * 60, relic: 25 * 60, artifact: 20 * 60, exalted: 15 * 60 };
/** The longest of them (a piece of any other rarity, should one ever hold a Divine). */
export const DIVINE_COOLDOWN = 60 * 60;
export const divineCooldownOf = (def: Pick<GearDef, 'rarity'>): number => DIVINE_COOLDOWNS[def.rarity] ?? DIVINE_COOLDOWN;
/** The odds with Glint of Gold (fourth ring), then Gilded Horde (past the Unbound Frost Peaks) as well. */
export const GOLDEN_ODDS_NODES = [9_000, 8_000];
export const GOLDEN_GOLD = 100;
export const GOLDEN_DROPS = 100;
/**
 * A monster's gold-monster chance grows this much (a share of it) with each level of Empower: at Lv 30 (+80%) with a
 * +20% Lens, 1 in 5,000, which is as far as Empower and Lenses go (GOLDEN_MAX_MULT); the Expert Grave Robbing buff
 * multiplies what they reach, up to ×2 more.
 */
export const GOLDEN_PER_EMPOWER_LEVEL = 0.8 / 29;
export const GOLDEN_MAX_MULT = 2;
/** The Lenses that find gold monsters (GearDef.golden): how much more often, at 1★, in the wearer's area. */
export const GOLDEN_LENSES: Record<string, number> = { eagleEye: 0.1, astrolabe: 0.15, horrorEye: 0.2 };
/**
 * How big a monster is drawn, for some variety among the same monsters: 0.5× to 1.5×, mostly near 1× (the mean of
 * three rolls, so the extremes are rare). Only its art changes, not its hit size.
 */
export const artScale = (a: number, b: number, c: number): number => 0.5 + (a + b + c) / 3;

// ---- Offline ----
/**
 * Hours away that count toward offline progress, to start with. Ten Energy Potions (crafted once each, from a
 * Guardian's spoils and the rare ores and gems along the way, one an area from the Fey Grove to the Meteor Field)
 * add 2 hours each: 24 hours with all ten.
 */
export const OFFLINE_BASE_SEC = 4 * 3600;
export const OFFLINE_POTION_SEC = 2 * 3600;
/** Potion Potion's Energy Potions: an hour of offline time apiece. */
export const EXTRA_POTION_SEC = 3600;
export const EXTRA_POTIONS = ['forestElixir', 'gladeElixir', 'graveyardElixir', 'cryptElixir', 'depthsElixir', 'cavesElixir', 'minesElixir', 'peaksElixir', 'cliffsElixir', 'fortressElixir', 'meteorsElixir', 'riftElixir'] as const;
export const OFFLINE_POTIONS = ['pixiePotion', 'bonePotion', 'lichPotion', 'watcherPotion', 'demonPotion', 'venomPotion', 'glacialPotion', 'skyPotion', 'stormPotion', 'starPotion'] as const;
/** Fraction of the online kill rate earned while away. */
export const OFFLINE_EFFICIENCY = 0.5;
/**
 * The Regression Tree's offline nodes (×14,400 and up together) come in over the first OFFLINE_RAMP_SEC of a time away,
 * by powers: a third of the way there it's the cube root of the whole bonus. So hopping out of the app for seconds or a
 * few minutes pays about what playing does, instead of hours of it, and any longer time away gets all of it. (The shop's
 * offline items, which are paid for, always count in full.)
 */
export const OFFLINE_RAMP_SEC = 30 * 60;
export const offlineRamp = (mult: number, awaySec: number): number => mult ** Math.min(1, Math.max(0, awaySec) / OFFLINE_RAMP_SEC);
/** A background battlefield sample (sampler.ts) is used once it has measured this many seconds. */
export const SAMPLE_MIN_SECONDS = 20;
/** Shorter absences are granted silently (no Welcome Back popup), e.g. when switching apps. */
export const OFFLINE_POPUP_SEC = 15 * 60;

// ---- Events: timed challenges per area, unlocked by slaying monsters there, each costing event energy ----
export type EventKind = 'guardian' | 'swarm' | 'minigame' | 'rush';
/** Boss Rush's three events (see BOSS_RUSH). */
export type RushMode = 'timeAttack' | 'assault' | 'tagTeam';

/** Minigames: hands-on events played on their own screen, one per area with a Hunter from that area. */
export type MinigameId = 'huntingPractice' | 'pixieSerenade' | 'graveRobbing' | 'puppetShow' | 'shootingGallery' | 'forgeStrike' | 'runeMatch' | 'icebreaker' | 'clockworkTower' | 'highOrLow' | 'meteorBounce';

/**
 * A blessing from a smithing minigame: your next Refine (Kargesh) or Enchant (Marceline) rolls every option's
 * quality this many extra times and keeps the best, so a perfect roll is likelier. Earned by score (the tiers).
 */
export interface Blessing {
  kind: 'refine' | 'enchant';
  /** Scores that earn 1, 2 and 3 extra rolls. */
  tiers: number[];
}

export interface EventDef {
  id: string;
  area: AreaId;
  kind: EventKind;
  name: string;
  icon: string;
  /** A minigame's item sprite ("<pack>/<NNN>"), shown for it everywhere instead of `icon`. */
  sprite?: string;
  blurb: string;
  /** Monsters slain in the area to unlock it (a Guardian Challenge unlocks at the area's mastery). */
  unlockKills: number;
  /** Count only this archetype's kills in the area toward unlocking it (e.g. slimes for the Slime Swarm). */
  unlockArchetype?: Archetype;
  /** Seconds it lasts (a Guardian gives you GUARDIAN_TIME once it appears). */
  duration: number;
  /** Swarm: the damage types it can be harnessed for: surviving it finishes one Attunement of theirs. */
  holds?: DamageType[];
  /** Swarm: only this archetype spawns, with spawn rate and speed multiplied. */
  archetype?: Archetype;
  spawnMult?: number;
  speedMult?: number;
  /** Swarm: spawns per second a monster gets at least, if its multiplied rate is lower. */
  minSpawn?: Partial<Record<EnemyId, number>>;
  /** Also needs another event completed this many times first (a Guardian waits on its area's first event). */
  requires?: { event: string; times: number };
  /** Minigame: which one, and the Hunter who stars in it (it opens once they're recruited). */
  minigame?: MinigameId;
  hunter?: HunterId;
  /**
   * Minigame rewards for a score: gold (see Game.minigameReward: minutes of your income per `par` points, and at
   * least `gold` Guardian bounties of the furthest area reached per point). Minigames pay no materials. `past`: the
   * share of its gold each point past the top star's score pays, for a game whose scores run far past it (1 without).
   */
  rewards?: { gold: number; par: number; past?: number };
  /** Minigame: a blessing on your next Refine or Enchant, by score. */
  blessing?: Blessing;
  /** The Rift Echo: this hour's game (its minigame, Hunter, rewards and blessing follow it), at ECHO_MULT. */
  echo?: boolean;
  /** Boss Rush: which of its events. */
  rush?: RushMode;
}

/**
 * Event energy: one pool every event draws on instead of cooldowns. A swarm costs 1, a Guardian Challenge 1 in the
 * first four areas, 2 in the next four and 3 in the last four, and a minigame 3. It refills one point at a time,
 * also while you're away.
 */
export const ENERGY_MAX = 5;
/** Seconds for one point of energy to come back. */
export const ENERGY_REGEN = 30 * 60;
/**
 * Back from being away, Call to Arms and Daydreams leave your energy alone for this long (seconds): a full bar (see
 * notify.ts) is yours to spend first.
 */
export const IDLE_ENERGY_HOLD = 10 * 60;
/** Rewarded ads for energy a day (none once ads are removed). */
export const ENERGY_ADS_PER_DAY = 3;
/** With ads removed the bar holds this much and refills to it on its own (the base 5 plus three ads' worth). The
 * Vigor items in the Shop add up to 10 more either way (15 with ads, 30 without). */
export const ENERGY_MAX_NO_ADS = 20;
/** The energy bar's segments at most: energy past them laps the bar again, outlining segments gold, then red. */
export const ENERGY_BAR_SEGMENTS = 10;

// ---- Exalted Gems (the premium currency) and daily / weekly quests ----

/** The energy items before they were split into Recharge and Vigor (10/20/30% faster): refunded in full. */
export const OLD_ENERGY_ITEMS: Record<string, number> = { energy1: 150, energy2: 300, energy3: 500 };

/** Gems for finishing every daily quest, every weekly quest, and the daily check-in bonus. */
export const GEMS_DAILY = 5;
export const GEMS_WEEKLY = 20;
export const GEMS_CHECKIN = 5;

/**
 * Permanent upgrades bought with Exalted Gems, each a separate item with its own name and icon (the Lullaby Flute, the Dreamcatcher...): they work for
 * every Hunter in every area and are never lost (not even to Ascension). The items of a kind add up, and the total
 * multiplies on top of everything else (all four offline items, +250%, make offline gains ×3.5).
 */
export type PremiumId = 'offline' | 'gold' | 'drops' | 'damage' | 'buffTime' | 'charges' | 'recharge' | 'vigor';
export interface PremiumDef {
  /** What the kind boosts (the Total bonuses list). */
  name: string;
  /** Each item's own name and pixel icon, cheapest first. */
  names: string[];
  icons: string[];
  /** The kind's pixel icon (a pack/number key in public/icons), for the Total bonuses list. */
  icon: string;
  /** Each item's bonus, and its price in gems. */
  values: number[];
  costs: number[];
  /** What an item of this kind with bonus `v` does. */
  text: (v: number) => string;
}
export const PREMIUM_UPGRADES: Record<PremiumId, PremiumDef> = {
  offline: { name: 'Offline Gains', names: ['Lullaby Flute', 'Dreamcatcher', 'Moonstone Pendant', "Sandman's Pouch"], icons: ['instruments/023', 'jewelry/097', 'jewelry/095', 'things/013'], icon: 'status5/084', values: [0.25, 0.5, 0.75, 1], costs: [100, 200, 350, 500], text: (v) => `${txt('game.PREMIUM_UPGRADES_text.offlineGains', { v: pctOf(v) })}` },
  gold: { name: 'Kill Gold', names: ['Lucky Coin', "Merchant's Purse", 'Gold Hoard', 'Treasure Map', 'Midas Ring'], icons: ['things/001', 'things/015', 'things/004', 'wands-books/088', 'jewelry/017'], icon: 'things/004', values: [0.1, 0.2, 0.3, 0.4, 0.5], costs: [80, 150, 250, 400, 600], text: (v) => `${txt('game.PREMIUM_UPGRADES_text.goldFromKills', { v: pctOf(v) })}` },
  drops: { name: 'Material Drops', names: ['Sturdy Satchel', 'Skinning Knife', "Scavenger's Pack", 'Bottomless Bag', "Collector's Chest"], icons: ['things/034', 'nature/002', 'things/024', 'things/019', 'things/069'], icon: 'things/024', values: [0.1, 0.2, 0.3, 0.4, 0.5], costs: [80, 150, 250, 400, 600], text: (v) => `${txt('game.PREMIUM_UPGRADES_text.materialDropChance', { v: pctOf(v) })}` },
  damage: { name: 'Damage', names: ['Sharpening Oil', 'War Drum', 'War Horn', "Champion's Crest", 'Dragonbone Charm'], icons: ['rpg-items/101', 'instruments/045', 'instruments/036', 'rpg-items/274', 'jewelry/041'], icon: 'status5/009', values: [0.1, 0.2, 0.3, 0.4, 0.5], costs: [100, 200, 350, 550, 800], text: (v) => `${txt('game.PREMIUM_UPGRADES_text.damageForEveryHunter', { v: pctOf(v) })}` },
  buffTime: { name: 'Minigame Buff Time', names: ['Scroll of Patience', 'Tome of Patience', 'Eternal Flame', 'Timeless Tome'], icons: ['wands-books/085', 'wands-books/054', 'rpg-items/127', 'wands-books/058'], icon: 'status2/004', values: [0.25, 0.5, 0.75, 1], costs: [60, 120, 200, 300], text: (v) => `${txt('game.PREMIUM_UPGRADES_text.timedMinigameBuffsGain', { v: pctOf(v) })}` },
  charges: { name: 'Minigame Charges', names: ['Overflowing Flask', 'Bottomless Vial'], icons: ['rpg-items/241', 'rpg-items/257'], icon: 'ab-gunslinger-druid/023', values: [1, 2], costs: [150, 300], text: (v) => `${txt('game.PREMIUM_UPGRADES_text.chargeMinigameBuffsGain', { v, s: v === 1 ? '' : 's', v2: 3 * v })}` },
  recharge: { name: 'Energy Recharge', names: ['Second Wind', 'Stamina Tonic', 'Vigor Draught', 'Phoenix Feather'], icons: ['resources1/073', 'rpg-items/041', 'things/058', 'resources1/088'], icon: 'status5/091', values: [0.05, 0.1, 0.15, 0.2], costs: [75, 150, 250, 350], text: (v) => `${txt('game.PREMIUM_UPGRADES_text.energyComesBackFaster', { v: pctOf(v) })}` },
  vigor: { name: 'Max Energy', names: ['Sturdy Canteen', 'Spirit Gourd', 'Wellspring Charm', 'Heart of Vigor'], icons: ['things/012', 'things/052', 'jewelry/087', 'rpg-items/272'], icon: 'things/052', values: [1, 2, 3, 4], costs: [100, 200, 300, 400], text: (v) => `${txt('game.PREMIUM_UPGRADES_text.energyBarHoldsMore', { v })}` },
};
export const PREMIUM_IDS = Object.keys(PREMIUM_UPGRADES) as PremiumId[];

export interface PremiumItem {
  /** e.g. "offline2". */
  id: string;
  kind: PremiumId;
  /** 1-based, cheapest first. */
  tier: number;
  value: number;
  cost: number;
  icon: string;
  /** One of the top four rarities: a kind's best item is always Exalted, the ones below it a rarity lower each. */
  rarity: Rarity;
}
const PREMIUM_RARITIES: Rarity[] = ['exotic', 'relic', 'artifact', 'exalted'];
export const PREMIUM_ITEMS: PremiumItem[] = PREMIUM_IDS.flatMap((kind) => {
  const d = PREMIUM_UPGRADES[kind];
  const n = d.values.length;
  return d.values.map((value, i) => ({ id: `${kind}${i + 1}`, kind, tier: i + 1, value, cost: d.costs[i], icon: d.icons[i], rarity: PREMIUM_RARITIES[Math.max(0, PREMIUM_RARITIES.length - n + i)] }));
});
export const premiumItem = (id: string): PremiumItem | undefined => PREMIUM_ITEMS.find((it) => it.id === id);
export const premiumName = (it: PremiumItem): string => PREMIUM_UPGRADES[it.kind].names[it.tier - 1];
/** Items on sale each day, picked afresh from those you don't own. */
export const SHOP_DAILY_ITEMS = 6;

/**
 * Boosts: temporary bonuses bought with Exalted Gems (the Shop), something to spend gems on once every upgrade is
 * owned, or a cheaper lift than an upgrade for a while. The bonus is as many percent as the gems paid (+50% for 50),
 * and dearer boosts last longer. Each kind multiplies on top of everything else (upgrades included). A kind runs one
 * boost at a time; buying the same tier again adds its time. They run on while you're away.
 */
export type BoostId = 'gold' | 'damage' | 'drops';
export const BOOST_IDS: BoostId[] = ['gold', 'damage', 'drops'];
export const BOOSTS: Record<BoostId, { name: string; icon: string; text: (v: number) => string }> = {
  gold: { name: 'Gold Boost', icon: PREMIUM_UPGRADES.gold.icon, text: (v) => `${txt('game.BOOSTS_text.goldFromKills', { v: pctOf(v) })}` },
  damage: { name: 'Damage Boost', icon: PREMIUM_UPGRADES.damage.icon, text: (v) => `${txt('game.BOOSTS_text.damageForEveryHunter', { v: pctOf(v) })}` },
  drops: { name: 'Drop Boost', icon: PREMIUM_UPGRADES.drops.icon, text: (v) => `${txt('game.BOOSTS_text.materialDropChance', { v: pctOf(v) })}` },
};
/** The tiers: gems paid (the bonus in percent) and minutes it lasts. */
export const BOOST_TIERS: Array<{ gems: number; minutes: number }> = [
  { gems: 25, minutes: 15 },
  { gems: 50, minutes: 30 },
  { gems: 75, minutes: 60 },
  { gems: 100, minutes: 90 },
];
/** The most time a boost can hold (buying the same tier again adds its time, up to this). */
export const BOOST_MAX_SEC = 24 * 3600;

/**
 * What a quest counts. Dailies name one event each: a minigame played for at least a star (`stars`), a particular
 * swarm survived or Guardian beaten. Weeklies are bigger, across any events: minigame plays at a star rank, different
 * minigames played, swarms, Guardians, days of dailies done. Monster slaying fills in while too little is open.
 */
export type QuestKind = 'minigame' | 'swarm' | 'guardian' | 'kills' | 'dailies' | 'stars' | 'variety';

export interface Quest {
  kind: QuestKind;
  need: number;
  have: number;
  /** The one event it asks for (a daily's minigame, swarm or Guardian). */
  event?: string;
  /** Star rank a minigame play needs to count. */
  stars?: number;
  /** A variety quest's minigames played so far. */
  got?: string[];
}

/** Dailies a day: specific unlocked events, minigames and battles mixed; monster slaying if fewer are open. */
export const DAILY_QUEST_COUNT = 3;
/** The least a daily minigame play must earn. */
export const DAILY_MINIGAME_STARS = 1;
/** The weekly goals that can come up (each needs its kind of event open); three a week, plus WEEKLY_DAILIES. */
export const WEEKLY_QUESTS: Array<{ kind: QuestKind; need: number; stars?: number }> = [
  { kind: 'stars', need: 5, stars: 2 },
  { kind: 'stars', need: 2, stars: 3 },
  { kind: 'variety', need: 4, stars: 1 },
  { kind: 'swarm', need: 8 },
  { kind: 'guardian', need: 4 },
];
export const WEEKLY_QUEST_COUNT = 3;
export const DAILY_KILLS = 2000;
export const WEEKLY_KILLS = 20_000;
export const WEEKLY_DAILIES = 3;

export function questText(q: Pick<Quest, 'kind' | 'need' | 'event' | 'stars'>): string {
  const n = q.need;
  const s = n === 1 ? '' : 's';
  const ev = q.event ? EVENTS.find((e) => e.id === q.event) : undefined;
  const where = ev ? AREAS.find((a) => a.id === ev.area)!.name : '';
  const rank = `${q.stars ?? 1}★`;
  switch (q.kind) {
    case 'minigame':
      return ev ? `${txt('game.questText.playAndEarnOr', { name: ev.name, rank })}` : `${txt('game.questText.playMinigameEarnOr', { n, s, rank })}`;
    case 'swarm':
      return ev ? `${txt('game.questText.surviveThe', { name: ev.name, where })}` : `${txt('game.questText.surviveSwarm', { n, s })}`;
    case 'guardian':
      return ev ? `${txt('game.questText.beatTheGuardian', { where })}` : `${txt('game.questText.beatGuardianChallenge', { n, s })}`;
    case 'kills':
      return `${txt('game.questText.slayMonsters', { v: grouped(n) })}`;
    case 'dailies':
      return `${txt('game.questText.finishAllYourDaily', { n, s })}`;
    case 'stars':
      return `${txt('game.questText.earnOrBetterIn', { rank, n, s })}`;
    case 'variety':
      return `${txt('game.questText.earnOrBetterIn2', { rank, n, s })}`;
  }
}

/** Energy a rewarded ad gives. It can overcharge the bar past ENERGY_MAX (it only refills on its own up to the max). */
export const ENERGY_AD = 5;

/** Energy a swarm costs. */
export const SWARM_ENERGY = 1;
/** Energy a minigame costs. */
export const MINIGAME_ENERGY = 3;

export function eventEnergyCost(def: EventDef): number {
  if (def.kind === 'minigame' || def.kind === 'rush') return MINIGAME_ENERGY;
  if (def.kind === 'swarm') return SWARM_ENERGY;
  const i = AREAS.findIndex((a) => a.id === def.area);
  return i < 4 ? 1 : i < 8 ? 2 : 3;
}

// EVENTS is built at the end of this file, once AREAS exists.

// ---- Training & skills (every Hunter, you included) ----
// Hunters *train* with gold: every session adds a little damage. Enough training raises their level,
// and each level earns a skill point for their skill tree.

/** Each training session adds this much of the weapon's base damage (a multiplier on every hit). */
export const TRAIN_DAMAGE = 0.01;
/** Training's damage multiplier after `trains` sessions: +1% per session (about ×6 at Lv 30, ×50 at Lv 100). */
export function powerDamage(trains: number): number {
  return 1 + TRAIN_DAMAGE * trains;
}

/** Training sessions a level takes from Lv 28 until the ascension level (Guild Hunters Lv 50, your Hunter Lv 100). */
export const TRAINS_PER_LEVEL_CAP = 30;
/** Past the ascension level, each level takes one session more than the last, up to this many (20 levels on). */
export const TRAINS_PER_LEVEL_MAX = 50;
/** Guild Hunters ascend at Lv 50 (their curve ramps from there); your Hunter at Lv 100. */
const HELPER_RAMP = 50;

/**
 * Training sessions needed to go from `level` to the next: Lv 1→2 takes 3, 2→3 takes 4 ... up to 30 a level from
 * Lv 28. From the ascension level (`ramp`) on it takes one more a level, up to 50 a level twenty levels later. The
 * curve never starts over: ascending just opens the levels past it.
 */
export const trainsForLevel = (level: number, ramp = HELPER_RAMP): number =>
  level < ramp ? Math.min(level + 2, TRAINS_PER_LEVEL_CAP) : Math.min(TRAINS_PER_LEVEL_CAP + (level - ramp), TRAINS_PER_LEVEL_MAX);

/** Level reached after `trains` sessions, and progress toward the next one (`ramp`: where the curve climbs to 50). */
export function levelFromTrains(trains: number, ramp = HELPER_RAMP): { level: number; into: number; need: number } {
  let level = 1;
  let left = trains;
  while (left >= trainsForLevel(level, ramp)) {
    left -= trainsForLevel(level, ramp);
    level++;
  }
  return { level, into: left, need: trainsForLevel(level, ramp) };
}

/** Your Hunter's training cost: `MAIN_TRAIN_COST × MAIN_TRAIN_GROWTH^trains`. Guild Hunters use helperTrainCost. */
export const MAIN_TRAIN_COST = 8;
export const MAIN_TRAIN_GROWTH = 1.075;

/** What skill-tree nodes can improve (per rank). */
export type TreeStat =
  | 'damage' // +x attack damage (multiplier)
  | 'rate' // +x attack speed (multiplier)
  | 'recovery' // ranks of Recovery Speed: stuns ×0.92 each
  | 'crit' // +x crit chance
  | 'range' // +x world units of range
  | 'pierce' // +x enemies each shot passes through
  | 'radius' // +x area-effect size (multiplier)
  | 'bane' // +x to their archetype damage multiplier
  | 'bolts' // Themus: blood bolts burst from each monster his Crimson Wave kills
  | 'guard' // shield charges before being stunned
  | 'rally' // shield charges granted to every other Hunter in the same area
  | 'gold' // +x gold from their kills
  | 'drops' // +x materials from their kills
  | 'tapPower' // +x tap blast damage
  | 'tapSize' // +x tap blast area
  | 'cooldown' // -x cooldowns of their gear's abilities and their tap ability (Quick Casting)
  | 'duration' // +x how long the status effects they set off last (Extended Effects)
  | 'critDamage' // +x crit damage (Brutal Criticals)
  | 'multishot' // extra projectiles per shot, or an extra strike per melee attack (Apex Hunter)
  | 'bounces' // shots ricochet on to this many more monsters (Galladair's Curving Arrows)
  | 'ghosts' // +x chance a kill releases a ghost (Lilith's Restless Dead)
  // Guild Hunters' own skills (the field and Game read them; see each Hunter's tree):
  | 'extra' // one more of their special's creatures, beams, rifts, copies or charms (Pack Leader, Understudy...)
  | 'twin' // their special is cast again this many more times at another monster (a fraction: the chance of one)
  | 'twinPower' // +x strength of those extra casts (they start at TWIN_POWER)
  | 'reverb' // Ba'al's Reverberate: each monster a sound wave hits looses a piercing note, x × REVERB_NOTE of the wave
  | 'songEvery' // Ba'al: a sound wave this many attacks sooner
  | 'inspire' // Ba'al: +x attack speed his song gives the others
  | 'lull' // Ba'al: seconds a sound wave slows what it hits
  | 'potionCdr' // Andrejz: -x cooldown of the potion accessories he wears
  | 'corrode' // Andrejz: monsters in his puddles take +x damage from everyone
  | 'burst' // Andrejz: his potions burst as they land for x × the potion's damage
  | 'rainMore' // Galladair: +x arrows in Arrow Rain
  | 'rainBounce' // Galladair: each Arrow Rain arrow ricochets this many times
  | 'pin' // Galladair: seconds her arrows slow what they hit
  | 'rainMark' // Galladair: monsters Arrow Rain hits take +x from her shots
  | 'fangs' // Deku: his wolves make what they maul bleed (x × their strike)
  | 'feral' // Deku: +x attack speed for each wolf of his out
  | 'summonLife' // +x how long their special's summons stay
  | 'dire' // Deku, Theon: every third call brings a summon twice the size
  | 'scorch' // Glimmer: his explosions leave burning ground (x × his hit a second)
  | 'kindle' // Glimmer: +x damage to burning monsters
  | 'combust' // Glimmer: burning monsters he kills explode for x × his hit
  | 'knives' // Alias: more daggers in a Flurry of Knives
  | 'knifeBounce' // Alias: each Flurry dagger bounces on to this many more monsters
  | 'critMark' // Alias: his crits make the monster take +x from everyone for 3s
  | 'knifeDepth' // Alias: a Flurry can chain this much deeper
  | 'knifePierce' // Alias: Flurry daggers pierce this many monsters
  | 'spearEvery' // Lance: his holy spear this many attacks sooner
  | 'retribution' // Lance: a hit his shield blocks thrusts his spear at the attacker
  | 'sanctuary' // Lance: +x recharge speed of the shields his Zone of Protection gives
  | 'judgement' // Lance: +x chance his spear sets off Radiant's burst
  | 'aegis' // Lance: a hit any Zone of Protection shield blocks thrusts his spear at the attacker
  | 'stagehand' // Theon: -x cooldown of the summoning abilities on her gear (their summons count as Constructs)
  | 'finalBow' // Theon: a puppet bursts as it falls apart for x × its strike
  | 'seams' // Kargesh: crits on monsters whose armour he cracked deal +x
  | 'aftershock' // Kargesh: his hammer's shockwave strikes again at x strength
  | 'sparks' // Kargesh: more sparks from his hammer
  | 'exposeLong' // Kargesh: cracked armour stays cracked ×(1 + x) as long
  | 'reload' // Wilhelm: -x reload time
  | 'mag' // Wilhelm: more rounds in each magazine
  | 'swapShot' // Wilhelm: shots after switching guns that always crit and pierce everything
  | 'copyLife' // Celeste: +x how long her copies last
  | 'mindLink' // Celeste: +x attack speed while a copy is out
  | 'copyBurst' // Celeste: her copies' explosions ×(1 + x)
  | 'astral' // Celeste: +x damage from her copies
  | 'crash' // Sciirj: monsters his Mountain Fist flings hit the ones behind for x × the blow
  | 'momentum' // Sciirj: seconds each strike takes off Mountain Fist
  | 'palm' // Sciirj: seconds Mountain Fist stuns
  | 'fistCircle' // Sciirj: Mountain Fist strikes all round
  | 'holdLong' // Gideon: seconds longer his spikes hold
  | 'prison' // Gideon: held monsters take +x from everyone
  | 'wallLong' // Gideon: seconds longer his Bone Wall stands
  | 'wallSpikes' // Gideon: monsters touching his Bone Wall are hit and held
  | 'harvest' // Gideon: chance a spike kill raises a spike of its own
  | 'ghostCap' // Lilith: more ghosts at once
  | 'possession' // Lilith: ghosts go for the thickest crowd
  | 'soulChain' // Lilith: a haunt's ghost flies on to this many more spots
  | 'siphon' // Lilith: +x attack speed for each ghost out
  | 'feast' // Themus: seconds a bleeding kill takes off the Crimson Wave
  | 'veins' // Themus: +x damage to bleeding monsters
  | 'runePulses' // Marceline: more pulses from her Rune Circle
  | 'runeVuln' // Marceline: monsters in her Rune Circle take +x from everyone for 2s
  | 'stormGlyph' // Marceline: her Rune Circle pulses Lightning too
  | 'loveBites' // Norm: +x damage charmed monsters do
  | 'heartbreak' // Norm: a charm ends in a burst of x × the monster's health
  | 'charmBoss' // Norm: his charm dazes Guardians for this many seconds
  | 'hotHand' // Ted: seconds doubles take off his next throw
  | 'noDaze' // Ted: snake eyes don't daze him
  | 'threeDice' // Ted: rolls a third die and keeps the best two
  | 'allDoubles' // Ted: any doubles hit the whole field
  | 'raiseDead' // Azir: chance a monster his skeletons kill rises as one
  | 'boneBurst' // Azir: his skeletons burst as they crumble for x × a strike
  | 'deathKnight' // Azir: a Death Knight rises with every legion
  | 'scorchLine' // Tonk: his beam leaves a burning line (x × his hit a second)
  | 'sweep' // Tonk: radians his beam sweeps as it fires
  | 'beamLinger' // Tonk: his beam burns its path again
  | 'overheat' // Tonk: monsters his beam hits take +x from everyone for 3s
  | 'quicken' // Id: +x to his Time Slip
  | 'riftPull' // Id: his rifts drag monsters in
  | 'riftLife' // Id: +x how long his rifts stay open
  | 'bestseller' // Thomas: his tome favours the strongest Hunter beside him
  | 'marginNotes' // Thomas: monsters a recalled special hits take +x from everyone for 3s
  | 'greatLibrary' // Thomas: recalled specials come with their Hunter's capstone
  | 'overtune' // Reginald: -x cooldowns for every Hunter in his area
  | 'reinforce' // Reginald: more shield charges for the other Hunters in his area
  | 'turret' // Reginald: clockwork turrets he sets down
  | 'ammoFeed' // Reginald: +x attack speed of his turrets;
/** Every TreeStat (a Hunter's tree totals start from these, all 0). */
export const TREE_STATS: readonly TreeStat[] = ['damage', 'rate', 'recovery', 'crit', 'range', 'pierce', 'radius', 'bane', 'bolts', 'guard', 'rally', 'gold', 'drops', 'tapPower', 'tapSize', 'cooldown', 'duration', 'critDamage', 'multishot', 'bounces', 'ghosts', 'extra', 'twin', 'twinPower', 'reverb', 'songEvery', 'inspire', 'lull', 'potionCdr', 'corrode', 'burst', 'rainMore', 'rainBounce', 'pin', 'rainMark', 'fangs', 'feral', 'summonLife', 'dire', 'scorch', 'kindle', 'combust', 'knives', 'knifeBounce', 'critMark', 'knifeDepth', 'knifePierce', 'spearEvery', 'retribution', 'sanctuary', 'judgement', 'aegis', 'stagehand', 'finalBow', 'seams', 'aftershock', 'sparks', 'exposeLong', 'reload', 'mag', 'swapShot', 'copyLife', 'mindLink', 'copyBurst', 'astral', 'crash', 'momentum', 'palm', 'fistCircle', 'holdLong', 'prison', 'wallLong', 'wallSpikes', 'harvest', 'ghostCap', 'possession', 'soulChain', 'siphon', 'feast', 'veins', 'runePulses', 'runeVuln', 'stormGlyph', 'loveBites', 'heartbreak', 'charmBoss', 'hotHand', 'noDaze', 'threeDice', 'allDoubles', 'raiseDead', 'boneBurst', 'deathKnight', 'scorchLine', 'sweep', 'beamLinger', 'overheat', 'quicken', 'riftPull', 'riftLife', 'bestseller', 'marginNotes', 'greatLibrary', 'overtune', 'reinforce', 'turret', 'ammoFeed'];

/** A node in a branching tree: a Hunter's skill tree or a monster's evolution tree. */
export interface TreeNode<S extends string = string> {
  id: string;
  name: string;
  icon: string;
  desc: string;
  maxRank: number;
  /** Effect per rank. */
  effect: Partial<Record<S, number>>;
  /** Nodes that must have at least one rank first (any one of them). */
  requires: string[];
  /** Skill points each rank costs (default 1). */
  cost?: number;
  /** Grid position in the tree: column 0–2 (0–4 in your Hunter's trees; halves like 1.5 stagger a row), row from the top. */
  col: number;
  row: number;
  /** Your Hunter: the tap ability this node unlocks (equip it under Tap Abilities on the Overview). */
  ability?: TapAbilityId;
  /** A monster's capstone: every monster of its archetype gains this drop (a share of its drop chance). */
  legacy?: { material: MaterialId; share: number };
}
export type SkillNode = TreeNode<TreeStat>;

/** Recovery Speed: each rank shortens stuns by this factor. */
export const SKILL_RECOVERY = 0.92;

/** A special cast again (Double Dose, Twin Cast...) hits at this share of the first, plus their twinPower. */
export const TWIN_POWER = 0.5;
/** Ba'al's Reverberate: a note's damage per rank of `reverb`, as a share of the sound wave's hit; how far it flies, and how long it slows. */
export const REVERB_NOTE = 0.4;
export const REVERB_RANGE = 260;
export const REVERB_SLOW = 0.5;
/** How long the debuffs that make a monster take more from everyone last (Marked for Death, Overheat...). */
export const VULN_TIME = 3;
/** Reginald's Clockwork Turret: how often he sets one down, how long it fires, its attack speed against his. */
export const TURRET = { every: 10, life: 6, rate: 1 };
/** A big summon (a dire wolf, a Grand Marionette, a Death Knight) hits this many times as hard. */
export const BIG_SUMMON = 1.5;
/** Lilith's Possession: how far round a ghost looks for the thickest crowd. */
export const POSSESSION_REACH = 90;

/** A Guild Hunter's own skills on their node card, from their total (`v`, the per-rank value × ranks). */
export function perkLine(stat: TreeStat, v: number): string | null {
  const pct = (x: number) => `+${pctOf(x)}`;
  switch (stat) {
    case 'extra': return `${txt('game.perkLine.moreAtOnce', { v })}`;
    case 'twin': return v >= 1 ? `${txt('game.perkLine.moreCast', { v: +v.toFixed(2), s: v === 1 ? '' : 's' })}` : `${txt('game.perkLine.chanceOfASecond', { v: pct(v) })}`;
    case 'twinPower': return `${txt('game.perkLine.strengthOfExtraCasts', { v: pct(v) })}`;
    case 'reverb': return `${txt('game.perkLine.notesAtOfThe', { v: pctOf(v * REVERB_NOTE) })}`;
    case 'songEvery': return `${txt('game.perkLine.aWaveAttackSooner', { v, s: v === 1 ? '' : 's' })}`;
    case 'inspire': return `${txt('game.perkLine.songSpeedForOthers', { v: pct(v) })}`;
    case 'lull': return `${txt('game.perkLine.sSlowFromWaves', { v: +v.toFixed(2) })}`;
    case 'potionCdr': return `${txt('game.perkLine.potionCooldowns', { v: pctOf(v) })}`;
    case 'corrode': return `${txt('game.perkLine.damageTakenInPuddles', { v: pct(v) })}`;
    case 'burst': return `${txt('game.perkLine.landingBurst', { v: pct(v) })}`;
    case 'rainMore': return `${txt('game.perkLine.rainArrows', { v: pct(v) })}`;
    case 'rainBounce': return `${txt('game.perkLine.rainRicochet', { v, s: v === 1 ? '' : 's' })}`;
    case 'pin': return `${txt('game.perkLine.sSlow', { v: +v.toFixed(2) })}`;
    case 'rainMark': return `${txt('game.perkLine.damageToRainedOn', { v: pct(v) })}`;
    case 'fangs': return `${txt('game.perkLine.bleedAtOfA', { v: pctOf(v) })}`;
    case 'feral': return `${txt('game.perkLine.attackSpeedPerWolf', { v: pct(v) })}`;
    case 'summonLife': return `${txt('game.perkLine.summonDuration', { v: pct(v) })}`;
    case 'dire': return `${txt('game.perkLine.aBigSummonEvery')}`;
    case 'scorch': return `${txt('game.perkLine.burningGroundS', { v: pctOf(v) })}`;
    case 'kindle': return `${txt('game.perkLine.damageToBurning', { v: pct(v) })}`;
    case 'combust': return `${txt('game.perkLine.deathBlasts', { v: pctOf(v) })}`;
    case 'knives': return `${txt('game.perkLine.dagger', { v, s: v === 1 ? '' : 's' })}`;
    case 'knifeBounce': return `${txt('game.perkLine.daggerBounce', { v, s: v === 1 ? '' : 's' })}`;
    case 'critMark': return `${txt('game.perkLine.damageTakenWhenMarked', { v: pct(v) })}`;
    case 'knifeDepth': return `${txt('game.perkLine.flurryDepth', { v })}`;
    case 'knifePierce': return `${txt('game.perkLine.daggerPierce', { v })}`;
    case 'spearEvery': return `${txt('game.perkLine.spearAttackSooner', { v, s: v === 1 ? '' : 's' })}`;
    case 'retribution': return `${txt('game.perkLine.blocksStrikeBack')}`;
    case 'sanctuary': return `${txt('game.perkLine.oathShieldRecharge', { v: pct(v) })}`;
    case 'judgement': return `${txt('game.perkLine.radiantBurstChance', { v: pct(v) })}`;
    case 'aegis': return `${txt('game.perkLine.oathBlocksStrikeBack')}`;
    case 'stagehand': return `${txt('game.perkLine.summonGearCooldowns', { v: pctOf(v) })}`;
    case 'finalBow': return `${txt('game.perkLine.partingBurst', { v: pctOf(v) })}`;
    case 'seams': return `${txt('game.perkLine.critsOnCrackedArmour', { v: pct(v) })}`;
    case 'aftershock': return `${txt('game.perkLine.aftershockAt', { v: pctOf(v) })}`;
    case 'sparks': return `${txt('game.perkLine.spark', { v, s: v === 1 ? '' : 's' })}`;
    case 'exposeLong': return `${txt('game.perkLine.crackedTime', { v: 1 + v })}`;
    case 'reload': return `${txt('game.perkLine.reloadTime', { v: pctOf(v) })}`;
    case 'mag': return `${txt('game.perkLine.round', { v, s: v === 1 ? '' : 's' })}`;
    case 'swapShot': return `${txt('game.perkLine.swapShot', { v, s: v === 1 ? '' : 's' })}`;
    case 'copyLife': return `${txt('game.perkLine.copyDuration', { v: pct(v) })}`;
    case 'mindLink': return `${txt('game.perkLine.attackSpeedWithA', { v: pct(v) })}`;
    case 'copyBurst': return `${txt('game.perkLine.copyExplosions', { v: 1 + v })}`;
    case 'astral': return `${txt('game.perkLine.copyDamage', { v: pct(v) })}`;
    case 'crash': return `${txt('game.perkLine.crashesAt', { v: pctOf(v) })}`;
    case 'momentum': return `${txt('game.perkLine.sPerStrike', { v: +v.toFixed(2) })}`;
    case 'palm': return `${txt('game.perkLine.sStun', { v: +v.toFixed(2) })}`;
    case 'fistCircle': return `${txt('game.perkLine.strikesAllRound')}`;
    case 'holdLong': return `${txt('game.perkLine.sHold', { v: +v.toFixed(2) })}`;
    case 'prison': return `${txt('game.perkLine.damageTakenWhileHeld', { v: pct(v) })}`;
    case 'wallLong': return `${txt('game.perkLine.sWall', { v })}`;
    case 'wallSpikes': return `${txt('game.perkLine.aSpikedWall')}`;
    case 'harvest': return `${txt('game.perkLine.spikeFromAKill', { v: pct(v) })}`;
    case 'ghostCap': return `${txt('game.perkLine.ghostAtOnce', { v, s: v === 1 ? '' : 's' })}`;
    case 'possession': return `${txt('game.perkLine.ghostsSeekCrowds')}`;
    case 'soulChain': return `${txt('game.perkLine.ghostsHauntMoreSpot', { v, s: v === 1 ? '' : 's' })}`;
    case 'siphon': return `${txt('game.perkLine.attackSpeedPerGhost', { v: pct(v) })}`;
    case 'feast': return `${txt('game.perkLine.sPerBleedingKill', { v: +v.toFixed(2) })}`;
    case 'veins': return `${txt('game.perkLine.damageToBleeding', { v: pct(v) })}`;
    case 'runePulses': return `${txt('game.perkLine.pulse', { v, s: v === 1 ? '' : 's' })}`;
    case 'runeVuln': return `${txt('game.perkLine.damageTakenInRunes', { v: pct(v) })}`;
    case 'stormGlyph': return `${txt('game.perkLine.aLightningPulse')}`;
    case 'loveBites': return `${txt('game.perkLine.charmedDamage', { v: pct(v) })}`;
    case 'heartbreak': return `${txt('game.perkLine.heartbreakBurst', { v: pctOf(v) })}`;
    case 'charmBoss': return `${txt('game.perkLine.dazesGuardiansS', { v })}`;
    case 'hotHand': return `${txt('game.perkLine.sOnDoubles', { v: +v.toFixed(2) })}`;
    case 'noDaze': return `${txt('game.perkLine.noSnakeEyesDaze')}`;
    case 'threeDice': return `${txt('game.perkLine.aThirdDie')}`;
    case 'allDoubles': return `${txt('game.perkLine.anyDoublesHitEverything')}`;
    case 'raiseDead': return `${txt('game.perkLine.chanceToRaise', { v: pct(v) })}`;
    case 'boneBurst': return `${txt('game.perkLine.crumblingBurst', { v: pctOf(v) })}`;
    case 'deathKnight': return `${txt('game.perkLine.aDeathKnight')}`;
    case 'scorchLine': return `${txt('game.perkLine.burningLineS', { v: pctOf(v) })}`;
    case 'sweep': return `${txt('game.perkLine.sweep', { v: Math.round((v * 180) / Math.PI) })}`;
    case 'beamLinger': return `${txt('game.perkLine.aLingeringBeam')}`;
    case 'overheat': return `${txt('game.perkLine.damageTakenAfterThe', { v: pct(v) })}`;
    case 'quicken': return `${txt('game.perkLine.timeSlip', { v: pct(v) })}`;
    case 'riftPull': return `${txt('game.perkLine.riftsPull')}`;
    case 'riftLife': return `${txt('game.perkLine.riftDuration', { v: pct(v) })}`;
    case 'bestseller': return `${txt('game.perkLine.favoursTheStrongest')}`;
    case 'marginNotes': return `${txt('game.perkLine.damageTakenAfterA', { v: pct(v) })}`;
    case 'greatLibrary': return `${txt('game.perkLine.recallsCarryCapstones')}`;
    case 'overtune': return `${txt('game.perkLine.cooldownsInHisArea', { v: pctOf(v) })}`;
    case 'reinforce': return `${txt('game.perkLine.shieldForTheOthers', { v })}`;
    case 'turret': return txt(v === 1 ? 'game.perkLine.turret' : 'game.perkLine.turrets', { v });
    case 'ammoFeed': return `${txt('game.perkLine.turretAttackSpeed', { v: pct(v) })}`;
  }
  return null;
}

type NodeSpec = Pick<SkillNode, 'name' | 'icon' | 'desc' | 'maxRank' | 'effect' | 'cost'>;

// ---- Guild Hunters' trees: small steady steps like your own tree, each Hunter's shaped around what they do ----

const pctOf = (v: number): string => `${+(v * 100).toFixed(1)}%`;
/** Ranks of SKILL_RECOVERY that make stuns wear off 5% faster (Guild Hunters use the same step as you). */
const REC_STEP = Math.log(0.95) / Math.log(SKILL_RECOVERY);
// Stock nodes: the per-rank numbers every tree shares, under each Hunter's own names.
const atk = (maxRank: number, name = 'Attack Power', icon = '💪', v = 0.2): NodeSpec => ({ name, icon, desc: `Increase damage by ${pctOf(v)}.`, maxRank, effect: { damage: v } });
const spd = (maxRank: number, name = 'Attack Speed', icon = '⚡', v = 0.05): NodeSpec => ({ name, icon, desc: `+${pctOf(v)} attack speed.`, maxRank, effect: { rate: v } });
const rec = (maxRank: number, name = 'Recovery Speed', icon = '🧘'): NodeSpec => ({ name, icon, desc: 'Reduce Stun duration by 5%.', maxRank, effect: { recovery: REC_STEP } });
const crt = (maxRank: number, name: string, icon: string, v = 0.025): NodeSpec => ({ name, icon, desc: `+${pctOf(v)} crit chance.`, maxRank, effect: { crit: v } });
const crd = (maxRank: number, name: string, icon: string, v = 0.1): NodeSpec => ({ name, icon, desc: `Critical hits deal +${pctOf(v)} more damage.`, maxRank, effect: { critDamage: v } });
const rng = (maxRank: number, name: string, icon: string, v = 10): NodeSpec => ({ name, icon, desc: `+${v} range.`, maxRank, effect: { range: v } });
/** "Wolves hit harder:" → "Wolves hit 10% harder."; "Explosions grow" → "Explosions grow 10% larger." */
const areaText = (what: string, v: number): string => {
  const m = /^(.*) (\w+):$/.exec(what);
  if (m) return `${m[1]} ${pctOf(v)} ${m[2]}.`;
  if (/ (grow|grows)$/.test(what)) return `${what} ${pctOf(v)} larger.`;
  if (/ (spread|reach)$/.test(what)) return `${what} ${pctOf(v)} ${what.endsWith('reach') ? 'further' : 'wider'}.`;
  return `${what} ${pctOf(v)}.`;
};
const area = (maxRank: number, name: string, icon: string, what: string, v = 0.1): NodeSpec => ({ name, icon, desc: areaText(what, v), maxRank, effect: { radius: v } });
const cdr = (maxRank: number, name: string, icon: string, what = 'Their special recharges', v = 0.05): NodeSpec => ({ name, icon, desc: `${what} ${pctOf(v)} faster.`, maxRank, effect: { cooldown: v } });
const dur = (maxRank: number, name: string, icon: string, v = 0.1): NodeSpec => ({ name, icon, desc: `Increase Status Effect duration by ${pctOf(v)}.`, maxRank, effect: { duration: v } });
const prc = (maxRank: number, name: string, icon: string, cost?: number): NodeSpec => ({ name, icon, desc: 'Shots pierce 1 more enemy.', maxRank, effect: { pierce: 1 }, cost });
const grd = (maxRank: number, name: string, icon: string, cost?: number): NodeSpec => ({ name, icon, desc: '+1 shield charge.', maxRank, effect: { guard: 1 }, cost });
/**
 * A Guild Hunter's bane passive starts at +50% damage to their archetype (BANE_BASE); each tree's bane node adds up
 * to BANE_PER_TREE more in total (+100% after the first tree, +150% after the Ascended one), however many ranks it has.
 */
export const BANE_BASE = 1.5;
export const BANE_PER_TREE = 0.5;
/** Monsters a sound wave (Ba'al's) catches in a crowd, for the background model (more as it widens). */
export const SONG_WAVE_CROWD = 2.5;
/** Monsters Lance's holy spear pierces in a crowd, for the background model (bursts and all). */
export const HOLY_SPEAR_CROWD = 3;
const banePct = (v: number): string => `${Math.round(v * 10000) / 100}%`;
const ban = (maxRank: number, name: string, icon: string, foes: string): NodeSpec => ({ name, icon, desc: `Deal +${banePct(BANE_PER_TREE / maxRank)} bonus damage to ${foes}.`, maxRank, effect: { bane: BANE_PER_TREE / maxRank } });
const gld = (maxRank: number, name: string, icon: string, v = 0.1): NodeSpec => ({ name, icon, desc: `+${pctOf(v)} gold from their kills.`, maxRank, effect: { gold: v } });
/** Lilith: a kill's chance to release a ghost. */
const gho = (maxRank: number, name: string, icon: string, v = 0.02): NodeSpec => ({ name, icon, desc: `+${pctOf(v)} chance that a kill releases a ghost.`, maxRank, effect: { ghosts: v } });
const drp = (maxRank: number, name: string, icon: string, v = 0.05): NodeSpec => ({ name, icon, desc: `+${pctOf(v)} material drops from their kills.`, maxRank, effect: { drops: v } });
const multi = (name: string, icon: string, cost: number): NodeSpec => ({ name, icon, desc: 'Ranged and Magic attacks fire an extra projectile, and melee attacks follow up with another strike.', maxRank: 1, effect: { multishot: 1 }, cost });

type GridNode = NodeSpec & { id: string };
/**
 * Lays a tree out row by row, centred on column 2 of five (the same grid as your tree): a row of n nodes sits
 * at columns 2 - (n-1)/2, +1, ... Each node needs any node touching it in the row above (a column or less away).
 */
function gridTree(rows: GridNode[][]): SkillNode[] {
  const out: SkillNode[] = [];
  rows.forEach((row, r) => {
    const above = out.filter((n) => n.row === r - 1);
    row.forEach((spec, i) => {
      const col = 2 - (row.length - 1) / 2 + i;
      out.push({...spec, requires: above.filter((p) => Math.abs(p.col - col) <= 1).map((p) => p.id), col, row: r });
    });
  });
  return out;
}
const at = (id: string, spec: NodeSpec): GridNode => ({ id,...spec });

// ---- Your Hunter: tap abilities, unlocked in the skill tree and swapped under Tap Abilities on the Overview ----

export type TapAbilityId = 'flame' | 'thunder' | 'frost' | 'miasma' | 'earth' | 'venom' | 'sun' | 'wither' | 'echo' | 'collapse';

/** Lookup tables for the *Def(id) helpers (built on first use: called every frame, a list search added up). */
const ID_MAPS = new WeakMap<readonly { id: string }[], Map<string, unknown>>();
function byId<T extends { id: string }>(list: readonly T[], id: string): T {
  let m = ID_MAPS.get(list) as Map<string, T> | undefined;
  if (!m || m.size !== list.length) {
    m = new Map(list.map((x) => [x.id, x]));
    ID_MAPS.set(list, m);
  }
  return m.get(id)!;
}

/**
 * Elemental tap abilities: with one equipped, a tap blast deals its element's damage (instead of your weapon's)
 * and always sets off its effect on everything it hits.
 */
export interface TapAbilityDef {
  id: TapAbilityId;
  name: string;
  icon: string;
  damageType: DamageType;
  /** Tap blast damage multiplier. */
  damage: number;
  desc: string;
  /** Seconds between its effect going off (the newer abilities; Flame Burst, Frost Nova and Melting Miasma keep their own). */
  cooldown?: number;
}
export const TAP_ABILITIES: TapAbilityDef[] = [
  { id: 'flame', name: 'Flame Burst', icon: '🔥', damageType: 'fire', damage: 1, desc: 'Your taps deal Fire damage, and every 3 seconds a tap erupts, setting everything it hits ablaze.' },
  { id: 'thunder', name: 'Thunderclap', icon: '⚡', damageType: 'lightning', damage: 1, cooldown: 3, desc: 'Your taps deal Lightning damage, and every 3 seconds a tap calls down a thunderclap: every monster it hits arcs a bolt to another monster within twice the tap\'s reach.' },
  { id: 'frost', name: 'Frost Nova', icon: '❄️', damageType: 'frost', damage: 1, desc: 'Your taps deal Frost damage, and every 3 seconds a tap freezes everything it hits solid for 1.5 seconds, then chills it (half speed) for 3 seconds.' },
  { id: 'miasma', name: 'Melting Miasma', icon: '🧪', damageType: 'acid', damage: 1, desc: 'Your taps splash acid on everything they hit, and every 4 seconds a tap leaves an acid puddle that eats away at monsters walking through it.' },
  { id: 'earth', name: 'Earthshatter', icon: '🪨', damageType: 'physical', damage: 1, cooldown: 3, desc: 'Your taps deal Physical damage, and every 3 seconds a tap breaks the ground: boulders roll out from it in every direction, crushing the monsters in their path and knocking them aside.' },
  { id: 'venom', name: 'Venom Cloud', icon: '☠️', damageType: 'poison', damage: 1, cooldown: 4, desc: 'Your taps poison everything they hit, and every 4 seconds a tap leaves a cloud of venom that poisons monsters walking through it.' },
  { id: 'sun', name: 'Sunburst', icon: '☀️', damageType: 'radiant', damage: 1, cooldown: 4, desc: 'Your taps deal Radiant damage, and every 4 seconds a tap calls a sunbeam down on the toughest monster near it, striking three times.' },
  { id: 'wither', name: 'Withering Touch', icon: '🥀', damageType: 'decay', damage: 1, cooldown: 4, desc: 'Your taps deal Decay damage, and every 4 seconds a tap curses everything it hits: cursed monsters wither, and one that dies passes the curse on to the monsters nearest it.' },
  { id: 'echo', name: 'Arcane Echo', icon: '🔮', damageType: 'arcane', damage: 1, cooldown: 3, desc: 'Your taps strip resistances from everything they hit, and every 3 seconds a tap echoes: half a second later it goes off again in the same spot.' },
  { id: 'collapse', name: 'Collapse', icon: '🕳️', damageType: 'void', damage: 1, cooldown: 5, desc: 'Your taps deal Void damage, and every 5 seconds a tap opens a gravity well that drags monsters in toward it, then collapses on everything it gathered.' },
];
export const tapAbilityDef = (id: TapAbilityId): TapAbilityDef => byId(TAP_ABILITIES, id);
/** How long Frost Nova chills. */
export const FROST_TAP_CHILL = 3;
/**
 * Frost Nova freezes what a tap hits at most once per `cooldown` seconds (shortened by Quick Casting), holding it in
 * place for `freeze` seconds (Guardians a quarter as long) before the chill sets in.
 */
export const FROST_NOVA = { cooldown: 3, freeze: 1.5 };
/**
 * Melting Miasma's puddle: at most one per `cooldown` seconds (shortened by Quick Casting), as wide as the tap
 * blast, lasting `ticks` puddle ticks, each hurting everything in it for `share` of the tap's damage.
 */
/** Flame Burst sets monsters ablaze at most once per this many seconds (shortened by Quick Casting). */
export const FLAME_BURST_COOLDOWN = 3;
export const MIASMA_PUDDLE = { cooldown: 4, ticks: 6, share: 0.15 };
/**
 * The newer tap abilities' effects, each hitting for `k` × your tap damage (Guardians shrug off as much of it as of a
 * tap). Earthshatter: `count` boulders roll out from the tap. Venom Cloud: a cloud `r` × the tap blast wide for `life`
 * seconds. Sunburst: `hits` beams on the toughest monster within `reach` × the blast, `r` × the blast wide. Withering
 * Touch: cursed for `life` seconds; a cursed monster's death curses up to `spread` monsters within `reach`. Arcane
 * Echo: goes off again `delay` seconds later. Collapse: a well `r` × the blast wide for `life` seconds, hurting
 * what's in it for `tick` × your tap damage each half second, then collapsing for `k` ×.
 */
export const TAP_EFFECTS = {
  earth: { count: 4, k: 0.8, r: 18 },
  venom: { r: 1.3, life: 4, k: 0.12 },
  sun: { hits: 3, k: 1, reach: 2.5, r: 0.5 },
  wither: { life: 5, k: 1.5, spread: 2, reach: 90 },
  echo: { delay: 0.5, k: 1 },
  collapse: { r: 1.6, life: 1.5, k: 2, tick: 0.1 },
} as const;

/**
 * Your Hunter's first tree, as laid out in the Skill Trees editor: two diamonds. The root opens three branches
 * (power, speed, recovery); their wings lead to Flame Burst and Frost Nova and meet again at Apex Hunter. Below
 * it, four more branches lead out to Thunderclap and Melting Miasma on the wings and come back together at
 * Legend, then Ascend. Each node needs one of the nodes touching it in the row above; row gates pace the rest.
 */
const TAP_HINT = 'Equip it under Tap Abilities on your Overview.';
/** Ranks of SKILL_RECOVERY that make stuns wear off 5% faster. */
const RECOVERY_5 = Math.log(0.95) / Math.log(SKILL_RECOVERY);
const MAIN_FIRST_TREE: SkillNode[] = [
  { id: 'root', name: "Hunter's Instinct", icon: '👁️', desc: '+5% crit chance.', maxRank: 1, effect: { crit: 0.05 }, requires: [], col: 2, row: 0 },
  // First diamond
  { id: 'power', name: 'Attack Power', icon: '💪', desc: 'Increase damage by 20%.', maxRank: 5, effect: { damage: 0.2 }, requires: ['root'], col: 1, row: 1 },
  { id: 'speed', name: 'Attack Speed', icon: '⚡', desc: '+5% attack speed.', maxRank: 5, effect: { rate: 0.05 }, requires: ['root'], col: 2, row: 1 },
  { id: 'recovery', name: 'Recovery Speed', icon: '🧘', desc: 'Reduce Stun duration by 5%.', maxRank: 3, effect: { recovery: RECOVERY_5 }, requires: ['root'], col: 3, row: 1 },
  { id: 'power2', name: 'Tap Power', icon: '👆', desc: '+25% tap blast damage.', maxRank: 5, effect: { tapPower: 0.25 }, requires: ['power'], col: 0.5, row: 2 },
  { id: 'eagleEye', name: 'Eagle Eye', icon: '🎯', desc: '+2.5% crit chance.', maxRank: 2, effect: { crit: 0.025 }, requires: ['speed'], col: 2, row: 2 },
  { id: 'recovery2', name: 'Tap Size', icon: '💥', desc: '+20% tap blast area.', maxRank: 4, effect: { tapSize: 0.2 }, requires: ['recovery'], col: 3.5, row: 2 },
  { id: 'flameTap', name: 'Flame Burst', icon: '🔥', desc: `Unlocks the Flame Burst tap ability: taps deal Fire damage, and every ${FLAME_BURST_COOLDOWN} seconds a tap sets everything it hits ablaze. ${TAP_HINT}`, maxRank: 1, effect: {}, ability: 'flame', requires: ['power2'], col: 0.5, row: 3 },
  { id: 'speed2', name: 'Piercing Shot', icon: '🔱', desc: 'Shots pierce 1 more enemy.', maxRank: 1, effect: { pierce: 1 }, requires: ['eagleEye'], col: 2, row: 3 },
  { id: 'frostTap', name: 'Frost Nova', icon: '❄️', desc: `Unlocks the Frost Nova tap ability: taps deal Frost damage, and every ${FROST_NOVA.cooldown} seconds a tap freezes everything it hits, then chills it. ${TAP_HINT}`, maxRank: 1, effect: {}, ability: 'frost', requires: ['recovery2'], col: 3.5, row: 3 },
  { id: 'earthTap', name: 'Earthshatter', icon: '🪨', desc: `Unlocks the Earthshatter tap ability: taps deal Physical damage, and every ${TAP_ABILITIES.find((t) => t.id === 'earth')!.cooldown} seconds a tap sends boulders rolling out from it. ${TAP_HINT}`, maxRank: 1, effect: {}, ability: 'earth', requires: ['flameTap'], col: 0, row: 4 },
  { id: 'wideTaps', name: 'Wide Taps', icon: '🌀', desc: '+20% tap blast area.', maxRank: 2, effect: { tapSize: 0.2 }, requires: ['flameTap'], col: 1, row: 4 },
  { id: 'prosperity', name: 'Prosperity', icon: '🪙', desc: '+15% gold from your kills.', maxRank: 3, effect: { gold: 0.15 }, requires: ['speed2'], col: 2, row: 4 },
  { id: 'bulwark', name: 'Bulwark', icon: '🛡️', desc: '+1 shield charge.', maxRank: 2, effect: { guard: 1 }, requires: ['frostTap'], col: 3, row: 4 },
  { id: 'venomTap', name: 'Venom Cloud', icon: '☠️', desc: `Unlocks the Venom Cloud tap ability: taps poison monsters, and every ${TAP_ABILITIES.find((t) => t.id === 'venom')!.cooldown} seconds a tap leaves a cloud of venom behind. ${TAP_HINT}`, maxRank: 1, effect: {}, ability: 'venom', requires: ['frostTap'], col: 4, row: 4 },
  {
    id: 'capstone',
    name: 'Apex Hunter',
    icon: '👑',
    desc: 'Ranged and Magic attacks fire an extra projectile, melee attacks follow up with another strike, and Dagger bursts throw one more dagger.',
    maxRank: 1,
    effect: { multishot: 1 },
    requires: ['wideTaps', 'prosperity', 'bulwark'],
    col: 2,
    row: 5,
  },
  // Second diamond
  { id: 'reach', name: 'Reach', icon: '📏', desc: '+15 range.', maxRank: 3, effect: { range: 15 }, requires: ['capstone'], col: 1, row: 6 },
  { id: 'will', name: 'Quick Casting', icon: '⏱️', desc: "Your gear's abilities and your tap ability recharge 10% faster.", maxRank: 3, effect: { cooldown: 0.1 }, requires: ['capstone'], col: 2, row: 6 },
  { id: 'longShot', name: 'Long Shot', icon: '🔭', desc: '+10 range.', maxRank: 3, effect: { range: 10 }, requires: ['capstone'], col: 3, row: 6 },
  { id: 'deadlyTaps', name: 'Deadly Taps', icon: '👊', desc: '+30% tap blast damage.', maxRank: 4, effect: { tapPower: 0.3 }, requires: ['reach'], col: 0.5, row: 7 },
  { id: 'fortune', name: 'Fortune', icon: '🍀', desc: '+10% gold from your kills.', maxRank: 3, effect: { gold: 0.1 }, requires: ['reach', 'will'], col: 1.5, row: 7 },
  { id: 'treasure', name: 'Treasure Sense', icon: '💎', desc: '+5% materials from your kills.', maxRank: 3, effect: { drops: 0.05 }, requires: ['will', 'longShot'], col: 2.5, row: 7 },
  { id: 'extendedEffects', name: 'Extended Effects', icon: '⏳', desc: 'Increase Status Effect duration by 10%.', maxRank: 3, effect: { duration: 0.1 }, requires: ['longShot'], col: 3.5, row: 7 },
  { id: 'thunderTap', name: 'Thunderclap', icon: '⚡', desc: `Unlocks the Thunderclap tap ability: taps deal Lightning damage, and every 3 seconds one arcs to monsters nearby. ${TAP_HINT}`, maxRank: 1, effect: {}, ability: 'thunder', requires: ['deadlyTaps'], col: 0.5, row: 8 },
  { id: 'haste', name: "Hunter's Haste", icon: '💨', desc: '+5.5% attack speed.', maxRank: 5, effect: { rate: 0.055 }, requires: ['fortune'], col: 1.5, row: 8 },
  { id: 'brutalCriticals', name: 'Brutal Criticals', icon: '💢', desc: 'Your critical hits deal +50% more damage.', maxRank: 1, effect: { critDamage: 0.5 }, requires: ['treasure'], col: 2.5, row: 8 },
  { id: 'meltingMiasma', name: 'Melting Miasma', icon: '🧪', desc: `Unlocks the Melting Miasma tap ability: taps splash acid on monsters, and every 4 seconds a tap leaves an acid puddle that eats away at monsters walking through it. ${TAP_HINT}`, maxRank: 1, effect: {}, ability: 'miasma', requires: ['extendedEffects'], col: 3.5, row: 8 },
  { id: 'goldTouch', name: 'Golden Touch', icon: '✨', desc: '+20% gold from your kills.', maxRank: 2, effect: { gold: 0.2 }, requires: ['thunderTap', 'haste'], col: 1, row: 9 },
  { id: 'shieldWall', name: 'Shield Wall', icon: '🛡️', desc: '+1 shield charge.', maxRank: 1, effect: { guard: 1 }, requires: ['haste', 'brutalCriticals'], col: 2, row: 9 },
  { id: 'bounty', name: 'Bounty', icon: '💰', desc: '+15% materials from your kills.', maxRank: 3, effect: { drops: 0.15 }, requires: ['brutalCriticals', 'meltingMiasma'], col: 3, row: 9 },
  { id: 'keenEye', name: 'Keen Eye', icon: '🦅', desc: '+5% crit chance.', maxRank: 3, effect: { crit: 0.05 }, requires: ['goldTouch', 'shieldWall'], col: 1.5, row: 10 },
  { id: 'might', name: "Hunter's Might", icon: '🗡️', desc: 'Increase damage by 10%.', maxRank: 5, effect: { damage: 0.1 }, requires: ['shieldWall', 'bounty'], col: 2.5, row: 10 },
  // 7 points (not the editor's 10) so the whole tree, then Ascend, fits in the 99 points earned by Lv 100.
  { id: 'legend', name: 'Legend', icon: '🏆', desc: '+50% damage and +20% attack speed.', maxRank: 1, cost: 7, effect: { damage: 0.5, rate: 0.2 }, requires: ['keenEye', 'might'], col: 2, row: 11 },
];

/**
 * Row gates: points a Hunter must have spent in a tree before a row of it opens (rows count from 0, the root's, so
 * `{ 2: 5 }` keeps the third row shut until 5 points are in). Keyed like NODE_SPRITES: "main", a Hunter's id, or
 * either with "+" for their Ascended tree; trees without their own entry use the defaults below. Rows not listed
 * are open. The Skill Trees editor sets these per tree.
 */
export type RowGates = Partial<Record<number, number>>;
export const DEFAULT_ROW_GATES: { main: RowGates; mainAscended: RowGates; hunter: RowGates; hunterAscended: RowGates } = {
  main: { 2: 5, 3: 10, 4: 15, 5: 20, 6: 35, 9: 55 },
  mainAscended: { 2: 15, 3: 25, 4: 40 },
  hunter: { 2: 5, 3: 15, 4: 30 },
  hunterAscended: { 2: 10, 3: 25, 4: 40 },
};
export const ROW_GATES: Record<string, RowGates> = {};
export function rowGates(tree: string): RowGates {
  return ROW_GATES[tree] ?? (tree === 'main' ? DEFAULT_ROW_GATES.main : tree === 'main+' ? DEFAULT_ROW_GATES.mainAscended : tree.endsWith('+') ? DEFAULT_ROW_GATES.hunterAscended : DEFAULT_ROW_GATES.hunter);
}

/** Your Hunter's gold Ascend node, below Legend: 10 points, so Lv 100. */
export const MAIN_ASCEND_NODE: SkillNode = {
  id: 'ascend',
  name: 'Ascend',
  icon: '🌟',
  desc: 'Become the Slayer, with a new Skill Tree and training up to Lv 200. Keeps Lv 100 and its training: from here each level takes one session more than the last, from 30 up to 50 a level at Lv 120.',
  maxRank: 1,
  cost: 10,
  effect: {},
  requires: ['legend'],
  col: 2,
  row: 12,
};

/** Your Hunter's level cap before ascending, and after (as the Slayer). */
export const MAIN_ASCEND_LEVEL = 100;
export const MAIN_MAX_LEVEL = 200;

/**
 * Past Lv 30 each of your Hunter's sessions costs this much more than the last: a little faster than the
 * damage a session adds (×2 every 25), so gold stays what paces the climb and the richer areas keep mattering,
 * while the price stays within range all the way to Lv 200.
 */
export const MAIN_TAPER_GROWTH = 1.03;

/**
 * Past Lv 100 (ascending to the Slayer), each session costs only this much more than the last: at 50 sessions a level
 * (from Lv 120), ×3% a session would make each level 4.4× the last, outrunning even the Unbound areas' gold; ×2% keeps
 * it to 2.7×, so each Unbound area brings a few more levels.
 */
export const MAIN_LATE_GROWTH = 1.02;
export const MAIN_LATE_LEVEL = MAIN_ASCEND_LEVEL;
/** Your Hunter's sessions from Lv 1 to MAIN_LATE_LEVEL. */
export const MAIN_LATE_SESSIONS = Array.from({ length: MAIN_LATE_LEVEL - 1 }, (_, i) => trainsForLevel(i + 1, MAIN_ASCEND_LEVEL)).reduce((a, b) => a + b, 0);

/** Cost of `count` of your Hunter's sessions after `done`: ×MAIN_TRAIN_GROWTH to Lv 30, ×MAIN_TAPER_GROWTH to Lv 100, then ×MAIN_LATE_GROWTH. */
export function mainBulkCost(done: number, count: number): number {
  if (count <= 0) return 0;
  const L = MAIN_LATE_SESSIONS;
  const early = Math.max(0, Math.min(count, L - done));
  const before = early > 0 ? taperedBulkCost(MAIN_TRAIN_COST, MAIN_TRAIN_GROWTH, MAIN_TAPER_GROWTH, done, early) : 0;
  const late = count - early;
  if (late <= 0) return before;
  const atL = taperedBulkCost(MAIN_TRAIN_COST, MAIN_TRAIN_GROWTH, MAIN_TAPER_GROWTH, L, 1);
  return before + bulkCost(atL, MAIN_LATE_GROWTH, Math.max(done, L) - L, late);
}

/** Sessions of a two-speed cost curve: `growth` per session until Lv 30 (HELPER_TAPER_SESSIONS), then `taper`. */
export function taperedBulkCost(base: number, growth: number, taper: number, done: number, count: number): number {
  if (count <= 0) return 0;
  const k = HELPER_TAPER_SESSIONS;
  const steep = Math.max(0, Math.min(count, k - done));
  const before = bulkCost(base, growth, done, steep);
  const flat = count - steep;
  if (flat <= 0) return before;
  return before + bulkCost(base * growth ** k, taper, Math.max(done, k) - k, flat);
}

/** How many sessions `gold` buys on a cost curve `cost(count)` (at most `limit`). */
export function affordableCount(cost: (count: number) => number, gold: number, limit: number): number {
  let lo = 0;
  let hi = Math.max(0, limit);
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    if (cost(mid) <= gold) lo = mid;
    else hi = mid - 1;
  }
  return lo;
}

/** The Slayer's tree (100 points: Lv 101–200), five wide like your first tree; its capstone the last 21 points. */
export const SLAYER_TREE: SkillNode[] = [
  { id: 'root', name: "Slayer's Oath", icon: '⚔️', desc: '+30% damage and +10% attack speed.', maxRank: 1, cost: 4, effect: { damage: 0.3, rate: 0.1 }, requires: [], col: 2, row: 0 },
  { id: 'power', name: 'Carnage', icon: '🩸', desc: 'Increase damage by 7%.', maxRank: 15, effect: { damage: 0.07 }, requires: ['root'], col: 0, row: 1 },
  { id: 'speed', name: 'Frenzy', icon: '⚡', desc: '+7% attack speed.', maxRank: 15, effect: { rate: 0.07 }, requires: ['root'], col: 1, row: 1 },
  { id: 'recovery', name: 'Unbreakable', icon: '🗿', desc: 'Reduce Stun duration by 8%.', maxRank: 5, effect: { recovery: 1 }, requires: ['root'], col: 2, row: 1 },
  { id: 'farSight', name: 'Far Sight', icon: '🔭', desc: '+10 range.', maxRank: 5, effect: { range: 10 }, requires: ['root'], col: 3, row: 1 },
  { id: 'plunder', name: 'Plunder', icon: '🪙', desc: '+10% gold and materials from your kills.', maxRank: 5, effect: { gold: 0.1, drops: 0.1 }, requires: ['root'], col: 4, row: 1 },
  { id: 'power2', name: 'Precision', icon: '🎯', desc: '+2.5% crit chance.', maxRank: 4, effect: { crit: 0.025 }, requires: ['power'], col: 0, row: 2 },
  { id: 'speed2', name: 'Tap Fury', icon: '💥', desc: '+40% tap blast damage.', maxRank: 8, effect: { tapPower: 0.4 }, requires: ['speed'], col: 1, row: 2 },
  { id: 'recovery2', name: 'Tap Reach', icon: '🌊', desc: '+9% tap blast area.', maxRank: 9, effect: { tapSize: 0.09 }, requires: ['recovery'], col: 2, row: 2 },
  { id: 'ironSkin', name: 'Iron Skin', icon: '🛡️', desc: '+1 shield charge.', maxRank: 2, effect: { guard: 1 }, requires: ['farSight'], col: 3, row: 2 },
  { id: 'spoils', name: 'Spoils', icon: '💰', desc: '+15% materials from your kills.', maxRank: 3, effect: { drops: 0.15 }, requires: ['plunder'], col: 4, row: 2 },
  // The stronger tap abilities: one row, each reached from the two nodes above it.
  { id: 'sunTap', name: 'Sunburst', icon: '☀️', desc: `Unlocks the Sunburst tap ability: taps deal Radiant damage, and every ${TAP_ABILITIES.find((t) => t.id === 'sun')!.cooldown} seconds a tap calls a sunbeam down on the toughest monster near it. ${TAP_HINT}`, maxRank: 1, effect: {}, ability: 'sun', requires: ['power2', 'speed2'], col: 0.5, row: 3 },
  { id: 'witherTap', name: 'Withering Touch', icon: '🥀', desc: `Unlocks the Withering Touch tap ability: taps deal Decay damage, and every ${TAP_ABILITIES.find((t) => t.id === 'wither')!.cooldown} seconds a tap curses what it hits, the curse spreading as they die. ${TAP_HINT}`, maxRank: 1, effect: {}, ability: 'wither', requires: ['speed2', 'recovery2'], col: 1.5, row: 3 },
  { id: 'echoTap', name: 'Arcane Echo', icon: '🔮', desc: `Unlocks the Arcane Echo tap ability: taps strip resistances, and every ${TAP_ABILITIES.find((t) => t.id === 'echo')!.cooldown} seconds a tap goes off again half a second later. ${TAP_HINT}`, maxRank: 1, effect: {}, ability: 'echo', requires: ['recovery2', 'ironSkin'], col: 2.5, row: 3 },
  { id: 'collapseTap', name: 'Collapse', icon: '🕳️', desc: `Unlocks the Collapse tap ability: taps deal Void damage, and every ${TAP_ABILITIES.find((t) => t.id === 'collapse')!.cooldown} seconds a tap opens a gravity well that collapses on what it gathers. ${TAP_HINT}`, maxRank: 1, effect: {}, ability: 'collapse', requires: ['ironSkin', 'spoils'], col: 3.5, row: 3 },
  { id: 'capstone', name: 'Godslayer', icon: '👑', desc: '+100% damage, +25% attack speed and +5% crit chance.', maxRank: 1, cost: 21, effect: { damage: 1, rate: 0.25, crit: 0.05 }, requires: ['sunTap', 'witherTap', 'echoTap', 'collapseTap'], col: 2, row: 4 },
];

// ---- Ascension (Guild Hunters) ----
// A Guild Hunter's first tree costs 39 points: it's complete at Lv 40. Then a gold Ascend node appears
// (10 points, so Lv 50). Training stops at Lv 50 until they ascend. Ascending keeps Lv 50, starts the level
// curve over (1 session to Lv 51, 2 to Lv 52, ...) without making training cheaper, opens a second tree
// worth 50 points and raises the cap to Lv 100, where its capstone becomes affordable.

/** Level cap before ascending, and after. */
export const ASCEND_LEVEL = 50;
export const MAX_LEVEL = 100;

/** The gold node below a completed first tree. Learning it ascends the Hunter. */
export const ASCEND_NODE: SkillNode = {
  id: 'ascend',
  name: 'Ascend',
  icon: '🌟',
  desc: 'Ascend in power, gaining a new title and a new Skill Tree.',
  maxRank: 1,
  cost: 10,
  effect: {},
  requires: ['capstone'],
  // Straight below the capstone.
  col: 2,
  row: 5,
};

/** Sessions from Lv 1 to `level` (`ramp`: where the curve climbs; see trainsForLevel). */
export const sessionsToLevel = (level: number, ramp = HELPER_RAMP): number => Array.from({ length: level - 1 }, (_, i) => trainsForLevel(i + 1, ramp)).reduce((a, b) => a + b, 0);

/** A Guild Hunter's sessions from Lv 1 to the pre-ascension cap, and from there on to the final cap. */
export const SESSIONS_TO_ASCEND = sessionsToLevel(ASCEND_LEVEL);
export const SESSIONS_AFTER_ASCEND = sessionsToLevel(MAX_LEVEL) - SESSIONS_TO_ASCEND;

/**
 * The tree a Hunter grows after ascending (50 points: Lv 51–100). Mastery, Fervor and Resolve for everyone; then
 * three deep nodes in what that Hunter does best (20 points between them), Precision and Fortune, and their own
 * capstone: the last 8 points, so it opens at Lv 100.
 */
function ascendedTree(focus: [NodeSpec, NodeSpec, NodeSpec], capstone: NodeSpec, precision: NodeSpec = crt(4, 'Precision', '🎯')): SkillNode[] {
  return gridTree([
    [at('root', { name: 'Awakening', icon: '🌅', desc: '+20% damage and +5% attack speed.', maxRank: 1, cost: 2, effect: { damage: 0.2, rate: 0.05 } })],
    [at('power', atk(5, 'Mastery', '⚔️', 0.1)), at('speed', spd(5, 'Fervor', '🔥')), at('recovery', rec(3, 'Resolve', '🗿'))],
    [at('power2', focus[0]), at('speed2', focus[1]), at('recovery2', focus[2])],
    [at('precision', precision), at('fortune', { name: 'Fortune', icon: '🍀', desc: '+10% gold and +5% materials from their kills.', maxRank: 3, effect: { gold: 0.1, drops: 0.05 } })],
    [at('capstone', { cost: 8,...capstone })],
  ]);
}

/** Each Guild Hunter's ascended tree. */
export const ASCENDED_TREES: Record<HunterId, SkillNode[]> = {
  alchemist: ascendedTree([area(8, 'Vast Splash', '💦', 'Puddles spread', 0.05), { name: 'Volatile Brew', icon: '💥', desc: "His potions burst as they land, hitting the monsters around for 10% of a potion's hit.", maxRank: 6, effect: { burst: 0.1 } }, ban(6, 'Slime Scourge', '🟢', 'Slimes')], { name: "Philosopher's Stone", icon: '💠', desc: '+50% damage, and his second potion hits at 70% strength.', maxRank: 1, effect: { damage: 0.5, twinPower: 0.05 } }),
  bard: ascendedTree([{ name: 'Resonance', icon: '🎻', desc: 'A sound wave rings out one attack sooner.', maxRank: 2, cost: 4, effect: { songEvery: 1 } }, area(6, 'Amplify', '🔊', 'Sound waves reach'), ban(6, 'Showstopper', '👤', 'Humanoids')], { name: 'Symphony', icon: '🎼', desc: "+50% damage, and Reverberate's notes hit twice as hard.", maxRank: 1, effect: { damage: 0.5, reverb: 1 } }),
  druid: ascendedTree([area(8, 'Alpha Pack', '🐺', 'Wolves hit harder:'), cdr(6, 'Howl', '🌕', 'Wolves come'), ban(6, 'Overgrowth Bane', '🌱', 'Plants')], { name: 'Wild Hunt', icon: '🐺', desc: '+50% damage, and every third call brings a dire wolf twice the size.', maxRank: 1, effect: { damage: 0.5, dire: 1 } }, { name: 'Moonlit Pack', icon: '🌙', desc: 'His wolves stay 4% longer.', maxRank: 4, effect: { summonLife: 0.04 } }),
  ranger: ascendedTree([rng(8, 'Hawk Eye', '🦅'), crd(6, 'Barbed Arrows', '🏹'), ban(6, 'Beast Slayer', '🐾', 'Beasts')], { name: 'Hundred Arrows', icon: '🏹', desc: "+125% damage, one more arrow per shot, arrows pierce 2 more enemies, and Arrow Rain's arrows ricochet twice.", maxRank: 1, effect: { damage: 1.25, multishot: 1, pierce: 2, rainBounce: 1 } }, { name: 'Marked Prey', icon: '🎯', desc: 'Monsters her Arrow Rain hits take 20% more damage from every Hunter for 3 seconds.', maxRank: 4, effect: { rainMark: 0.2 } }),
  glimmer: ascendedTree([area(8, 'Cataclysm', '💥', 'Explosions grow'), cdr(6, 'Arcane Haste', '⏱️', 'Fireballs come'), { name: 'Combustion', icon: '🔥', desc: 'A burning monster he kills explodes, hurting the monsters around it for 3% of his hit.', maxRank: 6, effect: { combust: 0.03 } }], { name: 'Starfire', icon: '☄️', desc: '+50% damage, and his explosions (both fireballs) grow 15% wider.', maxRank: 1, effect: { damage: 0.5, radius: 0.15 } }),
  thief: ascendedTree([gld(8, 'Golden Hands', '👛'), drp(6, 'Fine Loot', '🗝️'), crd(6, 'Assassinate', '🔪')], { name: 'Grand Heist', icon: '💎', desc: '+50% damage, +50% gold from his kills, and his Flurry of Knives throws one more dagger.', maxRank: 1, effect: { damage: 0.5, gold: 0.5, knives: 1 } }),
  lance: ascendedTree([atk(8, 'Righteous Fury', '☀️', 0.05), grd(3, 'Bastion', '🧱', 2), area(6, 'Consecration', '✨', 'Their strikes reach wider:')], { name: 'Aegis', icon: '🛡️', desc: "+95% damage, 1 more shield charge, and a hit any Hunter's Zone of Protection shield blocks thrusts his holy spear at the attacker.", maxRank: 1, effect: { damage: 0.95, guard: 1, aegis: 1 } }, { name: 'Judgement', icon: '⚖️', desc: "His holy spear is 10% more likely to set off Radiant's burst.", maxRank: 4, effect: { judgement: 0.1 } }),
  puppeteer: ascendedTree([area(8, 'Puppet Army', '🪆', 'Puppets hit harder:'), cdr(6, 'Curtain Call', '🎪', 'Puppets come'), { name: 'Strings of Fate', icon: '🧵', desc: 'Her puppets stay 4% longer.', maxRank: 6, effect: { summonLife: 0.04 } }], { name: 'Theater of Puppets', icon: '🎭', desc: '+75% damage, and every third call brings a Grand Marionette twice the size.', maxRank: 1, effect: { damage: 0.75, dire: 1 } }),
  blacksmith: ascendedTree([atk(8, 'Hammer and Tongs', '🔨', 0.05), crd(6, 'Crushing Blows', '💢'), { name: 'Spark Shower', icon: '✨', desc: 'The Forge Hammer throws two more sparks.', maxRank: 6, effect: { sparks: 2 } }], { name: 'Masterwork', icon: '⚒️', desc: '+95% damage, +20% attack speed, and armour he cracks stays cracked twice as long.', maxRank: 1, effect: { damage: 0.95, rate: 0.2, exposeLong: 1 } }),
  wilhelm: ascendedTree([crd(8, 'Executioner', '💀'), { name: 'Quick Swap', icon: '🔁', desc: 'His guns reload 5% faster.', maxRank: 6, effect: { reload: 0.05 } }, prc(3, 'Armor Piercing', '🔩', 2)], { name: 'One Shot', icon: '🎯', desc: '+65% damage, and the first three shots after he switches guns are Swap Shots.', maxRank: 1, effect: { damage: 0.65, swapShot: 2 } }),
  celeste: ascendedTree([ban(8, 'Wyrmbane', '🐉', 'Dragons'), rng(6, 'Astral Reach', '🧠'), { name: 'Astral Bond', icon: '✨', desc: 'Her copies deal 8% more damage.', maxRank: 6, effect: { astral: 0.08 } }], { name: 'Omniscience', icon: '🧠', desc: "+90% damage, and her copies' explosions hit twice as hard.", maxRank: 1, effect: { damage: 0.9, copyBurst: 1 } }),
  enchantress: ascendedTree([dur(8, 'Everlasting Hex', '⏳'), cdr(6, 'Swift Glyphs', '🪄', "Their gear's abilities recharge"), area(6, 'Ley Lines', '🌐', 'Their spells grow', 0.08)], { name: 'Grand Enchantment', icon: '✨', desc: '+50% damage, and she inscribes a second Rune Circle at another monster, at 75% strength.', maxRank: 1, effect: { damage: 0.5, twin: 1, twinPower: 0.25 } }),
  scavenger: ascendedTree([area(8, 'Mountain Stance', '🏔️', 'Punches reach further:'), cdr(6, 'Still Mind', '🧘', 'Mountain Fist comes'), atk(6, 'Stone Fists', '👊', 0.05)], { name: 'Mountain Breaker', icon: '🏔️', desc: '+50% damage, and Mountain Fist strikes all around him.', maxRank: 1, effect: { damage: 0.5, fistCircle: 1 } }),
  osteomancer: ascendedTree([area(8, 'Bone Forest', '🦴', 'Bone spikes reach wider:'), cdr(6, 'Grave Haste', '⏱️', 'Bone spikes come'), { name: 'Bone Harvest', icon: '🌾', desc: 'A monster that dies on his spikes has a 15% chance to raise a spike of its own.', maxRank: 3, cost: 2, effect: { harvest: 0.15 } }], { name: 'Ossuary', icon: '💀', desc: '+50% damage, and monsters that touch his Bone Wall are impaled: hit and held.', maxRank: 1, effect: { damage: 0.5, wallSpikes: 1 } }),
  bloodblade: ascendedTree([area(8, 'Red Tide', '🌊', 'The Crimson Wave runs further:'), dur(6, 'Open Wounds', '🩸'), crd(6, 'Bloodletting', '🔪')], { name: 'Crimson Tide', icon: '🌊', desc: '+50% damage and 2 more blood bolts from each Crimson Wave kill.', maxRank: 1, effect: { damage: 0.5, bolts: 2 } }),
  spaceslime: ascendedTree([area(8, 'Galactic Charm', '🌌', 'His charm reaches further:'), cdr(6, 'Pickup Lines', '💬', 'His charm comes'), gld(6, 'Comet Dust', '☄️')], { name: 'Silver Tongue', icon: '💬', desc: '+50% damage, and even a Guardian falls for him a little: his charm dazes it for a second.', maxRank: 1, effect: { damage: 0.5, charmBoss: 1 } }),
  lichlord: ascendedTree([dur(8, 'Undying Legion', '⏳'), cdr(6, 'Necromantic Haste', '💀', 'The legion rises'), atk(6, 'Bone Lances', '🦴', 0.05)], { name: 'Lich King', icon: '👑', desc: '+50% damage, and a Death Knight twice the size rises with every legion.', maxRank: 1, effect: { damage: 0.5, deathKnight: 1 } }),
  riftwalker: ascendedTree([area(8, 'Yawning Void', '🕳️', 'The blasts grow'), cdr(6, 'Rift Storm', '🌀', 'The rifts open'), { name: 'Long Dark', icon: '🌑', desc: 'His rifts stay open 3% longer, loosing more bolts.', maxRank: 6, effect: { riftLife: 0.03 } }], { name: 'Event Horizon', icon: '🌌', desc: '+50% damage, Time Slip cuts cooldowns 10% more (30% in all), and his rifts drag nearby monsters in.', maxRank: 1, effect: { damage: 0.5, riftPull: 1 } }),
  alien: ascendedTree([area(8, 'Wide Beam', '👁️', 'The beam grows'), cdr(6, 'Rapid Recharge', '🔋', 'The lasers fire'), { name: 'Overheat', icon: '🌡️', desc: 'Monsters his beam hits take 2% more damage from every Hunter for 3 seconds.', maxRank: 6, effect: { overheat: 0.02 } }], { name: 'Death Ray', icon: '☄️', desc: '+50% damage, and the beam lingers, burning its path again half a second later.', maxRank: 1, effect: { damage: 0.5, beamLinger: 1 } }),
  gambler: ascendedTree([crd(8, 'Double Down', '🎲'), area(6, 'Boxcars', '💥', 'Dice blasts grow'), gld(6, 'House Money', '🪙')], { name: 'High Roller', icon: '🎲', desc: '+50% damage, dice blasts 15% wider, and any doubles hit the whole field, not just double 6s.', maxRank: 1, effect: { damage: 0.5, radius: 0.15, allDoubles: 1 } }),
  archivist: ascendedTree([area(8, 'Grand Index', '📜', 'Recalled specials grow'), cdr(6, 'Speed Archive', '📑', 'The tome opens'), { name: 'First Edition', icon: '📕', desc: 'Recalled specials, and his attacks, hit 6% harder.', maxRank: 6, effect: { damage: 0.06 } }], { name: 'Great Library', icon: '📚', desc: "+50% damage, and recalled specials come with their Hunter's own capstone (a second potion, a third wolf, a twin fireball...).", maxRank: 1, effect: { damage: 0.5, greatLibrary: 1 } }),
  artificer: ascendedTree([spd(8, 'Perpetual Motion', '⚙️', 0.03), rng(6, 'Long Barrels', '🔭'), { name: 'Ammo Feed', icon: '🔋', desc: 'His turrets fire 8% faster.', maxRank: 6, effect: { ammoFeed: 0.08 } }], { name: 'Master Artificer', icon: '⚙️', desc: '+50% damage, and he sets down two turrets at a time.', maxRank: 1, effect: { damage: 0.5, turret: 1 } }),
  haunter: ascendedTree([gho(8, 'Legion of the Lost', '👥', 0.01), dur(6, 'Endless Mourning', '🕯️'), { name: 'Soul Siphon', icon: '🌀', desc: 'They attack 0.3% faster for every ghost of theirs out.', maxRank: 6, effect: { siphon: 0.003 } }], { name: 'Eternal Night', icon: '🌑', desc: '+50% damage, and haunts and status effects last 25% longer.', maxRank: 1, effect: { damage: 0.5, duration: 0.25 } }),
};

/** Each Hunter's skill tree ('main' is yours). Every Guild Hunter's costs 39 points: complete at Lv 40. */
export const SKILL_TREES: Record<'main' | HunterId, SkillNode[]> = {
  main: MAIN_FIRST_TREE,
  // Andrejz: wider, longer-lasting poison puddles that soften monsters up, and a second potion every time.
  alchemist: gridTree([
    [at('root', area(1, 'Toxic Brew', '🧪', 'Poison puddles spread'))],
    [at('corrosion', { name: 'Corrosion', icon: '🫗', desc: 'Monsters standing in his puddles take 20% more damage from every Hunter.', maxRank: 3, effect: { corrode: 0.2 } }), at('quickBrew', cdr(4, 'Quick Brew', '⏱️', 'Potions come')), at('steadyHands', { name: 'Steady Hands', icon: '🫙', desc: 'The potion accessories he wears recharge 10% faster.', maxRank: 3, effect: { potionCdr: 0.1 } })],
    [at('slimeBane', ban(4, 'Slime Bane', '🟢', 'Slimes')), at('wideSplash', area(4, 'Wide Splash', '💦', 'Puddles spread')), at('lingering', dur(4, 'Lingering Fumes', '☁️')), at('luckyFinds', drp(3, 'Lucky Finds', '🍀'))],
    [at('speed', spd(4)), at('potency', atk(4, 'Potent Toxins', '☠️', 0.15)), at('thickBrew', dur(2, 'Thick Brew', '🫧'))],
    [at('capstone', { name: 'Double Dose', icon: '⚗️', desc: 'Every potion he lobs is followed by a second at another monster, at 65% strength.', maxRank: 1, cost: 3, effect: { twin: 1, twinPower: 0.15 } })],
  ]),
  // Galladair: arrows that pierce and ricochet, and more of them, even raining down.
  ranger: gridTree([
    [at('root', prc(1, 'Piercing Blow', '🎯'))],
    [at('power', atk(4, 'Powerful Shots', '💪', 0.225)), at('cloudburst', { name: 'Cloudburst', icon: '🌧️', desc: 'Arrow Rain looses 15% more arrows, and she shoots 3% faster.', maxRank: 4, effect: { rainMore: 0.15, rate: 0.03 } }), at('longshot', { name: 'Curving Arrows', icon: '🔭', desc: 'Arrows ricochet off their target, striking another enemy.', maxRank: 3, effect: { bounces: 1 } })],
    [at('beastBane', ban(4, 'Beast Bane', '🐾', 'Beasts')), at('piercing', cdr(2, 'Arrow Storm', '➶', 'Arrow Rain comes', 0.1)), at('eagleEye', crt(3, 'Eagle Eye', '🦅')), at('deepQuiver', spd(3, 'Deep Quiver', '🏹'))],
    [at('splitShot', { name: 'Fan Shot', icon: '🔱', desc: 'Fire an extra projectile with every shot.', maxRank: 2, cost: 2, effect: { multishot: 1 } }), at('broadheads', atk(4, 'Broadheads', '🗡️', 0.1)), at('pinningShot', { name: 'Pinning Shot', icon: '📌', desc: 'Her arrows slow the monsters they hit to half speed for 0.3 seconds.', maxRank: 3, effect: { pin: 0.3 } })],
    [at('capstone', { name: 'Ricochet Rain', icon: '🌧️', desc: 'Every arrow of her Arrow Rain ricochets on to another monster nearby.', maxRank: 1, cost: 4, effect: { rainBounce: 1 } })],
  ]),
  // Ba'al: faster playing, wider sound waves, and notes that ring on through the crowd.
  bard: gridTree([
    [at('root', area(1, 'Opening Chord', '🎵', 'Sound waves reach'))],
    [at('power', atk(3)), at('rousingAnthem', { name: 'Rousing Anthem', icon: '🥁', desc: 'His song makes the other Hunters in his area attack 2% faster still, and him 2% faster too.', maxRank: 5, effect: { inspire: 0.02, rate: 0.02 } }), at('lullaby', { name: 'Lullaby', icon: '🌙', desc: 'His sound waves slow the monsters they hit to half speed for 0.3 seconds.', maxRank: 3, effect: { lull: 0.3 } })],
    [at('crescendo', area(4, 'Crescendo', '🔊', 'Sound waves reach')), at('silverTongue', ban(4, 'Silver Tongue', '👤', 'Humanoids')), at('encore', spd(4, 'Encore', '🎤'))],
    [at('rhythm', crt(3, 'Rhythm', '🎼')), at('drumbeat', atk(5, 'Drumbeat', '🪘', 0.2)), at('echo', area(3, 'Echo', '📣', 'Sound waves reach'))],
    [at('capstone', { name: 'Reverberate', icon: '🎶', desc: "Every monster a sound wave hits blasts a music note on outward, piercing every monster in its path for 40% of the wave's damage and slowing them.", maxRank: 1, cost: 4, effect: { reverb: 1 } })],
  ]),
  // Deku: fiercer wolves, called sooner, and a bigger pack.
  druid: gridTree([
    [at('root', grd(1, 'Thornskin', '🌵'))],
    [at('packBond', area(4, 'Pack Bond', '🐺', 'Wolves hit harder:')), at('power', atk(3)), at('rendingFangs', { name: 'Rending Fangs', icon: '🦷', desc: 'His wolves make the monsters they maul bleed.', maxRank: 3, effect: { fangs: 0.2 } })],
    [at('weedkiller', ban(4, 'Weedkiller', '🌱', 'Plants')), at('callPack', cdr(4, 'Call of the Pack', '📯', 'Wolves come')), at('alpha', area(3, 'Alpha', '🐾', 'Wolves hit harder:')), at('naturesGift', drp(3, "Nature's Gift", '🍃'))],
    [at('barkskin', grd(2, 'Barkskin', '🪵')), at('savage', dur(3, 'Savage Bites', '🦷')), at('feralBond', { name: 'Feral Bond', icon: '🐾', desc: 'He attacks 1% faster for every wolf of his on the field.', maxRank: 5, effect: { feral: 0.01 } })],
    [at('capstone', { name: 'Pack Leader', icon: '🐺', desc: 'He calls three wolves instead of two.', maxRank: 1, cost: 4, effect: { extra: 1 } })],
  ]),
  // Glimmer: bigger explosions, more often, and two at a time.
  glimmer: gridTree([
    [at('root', area(1, 'Kindling', '🔥', 'Explosions grow'))],
    [at('power', atk(3, 'Attack Power', '💪', 0.265)), at('quickCast', cdr(4, 'Quick Incantation', '⏱️', 'Fireballs come')), at('wildfire', area(4, 'Wildfire', '💥', 'Explosions grow'))],
    [at('inferno', dur(3, 'Inferno', '🌋')), at('arcane', crt(3, 'Arcane Focus', '🔮')), at('blastWave', area(4, 'Blast Wave', '🌀', 'Explosions grow')), at('channel', cdr(4, 'Channeling', '✨', 'Fireballs come'))],
    [at('kindled', { name: 'Kindled Strikes', icon: '🕯️', desc: 'His attacks deal 5% more damage to burning monsters.', maxRank: 3, effect: { kindle: 0.05 } }), at('heat', atk(3, 'Searing Heat', '♨️', 0.1)), at('scorchedEarth', { name: 'Scorched Earth', icon: '🔥', desc: 'His explosions leave the ground burning for 2 seconds, hurting monsters on it.', maxRank: 2, effect: { scorch: 0.04 } })],
    [at('capstone', { name: 'Twin Cast', icon: '☄️', desc: 'Every fireball he hurls is followed by a second at another monster, at 35% strength.', maxRank: 1, cost: 5, effect: { twin: 1, twinPower: -0.15 } })],
  ]),
  // Alias: gold, loot and dirty tricks, with knives flying everywhere. (Master Thief's gold and loot moved into Fence and Looter.)
  thief: gridTree([
    [at('root', gld(1, 'Sticky Fingers', '🤏'))],
    [at('power', atk(3, 'Attack Power', '💪', 0.3)), at('pickpocket', gld(4, 'Pickpocket', '👛')), at('knifeJuggler', { name: 'Knife Juggler', icon: '🔪', desc: 'His Flurry of Knives throws two more daggers.', maxRank: 1, cost: 3, effect: { knives: 2 } })],
    [at('treasureSense', drp(4, 'Treasure Sense', '🗝️')), at('backstab', crt(4, 'Backstab', '🔪')), at('markedForDeath', { name: 'Marked for Death', icon: '🎯', desc: 'His critical hits mark the monster: it takes 6% more damage from every Hunter for 3 seconds.', maxRank: 3, effect: { critMark: 0.06 } }), at('fence', gld(3, 'Fence', '⚖️', 0.1 + 0.4 / 3))],
    [at('cheapShot', crd(4, 'Cheap Shot', '💢')), at('looter', drp(3, 'Looter', '🎒', 0.05 + 0.2 / 3)), at('luckyBreak', gld(2, 'Lucky Break', '🍀'))],
    [at('capstone', { name: 'Ricochet Knives', icon: '🗡️', desc: 'Each dagger of his Flurry of Knives bounces on to one more monster.', maxRank: 1, cost: 5, effect: { knifeBounce: 1 } })],
  ]),
  // Lance: a bigger shield for everyone, and a spear for anyone who tests it.
  lance: gridTree([
    [at('root', { name: 'Rallying Oath', icon: '🛡️', desc: 'His shield: blocks 3 hits before he is stunned, regaining a charge every few seconds.', maxRank: 1, effect: { guard: 3 } })],
    [at('power', atk(5, 'Attack Power', '💪', 0.21)), at('bulwark', grd(2, 'Bulwark', '🧱')), at('spearOfDawn', { name: 'Spear of Dawn', icon: '🌅', desc: 'His holy spear thrusts out every 3rd attack instead of every 4th.', maxRank: 1, cost: 3, effect: { spearEvery: 1 } })],
    [at('piercingThrust', rng(3, 'Piercing Thrust', '🔱')), at('rally', { name: 'Zone of Protection', icon: '📯', desc: 'Every other Hunter in his area (you too, when he fights beside you) gets a 1-hit shield.', maxRank: 1, cost: 3, effect: { rally: 1 } }), at('holyLight', atk(5, 'Holy Light', '☀️', 0.1)), at('sanctuary', { name: 'Sanctuary', icon: '⛪', desc: 'The shields his Zone of Protection gives the Hunters in his area recharge 10% faster.', maxRank: 4, effect: { sanctuary: 0.1 } })],
    [at('aegis', grd(2, 'Aegis', '🔰')), at('crusader', crt(4, 'Crusader', '⚔️')), at('speed', spd(3))],
    [at('capstone', { name: 'Retribution', icon: '⚜️', desc: '1 more shield charge, and every hit his shield blocks thrusts his holy spear back at the attacker.', maxRank: 1, cost: 4, effect: { guard: 1, retribution: 1 } })],
  ]),
  // Theon: fiercer puppets, sooner, and a bigger cast.
  puppeteer: gridTree([
    [at('root', area(1, 'Strings Attached', '🧵', 'Puppets hit harder:'))],
    [at('marionette', area(4, 'Marionette Master', '🪆', 'Puppets hit harder:')), at('power', atk(3, 'Attack Power', '💪', 0.27)), at('finalBow', { name: 'Final Bow', icon: '🎭', desc: 'A puppet bursts as it falls apart, hurting the monsters around it for 30% of its strike.', maxRank: 3, effect: { finalBow: 0.3 } })],
    [at('quickStrings', cdr(4, 'Quick Strings', '🪡', 'Puppets come')), at('tangle', dur(3, 'Tangled Threads', '🕸️')), at('puppetShow', area(3, 'Puppet Show', '🎪', 'Puppets hit harder:')), at('stagehand', { name: 'Stagehand', icon: '🎬', desc: 'Summoning abilities on her gear recharge 8% faster, and what they summon counts as Constructs.', maxRank: 4, effect: { stagehand: 0.08 } })],
    [at('showstopper', crt(3, 'Showstopper', '🌟')), at('sharpWires', atk(5, 'Sharp Wires', '🪝', 0.1)), at('woodenGuard', grd(2, 'Wooden Guard', '🪵'))],
    [at('capstone', { name: 'Understudy', icon: '🪆', desc: 'She calls three puppets instead of two.', maxRank: 1, cost: 4, effect: { extra: 1 } })],
  ]),
  // Kargesh: heavy, telling blows, and a hammer that lands twice.
  blacksmith: gridTree([
    [at('root', grd(1, 'Forge-Hardened', '🔥'))],
    [at('hammerTime', { name: 'Hammer Time', icon: '🔨', desc: 'The Forge Hammer comes 5% faster, and he hits 5% harder.', maxRank: 5, effect: { cooldown: 0.05, damage: 0.05 } }), at('heavyBlows', crd(3, 'Heavy Blows', '🔨', 0.2)), at('exposedSeams', { name: 'Exposed Seams', icon: '🪛', desc: 'Critical hits on monsters whose armour he has cracked deal 15% more, from every Hunter.', maxRank: 3, effect: { seams: 0.15 } })],
    [at('speed', spd(4, 'Quench', '💧')), at('whetstone', crt(4, 'Whetstone Eye', '🪨')), at('tempered', grd(2, 'Tempered Steel', '🛡️')), at('anvil', atk(4, 'Anvil Strike', '⚒️', 0.18))],
    [at('foldedSteel', atk(3, 'Folded Steel', '🗡️', 0.1)), at('bellows', spd(3, 'Bellows', '🌬️')), at('longHaft', rng(2, 'Long Haft', '📏'))],
    [at('capstone', { name: 'Aftershock', icon: '⚒️', desc: "The Forge Hammer's shockwave strikes a second time half a second later, at 60% strength.", maxRank: 1, cost: 5, effect: { aftershock: 0.6 } })],
  ]),
  // Wilhelm: crits from afar, and a deadly shot every time he switches guns.
  wilhelm: gridTree([
    [at('root', rng(1, 'Steady Aim', '🎯', 15))],
    [at('power', atk(4, 'Attack Power', '💪', 0.27)), at('deadeye', crt(4, 'Deadeye', '👁️')), at('speedLoader', { name: 'Speed Loader', icon: '🔄', desc: 'His guns reload 8% faster.', maxRank: 3, effect: { reload: 0.08 } })],
    [at('hollowPoint', prc(2, 'Hollow Point', '🔩')), at('longBarrel', rng(3, 'Long Barrel', '🔭')), at('headshot', crd(4, 'Headshot', '💥')), at('extendedMag', { name: 'Extended Mag', icon: '📦', desc: 'His guns hold 1 more round.', maxRank: 3, effect: { mag: 1 } })],
    [at('buckshot', multi('Buckshot', '💨', 4)), at('steadyHands', crt(3, 'Steady Hands', '🤲')), at('caliber', atk(3, 'Heavy Caliber', '🧨', 0.1))],
    [at('capstone', { name: 'Swap Shot', icon: '🎯', desc: 'The first shot after he switches guns always crits and pierces every monster in its path.', maxRank: 1, cost: 5, effect: { swapShot: 1 } })],
  ]),
  // Celeste: reach, dragon-slaying focus, and more of herself.
  celeste: gridTree([
    [at('root', { name: "Mind's Eye", icon: '👁️', desc: '+10% damage and +10 range.', maxRank: 1, effect: { damage: 0.1, range: 10 } })],
    [at('power', atk(4, 'Attack Power', '💪', 0.32)), at('farReach', rng(3, 'Far Reach', '🧠')), at('lingeringEcho', { name: 'Lingering Echo', icon: '🪞', desc: 'Her copies last 5% longer.', maxRank: 3, effect: { copyLife: 0.05 } })],
    [at('dragonBane', ban(4, 'Dragon Bane', '🐉', 'Dragons')), at('insight', crt(4, 'Insight', '💡')), at('psionicWave', area(3, 'Psionic Wave', '🌀', 'Their blasts grow')), at('mindLink', { name: 'Mind Link', icon: '🔗', desc: 'While a copy of her is out, she and her copies attack 1.5% faster.', maxRank: 4, effect: { mindLink: 0.015 } })],
    [at('overload', crd(3, 'Overload', '⚡')), at('clarity', atk(4, 'Clarity', '🔮', 0.1)), at('telekinesis', prc(1, 'Telekinesis', '🪄', 2))],
    [at('capstone', { name: 'Twin Projection', icon: '👑', desc: 'She projects two copies instead of one.', maxRank: 1, cost: 4, effect: { extra: 1 } })],
  ]),
  // Sciirj: longer reach, more punches, and monsters sent crashing into each other.
  scavenger: gridTree([
    [at('root', area(1, 'Inner Focus', '🧘', 'Punches reach further:'))],
    [at('power', atk(4, 'Iron Knuckles', '👊', 0.25)), at('momentum', { name: 'Momentum', icon: '🌀', desc: 'Each of his strikes brings Mountain Fist 0.2 seconds closer.', maxRank: 4, effect: { momentum: 0.2 } }), at('stunningPalm', { name: 'Stunning Palm', icon: '🖐️', desc: 'Mountain Fist stuns the monsters it hits for 0.25 seconds.', maxRank: 3, effect: { palm: 0.25 } })],
    [at('wideStance', area(4, 'Wide Stance', '🌀', 'Punches reach further:')), at('breath', cdr(4, 'Centered Breath', '🌬️', 'Mountain Fist comes')), at('pressure', crt(3, 'Pressure Points', '🎯')), at('combo', multi('Combo', '🥊', 3))],
    [at('thousandFists', atk(5, 'Hundred Blows', '💥', 0.25)), at('ironBody', grd(2, 'Iron Body', '🗿')), at('fleetSteps', rng(2, 'Fleet Steps', '👣'))],
    [at('capstone', { name: 'Crash Landing', icon: '💥', desc: "Monsters his Mountain Fist sends flying crash into the ones behind them, hitting each for half the blow's damage.", maxRank: 1, cost: 4, effect: { crash: 0.5 } })],
  ]),
  // Gideon: wider spikes, sooner, holding monsters in a prison of bone behind walls of bone.
  osteomancer: gridTree([
    [at('root', area(1, 'Marrow Sense', '🦴', 'Bone spikes reach wider:'))],
    [at('power', atk(5, 'Attack Power', '💪', 0.29)), at('ossuary', area(4, 'Ossuary Field', '🌀', 'Bone spikes reach wider:')), at('calcified', grd(2, 'Calcified Skin', '🛡️'))],
    [at('sharpened', atk(4, 'Sharpened Bone', '🗡️', 0.1)), at('restless', cdr(4, 'Restless Dead', '⏱️', 'Bone spikes come')), at('grasping', dur(3, 'Grasping Bones', '🖐️')), at('thickWalls', { name: 'Thick Walls', icon: '🧱', desc: 'His Bone Wall stands 1 second longer.', maxRank: 3, effect: { wallLong: 1 } })],
    [at('impale', { name: 'Impale', icon: '🍢', desc: 'His bone spikes hold monsters 0.2 seconds longer.', maxRank: 4, effect: { holdLong: 0.2 } }), at('marrow', crt(3, 'Marrow Strike', '💀')), at('boneArmor', grd(2, 'Bone Armor', '🦴'))],
    [at('capstone', { name: 'Bone Prison', icon: '💀', desc: 'His bone spikes hold monsters 1 second longer, and a held monster takes 15% more damage from every Hunter.', maxRank: 1, cost: 4, effect: { holdLong: 1, prison: 0.15 } })],
  ]),
  // Themus: longer waves, deeper bleeding, and kills that feed the tide.
  bloodblade: gridTree([
    [at('root', area(1, 'First Blood', '🩸', 'The Crimson Wave runs further:'))],
    [at('power', atk(4, 'Keen Edge', '🗡️')), at('openVeins', { name: 'Open Veins', icon: '🩸', desc: 'Bleeding monsters take 10% more damage from his strikes.', maxRank: 4, effect: { veins: 0.1 } }), at('bloodfeast', { name: 'Bloodfeast', icon: '🧛', desc: 'Killing a bleeding monster brings his Crimson Wave 0.15 seconds closer.', maxRank: 2, effect: { feast: 0.15 } })],
    [at('surge', area(4, 'Surge', '🌊', 'The Crimson Wave runs further:')), at('hemorrhage', dur(4, 'Hemorrhage', '🩸')), at('tide', cdr(3, 'Rising Tide', '⏱️', 'The Crimson Wave comes')), at('sanguine', crt(3, 'Sanguine Eye', '👁️'))],
    [at('crimsonEdge', atk(5, 'Crimson Edge', '🔪', 0.1)), at('thirst', crd(4, 'Thirst', '🧛')), at('vitae', grd(1, 'Vitae', '❤️'))],
    [at('capstone', { name: 'Blood Rain', icon: '🌧️', desc: '+10% damage, and monsters the Crimson Wave kills burst into 3 blood bolts.', maxRank: 1, cost: 4, effect: { damage: 0.1, bolts: 3 } })],
  ]),
  // Marceline: long-lasting hexes and quick spells, and a circle that crackles with lightning.
  enchantress: gridTree([
    [at('root', crt(1, 'Glyphwork', '🔯'))],
    [at('overcharged', { name: 'Overcharged Runes', icon: '🔆', desc: 'Her Rune Circle pulses once more, and she hits 10% harder.', maxRank: 2, cost: 2, effect: { runePulses: 1, damage: 0.1 } }), at('speed', spd(4, 'Quickened Words', '💬', 0.07)), at('runeBrand', { name: 'Rune Brand', icon: '🔯', desc: 'Monsters her Rune Circle hits take 10% more damage from every Hunter for 2 seconds.', maxRank: 3, effect: { runeVuln: 0.1 } })],
    [at('runedBolts', crt(3, 'Runed Bolts', '✴️')), at('lastingHexes', dur(4, 'Lasting Hexes', '⏳')), at('wideWards', area(3, 'Wide Wards', '🌀', 'Their spells grow')), at('spellweave', cdr(4, 'Spellweave', '🪄', "Their gear's abilities recharge"))],
    [at('arcanePower', atk(4, 'Arcane Power', '🔮', 0.16)), at('hex', crd(3, 'Hex', '💢')), at('manaShield', grd(1, 'Mana Shield', '🛡️'))],
    [at('capstone', { name: 'Storm Glyph', icon: '⚡', desc: 'Her Rune Circle pulses Lightning too, arcing between the monsters in it.', maxRank: 1, cost: 5, effect: { stormGlyph: 1 } })],
  ]),
  // Norm: a wider, quicker charm, for more than one at a time.
  spaceslime: gridTree([
    [at('root', area(1, 'Cosmic Goo', '🌌', 'His charm reaches further:'))],
    [at('power', atk(3)), at('loveBites', { name: 'Love Bites', icon: '💋', desc: 'Monsters he charms attack 5% harder.', maxRank: 4, effect: { loveBites: 0.05 } }), at('heartbreak', { name: 'Heartbreak', icon: '💔', desc: 'When his charm wears off, the monster bursts, hurting the ones around it for 2% of its own health.', maxRank: 3, effect: { heartbreak: 0.02 } })],
    [at('smoothTalker', cdr(4, 'Smooth Talker', '💬', 'His charm comes')), at('magnetism', area(4, 'Magnetism', '🧲', 'His charm reaches further:')), at('goo', grd(2, 'Gooey Body', '🟣')), at('stardust', gld(3, 'Stardust', '✨'))],
    [at('gravity', atk(5, 'Gravity Well', '🌑', 0.1)), at('orbit', crt(3, 'Orbit', '🪐')), at('spaceJunk', drp(3, 'Space Junk', '🛰️'))],
    [at('capstone', { name: 'Double Date', icon: '💞', desc: 'He charms two monsters at a time, each for a quarter less long.', maxRank: 1, cost: 4, effect: { extra: 1 } })],
  ]),
  // Ted: big crits, bigger blasts, and a third die up his sleeve.
  gambler: gridTree([
    [at('root', crt(1, 'Lucky Coin', '🪙'))],
    [at('power', atk(3, 'Attack Power', '💪', 0.29)), at('hotHand', { name: 'Hot Hand', icon: '🔥', desc: 'Rolling doubles brings his next throw 0.5 seconds closer.', maxRank: 3, effect: { hotHand: 0.5 } }), at('pokerFace', { name: 'Poker Face', icon: '🎭', desc: 'Snake eyes no longer leave him dazed.', maxRank: 1, cost: 3, effect: { noDaze: 1 } })],
    [at('raiseStakes', crd(4, 'Raise the Stakes', '💰')), at('loadedDice', crt(4, 'Loaded Dice', '🎲')), at('bigBlast', area(4, 'Big Blast', '💥', 'Dice blasts grow')), at('highStakes', gld(3, 'High Stakes', '🪙'))],
    [at('hotStreak', cdr(4, 'Hot Streak', '🔥', 'Dice come')), at('jackpot', atk(3, 'Jackpot', '🎰', 0.1)), at('winnings', drp(2, 'Winnings', '💎'))],
    [at('capstone', { name: 'Third Die', icon: '🎲', desc: 'He rolls three dice and keeps the best two (doubles come more often, snake eyes less), +10% crit chance, and his dice blasts grow 25%.', maxRank: 1, cost: 5, effect: { threeDice: 1, crit: 0.1, radius: 0.25 } })],
  ]),
  // Azir: a bigger, longer-lived legion, sooner, that grows as it kills.
  lichlord: gridTree([
    [at('root', dur(1, 'Grave Dirt', '🪦'))],
    [at('power', atk(3)), at('boneBurst', { name: 'Bone Burst', icon: '🦴', desc: 'His skeletons burst as they crumble, hurting the monsters around them for 15% of a strike.', maxRank: 3, effect: { boneBurst: 0.15 } }), at('swellingRanks', { name: 'Swelling Ranks', icon: '💀', desc: 'Two more skeletons rise with his legion.', maxRank: 1, cost: 3, effect: { extra: 2 } })],
    [at('marchingOrders', cdr(4, 'Marching Orders', '🥁', 'The legion rises')), at('sharpBones', atk(4, 'Sharpened Bones', '🦴', 0.12)), at('endlessRanks', dur(4, 'Endless Ranks', '💀')), at('deathChill', crt(3, 'Death Chill', '❄️'))],
    [at('necromancy', cdr(4, 'Necromancy', '📜', 'The legion rises')), at('boneArmor', grd(2, 'Bone Armor', '🛡️')), at('soulHarvest', gld(3, 'Soul Harvest', '👻'))],
    [at('capstone', { name: 'Raise Dead', icon: '⚰️', desc: 'A monster his skeletons kill has a 2% chance to rise as another skeleton.', maxRank: 1, cost: 5, effect: { raiseDead: 0.02 } })],
  ]),
  // Tonk: wider, faster, harder-hitting lasers, and a third eye.
  alien: gridTree([
    [at('root', area(1, 'Focusing Lens', '🔍', 'The beam grows'))],
    [at('power', atk(3)), at('sweep', { name: 'Sweep', icon: '↔️', desc: 'His beam sweeps sideways as it fires, through 7° more.', maxRank: 3, effect: { sweep: 0.12 } }), at('scorchLine', { name: 'Scorch Line', icon: '🔥', desc: 'His beam leaves a burning line for 2 seconds, hurting monsters on it.', maxRank: 3, effect: { scorchLine: 0.08 } })],
    [at('overcharge', atk(4, 'Overcharge', '⚡', 0.11)), at('scanner', crt(4, 'Scanner', '📡')), at('wideAngle', area(4, 'Wide Angle', '👁️', 'The beam grows')), at('probe', drp(3, 'Probe', '🛸'))],
    [at('capacitors', cdr(4, 'Capacitors', '🔋', 'The lasers fire')), at('meltdown', crd(3, 'Meltdown', '🔥')), at('tractorBeam', rng(2, 'Tractor Beam', '🧲'))],
    [at('capstone', { name: 'Third Eye', icon: '👁️', desc: 'He fires three beams instead of two.', maxRank: 1, cost: 5, effect: { extra: 1 } })],
  ]),
  // Id: wider blasts from rifts that open more often, and more of them.
  riftwalker: gridTree([
    [at('root', area(1, 'Torn Seams', '🌀', 'The blasts grow'))],
    [at('power', atk(3)), at('timeDilation', { name: 'Time Dilation', icon: '⏳', desc: 'His Time Slip shortens cooldowns 2% more.', maxRank: 3, effect: { quicken: 0.02 } }), at('unstable', area(3, 'Unstable Rifts', '💥', 'Void bolts burst wider:'))],
    [at('unravel', atk(4, 'Unravel', '🌑', 0.19)), at('glimpse', crt(4, 'Glimpse Beyond', '👁️')), at('widen', area(4, 'Widening Rifts', '🕳️', 'The blasts grow')), at('starlight', drp(3, 'Starlight', '✨'))],
    [at('restless', cdr(4, 'Restless Rifts', '⏳', 'The rifts open')), at('implode', crd(3, 'Implosion', '💥')), at('reach', rng(2, 'Long Reach', '🌌'))],
    [at('capstone', { name: 'Fourth Seam', icon: '🌀', desc: 'He tears open four rifts instead of three, and their bolts hit 10% harder.', maxRank: 1, cost: 5, effect: { extra: 1, damage: 0.1 } })],
  ]),
  // Thomas: bigger recalled specials, more often, two at a time.
  archivist: gridTree([
    [at('root', area(1, 'Marginalia', '📖', 'Recalled specials grow'))],
    [at('power', atk(3)), at('speedReading', cdr(4, 'Speed Reading', '📑', 'The tome opens')), at('bestseller', { name: 'Bestseller', icon: '🏷️', desc: 'His tome recalls the special of the strongest Hunter beside him more often.', maxRank: 1, cost: 3, effect: { bestseller: 1 } })],
    [at('annotated', area(4, 'Annotated Volumes', '📜', 'Recalled specials grow')), at('footnotes', dur(3, 'Footnotes', '🖋️')), at('crossRef', crt(3, 'Cross-Reference', '🔖')), at('marginNotes', { name: 'Margin Notes', icon: '🖊️', desc: 'Monsters a recalled special hits take 6% more damage from every Hunter for 3 seconds.', maxRank: 4, effect: { marginNotes: 0.06 } })],
    [at('indexing', cdr(3, 'Indexing', '🗂️', 'The tome opens')), at('tomes', atk(4, 'Weighty Tomes', '📚', 0.265)), at('bookmark', rng(2, 'Bookmark', '🔖'))],
    [at('capstone', { name: 'Double Entry', icon: '📚', desc: 'Each time his tome opens, a second opens elsewhere, at 75% strength.', maxRank: 1, cost: 5, effect: { twin: 1, twinPower: 0.25 } })],
  ]),
  // Reginald: gadgets that fire faster and further, and turrets of his own.
  artificer: gridTree([
    [at('root', spd(1, 'Spare Parts', '⚙️'))],
    [at('power', atk(4, 'Attack Power', '💪', 0.24)), at('overtuning', { name: 'Overtuning', icon: '🔧', desc: 'Every Hunter in his area, him included, has their cooldowns 3% shorter.', maxRank: 4, effect: { overtune: 0.03 } }), at('reinforcement', { name: 'Reinforcement', icon: '🛠️', desc: 'Every other Hunter in his area gets 1 more shield charge.', maxRank: 1, cost: 2, effect: { reinforce: 1 } })],
    [at('fineTuning', crt(3, 'Fine Tuning', '🔧')), at('clockwork', cdr(4, 'Clockwork', '⏱️', "Their gear's abilities recharge")), at('servo', rng(4, 'Servo Arm', '🦾')), at('recovery', rec(3))],
    [at('overclock', spd(5, 'Overclock', '🔋')), at('precision', atk(5, 'Precision Parts', '📐', 0.18))],
    [at('capstone', { name: 'Clockwork Turret', icon: '🧰', desc: 'Every 10 seconds he sets down a clockwork turret beside him that fires his weapon for 6 seconds.', maxRank: 1, cost: 4, effect: { turret: 1 } })],
  ]),
  // Lilith: more ghosts, longer and wider haunts, and ghosts that move on. (Node ids kept from Okrin's tree, so ranks bought carry over.)
  haunter: gridTree([
    [at('root', atk(1, 'Cold Touch', '🖐️', 0.1))],
    [at('power', atk(4, 'Grave Edge', '🗡️', 0.24)), at('possession', { name: 'Possession', icon: '🫥', desc: 'Half the time, their ghosts fly to the thickest crowd nearby instead of a random spot.', maxRank: 1, cost: 3, effect: { possession: 1 } }), at('speed', spd(3, 'Restless', '💨'))],
    [at('elementalBane', gho(4, 'Restless Dead', '👻')), at('deepFreeze', dur(4, 'Lingering Haunt', '🕯️')), at('shatter', crd(3, 'Soul Rend', '💀')), at('legionOfSouls', { name: 'Legion of Souls', icon: '👥', desc: '1 more of their ghosts can haunt at once.', maxRank: 2, effect: { ghostCap: 1 } })],
    [at('avalanche', area(3, 'Wailing Grounds', '🌫️', 'Swings and haunts grow')), at('frostbite', crt(3, 'Death Mark', '🎯')), at('might', atk(5, 'Wrath of the Dead', '💪', 0.195))],
    [at('capstone', { name: 'Soul Chain', icon: '🌑', desc: 'When a haunt ends, its ghost flies on to haunt one more spot.', maxRank: 1, cost: 4, effect: { soulChain: 1 } })],
  ]),
};

export const skillNode = (who: 'main' | HunterId, id: string): SkillNode | undefined => SKILL_TREES[who].find((n) => n.id === id);

/** Total cost of buying `count` levels starting at `level` (geometric series). */
export function bulkCost(baseCost: number, growth: number, level: number, count: number): number {
  if (count <= 0) return 0;
  return (baseCost * growth ** level * (growth ** count - 1)) / (growth - 1);
}

/** How many levels are affordable with `gold`, starting at `level`. */
export function maxAffordable(baseCost: number, growth: number, level: number, gold: number): number {
  const first = baseCost * growth ** level;
  if (gold < first) return 0;
  const n = Math.floor(Math.log((gold * (growth - 1)) / first + 1) / Math.log(growth));
  // Guard against floating point drift at the boundary.
  return bulkCost(baseCost, growth, level, n) > gold ? Math.max(0, n - 1) : n;
}

// ---- Materials: each enemy type drops its own ----
export type BaseMaterialId =
  | 'spore'
  | 'dust'
  | 'wrap'
  | 'grave'
  | 'string'
  | 'gloom'
  | 'umbra'
  | 'ore'
  | 'awokenRock'
  | 'obsidian'
  | 'ironOre'
  | 'silverOre'
  | 'goldOre'
  | 'quartz'
  | 'amethyst'
  | 'topaz'
  | 'emerald'
  | 'diamond'
  | 'cobaltOre'
  | 'venomite'
  | 'frostIron'
  | 'coldsteel'
  | 'aquamarine'
  | 'sapphire'
  | 'skysteel'
  | 'adamantite'
  | 'opal'
  | 'stormstone'
  | 'starIron'
  | 'orichalcum'
  | 'voidsteel'
  | 'voidPrism'
  | 'scale'
  | 'broodSac'
  | 'knightHelm'
  | 'bloatGland'
  | 'trollTusk'
  | 'crownShards'
  | 'polarClaw'
  | 'spriteWing'
  | 'gargoyleHeart'
  | 'owlFeather'
  | 'griffinClaw'
  | 'giantBone'
  | 'thunderPlume'
  | 'valkyrieWing'
  | 'stormCore'
  | 'miteShell'
  | 'astralLens'
  | 'starFang'
  | 'shadeWisp'
  | 'watcherLens'
  | 'chimeraMane'
  | 'voidScale'
  | 'darkCrest'
  | 'succubusHorn'
  | 'behemothHorn'
  | 'timeShard'
  | 'plume'
  | 'skystone'
  | 'feather'
  | 'thunder'
  | 'meteor'
  | 'stardust'
  | 'goo'
  | 'twig'
  | 'pelt'
  | 'beastBone'
  | 'scrap'
  | 'bearClaw'
  | 'enchantedBone'
  | 'unicornHorn'
  | 'thorn'
  | 'sap'
  | 'vampEssence'
  | 'sacredText'
  | 'robePiece'
  | 'nightmareWisp'
  | 'undeadFeather'
  | 'enchantedScrap'
  | 'darkClaw'
  | 'shadowWisp'
  | 'umbralEye'
  | 'umbralSlime'
  | 'demonTooth'
  | 'demonBone'
  | 'demonWing'
  | 'royalSlime'
  | 'regalEssence'
  | 'calciumCrystal'
  | 'eldritchText'
  | 'everwatchingEye'
  | 'forsakenSoul'
  | 'bone'
  | 'flesh'
  | 'wing'
  | 'ember'
  | 'magma'
  | 'chitin'
  | 'fur'
  | 'frost'
  | 'ecto'
  | 'shade'
  | 'void'
  | 'soul';
/** An Unbound area's copy of a material (its own count, kept through every Regression). */
export type UnboundMaterialId = `u_${BaseMaterialId}`;
export type MaterialId = BaseMaterialId | UnboundMaterialId;

/**
 * The golems' ores and gems (and their stones), the rarer materials: on the battlefield's pick-up pop-ups they
 * push out the common drops' rows.
 */
export const RARE_MATERIALS: ReadonlySet<MaterialId> = new Set<MaterialId>([
  'awokenRock', 'obsidian', 'ironOre', 'silverOre', 'goldOre', 'quartz', 'amethyst', 'topaz', 'emerald', 'diamond', 'cobaltOre', 'venomite',
  'frostIron', 'coldsteel', 'aquamarine', 'sapphire', 'skysteel', 'orichalcum', 'opal', 'stormstone', 'starIron', 'adamantite', 'voidsteel',
  'voidPrism', 'ore',
]);

/** A golem: a construct dropping ores and gems. They spawn rarely. */
export const isGolem = (e: { archetype: string; material: string }): boolean => e.archetype === 'construct' && RARE_MATERIALS.has(e.material as MaterialId);
/** Golems spawn this many times as often as their `spawn` says, so the ores and gems Refines and Enchants need keep coming. */
export const GOLEM_SPAWN = 2;
/** And drop their ores and gems this many times as often as other monsters drop theirs. */
export const GOLEM_DROPS = 3;

export interface MaterialDef {
  id: MaterialId;
  /** An Unbound copy: the material it copies (it drops in that material's area once the area is Unbound). */
  unboundOf?: BaseMaterialId;
  name: string;
  color: string;
  /** A line of flavour for its details card. */
  desc: string;
}

export const MATERIALS: MaterialDef[] = [
  // Wandering Woods
  { id: 'goo', name: 'Green Slime', color: '#7be07b', desc: "It's like a Green Slime, but it doesn't smile anymore." },
  { id: 'twig', name: 'Twigs', color: '#a07a4a', desc: "A bundle of twigs from a Twiggling. They still twitch now and then." },
  { id: 'pelt', name: 'Wolf Pelt', color: '#c09060', desc: 'Thick hide that once protected the wolves from the dangers of the woods.' },
  { id: 'beastBone', name: 'Beast Bone', color: '#e8dcc0', desc: 'Dense bone of a wild animal.' },
  { id: 'scrap', name: 'Scrap', color: '#9a9a8a', desc: 'Broken nails, bent spoons, belt buckles, anything a goblin would find useful.' },
  { id: 'bearClaw', name: 'Bear Claw', color: '#5a4030', desc: 'Massive claws from a massive beast.' },
  // Fey Grove
  { id: 'spore', name: 'Mushroom Cap', color: '#d0584a', desc: 'The spotted cap of a Toadstool. It sneezes spores if you squeeze it.' },
  { id: 'dust', name: 'Pixie Dust', color: '#ffb8f0', desc: 'Sparkling dust shaken off a pixie. Things sprinkled with it feel a little lighter.' },
  { id: 'enchantedBone', name: 'Enchanted Bone', color: '#f0e8ff', desc: 'A bone that hums with old magic. It is warm to the touch.' },
  { id: 'unicornHorn', name: 'Unicorn Horn', color: '#ffe0f8', desc: 'The sharp horn of a mystical beast. Wounds caused by this horn will never close.' },
  { id: 'thorn', name: 'Enchanted Thorn', color: '#6ab04a', desc: 'A thorn from a Walking Man Trap. It keeps trying to bite.' },
  { id: 'sap', name: 'Sentient Sap', color: '#d8a040', desc: 'Golden sap from a Treant. It slowly crawls back toward the nearest tree.' },
  // Restless Graveyard
  { id: 'bone', name: 'Undead Bone', color: '#efe6cf', desc: 'Old, dry bone from the restless dead. Sturdy enough to carve into blades and charms.' },
  { id: 'flesh', name: 'Rotting Flesh', color: '#9bb56e', desc: "A lump of rotting flesh. It smells exactly as bad as you'd expect." },
  { id: 'vampEssence', name: 'Vampire Essence', color: '#c0203a', desc: 'A drop of a vampire bat\'s blood magic, thick and dark red. It never dries.' },
  { id: 'wing', name: 'Bat Wing', color: '#8a78b0', desc: 'A leathery bat wing, thin as paper and surprisingly strong.' },
  { id: 'sacredText', name: 'Sacred Text', color: '#e0c890', desc: 'A torn page of a cultist\'s scripture. The words shift when you are not looking.' },
  { id: 'robePiece', name: 'Robe Piece', color: '#7a2a3a', desc: 'A strip of a cultist\'s robe, dyed deep red and stitched with symbols.' },
  { id: 'nightmareWisp', name: 'Nightmare Wisp', color: '#5a6a8a', desc: 'A wisp of a wraith\'s nightmare. Holding it, you hear someone else\'s bad dream.' },
  // Forbidden Crypt
  { id: 'undeadFeather', name: 'Undead Feather', color: '#4a4a5a', desc: 'A black feather from a carrion crow. It is cold, and it never quite stops twitching.' },
  { id: 'enchantedScrap', name: 'Enchanted Scrap', color: '#a8b0d0', desc: 'A plate of possessed armor. Whatever moved it still hums inside the metal.' },
  // Shadowy Depths
  { id: 'darkClaw', name: 'Dark Claw', color: '#3a3048', desc: 'A claw from a Gloomcrawler, dark as the tunnels it came from.' },
  { id: 'shadowWisp', name: 'Shadow Wisp', color: '#6a5a8a', desc: 'A flicker of living shadow left by a Shadow Haunt. It hides from light.' },
  { id: 'umbralEye', name: 'Umbral Eyeball', color: '#b8a0d8', desc: 'An eye from a Gazing Eye. It keeps watching you from the bag.' },
  { id: 'umbralSlime', name: 'Umbral Slime', color: '#3a2e4a', desc: 'Dark slime from an Umbral Ooze. It soaks up any light that touches it.' },
  // Ember Mines
  { id: 'demonTooth', name: 'Demon Tooth', color: '#f0e0c0', desc: 'A fang from a hellhound, still hot enough to scorch leather.' },
  { id: 'demonBone', name: 'Demon Bone', color: '#7a2a1a', desc: 'A blackened bone from a demon of the caves. It smells of brimstone.' },
  { id: 'demonWing', name: 'Demon Wing', color: '#c04a2a', desc: 'A leathery imp wing, scorched at the edges.' },
  // Guardians' own materials (10 per Guardian slain)
  { id: 'royalSlime', name: 'Royal Slime', color: '#4ad04a', desc: "The remnants of the King. They still jiggle when you aren't looking. Maybe you shouldn't have left the other bits lying around..." },
  { id: 'regalEssence', name: 'Regal Essence', color: '#ff7ad8', desc: 'The regal essence bestowed on the most loyal subjects of the Pixie Queen.' },
  { id: 'calciumCrystal', name: 'Calcium Crystal', color: '#f8f0e0', desc: "Crystals grown from the Skeleton King's bones over the years. Protected by the Undead Executioner. Even after being defeated, he will return to defend the bones of his long dead king." },
  { id: 'eldritchText', name: 'Eldritch Text', color: '#8a5ac0', desc: 'A page from the Awoken Lich\'s own book. The ink moves to follow your eyes.' },
  { id: 'everwatchingEye', name: 'Everwatching Eye', color: '#c0a0e0', desc: 'An eye of the Beholden Watcher. It still sees, and it still watches you.' },
  { id: 'forsakenSoul', name: 'Forsaken Soul', color: '#ff5030', desc: 'A soul the Demon Lord held captive. It burns cold, and it is grateful to be free.' },
  { id: 'ember', name: 'Ember', color: '#ff8a3d', desc: 'A coal that never quite goes out. It glows brighter when monsters are near.' },
  { id: 'magma', name: 'Magma Slime', color: '#ff4d1a', desc: "Molten gel scooped from the mines and caverns. Keep it in something that won't melt." },
  { id: 'chitin', name: 'Chitin', color: '#3fb0a0', desc: 'A hard shell plate from the creatures of the mines and caverns. Light, tough and a little shiny.' },
  { id: 'fur', name: 'Frost Fur', color: '#dfefff', desc: 'Thick white fur from the frozen peaks. It keeps out even the bitterest cold.' },
  { id: 'frost', name: 'Frost Shard', color: '#8fdcff', desc: 'A shard of ice that never melts. Cold enough to numb your fingers through gloves.' },
  { id: 'ecto', name: 'Ectoplasm', color: '#c49bff', desc: 'Faintly glowing ectoplasm left behind by spirits. It hums when you hold it.' },
  { id: 'wrap', name: 'Possessed Cloth', color: '#e8d8b0', desc: 'Ancient linen from a mummy, still tight around whatever it held, and still moving.' },
  { id: 'string', name: 'Possessed String', color: '#c89a6a', desc: 'A taut string from a Possessed Puppet. It twitches when nobody is holding it.' },
  { id: 'grave', name: 'Forbidden Text', color: '#5a3a7a', desc: 'A page torn from a necromancer\'s grimoire. Reading it out loud is a bad idea.' },
  { id: 'gloom', name: 'Gloom Silk', color: '#5a4a7a', desc: 'Thread spun in the Shadowy Depths. It drinks the light around it.' },
  { id: 'umbra', name: 'Umbral Pearl', color: '#8a7ea8', desc: 'A dark pearl from the Depths, cold and heavier than it looks.' },
  { id: 'awokenRock', name: 'Awoken Rock', color: '#9a9488', desc: "A chunk of a Stone Golem that hasn't quite stopped moving. It hums when you hold it." },
  { id: 'obsidian', name: 'Obsidian', color: '#3a2e44', desc: 'Black volcanic glass from deep inside a golem. Sharp enough to cut a shadow.' },
  { id: 'ironOre', name: 'Iron Ore', color: '#8a7a70', desc: 'Rust-red ore, heavy in the hand. The backbone of any good smithy.' },
  { id: 'silverOre', name: 'Silver Ore', color: '#d0d8e0', desc: 'Bright ore that shines even in the dark. Monsters of the night hate it.' },
  { id: 'goldOre', name: 'Gold Ore', color: '#f0c040', desc: 'A rare vein of gold, torn from an Ore Golem. Too precious to spend.' },
  { id: 'quartz', name: 'Quartz', color: '#eef0f4', desc: 'Clear crystal from a geode. Common, but it rings like a bell.' },
  { id: 'amethyst', name: 'Amethyst', color: '#a070d8', desc: 'A violet crystal said to keep a clear head.' },
  { id: 'topaz', name: 'Topaz', color: '#f0a040', desc: 'A warm golden stone that holds the heat of the mines.' },
  { id: 'emerald', name: 'Emerald', color: '#30c070', desc: 'A deep green gem, rarely found whole.' },
  { id: 'diamond', name: 'Diamond', color: '#c8f4ff', desc: "The rarest stone in a Geode Golem's heart. Nothing scratches it." },
  { id: 'cobaltOre', name: 'Cobalt Ore', color: '#3a6ad0', desc: "Deep blue ore from the Venom Caverns' golems, tougher than steel." },
  { id: 'venomite', name: 'Venomite', color: '#7adc3a', desc: "Ore laced with the Caverns' venom. It hums faintly and never quite stops dripping." },
  { id: 'frostIron', name: 'Frost Iron', color: '#a8d0f0', desc: "Iron that froze in the earth and stayed frozen. Cold to the touch, forever." },
  { id: 'coldsteel', name: 'Coldsteel', color: '#dff4ff', desc: "The heart of a Glacial Golem: metal so cold it burns." },
  { id: 'aquamarine', name: 'Aquamarine', color: '#6fe0e0', desc: "A sea-green gem from the Frost Peaks' Crystal Golems." },
  { id: 'sapphire', name: 'Sapphire', color: '#3a5ae0', desc: "A deep blue gem, rarely found whole in a Crystal Golem." },
  { id: 'skysteel', name: 'Skysteel', color: '#c8d4f0', desc: "Metal from the Ascendant Steps, light as a feather and twice as strong as steel." },
  { id: 'orichalcum', name: 'Orichalcum', color: '#ffb040', desc: "A legendary red-gold metal from the heart of a Sky Golem." },
  { id: 'opal', name: 'Opal', color: '#f4e8ff', desc: "A milky gem flickering with every colour, from the Cloud Fortress' Storm Golems." },
  { id: 'stormstone', name: 'Stormstone', color: '#8fb4ff', desc: "A gem with a thunderstorm trapped inside. It crackles." },
  { id: 'starIron', name: 'Star Iron', color: '#d0a070', desc: "Iron that fell from the sky in the Meteor Field." },
  { id: 'adamantite', name: 'Adamantite', color: '#8a7ac8', desc: "The hardest metal there is, found deep in a Meteor Golem." },
  { id: 'voidsteel', name: 'Voidsteel', color: '#5a3a8a', desc: "Metal from beyond the Rift. It drinks the light." },
  { id: 'voidPrism', name: 'Void Prism', color: '#ff5fd7', desc: "A gem from beyond the Rift that bends light the wrong way." },
  { id: 'ore', name: 'Mithril Ore', color: '#b8c8d8', desc: 'A silvery ore from the Venom Caverns, light and harder than steel.' },
  { id: 'scale', name: 'Basilisk Scale', color: '#e0603a', desc: "A scale shed by a basilisk. It still holds a glint of the stare that turns things to stone." },
  { id: 'broodSac', name: 'Brood Sac', color: '#8aa84a', desc: 'An egg sac cut from a Broodmother, still twitching with spiderlings that never hatched.' },
  // Each monster's own drop, from the Forbidden Crypt on (where it shared one with another monster)
  { id: 'knightHelm', name: "Rusted Helm", color: '#9a9080', desc: "The dented helm of a Bone Knight. Something inside it still rattles." },
  { id: 'bloatGland', name: "Toxic Gland", color: '#8ac040', desc: "A Toxic Bloat's swollen gland, sloshing with venom. Handle it gently." },
  { id: 'trollTusk', name: "Troll Tusk", color: '#e8dcc0', desc: "A cracked tusk from a Cave Troll, heavy as a club on its own." },
  { id: 'crownShards', name: "Crown Shards", color: '#e0b040', desc: "Pieces of the Kobold King's crown, still warm from the mines' forges." },
  { id: 'polarClaw', name: "Polar Claw", color: '#f0f4ff', desc: "A Polar Bear's claw, long enough to cut through ice." },
  { id: 'spriteWing', name: "Frostwing", color: '#60c8e0', desc: "A Frost Sprite's wing, thin as frost on glass and colder than snow." },
  { id: 'gargoyleHeart', name: "Gargoyle Heart", color: '#8fd0ff', desc: "The frozen heart of the Frost Gargoyle. It still beats, very slowly." },
  { id: 'owlFeather', name: "Snow Owl Feather", color: '#f4f4f0', desc: "A silent white feather. Owls that wear it are never heard coming." },
  { id: 'griffinClaw', name: "Griffin Tail", color: '#e09050', desc: "A griffin's curved tail, waving in the wind." },
  { id: 'giantBone', name: "Giant Knucklebone", color: '#d8d0c0', desc: "A Frost Giant's knucklebone, the size of a Hunter's head." },
  { id: 'thunderPlume', name: "Thunderbird Plume", color: '#ffd84a', desc: "A tail feather crackling with static. It stands on end in a storm." },
  { id: 'valkyrieWing', name: "Valkyrie Wingfeather", color: '#f0f0ff', desc: "A shining feather from a Valkyrie's wing. It falls slowly, like a promise." },
  { id: 'stormCore', name: "Storm Core", color: '#80c0ff', desc: "The beating core of a Storm Titan, a thundercloud trapped in crystal." },
  { id: 'miteShell', name: "Mite Shell", color: '#a08870', desc: "A Rock Mite's shell, pitted by a thousand tiny meteors." },
  { id: 'astralLens', name: "Astral Lens", color: '#b0a0ff', desc: "A Sentinel's star-gazing lens. Through it the night sky is very close." },
  { id: 'starFang', name: "Star Eater Skull", color: '#e8e0c8', desc: "The skull of a beast that once soared amongst the stars, devouring the light itself." },
  { id: 'shadeWisp', name: "Shade Wisp", color: '#6a50c0', desc: "A bottled wisp of a Shade. It presses against the glass, looking for a way out." },
  { id: 'watcherLens', name: "Watcher Lens", color: '#c0a0ff', desc: "The cold lens of a Watcher's eye. It keeps watching, even now." },
  { id: 'chimeraMane', name: "Chimera Mane", color: '#a07850', desc: "A tuft of a Chimera's mane, lion's fur with something else woven in." },
  { id: 'voidScale', name: "Void Wyrm Scale", color: '#7a50c0', desc: "A scale from a Void Wyrm. Look into it too long and it looks back." },
  { id: 'darkCrest', name: "Dark Crest", color: '#5a4a6a', desc: "The crest of a fallen Dark Knight. Its oath is broken, but not forgotten." },
  { id: 'succubusHorn', name: "Succubus Horn", color: '#c05a8a', desc: "A curling horn from a Succubus. It whispers sweet, untrue things." },
  { id: 'behemothHorn', name: "Behemoth Horn", color: '#c0a070', desc: "A Behemoth's horn, broad as a shield and twice as tough." },
  { id: 'timeShard', name: "Shard of Time", color: '#e0c060', desc: "A splinter of stolen time. Hold it, and the world slows down around you." },
  { id: 'plume', name: 'Griffin Plume', color: '#f0d890', desc: 'A golden feather from the Ascendant Steps. It catches every breeze.' },
  { id: 'skystone', name: 'Sky Stone', color: '#a8b8e0', desc: 'A pale stone from the stairs to the sky. It hangs in the air a moment when dropped.' },
  { id: 'feather', name: 'Storm Feather', color: '#e8f4ff', desc: 'A feather that crackles with static. It never quite settles when you put it down.' },
  { id: 'thunder', name: 'Thunder Crystal', color: '#ffe36e', desc: 'Lightning caught in glass, taken from the storms around the Cloud Fortress.' },
  { id: 'meteor', name: 'Meteor Iron', color: '#c07048', desc: 'Dense, pitted metal from a fallen star. Still warm, and heavier than it looks.' },
  { id: 'stardust', name: 'Stardust', color: '#b8a8ff', desc: 'Sparkling dust from the Meteor Field. It glows faintly in the dark, like a sky in a jar.' },
  { id: 'shade', name: 'Shadow Gel', color: '#7a5cc0', desc: 'Inky gel from the Rift that swallows the light around it.' },
  { id: 'void', name: 'Void Dust', color: '#ff5fd7', desc: 'Glittering dust from beyond the Rift. It drifts upward when you let it go.' },
  { id: 'soul', name: 'Soul Gem', color: '#6ff0e0', desc: 'A crystal holding a trapped soul. It whispers at night.' },
];

export const materialDef = (id: MaterialId): MaterialDef => (isUnboundId(id) ? unboundMaterialDef(id as UnboundMaterialId) : byId(MATERIALS, id));

/**
 * The Monster Merchant (the Shop's gems page): each day MERCHANT_DAILY materials he'll take, MERCHANT_AMOUNT of one
 * for MERCHANT_GEMS Exalted Gems, once a day each. Any material but the golems' ores and gems, and so many that only
 * the ones you've farmed for ages are worth trading. Never the Shard of Time (the Time Eater's alone).
 */
export const MERCHANT_DAILY = 6;
export const MERCHANT_AMOUNT = 10_000_000;
export const MERCHANT_GEMS = 5;
export const MERCHANT_MATERIALS: MaterialId[] = MATERIALS.map((m) => m.id).filter((id) => !RARE_MATERIALS.has(id) && id !== 'timeShard');

// ---- Archetypes: enemy families that Hunters specialize against ----
export type Archetype = 'slime' | 'beast' | 'undead' | 'demon' | 'elemental' | 'humanoid' | 'plant' | 'dragon' | 'construct' | 'monstrosity';

export const ARCHETYPES: Record<Archetype, { name: string; icon: string }> = {
  slime: { name: 'Slime', icon: '🟢' },
  beast: { name: 'Beast', icon: '🐾' },
  undead: { name: 'Undead', icon: '💀' },
  demon: { name: 'Demon', icon: '😈' },
  elemental: { name: 'Elemental', icon: '🔷' },
  humanoid: { name: 'Humanoid', icon: '👤' },
  plant: { name: 'Plant', icon: '🌿' },
  dragon: { name: 'Dragon', icon: '🐉' },
  construct: { name: 'Construct', icon: '🪆' },
  monstrosity: { name: 'Monstrosity', icon: '🐙' },
};

// ---- Areas: permanent unlocks, each with its own enemies and materials ----
export type AreaId = 'forest' | 'glade' | 'graveyard' | 'crypt' | 'depths' | 'caves' | 'mines' | 'peaks' | 'cliffs' | 'fortress' | 'meteors' | 'rift';

/**
 * The share of a tap blast's damage a Guardian takes, unless its area says otherwise (AreaDef.guardianTap; the first
 * five areas take 15%, while a small team needs the taps more). From the Ember Mines on, taps (even of the element a
 * Guardian is weak to) do well under half the fight, so the Hunters do the heavy lifting.
 */
export const GUARDIAN_TAP_TAKEN = 0.08;

export interface AreaDef {
  id: AreaId;
  name: string;
  /** Base stats that every enemy in the area multiplies. */
  hp: number;
  gold: number;
  speed: number;
  /** Kills in this area before its Guardian can be challenged. */
  mastery: number;
  /** HP of this area's Guardian: the real gate to the next area. */
  guardian: number;
  /**
   * The share of a tap blast's damage this area's Guardian takes (its effects are as strong as the damage it
   * took), so a Guardian is fought mostly by the Hunters (default GUARDIAN_TAP_TAKEN).
   */
  guardianTap?: number;
  icon: string;
  /** Game Boy Advance-style UI palette, darkest to lightest: menus take on these colours in this area. */
  palette: [string, string, string, string];
  /** Battlefield ground colour and its speckles. */
  ground: [string, string];
  blurb: string;
}

// Monster and Guardian HP sit lower than they used to (÷4.5 in the Fey Grove, ÷8 in the Graveyard, ÷13 from the
// Crypt, ÷18 from the Frost Peaks, ÷20 in the Void Rift, ÷30 for the Time Eater; in the Woods only its Guardian,
// ÷2): about the damage per second the removed Upgrades that boosted every Hunter had added by each area.
export const AREAS: AreaDef[] = [
  { id: 'forest', name: 'Wandering Woods', icon: '🌲', hp: 1, gold: 1, speed: 36, mastery: 8_200, guardian: 484, guardianTap: 0.15, palette: ['#183c18', '#2f7d32', '#7ec850', '#e2f5c4'], ground: ['#6cb848', '#58a03c'], blurb: 'Where every hunt begins.' },
  { id: 'glade', name: 'Fey Grove', icon: '🧚', hp: 27, gold: 139, speed: 38, mastery: 90_000, guardian: 4_980, guardianTap: 0.15, palette: ['#221a30', '#5a4a8a', '#a8d8b0', '#f4f0ff'], ground: ['#7cc47c', '#8ed28a'], blurb: 'Mushroom rings and things that bite.' },
  { id: 'graveyard', name: 'Restless Graveyard', icon: '🪦', hp: 435, gold: 33_500, speed: 40, mastery: 370_000, guardian: 33_500, guardianTap: 0.15, palette: ['#1e1a2a', '#4a4460', '#9a94b0', '#e8e4f0'], ground: ['#5b5670', '#4c4762'], blurb: 'The dead do not rest here.' },
  { id: 'crypt', name: 'Forbidden Crypt', icon: '⚰️', hp: 1_270, gold: 3_160_000, speed: 42, mastery: 610_000, guardian: 120_000, guardianTap: 0.15, palette: ['#1a1614', '#4a403a', '#9a8e80', '#ece4d8'], ground: ['#5a524a', '#4e4640'], blurb: 'Deeper than the graves, and older.' },
  { id: 'depths', name: 'Shadowy Depths', icon: '🕳️', hp: 3_020, gold: 24_500_000_000, speed: 43, mastery: 2_600_000, guardian: 190_000, guardianTap: 0.15, palette: ['#120e1c', '#3a3050', '#8a7ea8', '#e6e0f4'], ground: ['#2e2838', '#26212f'], blurb: 'Below the crypt, the dark has teeth.' },
  { id: 'caves', name: 'Ember Mines', icon: '🌋', hp: 5_330, gold: 5_370_000_000_000, speed: 45, mastery: 2_100_000, guardian: 450_000, palette: ['#2a0e08', '#8a2c10', '#e07030', '#fde4c0'], ground: ['#6a2c1a', '#823722'], blurb: 'Hot, bright and full of teeth.' },
  { id: 'mines', name: 'Venom Caverns', icon: '🦂', hp: 14_600, gold: 158_000_000_000_000, speed: 47, mastery: 2_900_000, guardian: 3_100_000, palette: ['#1e140a', '#6a4a22', '#c09050', '#f4e4c8'], ground: ['#5a4228', '#4e3820'], blurb: 'Dug too deep, woke too much.' },
  { id: 'peaks', name: 'Frost Peaks', icon: '🏔️', hp: 18_600, gold: 6.71e15, speed: 50, mastery: 5_200_000, guardian: 8_800_000, palette: ['#0c2038', '#2a60a0', '#78b8e8', '#e4f4ff'], ground: ['#bcd8f0', '#a4c6e6'], blurb: 'Cold winds carry cold things.' },
  { id: 'cliffs', name: 'Ascendant Steps', icon: '🪜', hp: 120_000, gold: 1.12e18, speed: 53, mastery: 2_600_000, guardian: 32_000_000, palette: ['#141c30', '#4a5a86', '#a8b8e0', '#f2f4ff'], ground: ['#9aa6bc', '#8a96ac'], blurb: 'Stone stairs above the peaks, climbing into the sky.' },
  { id: 'fortress', name: 'Cloud Fortress', icon: '🏰', hp: 125_000, gold: 2e19, speed: 54, mastery: 4_100_000, guardian: 54_000_000, palette: ['#1a2440', '#4a70b0', '#a8d0f8', '#fdfcf4'], ground: ['#e8f0fa', '#d4e2f4'], blurb: 'A citadel on the clouds, held by storm and steel.' },
  { id: 'meteors', name: 'Meteor Field', icon: '☄️', hp: 345_000, gold: 3.46e20, speed: 55, mastery: 7_000_000, guardian: 630_000_000, palette: ['#0a0a1e', '#3a2a6a', '#e08a4a', '#fce8d0'], ground: ['#1c1830', '#2a2440'], blurb: 'Past the sky, where falling stars still burn.' },
  { id: 'rift', name: 'Void Rift', icon: '♾️', hp: 594_000, gold: 1e22, speed: 56, mastery: 22_000_000, guardian: 8_500_000_000, palette: ['#1a0830', '#5a2098', '#b070e0', '#f2e4ff'], ground: ['#2a1440', '#3a1d58'], blurb: 'The end of the known world.' },
];

export const areaDef = (id: AreaId): AreaDef => byId(AREAS, id);
export const areaIndex = (id: AreaId): number => AREAS.findIndex((a) => a.id === id);
export const nextAreaOf = (id: AreaId): AreaDef | undefined => AREAS[areaIndex(id) + 1];

// ---- Enemy roster ----
export type EnemyId =
  | 'greenSlime'
  | 'wolf'
  | 'twiggling'
  | 'skeleton'
  | 'zombie'
  | 'bat'
  | 'imp'
  | 'magmaSlime'
  | 'beetle'
  | 'iceWolf'
  | 'golem'
  | 'wraith'
  | 'shadowSlime'
  | 'horror'
  | 'lich'
  | 'goblin'
  | 'toadstool'
  | 'brownBear'
  | 'unicorn'
  | 'pixie'
  | 'manTrap'
  | 'treant'
  | 'stoneGolem'
  | 'cultist'
  | 'graveWraith'
  | 'mummy'
  | 'crow'
  | 'boneKnight'
  | 'possessedArmor'
  | 'necromancer'
  | 'puppet'
  | 'kobold'
  | 'salamander'
  | 'hellhound'
  | 'oreGolem'
  | 'geodeGolem'
  | 'venomGolem'
  | 'glacialGolem'
  | 'crystalGolem'
  | 'skyGolem'
  | 'stormGolem'
  | 'meteorGolem'
  | 'voidGolem'
  | 'lavaGolem'
  | 'fireDrake'
  | 'caveTroll'
  | 'basilisk'
  | 'yeti'
  | 'harpy'
  | 'frostSprite'
  | 'snowOwl'
  | 'frostGiant'
  | 'griffin'
  | 'iceWyvern'
  | 'shade'
  | 'watcher'
  | 'darkKnight'
  | 'succubus'
  | 'chimera'
  | 'voidWyrm'
  | 'behemoth'
  | 'timeEater'
  | 'koboldKing'
  | 'frostGargoyle'
  | 'kingSlime'
  | 'pixieQueen'
  | 'skeletonKing'
  | 'awokenLich'
  | 'beholdenWatcher'
  | 'demonLord'
  | 'gloomcrawler'
  | 'duskmoth'
  | 'shadowWisp'
  | 'umbralOoze'
  | 'gazingEye'
  | 'deepLurker'
  | 'cloudling'
  | 'thunderbird'
  | 'skyKnight'
  | 'valkyrie'
  | 'stormTitan'
  | 'meteorite'
  | 'cometWisp'
  | 'rockMite'
  | 'astralSentinel'
  | 'starEater';
export type EnemyShape = 'circle' | 'square' | 'triangle' | 'diamond' | 'ghost' | 'hexagon';

/** How big a monster is drawn, as a size class (set per monster; the Skill Trees editor shows it on its evolution tree). */
export type MonsterSize = 'tiny' | 'small' | 'medium' | 'large' | 'huge' | 'colossal';
export const SIZE_SCALE: Record<MonsterSize, number> = { tiny: 0.7, small: 0.85, medium: 1, large: 1.25, huge: 1.6, colossal: 2 };

export interface EnemyDef {
  id: EnemyId;
  name: string;
  area: AreaId;
  /** Only ever appears as its area's Guardian (never in the horde or the Bestiary), like the Time Eater. */
  guardianOnly?: boolean;
  /** As a Guardian, the fight is won once its HP falls to this fraction of its maximum (the Time Eater: half). */
  winAt?: number;
  archetype: Archetype;
  /** Multipliers on the area's base HP / walk speed / gold. */
  hp: number;
  speed: number;
  gold: number;
  /** Enemies per second once unlocked (before Swarms). */
  spawn: number;
  /** Pack size range [min, max]. */
  pack: [number, number];
  radius: number;
  material: MaterialId;
  /** A second material it can drop, at EXTRA_DROP_SHARE of its drop chance (a Forest Wolf's Beast Bone). */
  extra?: MaterialId;
  /**
   * More materials it can drop, each at `share` of its drop chance, rarer down the list (a Stone Golem's
   * Obsidian and Iron Ore). Each rolls on its own.
   */
  drops?: Array<{ material: MaterialId; share: number }>;
  /** Gold to add it to its area's horde, as a multiple of the area's base gold (0 = comes with the area). */
  unlock: number;
  /** Placeholder look until real art is added (see src/assets/sprites/README.md). */
  color: string;
  shape: EnemyShape;
  /** Size class: scales its art on the battlefield (not its hit size, which is `radius`). Medium if unset. */
  size?: MonsterSize;
  blurb: string;
  /** Damage types that hit it harder (×WEAK_MULT) or softer (×RESIST_MULT). */
  weak: DamageType[];
  resist: DamageType[];
  /**
   * A ranged attacker: it stops `range` from the nearest Hunter and shoots a projectile at them every `cooldown`
   * seconds, flying at `speed` (it never reaches them, so never runs off with its loot). Otherwise it's melee.
   */
  ranged?: { range: number; cooldown: number; speed: number };
  /**
   * A summoner: every `every` seconds (once within `near` of a Hunter) it calls up `count` minions of `minion`
   * (drawn in `art` if set), up to `max` of its own alive at once; each has `hp` × the summoner's health, `speed` ×
   * its own kind's speed and `size` × its kind's size. With `standoff` it stops that far from the Hunters instead of
   * closing in; with `stop` it halts for that long to summon, then walks on. `onDeath`: more minions when it dies.
   * Minions carry no loot, count for nothing, and don't summon in turn.
   */
  summoner?: { minion: EnemyId; art?: string; every: number; count: number; max: number; hp: number; speed?: number; size?: number; near: number; standoff?: number; stop?: number; onDeath?: number };
}

/** Damage multiplier for a type the enemy is vulnerable to. */
export const WEAK_MULT = 1.5;
/** A Guardian's weakness counts for less (resistances as usual). */
export const GUARDIAN_WEAK_MULT = 1.25;
/** Damage multiplier for a type the enemy resists. */
export const RESIST_MULT = 0.5;

/** How a damage type fares against an enemy: 'weak' (it's vulnerable), 'resist', or null. */
export function affinity(t: DamageType, enemy: EnemyId): 'weak' | 'resist' | null {
  const e = enemyDef(enemy);
  return e.weak.includes(t) ? 'weak' : e.resist.includes(t) ? 'resist' : null;
}

/** Damage multiplier of a type against an enemy. */
export function typeMult(t: DamageType, enemy: EnemyId): number {
  const a = affinity(t, enemy);
  return a === 'weak' ? WEAK_MULT : a === 'resist' ? RESIST_MULT : 1;
}

export const ENEMIES: EnemyDef[] = [
  // Wandering Woods
  { id: 'greenSlime', name: 'Green Slime', area: 'forest', archetype: 'slime', hp: 1, speed: 1, gold: 1, spawn: 0.8, pack: [2, 3], radius: 10, material: 'goo', unlock: 0, color: '#7be07b', shape: 'circle', blurb: 'Squishy and plentiful.', weak: ['fire', 'acid'], resist: ['poison'] },
  { id: 'twiggling', name: 'Twiggling', area: 'forest', archetype: 'plant', hp: 1.2, speed: 1.2, gold: 1.5, spawn: 0.7, pack: [2, 4], radius: 9, material: 'twig', unlock: 250, color: '#a07a4a', shape: 'diamond', blurb: 'Talking twigs, sentient shrubs, and battling bushes. Given enough time, these can grow up to be Treants.', weak: ['fire', 'physical'], resist: ['poison'] },
  { id: 'wolf', name: 'Forest Wolf', area: 'forest', archetype: 'beast', hp: 1.8, speed: 1.5, gold: 2.4, spawn: 0.55, pack: [2, 3], radius: 10, material: 'pelt', extra: 'beastBone', unlock: 900, color: '#b08a5a', shape: 'triangle', blurb: 'Quick hunters who roam the woods, even hunting Hunters.', weak: ['fire'], resist: ['frost'] },
  { id: 'goblin', name: 'Goblin', area: 'forest', archetype: 'humanoid', hp: 1.5, speed: 1.1, gold: 1.8, spawn: 0.5, pack: [2, 4], radius: 10, material: 'scrap', unlock: 4_000, color: '#6a9a3a', shape: 'square', blurb: 'Sneaky, greedy and always in a gang.', weak: ['fire', 'radiant'], resist: ['poison'] },
  { id: 'brownBear', name: 'Brown Bear', area: 'forest', archetype: 'beast', hp: 4, speed: 0.8, gold: 5, spawn: 0.25, pack: [1, 2], radius: 15, material: 'bearClaw', extra: 'beastBone', unlock: 15_000, color: '#7a5030', shape: 'hexagon', blurb: 'Big, brown and always hungry.', weak: ['fire', 'arcane'], resist: ['frost', 'physical'] },


  // Fey Grove
  { id: 'toadstool', name: 'Toadstool', area: 'glade', archetype: 'plant', hp: 1, speed: 0.7, gold: 1.5, spawn: 1.2, pack: [2, 4], radius: 10, material: 'spore', unlock: 0, color: '#d0584a', shape: 'circle', blurb: 'A walking mushroom that puffs spores.', weak: ['fire', 'frost'], resist: ['poison', 'acid'] },
  { id: 'pixie', name: 'Pixie', area: 'glade', archetype: 'elemental', hp: 0.8, speed: 1.7, gold: 2, spawn: 0.5, pack: [2, 3], radius: 8, material: 'dust', unlock: 120, color: '#ff9ae0', shape: 'diamond', blurb: 'Giggles, glitters and bites.', weak: ['void', 'decay'], resist: ['arcane'] },
  { id: 'unicorn', name: 'Unicorn', area: 'glade', archetype: 'beast', hp: 2.5, speed: 1.6, gold: 3, spawn: 0.35, pack: [1, 2], radius: 13, material: 'enchantedBone', extra: 'unicornHorn', unlock: 900, color: '#f4f0ff', shape: 'triangle', blurb: 'Beautiful, magical, and it will absolutely stab you.', weak: ['void', 'decay'], resist: ['radiant', 'arcane'] },
  { id: 'manTrap', name: 'Walking Man Trap', area: 'glade', archetype: 'plant', hp: 2.4, speed: 0.7, gold: 2.8, spawn: 0.4, pack: [1, 3], radius: 12, material: 'thorn', unlock: 4_000, color: '#6ab04a', shape: 'diamond', blurb: 'A giant flytrap on legs. It is not picky about flies.', weak: ['fire', 'frost'], resist: ['poison', 'acid'] },
  { id: 'treant', name: 'Treant', area: 'glade', archetype: 'plant', hp: 5, speed: 0.5, gold: 6, spawn: 0.2, pack: [1, 1], radius: 17, material: 'sap', unlock: 15_000, color: '#5a7a3a', shape: 'hexagon', blurb: 'An old tree that has had enough.', weak: ['fire', 'acid'], resist: ['physical', 'poison'] },
  { id: 'stoneGolem', name: 'Stone Golem', area: 'glade', archetype: 'construct', hp: 6, speed: 0.45, gold: 7, spawn: 0.04, pack: [1, 1], radius: 18, material: 'awokenRock', drops: [{ material: 'obsidian', share: 0.3 }, { material: 'ironOre', share: 0.1 }], unlock: 40_000, color: '#8a8478', shape: 'square', blurb: 'A hillside that woke up and started walking.', weak: ['acid', 'lightning'], resist: ['physical', 'fire'] },


  // Restless Graveyard
  { id: 'skeleton', name: 'Skeleton', area: 'graveyard', archetype: 'undead', hp: 1, speed: 0.9, gold: 1, spawn: 1.5, pack: [3, 5], radius: 11, material: 'bone', unlock: 0, color: '#e8dcc0', shape: 'square', blurb: 'Rattles in by the dozen.', weak: ['radiant', 'arcane'], resist: ['poison', 'decay'] },
  { id: 'zombie', name: 'Zombie', area: 'graveyard', archetype: 'undead', hp: 2.2, speed: 0.6, gold: 2.4, spawn: 0.6, pack: [2, 4], radius: 12, material: 'flesh', unlock: 120, color: '#8fae6b', shape: 'square', blurb: 'Slow, sturdy, relentless. Sometimes still wearing its gear.', weak: ['fire', 'radiant'], resist: ['poison', 'decay'] },
  { id: 'bat', name: 'Vampire Bat', area: 'graveyard', archetype: 'beast', hp: 0.8, speed: 1.9, gold: 1.5, spawn: 0.8, pack: [3, 5], radius: 8, material: 'vampEssence', extra: 'wing', unlock: 900, color: '#8a2a4a', shape: 'triangle', blurb: 'Tiny, fast and thirsty.', weak: ['frost', 'radiant'], resist: ['decay'] },
  { id: 'cultist', name: 'Cultist', area: 'graveyard', archetype: 'humanoid', hp: 1.8, speed: 1, gold: 2.2, spawn: 0.5, pack: [2, 3], radius: 11, material: 'sacredText', extra: 'robePiece', unlock: 4_000, color: '#7a2a3a', shape: 'diamond', blurb: 'Chants in the dark, and sometimes the dark answers: it stops to call up a skeleton now and then.', weak: ['radiant', 'physical'], resist: ['decay'], summoner: { minion: 'skeleton', every: 6, count: 1, max: 3, hp: 0.6, stop: 1, near: 300 } },
  { id: 'graveWraith', name: 'Wraith', area: 'graveyard', archetype: 'undead', hp: 1.2, speed: 1.3, gold: 1.8, spawn: 0.6, pack: [2, 4], radius: 11, material: 'nightmareWisp', unlock: 15_000, color: '#5a6a8a', shape: 'ghost', blurb: 'The shadow of a nightmare that never ended.', weak: ['radiant', 'arcane'], resist: ['physical', 'frost'] },


  // Forbidden Crypt
  { id: 'crow', name: 'Carrion Crow', area: 'crypt', archetype: 'beast', hp: 1, speed: 2, gold: 1.2, spawn: 1.4, pack: [3, 6], radius: 7, material: 'undeadFeather', unlock: 0, color: '#3a3a4a', shape: 'triangle', blurb: 'Follows the dead, and those about to be.', weak: ['frost', 'physical'], resist: ['decay'] },
  { id: 'puppet', name: 'Possessed Puppet', area: 'crypt', archetype: 'construct', hp: 2.2, speed: 1.2, gold: 3, spawn: 0.4, pack: [2, 4], radius: 10, material: 'string', unlock: 120, color: '#b08058', shape: 'diamond', blurb: 'A marionette that dances with no hand on its strings.', weak: ['fire', 'physical'], resist: ['poison', 'frost'] },
  { id: 'boneKnight', name: 'Bone Knight', area: 'crypt', archetype: 'undead', hp: 4, speed: 0.8, gold: 4.5, spawn: 0.3, pack: [1, 2], radius: 13, material: 'enchantedBone', extra: 'knightHelm', unlock: 900, color: '#c8c0a8', shape: 'hexagon', blurb: 'A skeleton that kept its armor, and its sword.', weak: ['radiant'], resist: ['physical', 'poison', 'decay'] },
  { id: 'possessedArmor', name: 'Possessed Armor', area: 'crypt', archetype: 'construct', hp: 4.5, speed: 0.7, gold: 5, spawn: 0.25, pack: [1, 2], radius: 13, material: 'enchantedScrap', unlock: 4_000, color: '#8890b0', shape: 'square', blurb: 'An empty suit of armor that never stopped standing guard.', weak: ['arcane', 'lightning'], resist: ['physical', 'poison', 'decay'] },
  { id: 'mummy', name: 'Mummy', area: 'crypt', archetype: 'undead', hp: 3, speed: 0.6, gold: 3.2, spawn: 0.35, pack: [1, 3], radius: 12, material: 'wrap', unlock: 8_000, color: '#d8c89a', shape: 'square', blurb: 'Wrapped tight and very flammable.', weak: ['fire'], resist: ['poison', 'decay', 'frost'] },
  { id: 'necromancer', name: 'Necromancer', area: 'crypt', archetype: 'humanoid', hp: 3, speed: 0.9, gold: 4, spawn: 0.25, pack: [1, 2], radius: 12, material: 'grave', unlock: 15_000, color: '#5a3a7a', shape: 'diamond', blurb: 'Raises the dead for fun, two skeletons at a time, and hurls bolts of grave-magic from afar.', weak: ['radiant', 'physical'], resist: ['decay', 'void'], ranged: { range: 165, cooldown: 2.6, speed: 115 }, summoner: { minion: 'skeleton', every: 5, count: 2, max: 6, hp: 0.4, near: 260 } },


  // Shadowy Depths
  { id: 'gloomcrawler', name: 'Gloomcrawler', area: 'depths', archetype: 'beast', hp: 1, speed: 1.3, gold: 1.1, spawn: 1.4, pack: [3, 5], radius: 9, material: 'darkClaw', unlock: 0, color: '#4a4058', shape: 'triangle', blurb: 'Too many legs, all of them quiet.', weak: ['fire', 'radiant'], resist: ['poison'] },
  { id: 'duskmoth', name: 'Duskmoth', area: 'depths', archetype: 'beast', hp: 0.8, speed: 1.8, gold: 1.2, spawn: 0.6, pack: [2, 4], radius: 8, material: 'gloom', unlock: 120, color: '#8a7a9a', shape: 'diamond', blurb: 'Drawn to light. Especially yours.', weak: ['fire', 'frost'], resist: ['decay'] },
  { id: 'shadowWisp', name: 'Shadow Haunt', area: 'depths', archetype: 'elemental', hp: 1, speed: 1.5, gold: 1.8, spawn: 0.5, pack: [2, 3], radius: 9, material: 'shadowWisp', unlock: 900, color: '#6a5a8a', shape: 'ghost', blurb: 'A shadow that follows you even where there is no light, flinging shards of darkness from afar.', weak: ['radiant', 'arcane'], resist: ['physical', 'decay'], ranged: { range: 190, cooldown: 2.2, speed: 140 } },
  { id: 'gazingEye', name: 'Gazing Eye', area: 'depths', archetype: 'monstrosity', hp: 1.8, speed: 0.9, gold: 2.2, spawn: 0.45, pack: [1, 3], radius: 11, material: 'umbralEye', unlock: 4_000, color: '#b8a0d8', shape: 'circle', blurb: 'It never blinks. It never stops watching, and it keeps its distance while it fires bolts from its gaze.', weak: ['radiant', 'physical'], resist: ['arcane', 'void'], ranged: { range: 230, cooldown: 3, speed: 125 } },
  { id: 'umbralOoze', name: 'Umbral Ooze', area: 'depths', archetype: 'slime', hp: 2.2, speed: 0.8, gold: 2.6, spawn: 0.4, pack: [2, 3], radius: 12, material: 'umbralSlime', unlock: 8_000, color: '#3a2e4a', shape: 'circle', blurb: 'A slime that soaked up the dark.', weak: ['fire', 'radiant'], resist: ['poison', 'void'] },
  { id: 'deepLurker', name: 'Abyssal Lurker', area: 'depths', archetype: 'demon', hp: 3, speed: 0.7, gold: 3.5, spawn: 0.35, pack: [1, 2], radius: 13, material: 'umbra', unlock: 15_000, color: '#2a2036', shape: 'hexagon', blurb: 'All eyes and teeth, somewhere in the abyss.', weak: ['radiant'], resist: ['physical', 'void'] },


  // Ember Mines
  { id: 'imp', name: 'Imp', area: 'caves', archetype: 'demon', hp: 1, speed: 1.3, gold: 1, spawn: 1.4, pack: [2, 4], radius: 9, material: 'demonBone', extra: 'demonWing', unlock: 0, color: '#ff7a3d', shape: 'hexagon', blurb: 'Cackling little fire-starters.', weak: ['frost', 'radiant'], resist: ['fire'] },
  { id: 'magmaSlime', name: 'Magma Slime', area: 'caves', archetype: 'slime', hp: 2.5, speed: 0.8, gold: 2.5, spawn: 0.6, pack: [2, 3], radius: 12, material: 'magma', unlock: 120, color: '#ff4d1a', shape: 'circle', blurb: 'Molten and very hard to squish.', weak: ['frost', 'acid'], resist: ['fire', 'physical'] },
  { id: 'beetle', name: 'Fire Beetle', area: 'caves', archetype: 'beast', hp: 1.8, speed: 1.1, gold: 1.8, spawn: 0.7, pack: [2, 4], radius: 11, material: 'chitin', unlock: 900, color: '#3fb0a0', shape: 'triangle', blurb: 'Armored and quick to scuttle.', weak: ['acid', 'frost'], resist: ['physical', 'fire'] },
  { id: 'salamander', name: 'Salamander', area: 'caves', archetype: 'beast', hp: 1.8, speed: 1.3, gold: 2, spawn: 0.5, pack: [2, 3], radius: 11, material: 'ember', unlock: 4_000, color: '#ff9a3a', shape: 'triangle', blurb: 'A lizard that swims in lava.', weak: ['frost'], resist: ['fire', 'poison'] },
  { id: 'hellhound', name: 'Hellhound', area: 'caves', archetype: 'demon', hp: 2, speed: 1.8, gold: 2.6, spawn: 0.4, pack: [2, 3], radius: 11, material: 'demonTooth', extra: 'demonBone', unlock: 15_000, color: '#b02a1a', shape: 'triangle', blurb: 'Its bark is fire. So is its bite.', weak: ['frost', 'radiant'], resist: ['fire', 'decay'] },
  { id: 'oreGolem', name: 'Ore Golem', area: 'caves', archetype: 'construct', hp: 6, speed: 0.45, gold: 7, spawn: 0.045, pack: [1, 1], radius: 18, material: 'ironOre', drops: [{ material: 'silverOre', share: 0.3 }, { material: 'goldOre', share: 0.1 }], unlock: 40_000, color: '#7a6250', shape: 'square', blurb: 'Rock threaded with metal veins, guarding the richest seams.', weak: ['acid', 'lightning'], resist: ['physical', 'frost'] },
  { id: 'geodeGolem', name: 'Geode Golem', area: 'caves', archetype: 'construct', hp: 8, speed: 0.4, gold: 9, spawn: 0.03, pack: [1, 1], radius: 19, material: 'quartz', drops: [{ material: 'amethyst', share: 0.4 }, { material: 'topaz', share: 0.2 }, { material: 'emerald', share: 0.08 }, { material: 'diamond', share: 0.03 }], unlock: 120_000, color: '#9a70d0', shape: 'hexagon', blurb: 'Plain grey rock outside; a glittering crystal heart inside.', weak: ['acid', 'void'], resist: ['physical', 'arcane'] },


  // Venom Caverns
  { id: 'kobold', name: 'Kobold', area: 'mines', archetype: 'humanoid', hp: 1, speed: 1.2, gold: 1.4, spawn: 1.4, pack: [3, 5], radius: 9, material: 'ore', unlock: 0, color: '#c07a3a', shape: 'square', blurb: 'Digs tunnels, sets traps, yips a lot.', weak: ['frost', 'physical'], resist: ['fire'] },
  { id: 'basilisk', name: 'Basilisk', area: 'mines', archetype: 'beast', hp: 3, speed: 1, gold: 3.8, spawn: 0.3, pack: [1, 2], radius: 13, material: 'scale', unlock: 120, color: '#5aa05a', shape: 'triangle', blurb: 'Whatever you do, don\'t meet its eyes.', weak: ['radiant', 'frost'], resist: ['poison', 'acid'] },
  // Ids kept from the old fire monsters (Lava Golem, Fire Drake) so saves keep their kills, Empower and evolutions.
  { id: 'lavaGolem', name: 'Toxic Bloat', area: 'mines', archetype: 'monstrosity', hp: 5, speed: 0.5, gold: 5.5, spawn: 0.2, pack: [1, 1], radius: 16, material: 'magma', extra: 'bloatGland', unlock: 900, color: '#7a5aa0', shape: 'diamond', size: 'large', blurb: 'A walking sack of cave gas. Best popped from a distance.', weak: ['fire', 'radiant'], resist: ['poison', 'acid', 'physical'] },
  { id: 'fireDrake', name: 'Broodmother', area: 'mines', archetype: 'monstrosity', hp: 3.5, speed: 1.2, gold: 4.2, spawn: 0.25, pack: [1, 2], radius: 14, material: 'broodSac', unlock: 4_000, color: '#5a9a3a', shape: 'hexagon', size: 'large', blurb: 'Mother of every spider in the Caverns. She hangs back and sends her brood, and bursts into more of them when she dies.', weak: ['fire', 'radiant'], resist: ['poison', 'physical'], summoner: { minion: 'fireDrake', art: 'spider-black', every: 4, count: 3, max: 9, hp: 0.12, speed: 1.7, size: 0.7, near: 280, standoff: 190, onDeath: 5 } },
  { id: 'caveTroll', name: 'Cave Troll', area: 'mines', archetype: 'humanoid', hp: 6, speed: 0.6, gold: 6.5, spawn: 0.15, pack: [1, 1], radius: 17, material: 'ore', extra: 'trollTusk', unlock: 15_000, color: '#7a6a5a', shape: 'square', blurb: 'Shrugs off blades. Hates fire.', weak: ['fire', 'acid'], resist: ['physical', 'frost'] },
  { id: 'venomGolem', name: 'Venomite Golem', area: 'mines', archetype: 'construct', hp: 6, speed: 0.45, gold: 7, spawn: 0.04, pack: [1, 1], radius: 18, material: 'cobaltOre', drops: [{ material: 'venomite', share: 0.3 }, { material: 'ore', share: 0.1 }], unlock: 40_000, color: '#4a7a3a', shape: 'square', blurb: 'Stone and ore, soaked through with venom.', weak: ['acid', 'radiant'], resist: ['physical', 'poison'] },


  // Frost Peaks
  { id: 'iceWolf', name: 'Ice Wolf', area: 'peaks', archetype: 'beast', hp: 1, speed: 1.4, gold: 1, spawn: 1.4, pack: [2, 4], radius: 10, material: 'fur', unlock: 0, color: '#dfefff', shape: 'triangle', blurb: 'The pack howls on the wind.', weak: ['fire'], resist: ['frost'] },
  { id: 'golem', name: 'Frost Golem', area: 'peaks', archetype: 'elemental', hp: 4, speed: 0.5, gold: 4.5, spawn: 0.3, pack: [1, 2], radius: 16, material: 'frost', unlock: 120, color: '#8fdcff', shape: 'diamond', blurb: 'A walking wall of ice.', weak: ['fire', 'acid'], resist: ['frost', 'poison'] },
  { id: 'wraith', name: 'Snow Wraith', area: 'peaks', archetype: 'undead', hp: 1.4, speed: 1.3, gold: 1.8, spawn: 0.6, pack: [2, 4], radius: 11, material: 'ecto', unlock: 900, color: '#c49bff', shape: 'ghost', blurb: 'Drifts in quickly from the storm.', weak: ['radiant', 'arcane'], resist: ['physical'] },
  { id: 'yeti', name: 'Polar Bear', area: 'peaks', archetype: 'beast', hp: 3.5, speed: 1, gold: 4, spawn: 0.3, pack: [1, 2], radius: 15, material: 'fur', extra: 'polarClaw', unlock: 4_000, color: '#f0f4ff', shape: 'hexagon', blurb: 'White as the snow it stalks across, and twice as cold.', weak: ['fire'], resist: ['frost'] },
  { id: 'frostSprite', name: 'Frost Sprite', area: 'peaks', archetype: 'elemental', hp: 0.8, speed: 1.6, gold: 1.5, spawn: 0.8, pack: [3, 5], radius: 8, material: 'frost', extra: 'spriteWing', unlock: 15_000, color: '#bfefff', shape: 'diamond', blurb: 'A snowflake with a grudge.', weak: ['fire', 'physical'], resist: ['frost', 'poison'] },
  { id: 'glacialGolem', name: 'Glacial Golem', area: 'peaks', archetype: 'construct', hp: 6, speed: 0.45, gold: 7, spawn: 0.04, pack: [1, 1], radius: 18, material: 'frostIron', drops: [{ material: 'coldsteel', share: 0.25 }], unlock: 40_000, color: '#a8c8e0', shape: 'square', blurb: 'An iron giant frozen into the mountain, now thawed and angry.', weak: ['fire', 'acid'], resist: ['physical', 'frost'] },
  { id: 'crystalGolem', name: 'Crystal Golem', area: 'peaks', archetype: 'construct', hp: 7, speed: 0.4, gold: 8, spawn: 0.03, pack: [1, 1], radius: 18, material: 'aquamarine', drops: [{ material: 'sapphire', share: 0.25 }], unlock: 120_000, color: '#6fd0e8', shape: 'hexagon', blurb: 'Ice and gemstone, glittering in the snow.', weak: ['fire', 'physical'], resist: ['frost', 'arcane'] },


  // Ascendant Steps
  { id: 'harpy', name: 'Harpy', area: 'cliffs', archetype: 'beast', hp: 1, speed: 1.8, gold: 1.8, spawn: 1.4, pack: [2, 4], radius: 10, material: 'plume', unlock: 0, color: '#a08ac0', shape: 'triangle', blurb: 'Screeches down from the heights.', weak: ['physical', 'acid'], resist: ['frost'] },
  { id: 'snowOwl', name: 'Snow Owl', area: 'cliffs', archetype: 'beast', hp: 1, speed: 1.9, gold: 1.6, spawn: 0.6, pack: [2, 4], radius: 9, material: 'plume', extra: 'owlFeather', unlock: 120, color: '#e8e8f0', shape: 'triangle', blurb: 'Silent wings, sharp talons.', weak: ['fire', 'acid'], resist: ['frost'] },
  { id: 'griffin', name: 'Griffin', area: 'cliffs', archetype: 'beast', hp: 3, speed: 1.6, gold: 3.8, spawn: 0.3, pack: [1, 2], radius: 14, material: 'plume', extra: 'griffinClaw', unlock: 900, color: '#d8b060', shape: 'triangle', blurb: 'Half eagle, half lion, all trouble.', weak: ['acid', 'void'], resist: ['frost'] },
  { id: 'iceWyvern', name: 'Ice Wyvern', area: 'cliffs', archetype: 'dragon', hp: 5, speed: 1.2, gold: 6, spawn: 0.18, pack: [1, 1], radius: 16, material: 'skystone', unlock: 4_000, color: '#6ac8f0', shape: 'hexagon', size: 'huge', blurb: 'Breathes blizzards.', weak: ['fire', 'radiant'], resist: ['frost', 'poison'] },
  { id: 'frostGiant', name: 'Frost Giant', area: 'cliffs', archetype: 'humanoid', hp: 7, speed: 0.5, gold: 8, spawn: 0.12, pack: [1, 1], radius: 18, material: 'skystone', extra: 'giantBone', unlock: 15_000, color: '#8ab8e8', shape: 'square', blurb: 'Throws boulders like snowballs.', weak: ['fire', 'radiant'], resist: ['frost', 'physical'] },
  { id: 'skyGolem', name: 'Sky Golem', area: 'cliffs', archetype: 'construct', hp: 6, speed: 0.45, gold: 7, spawn: 0.04, pack: [1, 1], radius: 18, material: 'skysteel', drops: [{ material: 'orichalcum', share: 0.25 }], unlock: 40_000, color: '#b8c4e8', shape: 'square', blurb: 'Carved to guard the stairs to the sky, and still guarding.', weak: ['acid', 'lightning'], resist: ['physical', 'frost'] },


  // Cloud Fortress
  { id: 'cloudling', name: 'Cloudling', area: 'fortress', archetype: 'slime', hp: 1, speed: 1.3, gold: 1.2, spawn: 1.4, pack: [3, 5], radius: 11, material: 'feather', unlock: 0, color: '#eef6ff', shape: 'circle', blurb: 'A puff of cloud with a mean streak.', weak: ['fire', 'void'], resist: ['frost', 'physical'] },
  { id: 'thunderbird', name: 'Thunderbird', area: 'fortress', archetype: 'beast', hp: 1.4, speed: 1.9, gold: 1.8, spawn: 0.6, pack: [2, 4], radius: 11, material: 'feather', extra: 'thunderPlume', unlock: 120, color: '#f0d050', shape: 'triangle', blurb: 'Every beat of its wings is a thunderclap.', weak: ['frost', 'acid'], resist: ['arcane'] },
  { id: 'skyKnight', name: 'Sky Knight', area: 'fortress', archetype: 'humanoid', hp: 3, speed: 1, gold: 3.6, spawn: 0.35, pack: [1, 2], radius: 13, material: 'thunder', unlock: 900, color: '#a8c0e0', shape: 'square', blurb: 'Guards the gates in armour of polished cloud-steel.', weak: ['acid', 'decay'], resist: ['physical', 'radiant'] },
  { id: 'valkyrie', name: 'Valkyrie', area: 'fortress', archetype: 'humanoid', hp: 2.5, speed: 1.6, gold: 3.2, spawn: 0.3, pack: [1, 2], radius: 12, material: 'feather', extra: 'valkyrieWing', unlock: 4_000, color: '#ffe8b0', shape: 'diamond', blurb: 'Dives from the battlements, spear first.', weak: ['decay', 'void'], resist: ['radiant', 'frost'] },
  { id: 'stormTitan', name: 'Storm Titan', area: 'fortress', archetype: 'elemental', hp: 7, speed: 0.5, gold: 8, spawn: 0.12, pack: [1, 1], radius: 19, material: 'thunder', extra: 'stormCore', unlock: 15_000, color: '#6a80c0', shape: 'hexagon', blurb: 'A thundercloud that learned to walk.', weak: ['acid', 'poison'], resist: ['arcane', 'frost', 'physical'] },
  { id: 'stormGolem', name: 'Storm Golem', area: 'fortress', archetype: 'construct', hp: 7, speed: 0.4, gold: 8, spawn: 0.03, pack: [1, 1], radius: 18, material: 'opal', drops: [{ material: 'stormstone', share: 0.25 }], unlock: 40_000, color: '#d8c8ff', shape: 'hexagon', blurb: 'A golem of cloud-stone and gems, crackling with the storm.', weak: ['acid', 'void'], resist: ['lightning', 'physical'] },

  // Meteor Field
  { id: 'meteorite', name: 'Meteorite', area: 'meteors', archetype: 'elemental', hp: 1, speed: 1.4, gold: 1.2, spawn: 1.4, pack: [3, 5], radius: 11, material: 'meteor', unlock: 0, color: '#c07048', shape: 'circle', blurb: 'A burning rock that never stopped falling.', weak: ['frost', 'physical'], resist: ['fire'] },
  { id: 'cometWisp', name: 'Comet Wisp', area: 'meteors', archetype: 'elemental', hp: 0.8, speed: 2, gold: 1.6, spawn: 0.7, pack: [3, 5], radius: 9, material: 'stardust', unlock: 120, color: '#9ad8ff', shape: 'ghost', blurb: 'A streak of ice and light with a long, bright tail.', weak: ['fire', 'void'], resist: ['frost', 'physical'] },
  { id: 'rockMite', name: 'Rock Mite', area: 'meteors', archetype: 'beast', hp: 2.2, speed: 1.2, gold: 2.6, spawn: 0.45, pack: [2, 4], radius: 11, material: 'meteor', extra: 'miteShell', unlock: 900, color: '#8a7a6a', shape: 'triangle', blurb: 'Burrows into asteroids and eats its way out.', weak: ['acid', 'radiant'], resist: ['physical', 'fire'] },
  { id: 'astralSentinel', name: 'Astral Sentinel', area: 'meteors', archetype: 'humanoid', hp: 4, speed: 0.8, gold: 4.8, spawn: 0.25, pack: [1, 2], radius: 14, material: 'stardust', extra: 'astralLens', unlock: 4_000, color: '#b8a8ff', shape: 'diamond', blurb: 'An ancient watcher, carved from starlight.', weak: ['void', 'decay'], resist: ['arcane', 'radiant'] },
  { id: 'starEater', name: 'Star Eater', area: 'meteors', archetype: 'dragon', hp: 8, speed: 0.9, gold: 9.5, spawn: 0.1, pack: [1, 1], radius: 19, material: 'stardust', extra: 'starFang', unlock: 15_000, color: '#5a3a9a', shape: 'hexagon', size: 'huge', blurb: 'Swallows falling stars whole. The way down to the Rift lies past it.', weak: ['radiant', 'frost'], resist: ['fire', 'physical', 'arcane'] },
  { id: 'meteorGolem', name: 'Meteor Golem', area: 'meteors', archetype: 'construct', hp: 6, speed: 0.45, gold: 7, spawn: 0.04, pack: [1, 1], radius: 18, material: 'starIron', drops: [{ material: 'adamantite', share: 0.25 }], unlock: 40_000, color: '#c08050', shape: 'square', blurb: 'A fallen star that picked itself up.', weak: ['frost', 'acid'], resist: ['physical', 'fire'] },

  // Void Rift
  { id: 'shadowSlime', name: 'Shadow Slime', area: 'rift', archetype: 'slime', hp: 1, speed: 1, gold: 1, spawn: 1.5, pack: [3, 5], radius: 11, material: 'shade', unlock: 0, color: '#7a5cc0', shape: 'circle', blurb: 'A slime made of the dark itself.', weak: ['radiant', 'acid'], resist: ['void'] },
  { id: 'horror', name: 'Void Horror', area: 'rift', archetype: 'demon', hp: 5, speed: 0.8, gold: 6, spawn: 0.25, pack: [1, 2], radius: 15, material: 'void', unlock: 120, color: '#ff5fd7', shape: 'hexagon', blurb: 'Rare, huge, and very rewarding.', weak: ['radiant', 'arcane'], resist: ['void', 'decay'] },
  { id: 'lich', name: 'Lich', area: 'rift', archetype: 'undead', hp: 2.5, speed: 1, gold: 3.5, spawn: 0.4, pack: [1, 3], radius: 12, material: 'soul', unlock: 900, color: '#6ff0e0', shape: 'ghost', blurb: 'An undead king hoarding souls.', weak: ['radiant', 'fire'], resist: ['decay', 'poison', 'frost'] },
  { id: 'shade', name: 'Shade', area: 'rift', archetype: 'undead', hp: 1.2, speed: 1.4, gold: 1.6, spawn: 0.7, pack: [3, 5], radius: 10, material: 'shade', extra: 'shadeWisp', unlock: 4_000, color: '#4a3a6a', shape: 'ghost', blurb: 'A shadow that forgot who cast it.', weak: ['radiant'], resist: ['physical', 'void'] },
  { id: 'watcher', name: 'Watcher', area: 'rift', archetype: 'monstrosity', hp: 2.5, speed: 0.8, gold: 3.2, spawn: 0.35, pack: [1, 2], radius: 13, material: 'void', extra: 'watcherLens', unlock: 15_000, color: '#c05ad0', shape: 'circle', blurb: 'One huge eye. It never blinks.', weak: ['radiant', 'acid'], resist: ['arcane', 'void'] },
  { id: 'darkKnight', name: 'Dark Knight', area: 'rift', archetype: 'humanoid', hp: 4, speed: 0.9, gold: 4.6, spawn: 0.25, pack: [1, 2], radius: 13, material: 'soul', extra: 'darkCrest', unlock: 40_000, color: '#3a2a4a', shape: 'square', blurb: 'Traded his soul for better armor.', weak: ['radiant', 'arcane'], resist: ['physical', 'decay'] },
  { id: 'succubus', name: 'Succubus', area: 'rift', archetype: 'demon', hp: 2, speed: 1.5, gold: 2.8, spawn: 0.4, pack: [1, 3], radius: 11, material: 'soul', extra: 'succubusHorn', unlock: 100_000, color: '#ff6ab0', shape: 'diamond', blurb: 'Charming. Deadly. Mostly deadly.', weak: ['radiant', 'frost'], resist: ['fire', 'arcane'] },
  { id: 'chimera', name: 'Chimera', area: 'rift', archetype: 'monstrosity', hp: 5, speed: 1.2, gold: 6, spawn: 0.18, pack: [1, 1], radius: 16, material: 'void', extra: 'chimeraMane', unlock: 250_000, color: '#c08a4a', shape: 'hexagon', blurb: 'Three heads, zero manners.', weak: ['frost', 'acid'], resist: ['fire', 'poison'] },
  { id: 'voidWyrm', name: 'Void Wyrm', area: 'rift', archetype: 'dragon', hp: 8, speed: 0.9, gold: 9.5, spawn: 0.1, pack: [1, 1], radius: 18, material: 'void', extra: 'voidScale', unlock: 600_000, color: '#8a3ae0', shape: 'hexagon', size: 'huge', blurb: 'Swims through the dark between stars.', weak: ['radiant'], resist: ['void', 'physical', 'frost'] },
  { id: 'behemoth', name: 'Behemoth', area: 'rift', archetype: 'beast', hp: 10, speed: 0.6, gold: 12, spawn: 0.08, pack: [1, 1], radius: 20, material: 'soul', extra: 'behemothHorn', unlock: 1_500_000, color: '#6a4a8a', shape: 'hexagon', size: 'large', blurb: 'The ground shakes when it walks.', weak: ['arcane', 'acid'], resist: ['physical', 'fire'] },
  { id: 'voidGolem', name: 'Void Golem', area: 'rift', archetype: 'construct', hp: 8, speed: 0.4, gold: 9, spawn: 0.03, pack: [1, 1], radius: 19, material: 'voidsteel', drops: [{ material: 'voidPrism', share: 1 }], unlock: 40_000, color: '#5a3a8a', shape: 'hexagon', blurb: 'Ore and gem from beyond the Rift, walking.', weak: ['radiant', 'acid'], resist: ['void', 'physical'] },
  // The Void Rift's Guardian: it only ever appears as the final Guardian.
  // Guardians: boss versions of each area's monsters, only ever met in its Guardian Challenge
  { id: 'kingSlime', name: 'King of Slimes', area: 'forest', archetype: 'slime', guardianOnly: true, hp: 1, speed: 0.6, gold: 1, spawn: 0, pack: [1, 1], radius: 20, material: 'royalSlime', unlock: Infinity, color: '#4ad04a', shape: 'circle', blurb: "The biggest, oldest slime in the forest, crowned in its own goo.", weak: ['fire', 'acid'], resist: ['poison'] },
  { id: 'pixieQueen', name: "Queen's Guard", area: 'glade', archetype: 'elemental', guardianOnly: true, hp: 1, speed: 0.6, gold: 1, spawn: 0, pack: [1, 1], radius: 16, material: 'regalEssence', unlock: Infinity, color: '#ff7ad8', shape: 'diamond', blurb: "The Pixie Queen's guard: the oldest toadstool in the Grove, grown big enough to walk, and it lets nothing past.", weak: ['void', 'decay'], resist: ['arcane', 'radiant'] },
  { id: 'skeletonKing', name: 'Undead Executioner', area: 'graveyard', archetype: 'undead', guardianOnly: true, hp: 1, speed: 0.6, gold: 1, spawn: 0, pack: [1, 1], radius: 17, material: 'calciumCrystal', unlock: Infinity, color: '#f0e8d0', shape: 'square', blurb: "A reaper bound to the Graveyard, drifting between the stones with its scythe, gathering what's owed.", weak: ['radiant', 'arcane'], resist: ['poison', 'decay', 'physical'] },
  { id: 'awokenLich', name: 'Awoken Lich', area: 'crypt', archetype: 'undead', guardianOnly: true, hp: 1, speed: 0.6, gold: 1, spawn: 0, pack: [1, 1], radius: 17, material: 'eldritchText', unlock: Infinity, color: '#8a5ac0', shape: 'hexagon', blurb: "The Crypt's oldest master, risen at last, and furious about it.", weak: ['radiant', 'physical'], resist: ['decay', 'void', 'frost'] },
  { id: 'beholdenWatcher', name: 'Beholden Watcher', area: 'depths', archetype: 'monstrosity', guardianOnly: true, hp: 1, speed: 0.6, gold: 1, spawn: 0, pack: [1, 1], radius: 22, material: 'everwatchingEye', unlock: Infinity, color: '#a07c88', shape: 'circle', blurb: "A great eye ringed with smaller ones. Every one of them is looking at you.", weak: ['radiant', 'lightning'], resist: ['arcane', 'void', 'physical'] },
  { id: 'demonLord', name: 'Demon Lord', area: 'caves', archetype: 'demon', guardianOnly: true, hp: 1, speed: 0.6, gold: 1, spawn: 0, pack: [1, 1], radius: 22, material: 'forsakenSoul', unlock: Infinity, color: '#c02a1a', shape: 'hexagon', blurb: "The master of the Ember Mines, wreathed in the souls it has taken.", weak: ['frost', 'radiant'], resist: ['fire', 'decay', 'physical'] },
  { id: 'koboldKing', name: 'Kobold King', area: 'mines', archetype: 'humanoid', guardianOnly: true, hp: 1, speed: 0.6, gold: 1, spawn: 0, pack: [1, 1], radius: 20, material: 'crownShards', unlock: Infinity, color: '#c0503a', shape: 'square', blurb: 'The kobolds\' king rides to war on a tusked boar, scythe-spear raised over the caverns he dug.', weak: ['fire', 'acid'], resist: ['physical', 'frost'] },
  { id: 'frostGargoyle', name: 'Frost Gargoyle', area: 'peaks', archetype: 'construct', guardianOnly: true, hp: 1, speed: 0.6, gold: 1, spawn: 0, pack: [1, 1], radius: 20, material: 'gargoyleHeart', unlock: Infinity, color: '#8fd0ff', shape: 'diamond', blurb: 'Carved to watch the high passes, frozen solid, and long since woken by the storm.', weak: ['radiant', 'arcane'], resist: ['physical'] },
  { id: 'timeEater', name: 'Time Eater', area: 'rift', archetype: 'demon', guardianOnly: true, winAt: 0.5, hp: 1, speed: 0.6, gold: 1, spawn: 0, pack: [1, 1], radius: 22, material: 'timeShard', unlock: Infinity, color: '#e0c060', shape: 'hexagon', blurb: 'It devours the hours of every world it finds. The Void Rift is its mouth. It cannot be killed, only driven back, and every timeline it swallows makes it stronger.', weak: ['radiant', 'arcane'], resist: ['void', 'decay', 'physical'] },
];

export const enemyDef = (id: EnemyId): EnemyDef => byId(ENEMIES, id);
/** An area's horde (Guardian-only monsters like the Time Eater aren't part of it). */
export const areaEnemies = (area: AreaId): EnemyDef[] => ENEMIES.filter((e) => e.area === area && !e.guardianOnly);

// ---- Regression: Memory Shards ----

/**
 * What one of a material is worth toward Memory Shards, in gold: its first area's gold per kill (the earliest area
 * with a monster that drops it), so a Void Prism counts for far more than a Green Slime.
 */
export const MATERIAL_WORTH: Record<MaterialId, number> = (() => {
  const out = {} as Record<MaterialId, number>;
  for (const m of MATERIALS) {
    const from = ENEMIES.filter((e) => e.material === m.id || e.drops?.some((d) => d.material === m.id)).map((e) => AREAS.findIndex((a) => a.id === e.area));
    out[m.id] = AREAS[from.length ? Math.min(...from) : 0].gold;
  }
  return out;
})();

/**
 * Memory Shards for a run's worth (gold earned this run + materials + what's invested in gear, all in gold):
 * floor(SHARD_SCALE × worth^SHARD_POWER). The small power keeps a run of twice the worth to about 15% more shards.
 * SHARD_SCALE puts the end of the paced first run near 130 (halved when the worth moved from gold on hand to gold
 * earned, which about doubled it).
 */
export const SHARD_POWER = 0.2;
export const SHARD_SCALE = 1e-4;
export const shardsFor = (worth: number): number => (worth > 0 ? Math.floor(SHARD_SCALE * worth ** SHARD_POWER) : 0);
/** What's invested in gear counts this many times over, so the time spent on it pays off in shards. */
export const GEAR_WORTH_WEIGHT = 25;

/** The Memory Shard's icon. */
export const SHARD_ICON = 'resources3/097';

/** What Regression Tree nodes multiply. Costs below 1 make things cheaper. */
export type RegKind = 'gold' | 'trainCost' | 'enemyHp' | 'offline' | 'spawn' | 'drops' | 'damage' | 'energy' | 'recruitCost' | 'empowerCost' | 'shards' | 'station';

/** A Regression Tree node: bought once, for one big leap. */
export interface RegNode {
  id: string;
  name: string;
  /** Its pixel icon (a key into public/icons). */
  icon: string;
  /** What it does, in words. */
  desc: string;
  /** Where it sits on the web: rings out from the centre (fractions allowed), and the angle in degrees (−90 is up). */
  ring: number;
  angle: number;
  /** Memory Shards to buy it. */
  cost: number;
  /** An Unbound area node: the area it makes Unbound (its icon is the area's own material). */
  area?: AreaId;
  /** Another node that must be owned first (each Unbound area needs the one before it). */
  needs?: string;
  /** Multipliers it applies. */
  mult?: Partial<Record<RegKind, number>>;
  /** Gold you start each run with. */
  startGold?: number;
  /** A switch rather than a number. */
  flag?: 'bossRush' | 'autoEmpower' | 'keepHunters' | 'autoUnlock' | 'autoTrain' | 'keepEmpower' | 'callToArms' | 'freeReroll' | 'oldHaunts' | 'impendingDoom' | 'daydreams' | 'fullStation' | 'autoForge' | 'betterRolls' | 'itemPrestige' | 'familiarFaces' | 'oldRivals' | 'enhancedMods' | 'ultimateMods' | 'goldenOdds1' | 'goldenOdds2' | 'moreChoices1' | 'moreChoices2' | 'fullSalvage' | 'keepExpert' | 'potionPotion' | 'masterwork' | 'keepEmpowerMore' | 'reflex' | 'limitlessOffline' | 'divine1' | 'divine2' | 'divine3';
  /** Shown but not for sale yet. */
  soon?: boolean;
}

/**
 * The Regression Tree, a spider web bought with Memory Shards: Stabilize in the centre, six spokes running out
 * (gold, training, offline gains, spawns, drops, power), threads between neighbouring spokes, an outer ring, and
 * the Unbound Timeline beyond it. Every node is bought once and is a big leap on its own. A node can be bought once
 * a node it's linked to is owned (the centre needs nothing). Costs and values are placeholders until the pacing sim
 * tunes them.
 */
const SPOKES = [-90, -30, 30, 90, 150, 210];
/** The Unbound areas in order, clockwise round the clock face (each needs the one before it). */
const UNBOUND_ORDER: AreaId[] = ['forest', 'glade', 'graveyard', 'crypt', 'depths', 'caves', 'mines', 'peaks', 'cliffs', 'fortress', 'meteors', 'rift'];
/** How far out the Unbound areas sit (in rings), and the inner and outer edges of the band their nodes zigzag across. */
const UNBOUND_RING = 6.5;
const UNBOUND_IN = 5.5;
const UNBOUND_OUT = 7.5;
/** The ring past the Unbound band, where a cluster's hub can have a node jutting outward. */
const UNBOUND_FAR = 8.75;
/**
 * Nodes between one Unbound area and the next, where they sit in the 30° to it, and how far out: an inner and an
 * outer pair by each area, and a hub in the middle on the areas' own ring (see REGRESSION_LINKS for how they join).
 */
const UNBOUND_BETWEEN = 5;
const UNBOUND_STEPS = [7.5, 7.5, 15, 22.5, 22.5];
const UNBOUND_RINGS = [UNBOUND_IN, UNBOUND_OUT, UNBOUND_RING, UNBOUND_IN, UNBOUND_OUT];
/** Which of the nodes between two areas is the hub (1-based, as in their ids `ring-<area>-<j>`). */
const UNBOUND_HUB = 3;
/** Shards for the Unbound Woods, the ring's first node (bought about Regression 8). */
export const UNBOUND_BASE_COST = 1_000_000;
/**
 * Past the Unbound Woods the ring is paced by play time rather than by Regressions: a typical player spends about
 * 14 days in the Unbound Woods before the Unbound Fey Grove, about 17 there, about 20 in the Graveyard, and about 2
 * more in each area after.
 * Each area's six nodes (its five between-nodes, then the next area) start at its base price and climb a
 * little a node, by its UNBOUND_AREA_IN_STEPS (steeper where the area's nodes lift the shards a run pays steeply,
 * as the Woods' Unbound Bounty and Echoes of Eternity do; almost flat where they barely lift it, as in the Ember
 * Mines), ×UNBOUND_IN_STEP for areas not yet measured. Each area's base sits a little above what a day's farming there
 * pays as you arrive (a run's shards grow only with the fifth root of its gold, so a price much above that takes
 * many days, and how much more each area pays than the last shrinks as the ring goes on), measured area by area
 * with the pacing sim; past the last one measured, each area's base is ×UNBOUND_LATER_STEP the last.
 */
// ×1.05 after the Ascended Hunters' second slots: the Unbound Woods re-measured 1.26× faster (6.7 → 5.3 days), and
// a run's shards grow with about the fifth root of its length (1.26^0.2 ≈ 1.05), applied to every area alike.
// The Venom Caverns measured 5.8 days at 8.3B (target 14-15); 2.5× the time is about 2.5^0.2 ≈ ×1.2 on its prices.
// Re-measured on the Regression chain after the first run's retune: the Unbound Fey Grove ×1.3 (a run there paid about
// 30% more shards than when it was measured, and went in 3.5 days; now 6.7, target 7-8), the Unbound Graveyard ×0.82
// (a run there pays about 15% fewer: 42M by its third day, against 52M by 3.6 days; 10.9 days at ×0.86, target 8-10),
// the rest as measured before. The Unbound Depths went in 7.4 days at ×1.1 a node (target 10-11): its nodes now climb
// ×1.18 a node, so each run there needs a little longer before its next node.
// The Unbound Ember Mines went in 9.5 days at 3.36B (six runs of 1.6 days; target 12-13): ×1.1 on its base, so each
// run there farms to about its second day. Re-measured at 3.7B: still 9.7 days (1.79 + five runs of 1.58), each run
// paying about 3.95B by day 1.6 and gaining about 0.7B a day; ×1.15 (4.25B, the Unbound Venom Caverns about 4.9B) so
// each run there needs to farm to about day 2.1.
// Targets from Dec 1: the Woods about 14 days, the Fey Grove about 17, the Graveyard about 20 (as it measured, 20.7),
// then each area about 2 days longer than the last (the Crypt 22 ... the Void Rift 38): about 320 days round the ring.
// Set on a run-by-run model of the Dec 1 chain: each run's shards as a 2-day run
// (×(t/2)^0.2 for a run of t days), stepping up as the bot buys the nodes that lift them, runs ending at day 2 or, once
// the next node is in reach, from about day 1.7. Measured steps: in the Woods 1.37M a run, then Unbound Bounty ×1.61,
// Timeless Dreams ×1.31, Wider Horizons ×1.03, Echoes of Eternity ×1.41, Deep Recall ×1.05; the Fey Grove ×2.68 on
// arrival, about flat after (Timeless Edge ×1.07); the Graveyard ×1.9 on arrival, then Unbound Bounty II ×1.53,
// Timeless Dreams II ×1.15, Masterwork ×1.2, Echoes of Eternity II ×1.25. The model gives the chain's own 23.6, 21.6
// and 21.6 days at the old prices (measured 23.8, 21.7 and 20.7). Past the Graveyard little is measured yet: each
// area's shards per run on arrival ×2.98 for the Crypt (measured, Dec 1 run 50: 193M a run against the Graveyard's
// last 65M) and ×2.5 for the rest (the mean of the three measured: the Fey Grove ×2.68, the Graveyard ×1.9, the Crypt
// ×2.98), and each node as its kind did before (Bounty ×1.55, Dreams ×1.2, Echoes ×1.3, Deep Recall ×1.02, Timeless
// Edge ×1.07). Each area's base and its climb a node are picked together so the nodes come evenly through the
// stretch (a node every 2-4 days early on, 4-6 late, as runs run about 2 days), from the middle of the range of
// prices that land on its target, so a price a few percent off moves it by a run at most. Those later prices hang on
// the ×2.5: at ×2.3 a run the Void Rift would take about 76 days, at ×2.7 every area about 22, so the pacing chain
// should check them as it reaches each area.
// Dec 16 chain (Regressions 2 and 3 lengthened by UNSTEADY_MASTERY): runs in the Unbound Woods ended after 0.6 to 2
// days, paying 1.4M to 3.5M each, and the Woods went in 10.1 days at 1.38M (target 14): ×1.38 on its base. The Fey
// Grove went in 15.2 days at 11.2M (target 17): ×1.12. Then, at those prices, the Fey Grove 17.2 days, the Graveyard
// 20.7 and the Crypt 23.2 (targets 17, 20, 22), but buying the Depths lifted a run's shards only ×1.5 (200M to 300M),
// not the ×2.5 the later prices assumed, so its nodes (9B in all) would take some 50 days: ×0.5 on the Depths and every
// area after. At ×0.5 the Depths went in 17.4 days (target 24), its run's shards climbing 290M to 900M, and buying the
// Ember Mines lifted them to about 2B, paying its first three nodes in four runs: ×1.4 on the Depths and every area
// after (×0.7 of the old prices). At ×1.4 the Depths went in 29.6 days (14 runs, all but one of 2-3 days; target 24),
// its run's shards climbing 290M to 1.1B: ×0.8 on the Depths' own nodes (its base 560M to 450M), the areas after as they were.
// At 450M it went in 21 days (11 runs): 490M, between the two (23.2 days).
// The Ember Mines at 3.2B was heading for about 33.6 days (target 26): its nodes barely lift a run's ~2B shards, so its
// time follows its prices: ×0.77 (3.2B to 2.5B). At 2.5B it went in 28.3 days (12 runs): kept.
// Buying the Venom Caverns lifted a run's shards only to about 4B (2 to 4 days a run), so its nodes at 13.3B (116B in
// all) were heading for some 70 days (target 28): ×0.39 on its own nodes (13.3B to 5.2B), the areas after as they were.
// At 5.2B its nodes lifted a run's shards 5B to 10B and it went in 17 days (8 runs; target 28): 8.4B, between the two.
// Frost Peaks at 66B: a run made a flat 28B (3 days) and its first two nodes took 18 days, heading for some 57 (target
// 30): 37B, which took 29.4 days.
// Buying the Ascendant Steps doubled a run's shards to some 58B (3 days), so its nodes at 245B (2.1T in all) were
// heading for about 110 days (target 32): 90B. Its nodes lifted a run's shards 62B to 140B, so at 90B it was heading
// for 24 days: 120B.
// Cloud Fortress: a first run in it brings some 306B shards (day 2), so its nodes started at 620B, not 1.19T;
// runs there then paid about 136B a day, so its nodes and the Meteor Field (5.5T in all) were heading for about 40 days (target 34): 540B.
// At 540B its nodes barely lifted a run's shards (some 140B a day throughout) and it went in 36.7 days (12 runs), with
// 390B left over; the Meteor Field was in reach by about 33.7: kept.
// The Meteor Field: a first run in it brings some 870B shards (day 4, ×1.7 the Cloud Fortress), so its nodes at 4.2T (47T
// in all) were heading for well over 100 days (target 36), even with Unbound Bounty and Echoes of Eternity lifting a
// run as they did before (about ×1.75 and ×1.6): 1.4T, for about 36.
// Simulated from there: 24 days in, with three of its nodes bought, the Meteor Field was heading for 40 to 42 days (target 36), its
// last nodes the slow part. Each is now ×1.125 the one before, not ×1.2 (13.3T in all, not 15.9T): about 36.
// It went in 38.3 days, having paid about 0.5T over those prices for its first four nodes: kept.
// The Void Rift: a first run in it brings some 6T shards by day 3.6 (×2 the Meteor Field's last), so its nodes at
// 26.6T were heading for well over 100 days (target 38). Full Circle, its third, lifts a run some ×5 (gold ×100,
// damage ×5, shards ×2), so the nodes climb steeply to give the ones after it their share: 7.5T, ×1.5 a node.
// They went in 29.7 days at that, and in 31.5 at 9T: the first three took some 24 of them, the last three under 8. At
// ×1.8 a node from 7.4T the first three cost much the same and the last three take about 13: 37 days, simulated.
export const UNBOUND_AREA_BASES = [
  1_900_000, 12_500_000, 41_000_000, 290_000_000, 490_000_000, 2_500_000_000, 8_400_000_000, 37_000_000_000,
  120_000_000_000, 540_000_000_000, 1_400_000_000_000, 7_400_000_000_000,
];
export const UNBOUND_AREA_IN_STEPS = [1.2, 1.1, 1.1, 1.05, 1.25, 1.075, 1.15, 1.1, 1.15, 1.1, 1.125, 1.8];
export const UNBOUND_IN_STEP = 1.1;
export const UNBOUND_LATER_STEP = 1.8;
const unboundAreaBase = (area: number): number =>
  area < UNBOUND_AREA_BASES.length ? UNBOUND_AREA_BASES[area] : UNBOUND_AREA_BASES[UNBOUND_AREA_BASES.length - 1] * UNBOUND_LATER_STEP ** (area - UNBOUND_AREA_BASES.length + 1);
/** Shards for the k-th node round the ring (the Woods is 0), to two significant figures. */
const unboundCost = (k: number): number => {
  const area = Math.floor((k - 1) / (UNBOUND_BETWEEN + 1));
  const j = (k - 1) % (UNBOUND_BETWEEN + 1);
  const v = k === 0 ? UNBOUND_BASE_COST : unboundAreaBase(area) * (UNBOUND_AREA_IN_STEPS[area] ?? UNBOUND_IN_STEP) ** j;
  const p = 10 ** (Math.floor(Math.log10(v)) - 1);
  return Math.round(v / p) * p;
};
/** The nodes between Unbound areas, in order round the ring: what each one does. */
/**
 * Each Unbound cluster's own node, the first past its area (beside it, on the inner ring): a switch that changes the
 * game a little and makes it easier, rather than a multiplier. Clusters without one yet take a perk in its place.
 */
export const AUTO_UNLOCK_SHARE = 0.2;
/** Eager Trainer: Hunters train themselves while a session costs at most this share of your gold. */
export const AUTO_TRAIN_SHARE = 0.05;
/** Ancestral Memory: the share of each monster's Empower sessions kept through a Regression. */
export const KEEP_EMPOWER_SHARE = 0.25;
/** Ancestral Memory keeps KEEP_EMPOWER_SHARE of each monster's Empower; its deeper node past the Forbidden Crypt, this. */
export const KEEP_EMPOWER_MORE = 0.5;
/** Reflex: with a tap ability that has no cooldown (or none at all), it fires this often. */
export const REFLEX_IDLE_SEC = 1;
/**
 * Limitless Slumber: no offline cap. Past your cap, time away counts for less and less, down to LIMITLESS_FLOOR of
 * full at twice the cap (36 hours to 72 with every potion), and that share after.
 */
export const LIMITLESS_FLOOR = 0.25;
/** Old Rivals: the share of its usual kills a Guardian Challenge needs to open. */
export const OLD_RIVALS_SHARE = 0.5;
/**
 * Time not yet steady: in the second and third Regressions (regression.runs 2 and 3), every Original Guardian
 * Challenge needs this many times its usual kills (x5.5 and x7, measured on the paced chain), so those runs last about 15 and 10 days (the levels gained in the
 * first Regression run and the damage nodes bought after it otherwise end them in about 5). Normal from the fourth.
 */
export const UNSTEADY_MASTERY: Record<number, number> = { 2: 5.5, 3: 7 };
/** Old Haunts: the areas every run starts with open. */
export const OLD_HAUNTS: AreaId[] = ['forest', 'glade', 'graveyard'];
/** Impending Doom: Guardians (but the Time Eater) have this many times the health, and drop this many times the gold and materials. */
export const DOOM_MULT = 3;
/** Auto Forge: equipped gear stars itself up while a star costs at most this share of your gold. */
export const AUTO_FORGE_SHARE = 0.1;
/** Second Station: Hunters stationed away from you deal this much more damage (its offline hours went to Potion Potion). */
export const SECOND_STATION_DAMAGE = 0.5;
const UNBOUND_UNIQUES: Array<Pick<RegNode, 'name' | 'icon' | 'desc' | 'flag'> | undefined> = [
  // Past the Unbound Wandering Woods.
  { name: 'Kindred Spirits', icon: 'rpg-items/300', desc: "Every Guild Hunter you've ever recruited stays recruited through every Regression (and is recruited again at the next one if they weren't this run).", flag: 'keepHunters' },
  // Past the Unbound Fey Grove: with Perpetual Growth, monsters grow on their own.
  { name: 'Wild Awakening', icon: 'resources1/074', desc: `Monsters unlock themselves (cheapest first) whenever unlocking one costs at most ${AUTO_UNLOCK_SHARE * 100}% of your gold. With Perpetual Growth, every monster grows on its own.`, flag: 'autoUnlock' },
  // Restless Graveyard.
  { name: 'Eager Trainer', icon: 'rpg-items/003', desc: `Your Hunters train themselves (cheapest session first) whenever a session costs at most ${AUTO_TRAIN_SHARE * 100}% of your gold.`, flag: 'autoTrain' },
  // Forbidden Crypt.
  { name: 'Ancestral Memory', icon: 'resources1/042', desc: `Monsters keep ${KEEP_EMPOWER_SHARE * 100}% of their Empower sessions through every Regression.`, flag: 'keepEmpower' },
  // Shadowy Depths.
  { name: 'Call to Arms', icon: 'resources1/099', desc: `Energy that would go to waste calls in a fight: while your energy is full, the current area's swarm starts by itself whenever it's ready. While you're away, it saves you one free swarm instead, then waits ${IDLE_ENERGY_HOLD / 60} minutes after you come back.`, flag: 'callToArms' },
  // Ember Mines.
  { name: 'Enhanced Forging', icon: 'rpg-items/264', desc: 'Every other Refine or Enchant roll on a piece is free: each roll you pay for earns the next one.', flag: 'freeReroll' },
  // Venom Caverns.
  { name: 'Old Haunts', icon: 'things/010', desc: 'Every run starts with the Wandering Woods, the Fey Grove and the Restless Graveyard open.', flag: 'oldHaunts' },
  // Frost Peaks.
  { name: 'Impending Doom', icon: 'rpg-items/319', desc: `Every Guardian but the Time Eater has ×${DOOM_MULT} health, and drops ×${DOOM_MULT} the gold and materials.`, flag: 'impendingDoom' },
  // Ascendant Steps.
  { name: 'Daydreams', icon: 'wands-books/087', desc: `Energy that would go to waste dreams up a minigame: while your energy is full, it spends a play on a random minigame you have, filling its buff as if played at par. While you're away, it saves you one free play instead, then waits ${IDLE_ENERGY_HOLD / 60} minutes after you come back.`, flag: 'daydreams' },
  // Cloud Fortress.
  { name: 'Second Station', icon: 'rpg-items/300', desc: `Hunters stationed away from you deal +${SECOND_STATION_DAMAGE * 100}% damage.`, flag: 'fullStation' },
  // Meteor Field.
  { name: 'Auto Forge', icon: 'things/004', desc: `Gear your Hunters wear stars itself up (cheapest first) whenever a star costs at most ${AUTO_FORGE_SHARE * 100}% of your gold and you have its materials.`, flag: 'autoForge' },
  // Void Rift: the first of the finale's nodes.
  { name: 'Timeless Arsenal', icon: 'rpg-items/310', desc: 'Every Refine and Enchant roll is rolled twice, keeping the better (on top of any other extra tries).', flag: 'betterRolls' },
];
/**
 * Nodes jutting outward from the middle node (the hub) of the cluster past an Unbound area, on a ring of their own
 * past the Unbound band (one per cluster, its id `ring-<i>-<hub>-out`, priced as that hub). They add to the ring;
 * none takes an existing node's place.
 */
type Outward = Pick<RegNode, 'name' | 'icon' | 'desc' | 'flag'>;
const UNBOUND_OUTWARD: Array<Outward | undefined> = [];
// Past the Unbound Woods, and directly across past the Unbound Venom Caverns: more choices per roll.
UNBOUND_OUTWARD[UNBOUND_ORDER.indexOf('forest')] = {
  name: 'Wider Horizons',
  icon: 'wands-books/052',
  desc: 'Every Refine and Enchant roll offers one more choice to pick from: 3 instead of 2.',
  flag: 'moreChoices1',
};
// Divine Modifications: opened past the Unbound Fey Grove, likelier past the Ember Mines and the Cloud Fortress.
UNBOUND_OUTWARD[UNBOUND_ORDER.indexOf('glade')] = {
  name: 'Divine Modification',
  icon: 'rpg-items/280',
  desc: `Refines and Enchants can roll a Divine Modification (1 in ${DIVINE_ODDS[0].toLocaleString('en-US')} rolls): each kind of gear's own ultimate ability, which freezes time and wipes out the field: every hour on Very Rare gear, down to every 15 minutes on Exalted.`,
  flag: 'divine1',
};
UNBOUND_OUTWARD[UNBOUND_ORDER.indexOf('caves')] = {
  name: 'Divine Favor',
  icon: 'rpg-items/281',
  desc: `Divine Modifications roll more often: 1 in ${DIVINE_ODDS[1].toLocaleString('en-US')} rolls.`,
  flag: 'divine2',
};
UNBOUND_OUTWARD[UNBOUND_ORDER.indexOf('fortress')] = {
  name: 'Divine Grace',
  icon: 'rpg-items/278',
  desc: `Divine Modifications roll more often still: 1 in ${DIVINE_ODDS[2].toLocaleString('en-US')} rolls.`,
  flag: 'divine3',
};
UNBOUND_OUTWARD[UNBOUND_ORDER.indexOf('graveyard')] = {
  name: 'Masterwork',
  icon: 'rpg-items/276',
  desc: 'Every piece of gear you craft starts at 2★ (the free star isn\'t returned by salvaging).',
  flag: 'masterwork',
};
UNBOUND_OUTWARD[UNBOUND_ORDER.indexOf('crypt')] = {
  name: 'Deep Memory',
  icon: 'resources1/043',
  desc: `Monsters keep ${KEEP_EMPOWER_MORE * 100}% of their Empower sessions through every Regression (instead of Ancestral Memory's ${KEEP_EMPOWER_SHARE * 100}%).`,
  flag: 'keepEmpowerMore',
};
UNBOUND_OUTWARD[UNBOUND_ORDER.indexOf('depths')] = {
  name: 'Reflex',
  icon: 'rpg-items/272',
  desc: 'Your tap ability casts itself: whenever its cooldown is ready (every second, for one without a cooldown), it goes off on the thickest crowd.',
  flag: 'reflex',
};
UNBOUND_OUTWARD[UNBOUND_ORDER.indexOf('meteors')] = {
  name: 'Limitless Slumber',
  icon: 'wands-books/057',
  desc: `No cap on offline time. Past your cap it counts for less and less, from full down to ${LIMITLESS_FLOOR * 100}% at twice the cap (36 hours to 72 with every Energy Potion), and ${LIMITLESS_FLOOR * 100}% after that.`,
  flag: 'limitlessOffline',
};
UNBOUND_OUTWARD[UNBOUND_ORDER.indexOf('rift')] = {
  name: 'Boss Rush',
  icon: 'rpg-items/275',
  desc: 'Opens Boss Rush, at the bottom of the Events: Time Attack (all twelve Guardians in a row, each as strong as the Bound Time Eater, against the clock), Guardian Assault (a new Guardian every 15 seconds, whether or not the last one has fallen) and Tag Team (two Guardians at once).',
  flag: 'bossRush',
};
UNBOUND_OUTWARD[UNBOUND_ORDER.indexOf('mines')] = {
  name: 'Endless Possibilities',
  icon: 'wands-books/060',
  desc: 'Every Refine and Enchant roll offers one more choice still: 4 with Wider Horizons.',
  flag: 'moreChoices2',
};
UNBOUND_OUTWARD[UNBOUND_ORDER.indexOf('peaks')] = {
  name: 'Gilded Horde',
  icon: 'things/059',
  desc: `Gold monsters come more often still: 1 in ${GOLDEN_ODDS_NODES[1].toLocaleString('en-US')} monsters instead of 1 in ${GOLDEN_ODDS_NODES[0].toLocaleString('en-US')} (with Glint of Gold), before Empower and Lenses.`,
  flag: 'goldenOdds2',
};
UNBOUND_OUTWARD[UNBOUND_ORDER.indexOf('cliffs')] = {
  name: 'Ultimate Modification',
  icon: 'rpg-items/316',
  desc: 'Refines and Enchants can roll one rarity higher still: on top of Enhanced Modification, two rarities above their gear, so a Legendary piece can roll as high as a Relic. The chance of a perfect roll stays the same, and a perfect roll lands on the new ceiling.',
  flag: 'ultimateMods',
};
const UNBOUND_PERKS: Array<Pick<RegNode, 'name' | 'icon' | 'desc' | 'mult' | 'flag'>> = [
  { name: 'Unbound Bounty', icon: 'things/008', desc: 'Gold from monsters ×10.', mult: { gold: 10 } },
  { name: 'Timeless Dreams', icon: 'wands-books/087', desc: 'Offline gains ×5.', mult: { offline: 5 } },
  { name: 'Deep Recall', icon: 'things/012', desc: 'Material drop chance ×5.', mult: { drops: 5 } },
  { name: 'Echoes of Eternity', icon: SHARD_ICON, desc: 'Memory Shards from every Regression ×1.5.', mult: { shards: 1.5 } },
  { name: 'Horde Eternal', icon: 'resources1/099', desc: 'Monsters spawn ×1.5 as often.', mult: { spawn: 1.5 } },
  { name: 'Timeless Edge', icon: 'rpg-items/319', desc: 'Damage for every Hunter ×2.', mult: { damage: 2 } },
  { name: 'Effortless Growth', icon: 'rpg-items/003', desc: 'Training costs ÷5.', mult: { trainCost: 0.2 } },
  { name: 'Beast Lore', icon: 'resources1/042', desc: 'Empowering monsters costs ÷10.', mult: { empowerCost: 0.1 } },
];
/** The ring's last five nodes, past the Void Rift (the middle one its hub): in the order of UNBOUND_STEPS. */
const UNBOUND_FINALE: Array<Pick<RegNode, 'name' | 'icon' | 'desc' | 'mult' | 'flag'>> = [
  // The first place goes to the Void Rift cluster's own node, Timeless Arsenal (UNBOUND_UNIQUES); Endless Bounty's
  // gold ×100 moved into Full Circle. This entry only holds the place.
  { name: 'Endless Bounty', icon: 'things/001', desc: 'Gold from monsters ×100.', mult: { gold: 100 } },
  { name: 'Perfect Recall', icon: 'things/019', desc: 'Material drop chance ×10.', mult: { drops: 10 } },
  { name: 'Full Circle', icon: 'rpg-items/310', desc: 'Damage for every Hunter ×5, gold from monsters ×100, and Memory Shards from every Regression ×2.', mult: { damage: 5, gold: 100, shards: 2 } },
  { name: 'Eternal Slumber', icon: 'rpg-items/293', desc: 'Offline gains ×10.', mult: { offline: 10 } },
  { name: 'Teeming Eternity', icon: 'resources1/089', desc: 'Monsters spawn ×2 as often.', mult: { spawn: 2 } },
];
const ROMAN = ['', ' II', ' III', ' IV', ' V', ' VI', ' VII'];
/**
 * The Unbound ring: the twelve Unbound areas where the hours sit on a clock (the Woods at 12, the Grove at 1, ...
 * the Void Rift at 11), round the inner web, with UNBOUND_BETWEEN nodes between each area and the next: an inner and
 * an outer node by each area and a hub in the middle. From an area you can take either node beside it or go straight
 * for the hub, which opens all four and the next area, so there's no one order to buy them in. Prices rise round the
 * ring (the order they're listed in), so every area is a jump in gold and time.
 */
function unboundRing(): RegNode[] {
  const out: RegNode[] = [];
  let perk = 0;
  const seen = new Map<string, number>();
  UNBOUND_ORDER.forEach((area, i) => {
    const angle = -90 + 30 * i;
    const name = AREAS.find((a) => a.id === area)!.name;
    out.push({
      id: `unbound-${area}`,
      name: area === 'rift' ? `Bound ${name}` : `Unbound ${name}`,
      icon: SHARD_ICON,
      desc:
        i === 0
          ? `Opens the Unbound timeline: the ${name} becomes Unbound, taking the Woods' place from the first day of every run, as strong as an area past the Void Rift (area 13) and far richer. Its monsters, materials and gear are Unbound (an iridescent border), and Unbound gear and materials last through every Regression.`
          : area === 'rift'
            ? `The ${name} becomes Bound, the only area that does: the rift the Time Eater escapes through is sealed, so it can't get away (it can be slain for good). It takes its place in every run, a step stronger and richer than the Unbound area before it (area ${13 + i}), with Unbound materials and gear, and its colours turned inside out.`
            : `The ${name} becomes Unbound: it takes its place in every run, a step stronger and richer than the Unbound area before it (area ${13 + i}), with Unbound monsters, materials and gear.`,
      ring: UNBOUND_RING,
      angle,
      cost: unboundCost(i * (UNBOUND_BETWEEN + 1)),
      area,
      // The Woods need Item Prestige (Unbound gear is made for Prestiging); each area after, the one before it.
      needs: i > 0 ? `unbound-${UNBOUND_ORDER[i - 1]}` : 'itemPrestige',
    });
    if (i === UNBOUND_ORDER.length - 1) {
      // Past the Void Rift, closing the gap round to the Woods: the ring's final nodes, the strongest of them all.
      UNBOUND_FINALE.forEach((f, k) => {
        const j = k + 1;
        const p = (j === 1 && UNBOUND_UNIQUES[i]) || f;
        out.push({...p, id: `ring-${i}-${j}`, ring: UNBOUND_RINGS[k], angle: angle + UNBOUND_STEPS[k], cost: unboundCost(i * (UNBOUND_BETWEEN + 1) + j) });
      });
      // Boss Rush, jutting outward from the finale's middle node.
      const rush = UNBOUND_OUTWARD[i];
      if (rush) out.push({...rush, id: `ring-${i}-${UNBOUND_HUB}-out`, ring: UNBOUND_FAR, angle: angle + UNBOUND_STEPS[UNBOUND_HUB - 1], cost: unboundCost(i * (UNBOUND_BETWEEN + 1) + UNBOUND_HUB) });
      return;
    }
    for (let j = 1; j <= UNBOUND_BETWEEN; j++) {
      // The cluster's own node first, if it has one.
      const unique = j === 1 ? UNBOUND_UNIQUES[i] : undefined;
      if (unique) {
        out.push({...unique, id: `ring-${i}-${j}`, ring: UNBOUND_RINGS[j - 1], angle: angle + UNBOUND_STEPS[j - 1], cost: unboundCost(i * (UNBOUND_BETWEEN + 1) + j) });
        continue;
      }
      // Perks come round again as the ring goes on (II, III...), all but the switches, which come once.
      let p = UNBOUND_PERKS[perk++ % UNBOUND_PERKS.length];
      while (p.flag && seen.has(p.name)) p = UNBOUND_PERKS[perk++ % UNBOUND_PERKS.length];
      const n = seen.get(p.name) ?? 0;
      seen.set(p.name, n + 1);
      out.push({
       ...p,
        id: `ring-${i}-${j}`,
        name: p.name + ROMAN[n],
        ring: UNBOUND_RINGS[j - 1],
        angle: angle + UNBOUND_STEPS[j - 1],
        cost: unboundCost(i * (UNBOUND_BETWEEN + 1) + j),
      });
    }
    // A node jutting outward from the hub, if this cluster has one: priced as the hub.
    const outward = UNBOUND_OUTWARD[i];
    if (outward) out.push({...outward, id: `ring-${i}-${UNBOUND_HUB}-out`, ring: UNBOUND_FAR, angle: angle + UNBOUND_STEPS[UNBOUND_HUB - 1], cost: unboundCost(i * (UNBOUND_BETWEEN + 1) + UNBOUND_HUB) });
  });
  return out;
}

/** The fourth ring (new nodes that change how the game works), and the rings the web draws. */
export const FOURTH_RING = 4.25;
export const REGRESSION_RINGS = [1, 2, 3, FOURTH_RING, UNBOUND_RING];
/** Potion Potion: priced as the outer ring's last nodes before the Unbound Woods. */
export const POTION_POTION_COST = 600_000;
/** A fourth-ring node's price: that of the middle node (the hub) of an Unbound area's cluster. */
const fourthRingCost = (area: AreaId): number => unboundCost(UNBOUND_ORDER.indexOf(area) * (UNBOUND_BETWEEN + 1) + UNBOUND_HUB);
/** Shards for an outer-ring node, and for Golden Age, the one that opens it. */
export const OUTER_COST = 300_000;
/**
 * The second ring's later nodes: the spokes and threads a paced run reaches after Midas Echo, Veteran Strikes,
 * Bestial Memory and Echoing Memories, priced so the Regression that buys Golden Age takes only a few of them.
 */
export const SPOKE2_LATE = 4_500;
export const THREAD2_LATE = 3_600;
export const AUTO_EMPOWER_COST = 1_800;
export const OUTER_GATE_COST = 20_000;

const spoke = (i: number, ring: number, id: string, name: string, icon: string, desc: string, cost: number, mult: Partial<Record<RegKind, number>>): RegNode => ({
  id, name, icon, desc, ring, angle: SPOKES[i], cost, mult,
});
export const REGRESSION_TREE: RegNode[] = [
  // The centre only opens the web: Golden Memory, Muscle Memory and Altered Evolution join it (STABILIZE_OPENS), and
  // each node of the first ring joins its neighbours, so the other three open from those.
  { id: 'stabilize', name: 'Stabilize', icon: 'rpg-items/261', desc: 'Your grip on time steadies: it opens Golden Memory, Muscle Memory and Altered Evolution.', ring: 0, angle: 0, cost: 1 },
  // The first ring: one node per spoke.
  spoke(0, 1, 'goldenMemory', 'Golden Memory', 'things/003', 'Gold from monsters ×100.', 50, { gold: 100 }),
  // Muscle Memory starts the training curve over (in effect): about 5 to 7 levels over the first run after a
  // Regression (the first paced run gained 2 at ÷50, each level near 63 costing about 4.3× the last).
  spoke(2, 1, 'muscleMemory', 'Muscle Memory', 'rpg-items/001', 'Training costs ÷10,000.', 50, { trainCost: 1e-4 }),
  spoke(1, 1, 'dreamHunt', 'Dream Hunt', 'wands-books/087', 'Offline gains ×8.', 75, { offline: 8 }),
  // Altered Evolution (Teeming Wilds, keeping its id for saves): more monsters, and dearer Empowering, so Golden
  // Memory's gold doesn't max the monsters at once (measured on the first paced run, ×2 has each area's monsters
  // affordable to max, on average, by the end of the area after).
  spoke(4, 1, 'teemingWilds', 'Altered Evolution', 'resources1/074', 'Monsters spawn ×2.5 as often, and Empowering them costs ×2.', 50, { spawn: 2.5, empowerCost: 2 }),
  spoke(3, 1, 'keenRecall', 'Keen Recall', 'things/005', 'Material drop chance ×5.', 75, { drops: 5 }),
  spoke(5, 1, 'honedInstinct', 'Honed Instinct', 'rpg-items/297', 'Damage for every Hunter ×2.', 75, { damage: 2 }),
  // The second ring: the spokes go on...
  spoke(0, 2, 'midasEcho', 'Midas Echo', 'things/004', 'Gold from monsters ×1,000.', 400, { gold: 1000 }),
  // Item Prestige came in from the outer ring (and Second Nature went out to take its place there), so gear starts
  // earning its lasting bonuses mid-web.
  { id: 'itemPrestige', name: 'Item Prestige', icon: 'rpg-items/317', desc: 'Your gear can be Prestiged: each piece has a feat to achieve with it (its card shows which), and Prestiging it earns a bonus that lasts through every Regression.', ring: 2, angle: SPOKES[1], cost: SPOKE2_LATE, flag: 'itemPrestige' },
  spoke(2, 2, 'lucidDreams', 'Lucid Dreams', 'wands-books/062', 'Offline gains ×30.', SPOKE2_LATE, { offline: 30 }),
  spoke(3, 2, 'swarmingRecall', 'Swarming Recall', 'resources1/084', 'Monsters spawn ×3 as often.', SPOKE2_LATE, { spawn: 3 }),
  spoke(4, 2, 'scavengersEye', "Scavenger's Eye", 'things/012', 'Material drop chance ×15.', SPOKE2_LATE, { drops: 15 }),
  spoke(5, 2, 'veteranStrikes', 'Veteran Strikes', 'rpg-items/315', 'Damage for every Hunter ×3.5.', 400, { damage: 3.5 }),
  // ...and threads join neighbouring spokes.
  // Familiar Faces and Old Rivals stand where Inheritance and Far Afield did: faster starts that change how a run
  // opens, rather than bigger numbers.
  { id: 'familiarFaces', name: 'Familiar Faces', icon: 'rpg-items/279', desc: 'Monsters no longer need kills in their area before you can unlock them: only their gold.', ring: 2, angle: -60, cost: THREAD2_LATE, flag: 'familiarFaces' },
  { id: 'oldFriends', name: 'Old Friends', icon: 'rpg-items/300', desc: 'Recruiting a Guild Hunter costs ÷50.', ring: 2, angle: 0, cost: THREAD2_LATE, mult: { recruitCost: 0.02 } },
  // (Second Wind stood here, until energy became the Exalted Gems' business.)
  { id: 'oldRivals', name: 'Old Rivals', icon: 'rpg-items/271', desc: `Every Guardian Challenge opens after ${OLD_RIVALS_SHARE * 100}% fewer kills in its area.`, ring: 2, angle: 60, cost: THREAD2_LATE, flag: 'oldRivals' },
  { id: 'autoEmpower', name: 'Perpetual Growth', icon: 'rpg-items/264', desc: "Empowers monsters and buys their evolutions by itself, cheapest first, whenever one costs at most your chosen share of your gold (5%, 10%, 20%, or 50%). Tap the node to change it. Unbound monsters are left to you.", ring: 2, angle: 120, cost: AUTO_EMPOWER_COST, flag: 'autoEmpower' },
  { id: 'bestialMemory', name: 'Bestial Memory', icon: 'resources1/042', desc: 'Empowering monsters costs ÷30.', ring: 2, angle: 180, cost: 300, mult: { empowerCost: 1 / 30 } },
  { id: 'echoingMemories', name: 'Echoing Memories', icon: SHARD_ICON, desc: 'Memory Shards from every Regression ×5.', ring: 2, angle: 240, cost: 500, mult: { shards: 5 } },
  // The outer ring: the strongest of each spoke, joined all the way round. Priced to take a few Regressions to fill
  // (Golden Age, whose shard bonus pays toward the rest, comes first and cheaper).
  spoke(0, 3, 'goldenAge', 'Golden Age', 'things/009', 'Gold from monsters ×10,000, and Memory Shards ×2.', OUTER_GATE_COST, { gold: 10000, shards: 2 }),
  // Second Nature, out from the second ring in Item Prestige's place (keeping its id for saves), and stronger here.
  spoke(1, 3, 'secondNature', 'Second Nature', 'rpg-items/002', 'Training costs ÷30.', OUTER_COST, { trainCost: 1 / 30 }),
  spoke(2, 3, 'eternalSleep', 'Eternal Sleep', 'wands-books/054', 'Offline gains ×60.', OUTER_COST, { offline: 60 }),
  spoke(3, 3, 'endlessHorde', 'Endless Horde', 'resources1/099', 'Monsters spawn ×3 as often.', OUTER_COST, { spawn: 3 }),
  spoke(4, 3, 'treasureSense', 'Treasure Sense', 'things/007', 'Material drop chance ×25.', OUTER_COST, { drops: 25 }),
  spoke(5, 3, 'apexMemory', 'Apex Memory', 'rpg-items/319', 'Damage for every Hunter ×5, and training costs ÷30.', OUTER_COST, { damage: 5, trainCost: 1 / 30 }),
  // The fourth ring, between the outer ring and the Unbound timeline: nodes that change how the game works (more to
  // come round it). Priced as nodes partway round the Unbound ring, so they're bought out there, off the straight line.
  { id: 'enhancedMods', name: 'Enhanced Modification', icon: 'rpg-items/311', desc: 'Refines and Enchants can roll one rarity higher than their gear: the lowest roll stays the same, but a Very Rare piece can roll as high as a Legendary one. The chance of a perfect roll stays the same, and a perfect roll lands on the new ceiling.', ring: FOURTH_RING, angle: -60, cost: fourthRingCost('forest'), flag: 'enhancedMods' },
  { id: 'thriftyHands', name: 'Thrifty Hands', icon: 'things/039', desc: 'Salvaging returns everything a piece cost: all its materials and gold (but a star Masterwork gave free).', ring: FOURTH_RING, angle: 0, cost: fourthRingCost('graveyard'), flag: 'fullSalvage' },
  // Potion Potion: bought before the Unbound Woods, so its potions can be worked on early.
  { id: 'potionPotion', name: 'Potion Potion', icon: 'rpg-items/087', desc: `Twelve Elixirs to craft, one for each area (from its own monsters' drops): each adds ${EXTRA_POTION_SEC / 3600} hour of offline time (12 with all of them, 36 hours in all).`, ring: FOURTH_RING, angle: 60, cost: POTION_POTION_COST, flag: 'potionPotion' },
  { id: 'practiceMakesPerfect', name: 'Practice Makes Perfect', icon: 'wands-books/066', desc: 'Expert buffs (timed ones and charges) carry through every Regression, as minigame buffs do.', ring: FOURTH_RING, angle: 120, cost: fourthRingCost('caves'), flag: 'keepExpert' },
  { id: 'glintOfGold', name: 'Glint of Gold', icon: 'things/002', desc: `Gold monsters come more often: 1 in ${GOLDEN_ODDS_NODES[0].toLocaleString('en-US')} monsters instead of 1 in ${GOLDEN_ODDS.toLocaleString('en-US')}, before Empower and Lenses.`, ring: FOURTH_RING, angle: 180, cost: fourthRingCost('glade'), flag: 'goldenOdds1' },
  // Round it all: the Unbound timeline (unboundRing).
 ...unboundRing(),
];

/** The first ring's nodes the centre joins (the rest open from their neighbours). */
const STABILIZE_OPENS = ['goldenMemory', 'muscleMemory', 'teemingWilds'];
/** Which nodes are joined on the web (both ways). */
export const REGRESSION_LINKS: Array<[string, string]> = (() => {
  const at = (ring: number, angle: number) => REGRESSION_TREE.find((n) => n.ring === ring && n.angle === angle)!.id;
  const out: Array<[string, string]> = [];
  SPOKES.forEach((a, i) => {
    const next = SPOKES[(i + 1) % SPOKES.length];
    if (STABILIZE_OPENS.includes(at(1, a))) out.push(['stabilize', at(1, a)]);
    out.push([at(1, a), at(1, next)], [at(1, a), at(2, a)], [at(2, a), at(3, a)], [at(3, a), at(3, next)]);
    // The thread between this spoke and the next.
    const thread = REGRESSION_TREE.find((n) => n.ring === 2 && !SPOKES.includes(n.angle) && ((n.angle - a + 360) % 360) === 30)!.id;
    out.push([at(2, a), thread], [thread, at(2, next)]);
  });
  for (const a of [-90, -30, 210]) out.push([at(3, a), 'unbound-forest']);
  // The fourth ring: Enhanced Modification hangs between Golden Age and Second Nature.
  out.push(['goldenAge', 'enhancedMods'], ['secondNature', 'enhancedMods']);
  // Glint of Gold, on the left, between Treasure Sense and Apex Memory; the others between their neighbours too.
  out.push(['treasureSense', 'glintOfGold'], ['apexMemory', 'glintOfGold']);
  out.push(['secondNature', 'thriftyHands'], ['eternalSleep', 'thriftyHands']);
  out.push(['eternalSleep', 'potionPotion'], ['endlessHorde', 'potionPotion']);
  out.push(['endlessHorde', 'practiceMakesPerfect'], ['treasureSense', 'practiceMakesPerfect']);
  // Round the Unbound ring, clockwise from the Woods to the Void Rift. Between two areas: the area opens the inner
  // and outer node beside it and the hub; the hub joins all four nodes and the next area; the far pair joins the
  // next area too.
  // Past the Void Rift the same five lead round towards the Woods but stop short of it: the ring's end.
  UNBOUND_ORDER.forEach((area, i) => {
    const from = `unbound-${area}`;
    const to = i < UNBOUND_ORDER.length - 1 ? `unbound-${UNBOUND_ORDER[i + 1]}` : null;
    const node = (j: number) => `ring-${i}-${j}`;
    const hub = node(UNBOUND_HUB);
    out.push([from, node(1)], [from, node(2)], [from, hub]);
    for (let j = 1; j <= UNBOUND_BETWEEN; j++) if (j !== UNBOUND_HUB) out.push([hub, node(j)]);
    if (REGRESSION_TREE.some((n) => n.id === `${hub}-out`)) out.push([hub, `${hub}-out`]);
    if (to) out.push([hub, to], [node(4), to], [node(5), to]);
  });
  return out;
})();

export const regNode = (id: string): RegNode | undefined => REGRESSION_TREE.find((n) => n.id === id);
/** Everything the nodes owned multiply a kind by (1 with nothing bought). */
export function regTreeMult(tree: Record<string, number>, kind: RegKind): number {
  let m = 1;
  for (const n of REGRESSION_TREE) {
    const v = n.mult?.[kind];
    if ((tree[n.id] ?? 0) > 0 && v !== undefined) m *= v;
  }
  return m;
}
/** Shares of gold Perpetual Growth may spend on one purchase. */
export const AUTO_EMPOWER_SHARES = [0.05, 0.1, 0.2, 0.5] as const;
/** Which monster each area's Guardian is a giant version of. */
/**
 * Guardian moves: every Guardian from the Restless Graveyard on fights with moves of its own (GUARDIAN_KITS), not
 * just by walking at the Hunters. On in the game; the Guardians' health is set with them on. The Guardian fight sim
 * can still compare with them off (SIM_DPS_MOVES unset).
 */
export const GUARDIAN_MOVES_ON = true;
export type GuardianMove =
  | 'reap' | 'wisps' // Undead Executioner
  | 'scythe' | 'ghosts' // Awoken Lich
  | 'beam' | 'balls' // Beholden Watcher
  | 'slam' | 'imps' // Demon Lord
  | 'charge' | 'bombs' // Kobold King
  | 'gust' | 'dive' // Frost Gargoyle
  | 'breath' | 'flight' // Ice Wyvern
  | 'storm' | 'overload' // Storm Titan
  | 'meteors' | 'plunge' // Star Eater
  | 'freeze' | 'echo'; // Time Eater
/** Each Guardian's moves (the first two areas' Guardians keep to walking and bouncing). */
export const GUARDIAN_KITS: Partial<Record<EnemyId, GuardianMove[]>> = {
  skeletonKing: ['reap', 'wisps'],
  awokenLich: ['scythe', 'ghosts'],
  beholdenWatcher: ['beam', 'balls'],
  demonLord: ['slam', 'imps'],
  koboldKing: ['charge', 'bombs'],
  frostGargoyle: ['gust', 'dive'],
  iceWyvern: ['breath', 'flight'],
  stormTitan: ['storm', 'overload'],
  starEater: ['meteors', 'plunge'],
  timeEater: ['freeze', 'echo'],
};
/** A Guardian that keeps this far from the Hunters while it fights (the Beholden Watcher). */
export const GUARDIAN_STANDOFF: Partial<Record<EnemyId, number>> = { beholdenWatcher: 150 };

export const GUARDIAN_ENEMY: Record<AreaId, EnemyId> = {
  forest: 'kingSlime',
  glade: 'pixieQueen',
  graveyard: 'skeletonKing',
  crypt: 'awokenLich',
  depths: 'beholdenWatcher',
  caves: 'demonLord',
  mines: 'koboldKing',
  peaks: 'frostGargoyle',
  cliffs: 'iceWyvern',
  fortress: 'stormTitan',
  meteors: 'starEater',
  rift: 'timeEater',
};
/**
 * An area's Guardian's name. A Guardian that's a giant one of the area's own monsters (the Ice Wyvern, Storm Titan and
 * Star Eater) is the Ancient one, to tell it apart from the monster.
 */
export const guardianName = (area: AreaId): string => {
  const def = enemyDef(GUARDIAN_ENEMY[area]);
  return def.guardianOnly ? def.name : `${txt('game.guardianName.ancient', { name: def.name })}`;
};
/** Gold to unlock a monster (`areaGold`: its area's gold per kill, an Unbound area's when it is one). */
export const enemyUnlockCost = (def: EnemyDef, areaGold = areaDef(def.area).gold): number => def.unlock * areaGold;

/**
 * Kills in a monster's area before it can be unlocked (as well as its gold), from the Restless Graveyard on: spaced
 * out across the area's mastery (its Guardian's kill requirement), each wait longer than the last, the area's last
 * monster at UNLOCK_KILL_SPAN of it (or at AREA_UNLOCK_KILLS). Gold carried in from the area before can't buy an area's whole roster at once,
 * so there's always a next monster (and its gear) to work toward. The first two areas (and each area's first monster)
 * need no kills.
 */
export const UNLOCK_KILL_SPAN = 0.5;
export const UNLOCK_KILL_CURVE = 1.4;
/**
 * Kills by which an area's last monster unlocks, where set: the waits the pacing was calibrated with (masteries were
 * then raised to put each Guardian on its target day, which would otherwise have pushed every monster later too and
 * slowed the area down again). Areas not listed use UNLOCK_KILL_SPAN of their mastery.
 */
export const AREA_UNLOCK_KILLS: Partial<Record<AreaId, number>> = {
  graveyard: 140_000, crypt: 230_000, depths: 500_000, caves: 500_000, mines: 850_000, peaks: 1_750_000,
  cliffs: 900_000, fortress: 2_200_000, meteors: 3_000_000, rift: 4_500_000,
};
/** From the Restless Graveyard on, each monster unlocked past an area's first brings this much more of the whole area. */
export const UNLOCK_SPAWN_BONUS = 0.12;
export function enemyUnlockKills(def: EnemyDef): number {
  const at = AREAS.findIndex((a) => a.id === def.area);
  if (at < 2 || def.guardianOnly || def.unlock <= 0) return 0;
  const roster = areaEnemies(def.area).sort((a, b) => a.unlock - b.unlock);
  const k = roster.findIndex((e) => e.id === def.id);
  const n = roster.length - 1;
  if (k <= 0 || n <= 0) return 0;
  const raw = (AREA_UNLOCK_KILLS[def.area] ?? AREAS[at].mastery * UNLOCK_KILL_SPAN) * (k / n) ** UNLOCK_KILL_CURVE;
  // Rounded to two significant figures (12,000 rather than 12,345).
  const p = 10 ** Math.max(0, Math.floor(Math.log10(raw)) - 1);
  return Math.round(raw / p) * p;
}

// ---- Monsters: Empower (gold) raises a monster's level; levels earn evolution points for its evolution tree ----

/** Slimes to slay (in all) before Empower unlocks. */
export const EMPOWER_UNLOCK_KILLS = 100;

/**
 * Empower: each session adds a share of a monster's HP, gold, material drops and spawns (added up). Every
 * EMPOWER_SESSIONS_PER_LEVEL sessions is a level, and each level above 1 earns an evolution point, up to
 * MAX_MONSTER_LEVEL, where every evolution tree can be completed (about ×7 HP, ×30 gold, ×4 drops, ×7.5 spawns,
 * and monsters that come at you about ×1.4 faster).
 */
export const EMPOWER = { hp: 0.042, gold: 0.2, drops: 0.021, spawn: 0.045, speed: 0.003 };
export const EMPOWER_SESSIONS_PER_LEVEL = 5;
/** A monster's top level: enough evolution points for its whole tree. */
export const MAX_MONSTER_LEVEL = 30;
export const MAX_EMPOWER_SESSIONS = (MAX_MONSTER_LEVEL - 1) * EMPOWER_SESSIONS_PER_LEVEL;

/**
 * How far Empower and evolution can raise a monster's health while its area still has monsters to unlock: ×1.5 with one
 * unlocked, and ×0.5 more with each (about where a player who unlocks them as they come has them by then); no limit once
 * they're all unlocked. Each new monster brings better gear, so levelling the first ones far past what you can kill
 * never leaves you too weak to reach it. The gold, drops and spawns of its levels count in full all along.
 */
export const HP_HOLD_STEP = 0.5;
export const hpHold = (unlocked: number, of: number): number => (unlocked >= of ? Infinity : 1 + HP_HOLD_STEP * Math.max(1, unlocked));

/** Multiplier from `sessions` Empower sessions. */
export const empowerMult = (stat: keyof typeof EMPOWER, sessions: number): number => 1 + EMPOWER[stat] * sessions;
/**
 * Each session costs this much more than the last: the first levels are cheap (monsters keep up with your
 * early damage), and Lv 30 takes gold from about two areas further on (Green Slimes max out around the end of
 * the Restless Graveyard, or soon after reaching the Forbidden Crypt).
 */
export const EMPOWER_GROWTH = 1.125;

/** A monster's level from its Empower sessions, and progress toward the next (capped at MAX_MONSTER_LEVEL). */
export function monsterLevel(sessions: number): { level: number; into: number; need: number } {
  const s = Math.max(0, Math.min(MAX_EMPOWER_SESSIONS, Math.floor(sessions)));
  const level = 1 + Math.floor(s / EMPOWER_SESSIONS_PER_LEVEL);
  return { level, into: level >= MAX_MONSTER_LEVEL ? EMPOWER_SESSIONS_PER_LEVEL : s % EMPOWER_SESSIONS_PER_LEVEL, need: EMPOWER_SESSIONS_PER_LEVEL };
}

/**
 * Materials from one kill at a drop chance: every full 100% is a guaranteed drop, and the rest is the chance
 * of one more (150% = 1 + a 50% chance; 350% = 3 + a 50% chance). `roll` is uniform in [0, 1).
 */
export const dropsFrom = (chance: number, roll: number): number => Math.floor(chance) + (roll < chance % 1 ? 1 : 0);
// ---- Loot: some monsters carry gear; Guardians always drop a piece ----

/**
 * Chance per kill that a monster drops a piece of gear (loot). Only certain monsters carry it: thieves,
 * knights, grave robbers and the like, at least one in every area, each with a Loot node in its evolution tree
 * (tests check both). A Guardian always drops a piece when it falls.
 */
export const LOOT_CARRIERS: Partial<Record<EnemyId, number>> = {
  goblin: 1 / 3000,
  stoneGolem: 1 / 1500, // rare: golems spawn seldom
  zombie: 1 / 2500,
  cultist: 1 / 2500,
  boneKnight: 1 / 1500,
  possessedArmor: 1 / 1200,
  deepLurker: 1 / 1200, // what it dragged down into the abyss
  imp: 1 / 6000,
  kobold: 1 / 6000,
  caveTroll: 1 / 1000,
  yeti: 1 / 1500,
  frostGiant: 1 / 1000,
  skyKnight: 1 / 2000,
  valkyrie: 1 / 1500,
  astralSentinel: 1 / 1500,
  darkKnight: 1 / 1200,
  lich: 1 / 2000,
};
export const lootChance = (id: EnemyId): number => LOOT_CARRIERS[id] ?? 0;
/** Share of loot from the area's own tier (the rest comes from older areas' gear). */
export const LOOT_CURRENT_SHARE = 0.6;
/** The share of loot that's a kind of gear you've never crafted (the rest is gear you have). */
export const LOOT_UNCRAFTED_SHARE = 0.05;
/** Chance a looted piece is already 2★. */
export const LOOT_TWO_STAR = 0.1;
/**
 * The most pieces of gear one stretch of background or offline farming rolls one by one (each roll can craft or
 * salvage a piece). With big Regression Tree boosts a long time away can be worth tens of thousands of drops; past
 * this, the rest are skipped, since Auto Salvage would mostly have scrapped them anyway.
 */
export const LOOT_ACCRUE_CAP = 200;

/**
 * How deep into the game a material comes from: its area's index, plus how far into the area the first
 * monster dropping it is met (its place in the unlock order, up to +0.8; a Guardian's material is +0.9).
 */
const MATERIAL_DEPTH = new Map<MaterialId, number>();
export function materialDepth(m: MaterialId): number {
  // Worked out once per material (gear stats ask for it on every hit).
  let d = MATERIAL_DEPTH.get(m);
  if (d === undefined) MATERIAL_DEPTH.set(m, (d = materialDepthOf(m)));
  return d;
}
function materialDepthOf(m: MaterialId): number {
  // An Unbound copy sits UNBOUND_TIERS deeper: the Unbound Woods' are area 13's.
  if (isUnboundId(m)) return UNBOUND_TIERS + materialDepth(unboundBase(m) as BaseMaterialId);
  let best = Infinity;
  for (const e of ENEMIES) {
    if (!enemyDrops(e).includes(m)) continue;
    const a = AREAS.findIndex((ar) => ar.id === e.area);
    const roster = areaEnemies(e.area);
    const into = e.guardianOnly ? 0.9 : (roster.findIndex((x) => x.id === e.id) / roster.length) * 0.8;
    best = Math.min(best, a + into);
  }
  return Number.isFinite(best) ? best : 0;
}

/**
 * The tier a piece of gear belongs to (1 = Wandering Woods … 12 = Void Rift): its own, or worked out from
 * its recipe, so gear made from materials further into an area is a little stronger (Forest gear runs from
 * 1.0 for Green Slime up to 1.9 for Royal Slime).
 */
const GEAR_TIER = new WeakMap<GearDef, number>();
export function gearTier(def: GearDef): number {
  if (def.tier) return def.tier;
  let tier = GEAR_TIER.get(def);
  if (tier === undefined) {
    let t = 0;
    for (const m of Object.keys(def.recipe) as MaterialId[]) t = Math.max(t, materialDepth(m));
    GEAR_TIER.set(def, (tier = 1 + Math.round(t * 100) / 100));
  }
  return tier;
}

let SPOILS: Set<MaterialId> | null = null;
/**
 * A Guardian's spoils: a material only a Guardian drops (Royal Slime to Gargoyle Heart, and the Time Eater's Shards of
 * Time). The Ancient Ice Wyvern, Storm Titan and Star Eater drop what their areas' monsters do, so theirs aren't.
 */
export function isSpoils(m: MaterialId): boolean {
  SPOILS ??= new Set(ENEMIES.filter((e) => e.guardianOnly && !ENEMIES.some((o) => !o.guardianOnly && enemyDrops(o).includes(e.material))).map((e) => e.material as MaterialId));
  return SPOILS.has((isUnboundId(m) ? unboundBase(m) : m) as MaterialId);
}
/**
 * Gear made with a Guardian's spoils: a tier above the rest of its area's. It's a rarity higher (AREA_TOP_RARITY), is
 * GUARDIAN_EDGE stronger than the best of its area's other gear of its kind, and takes only a few wins to reach 5★
 * (SPOILS_STEPS).
 */
export const isGuardianGear = (def: GearDef): boolean => (Object.keys(def.recipe) as MaterialId[]).some(isSpoils);
/** How much stronger Guardian gear is than the best of its area's other gear of its kind, at the same stars. */
export const GUARDIAN_EDGE = 1.25;

/** The area a piece of gear comes from (its whole tier). */
export const gearArea = (def: GearDef): number => Math.floor(gearTier(def));

/**
 * When each material first comes within reach: area by area, and within an area in the order its monsters unlock
 * (each one's own drop, then its extra drops), its Guardian's drops last. Materials nothing drops come at the end.
 */
let MATERIAL_ORDER: Map<MaterialId, number> | null = null;
export function materialOrder(m: MaterialId): number {
  if (!MATERIAL_ORDER) {
    MATERIAL_ORDER = new Map();
    const at = (e: EnemyDef) => AREAS.findIndex((a) => a.id === e.area);
    const monsters = [...ENEMIES].sort((a, b) => at(a) - at(b) || Number(!!a.guardianOnly) - Number(!!b.guardianOnly) || a.unlock - b.unlock);
    for (const e of monsters)
      for (const mat of [e.material,...enemyExtraDrops(e).map((d) => d.material)]) if (!MATERIAL_ORDER.has(mat)) MATERIAL_ORDER.set(mat, MATERIAL_ORDER.size);
  }
  // Unbound copies come after every original, in the originals' order.
  if (isUnboundId(m)) return MATERIAL_ORDER.size + materialOrder(unboundBase(m) as MaterialId);
  return MATERIAL_ORDER.get(m) ?? Infinity;
}

/** When a recipe comes within reach: when the last of its materials does (see materialOrder). */
export const recipeOrder = (def: GearDef): number => Math.max(...(Object.keys(def.recipe) as MaterialId[]).map(materialOrder));

/** Each area's loot: its newest tier of gear, and everything older (worked out once; GEAR's length keys it). */
const LOOT_POOLS = new Map<AreaId, { size: number; current: GearDef[]; older: GearDef[] }>();
function lootPools(area: AreaId): { current: GearDef[]; older: GearDef[] } {
  const hit = LOOT_POOLS.get(area);
  if (hit && hit.size === GEAR.length) return hit;
  const tier = AREAS.findIndex((a) => a.id === area) + 1;
  // Starting gear can drop too (it can't be crafted).
  const pool = GEAR.filter((g) => gearArea(g) <= tier);
  const top = Math.max(...pool.map(gearArea));
  const out = { size: GEAR.length, current: pool.filter((g) => gearArea(g) === top), older: pool.filter((g) => gearArea(g) < top) };
  LOOT_POOLS.set(area, out);
  return out;
}

/** Every piece an area's loot can be: its tier of gear and everything older (Game.pickLoot narrows it). */
export function lootPool(area: AreaId): GearDef[] {
  const { current, older } = lootPools(area);
  return [...current, ...older];
}

/** The monsters that drop a material (as their main drop or an extra one). */
let MATERIAL_SOURCES: Map<MaterialId, EnemyDef[]> | null = null;
export function materialSources(m: MaterialId): EnemyDef[] {
  if (!MATERIAL_SOURCES) {
    MATERIAL_SOURCES = new Map();
    for (const e of ENEMIES) for (const mat of enemyDrops(e)) MATERIAL_SOURCES.set(mat, [...(MATERIAL_SOURCES.get(mat) ?? []), e]);
  }
  return MATERIAL_SOURCES.get(m) ?? [];
}

/**
 * A random piece of loot for an area: usually gear of that area's tier (or the newest tier below it that has
 * gear), otherwise something from an older area. `roll` and `pick` are uniform in [0, 1).
 */
export function rollLoot(area: AreaId, roll: number, pick: number): GearDef {
  const { current, older } = lootPools(area);
  const from = roll < LOOT_CURRENT_SHARE || !older.length ? current : older;
  return from[Math.floor(pick * from.length) % from.length];
}

/** A second drop (`extra`) comes at this share of the monster's drop chance. */
export const EXTRA_DROP_SHARE = 0.5;

/** Every material a monster drops (its main one, then its second if it has one). */
export const enemyDrops = (def: EnemyDef): MaterialId[] => [def.material,...enemyExtraDrops(def).map((d) => d.material)];

/** Every drop after a monster's main one, with its share of the drop chance. */
export const enemyExtraDrops = (def: EnemyDef): Array<{ material: MaterialId; share: number }> => [
 ...(def.extra ? [{ material: def.extra, share: EXTRA_DROP_SHARE }] : []),
 ...(def.drops ?? []),
];

/** How rare a drop is, by its share of the monster's drop chance (for the Bestiary). */
export const dropRarity = (share: number): Rarity => (share >= 0.5 ? 'common' : share >= 0.25 ? 'uncommon' : share >= 0.1 ? 'rare' : share >= 0.05 ? 'veryRare' : 'legendary');

/** Cost of a monster's first Empower session (then × EMPOWER_GROWTH each). */
export const empowerBaseCost = (def: EnemyDef, areaGold = areaDef(def.area).gold): number => Math.ceil(areaGold * Math.max(10, def.unlock * 0.075) * def.gold);

/** What evolution nodes change (per rank). */
export type EvoStat =
  | 'hp' // +x HP (multiplier)
  | 'gold' // +x gold (multiplier)
  | 'drops' // +x material drop chance (multiplier)
  | 'spawn' // +x spawn rate (multiplier)
  | 'pack' // +x monsters per pack (they arrive in bigger hordes)
  | 'speed' // +x move speed (multiplier): riskier, usually paired with a bigger reward
  | 'split' // +x chance a slain one splits into two smaller ones (Green Slime's Splitting Slime)
  | 'fireTrail' // +x chance one that dies Burning leaves burning sticks that hurt monsters (Twiggling's Fire Starter)
  | 'lunge' // they lunge at Hunters who come close (Forest Wolf's Hunter Hunter)
  | 'loot' // +x chance a kill drops a piece of loot from its area (Goblin's Scavenged Goods)
  | 'rise' // +x chance a slain one rises again once, at half its HP (undead signatures, e.g. the Skeleton's Reassemble)
  | 'burst'; // +x chance a slain one bursts, hurting the monsters around it (elemental signatures, e.g. the Toxic Bloat's)
export type EvoNode = TreeNode<EvoStat>;
type EvoSpec = Pick<EvoNode, 'name' | 'icon' | 'desc' | 'maxRank' | 'effect'> & { id: string };
const ev = (id: string, name: string, icon: string, desc: string, maxRank: number, effect: EvoNode['effect']): EvoSpec => ({ id, name, icon, desc, maxRank, effect });

/**
 * Lays out an evolution tree the way the Wandering Woods monsters' own trees are: a root; three branches (left,
 * middle, right) that each need the root; three nodes above them, the left needing the left and middle branches,
 * the centre (`sig`, the monster's signature) needing all three and the right needing the middle and right; then
 * the capstone. The capstone takes whatever points are left, so every tree completes exactly at the top level.
 */
function evoTree(root: EvoSpec, branches: [EvoSpec, EvoSpec, EvoSpec], upper: [EvoSpec, EvoSpec, EvoSpec], capstone: Omit<EvoSpec, 'id'>): EvoNode[] {
  const [l, m, r] = branches.map((b, col) => ({...b, row: 1, col, requires: ['root'] }));
  const nodes: EvoNode[] = [
    {...root, row: 0, col: 1, requires: [] },
    l,
    m,
    r,
    {...upper[0], row: 2, col: 0, requires: [l.id, m.id] },
    {...upper[1], row: 2, col: 1, requires: [l.id, m.id, r.id] },
    {...upper[2], row: 2, col: 2, requires: [m.id, r.id] },
  ];
  const spent = nodes.reduce((a, n) => a + n.maxRank * (n.cost ?? 1), 0);
  return [...nodes, { id: 'capstone',...capstone, cost: MAX_MONSTER_LEVEL - 1 - spent, requires: upper.map((u) => u.id), col: 1, row: 3 }];
}

/**
 * Each archetype's evolution template, shaped and named like the Woods monster of that archetype (Green Slime,
 * Twiggling, Forest Wolf, Goblin) and in the same spirit for the rest. Every monster grows its own copy
 * (MONSTER_EVO_TREES), ending in its own Legacy; the centre node (`sig`) is a plain one here, and many monsters
 * swap in a signature of their own (EVO_SIGNATURES).
 */
export const EVO_TREES: Record<Archetype, EvoNode[]> = {
  // Slimes (the Green Slime's): gold, and bigger blobs of them.
  slime: evoTree(
    ev('root', 'Gelatinous Bulk', '🟢', '+25% HP and +25% gold.', 1, { hp: 0.25, gold: 0.25 }),
    [ev('wealth', 'Sticky Coins', '💰', '+15% gold.', 5, { gold: 0.15 }), ev('ooze', 'Slime Squad', '🫧', 'Packs of 1 more.', 3, { pack: 1 }), ev('horde', 'Ooze Trail', '👥', '+12% spawns.', 5, { spawn: 0.12 })],
    [ev('wealth2', 'Treasure Gel', '🪙', '+20% gold.', 5, { gold: 0.2 }), ev('sig', 'Wobbling Mass', '🟩', '+10% gold and +10% material drops.', 4, { gold: 0.1, drops: 0.1 }), ev('harvest2', 'Bursting Ooze', '💧', '+15% material drops.', 5, { drops: 0.15 })],
    { name: 'Slime Court', icon: '👑', desc: '+50% gold and +30% material drops.', maxRank: 1, effect: { gold: 0.5, drops: 0.3 } },
  ),
  // Plants (the Twiggling's): they spread, slowly, and bloom.
  plant: evoTree(
    ev('root', 'Deep Roots', '🌿', '+30% HP and +20% material drops.', 1, { hp: 0.3, drops: 0.2 }),
    [ev('harvest', 'Seed Harvest', '💎', '+15% material drops.', 6, { drops: 0.15 }), ev('thicket', 'Tangled Thicket', '🌾', 'Packs of 1 more.', 2, { pack: 1 }), ev('horde', 'Spreading Spores', '👥', '+15% spawns.', 5, { spawn: 0.15 })],
    [ev('harvest2', 'Bountiful Bloom', '🌸', '+30% material drops.', 3, { drops: 0.3 }), ev('sig', 'Thorny Growth', '🌵', '+10% gold and +10% material drops.', 4, { gold: 0.1, drops: 0.1 }), ev('rooted', 'Golden Sap', '🪙', '+20% gold and 10% slower.', 3, { gold: 0.2, speed: -0.1 })],
    { name: 'World Tree', icon: '👑', desc: '+50% material drops and +40% gold.', maxRank: 1, effect: { drops: 0.5, gold: 0.4 } },
  ),
  // Beasts (the Forest Wolf's): fine pelts and fast, dangerous packs.
  beast: evoTree(
    ev('root', 'Thick Hide', '🐾', '+20% HP and +20% material drops.', 1, { hp: 0.2, drops: 0.2 }),
    [ev('wealth', 'Hunting Grounds', '💰', '+15% gold.', 6, { gold: 0.15 }), ev('pack', 'Pack Hunters', '🐺', 'Packs of 1 more.', 2, { pack: 1 }), ev('harvest', 'Valuable Pelts', '💎', '+15% material drops.', 6, { drops: 0.15 })],
    [ev('wealth2', 'Prized Pelts', '🪙', '+40% gold but 8% faster.', 3, { gold: 0.4, speed: 0.08 }), ev('sig', 'Feral Instinct', '🐾', '+10% gold and +10% material drops.', 4, { gold: 0.1, drops: 0.1 }), ev('harvest2', 'Alpha Stock', '🦴', '+25% material drops.', 3, { drops: 0.25 })],
    { name: 'Apex Herd', icon: '👑', desc: '+40% gold and +25% spawns.', maxRank: 1, effect: { gold: 0.4, spawn: 0.25 } },
  ),
  // Humanoids (the Goblin's): war chests and warbands.
  humanoid: evoTree(
    ev('root', 'Loot Sacks', '👤', '+10% HP and +30% gold.', 1, { hp: 0.1, gold: 0.3 }),
    [ev('wealth', 'Stolen Wealth', '💰', '+20% gold.', 6, { gold: 0.2 }), ev('horde', 'Angry Horde', '👥', '+12% spawns.', 4, { spawn: 0.12 }), ev('harvest', 'Supply Lines', '💎', '+10% material drops.', 3, { drops: 0.1 })],
    [ev('wealth2', 'War Chest', '🪙', '+35% gold.', 3, { gold: 0.35 }), ev('sig', 'Bounties', '📜', '+10% gold and +10% material drops.', 4, { gold: 0.1, drops: 0.1 }), ev('horde2', 'Warbands', '⚔️', 'Packs of 1 more and +10% spawns.', 3, { pack: 1, spawn: 0.1 })],
    { name: 'Warlord', icon: '👑', desc: '+50% gold and +20% spawns.', maxRank: 1, effect: { gold: 0.5, spawn: 0.2 } },
  ),
  // Undead: endless hordes, each worth little.
  undead: evoTree(
    ev('root', 'Restless Dead', '💀', '+20% HP and +20% spawns.', 1, { hp: 0.2, spawn: 0.2 }),
    [ev('wealth', 'Grave Goods', '💰', '+12% gold.', 5, { gold: 0.12 }), ev('graves', 'Mass Grave', '⚰️', 'Packs of 1 more.', 3, { pack: 1 }), ev('horde', 'Shambling Horde', '👥', '+12% spawns.', 5, { spawn: 0.12 })],
    [ev('wealth2', 'Tithe', '🪙', '+20% gold.', 4, { gold: 0.2 }), ev('sig', 'Bone Harvest', '🦴', '+10% gold and +10% material drops.', 4, { gold: 0.1, drops: 0.1 }), ev('horde2', 'Rising Horde', '🧟', 'Packs of 1 more and +12% spawns.', 2, { pack: 1, spawn: 0.12 })],
    { name: 'Endless Legion', icon: '👑', desc: '+30% spawns, packs of 2 more and +30% gold.', maxRank: 1, effect: { spawn: 0.3, pack: 2, gold: 0.3 } },
  ),
  // Demons: rich, but faster and tougher for it.
  demon: evoTree(
    ev('root', 'Infernal Pact', '😈', '+20% HP and +30% gold.', 1, { hp: 0.2, gold: 0.3 }),
    [ev('wealth', 'Blood Money', '💰', '+20% gold.', 5, { gold: 0.2 }), ev('horde', 'Summoning Circle', '👥', '+15% spawns.', 4, { spawn: 0.15 }), ev('harvest', 'Brimstone', '💎', '+15% material drops.', 4, { drops: 0.15 })],
    [ev('wealth2', 'Hoarded Souls', '🪙', '+45% gold but 8% faster.', 3, { gold: 0.45, speed: 0.08 }), ev('sig', 'Bloodlust', '🔥', '+15% gold and +10% material drops.', 4, { gold: 0.15, drops: 0.1 }), ev('horde2', 'Hellspawn', '👹', 'Packs of 1 more.', 2, { pack: 1 })],
    { name: 'Hellgate', icon: '👑', desc: '+60% gold and packs of 1 more, but +20% HP.', maxRank: 1, effect: { gold: 0.6, pack: 1, hp: 0.2 } },
  ),
  // Elementals: shards and cores.
  elemental: evoTree(
    ev('root', 'Condensed Core', '🔷', '+25% HP and +25% material drops.', 1, { hp: 0.25, drops: 0.25 }),
    [ev('wealth', 'Crystal Heart', '💰', '+15% gold.', 5, { gold: 0.15 }), ev('horde', 'Elemental Surge', '🌪️', '+15% spawns.', 4, { spawn: 0.15 }), ev('harvest', 'Shard Harvest', '💎', '+15% material drops.', 5, { drops: 0.15 })],
    [ev('wealth2', 'Charged Core', '🪙', '+30% gold.', 3, { gold: 0.3 }), ev('sig', 'Unstable Essence', '⚡', '+15% material drops and +5% gold.', 4, { drops: 0.15, gold: 0.05 }), ev('harvest2', 'Shard Shedding', '💠', '+35% material drops.', 3, { drops: 0.35 })],
    { name: 'Primordial', icon: '👑', desc: '+60% material drops and +30% gold.', maxRank: 1, effect: { drops: 0.6, gold: 0.3 } },
  ),
  // Constructs: tough frames full of parts.
  construct: evoTree(
    ev('root', 'Reinforced Frame', '🪆', '+25% HP and +20% material drops.', 1, { hp: 0.25, drops: 0.2 }),
    [ev('wealth', 'Salvage Value', '💰', '+15% gold.', 5, { gold: 0.15 }), ev('horde', 'Assembly Line', '👥', '+12% spawns.', 4, { spawn: 0.12 }), ev('harvest', 'Plating', '💎', '+20% material drops but +10% HP.', 4, { drops: 0.2, hp: 0.1 })],
    [ev('wealth2', 'Scrap Value', '🪙', '+30% gold.', 3, { gold: 0.3 }), ev('sig', 'Spare Parts', '🔩', '+15% material drops and +5% gold.', 4, { drops: 0.15, gold: 0.05 }), ev('horde2', 'Production Run', '⚙️', 'Packs of 1 more and +10% spawns.', 2, { pack: 1, spawn: 0.1 })],
    { name: 'Animated Legion', icon: '👑', desc: '+40% gold and +30% spawns.', maxRank: 1, effect: { gold: 0.4, spawn: 0.3 } },
  ),
  // Dragons: few, tough, and sitting on a hoard.
  dragon: evoTree(
    ev('root', 'Dragon Hoard', '🐉', '+30% HP and +40% gold.', 1, { hp: 0.3, gold: 0.4 }),
    [ev('wealth', 'Gilded Lair', '💰', '+20% gold.', 6, { gold: 0.2 }), ev('horde', 'Clutch', '🥚', '+15% spawns.', 3, { spawn: 0.15 }), ev('harvest', 'Shed Scales', '💎', '+15% material drops.', 5, { drops: 0.15 })],
    [ev('wealth2', 'Golden Scales', '🪙', '+50% gold but 8% faster.', 3, { gold: 0.5, speed: 0.08 }), ev('sig', 'Wyrmblood', '🩸', '+15% gold and +10% material drops.', 4, { gold: 0.15, drops: 0.1 }), ev('harvest2', "Dragon's Bounty", '🦴', '+25% material drops.', 3, { drops: 0.25 })],
    { name: 'Elder Wyrm', icon: '👑', desc: '+75% gold and +40% material drops.', maxRank: 1, effect: { gold: 0.75, drops: 0.4 } },
  ),
  // Monstrosities: freaks of nature, rare and grotesque, prized for the strange parts they're made of.
  monstrosity: evoTree(
    ev('root', 'Aberrant Growth', '🐙', '+25% HP and +30% material drops.', 1, { hp: 0.25, drops: 0.3 }),
    [ev('wealth', "Collector's Prize", '💰', '+15% gold.', 5, { gold: 0.15 }), ev('pack', 'Spawning Pit', '🥚', '+15% spawns.', 4, { spawn: 0.15 }), ev('harvest', 'Strange Parts', '💎', '+15% material drops.', 5, { drops: 0.15 })],
    [ev('wealth2', 'Curiosity Trade', '🪙', '+40% gold but 8% faster.', 3, { gold: 0.4, speed: 0.08 }), ev('sig', 'Mutation', '🧬', '+15% material drops and +10% gold.', 4, { drops: 0.15, gold: 0.1 }), ev('harvest2', 'Grotesque Bounty', '🦴', '+35% material drops.', 3, { drops: 0.35 })],
    { name: 'Abomination', icon: '👑', desc: '+60% material drops and +40% gold.', maxRank: 1, effect: { drops: 0.6, gold: 0.4 } },
  ),
};

/** Signatures: each kind is worth the same 4 points as the plain centre node it replaces. */
const sigSplit = (name: string, icon: string, them: string) =>
  ev('sig', name, icon, `When slain, ${them} have a 25% chance to split into 2 smaller ones.`, 4, { split: 0.25 });
const sigFire = (name: string, icon: string, them: string, what: string, poison = false) =>
  ev('sig', name, icon, poison
    ? `${them} that die while Burning or Poisoned have a 10% chance to drop ${what} that poison Monsters that walk over them.`
    : `${them} that die while Burning have a 10% chance to drop burning ${what} that burn Monsters that walk over them.`, 4, { fireTrail: 0.1 });

/**
 * What a plant leaves behind with its burning-drop evolution (fireTrail): its own drop, of a damage type, and
 * (`poison`) whether dying Poisoned sets it off as well as dying Burning. Monsters not listed drop burning twigs.
 */
export const FIRE_TRAILS: Partial<Record<EnemyId, { material: MaterialId; dtype: DamageType; poison?: boolean }>> = {
  toadstool: { material: 'spore', dtype: 'poison', poison: true },
  manTrap: { material: 'thorn', dtype: 'fire' },
  treant: { material: 'sap', dtype: 'fire' },
};
const sigLunge = (name: string, icon: string, them: string) =>
  ({...ev('sig', name, icon, `+50% gold and material drops.\n${them} now lunge at Hunters when they get close enough.`, 1, { gold: 0.5, drops: 0.5, lunge: 1 }), cost: 4 });
const sigLoot = (name: string, icon: string, area: string) =>
  ev('sig', name, icon, `+2.5% chance to drop Loot from the ${area}.`, 4, { loot: 0.025 });
/** A predator that also carries gear: its lunge, and the loot a full Loot signature gives (10%), in one node. */
const sigLungeLoot = (name: string, icon: string, them: string, area: string) =>
  ({...ev('sig', name, icon, `+50% gold and material drops, and +10% chance to drop Loot from the ${area}.\n${them} now lunge at Hunters when they get close enough.`, 1, { gold: 0.5, drops: 0.5, lunge: 1, loot: 0.1 }), cost: 4 });
/** A swarm that also carries gear: it splits, and each rank adds a Loot chance too. */
const sigSplitLoot = (name: string, icon: string, them: string, area: string) =>
  ev('sig', name, icon, `When slain, ${them} have a 25% chance to split into 2 smaller ones, and +2.5% chance to drop Loot from the ${area}.`, 4, { split: 0.25, loot: 0.025 });
const sigRise = (name: string, icon: string, them: string) =>
  ev('sig', name, icon, `When slain, ${them} have a 15% chance to rise again once, at half their HP.`, 4, { rise: 0.15 });
const sigBurst = (name: string, icon: string, them: string) =>
  ev('sig', name, icon, `When slain, ${them} have a 15% chance to burst, dealing half their max HP to every monster close by.`, 4, { burst: 0.15 });

/** Monsters with a signature of their own in their tree's centre (the Woods monsters have whole trees of their own). */
const EVO_SIGNATURES: Partial<Record<EnemyId, EvoSpec>> = {
  // Slimes and swarms split.
  umbralOoze: sigSplit('Splitting Ooze', '🫧', 'Umbral Oozes'),
  magmaSlime: sigSplit('Molten Split', '🔥', 'Magma Slimes'),
  cloudling: sigSplit('Cloudburst', '☁️', 'Cloudlings'),
  shadowSlime: sigSplit('Shadow Split', '🌑', 'Shadow Slimes'),
  fireDrake: sigSplit('Brood Hatch', '🥚', 'Broodmothers'),
  rockMite: sigSplit('Mite Swarm', '🪨', 'Rock Mites'),
  imp: sigSplitLoot('Imp Swarm', '😈', 'Imps', 'Ember Mines'),
  puppet: sigSplit('Severed Strings', '🪆', 'Possessed Puppets'),
  // Plants leave burning debris.
  toadstool: sigFire('Toxic Caps', '🍄', 'Toadstools', 'their poisonous caps', true),
  manTrap: sigFire('Burning Thorns', '🔥', 'Walking Man Traps', 'thorns'),
  treant: sigFire('Burning Sap', '🪵', 'Treants', 'sap'),
  // Predators lunge.
  brownBear: sigLunge('Bear Charge', '🐻', 'Brown Bears'),
  bat: sigLunge('Blood Dive', '🦇', 'Vampire Bats'),
  gloomcrawler: sigLunge('Skittering Ambush', '🕷️', 'Gloomcrawlers'),
  deepLurker: sigLungeLoot('From the Deep', '🦑', 'Abyssal Lurkers', 'Shadowy Depths'),
  hellhound: sigLunge('Hellfire Pounce', '🔥', 'Hellhounds'),
  iceWolf: sigLunge('Pack Leader', '🐺', 'Ice Wolves'),
  yeti: sigLungeLoot('Avalanche Charge', '❄️', 'Polar Bears', 'Frost Peaks'),
  griffin: sigLunge('Diving Talons', '🦅', 'Griffins'),
  iceWyvern: sigLunge('Diving Strike', '🐉', 'Ice Wyverns'),
  chimera: sigLunge('Three-Headed Pounce', '🦁', 'Chimeras'),
  behemoth: sigLunge('Stampede', '🐘', 'Behemoths'),
  // Hoarders drop loot.
  // (Every area has a monster that carries gear and has a Loot node like these; see LOOT_CARRIERS.)
  stoneGolem: sigLoot('Buried Treasure', '💰', 'Fey Grove'),
  cultist: sigLoot('Ritual Offerings', '🕯️', 'Restless Graveyard'),
  necromancer: sigLoot('Grave Robbing', '⚰️', 'Forbidden Crypt'),
  possessedArmor: sigLoot('Hollow Armory', '🛡️', 'Forbidden Crypt'),
  kobold: sigLoot('Shiny Hoard', '💎', 'Venom Caverns'),
  caveTroll: sigLoot('Bone Pile', '🦴', 'Venom Caverns'),
  frostGiant: sigLoot('Frozen Treasure', '🧊', 'Ascendant Steps'),
  skyKnight: sigLoot('Spoils of War', '⚔️', 'Cloud Fortress'),
  succubus: sigLoot('Stolen Hearts', '💋', 'Void Rift'),
  darkKnight: sigLoot('Fallen Arms', '🗡️', 'Void Rift'),
  voidWyrm: sigLoot("Wyrm's Hoard", '💰', 'Void Rift'),
  astralSentinel: sigLoot('Star-Forged Relics', '🌟', 'Meteor Field'),
  // The undead rise again.
  skeleton: sigRise('Reassemble', '💀', 'Skeletons'),
  zombie: sigRise('Undying', '🧟', 'Zombies'),
  boneKnight: sigRise('Oath Unbroken', '🛡️', 'Bone Knights'),
  mummy: sigRise('Unwrapped', '🧻', 'Mummies'),
  wraith: sigRise('Restless Spirit', '👻', 'Snow Wraiths'),
  lich: sigRise('Phylactery', '📿', 'Liches'),
  // Elementals and volatile things burst.
  pixie: sigBurst('Pixie Dust Burst', '✨', 'Pixies'),
  shadowWisp: sigBurst('Gloom Burst', '🌑', 'Shadow Haunts'),
  lavaGolem: sigBurst('Bloated Burst', '🤢', 'Toxic Bloats'),
  frostSprite: sigBurst('Frost Nova', '❄️', 'Frost Sprites'),
  glacialGolem: sigBurst('Shatter', '🧊', 'Glacial Golems'),
  stormTitan: sigBurst('Overload', '⚡', 'Storm Titans'),
  meteorite: sigBurst('Impact', '☄️', 'Meteorites'),
  cometWisp: sigBurst('Starfall', '🌠', 'Comet Wisps'),
  meteorGolem: sigBurst('Meteoric Core', '☄️', 'Meteor Golems'),
  horror: sigBurst('Void Rupture', '🕳️', 'Void Horrors'),
  starEater: sigBurst('Supernova', '🌟', 'Star Eaters'),
};

/** A node placed by hand (a monster's own tree, from the Skill Trees editor). */
const evn = (id: string, name: string, icon: string, desc: string, maxRank: number, effect: EvoNode['effect'], row: number, col: number, requires: string[], cost = 1): EvoNode => ({ id, name, icon, desc, maxRank, effect, row, col, requires, cost });

/**
 * Monsters with their own evolution tree instead of their archetype's (designed in the Skill Trees editor). The
 * capstone's desc is used as written (it already names the Legacy's drop); each tree still totals the 29 points of
 * levels 2–30.
 */
const EVO_OWN_TREES: Partial<Record<EnemyId, EvoNode[]>> = {
  greenSlime: [
    evn('root', 'Gelatinous Bulk', '🟢', '+25% HP and +25% gold.', 1, { hp: 0.25, gold: 0.25 }, 0, 1, []),
    evn('wealth', 'Sticky Coins', '💰', '+15% gold.', 5, { gold: 0.15 }, 1, 0, ['root']),
    evn('ooze', 'Slime Squad', '🫧', 'Increase Horde size by 1.', 3, { pack: 1 }, 1, 1, ['root']),
    evn('horde', 'Ooze Trail', '👥', '+12% spawns.', 5, { spawn: 0.12 }, 1, 2, ['root']),
    evn('wealth2', 'Treasure Gel', '🪙', '+20% gold.', 5, { gold: 0.2 }, 2, 0, ['wealth', 'ooze']),
    evn('horde2', 'Splitting Slime', '🫧', 'When slain, Green Slimes have a 25% chance to split into 2 smaller slimes.', 4, { split: 0.25 }, 2, 1, ['wealth', 'ooze', 'horde']),
    evn('harvest2', 'Bursting Ooze', '💧', '+15% material drops.', 5, { drops: 0.15 }, 2, 2, ['ooze', 'horde']),
    evn('capstone', "A Green Slime's Legacy", '👑', '+50% gold\n+30% drops.\nAll Slime type monsters have a small chance to drop Green Slime.', 1, { gold: 0.5, drops: 0.3 }, 3, 1, ['wealth2', 'horde2', 'harvest2']),
  ],
  twiggling: [
    evn('root', 'Deep Roots', '🌿', '+30% HP\n+20% Material Drops', 1, { hp: 0.3, drops: 0.2 }, 0, 1, []),
    evn('harvest', 'Kindling Harvest', '💎', '+15% Material Drops.', 6, { drops: 0.15 }, 1, 0, ['root']),
    evn('horde2', 'Fire Starter', '🍄', 'Twigglings that die while Burning have a 10% chance to leave burning sticks on the ground that damage Monsters that walk over them.', 4, { fireTrail: 0.1 }, 1, 1, ['root']),
    evn('horde', 'Spreading Spores', '👥', '+15% spawns.', 6, { spawn: 0.15 }, 1, 2, ['root']),
    evn('harvest2', 'Bountiful Bundle', '🌸', '+30% material drops.', 3, { drops: 0.3 }, 2, 0.5, ['harvest', 'horde2']),
    evn('rooted', 'Golden Sap', '🪙', '+20% gold and 10% slower.', 3, { gold: 0.2, speed: -0.1 }, 2, 1.5, ['horde2', 'horde']),
    evn('capstone', "A Twiggling's Legacy", '👑', '+50% Material Drops\n+40% gold.\nAll Plant type Monsters have a small chance to drop Twigs.', 1, { drops: 0.5, gold: 0.4 }, 3, 1, ['horde2', 'harvest2', 'rooted'], 6),
  ],
  wolf: [
    evn('root', 'Thick Hide', '🐾', '+20% HP and +20% material drops.', 1, { hp: 0.2, drops: 0.2 }, 0, 1, []),
    evn('wealth', 'Hunting Grounds', '💰', '+15% gold.', 7, { gold: 0.15 }, 1, 0, ['root']),
    evn('horde2', 'Hunter Hunter', '🐺', '+50% Gold and Material Drops\nWolves now lunge at Hunters when they get close enough.', 1, { gold: 0.5, drops: 0.5, lunge: 1 }, 1, 1, ['wealth', 'harvest'], 3),
    evn('harvest', 'Valuable Pelts', '💎', '+15% material drops.', 7, { drops: 0.15 }, 1, 2, ['root']),
    evn('wealth2', 'Prized Pelts', '🪙', '+40% gold but 8% faster.', 3, { gold: 0.4, speed: 0.08 }, 2, 0.5, ['wealth']),
    evn('harvest2', 'Alpha Stock', '🦴', '+25% material drops.', 3, { drops: 0.25 }, 2, 1.5, ['harvest']),
    evn('capstone', "A Forest Wolf's Legacy", '👑', '+40% gold\n+25% spawns\nAll Beast type Monsters have a small chance to drop Beast Bones.', 1, { gold: 0.4, spawn: 0.25 }, 3, 1, ['horde2', 'wealth2', 'harvest2'], 5),
  ],
  goblin: [
    evn('root', 'Loot Sacks', '👤', '+10% HP and +30% gold.', 1, { hp: 0.1, gold: 0.3 }, 0, 1, []),
    evn('wealth', 'Stolen Wealth', '💰', '+20% gold.', 6, { gold: 0.2 }, 1, 0, ['root']),
    evn('horde', 'Angry Horde', '👥', '+12% spawns.', 4, { spawn: 0.12 }, 1, 1, ['root']),
    evn('harvest', 'Supply Lines', '💎', '+10% material drops.', 3, { drops: 0.1 }, 1, 2, ['root']),
    evn('wealth2', 'War Chest', '🪙', '+35% gold.', 3, { gold: 0.35 }, 2, 0, ['wealth', 'horde']),
    evn('bounties', 'Scavenged Goods', '📜', '+2.5% chance to drop Loot from the Wandering Woods.', 4, { loot: 0.025 }, 2, 1, ['wealth', 'horde', 'harvest']),
    evn('horde2', 'Warbands', '⚔️', 'Packs of 1 more and +10% spawns.', 3, { pack: 1, spawn: 0.1 }, 2, 2, ['horde', 'harvest']),
    evn('capstone', "A Goblin's Legacy", '👑', '+50% gold and +20% spawns.\nAll Humanoid type Monsters have a small chance to drop Scrap.', 1, { gold: 0.5, spawn: 0.2 }, 3, 1, ['wealth2', 'bounties', 'horde2'], 5),
  ],
};

/**
 * Legacies: a monster's capstone passes something on to every monster of its archetype, a small chance to
 * drop a material. Some monsters whose boss version is their area's Guardian pass on the Guardian's material (fully
 * evolved Pixies: the Pixie Queen's); the rest pass on their rarest drop, or their only one (Green Slimes).
 */
const LEGACY_GUARDIAN: Partial<Record<EnemyId, EnemyId>> = {
  pixie: 'pixieQueen',
  skeleton: 'skeletonKing',
  mummy: 'awokenLich',
  gazingEye: 'beholdenWatcher',
  imp: 'demonLord',
};
/** A Legacy's share of each monster's drop chance: a Guardian's material, a monster's only drop, or half of its rarest extra drop's share. */
export const LEGACY_GUARDIAN_SHARE = 0.1;
/** Monsters whose Legacy passes on their own main drop rather than their rarest extra one (Brown Bear: Bear Claws). */
const LEGACY_OWN = new Set<EnemyId>(['brownBear']);
export const LEGACY_OWN_SHARE = 0.25;
export const LEGACY_EXTRA_SHARE = 0.5;

/** What a monster's Legacy passes on to every monster of its archetype. */
export function evoLegacy(def: EnemyDef): { material: MaterialId; share: number } {
  const boss = LEGACY_GUARDIAN[def.id];
  if (boss) return { material: enemyDef(boss).material, share: LEGACY_GUARDIAN_SHARE };
  if (LEGACY_OWN.has(def.id)) return { material: def.material, share: LEGACY_OWN_SHARE };
  const extras = enemyExtraDrops(def);
  if (!extras.length) return { material: def.material, share: LEGACY_OWN_SHARE };
  const rarest = extras.reduce((a, b) => (b.share < a.share ? b : a));
  return { material: rarest.material, share: rarest.share * LEGACY_EXTRA_SHARE };
}

/**
 * Every monster's own evolution tree: its archetype's eight nodes, with the capstone as the monster's Legacy
 * (its archetype's capstone bonus for itself, plus a drop for every monster of its archetype).
 */
function monsterEvoTree(def: EnemyDef): EvoNode[] {
  const legacy = evoLegacy(def);
  const kind = ARCHETYPES[def.archetype].name;
  const own = EVO_OWN_TREES[def.id];
  const sig = EVO_SIGNATURES[def.id];
  return (own ?? EVO_TREES[def.archetype]).map((n) =>
    n.id === 'sig' && sig ? {...n,...sig } :
    n.id === 'capstone'
      ? {
         ...n,
          name: `A ${def.name}'s Legacy`,
          desc: own ? n.desc : `${n.desc}\nAll ${kind} type Monsters have a small chance to drop ${materialDef(legacy.material).name}.`,
          legacy,
        }
      : n,
  );
}

/**
 * Evolution row gates, like the Hunters' skill trees' (rowGates): points a monster must have spent in its tree before
 * a row opens. The root's row is always open, its branches need the root, the upper row 10 points and the Legacy 20.
 * Every tree has at least 14 points below the upper row and 23 below the Legacy, so each gate can be met.
 */
export const EVO_ROW_GATES: Partial<Record<number, number>> = { 1: 1, 2: 10, 3: 20 };

export const MONSTER_EVO_TREES = Object.fromEntries(ENEMIES.map((e) => [e.id, monsterEvoTree(e)])) as Record<EnemyId, EvoNode[]>;

export const evoNode = (id: EnemyId, node: string): EvoNode | undefined => MONSTER_EVO_TREES[id].find((n) => n.id === node);

// ---- Hunters: extra hunters you recruit and station in areas ----
export type HunterId =
  | 'alchemist'
  | 'glimmer'
  | 'ranger'
  | 'bard'
  | 'druid'
  | 'thief'
  | 'lance'
  | 'puppeteer'
  | 'blacksmith'
  | 'wilhelm'
  | 'celeste'
  | 'scavenger'
  | 'enchantress'
  | 'osteomancer'
  | 'haunter'
  | 'bloodblade'
  | 'artificer'
  | 'archivist'
  | 'gambler'
  | 'lichlord'
  | 'spaceslime'
  | 'alien'
  | 'riftwalker';

// ---- Damage types: every attack deals one. Weapons carry a type; without one, a Hunter uses their own. ----
export type DamageType = 'physical' | 'fire' | 'acid' | 'frost' | 'radiant' | 'poison' | 'arcane' | 'decay' | 'lightning' | 'void';

/**
 * Status effects: a hit of these types has a chance (the weapon's `proc`, or the Hunter's own without one) to:
 * Fire: burn (`share` of the hit again over `duration`). Poison: poison (the same, slower and longer).
 * Frost: chill (half speed). Acid: drop an acid puddle that hurts everything in it. Radiant: a radiant burst
 * around the target. Decay: a dark aura on the monster that hurts the monsters around it. Arcane: strip its
 * resistances for a while. Lightning: arc to another monster nearby, hurting everything on the way.
 * Void has no effect. New procs refresh rather than stack.
 */
export const STATUS = {
  /** Burns can spread: each tick, a `spreadChance` to ignite each monster within `spreadRadius` of its edge, at `spreadFalloff` strength. */
  burn: { share: 0.3, duration: 2, spreadChance: 0.1, spreadRadius: 18, spreadFalloff: 0.5 },
  /** Poison also deals `maxHp[rarity]` of the monster's max HP over its duration (by the weapon's rarity; ×`guardian` on Guardians). */
  poison: {
    share: 0.4,
    duration: 4,
    maxHp: { common: 0.01, uncommon: 0.015, rare: 0.02, veryRare: 0.025, legendary: 0.03, exotic: 0.035, relic: 0.04, artifact: 0.05, exalted: 0.06 } as Record<Rarity, number>,
    guardian: 0.1,
  },
  chill: { duration: 1.2 },
  /** Each tick hurts everything in the puddle for `share` of the hit. */
  acid: { share: 0.15, duration: 3, radius: 38 },
  burst: { share: 0.6, radius: 65 },
  /** Each tick the aura hurts monsters within `radius` of its bearer for `share` of the hit. */
  aura: { share: 0.12, duration: 4, radius: 55 },
  expose: { duration: 4 },
  /**
   * Lightning arcs from the monster it hits to another creature within `radius` of it (any one, at random),
   * dealing `share` of the hit to that creature and to every creature the arc passes through on the way.
   */
  arc: { share: 0.6, radius: 110 },
  /** Void opens a gravity well on the monster it hits: for `duration`s, monsters within `radius` are pulled toward it at `pull` units/s (Guardians and Void-resistant monsters hold their ground). */
  well: { duration: 1.5, radius: 90, pull: 128 },
  /**
   * Bleeding (Physical): `share` of the hit again over `duration`. The only effect that stacks: each bleed is
   * its own instance, up to `maxStacks` at once (a new one replaces the oldest).
   */
  bleed: { share: 0.25, duration: 3, maxStacks: 8 },
  /** Seconds between damage-over-time ticks. */
  tick: 0.5,
};
/** Rough extra damage each type's effect adds when it always procs, for the background model (scaled by proc chance). */
export const STATUS_MODEL: Partial<Record<DamageType, number>> = { physical: 1.25, fire: 1.4, poison: 1.5, acid: 1.4, radiant: 1.5, decay: 1.4, arcane: 1.1, lightning: 1.5, void: 1.15 };

/** How long a Hunter's attacks pause after their shield deflects a projectile (seconds). */
export const SHIELD_DEFLECT_PAUSE = 1;

/** Monsters that fly (or float): they pass over the battlefield's rocks, trees and coffins instead of going around. */
export const FLYING: ReadonlySet<EnemyId> = new Set<EnemyId>([
  'pixie', 'bat', 'graveWraith', 'crow', 'duskmoth', 'shadowWisp', 'gazingEye', 'frostSprite', 'wraith', 'harpy', 'snowOwl', 'griffin',
  'iceWyvern', 'cloudling', 'thunderbird', 'valkyrie', 'cometWisp', 'starEater', 'shade', 'watcher', 'voidWyrm', 'beholdenWatcher', 'skeletonKing', 'frostGargoyle',
]);

/**
 * Damage types: name, look, and the status effect a weapon's hits can set off. `effect` gives the numbers (advanced
 * tooltips); `simple` says what it does in plain words (the default tooltips).
 */
export const DAMAGE_TYPES: Record<DamageType, { name: string; icon: string; color: string; effect?: string; simple?: string }> = {
  physical: { name: 'Physical', icon: '🗡️', color: '#e8e8e8', effect: `Bleeds: ${STATUS.bleed.share * 100}% of the hit again over ${STATUS.bleed.duration} seconds. Bleeds stack (up to ${STATUS.bleed.maxStacks})`, simple: 'Has a chance to make monsters bleed, dealing damage over a short time. Bleeds stack.' },
  fire: { name: 'Fire', icon: '🔥', color: '#ff7a2a', effect: `Burns: ${STATUS.burn.share * 100}% of the hit again over ${STATUS.burn.duration} seconds, and can spread to monsters right next to it`, simple: 'Has a chance to set monsters on fire, burning them for a short time. The flames can spread to monsters right next to them.' },
  acid: { name: 'Acid', icon: '🧪', color: '#c6f03a', effect: `Acid puddle: hurts everything in it for ${STATUS.acid.duration} seconds`, simple: 'Has a chance to leave an acid puddle that hurts every monster in it for a short time.' },
  frost: { name: 'Frost', icon: '❄️', color: '#8fdcff', effect: `Chills: half speed for ${STATUS.chill.duration} seconds`, simple: 'Has a chance to chill monsters, slowing them down for a short time.' },
  radiant: { name: 'Radiant', icon: '✨', color: '#ffe36e', effect: `Radiant burst: ${STATUS.burst.share * 100}% of the hit to everything nearby`, simple: 'Has a chance to burst with light, hurting every monster nearby.' },
  poison: { name: 'Poison', icon: '☠️', color: '#6fdc5a', effect: `Poisons: ${STATUS.poison.share * 100}% of the hit again over ${STATUS.poison.duration} seconds, plus a share of its max HP (more from rarer weapons, less on Guardians)`, simple: 'Has a chance to apply the poison condition, dealing continuous damage for a short duration.' },
  arcane: { name: 'Arcane', icon: '🔮', color: '#c08cff', effect: `Exposes: removes its resistances for ${STATUS.expose.duration} seconds`, simple: 'Has a chance to expose monsters, stripping away their resistances for a short time.' },
  decay: { name: 'Decay', icon: '🥀', color: '#b09a60', effect: `Dark aura: it hurts the monsters around it for ${STATUS.aura.duration} seconds`, simple: 'Has a chance to wrap monsters in a dark aura that hurts the monsters around them.' },
  lightning: { name: 'Lightning', icon: '⚡', color: '#8fb4ff', effect: `Arcs: ${STATUS.arc.share * 100}% of the hit jumps to another creature nearby, striking everything it passes through`, simple: 'Has a chance to arc to another monster nearby, striking everything it passes through.' },
  void: { name: 'Void', icon: '🌀', color: '#ff5fd7', effect: `Gravity well: for ${STATUS.well.duration} seconds it's held where it stands and pulls the monsters around it in toward itself`, simple: 'Has a chance to open a gravity well: the monster is held in place and pulls the monsters around it in.' },
};

/**
 * A Guild Hunter's signature ability, used on a cooldown alongside the attacks of the weapon they hold:
 * Andrejz's potions, Glimmer's fireballs, Deku's wolves, Theon's puppets. Its damage per hit is `damage` ×
 * their shot damage (so their weapon powers it); its radius is `radius` × their area bonuses (gear, tree, level).
 * `ticks` is how many times it hits (a puddle ticks), and `crowd` how many monsters it typically catches, for
 * the background model. Summons copy the weapon's damage type and status effects; the others keep their own.
 */
/**
 * Galladair's Arrow Rain: arrows land `rate` a second for `time` seconds (plus `perShot` for every extra arrow per
 * shot), each hitting a spot `arrow` wide; the rain spreads `perPierce` wider for each point of piercing.
 */
// Ability power lengthens a rain without end, so late in the game hundreds fall at once: past `busy` of them, only
// that many rains' worth of arrows land, each hitting as much harder (the same damage on average, at a bounded cost).
export const ARROW_RAIN = { time: 1.5, perShot: 0.75, rate: 8, arrow: 18, perPierce: 0.2 };

export interface HunterSpecial {
  kind: 'potion' | 'fireball' | 'summon' | 'punch' | 'spikes' | 'wave' | 'recall' | 'dice' | 'charm' | 'laser' | 'rain' | 'rift' | 'projection' | 'hammer' | 'runes';
  /** What it's called on the Hunter's card ("Potions", "Wolves"...). */
  name: string;
  damageType: DamageType;
  /** Chance it triggers its type's status effect (summons use their weapon's). */
  proc?: number;
  cooldown: number;
  damage: number;
  radius: number;
  ticks: number;
  crowd: number;
  /** Summons: what they look like and are, how many come (2 by default), and how long they stay (6s by default). */
  summon?: { look: 'wolf' | 'puppet' | 'skeleton'; type: SummonType; count?: number; life?: number };
  /** Punches: how hard they knock monsters back (Guardians hold their ground) and how wide the blow is, in radians. */
  knock?: number;
  arc?: number;
  /** Bone spikes: seconds the monsters they hit are held in place (Guardians a quarter as long). */
  hold?: number;
  /** Crimson Wave: how wide the surge is (it runs `radius` long). Eye Lasers: how wide the beam is. */
  width?: number;
  /**
   * Id's Rifts: `count` rifts tear open near the monsters for `life` seconds, each loosing `bolts` homing void bolts
   * that explode where they strike (`radius` wide, for `damage` × his hit to everything in it).
   */
  rift?: { count: number; bolts: number; life: number };
  /**
   * Celeste's Astral Projection: a copy of her appears somewhere on the field for `life` seconds, attacking exactly as
   * she does, then explodes (`radius` wide, for `damage` × her hit to everything in it).
   */
  projection?: { life: number };
  /**
   * Kargesh's Forge Hammer: thrown at a monster, it lands with an anvil-strike shockwave (`radius` wide, `damage` × his
   * hit, knocking back by `knock`) that cracks the armour of everything it hits (Exposed: resistances count for
   * nothing for `expose` seconds), and showers `sparks` sparks around it, each `spark` × his hit where it falls.
   */
  hammer?: { expose: number; sparks: number; spark: number };
  /**
   * Marceline's Rune Circle: a circle of runes `radius` wide under a monster, pulsing once for each of `types`, `gap`
   * seconds apart, each pulse `damage` × her hit in that type to everything in it, its status effect certain.
   */
  runes?: { types: DamageType[]; gap: number };
  describe: string;
}

/**
 * What makes a Guild Hunter available to recruit: completing an event of their area a number of times; slaying a
 * number of one monster, or of one kind of monster in an area; training your Hunters a number of times in all (your
 * Hunter's and every recruited Guild Hunter's levels together); or holding a sum of gold at once. Once met, it stays
 * met (spending the gold doesn't lock them again).
 */
export type HunterUnlock =
  | { event: string; times: number }
  | { kills: number; enemy: EnemyId }
  | { kills: number; archetype: Archetype; area: AreaId }
  | { trains: number }
  | { gold: number };

export interface HunterDef {
  id: HunterId;
  name: string;
  title: string;
  icon: string;
  color: string;
  /** Their home area (shown on their card). */
  area: AreaId;
  /** What it takes before they can be recruited (see HunterUnlock). */
  unlock: HunterUnlock;
  /** Shown on their card while locked: where they are and what it takes to win them over. */
  story: string;
  /** Their title after ascending. */
  ascendedTitle: string;
  recruitCost: number;
  /** Their signature ability on a cooldown (they otherwise fight with their weapon's attacks). */
  special?: HunterSpecial;
  /**
   * Ba'al's sound waves, a built-in Focus: every `every` attacks a blast of music notes rings out around him, hitting
   * every monster within `reach` (× his area size) once, for `damage` × his hit.
   */
  songWave?: { every: number; reach: number; damage: number };
  /**
   * Lance's holy spear: every `every` attacks a great spear of light thrusts out toward his target, `length` long
   * (× his area size) and `width` wide, striking every monster on it for `damage` × his hit as Radiant; each it
   * strikes has a `proc` chance to set off Radiant's burst.
   */
  holySpear?: { every: number; length: number; width: number; damage: number; proc: number };
  /**
   * Wilhelm: two ranged weapons. He fires his primary, and when it starts a reload he switches to his secondary
   * until the primary is ready again (a secondary gun firing until its own reload, a bow or the like just until
   * the primary is ready). A primary that never reloads, he never switches from.
   */
  backupGun?: boolean;
  /** Damage multiplier against one archetype. */
  bane?: { archetype: Archetype; mult: number };
  /** Multipliers on gold / material drops from their kills. */
  gold?: number;
  drops?: number;
  /** One line for their card in the Hunters tab; `ability` is the full text in their expanded view. */
  short: string;
  /** Short description of what makes them special, shown on their card. */
  ability: string;
  /** Their summons of this type hit this much harder (Deku's Beasts, Theon's Constructs), whatever summoned them. */
  summonBonus?: { type: SummonType; mult: number };
  /** Their song: every other Hunter fighting in the same area attacks this much faster (Ba'al). */
  inspire?: number;
  /**
   * Alias's Flurry of Knives: `crit` more crit chance, and each critical hit on a monster throws `daggers` daggers at
   * the monsters within `reach` around it, each for `damage` × his hit. A flurry's daggers can crit and throw a
   * flurry of their own, `depth` throws deep at most.
   */
  flurry?: { crit: number; daggers: number; reach: number; damage: number; depth: number };
  /** Wherever they're stationed, every kill there pays this much more gold, and loot drops this much more often (Alias). */
  areaGold?: number;
  areaLoot?: number;
  /**
   * Reginald the Artificer: every Hunter in his area (him included) uses their gear as if it had this many more
   * stars; a piece already at 5★ gets what the stars past it would give (see the 6★ entries of the star tables).
   */
  tinker?: number;
  /**
   * Ted the Gambler's Double or Nothing: every kill in his area has a `double` chance to pay twice the gold and
   * materials, and a `bust` chance to pay nothing (Guardians excepted).
   */
  gamble?: { double: number; bust: number };
  /**
   * Id's Time Slip: every Hunter in his area (him included) has their cooldowns this much shorter; ascending him
   * adds RIFT_QUICKEN_STEP, and his ascended capstone another.
   */
  quicken?: number;
  /** Equipment slots (defaults to Weapon, Armor, Accessory). */
  slots?: SlotDef[];
  /**
   * Gideon's Bone Wall: when he's stunned, a ring of bone rises around every Hunter for `duration` seconds and no
   * monster can get through it (they crowd at the wall). Its own cooldown; his spikes wait while it stands.
   */
  wall?: { name: string; cooldown: number; duration: number; radius: number; describe: string };
  /** Lilith: their strikes deal this share of their damage again as Decay, and their kills release ghosts (GHOSTS). */
  haunt?: { decay: number };
}

/**
 * Lilith's ghosts: a kill has `chance` (plus their tree's Restless Dead) to release one. It flies to a random spot at
 * `speed` and haunts it for `life` seconds (longer with their Lingering nodes): every half second, Decay damage of
 * `damage` × their shot to the monsters within `radius` (× their area size). A monster dying in a haunt has `spread`
 * chance to become a ghost too (thinning down a chain like other kill effects). At most `max` ghosts at once.
 */
export const GHOSTS = { chance: 0.1, spread: 0.25, life: 3, speed: 170, radius: 42, damage: 0.3, max: 6 };

/**
 * Area effects grow with a Hunter's level: +3% per level (×1.75 at Lv 26, ×2.5 at Lv 51, ×7 at Lv 200), which keeps
 * pace with the later areas' wider views as a typical player levels, and keeps growing past them.
 */
export const AOE_PER_LEVEL = 0.03;
/**
 * Fireburst's burst grows with area-size upgrades and level like every area effect, but only up to this many times
 * its own radius: its kills set off more bursts, and at full size a chain of them covered the whole battlefield.
 */
export const FIREBURST_MAX_GROW = 1.6;
/** Thunderclap: a struck monster's bolt reaches any other monster within this many tap radii of the tap. */
export const THUNDER_ARC_REACH = 2;
/**
 * A Focus's burst or wave (and Ba'al's sound waves) reaches at most this share of the way from the middle of the
 * field to its nearest edge, so a big Focus late on still leaves most of a small room (the Silent Crypt) alone.
 */
export const FOCUS_VIEW_SHARE = 0.55;

/** Every Hunter's base range with a shooting weapon (scaled by its class), in world units. */
export const MAIN_RANGE = 250;
/** How far the battlefield is zoomed out: 0.6 = everything drawn at 60% size, so you see more of the field. */
export const FIELD_ZOOM = 0.6;
/** Each area's battlefield is this much bigger than the Wandering Woods', per area after it. */
export const AREA_GROWTH = 0.1;
/**
 * How big an area's battlefield is next to the Wandering Woods': 10% more per area (the Fey Grove 110%,
 * the Meteor Field 200%). The view zooms out to fit it, so Hunters and monsters are drawn smaller.
 */
export const areaScale = (area: AreaId): number => 1 + AREA_GROWTH * Math.max(0, AREAS.findIndex((a) => a.id === area));
/**
 * From the Shadowy Depths on, the view zooms out this much further (on top of each area's growth): the Hunters
 * are drawn smaller, with open ground round them for the monsters that keep their distance and shoot.
 */
export const DEEP_ZOOM_OUT = 0.6;
/** How much more of the field an area's view shows than the Woods' (its size, and the Depths' extra step on). */
export const viewScale = (area: AreaId): number => areaScale(area) + (AREAS.findIndex((a) => a.id === area) >= AREAS.findIndex((a) => a.id === 'depths') ? DEEP_ZOOM_OUT : 0);
/**
 * Monsters walk faster in bigger areas, so the longer way in from the edge of a wider view doesn't leave the Hunters
 * idle: this share of an area's extra view size goes on their speed (the Fey Grove +3.5%, the Forbidden Crypt +10.5%,
 * the Shadowy Depths +35%, the Void Rift +60%), on top of each area's own speed.
 */
export const AREA_WALK_SHARE = 0.35;
export const areaWalkMult = (area: AreaId): number => 1 + AREA_WALK_SHARE * (viewScale(area) - 1);
/**
 * Big screens (a tablet, an unfolded phone, a computer) zoom the battlefield in a little: by the battlefield's
 * shorter side next to a phone's (SCREEN_REF CSS px), to the SCREEN_ZOOM_POW power, up to SCREEN_ZOOM_MAX. A
 * phone stays at 1; a big screen still shows more of the field than a phone, but not so much that everything on it
 * is tiny.
 */
export const SCREEN_REF = 400;
export const SCREEN_ZOOM_POW = 0.75;
export const SCREEN_ZOOM_MAX = 2;
export const screenZoom = (w: number, h: number): number => Math.min(SCREEN_ZOOM_MAX, Math.max(1, (Math.min(w, h) / SCREEN_REF) ** SCREEN_ZOOM_POW));
/** The battlefield's zoom in an area. */
export const fieldZoom = (area: AreaId): number => FIELD_ZOOM / viewScale(area);
/** Seconds for a Paladin-style guard to regain one charge. */
export const GUARD_RECHARGE = 4;

export const HUNTERS: HunterDef[] = [
  {
    id: 'alchemist', name: 'Andrejz', title: 'Alchemist', icon: '⚗️', color: '#7be07b', area: 'forest', recruitCost: 150, bane: { archetype: 'slime', mult: BANE_BASE },
    short: 'Lobs poison potions; slays Slimes.',
    unlock: { event: 'slimeSwarm', times: 1 },
    ascendedTitle: 'Archalchemist',
    story: "Andrejz is in the Wandering Woods doing research on Slimes, with an idea for a new potion, but he needs far more test subjects than he can catch. Survive a Slime Swarm, and Andrejz will help you hunt monsters.",
    ability: 'Every 4 seconds, lobs a potion that leaves a poison puddle. Deals 50% bonus damage to Slimes. Uses ranged or magic weapons.',
    slots: [{ kind: 'weapon', label: 'Weapon', accepts: ['weapon', 'magic'] }, { kind: 'armor', label: 'Armor' }, { kind: 'accessory', label: 'Accessory' }],
    special: { kind: 'potion', name: 'Potions', damageType: 'poison', cooldown: 4, damage: 0.35, radius: 45, ticks: 6, crowd: 2.5, describe: 'Every 4 seconds, lobs a potion whose poison puddle keeps hurting. His weapon\'s damage powers it.' },
  },
  {
    id: 'ranger', name: 'Galladair', title: 'Ranger', icon: '🏹', color: '#c09060', area: 'forest', recruitCost: 2_000, bane: { archetype: 'beast', mult: BANE_BASE },
    short: 'Rains arrows on monsters; slays Beasts.',
    unlock: { event: 'guardian-forest', times: 1 },
    ascendedTitle: 'Pathfinder',
    story: 'Galladair\'s home on the edge of the Wandering Woods is being threatened by monsters. Help her defeat the Woods\' Guardian, and she will fight by your side.',
    ability: 'Every 6 seconds, rains arrows down on the battlefield. Deals 50% bonus damage to Beasts.',
    special: {
      kind: 'rain',
      name: 'Arrow Rain',
      damageType: 'physical',
      cooldown: 6,
      damage: 0.5,
      radius: 55,
      ticks: 1,
      crowd: 1,
      describe: `Every 6 seconds, arrows rain down around the nearest monster for ${ARROW_RAIN.time} seconds, ${ARROW_RAIN.rate} a second, each hitting what it lands on for half her weapon's damage. Each point of piercing widens the rain by ${ARROW_RAIN.perPierce * 100}% and each extra arrow per shot (from her skills or her gear) makes it last ${ARROW_RAIN.perShot} seconds longer. Her weapon's attack speed and area size widen it too.`,
    },
  },
  {
    id: 'bard', name: "Ba'al", title: 'Bard', icon: '🪕', color: '#e0a0ff', area: 'glade', recruitCost: 40_000, bane: { archetype: 'humanoid', mult: BANE_BASE },
    short: 'His song speeds up nearby Hunters.',
    unlock: { event: 'guardian-glade', times: 1 },
    ascendedTitle: 'Maestro',
    inspire: 0.15,
    songWave: { every: 6, reach: 85, damage: 1.5 },
    story: "Ba'al wandered into the Fey Grove chasing a melody only the pixies hum, and the Grove's Guardian won't let him leave. Beat it, and his songs are yours.",
    ability: 'His song makes every other Hunter in his area attack 15% faster, and every 6th attack sends out a blast of music notes that hits every monster close around him. Deals 50% bonus damage to Humanoids. Uses ranged or magic weapons.',
    slots: [{ kind: 'weapon', label: 'Weapon', accepts: ['weapon', 'magic'] }, { kind: 'armor', label: 'Armor' }, { kind: 'accessory', label: 'Accessory' }],
  },
  {
    id: 'druid', name: 'Deku', title: 'Druid', icon: '🌿', color: '#6abf5a', area: 'glade', recruitCost: 250_000, bane: { archetype: 'plant', mult: BANE_BASE }, summonBonus: { type: 'beast', mult: 1.5 },
    short: 'Summons wolves to fight for him.',
    unlock: { kills: 30_000, enemy: 'toadstool' },
    ascendedTitle: 'Archdruid',
    story: 'Deku tends the oldest trees of the Fey Grove, and the Toadstools keep choking his saplings. Clear out thirty thousand of them, and he\'ll lend you the spirits of the wild.',
    ability: 'Every 6 seconds, calls two spirit wolves that charge through the monsters. Deals 50% bonus damage to Plants, and his Beast summons (wolves from any source) hit 50% harder. Uses ranged or magic weapons.',
    slots: [{ kind: 'weapon', label: 'Weapon', accepts: ['weapon', 'magic'] }, { kind: 'armor', label: 'Armor' }, { kind: 'accessory', label: 'Accessory' }],
    special: { kind: 'summon', name: 'Wolves', damageType: 'physical', cooldown: 6, damage: 0.7, radius: 1, ticks: 18, crowd: 1.7, summon: { look: 'wolf', type: 'beast' }, describe: 'Every 6 seconds, calls two spirit wolves that charge through the monsters for 6 seconds, striking every one they pass for his damage, and every 4 seconds they lunge into a faster charge that strikes ×2.5. His weapon powers them, and they share its damage type and status effects.' },
  },
  {
    id: 'thief', name: 'Alias', title: 'Thief', icon: '🦹', color: '#8a8aa8', area: 'graveyard', recruitCost: 60_000_000,
    short: 'More gold and loot where he hunts, and a flurry of knives on every crit.',
    unlock: { event: 'guardian-graveyard', times: 1 },
    ascendedTitle: 'Master Thief',
    areaGold: 0.3,
    areaLoot: 1,
    flurry: { crit: 0.15, daggers: 4, reach: 150, damage: 0.4, depth: 2 },
    story: "Alias has been robbing the Restless Graveyard's tombs, but its Guardian guards the best of them. Beat it, and he'll share the take.",
    ability: "Wherever he is, monsters pay 30% more gold and drop loot twice as often. Flurry of Knives: he has 15% more crit chance, and every critical hit on a monster throws 4 daggers at the monsters around it, each for 40% of his hit. Those daggers can crit too, throwing a flurry of their own. Uses any weapon.",
    slots: [{ kind: 'weapon', label: 'Weapon', accepts: ['weapon', 'magic', 'melee'] }, { kind: 'armor', label: 'Armor' }, { kind: 'accessory', label: 'Accessory' }],
  },
  {
    id: 'lance', name: 'Lance', title: 'Paladin', icon: '🛡️', color: '#ffe8a3', area: 'graveyard', recruitCost: 200_000_000,
    short: 'Takes extra hits, shields allies, and thrusts a holy spear.',
    unlock: { kills: 150_000, archetype: 'undead', area: 'graveyard' },
    ascendedTitle: 'Crusader',
    story: 'Lance swore to guard the Restless Graveyard\'s gates until its dead lie still. Put a hundred and fifty thousand of them back in the ground, and his shield is yours.',
    ability: 'Can take multiple hits before being knocked out (Rallying Oath), and grants the other Hunters in his area an extra hit as well (Zone of Protection). Every 4th attack, a great holy spear thrusts out toward his target, dealing 200% of his hit as Radiant damage to every monster it pierces, with a 40% chance on each to set off a Radiant burst (Holy Spear).',
    slots: [{ kind: 'melee', label: 'Melee' }, { kind: 'armor', label: 'Armor' }, { kind: 'accessory', label: 'Accessory' }],
    holySpear: { every: 4, length: 300, width: 28, damage: 2, proc: 0.4 },
  },
  {
    id: 'glimmer', name: 'Glimmer', title: 'Wizard', icon: '🧙', color: '#b07cff', area: 'crypt', recruitCost: 300_000_000_000,
    short: 'Hurls exploding fireballs.',
    unlock: { event: 'guardian-crypt', times: 1 },
    ascendedTitle: 'Archmage',
    story: 'Glimmer came to the Forbidden Crypt to study the old magic sealed inside, but its Guardian won\'t let anyone near. Put it to rest, and Glimmer will lend you a fireball or two.',
    ability: 'Every 4 seconds, hurls a fireball that explodes for area damage. Wields only magic weapons.',
    slots: [{ kind: 'magic', label: 'Magic weapon' }, { kind: 'armor', label: 'Armor' }, { kind: 'accessory', label: 'Accessory' }],
    special: { kind: 'fireball', name: 'Fireballs', damageType: 'fire', proc: 1, cooldown: 4, damage: 1.75, radius: 55, ticks: 1, crowd: 3, describe: 'Every 4 seconds, hurls a fireball that explodes. His weapon\'s damage powers the blast.' },
  },  {
    id: 'puppeteer', name: 'Theon', title: 'Puppeteer', icon: '🎎', color: '#c89a6a', area: 'crypt', recruitCost: 1_000_000_000_000, summonBonus: { type: 'construct', mult: 1.5 },
    short: 'Summons puppets to fight for her.',
    unlock: { trains: 1_400 },
    ascendedTitle: 'Grand Puppeteer',
    story: "Theon pulls the strings of the Forbidden Crypt's Possessed Puppets, or tries to: something in the dark keeps cutting them. Show her a team that's trained hard (1,400 trainings in all), and her puppets will dance for you.",
    ability: 'Every 6 seconds, calls two puppets that charge through the monsters. Her Construct summons (puppets from any source) hit 50% harder. Uses magic or melee weapons.',
    slots: [{ kind: 'magic', label: 'Weapon', accepts: ['magic', 'melee'] }, { kind: 'armor', label: 'Armor' }, { kind: 'accessory', label: 'Accessory' }],
    special: { kind: 'summon', name: 'Puppets', damageType: 'physical', cooldown: 6, damage: 0.7, radius: 1, ticks: 18, crowd: 1.7, summon: { look: 'puppet', type: 'construct' }, describe: 'Every 6 seconds, calls two puppets that charge through the monsters for 6 seconds, striking every one they pass for her damage. Monsters they strike are tangled in their strings, slowed by half for 2 seconds. Her weapon powers them, and they share its damage type and status effects.' },
  },

  {
    id: 'wilhelm', name: 'Wilhelm', title: 'Sniper', icon: '🎯', color: '#9aa7b8', area: 'depths', recruitCost: 100_000_000_000_000,
    short: 'Fires his second weapon while the first reloads.',
    unlock: { event: 'guardian-depths', times: 1 },
    ascendedTitle: 'Deadeye',
    story: '“I was hunting a creature with a hundred eyes, but after shooting 99 of them, it got away. Help me track it down in the Shadowy Depths.”',
    ability: "Carries two ranged weapons. When his primary weapon starts to reload, he switches to his secondary: a secondary gun he fires until it reloads in turn (then back to the primary, once it's ready), and a bow or other weapon that doesn't reload just until the primary is ready. If his primary never needs to reload, he sticks with it.",
    slots: [
      { kind: 'weapon', label: 'Primary', role: 'long' },
      { kind: 'weapon', label: 'Secondary', role: 'short' },
      { kind: 'armor', label: 'Armor' },
      { kind: 'accessory', label: 'Accessory' },
    ],
    backupGun: true,
  },
  {
    id: 'celeste', name: 'Celeste', title: 'Psion', icon: '🔮', color: '#c9a8ff', area: 'depths', recruitCost: 200_000_000_000_000, bane: { archetype: 'dragon', mult: BANE_BASE },
    short: '+50% damage to Dragons. Projects a fighting copy.',
    unlock: { kills: 12_000, enemy: 'gazingEye' },
    ascendedTitle: 'Oracle',
    story: 'Celeste, a Psion who hears the thoughts of monsters, followed a whisper into the Shadowy Depths and got lost in the noise. The Gazing Eyes are the loudest: close twelve thousand of them, and Celeste will lend you that mind.',
    ability: 'Deals 50% bonus damage to Dragons. Astral Projection: every 10 seconds, sends a copy of herself to a random spot on the field.',
    slots: [{ kind: 'magic', label: 'Weapon', accepts: ['magic', 'weapon'] }, { kind: 'armor', label: 'Armor' }, { kind: 'accessory', label: 'Accessory' }],
    special: {
      kind: 'projection', name: 'Astral Projection', damageType: 'arcane', proc: 0.5, cooldown: 10, damage: 2.5, radius: 70, ticks: 1, crowd: 3, projection: { life: 6 },
      describe: 'Every 10 seconds, sends a copy of herself to a random spot on the field. For 6 seconds it attacks exactly as she does, with her weapon, then explodes, hurting everything around it. Her weapon\'s damage powers the blast.',
    },
  },
  {
    id: 'blacksmith', name: 'Kargesh', title: 'Blacksmith', icon: '⚒️', color: '#d07a3a', area: 'caves', recruitCost: 3e15,
    short: 'Refines gear with new stats.',
    unlock: { event: 'shootingGallery', times: 1 },
    ascendedTitle: 'Master Smith',
    story: "Kargesh keeps a forge deep in the Ember Mines, fed by the heat of the Demon Lord's lair, and makes Wilhelm's guns. Play a round of Wilhelm's Ricochet, and he'll come to see how they shoot, and bring his anvil to the guild.",
    ability: 'Unlocks Refine in Equipment: add stat modifiers (attack speed, damage, knockback, piercing, magazine size) to Very Rare and rarer gear. Every 6 seconds, hurls his Forge Hammer: it lands in a fiery shockwave that cracks monsters\' armour and showers sparks. Fights with melee weapons.',
    special: {
      kind: 'hammer',
      name: 'Forge Hammer',
      damageType: 'fire',
      cooldown: 6,
      damage: 3,
      radius: 80,
      ticks: 1,
      crowd: 2.5,
      knock: 260,
      hammer: { expose: 4, sparks: 6, spark: 0.5 },
      describe: "Every 6 seconds, hurls his smithing hammer at a monster. It lands like a blow on the anvil: a fiery shockwave hits everything around it and knocks it back, cracks their armour (their resistances count for nothing for a while), and showers sparks that burn where they fall.",
    },
    slots: [{ kind: 'melee', label: 'Melee' }, { kind: 'armor', label: 'Armor' }, { kind: 'accessory', label: 'Accessory' }],
  },
  {
    // Sciirj replaced Pip the Scavenger; the id stays 'scavenger' so saves keep his recruit, levels and gear.
    id: 'scavenger', name: 'Sciirj', title: 'Monk', icon: '👊', color: '#e0703a', area: 'caves', recruitCost: 1.2e16,
    short: 'Punches monsters across the field.',
    unlock: { kills: 300_000, enemy: 'imp' },
    ascendedTitle: 'Grandmaster',
    story: 'Sciirj trains in the heat of the Ember Mines, punching stone until the stone gives first. The Imps keep heckling him: knock out three hundred thousand of them, and he\'ll lend you his fists.',
    ability: 'Every 5 seconds, throws a massive punch that hits every monster in front of him and sends them flying. Fights with melee weapons.',
    special: { kind: 'punch', name: 'Mountain Fist', damageType: 'physical', cooldown: 5, damage: 3, radius: 95, ticks: 1, crowd: 2.5, knock: 700, arc: 1.6, describe: 'Every 5 seconds, when a monster is close, throws a massive punch that hits everything in front of him and knocks it far back. His weapon\'s damage powers the blow.' },
    slots: [{ kind: 'melee', label: 'Melee' }, { kind: 'armor', label: 'Armor' }, { kind: 'accessory', label: 'Accessory' }],
  },
  {
    id: 'enchantress', name: 'Marceline', title: 'Enchantress', icon: '✨', color: '#c47cff', area: 'mines', recruitCost: 6e17,
    short: 'Enchants gear with new powers.',
    // Opens with the Ember Mines Guardian, so you can enchant your gear as soon as you reach the Venom Caverns.
    unlock: { event: 'guardian-caves', times: 1 },
    ascendedTitle: 'Archenchantress',
    story: "Marceline came for the venom-bright crystals past the Ember Mines that hold an enchantment best, and the Mines' Guardian has kept her pinned at the Caverns' mouth ever since. Beat it, and she'll put her runes on your gear.",
    ability: "Unlocks Enchant in Equipment: add damage types, stronger status effects and abilities to Very Rare and rarer gear. Every 7 seconds, inscribes a Rune Circle that pulses Arcane, Fire and Frost, each pulse's effect certain. Fights with magic weapons.",
    special: {
      kind: 'runes',
      name: 'Rune Circle',
      damageType: 'arcane',
      cooldown: 7,
      damage: 1.2,
      radius: 75,
      ticks: 3,
      crowd: 2.5,
      runes: { types: ['arcane', 'fire', 'frost'], gap: 0.5 },
      describe: 'Every 7 seconds, inscribes a circle of runes under a monster. It pulses three times, a different enchantment each time: Arcane (exposed: resistances count for nothing), then Fire (burning), then Frost (chilled), each pulse hitting everything in the circle with its effect certain to take hold.',
    },
    slots: [{ kind: 'magic', label: 'Magic weapon' }, { kind: 'armor', label: 'Armor' }, { kind: 'accessory', label: 'Accessory' }],
  },
  {
    id: 'osteomancer', name: 'Gideon', title: 'Osteomancer', icon: '🦴', color: '#e8dcc0', area: 'mines', recruitCost: 4e18,
    short: 'Raises bone spikes and bone walls.',
    unlock: { trains: 4_300 },
    ascendedTitle: 'Bonelord',
    story: "Gideon came to the Venom Caverns for the bones of the things that died there, and there are a great many. He only follows the strong: train your Hunters 4,300 times in all, and he'll raise them for you.",
    ability: 'Every 5 seconds, bone spikes burst from the ground under a group of monsters, hurting them and holding them in place. When he is stunned, a Bone Wall rises around every Hunter for a few seconds. Uses magic weapons.',
    special: { kind: 'spikes', name: 'Bone Spikes', damageType: 'physical', cooldown: 5, damage: 1.6, radius: 60, ticks: 1, crowd: 3, hold: 1.5, describe: 'Every 5 seconds, bone spikes burst up under the nearest monster, hurting everything around it and holding it in place for 1.5 seconds. His weapon\'s damage powers them. Not while his Bone Wall stands.' },
    wall: { name: 'Bone Wall', cooldown: 25, duration: 4, radius: 70, describe: 'When he is stunned, a wall of bone rises around every Hunter for 4 seconds, and no monster can reach them. It is ready again 25 seconds later.' },
    slots: [{ kind: 'magic', label: 'Magic weapon' }, { kind: 'armor', label: 'Armor' }, { kind: 'accessory', label: 'Accessory' }],
  },
  {
    id: 'haunter', name: 'Lilith', title: 'Haunter', icon: '👻', color: '#b9a4ff', area: 'peaks', recruitCost: 2.5e19,
    haunt: { decay: 0.4 },
    short: 'Decay strikes; kills release haunting ghosts.',
    unlock: { event: 'guardian-peaks', times: 1 },
    ascendedTitle: 'Soulreaper',
    story: "Lilith came to the Frost Peaks to lay to rest the restless dead the Peaks' Guardian keeps in the ice. Defeat the Guardian, and they'll bring their ghosts to your side.",
    ability: 'Their strikes deal 40% extra Decay damage. Monsters they kill may release a ghost that flies off and haunts a spot, rotting the monsters there; monsters that die in a haunt may become ghosts too. Fights with melee weapons.',
    slots: [{ kind: 'melee', label: 'Melee' }, { kind: 'armor', label: 'Armor' }, { kind: 'accessory', label: 'Accessory' }],
  },
  {
    id: 'bloodblade', name: 'Themus', title: 'Blood Blade', icon: '🩸', color: '#c0242c', area: 'peaks', recruitCost: 1.5e20,
    short: 'Waves of blood that make monsters bleed.',
    unlock: { kills: 1_000_000, enemy: 'iceWolf' },
    ascendedTitle: 'Crimson Lord',
    story: "Themus walks the Frost Peaks, where blood freezes before it can fall, and the Ice Wolves hunt him for it. Thin the pack by a million, and his blade is yours.",
    ability: 'Every 5 seconds, sends a Crimson Wave of blood surging toward the monsters, hurting everything it passes and making it bleed. Once his tree is complete, monsters it kills burst into blood bolts. Fights with melee weapons.',
    special: { kind: 'wave', name: 'Crimson Wave', damageType: 'physical', cooldown: 5, damage: 1.4, radius: 200, width: 26, ticks: 1, crowd: 3, describe: 'Every 5 seconds, a surge of blood rushes out toward the nearest monster, hurting everything in its path and making it bleed. His weapon\'s damage powers it. With Blood Rain (his capstone), monsters it kills burst into blood bolts that seek out others and make them bleed too.' },
    slots: [{ kind: 'melee', label: 'Melee' }, { kind: 'armor', label: 'Armor' }, { kind: 'accessory', label: 'Accessory' }],
  },
  {
    id: 'artificer', name: 'Reginald', title: 'Artificer', icon: '⚙️', color: '#d8b060', area: 'cliffs', recruitCost: 4e21,
    short: "Every Hunter's gear works a star better beside him.",
    unlock: { event: 'harpyStorm', times: 1 },
    ascendedTitle: 'Grand Artificer',
    tinker: 1,
    story: "Reginald climbed the Ascendant Steps to study the Sky Golems' clockwork, and the harpies won't leave his instruments alone. Drive off a Harpy Storm, and he'll tune your gear in return.",
    ability: "Every Hunter in his area, him included, uses their gear as if it had one more star. Gear already at 5★ gets the bonus a 6th star would give. Uses any weapon.",
    slots: [{ kind: 'weapon', label: 'Weapon', accepts: ['weapon', 'magic', 'melee'] }, { kind: 'armor', label: 'Armor' }, { kind: 'accessory', label: 'Accessory' }],
  },
  {
    id: 'archivist', name: 'Thomas', title: 'Archivist', icon: '📖', color: '#c9b8ff', area: 'cliffs', recruitCost: 1.6e22,
    short: "His tome recalls other Hunters' specials.",
    unlock: { trains: 6_800 },
    ascendedTitle: 'Loremaster',
    story: "Thomas came to the Ascendant Steps to copy the sky-script carved into its stairs, but the harpies keep scattering his pages. He'll trust a well-read team: train your Hunters 6,800 times in all, and his library is yours.",
    ability: "Every 6 seconds, his tome opens somewhere on the field and another Hunter's special bursts from it: usually one of the Hunters fighting beside him, sometimes any Hunter you've recruited. Wields only magic weapons.",
    slots: [{ kind: 'magic', label: 'Magic weapon' }, { kind: 'armor', label: 'Armor' }, { kind: 'accessory', label: 'Accessory' }],
    special: {
      kind: 'recall',
      name: 'Recall',
      damageType: 'arcane',
      cooldown: 6,
      damage: 1,
      radius: 1,
      ticks: 2,
      crowd: 2.5,
      describe: "Every 6 seconds, a tome opens somewhere on the field and casts a copy of another Hunter's special at the monsters near it, powered by his weapon. 85% of the time it's the special of a Hunter fighting in his area, and otherwise any recruited Hunter's. Only active specials are copied, not passives like Reginald's or Alias's.",
    },
  },
  {
    id: 'gambler', name: 'Ted', title: 'Gambler', icon: '🎲', color: '#e0c060', area: 'fortress', recruitCost: 8e22,
    short: 'Rolls dice for big blasts; kills near him pay double or nothing.',
    unlock: { gold: 2e25 },
    ascendedTitle: 'High Roller',
    gamble: { double: 0.25, bust: 0.1 },
    story: "Ted runs the only card table in the Cloud Fortress, and he only deals in high rollers. Walk up to his table with 20 Sp of gold in hand, and he'll bet on you instead.",
    ability: 'Every 5 seconds, rolls two dice at the monsters. The higher the total, the bigger the blast. Doubles hit twice as hard, double 6s hit the whole field, and snake eyes leave him dazed. Kills in his area pay double (25%) or nothing (10%). Uses any weapon.',
    slots: [{ kind: 'weapon', label: 'Weapon', accepts: ['weapon', 'magic', 'melee'] }, { kind: 'armor', label: 'Armor' }, { kind: 'accessory', label: 'Accessory' }],
    special: {
      kind: 'dice',
      name: 'Roll the Dice',
      damageType: 'physical',
      cooldown: 5,
      damage: 1.2,
      radius: 60,
      ticks: 1,
      crowd: 3,
      describe: "Every 5 seconds, throws two dice at the monsters, powered by his weapon. Rolling a 2 (snake eyes) does nothing, and he's dazed for a moment. A 3 or 4 hits one monster, 5 to 9 causes a blast, 10 or 11 causes a bigger blast, and a 12 (double 6s) hits the whole field. Other doubles hit twice as hard, and his crit chance can re-roll his lower die.",
    },
  },
  {
    id: 'lichlord', name: 'Azir', title: 'Lich', icon: '💀', color: '#7fd8e0', area: 'fortress', recruitCost: 3e23,
    short: 'Raises a small army of skeletal soldiers.',
    unlock: { event: 'cloudburst', times: 2 },
    ascendedTitle: 'Dread Sovereign',
    story: "Azir sealed himself in the Cloud Fortress's highest tower to wait out the centuries, and the storms have been rattling his bones ever since. Weather two Cloudbursts, and his legion marches with you.",
    ability: 'Every 15 seconds, raises nine skeletal soldiers from the ground around him. They charge through the monsters for 10 seconds, striking every one they pass with his weapon. Wields only magic weapons.',
    slots: [{ kind: 'magic', label: 'Magic weapon' }, { kind: 'armor', label: 'Armor' }, { kind: 'accessory', label: 'Accessory' }],
    special: {
      kind: 'summon',
      name: 'Raise the Legion',
      damageType: 'physical',
      cooldown: 15,
      damage: 0.6,
      radius: 1,
      ticks: 15,
      crowd: 1.7,
      summon: { look: 'skeleton', type: 'undead', count: 9, life: 10 },
      describe: 'Every 15 seconds, nine skeletal soldiers claw their way up around him and charge through the monsters for 10 seconds, striking every one they pass for his damage. His weapon powers them, and they share its damage type and status effects.',
    },
  },
  {
    id: 'spaceslime', name: 'Norm', title: 'Space Slime', icon: '🌌', color: '#c88aff', area: 'meteors', recruitCost: 1.6e24,
    short: 'Charms monsters into fighting each other.',
    unlock: { event: 'meteorShower', times: 1 },
    ascendedTitle: 'Cosmic Charmer',
    story: "Norm fell to the Meteor Field inside a meteorite and has been talking his way out of trouble ever since. Ride out a Meteor Shower with him, and he'll talk the monsters into fighting for you.",
    ability: "Every 6 seconds, sweet-talks the monster nearest him (Guardians aren't fooled): it turns pink and, for 6 seconds, hunts the nearest other monster instead of your Hunters, attacking it for a quarter of its own health every second. Uses ranged or magic weapons.",
    slots: [{ kind: 'weapon', label: 'Weapon', accepts: ['weapon', 'magic'] }, { kind: 'armor', label: 'Armor' }, { kind: 'accessory', label: 'Accessory' }],
    special: {
      kind: 'charm',
      name: 'Smooth Talk',
      damageType: 'physical',
      cooldown: 6,
      damage: 0.25,
      radius: 110,
      ticks: 6,
      crowd: 4,
      describe: "Every 6 seconds, charms the monster nearest him within reach (his weapon's attack speed and area size widen his reach, and Guardians are immune). For 6 seconds, it turns on the nearest other monster, attacking it every second for 25% of its own max health, and your Hunters leave it be.",
    },
  },
  {
    id: 'alien', name: 'Tonk', title: 'Alien', icon: '👽', color: '#7ee06a', area: 'meteors', recruitCost: 6e24,
    short: 'Eye lasers that pierce the whole battlefield.',
    unlock: { kills: 1_500_000, enemy: 'meteorite' },
    ascendedTitle: 'Star Conqueror',
    story: "Tonk's saucer came down in the Meteor Field, and the Meteorites keep pelting the wreck. Smash a million and a half of them, and he'll point those eyes at the monsters instead.",
    ability: 'Every 5 seconds, fires twin eye lasers at the nearest monster. The beam runs right across the battlefield, burning everything in its path. Uses melee or ranged weapons.',
    slots: [{ kind: 'weapon', label: 'Weapon', accepts: ['weapon', 'melee'] }, { kind: 'armor', label: 'Armor' }, { kind: 'accessory', label: 'Accessory' }],
    special: {
      kind: 'laser',
      name: 'Eye Lasers',
      damageType: 'radiant',
      cooldown: 5,
      damage: 1.3,
      radius: 1,
      width: 12,
      ticks: 1,
      crowd: 5,
      describe: "Every 5 seconds, fires twin eye lasers at the nearest monster. The beam runs right across the battlefield, hitting every monster in its path for his weapon's damage. Its attack speed and area size widen the beam.",
    },
  },
  {
    id: 'riftwalker', name: 'Id', title: 'Rift Walker', icon: '🌀', color: '#a46bff', area: 'rift', recruitCost: 4e25,
    short: 'Tears open rifts full of homing void bolts. Cooldowns run faster beside him.',
    unlock: { event: 'shadowTide', times: 1 },
    ascendedTitle: 'Lord of the Rift',
    quicken: 0.1,
    story: "Nobody knows whether Id came out of the Void Rift or the Rift came out of Id. He drifts where the shadow slimes pour through, watching. Turn back a Shadow Tide, and he'll open the Rift for you instead.",
    ability: "Every 8 seconds, tears open three rifts near the monsters. Each one looses a swarm of homing void bolts that explode where they strike. Every Hunter in his area, him included, has their cooldowns 10% shorter (20% once he ascends, 30% with his ascended capstone). Wields only magic weapons.",
    slots: [{ kind: 'magic', label: 'Magic weapon' }, { kind: 'armor', label: 'Armor' }, { kind: 'accessory', label: 'Accessory' }],
    special: {
      kind: 'rift',
      name: 'Rift Swarm',
      damageType: 'void',
      cooldown: 8,
      damage: 0.45,
      radius: 32,
      ticks: 15,
      crowd: 2,
      rift: { count: 3, bolts: 5, life: 1.5 },
      describe: "Every 8 seconds, tears open three rifts near the monsters for a moment. Each looses five void bolts that home in on the monsters and explode where they strike, hurting everything around for 45% of his weapon's damage. Area size widens the blasts.",
    },
  },
];

/** Id's Time Slip: what ascending him, and then his ascended capstone, each add to the cooldown cut. */
export const RIFT_QUICKEN_STEP = 0.1;

export const hunterDef = (id: HunterId): HunterDef => byId(HUNTERS, id);

export function hunterPerk(h: HunterDef): string {
  const parts: string[] = [];
  if (h.bane) parts.push(`${txt('game.hunterPerk.damageVs', { v: Math.round((h.bane.mult - 1) * 100), v2: ARCHETYPES[h.bane.archetype].name })}`);
  if (h.gold) parts.push(`${txt('game.hunterPerk.gold', { v: Math.round((h.gold - 1) * 100) })}`);
  if (h.drops) parts.push(`${txt('game.hunterPerk.drops', { v: Math.round((h.drops - 1) * 100) })}`);
  if (h.summonBonus) parts.push(`${txt('game.hunterPerk.damageFromSummons', { mult: h.summonBonus.mult, v: SUMMON_TYPES[h.summonBonus.type].name })}`);
  if (h.inspire) parts.push(`${txt('game.hunterPerk.attackSpeedToHunters', { v: Math.round(h.inspire * 100) })}`);
  if (h.areaGold) parts.push(`${txt('game.hunterPerk.goldInHisArea', { v: Math.round(h.areaGold * 100) })}`);
  if (h.areaLoot) parts.push(`${txt('game.hunterPerk.lootInHisArea', { v: 1 + h.areaLoot })}`);
  if (h.gamble) parts.push(`${txt('game.hunterPerk.killsInHisArea', { v: Math.round(h.gamble.double * 100), v2: Math.round(h.gamble.bust * 100) })}`);
  if (h.tinker) parts.push(`${txt('game.hunterPerk.toTheGearOf', { tinker: h.tinker })}`);
  if (h.quicken) parts.push(`${txt('game.hunterPerk.shorterCooldownsForEvery', { v: Math.round(h.quicken * 100) })}`);
  return parts.join(', ');
}

/** A named ability in a Hunter's full view: passive (always on) or active (goes off on its own timer or trigger). */
export interface HunterAbility {
  name: string;
  kind: 'passive' | 'active';
  text: string;
}

/** Each archetype's bane, by name: a Hunter who deals extra damage to that kind of monster. */
const BANE_NAMES: Record<Archetype, string> = {
  slime: 'Slime Scholar',
  beast: 'Primal Hunter',
  humanoid: 'Crowd Pleaser',
  plant: 'Root Ripper',
  dragon: 'Dragonslayer',
  elemental: 'Elementbreaker',
  undead: 'Gravewarden',
  demon: 'Demonbane',
  construct: 'Scrapper',
  monstrosity: 'Monster Hunter',
};

/** A Hunter's abilities, active first then passive, for their full view. */
export function hunterAbilities(h: HunterDef): HunterAbility[] {
  const out: HunterAbility[] = [];
  const own = HUNTER_ABILITIES[h.id] ?? [];
  out.push(...own.filter((a) => a.kind === 'active'));
  if (h.bane) out.push({ name: BANE_NAMES[h.bane.archetype], kind: 'passive', text: `${txt('game.hunterAbilities.dealBonusDamageTo', { v: Math.round((h.bane.mult - 1) * 100), v2: ARCHETYPES[h.bane.archetype].name })}` });
  out.push(...own.filter((a) => a.kind === 'passive'));
  return out;
}

/** The weapons a Hunter can use, as their ability text puts it ("Uses ranged or magic weapons."), if it says. */
export function hunterWeaponsNote(h: HunterDef): string {
  return WEAPONS_NOTES[h.id] ?? '';
}
/** Each Hunter's weapons sentence, taken from their ability text while it's still the game's own English. */
const WEAPONS_NOTES: Record<string, string> = Object.fromEntries(
  HUNTERS.map((h) => [h.id, /(?:Uses|Wields|Fights with)[^.]*\./.exec(h.ability)?.[0] ?? '']).filter(([, v]) => v),
);

/** Every Guild Hunter's named abilities besides their bane (which hunterAbilities adds from `bane`). */
const HUNTER_ABILITIES: Partial<Record<HunterId, HunterAbility[]>> = {
  alchemist: [{ name: 'Potions', kind: 'active', text: 'Every 4 seconds, lobs a potion that leaves a poison puddle, hurting every monster in it.' }],
  bard: [{ name: 'Battle Hymn', kind: 'passive', text: 'His song makes every other Hunter in his area attack 15% faster.' }],
  druid: [
    { name: 'Spirit Wolves', kind: 'active', text: 'Every 6 seconds, calls two spirit wolves that charge through the monsters for 6 seconds, striking every one they pass.' },
    { name: 'Pack Leader', kind: 'passive', text: 'Beast summons (wolves from any source) hit 50% harder.' },
  ],
  thief: [{ name: "Thieves' Luck", kind: 'passive', text: 'Wherever he is, monsters pay 30% more gold and drop loot twice as often.' }],
  lance: [
    { name: 'Rallying Oath', kind: 'passive', text: 'Takes several hits before he is knocked out.' },
    { name: 'Zone of Protection', kind: 'passive', text: 'Every other Hunter in his area can take an extra hit before they are knocked out.' },
    { name: 'Holy Spear', kind: 'passive', text: 'Every 4th attack, a great spear of light thrusts out toward his target, piercing every monster in its path for Radiant damage, with a good chance on each to set off a Radiant burst.' },
  ],
  glimmer: [{ name: 'Fireballs', kind: 'active', text: 'Every 4 seconds, hurls a fireball that explodes for area damage.' }],
  puppeteer: [
    { name: 'Puppets', kind: 'active', text: 'Every 6 seconds, calls two puppets that charge through the monsters for 6 seconds, striking every one they pass.' },
    { name: 'Master of Strings', kind: 'passive', text: 'Construct summons (puppets from any source) hit 50% harder.' },
  ],
  wilhelm: [{ name: 'Quick Draw', kind: 'passive', text: "Carries two ranged weapons, and fires his secondary while his primary reloads (a secondary gun until it reloads too). A primary that never reloads, he never puts down." }],
  blacksmith: [{ name: 'Refine', kind: 'passive', text: 'Unlocks Refine in Equipment: add stat modifiers (attack speed, damage, knockback, piercing, magazine size) to Very Rare and rarer gear.' }],
  enchantress: [{ name: 'Enchant', kind: 'passive', text: 'Unlocks Enchant in Equipment: add damage types, stronger status effects and abilities to Very Rare and rarer gear.' }],
  osteomancer: [
    { name: 'Bone Spikes', kind: 'active', text: 'Every 5 seconds, bone spikes burst from the ground under a group of monsters, hurting them and holding them in place.' },
    { name: 'Bone Wall', kind: 'active', text: 'When he is stunned, a wall of bone rises around every Hunter for a few seconds and no monster can reach them.' },
  ],
  bloodblade: [
    { name: 'Crimson Wave', kind: 'active', text: 'Every 5 seconds, sends a wave of blood surging toward the monsters, hurting everything it passes and making it bleed.' },
    { name: 'Blood Bolts', kind: 'passive', text: 'Once his tree is complete, monsters the wave kills burst into blood bolts.' },
  ],
  artificer: [{ name: 'Master Tinker', kind: 'passive', text: 'Every Hunter in his area, him included, uses their gear as if it had one more star. Gear already at 5★ gets the bonus a 6th star would give.' }],
  archivist: [{ name: 'Recall', kind: 'active', text: "Every 6 seconds, his tome opens somewhere on the field and another Hunter's special bursts from it: usually one fighting beside him, sometimes any Hunter you've recruited." }],
  gambler: [
    { name: 'Roll the Dice', kind: 'active', text: 'Every 5 seconds, rolls two dice at the monsters. The higher the total, the bigger the blast. Doubles hit twice as hard, double 6s hit the whole field, and snake eyes leave him dazed.' },
    { name: 'Double or Nothing', kind: 'passive', text: 'Kills in his area pay double (25%) or nothing (10%).' },
  ],
  lichlord: [{ name: 'Raise the Legion', kind: 'active', text: 'Every 15 seconds, raises nine skeletal soldiers from the ground around him that charge through the monsters for 10 seconds, striking every one they pass with his weapon.' }],
  alien: [{ name: 'Eye Lasers', kind: 'active', text: 'Every 5 seconds, fires twin eye lasers at the nearest monster. The beam runs right across the battlefield, burning everything in its path.' }],
  haunter: [
    { name: 'Grave Touch', kind: 'passive', text: 'Their strikes deal 40% extra Decay damage on top of their weapon\'s.' },
    { name: 'Restless Dead', kind: 'passive', text: `Each monster they kill has a ${GHOSTS.chance * 100}% chance to release a ghost (more through their skill trees). It flies to a random spot and haunts it for ${GHOSTS.life} seconds, rotting the monsters there with Decay damage. A monster that dies in a haunt has a ${GHOSTS.spread * 100}% chance to become a ghost too.` },
  ],
  riftwalker: [
    { name: 'Rift Swarm', kind: 'active', text: 'Every 8 seconds, tears open three rifts near the monsters. Each looses five homing void bolts that explode where they strike.' },
    { name: 'Time Slip', kind: 'passive', text: 'Every Hunter in his area, him included, has their cooldowns 10% shorter: 20% once he ascends, and 30% with his ascended capstone.' },
  ],
  spaceslime: [{ name: 'Smooth Talk', kind: 'active', text: "Every 6 seconds, sweet-talks the monster nearest him (Guardians aren't fooled): for 6 seconds it hunts the nearest other monster instead of your Hunters, attacking it for a quarter of its own health every second." }],
};

/** Your Hunter's abilities in their full view. */
export const MAIN_ABILITIES: HunterAbility[] = [{ name: 'Tap Blast', kind: 'active', text: 'Tap the Battle Field to damage Monsters!' }];

/** Your own Hunter's card blurb. */
export const MAIN_ABILITY = registerText({ key: 'hunter.main.ability', group: 'Hunters', section: 'Your Hunter', label: 'Ability', base: 'Tap the Battle Field to damage Monsters!', plain: true });
/** Your Hunter's one line on their card. */
export const MAIN_SHORT = registerText({ key: 'hunter.main.short', group: 'Hunters', section: 'Your Hunter', label: 'Card line', base: 'Tap the field to blast monsters.', plain: true });

/** Hunters fire a little slower than you and train with gold. */
export const HELPER_FIRE_RATE = 1.2;
export const HELPER_TRAIN_GROWTH = 1.085;
/** From Lv 30 on, each Guild Hunter session costs this much more than the last (as for your Hunter). */
export const HELPER_TAPER_LEVEL = 30;
export const HELPER_TAPER_GROWTH = 1.03;
/** Sessions it takes to reach HELPER_TAPER_LEVEL. */
export const HELPER_TAPER_SESSIONS = Array.from({ length: HELPER_TAPER_LEVEL - 1 }, (_, i) => trainsForLevel(i + 1)).reduce((a, b) => a + b, 0);

/**
 * Cost of `count` Guild Hunter sessions after `done` of them: ×HELPER_TRAIN_GROWTH per session until Lv 30,
 * then ×HELPER_TAPER_GROWTH. Counted in sessions, so it carries on unchanged through Ascension.
 */
export function helperBulkCost(base: number, done: number, count: number): number {
  return taperedBulkCost(base, HELPER_TRAIN_GROWTH, HELPER_TAPER_GROWTH, done, count);
}

/** How many Guild Hunter sessions `gold` buys after `done` (at most `limit`). */
export function helperMaxAffordable(base: number, done: number, gold: number, limit: number): number {
  return affordableCount((n) => helperBulkCost(base, done, n), gold, limit);
}

/** Cost of a Guild Hunter's first training session (then × HELPER_TRAIN_GROWTH each, tapering past Lv 30). */
export const helperTrainCost = (h: HunterDef): number => Math.ceil(Math.max(10, h.recruitCost * 0.05));
/** Hunters that can be stationed in one area (besides yours). */
export const STATION_CAPACITY = 3;
/** Stationed Hunters earn at this fraction of their full rate: their full strength (offline time still has its cut). */
export const STATION_EFFICIENCY = 1;

// ---- Equipment: crafted into the inventory, equipped into Hunters' slots ----
export type GearKind = 'weapon' | 'melee' | 'magic' | 'armor' | 'accessory';

/** 'weapon' is a ranged weapon (bows, crossbows, rifles). */
export const GEAR_KINDS: Record<GearKind, { name: string; icon: string }> = {
  weapon: { name: 'Ranged weapon', icon: '🏹' },
  melee: { name: 'Melee weapon', icon: '⚔️' },
  magic: { name: 'Magic weapon', icon: '🪄' },
  armor: { name: 'Armor', icon: '🦺' },
  accessory: { name: 'Accessory', icon: '💍' },
};

export interface SlotDef {
  kind: GearKind;
  label: string;
  /**
   * Wilhelm's weapon slots: 'long' is his primary weapon, 'short' the secondary he fires while it reloads. 'off': an
   * off-hand weapon (an Ascended Hunter's second slot), attacking on its own at OFFHAND_RATE of its speed.
   */
  role?: 'long' | 'short' | 'off';
  /** Kinds the slot takes, when more than its own `kind` (Andrejz's weapon slot takes ranged or magic). */
  accepts?: GearKind[];
  /** Armor slots that only take some kinds of armor (Glimmer wears robes). */
  armorTypes?: ArmorType[];
  /** Weapon slots that only take some classes of weapon (Deku's off-hand: tomes). */
  classes?: WeaponClass[];
  /** Accessory slots that only take some types of accessory (Lance's second: shields). */
  accTypes?: AccType[];
  /** An accessory slot that only takes potions (accessories you drink: Andrejz's second). */
  potion?: boolean;
  /** What it's limited to, in words ("Tomes only"), for the slot's label. */
  only?: string;
  /** The second slot an Ascended Hunter opens with the first node of their Ascended tree (see BONUS_SLOTS). */
  bonus?: boolean;
}

/** Can this piece go in this slot? */
export const slotAccepts = (slot: SlotDef, def: Pick<GearDef, 'kind' | 'armorType' | 'weaponClass' | 'accType' | 'effect'>): boolean =>
  (slot.accepts ?? [slot.kind]).includes(def.kind) &&
  (!slot.armorTypes || !def.armorType || slot.armorTypes.includes(def.armorType)) &&
  (!slot.classes || (!!def.weaponClass && slot.classes.includes(def.weaponClass))) &&
  (!slot.accTypes || (!!def.accType && slot.accTypes.includes(def.accType))) &&
  (!slot.potion || def.effect?.kind === 'potion');

/** An off-hand weapon attacks at this share of its own speed (with its full stats). */
export const OFFHAND_RATE = 0.5;

const offhand = (classes: WeaponClass[], only: string, kind: GearKind): SlotDef => ({ kind, label: 'Off-hand', role: 'off', accepts: ['weapon', 'melee', 'magic'], classes, only, bonus: true });
const secondAcc = (only: string, o: Partial<SlotDef>): SlotDef => ({ kind: 'accessory', label: 'Second Accessory', only, bonus: true,...o });

/**
 * The second slot each Hunter opens with the first node of their Ascended tree (Awakening; your Hunter's Slayer's
 * Oath). It sits beside the slot of the same kind: an off-hand weapon, a second accessory of a type, or (Reginald)
 * a second armor.
 */
export const BONUS_SLOTS: Record<'main' | HunterId, SlotDef> = {
  main: { kind: 'accessory', label: 'Second Accessory', bonus: true },
  alchemist: secondAcc('Potions only', { potion: true }),
  ranger: secondAcc('Quivers and Ammo Pouches only', { accTypes: ['quiver', 'ammo'] }),
  bard: offhand(['focus'], 'Focuses only', 'magic'),
  druid: offhand(['tome'], 'Tomes only', 'magic'),
  thief: secondAcc('Gauntlets only', { accTypes: ['gauntlet'] }),
  lance: secondAcc('Shields only', { accTypes: ['shield'] }),
  glimmer: secondAcc('Hoods only', { accTypes: ['hood'] }),
  puppeteer: offhand(['tome'], 'Tomes only', 'magic'),
  wilhelm: secondAcc('Quivers and Ammo Pouches only', { accTypes: ['quiver', 'ammo'] }),
  celeste: offhand(['staff'], 'Staffs only', 'magic'),
  blacksmith: offhand(['hammer'], 'Hammers only', 'melee'),
  scavenger: secondAcc('Boots only', { accTypes: ['boots'] }),
  enchantress: secondAcc('Talismans only', { accTypes: ['talisman'] }),
  osteomancer: secondAcc('Shields only', { accTypes: ['shield'] }),
  haunter: offhand(['sword', 'glaive'], 'Swords and Glaives only', 'melee'),
  bloodblade: offhand(['dagger'], 'Daggers only', 'melee'),
  artificer: { kind: 'armor', label: 'Second Armor', bonus: true },
  archivist: offhand(['wand', 'scepter'], 'Wands and Scepters only', 'magic'),
  gambler: secondAcc('Boots only', { accTypes: ['boots'] }),
  lichlord: secondAcc('Talismans only', { accTypes: ['talisman'] }),
  spaceslime: secondAcc('Hoods only', { accTypes: ['hood'] }),
  alien: offhand(['pistol', 'rifle', 'repeater'], 'Pistols, Rifles and Repeaters only', 'weapon'),
  riftwalker: secondAcc('Talismans only', { accTypes: ['talisman'] }),
};

// The node that opens it says so.
for (const [who, tree] of [['main', SLAYER_TREE],...Object.entries(ASCENDED_TREES)] as Array<['main' | HunterId, SkillNode[]]>) {
  const root = tree.find((n) => n.id === 'root')!;
  root.desc = `${root.desc} Opens ${bonusSlotText(who)}.`;
}

// Andrejz's first tree, worded as in the Skill Trees editor.
const ALCHEMIST_WORDING: Record<string, string> = {
  root: 'Puddles grow 10% larger.',
  power: 'Increase damage by 20%.',
  quickBrew: 'Reduce Potion cooldown by 5%.',
  recovery: 'Reduce Stun duration by 5%.',
  slimeBane: 'Deal +12.5% bonus damage to Slimes.',
  wideSplash: 'Puddles grow 10% larger.',
  lingering: 'Increase Status Effect duration by 10%.',
  luckyFinds: '+5% material drops from monsters slain by Andrejz.',
  speed: '+5% attack speed.',
  potency: 'Increase damage by 10%.',
  thickBrew: 'Status effects last 10% longer.',
  capstone: '+20% damage, puddles grow 20% larger, and poison lasts 20% longer.',
};
for (const n of SKILL_TREES.alchemist) if (ALCHEMIST_WORDING[n.id]) n.desc = ALCHEMIST_WORDING[n.id];
// Gold and drops nodes name the Hunter whose kills they count.
for (const h of HUNTERS)
  for (const n of [...SKILL_TREES[h.id], ...ASCENDED_TREES[h.id]]) n.desc = n.desc.replace(/their kills/g, `monsters slain by ${h.name}`);

/** What a Hunter's second slot holds, in words (for the node that opens it). */
export function bonusSlotText(who: 'main' | HunterId): string {
  const sl = BONUS_SLOTS[who];
  if (sl.role === 'off') return `${txt('game.bonusSlotText.anOffHandWeapon', { v: sl.only!.replace(' only', '') })}`;
  if (sl.kind === 'armor') return txt('game.bonusSlotText.aSecondArmorSlot');
  return sl.only ? `${txt('game.bonusSlotText.aSecondAccessorySlot', { v: sl.only.replace(' only', '') })}` : txt('game.bonusSlotText.aSecondAccessorySlot2');
}

// ---- Summons: every summoned creature has a type, which some Hunters are better at commanding ----
/** A summon is a Spirit, or any kind of monster (a tome's creature is the kind of the monster it calls up). */
export type SummonType = 'spirit' | Archetype;
/**
 * The kind of monster each summon type is: a bonus against that kind (a bane) also makes your summons of it hit
 * harder. Spirits aren't a kind of monster, so no bane helps them.
 */
export const SUMMON_ARCHETYPE: Record<SummonType, Archetype | null> = {
  spirit: null,
 ...(Object.fromEntries((Object.keys(ARCHETYPES) as Archetype[]).map((a) => [a, a])) as Record<Archetype, Archetype>),
};
/** Each kind of summon, with how it attacks (its verb, for descriptions: beasts maul, constructs slam...). */
export const SUMMON_TYPES: Record<SummonType, { name: string; icon: string; verb: string }> = {
  beast: { name: 'Beast', icon: '🐺', verb: 'mauling' },
  construct: { name: 'Construct', icon: '🪆', verb: 'slamming' },
  spirit: { name: 'Spirit', icon: '👻', verb: 'searing' },
  undead: { name: 'Undead', icon: '💀', verb: 'slashing' },
  elemental: { name: 'Elemental', icon: '🌪️', verb: 'blasting' },
  slime: { name: ARCHETYPES.slime.name, icon: ARCHETYPES.slime.icon, verb: 'smothering' },
  demon: { name: ARCHETYPES.demon.name, icon: ARCHETYPES.demon.icon, verb: 'clawing' },
  humanoid: { name: ARCHETYPES.humanoid.name, icon: ARCHETYPES.humanoid.icon, verb: 'striking' },
  plant: { name: ARCHETYPES.plant.name, icon: ARCHETYPES.plant.icon, verb: 'lashing' },
  dragon: { name: ARCHETYPES.dragon.name, icon: ARCHETYPES.dragon.icon, verb: 'rending' },
  monstrosity: { name: ARCHETYPES.monstrosity.name, icon: ARCHETYPES.monstrosity.icon, verb: 'crushing' },
};

// ---- Armor: three kinds, each leaning toward attack speed, toughness or power; any Hunter wears any ----
export type ArmorType = 'light' | 'heavy' | 'robe';

/**
 * Each kind of armor has a stat profile (what its stats lean toward) and a fixed penalty that never grows
 * with stars (none at the moment): Light is quick, Heavy shrugs off hits, Robes channel power.
 */
export const ARMOR_TYPES: Record<ArmorType, { name: string; icon: string; desc: string; penalty: Partial<Record<GearStat, number>> }> = {
  light: { name: 'Light armor', icon: '🥋', desc: 'Quick and free: more attack speed and a little damage.', penalty: {} },
  heavy: { name: 'Heavy armor', icon: '🪖', desc: 'Shrugs off hits: shield charges and shorter stuns.', penalty: {} },
  robe: { name: 'Robe', icon: '👘', desc: 'Channels power: more damage and bigger area effects, but no shield. Rally: now and then an attack, ability or special hits harder, glowing gold (likelier with each one that doesn’t).', penalty: {} },
};

/**
 * Kinds of accessory with a role of their own (other accessories are just trinkets). Shields, Boots and Hoods
 * mirror the armor kinds on a smaller scale: Shields block like Heavy armor, Boots dodge like Light armor and
 * Hoods channel like Robes. Quivers, Ammo Pouches, Gauntlets and Talismans boost one group of weapons (bows,
 * guns, melee, magic): a bit more than a plain damage bonus, but only with a weapon of that group in hand.
 */
export type AccType = 'shield' | 'boots' | 'hood' | 'quiver' | 'ammo' | 'gauntlet' | 'talisman';
export const ACC_TYPES: Record<AccType, { name: string; icon: string; desc: string }> = {
  shield: { name: 'Shield', icon: '🛡️', desc: 'Blocks like heavy armor, with shield charges and shorter stuns. Rarer ones burst out when they block.' },
  boots: { name: 'Boots', icon: '👢', desc: 'Light on their feet like light armor: attack speed, shorter stuns and a chance to dodge a monster entirely.' },
  hood: { name: 'Hood', icon: '🧙', desc: 'Channels power like a robe, to a smaller degree: damage and bigger area effects.' },
  quiver: { name: 'Quiver', icon: '🏹', desc: 'Boosts bows and crossbows only.' },
  ammo: { name: 'Ammo Pouch', icon: '🎯', desc: 'Boosts guns (pistols, rifles and repeaters) only.' },
  gauntlet: { name: 'Gauntlets', icon: '🥊', desc: 'Boosts melee weapons only.' },
  talisman: { name: 'Talisman', icon: '🔯', desc: 'Boosts magic weapons only.' },
};

/**
 * The other accessories' types (which piece is which: TRINKETS). Only a tag naming what the type leans toward: unlike
 * ACC_TYPES, a type changes no stats.
 */
export type TrinketType = 'belt' | 'ring' | 'bracers' | 'charm' | 'cloak' | 'crown' | 'amulet' | 'helmet' | 'lens' | 'instrument' | 'potion';
export const TRINKET_TYPES: Record<TrinketType, { name: string; icon: string; desc: string }> = {
  belt: { name: 'Belt', icon: '🪢', desc: 'Belts are for treasure hunting: more gold and material drops, and a little damage on some.' },
  ring: { name: 'Ring', icon: '💍', desc: 'Rings sharpen every strike: crit chance, crit damage and status effects.' },
  bracers: { name: 'Bracers', icon: '🦾', desc: 'Bracers quicken the hands: attack speed first, and crits on some.' },
  charm: { name: 'Charm', icon: '🧿', desc: 'Charms are keepsakes of one kind of monster: extra damage against that kind (a bane), with a stat beside it.' },
  cloak: { name: 'Cloak', icon: '🧥', desc: 'Cloaks spread your power out: bigger area effects that last longer.' },
  crown: { name: 'Crown', icon: '👑', desc: 'Crowns bring raw power: damage and crit damage.' },
  amulet: { name: 'Amulet', icon: '📿', desc: 'Amulets feed abilities: ability power, quicker cooldowns and longer effects.' },
  helmet: { name: 'Helmet', icon: '⛑️', desc: 'Helmets keep your head clear: shorter stuns, and knockback on the heavier ones.' },
  lens: { name: 'Lens', icon: '🔭', desc: 'Lenses see further: more range.' },
  instrument: { name: 'Instrument', icon: '🎺', desc: 'Instruments call creatures to fight beside you, with one stat of their own.' },
  potion: { name: 'Potion', icon: '🧪', desc: 'Potions are drunk on their own every so often: a short, strong burst of one stat.' },
};

// ---- Item Prestige (PRESTIGE, in prestige.ts): one feat a piece of gear asks, and the lasting bonus it gives ----

/** A feat: kills (of these monsters, or any) in an area by the Hunter wearing the piece; or Regressions. */
/**
 * One part of a piece's Item Prestige feat (every part has a `count` to reach). Worn feats count only while a Hunter
 * wears the piece (each wearer on their own); the rest count whatever is worn. Feats about how a fight goes (overkill,
 * crowd, status, untouchable, Guardians, gold monsters) count on your battlefield; kills count stationed and away too.
 *  kills: of the named monsters (any, without `enemies`) in an area · worn
 *  regressions: Regressions while Item Prestige is open
 *  minigame: plays, stars (Expert up to 5 a play) or points, of one minigame, any play · not worn
 *  golden: gold monsters slain in an area · worn
 *  untouchable: swarms or Guardian fights won in an area without the wearer being stunned · worn
 *  guardian: an area's Guardian slain, each wearer in the fight counting · worn
 *  overkill: hits of at least `mult` × the monster's health · worn
 *  crowd: single attacks hitting at least `targets` monsters · worn
 *  bane: monsters of an archetype slain · worn
 *  status: status effects of a damage type set off · worn
 *  handDown: kills in an area on each of `hunters` different Hunters (`count` each) · worn
 *  farAfield: hours worn by a Hunter stationed away from you · worn
 *  set: kills in an area by a Hunter wearing all three pieces of a set (PRESTIGE_SETS) · worn, all three
 *  perfected: the piece at 5★ with a perfect modifier in every slot
 *  salvage: pieces of its type salvaged (by hand or automatically)
 *  hoard: a material gathered
 *  ages: Regressions with the piece (an Unbound copy) worn · worn
 */
export type PrestigeFeat =
  | { kind: 'kills'; area: AreaId; enemies?: EnemyId[]; count: number }
  | { kind: 'regressions'; count: number }
  | { kind: 'minigame'; game: MinigameId; measure: 'plays' | 'stars' | 'score'; count: number }
  | { kind: 'golden'; area: AreaId; count: number }
  | { kind: 'untouchable'; area: AreaId; count: number }
  | { kind: 'guardian'; area: AreaId; count: number }
  | { kind: 'overkill'; mult: number; count: number }
  | { kind: 'crowd'; targets: number; count: number }
  | { kind: 'bane'; archetype: Archetype; count: number }
  | { kind: 'status'; dtype: DamageType; count: number }
  | { kind: 'handDown'; area: AreaId; hunters: number; count: number }
  | { kind: 'farAfield'; count: number }
  | { kind: 'set'; set: string; area: AreaId; count: number }
  | { kind: 'perfected'; count: number }
  | { kind: 'salvage'; type: GearTypeKey; count: number }
  | { kind: 'hoard'; material: MaterialId; count: number }
  | { kind: 'ages'; count: number };
export type PrestigeFeatKind = PrestigeFeat['kind'];
/** Feats that count only while the piece is worn. */
export const WORN_FEATS: ReadonlySet<PrestigeFeatKind> = new Set(['kills', 'golden', 'untouchable', 'guardian', 'overkill', 'crowd', 'bane', 'status', 'handDown', 'farAfield', 'set', 'ages']);
/** A piece's type, for Salvage feats: its weapon class, armor kind, accessory kind or trinket kind. */
export type GearTypeKey = WeaponClass | ArmorType | AccType | TrinketType | 'other';
export const gearTypeKey = (d: Pick<GearDef, 'weaponClass' | 'armorType' | 'accType'> & { trinket?: TrinketType }): GearTypeKey => d.weaponClass ?? d.armorType ?? d.accType ?? d.trinket ?? 'other';
/**
 * Divine Modifications: each kind of gear's own ultimate (one per piece, in one of its modifier slots, rolled by a
 * Refine or an Enchant; see DIVINE_ODDS). Every so often (DIVINE_COOLDOWNS, by the piece's rarity) it goes off by itself (unless held): time
 * freezes (the Guardian timer too) while it plays out, then it acts. A field clear slays every monster for
 * DIVINE_PAY × their gold and materials, and takes DIVINE_GUARDIAN_SHARE of a Guardian's health; the others are
 * short, huge buffs and tricks.
 */
export const DIVINE_PAY = 10;
export const DIVINE_GUARDIAN_SHARE = 0.15;
/** Ascension: every attack Rallies, at least this much harder. */
export const DIVINE_RALLY = 0.25;
/** How long the frozen moment lasts while a Divine ability plays out. */
export const DIVINE_FREEZE_SEC = 2.6;
/** A field clear away from the field (stationed Hunters, offline time) pays as this many kills, ×DIVINE_PAY. */
export const DIVINE_FIELD_KILLS = 30;
export type DivineStat = 'rate' | 'damage' | 'crit' | 'radius' | 'rally' | 'thorns';
export type DivineEffect =
  | { kind: 'clear'; pay?: number }
  | { kind: 'buff'; stat: DivineStat; mult: number; sec: number }
  | { kind: 'bane'; sec: number }
  | { kind: 'stun'; sec: number }
  | { kind: 'golden' }
  | { kind: 'offline'; sec: number }
  | { kind: 'cooldowns' };
/** How it looks while time is frozen (battle.ts draws each). */
export type DivineFx =
  | 'afterimages' | 'blinks' | 'orbit' | 'spearRain' | 'quake' | 'arrowStorm' | 'starfall' | 'siege' | 'lockon' | 'ricochet'
  | 'turret' | 'elements' | 'chain' | 'cataclysm' | 'nova' | 'pages' | 'swarm' | 'dash' | 'dome' | 'aura' | 'shieldRush'
  | 'volley' | 'coins' | 'eye' | 'roar' | 'clones' | 'clock' | 'decree' | 'banish' | 'eclipse' | 'overcharge';
export interface DivineDef {
  name: string;
  icon: string;
  desc: string;
  effect: DivineEffect;
  fx: DivineFx;
  /** Its glow. */
  color: string;
  /** A buff's own picture, playing over every Hunter it reaches (an effect sheet). */
  bless?: 'phoenix' | 'stonearmor' | 'speedbuff';
}
const clear = (pay?: number): DivineEffect => ({ kind: 'clear', ...(pay ? { pay } : {}) });
const CLEAR_TEXT = `slays every monster on the field for ×${DIVINE_PAY} their gold and materials (a Guardian loses ${DIVINE_GUARDIAN_SHARE * 100}% of its health)`;
export const DIVINES: Record<Exclude<GearTypeKey, 'other'>, DivineDef> = {
  dagger: { name: 'Thousand Cuts', icon: '🗡️', fx: 'blinks', color: '#ff5a6a', effect: clear(), desc: `The Hunter blinks from monster to monster, leaving a slash on each, and ${CLEAR_TEXT}.` },
  sword: { name: 'Mirror Legion', icon: '⚔️', fx: 'afterimages', color: '#9fd8ff', effect: clear(), desc: `Afterimages of the Hunter appear all over the field, one after another, and their great sweeping swings ${CLEAR_TEXT.replace('slays', 'slay')}.` },
  glaive: { name: "Reaper's Orbit", icon: '🌀', fx: 'orbit', color: '#c7a6ff', effect: clear(), desc: `The glaive grows to span the field and one full turn ${CLEAR_TEXT}.` },
  spear: { name: "Heaven's Rain", icon: '🔱', fx: 'spearRain', color: '#ffe08a', effect: clear(), desc: `A spear of light hangs over every monster, then all of them fall: it ${CLEAR_TEXT}.` },
  hammer: { name: 'Worldbreaker', icon: '🔨', fx: 'quake', color: '#ffb05a', effect: clear(), desc: `The Hunter leaps and slams down, cracking the ground to the edges: it ${CLEAR_TEXT}.` },
  shortbow: { name: 'Arrow Storm', icon: '🏹', fx: 'arrowStorm', color: '#b8f07a', effect: clear(), desc: `The sky darkens with arrows that pour down over the whole field: it ${CLEAR_TEXT}.` },
  longbow: { name: 'Skypiercer', icon: '☄️', fx: 'starfall', color: '#fff2a8', effect: clear(), desc: `One great arrow flies up and splits into a shard of starlight for every monster: it ${CLEAR_TEXT}.` },
  crossbow: { name: 'Siege Line', icon: '🎯', fx: 'siege', color: '#d8c08a', effect: clear(), desc: `Ghostly siege bows line the field's edge and fire bolts through it: it ${CLEAR_TEXT}.` },
  pistol: { name: 'Dead Eye', icon: '🔫', fx: 'lockon', color: '#ff7a5a', effect: clear(), desc: `Crosshairs lock onto every monster one by one, then every shot fires at once: it ${CLEAR_TEXT}.` },
  rifle: { name: 'Last Light', icon: '✨', fx: 'ricochet', color: '#fff6c8', effect: clear(), desc: `One shot ricochets through every monster, leaving a web of light: it ${CLEAR_TEXT}.` },
  repeater: { name: 'Bullet Hell', icon: '💥', fx: 'turret', color: '#ffd05a', effect: clear(), desc: `The Hunter spins, spraying an unbroken ring of bolts: it ${CLEAR_TEXT}.` },
  wand: { name: 'Wild Surge', icon: '🪄', fx: 'elements', color: '#e08aff', effect: clear(), desc: `Every monster is struck by a different element at once: it ${CLEAR_TEXT}.` },
  scepter: { name: 'Chain of Heaven', icon: '⚡', fx: 'chain', color: '#8ad8ff', effect: clear(), desc: `One bolt leaps from monster to monster until it has struck them all: it ${CLEAR_TEXT}.` },
  staff: { name: 'Cataclysm', icon: '🌋', fx: 'cataclysm', color: '#ff8a4a', effect: clear(), desc: `The staff's own spell, as wide as the field: it ${CLEAR_TEXT}.` },
  focus: { name: 'Supernova', icon: '🌟', fx: 'nova', color: '#fff0a0', effect: clear(), desc: `The orb swells into a star and bursts across the field: it ${CLEAR_TEXT}.` },
  tome: { name: 'Final Chapter', icon: '📖', fx: 'pages', color: '#c8e0ff', effect: clear(), desc: `Its pages tear free and become a legion of spirits charging across the field: it ${CLEAR_TEXT}.` },
  light: { name: 'Battle Frenzy', icon: '💨', fx: 'aura', bless: 'speedbuff', color: '#9ff0b0', effect: { kind: 'buff', stat: 'rate', mult: 3, sec: 20 }, desc: 'A rush of speed: every Hunter attacks ×3 as fast for 20 seconds.' },
  heavy: { name: 'Retribution', icon: '🛡️', fx: 'aura', bless: 'stonearmor', color: '#ffcf6a', effect: { kind: 'buff', stat: 'thorns', mult: 10, sec: 20 }, desc: "For 20 seconds, every shield charge that breaks sets off a blast of thorns at ×10 the Hunter's hit around them." },
  robe: { name: 'Ascension', icon: '🕊️', fx: 'aura', bless: 'phoenix', color: '#ffe48a', effect: { kind: 'buff', stat: 'rally', mult: 1, sec: 20 }, desc: "The Hunter rises, glowing: for 20 seconds every Hunter's attacks and specials are all Rallied." },
  shield: { name: 'Bulwark Charge', icon: '🛡️', fx: 'shieldRush', color: '#a8c8ff', effect: clear(), desc: `A giant shield of light rushes across the field: it ${CLEAR_TEXT}.` },
  boots: { name: 'Phantom Step', icon: '👢', fx: 'dash', color: '#d8f0ff', effect: clear(), desc: `The Hunter zigzags across the whole field in a blur: it ${CLEAR_TEXT}.` },
  hood: { name: 'Shadow Legion', icon: '🌑', fx: 'clones', color: '#a68aff', effect: { kind: 'buff', stat: 'damage', mult: 2, sec: 20 }, desc: 'A shadow of every Hunter fights beside them: every Hunter deals ×2 damage for 20 seconds.' },
  quiver: { name: 'Volley of Ages', icon: '🏹', fx: 'volley', color: '#c8f08a', effect: clear(), desc: `Every Hunter looses a volley that fills the sky: it ${CLEAR_TEXT}.` },
  ammo: { name: 'Full Auto', icon: '🔫', fx: 'turret', color: '#ffb07a', effect: clear(), desc: `Every Hunter empties an endless magazine across the field: it ${CLEAR_TEXT}.` },
  gauntlet: { name: "Titan's Grip", icon: '🥊', fx: 'quake', color: '#ff9a7a', effect: clear(), desc: `Every Hunter's next swing reaches across the whole field: it ${CLEAR_TEXT}.` },
  talisman: { name: 'Arcane Overflow', icon: '🔯', fx: 'elements', color: '#d0a0ff', effect: clear(), desc: `Every Hunter's magic floods the field: it ${CLEAR_TEXT}.` },
  belt: { name: 'Treasure Rain', icon: '💰', fx: 'coins', color: '#ffd84a', effect: clear(5), desc: `Every monster bursts into coins: it slays them all for ×${DIVINE_PAY * 5} their gold and materials (a Guardian loses ${DIVINE_GUARDIAN_SHARE * 100}% of its health).` },
  ring: { name: 'Fated Strike', icon: '💍', fx: 'aura', color: '#ff8ad8', effect: { kind: 'buff', stat: 'crit', mult: 1, sec: 20 }, desc: 'Every hit from every Hunter is a critical hit for 20 seconds.' },
  bracers: { name: 'Flurry of Ages', icon: '🦾', fx: 'aura', bless: 'speedbuff', color: '#8affd8', effect: { kind: 'buff', stat: 'rate', mult: 5, sec: 10 }, desc: 'Every Hunter attacks ×5 as fast for 10 seconds.' },
  charm: { name: 'Banishment', icon: '🧿', fx: 'banish', color: '#8ab0ff', effect: { kind: 'bane', sec: 30 }, desc: `Every monster of the charm's bane kind on the field is destroyed for ×${DIVINE_PAY} their gold and materials, and every Hunter deals ×2 damage for 30 seconds.` },
  cloak: { name: 'Eclipse', icon: '🌒', fx: 'eclipse', color: '#7a6aff', effect: { kind: 'buff', stat: 'radius', mult: 3, sec: 15 }, desc: "Night falls: every Hunter's area effects are ×3 as wide for 15 seconds." },
  crown: { name: 'Royal Decree', icon: '👑', fx: 'decree', color: '#ffd84a', effect: clear(), desc: `Every monster kneels and is executed: it ${CLEAR_TEXT}.` },
  amulet: { name: 'Overcharge', icon: '📿', fx: 'overcharge', color: '#8af0ff', effect: { kind: 'cooldowns' }, desc: "Every Hunter's abilities come ready at once: all cooldowns (but the Divine ones) reset." },
  helmet: { name: 'War Cry', icon: '⛑️', fx: 'roar', color: '#ffb08a', effect: { kind: 'stun', sec: 10 }, desc: 'A roar throws every monster back to the edge of the field and stuns them for 10 seconds (Guardians are only stunned).' },
  lens: { name: 'All-Seeing Eye', icon: '🔭', fx: 'eye', color: '#ffe86a', effect: { kind: 'golden' }, desc: 'Every monster on the field turns into a gold monster.' },
  instrument: { name: 'Grand Finale', icon: '🎺', fx: 'swarm', color: '#ffc8f0', effect: clear(), desc: `The instrument is raised high and a swarm of its creatures sweeps across the field: it ${CLEAR_TEXT}.` },
  potion: { name: 'Elixir of Ages', icon: '🧪', fx: 'clock', color: '#b0ff8a', effect: { kind: 'offline', sec: 1800 }, desc: "Time skips forward: 30 minutes of offline earnings at once (your Hunter's area, and every stationed one)." },
};
/** The Divine ability a kind of gear has (none for the odd piece of no kind). */
export const divineOf = (d: GearDef): DivineDef | null => {
  const k = gearTypeKey(d as Parameters<typeof gearTypeKey>[0]);
  return k === 'other' ? null : DIVINES[k];
};
/** The days of an area's materials a Prestige costs once its feat is done, Common to Exalted. */
export const PRESTIGE_COST_DAYS: Record<Rarity, number> = { common: 3, uncommon: 3.5, rare: 4, veryRare: 4.5, legendary: 5, exotic: 5.5, relic: 6, artifact: 6.5, exalted: 7 };
/** Bonuses that are mechanics rather than gear stats. */
export type PrestigeSpecial =
  | 'swingTwice' | 'spearReach' | 'extraStab' | 'shockwave' | 'sweepWidth' | 'pierceOne' | 'extraArrow' | 'pistolReload' | 'extraBolt'
  | 'wandBolt' | 'spellArea' | 'creatureTime' | 'waveReach' | 'keepCharge' | 'dodge' | 'doubleMats' | 'attackTwice' | 'baneStrength'
  | 'baneDrops' | 'guardianDamage' | 'range' | 'goldMonsters' | 'creatureDamage' | 'potionCooldown' | 'potionTime' | 'blockBurst'
  | 'gunReload' | 'meleeExtra' | 'rangedExtra' | 'magicExtra' | 'thornsTwice' | 'flurryTwice' | 'empowerChance';
/**
 * A bonus (v: a share, e.g. 0.05 = 5%; flat for range): more damage with one weapon class; gear stats for every
 * Hunter (only with that weapon class or group, or in that armor, if given); more of every stat from one type's
 * pieces; or a special.
 */
export type PrestigeBonus = { v: number } & (
  | { kind: 'damage'; cls: WeaponClass }
  | { kind: 'stat'; stats: GearStat[]; cls?: WeaponClass; group?: WeaponGroup; armor?: ArmorType }
  | { kind: 'typeStats'; armor?: ArmorType; acc?: AccType; trinket?: TrinketType }
  | { kind: 'special'; id: PrestigeSpecial }
);
export interface PrestigeDef {
  /** Its feat: every part must be done (1 part to Rare, 2 from Very Rare, 3 for Exalted). */
  feats: PrestigeFeat[];
  bonus: PrestigeBonus;
  /** What the Prestige itself costs once the feat is done: days of its area's materials (PRESTIGE_COST_DAYS). */
  cost?: Partial<Record<MaterialId, number>>;
}
/** Full sets: three pieces from one area that share a set feat (kills with all three worn by one Hunter). */
export interface PrestigeSet {
  name: string;
  area: AreaId;
  pieces: GearId[];
}
/** The specials in words ({v}: the value). */
export const PRESTIGE_SPECIALS: Record<PrestigeSpecial, string> = {
  swingTwice: '+{v} chance for swords to swing twice',
  spearReach: '+{v} spear reach',
  extraStab: '+{v} chance for daggers to stab once more',
  shockwave: "+{v} size for hammers' shockwaves",
  sweepWidth: "+{v} width for glaives' sweeps",
  pierceOne: '+{v} chance for longbow arrows to pierce one more monster',
  extraArrow: '+{v} chance for shortbows to loose an extra arrow',
  pistolReload: 'Pistols reload {v} faster',
  extraBolt: '+{v} chance for repeaters to fire an extra bolt in each burst',
  wandBolt: '+{v} chance for wands to fire an extra bolt',
  spellArea: "+{v} area for staves' spells",
  creatureTime: 'Creatures last {v} longer',
  waveReach: "+{v} reach for foci's waves",
  keepCharge: '+{v} chance to block a hit without using a shield charge',
  dodge: '+{v} chance for any Hunter to dodge a monster entirely',
  doubleMats: '+{v} chance for a monster to drop double materials',
  attackTwice: '+{v} chance for any Hunter to attack twice',
  baneStrength: 'Every bane (from gear, Hunters and skills) is +{v} stronger',
  baneDrops: '+{v} material drops from monsters your banes are set against',
  guardianDamage: '+{v} damage against Guardians',
  range: 'All Hunters: +{v} range',
  goldMonsters: 'Gold monsters appear {v} more often',
  creatureDamage: 'Creatures deal +{v} damage',
  potionCooldown: 'Potions come round {v} sooner',
  potionTime: "Potions' bursts last {v} longer",
  blockBurst: "+{v} damage for shields' block bursts",
  gunReload: 'Guns reload {v} faster',
  meleeExtra: '+{v} chance for melee weapons to attack an extra time',
  rangedExtra: '+{v} chance for ranged weapons to fire an extra projectile',
  magicExtra: '+{v} chance for magic weapons to fire an extra projectile',
  thornsTwice: "+{v} chance for heavy armor's thorns to strike twice",
  flurryTwice: "+{v} chance for light armor's Flurry to go off twice",
  empowerChance: '+{v} chance for any attack or ability to be empowered for +10% damage',
};

/** The weapon group a class belongs to, for Quivers, Ammo Pouches, Gauntlets and Talismans. */
export type WeaponGroup = 'bow' | 'gun' | 'melee' | 'magic';
export const weaponGroup = (cls: WeaponClass): WeaponGroup =>
  cls === 'shortbow' || cls === 'longbow' || cls === 'crossbow' ? 'bow' : cls === 'pistol' || cls === 'rifle' || cls === 'repeater' ? 'gun' : MELEE_CLASSES.includes(cls) ? 'melee' : 'magic';
/** The gear stat that boosts each weapon group's damage. */
export const GROUP_DAMAGE: Record<WeaponGroup, GearStat> = { bow: 'bowDamage', gun: 'gunDamage', melee: 'meleeDamage', magic: 'magicDamage' };

/**
 * Armor stats at 1★ by kind and area tier (1 = Wandering Woods … 12 = Void Rift). Each kind has three mixes of
 * about the same worth (`variant`), which take turns through the gear, so two pieces of the same kind differ:
 *  Light:  0 attack speed, damage, shorter stuns · 1 all-out speed and stun · 2 crit, speed and damage
 *  Heavy:  0 shorter stuns and damage · 1 much shorter stuns · 2 shorter stuns and crit
 *  Robe:   0 damage and area · 1 a much bigger area · 2 damage, area and crit
 */
export function armorStats(type: ArmorType, tier: number, variant: 0 | 1 | 2 = 0): Partial<Record<GearStat, number>> {
  const m = 1 + 0.25 * (tier - 1);
  const r = (v: number) => Math.round(v * m * 1000) / 1000;
  switch (type) {
    case 'light':
      return [{ rate: r(0.02), damage: r(0.01), stun: r(0.02) }, { rate: r(0.03), stun: r(0.03) }, { crit: r(0.015), rate: r(0.015), damage: r(0.01) }][variant];
    case 'heavy': {
      const guard = tier >= 6 ? 2 : 1;
      return [{ guard, stun: r(0.04), damage: r(0.01) }, { guard, stun: r(0.06) }, { guard, stun: r(0.03), crit: r(0.012) }][variant];
    }
    case 'robe':
      return [{ damage: r(0.03), radius: r(0.02) }, { damage: r(0.02), radius: r(0.04) }, { damage: r(0.025), radius: r(0.015), crit: r(0.01) }][variant];
  }
}

/** Accessories that mirror an armor kind. */
export type MirrorAcc = 'shield' | 'boots' | 'hood';
/** Hoods and Boots give this share of their armor kind's stats. */
export const MIRROR_SHARE = 0.6;

/**
 * Stats at 1★ of the accessories that mirror armor, by area tier, in three mixes like armor's:
 *  Shield: 0 shorter stuns · 1 damage · 2 shorter stuns and attack speed (all with the most shield charges)
 *  Boots:  Light armor's mixes × MIRROR_SHARE · Hood: a Robe's mixes × MIRROR_SHARE
 */
export function mirrorStats(type: MirrorAcc, tier: number, variant: 0 | 1 | 2 = 0): Partial<Record<GearStat, number>> {
  const m = 1 + 0.25 * (tier - 1);
  const r = (v: number) => Math.round(v * m * 1000) / 1000;
  if (type === 'shield') {
    const guard = tier >= 6 ? 3 : 2;
    return [{ guard, stun: r(0.02) }, { guard, damage: r(0.015) }, { guard, stun: r(0.01), rate: r(0.01) }][variant];
  }
  const base = armorStats(type === 'boots' ? 'light' : 'robe', tier, variant);
  return Object.fromEntries(Object.entries(base).map(([k, v]) => [k, Math.round(v! * MIRROR_SHARE * 1000) / 1000]));
}

/**
 * Special effects on rarer armor and on accessories. Abilities that deal damage have their own base damage
 * (`base`, ×WEAPON_HIT_POWER for the piece's stars), multiplied by the wearer's own bonuses (training,
 * skills, Upgrades, % damage) but never by their weapon's damage.
 *  Armor:  thorns (monsters that reach you take damage), block (a shield block bursts out), evade (a chance to
 *          slip a monster entirely), pulse (a burst around you every few seconds).
 *  Accessories only: summon (creatures of their own, like a tome's), wave (melee attacks send out a wave),
 *          strike (lightning from above), chill (an aura that slows every monster near you).
 */
export type GearEffect =
  | { kind: 'thorns'; base: number; damageType: DamageType; chance?: number }
  | { kind: 'block'; base: number; damageType: DamageType; radius: number; chance?: number }
  | { kind: 'evade'; chance: number }
  | { kind: 'pulse'; base: number; damageType: DamageType; radius: number; cooldown: number }
  | { kind: 'summon'; base: number; damageType: DamageType; look: 'puppet' | 'monster'; art?: EnemyId; type: SummonType; name: string; count: number; duration: number; cooldown: number; bites: number; speed: number }
  | { kind: 'wave'; base: number; damageType: DamageType; radius: number; chance: number }
  | { kind: 'strike'; base: number; damageType: DamageType; targets: number; cooldown: number; range: number }
  | { kind: 'chill'; radius: number }
  /** A spell (SPELLS) cast at the nearest monster: a Spell enchantment's, at its own base damage. */
  | { kind: 'spell'; spell: SpellId; base: number; damageType: DamageType }
  /** An Artifact's or Exalted piece's unique built-in effect (UNIQUE_EFFECTS), on its own cooldown. */
  | { kind: 'unique'; id: UniqueId; base: number; damageType: DamageType; cooldown: number }
  /** A potion: every `cooldown` seconds (with monsters about) it's drunk, giving `value` more of `stat` for `duration` seconds (+10% per star). */
  | { kind: 'potion'; stat: GearStat; value: number; duration: number; cooldown: number };

/** Effects that recharge (and get a cooldown icon on the battlefield). */
export const effectCooldown = (e: GearEffect): number | null => ('cooldown' in e ? e.cooldown : null);

/** A piece's ability base damage at its stars. */
/** An ability's damage at a star count: armor's and accessories' grow as their stats do (gearStarPower), weapons' by WEAPON_HIT_POWER. */
export const effectBase = (e: GearEffect, stars: number, def?: GearDef): number =>
  'base' in e ? e.base * (def && !def.weaponClass ? gearStarPower(def, Math.max(1, stars)) : WEAPON_HIT_POWER[Math.max(1, Math.min(MAX_EFFECTIVE_STARS, stars))]) : 0;
/** A chance-based ability's chance at a star count (dodging grows with the piece's stars). */
export const effectChance = (e: GearEffect, stars: number, def?: GearDef): number => ('chance' in e && e.chance !== undefined ? (e.kind === 'evade' && def && !def.weaponClass ? e.chance * gearStarPower(def, Math.max(1, stars)) : e.chance) : 1);

/** Weapon kinds: a Hunter's weapon slot powers their special attack. */
export const WEAPON_KINDS: GearKind[] = ['weapon', 'melee', 'magic'];

/** Your Hunter's slots: the weapon slot takes any weapon (ranged, melee or magic). */
export const MAIN_SLOTS: SlotDef[] = [
  { kind: 'weapon', label: 'Weapon', accepts: ['weapon', 'melee', 'magic'] },
  { kind: 'armor', label: 'Armor' },
  { kind: 'accessory', label: 'Accessory' },
];

export const DEFAULT_SLOTS: SlotDef[] = [
  { kind: 'weapon', label: 'Weapon' },
  { kind: 'armor', label: 'Armor' },
  { kind: 'accessory', label: 'Accessory' },
];

/** What a piece of gear can modify. Values are per gear level. */
export type GearStat = 'damage' | 'rate' | 'range' | 'crit' | 'stun' | 'guard' | 'gold' | 'drops' | 'radius' | 'pierce' | 'cooldown' | 'critDamage' | 'duration' | 'abilityPower' | 'statusChance' | 'bowDamage' | 'gunDamage' | 'meleeDamage' | 'magicDamage' | 'knockback' | 'flurry' | 'rally';

export const GEAR_STATS: Record<GearStat, (v: number) => string> = {
  damage: (v) => `${txt('game.GEAR_STATS.damage', { v: Math.round(v * 100) })}`,
  rate: (v) => `${txt('game.GEAR_STATS.attackSpeed', { v: Math.round(v * 100) })}`,
  range: (v) => `${txt('game.GEAR_STATS.range', { v: Math.round(v) })}`,
  crit: (v) => `${txt('game.GEAR_STATS.crit', { v: Math.round(v * 100) })}`,
  stun: (v) => `${txt('game.GEAR_STATS.stunTime', { v: Math.round(v * 100) })}`,
  guard: (v) => `${txt('game.GEAR_STATS.shield', { v: Math.floor(v) })}`,
  gold: (v) => `${txt('game.GEAR_STATS.gold', { v: Math.round(v * 100) })}`,
  drops: (v) => `${txt('game.GEAR_STATS.drops', { v: Math.round(v * 100) })}`,
  radius: (v) => `${txt('game.GEAR_STATS.areaSize', { v: Math.round(v * 100) })}`,
  pierce: (v) => `${txt('game.GEAR_STATS.pierce', { v: Math.floor(v) })}`,
  cooldown: (v) => `${txt('game.GEAR_STATS.abilityCooldowns', { v: Math.round(v * 100) })}`,
  critDamage: (v) => `${txt('game.GEAR_STATS.critDamage', { v: Math.round(v * 100) })}`,
  // 'duration' is Status power: the status effects a Hunter sets off last longer and hit harder (a chill slows more).
  duration: (v) => `${txt('game.GEAR_STATS.statusPower', { v: Math.round(v * 100) })}`,
  // Ability power: gear abilities, enchantment abilities and Hunter specials hit harder and last longer.
  abilityPower: (v) => `${txt('game.GEAR_STATS.abilityPower', { v: Math.round(v * 100) })}`,
  statusChance: (v) => `${txt('game.GEAR_STATS.statusChance', { v: Math.round(v * 100) })}`,
  bowDamage: (v) => `${txt('game.GEAR_STATS.damageWithBows', { v: Math.round(v * 100) })}`,
  gunDamage: (v) => `${txt('game.GEAR_STATS.damageWithGuns', { v: Math.round(v * 100) })}`,
  meleeDamage: (v) => `${txt('game.GEAR_STATS.damageWithMeleeWeapons', { v: Math.round(v * 100) })}`,
  magicDamage: (v) => `${txt('game.GEAR_STATS.damageWithMagicWeapons', { v: Math.round(v * 100) })}`,
  // Heavy armor's push: every hit knocks monsters further back.
  knockback: (v) => `${txt('game.GEAR_STATS.knockback', { v: Math.round(v * 100) })}`,
  // Light armor's Flurry: a chance each attack goes off twice in a row (and after every dodge).
  flurry: (v) => `${txt('game.GEAR_STATS.flurry', { v: Math.round(v * 100) })}`,
  rally: (v) => `${txt('game.GEAR_STATS.rallyDamage', { v: Math.round(v * 100) })}`,
};

export type BaseGearId =
  | 'slimeSword'
  | 'forestBow'
  | 'furCoat'
  | 'boneArmor'
  | 'boneSpear'
  | 'forestLongbow'
  | 'forestGlaive'
  | 'beastBlade'
  | 'fangTalisman'
  | 'forestBlade'
  | 'natureBow'
  | 'slimeVial'
  | 'forestCrossbow'
  | 'forestShield'
  | 'royalGlaive'
  | 'leatherArmor'
  | 'plateArmor'
  | 'slimeWand'
  | 'sparkWand'
  | 'thornLongbow'
  | 'thornSpear'
  | 'faerieWand'
  | 'bansheeBow'
  | 'knightGlaive'
  | 'necroTome'
  | 'gloomPistol'
  | 'umbralDagger'
  | 'umbralFocus'
  | 'mithrilCrossbow'
  | 'drakeHammer'
  | 'drakeScepter'
  | 'frostbiteBlade'
  | 'skyLongbow'
  | 'griffinSpear'
  | 'skyStaff'
  | 'thunderRepeater'
  | 'stormbreaker'
  | 'stormTome'
  | 'meteorRifle'
  | 'starsteelSword'
  | 'starScepter'
  | 'shortSword'
  | 'shortBow'
  | 'trainingWand'
  | 'commonClothes'
  | 'wispTome'
  | 'wolfTome'
  | 'boneMaul'
  | 'boneCrossbow'
  | 'emberLongbow'
  | 'bonePistol'
  | 'frostRifle'
  | 'voidRepeater'
  | 'elementalCataclysm'
  | 'ironSpear'
  | 'magmaGlaive'
  | 'soulLance'
  | 'gravewoodStaff'
  | 'emberFocus'
  | 'crystalFocus'
  | 'voidScepter'
  | 'soulfireStaff'
  | 'chekhovGun'
  | 'silkTunic'
  | 'gloomLeathers'
  | 'hauntedPlate'
  | 'griffinHide'
  | 'starweave'
  | 'stormplate'
  | 'voidPlate'
  | 'cultistRobe'
  | 'wrapRobe'
  | 'emberRobe'
  | 'cloudRobe'
  | 'soulRobe'
  | 'buckler'
  | 'boneShield'
  | 'drakeShield'
  | 'starAegis'
  | 'puppetDoll'
  | 'flameBrand'
  | 'frostCharm'
  | 'thunderTotem'
  | 'bonePlate'
  | 'chitinCarapace'
  | 'frostMail'
  | 'goldTooth'
  | 'satchel'
  | 'emberOrb'
  | 'hawkeyeLens'
  | 'soulRing'
  | CatalogGearId;
/** An Unbound area's copy of a piece (same name and look, an Unbound area's strength, kept through every Regression). */
export type UnboundGearId = `u_${BaseGearId}`;
export type GearId = BaseGearId | UnboundGearId;

/** Item rarity, lowest to highest. Shown as the item's colour everywhere gear appears. */
export type Rarity = 'common' | 'uncommon' | 'rare' | 'veryRare' | 'legendary' | 'exotic' | 'relic' | 'artifact' | 'exalted';

export const RARITIES: Record<Rarity, { name: string; color: string }> = {
  common: { name: 'Common', color: '#a7afba' },
  uncommon: { name: 'Uncommon', color: '#3fcf6a' },
  rare: { name: 'Rare', color: '#4d9dff' },
  veryRare: { name: 'Very Rare', color: '#b48cff' },
  legendary: { name: 'Legendary', color: '#9a3cff' },
  exotic: { name: 'Exotic', color: '#ffd34d' },
  relic: { name: 'Relic', color: '#ff4d4d' },
  artifact: { name: 'Artifact', color: '#ff8c1a' },
  exalted: { name: 'Exalted', color: '#ff2fd0' },
};

export interface GearDef {
  id: GearId;
  /** An Unbound copy: the piece it copies (made from that piece's materials' Unbound copies). */
  unboundOf?: BaseGearId;
  name: string;
  icon: string;
  kind: GearKind;
  rarity: Rarity;
  /** Weapons only: the damage type they deal (the first of them, with `extraTypes`). */
  damageType?: DamageType;
  /**
   * Weapons with more than one damage type. Each hit is split evenly between all of them (a Fire and Frost
   * sword hitting for 100 deals 50 Fire and 50 Frost), each half checked against the monster's weaknesses and
   * resistances on its own and rolling its own status effect. See `perShot` for projectiles.
   */
  extraTypes?: DamageType[];
  /**
   * Tweaks to its weapon class: a dagger's stabs per attack (and its attack speed, × `rate`), a staff's bolts
   * before its big spell, or a focus that sends out an expanding `wave` instead of bursting around the Hunter.
   */
  tweak?: { thrusts?: number; rate?: number; bolts?: number; wave?: boolean; creep?: boolean };
  /** Projectile weapons with several types: each projectile deals one type at full damage, taking turns, instead of splitting. */
  perShot?: boolean;
  /**
   * Shown as the **Special** damage type instead of listing its types: weapons that change elements, or deal
   * too many to list (Elemental Cataclysm).
   */
  special?: boolean;
  /** Extra damage of one type, whatever deals it (+bonus at 1★, ×GEAR_STAR_POWER for stars). */
  typeBonus?: { type: DamageType; bonus: number };
  /** Weapons only: what kind of weapon it is, which shapes how it attacks (see WEAPON_CLASSES). */
  weaponClass?: WeaponClass;
  /** Weapons only: which of its class's three archetypes it is (WEAPON_ARCHETYPES; 0, the standard, if unset). */
  archetype?: 0 | 1 | 2;
  /**
   * Tomes: what this one summons (a spirit by default). `dash` is the creatures' own ability: every
   * `cooldown` seconds they lunge into a faster charge, its strikes dealing `damage` × the Hunter's shot. Its
   * cooldown shows as the item's icon on the battlefield.
   */
  summon?: { look: 'wisp' | 'wolf' | 'rock' | 'mushroom' | 'monster'; name: string; art?: EnemyId; dash?: { cooldown: number; range: number; speed: number; damage: number } };
  /** Tomes: the type of creature they summon (default: Spirit, or Beast for wolves). */
  summonType?: SummonType;
  /** A line about the item's own ability, shown on its card. */
  ability?: string;
  /** Armor: which kind it is (sets its stat profile and penalty). */
  armorType?: ArmorType;
  /** Accessories with a role: Shields, Boots, Hoods, Quivers, Ammo Pouches, Gauntlets, Talismans (ACC_TYPES). */
  accType?: AccType;
  /** An accessory without an AccType: its type, a tag only (TRINKETS). */
  trinket?: TrinketType;
  /** Rarer armor and accessories: a special effect (see GearEffect). */
  effect?: GearEffect;
  /** Armor's own ability, which every piece of its kind has: a Robe's Pulse, Heavy armor's Thorns (light armor's Flurry is a stat). */
  identity?: GearEffect;
  /** Extra damage against one archetype (+bonus at 1★, ×GEAR_STAR_POWER for stars), e.g. the Fang Charm vs Beasts. */
  bane?: { archetype: Archetype; bonus: number };
  /** Gold monsters appear this much more often (a share, ×gearStarPower) in the area of the Hunter wearing it (some Lenses). */
  golden?: number;
  /** From `stars`★: the wearer's kills of `archetype` have `chance` to also drop one `material` (no piece does now). */
  findDrop?: { archetype: Archetype; material: MaterialId; chance: number; stars: number };
  /** Chance each hit triggers its damage type's status effect (0 or missing: never). */
  proc?: number;
  /** Stats at 1★; higher stars multiply them by GEAR_STAR_POWER. */
  stats: Partial<Record<GearStat, number>>;
  /** Materials to craft (1★); each star after costs more (see gearCost). */
  recipe: Partial<Record<MaterialId, number>>;
  /** Starting gear: every new game begins with it; it can't be crafted (its recipe prices its stars). */
  starter?: boolean;
  /**
   * Built-in effects: enchantments the piece always has, at fixed rolls (from Rare gear past the middle of
   * the Rare areas; see GEAR_VARIANTS). They don't take a modifier slot; pieces with them usually have fewer.
   */
  builtIn?: Array<{ id: EnchantId; q: number; p: number }>;
  /** Its modifier slots (set for every piece by GEAR_VARIANTS; MOD_SLOTS is the most its rarity allows). */
  slots?: number;
  /** Weapons: the area tier they belong to (1 = Wandering Woods … 12 = Void Rift), which sets their base damage. */
  tier?: number;
  /** Weapons: base damage per hit at 1★, overriding the tier's (the starting weapons deal 1). */
  hit?: number;
}

/**
 * Chekhov's Gun (a rifle whose tweak is `creep`): a magazine of one massive round and a reload of `reload` shots' worth,
 * each round ×`damage` a rifle shot's. The round is `size` across (hitting everything it touches) and crawls at `speed`
 * (px/s) across the whole field, hitting each monster in its path once; `farm` is how much more that does to a crowd,
 * for damage estimates. Over its long cycle one target takes a little more than from a plain rifle (×1.3); a crowd in
 * its path takes it all.
 */
export const CHEKHOV = { reload: 11, damage: 9, size: 30, speed: 70, farm: 1.6 };

// ---- Weapon damage: every hit starts from the weapon's own damage ----
/**
 * A weapon's base damage per hit at 1★ by its area tier (1 = Wandering Woods … 12 = Void Rift), before its
 * class makes it heavier or lighter: each new area's weapons reach well past the last area's.
 */
export const TIER_HIT = [2, 4, 8, 15, 27, 45, 72, 110, 160, 230, 320, 440,
  // The Unbound areas (13 = Unbound Woods … 24 = Unbound Void Rift, and one past it for the Rift's deepest Unbound
  // pieces), each ×1.375 the last, as the Void Rift is the Meteor Field's.
 ...Array.from({ length: 13 }, (_, i) => Math.round(440 * 1.375 ** (i + 1)))];
/**
 * Every weapon is a clear step past the same kind of weapon from the areas before it, so gear brought back to an
 * old area tears through it: an area's best of each weapon class hits at least WEAPON_STEP harder than the best
 * before it (or as much harder as the areas' TIER_HIT grows, if that's more), and none of its others falls under
 * WEAPON_FLOOR times that best. Where a class's catalog numbers fall short (a few rifles and the like punch well above
 * their tier), the later ones are raised to match. The Unbound areas carry the chain on past the Void Rift.
 */
export const WEAPON_STEP = 1.5;
export const WEAPON_FLOOR = 1.2;
/**
 * And a whole area's weapons raised by this much on top (by area: 7 = Venom Caverns): the Ember Mines' rifles and scepters
 * carry its team so far past its other gear that the Caverns' next step needs a little more to feel like one.
 */
const AREA_WEAPON_LIFT: Partial<Record<number, number>> = { 7: 1.12 };
let WEAPON_BOOST: Map<string, number> | null = null;
/** How much a weapon's damage is raised over its catalog numbers (1 for most). */
export function weaponBoost(def: GearDef): number {
  if (!WEAPON_BOOST) {
    WEAPON_BOOST = new Map();
    const classes = new Set(GEAR.filter((g) => g.weaponClass).map((g) => g.weaponClass));
    for (const c of classes) {
      let best = 0;
      const bestAt = new Map<number, number>();
      // On through the Unbound areas (13 on): the Unbound Woods' best of each class a step past the Void Rift's.
      for (let t = 1; t <= AREAS.length + UNBOUND_TIERS; t++) {
        // (Chekhov's Gun's huge rounds stay out of the chain: they'd lift every later rifle with them.)
        const group = (t <= AREAS.length ? GEAR : UNBOUND_GEAR).filter((g) => g.weaponClass === c && gearArea(g) === t && !g.tweak?.creep);
        if (!group.length) continue;
        const jump = t > 1 ? Math.max(WEAPON_STEP, TIER_HIT[t - 1] / TIER_HIT[t - 2]) : 1;
        const top = Math.max(...group.map(catalogHit));
        const area = AREA_WEAPON_LIFT[t] ?? 1;
        const lift = area * (best && top < best * jump ? (best * jump) / top : 1);
        for (const g of group) WEAPON_BOOST.set(g.id, best ? Math.max(lift, (best * WEAPON_FLOOR) / catalogHit(g)) : 1);
        // Chekhov's Gun takes its area's rifles' lift, so its rounds stay ×CHEKHOV.damage theirs.
        for (const g of (t <= AREAS.length ? GEAR : UNBOUND_GEAR).filter((x) => x.weaponClass === c && gearArea(x) === t && x.tweak?.creep)) WEAPON_BOOST.set(g.id, lift);
        best = Math.max(best, top * lift);
        bestAt.set(t, top * lift);
      }
      // The starting weapons' Unbound copies (not in the chain): as far past their originals as the class's best
      // first area is past its Unbound self's, so they sit against the Unbound Woods' gear as the originals do
      // against the Woods'.
      const first = Math.min(...[...bestAt.keys()].filter((t) => t <= AREAS.length && bestAt.has(t + UNBOUND_TIERS)));
      for (const g of GEAR.filter((x) => x.starter && x.weaponClass === c)) {
        const u = unboundGearDef(unboundId(g.id as BaseGearId));
        const ratio = Number.isFinite(first) ? bestAt.get(first + UNBOUND_TIERS)! / bestAt.get(first)! : 1;
        WEAPON_BOOST.set(u.id, (catalogHit(g) * (WEAPON_BOOST.get(g.id) ?? 1) * ratio) / catalogHit(u));
      }
    }
  }
  return WEAPON_BOOST.get(def.id) ?? 1;
}
const GUARDIAN_EDGES = new Map<string, number>();
/**
 * How much harder a Guardian weapon hits than its catalog damage (1 for any other): GUARDIAN_EDGE past the best other
 * weapon of its class in its area, or past its own if that's already the best. (Compared without their archetypes' own
 * damage: a light, quick one hits for less each time.) Outside weaponBoost's chain, so the areas after aren't raised to
 * match. Chekhov's Gun is its own thing.
 */
export function guardianEdge(def: GearDef): number {
  const d = def.unboundOf ? gearDef(def.unboundOf) : def;
  if (!d.weaponClass || d.tweak?.creep || !isGuardianGear(d)) return 1;
  let edge = GUARDIAN_EDGES.get(d.id);
  if (edge === undefined) {
    const even = (g: GearDef) => (catalogHit(g) * weaponBoost(g)) / (weaponArchetype(g)?.damage ?? 1);
    const rest = GEAR.filter((g) => g.weaponClass === d.weaponClass && !g.starter && !g.tweak?.creep && gearArea(g) === gearArea(d) && !isGuardianGear(g));
    GUARDIAN_EDGES.set(d.id, (edge = GUARDIAN_EDGE * Math.max(1, ...rest.map((g) => even(g) / even(d)))));
  }
  return edge;
}
/** A weapon's base damage at each star, as a multiple of 1★. */
export const WEAPON_HIT_POWER = [0, 1, 1.3, 1.65, 2.1, 2.6, 3.2];
/** Base damage per hit with no weapon equipped. */
export const UNARMED_HIT = 1;
/** A weapon's base damage per hit at a star count (0 for gear that isn't a weapon). */
export function weaponHit(def: GearDef, stars: number): number {
  if (!def.weaponClass) return 0;
  return Math.round(catalogHit(def) * weaponBoost(def) * guardianEdge(def) * 10) / 10 * WEAPON_HIT_POWER[Math.max(0, Math.min(MAX_EFFECTIVE_STARS, stars))];
}
/** A weapon's 1★ damage from its tier, class and kind (or its own `hit`), before weaponBoost. */
function catalogHit(def: GearDef): number {
  if (!def.weaponClass) return 0;
  // Between whole tiers, damage grows geometrically toward the next tier's.
  const t = Math.max(1, Math.min(TIER_HIT.length, gearTier(def)));
  const lo = Math.floor(t);
  const tierHit = lo >= TIER_HIT.length ? TIER_HIT[TIER_HIT.length - 1] : TIER_HIT[lo - 1] * (TIER_HIT[lo] / TIER_HIT[lo - 1]) ** (t - lo);
  // (Chekhov's Gun: each of its rare rounds ×CHEKHOV.damage.)
  const raw = tierHit * WEAPON_CLASSES[def.weaponClass].damage * (weaponArchetype(def)?.damage ?? 1) * (def.tweak?.creep ? CHEKHOV.damage : 1);
  return def.hit ?? (raw >= 10 ? Math.round(raw) : Math.round(raw * 10) / 10);
}
/** A weapon's damage for display (e.g. "1.3 damage"). */
export const hitText = (v: number): string => txt('game.hitText.damage', { v: Number(v.toFixed(v < 10 ? 2 : 1)) });
/** Everything a piece does at a star count: a weapon's base damage, then its stat bonuses. */
export function gearSummary(def: GearDef, stars: number): string {
  const hit = weaponHit(def, stars);
  return [hit ? hitText(hit) : '', describeGear(gearTotals(def, stars))].filter(Boolean).join(', ');
}

// ---- Stars: gear and Upgrades go from 1★ (crafted) to 5★ ----
export const MAX_STARS = 5;
/**
 * Stars a piece can work at: one past MAX_STARS, reached only with Reginald the Artificer's touch (the star
 * tables' last entry is that extra star, continuing their steps).
 */
export const MAX_EFFECTIVE_STARS = MAX_STARS + 1;

// ---- Gear modifiers: Refine (Kargesh the Blacksmith) and Enchant (Marceline the Enchantress) ----

/** Modifier slots on a piece by its rarity (weapons, armor and accessories alike). Stars don't change them. */
export const MOD_SLOTS: Record<Rarity, number> = { common: 0, uncommon: 0, rare: 0, veryRare: 1, legendary: 2, exotic: 2, relic: 3, artifact: 3, exalted: 3 };

/**
 * Modifiers are rolled: which one you get is random (from those that fit the piece), and so is its strength,
 * within a range that grows with the piece's rarity. Ranges are written for Legendary gear (what you'd have
 * when Refine opens in the Ember Mines) and scaled by MOD_POWER. A roll is a quality step from 0 to
 * MOD_QUALITY_STEPS; the top step is a **perfect** roll (it gets a special border).
 */
export const MOD_QUALITY_STEPS = 10;
/** Choices a roll offers to pick from (crafted items will raise it, up to 5). */
export const MOD_CHOICES = 2;
/** Upgrades that each add one choice to every Refine and Enchant roll (the Ascendant Steps' and the Void Rift's). */
export const MOD_POWER: Record<Rarity, number> = { common: 1, uncommon: 1, rare: 1, veryRare: 0.8, legendary: 1, exotic: 1.2, relic: 1.45, artifact: 1.75, exalted: 2.1 };

/** Where a piece of gear goes, for which modifiers fit it. */
const isWeapon = (d: GearDef) => !!d.weaponClass;
const isArmor = (d: GearDef) => d.kind === 'armor';
const isAccessory = (d: GearDef) => d.kind === 'accessory';

/** A modifier's value at a quality step on a piece of a rarity (whole numbers for `int` ones). */
export function modRoll(range: [number, number], int: boolean | undefined, rarity: Rarity, q: number, up = 0): number {
  // The bottom stays the piece's own; the top reaches `up` rarities higher (Enhanced and Ultimate Modification). The
  // quality step is rolled as ever, so a perfect roll is no rarer: it just lands on the higher ceiling.
  const lo = range[0] * MOD_POWER[rarity];
  const hi = range[1] * modPowerAbove(rarity, up);
  const v = lo + ((hi - lo) * Math.max(0, Math.min(MOD_QUALITY_STEPS, q))) / MOD_QUALITY_STEPS;
  return int ? Math.max(1, Math.round(v)) : Math.round(v * 1000) / 1000;
}

/** The rarities that roll modifiers, weakest first, and the strengths a roll can reach past Exalted (two steps on). */
const MOD_LADDER: Rarity[] = ['veryRare', 'legendary', 'exotic', 'relic', 'artifact', 'exalted'];
export const MOD_POWER_PAST_EXALTED = [2.5, 3];

/** The roll strength `up` rarities above this one (its own at 0). */
export function modPowerAbove(rarity: Rarity, up: number): number {
  const i = MOD_LADDER.indexOf(rarity);
  if (up <= 0 || i < 0) return MOD_POWER[rarity];
  const j = i + up;
  return j < MOD_LADDER.length ? MOD_POWER[MOD_LADDER[j]] : MOD_POWER_PAST_EXALTED[Math.min(MOD_POWER_PAST_EXALTED.length, j - MOD_LADDER.length + 1) - 1];
}

/** Refinements only weapons roll (accessories, which roll every other one, never do): Multishot and Ricochet. */
export const WEAPON_ONLY_REFINES: ReadonlySet<RefineStat> = new Set(['multishot', 'ricochet']);

export type RefineStat = 'rate' | 'damage' | 'crit' | 'knock' | 'pierce' | 'mag' | 'guard' | 'stun' | 'radius' | 'range' | 'gold' | 'drops' | 'reload' | 'critDmg' | 'size' | 'multishot' | 'ricochet';

/** Ranged and magic weapons that fire projectiles (bows, guns, wands, scepters, staffs), for shot modifiers. */
export const firesShots = (d: GearDef): boolean => isWeapon(d) && d.kind !== 'melee' && WEAPON_CLASSES[d.weaponClass!].attack === 'shot';

/** Gear that summons (a tome, a Puppeteer's Doll), for summon modifiers. */
const summons = (d: GearDef) => (isWeapon(d) && !!WEAPON_CLASSES[d.weaponClass!].summon) || d.effect?.kind === 'summon';
/** Gear with a built-in ability on a cooldown (pulses, strikes, summons, a tome's lunge), for Haste. */
const hasCooldown = (d: GearDef) => (!!d.effect && 'cooldown' in d.effect) || (!!d.identity && 'cooldown' in d.identity) || !!d.summon?.dash;

/** Refine modifiers: stat bonuses. `range` is at Legendary (see MOD_POWER); `fits` says which pieces take it. */
export const REFINES: Record<RefineStat, { name: string; icon: string; range: [number, number]; int?: boolean; text: (v: number) => string; fits: (def: GearDef) => boolean }> = {
  rate: { name: 'Attack Speed', icon: '⚡', range: [0.05, 0.1], text: (v) => `${txt('game.REFINES_text.attackSpeed', { v: pct(v) })}`, fits: () => true },
  damage: { name: 'Damage', icon: '💥', range: [0.06, 0.12], text: (v) => `${txt('game.REFINES_text.damage', { v: pct(v) })}`, fits: () => true },
  crit: { name: 'Critical', icon: '🎯', range: [0.02, 0.04], text: (v) => `${txt('game.REFINES_text.critChance', { v: pct(v) })}`, fits: (d) => !isArmor(d) },
  knock: { name: 'Knockback', icon: '🥊', range: [0.2, 0.4], text: (v) => `${txt('game.REFINES_text.knockback', { v: pct(v) })}`, fits: (d) => isWeapon(d) && (WEAPON_CLASSES[d.weaponClass!].knock ?? 0) > 0 },
  // Ranged weapons pierce; magic weapons ricochet instead (either can have the other as a built-in effect).
  pierce: { name: 'Piercing', icon: '🏹', range: [1, 2], int: true, text: (v) => `${txt('game.REFINES_text.pierce', { v })}`, fits: (d) => firesShots(d) && d.kind === 'weapon' },
  ricochet: { name: 'Ricochet', icon: '💫', range: [1, 2], int: true, text: (v) => `${txt('game.REFINES_text.projectilesBounceOnTo', { v, s: v === 1 ? '' : 's' })}`, fits: (d) => firesShots(d) && d.kind === 'magic' },
  // One more projectile per shot, at a share of the shot's damage (a full-damage one would double it).
  multishot: { name: 'Multishot', icon: '🔱', range: [0.3, 0.5], text: (v) => `${txt('game.REFINES_text.t1ProjectilePerShot', { v: pct(v) })}`, fits: firesShots },
  mag: { name: 'Magazine Size', icon: '🔋', range: [0.15, 0.3], text: (v) => `${txt('game.REFINES_text.magazineSize', { v: pct(v) })}`, fits: (d) => isWeapon(d) && !!WEAPON_CLASSES[d.weaponClass!].mag },
  guard: { name: 'Bulwark', icon: '🛡️', range: [1, 2], int: true, text: (v) => `${txt('game.REFINES_text.shieldCharge', { v, s: v === 1 ? '' : 's' })}`, fits: isArmor },
  stun: { name: 'Steadfast', icon: '🪨', range: [0.05, 0.1], text: (v) => `${txt('game.REFINES_text.stunTime', { v: pct(v) })}`, fits: isArmor },
  radius: { name: 'Expanse', icon: '🌐', range: [0.15, 0.3], text: (v) => `${txt('game.REFINES_text.areaSize', { v: pct(v) })}`, fits: (d) => isAccessory(d) || d.armorType === 'robe' || d.weaponClass === 'hammer' || (isWeapon(d) && !!WEAPON_CLASSES[d.weaponClass!].spell) },
  range: { name: 'Reach', icon: '📏', range: [10, 20], int: true, text: (v) => `${txt('game.REFINES_text.range', { v })}`, fits: (d) => isAccessory(d) || (isWeapon(d) && d.kind !== 'melee') },
  size: { name: 'Size', icon: '📐', range: [0.1, 0.2], text: (v) => `${txt('game.REFINES_text.meleeReach', { v: pct(v) })}`, fits: (d) => d.kind === 'melee' },
  gold: { name: 'Fortune', icon: '🪙', range: [0.06, 0.12], text: (v) => `${txt('game.REFINES_text.gold', { v: pct(v) })}`, fits: isAccessory },
  drops: { name: 'Plunder', icon: '💎', range: [0.06, 0.12], text: (v) => `${txt('game.REFINES_text.materials', { v: pct(v) })}`, fits: isAccessory },
  reload: { name: 'Quick Reload', icon: '🔄', range: [0.1, 0.2], text: (v) => `${txt('game.REFINES_text.reloadAndRechargeTime', { v: pct(v) })}`, fits: (d) => isWeapon(d) && !!WEAPON_CLASSES[d.weaponClass!].mag },
  critDmg: { name: 'Brutal', icon: '💢', range: [0.15, 0.3], text: (v) => `${txt('game.REFINES_text.critDamage', { v: pct(v) })}`, fits: (d) => !isArmor(d) },
};

// ---- Spells: each element's magic, cast by staffs and by Spell enchantments ----

export type SpellId =
  | 'fireVolley'
  | 'fireball'
  | 'acidPool'
  | 'acidRain'
  | 'iceSpikes'
  | 'frostFan'
  | 'radiantBeam'
  | 'sunbeam'
  | 'poisonMist'
  | 'plague'
  | 'arcaneBolts'
  | 'raiseDead'
  | 'chainLightning'
  | 'thunderstorm'
  | 'lightningBall'
  | 'poisonSpray'
  | 'gravityAnchor'
  | 'boulder'
  | 'rockfall';

/**
 * A spell. `k` is the share of the cast's damage each of its hits deals (a staff's cast is its spell multiple ×
 * the Hunter's shot; an enchantment's its rolled base damage); the rest of its numbers shape it.
 */
export interface SpellDef {
  name: string;
  icon: string;
  damageType: DamageType;
  desc: string;
  k: number;
  /** How many projectiles, spikes, strikes or jumps. */
  count?: number;
  /** Area radius (× area size), or a cone's or line's reach. */
  r?: number;
  /** Seconds it lingers (zones, puddles), and seconds between its ticks. */
  life?: number;
  tick?: number;
  /** A fan's spread or a cone's half-angle, in radians. */
  spread?: number;
}

export const SPELLS: Record<SpellId, SpellDef> = {
  fireVolley: { name: 'Fire Volley', icon: '🔥', damageType: 'fire', k: 0.6, count: 5, spread: 0.7, desc: 'A fan of five fire bolts.' },
  fireball: { name: 'Fireball', icon: '☄️', damageType: 'fire', k: 1, r: 70, desc: 'A fireball lobbed at the monsters that explodes where it lands.' },
  acidPool: { name: 'Acid Pool', icon: '🧪', damageType: 'acid', k: 0.35, r: 60, life: 3, desc: 'A flask of acid that leaves a burning pool.' },
  acidRain: { name: 'Acid Rain', icon: '🌧️', damageType: 'acid', k: 0.4, r: 90, life: 3, tick: 0.15, desc: 'A cloud that rains acid drops on the monsters under it.' },
  iceSpikes: { name: 'Ice Spikes', icon: '🧊', damageType: 'frost', k: 1, count: 6, r: 24, desc: 'A line of ice spikes erupting from the ground toward the monsters, chilling them.' },
  frostFan: { name: 'Frost Fan', icon: '❄️', damageType: 'frost', k: 1, r: 160, spread: 0.55, desc: 'A fan of ice blasting out in front, chilling everything in it.' },
  radiantBeam: { name: 'Radiant Beam', icon: '✨', damageType: 'radiant', k: 1, r: 26, desc: 'A beam of light from the Hunter, through everything in its path.' },
  sunbeam: { name: 'Sunbeam', icon: '☀️', damageType: 'radiant', k: 0.6, count: 4, r: 50, tick: 0.2, desc: 'A beam of sunlight from the sky that burns the ground under it.' },
  poisonMist: { name: 'Poison Mist', icon: '🌫️', damageType: 'poison', k: 0.25, r: 55, life: 5, tick: 0.5, desc: 'A cloud of poison drifting across the field, poisoning every monster it touches.' },
  plague: { name: 'Plague', icon: '🦠', damageType: 'poison', k: 1, r: 40, life: 6, desc: 'Infects the monsters: they poison every monster they touch, which then spread it too.' },
  arcaneBolts: { name: 'Arcane Bolts', icon: '🔮', damageType: 'arcane', k: 0.8, count: 3, spread: 0.25, desc: 'Three bolts that pierce every monster in their path until they leave the field.' },
  raiseDead: { name: 'Raise Dead', icon: '💀', damageType: 'decay', k: 0.15, r: 80, life: 6, tick: 0.5, desc: 'Curses the ground: monsters that die on it rise again to fight for the Hunter.' },
  chainLightning: { name: 'Chain Lightning', icon: '⚡', damageType: 'lightning', k: 1, count: 5, r: 130, desc: 'A bolt from the Hunter that jumps from monster to monster.' },
  thunderstorm: { name: 'Thunderstorm', icon: '🌩️', damageType: 'lightning', k: 0.8, count: 5, r: 150, tick: 0.2, desc: 'Lightning strikes down from the sky on the monsters around the target.' },
  lightningBall: { name: 'Lightning Ball', icon: '🔆', damageType: 'lightning', k: 0.35, count: 3, r: 90, life: 2.4, tick: 0.3, desc: 'A crackling ball of lightning that drifts toward the monsters, zapping the ones near it, then bursts.' },
  poisonSpray: { name: 'Poison Spray', icon: '💦', damageType: 'poison', k: 0.8, r: 150, spread: 0.5, desc: 'A spray of venom in front of the Hunter, poisoning everything it splashes.' },
  boulder: { name: 'Boulder', icon: '🪨', damageType: 'physical', k: 1.2, r: 20, desc: 'A boulder that rolls across the field, crushing every monster in its path and slowing with each one, until it stops and breaks apart.' },
  rockfall: { name: 'Rockfall', icon: '☄️', damageType: 'physical', k: 0.7, count: 6, r: 30, tick: 0.15, desc: 'Rocks crashing down from above on the monsters around the target.' },
  gravityAnchor: { name: 'Gravity Anchor', icon: '🌀', damageType: 'void', k: 0.15, r: 110, life: 3, tick: 0.5, desc: 'An anchor thrown into the thick of them that pulls every monster in, then collapses.' },
};
/** Each element's spells (a staff of that type casts one of them). Physical's are stone magic. */
export const TYPE_SPELLS: Record<DamageType, SpellId[]> = {
  physical: ['boulder', 'rockfall'],
  fire: ['fireball', 'fireVolley'],
  acid: ['acidPool', 'acidRain'],
  frost: ['iceSpikes', 'frostFan'],
  radiant: ['radiantBeam', 'sunbeam'],
  poison: ['poisonMist', 'plague', 'poisonSpray'],
  arcane: ['arcaneBolts'],
  decay: ['raiseDead'],
  lightning: ['chainLightning', 'thunderstorm', 'lightningBall'],
  void: ['gravityAnchor'],
};
/**
 * How many effects of each sort can be on the field at once: `each` for one Hunter's of one kind (their acid puddles,
 * their Arrow Rains...), `all` for everyone's together. Ability power, attack speed and cooldowns grow without end, and
 * late in the game they'd have thousands on the field. An effect past the limit isn't lost: the weakest one left joins
 * the nearest of its kind, which hits as much harder (holdEffects), and a shot with no room gives its hit to the next one
 * of its kind (Field.shoot). Small puddles (acid's) join into bigger ones, up to a radius of `grow`.
 */
export const EFFECT_CAP = {
  puddles: { each: 16, all: 48, grow: 60 },
  zones: { each: 8, all: 24 },
  rains: { each: 8, all: 16 },
  shots: { each: 80, all: 160 },
  /** Spells' hits about to land. */
  hits: { each: 16, all: 64 },
  waves: { each: 10, all: 30 },
  orbs: { each: 12, all: 36 },
  fissures: { each: 6, all: 18 },
  rifts: { each: 6, all: 12 },
  /** Celeste's copies and Reginald's turrets. */
  copies: { each: 6, all: 12 },
  /** Creatures fighting for a Hunter (Raise Dead's have RISEN_MAX as well). */
  summons: { each: 20, all: 60 },
};
/** Lasting ground of one kind is drawn until it lies this deep over the whole field (a late potion's puddle covers most of it by itself). */
export const GROUND_LAYERS = 2;
/** Raise Dead: how long a risen monster fights, and how often it bites (each bite: the spell's cast × `k`). */
export const RISEN = { life: 6, bites: 1, k: 0.5 };
/** At most this many risen monsters fight for one Hunter at once (more fall without rising). */
export const RISEN_MAX = 20;
/**
 * Boulder: how fast it starts rolling, how much each monster it crushes slows it (×), how much speed it loses each
 * second on its own, the speed it stops and
 * breaks at, and its break: a last hit for `breakK` × the cast within `breakR` × its radius.
 */
export const BOULDER = { speed: 300, slow: 0.72, friction: 20, stop: 45, breakK: 0.6, breakR: 2.5 };
/** Gravity Anchor's collapse: a last hit for this × the spell's cast, within this share of its radius. */
export const ANCHOR_COLLAPSE = { k: 1, r: 0.6 };
/** Plague: each spread poisons for this share of what infected the spreader. */
export const PLAGUE_SPREAD = 0.8;

/** A percentage, to one decimal place when it isn't whole. */
const pct = (v: number): string => `${Math.round(v * 1000) / 10}%`;

/**
 * Enchantments: the involved modifiers. Each has a rolled **chance** to activate (`range`, the roll that makes it
 * Perfect at its top), and most also a separately rolled **power** (`power`): an infusion's bonus to its type,
 * an ability's damage (× the piece's area TIER_HIT, like gear abilities). Both ranges are at Legendary, like
 * Refine's, and scale with rarity. `weight` makes some likelier to roll (each infusion is one of nine).
 */
export type EnchantId =
  | 'divine'
  | 'infuseFire'
  | 'infuseFrost'
  | 'infuseAcid'
  | 'infusePoison'
  | 'infuseLightning'
  | 'infuseRadiant'
  | 'infuseArcane'
  | 'infuseDecay'
  | 'infuseVoid'
  | 'potency'
  | 'fireburst'
  | 'thunderCall'
  | 'acidPulse'
  | 'toxicPulse'
  | 'voidPulse'
  | 'smite'
  | 'frostPulse'
  | 'emberPulse'
  | 'thorns'
  | 'evasion'
  | 'shieldBurst'
  | 'virulence'
  | 'binding'
  | 'lingering'
  | 'haste'
  | 'amplify'
  | 'artWave'
  | 'artSpear'
  | 'artPhantomSword'
  | 'artPhantomHammer'
  | 'artGlaive'
  | 'artAftershock'
  | 'artBigDagger'
  | 'artBlastDaggers'
  | 'artWhirlwind'
  | 'artRiposte'
  | 'artExecutioner'
  | 'artEarthshatter'
  | 'artMomentum'
  | 'artBloodthirst'
  | 'artOpeningShot'
  | 'artClosingShot'
  | 'artExplodingAmmo'
  | 'artElementalArrows'
  | 'artExplodingArrows'
  | 'artFanHammer'
  | 'artPointBlank'
  | 'artOverpenetration'
  | 'artSteadyAim'
  | 'artRicochet'
  | 'artSuppressing'
  | 'artDoubleNock'
  | 'artQuickDraw'
  | 'artArrowRain'
  | 'artHuntersMark'
  | 'artPinningBolt'
  | 'artHarpoon'
  | 'shotMultishot'
  | 'shotPierce'
  | 'shotRicochet'
  | SpellEnchantId
  | BaneEnchantId
  | UniqueId;

/**
 * Melee arts: a melee weapon's enchanted moves, each in the weapon's own element. A sword sends out a wave; a
 * spear or glaive a giant phantom of itself; a hammer a second, elemental slam; a dagger a big spectral dagger,
 * or thrown daggers that explode.
 */
export type MeleeArt =
  | 'wave'
  | 'spear'
  | 'glaive'
  | 'phantomSword'
  | 'phantomHammer'
  | 'aftershock'
  | 'bigDagger'
  | 'blastDaggers'
  | 'whirlwind'
  | 'riposte'
  | 'executioner'
  | 'earthshatter'
  | 'momentum'
  | 'bloodthirst'
  // Ranged arts (guns and bows): they act on the shots themselves.
  | 'openingShot'
  | 'closingShot'
  | 'explodingAmmo'
  | 'elementalArrows'
  | 'explodingArrows'
  | 'fanHammer'
  | 'pointBlank'
  | 'overpenetration'
  | 'steadyAim'
  | 'ricochet'
  | 'suppressing'
  | 'doubleNock'
  | 'quickDraw'
  | 'arrowRain'
  | 'huntersMark'
  | 'pinningBolt'
  | 'harpoon';
/**
 * Arts that don't go off on an attack: they act when a dagger is thrown (Blast Daggers), a monster reaches the
 * Hunter (Riposte), a hit lands (Executioner, Momentum) or a monster dies (Bloodthirst).
 */
export const PASSIVE_ARTS: ReadonlySet<MeleeArt> = new Set(['blastDaggers', 'riposte', 'executioner', 'momentum', 'bloodthirst', 'openingShot', 'closingShot', 'explodingAmmo', 'elementalArrows', 'explodingArrows', 'fanHammer', 'pointBlank', 'overpenetration', 'steadyAim', 'ricochet', 'suppressing', 'doubleNock', 'quickDraw', 'arrowRain', 'huntersMark', 'pinningBolt', 'harpoon']);
/** How the arts are shaped: a wave's speed and reach (× the weapon's reach), a phantom's reach and width, a blast's radius. */
export const MELEE_ARTS = {
  waveSpeed: 420,
  waveReach: 3.5,
  waveSize: 0.45,
  spearReach: 2.2,
  spearWidth: 2,
  glaiveReach: 1.8,
  /** Phantom Sword: a giant blade cleaving `phantomSwordArc` radians, `phantomSwordReach` × a sword's reach. */
  phantomSwordReach: 1.9,
  phantomSwordArc: 2.4,
  /** Phantom Hammer: a giant hammer slamming down out in front, `phantomHammerReach` × a hammer's blast, knocking back hard. */
  phantomHammerReach: 1.6,
  phantomHammerKnock: 1.5,
  aftershockDelay: 0.18,
  bigDaggerSize: 12,
  blastRadius: 45,
  /** Whirlwind: a full spin this much wider than the weapon's reach, drawing in monsters within `pullReach` × reach by `pull` of the way. */
  whirlReach: 1.3,
  pullReach: 2.2,
  pull: 0.35,
  /** Executioner: below this share of their HP, monsters take its bonus and can be finished outright. */
  executeAt: 0.25,
  /** Earthshatter: a fissure `fissureLength` × reach long and `fissureWidth` wide, hurting every `fissureTick`s for `fissureLife`s. */
  fissureLength: 3,
  fissureWidth: 18,
  fissureTick: 0.5,
  fissureLife: 3,
  /** Momentum: most stacks on one monster. */
  momentumMax: 5,
  /** Exploding Ammo and Arrows: how wide the blast is. */
  shotBlastRadius: 40,
  /** Fan the Hammer: how wide the spray of the rest of the magazine is (radians). */
  fanSpread: 0.6,
  /** Steady Aim: most crit chance it builds. */
  steadyCap: 0.3,
  /** Ricochet Rounds: how far a bolt that missed looks for a monster to bounce to. */
  ricochetRange: 220,
  /** Quick Draw: most stacks, and seconds without a kill before they fade. */
  quickDrawMax: 5,
  quickDrawTime: 3,
  /** Volley of Rain: arrows in the rain, how far around the target they land, and how wide each hits. */
  rainArrows: 6,
  rainSpread: 60,
  rainRadius: 18,
  /** Hunter's Mark: seconds a mark lasts. */
  markTime: 4,
  /** Harpoon: share of the way to the Hunter a monster is dragged. */
  harpoonPull: 0.4,
  /** Bloodthirst: seconds of faster attacks, and seconds a kill takes off a stun. */
  frenzyTime: 3,
  stunCut: 0.5,
};
/** A Spell enchantment: one per spell, e.g. 'spellFireball'. */
export type SpellEnchantId = `spell${Capitalize<SpellId>}`;

export interface EnchantDef {
  name: string;
  icon: string;
  /** Its chance to activate, at Legendary (the roll that decides a Perfect). */
  range: [number, number];
  /** Its second roll, at Legendary: an infusion's bonus to its type, or damage as a multiple of TIER_HIT. */
  power?: [number, number];
  weight: number;
  /** Infusions: the damage type they add; their chance is that type's status chance. */
  infuse?: DamageType;
  /** Potency: its chance is added to the weapon's status chance. */
  potency?: boolean;
  /** Bane: its roll is extra damage against this kind of monster (and to the wearer's summons of that kind). */
  bane?: Archetype;
  /** Virulence / Binding: their roll is a strength, not a chance: status effect strength, or summon duration. */
  boost?: 'status' | 'summonDur' | 'cooldown' | 'radius' | 'duration';
  /** Only ever built in (Artifact and Exalted uniques, and the shot effects below): never rolled by Enchant. */
  builtInOnly?: boolean;
  /** Built in only, but among the effects a piece's built-in slots can draw (the shot effects). */
  builtInPool?: boolean;
  /** Shot effects: their roll is a bonus to the weapon's projectiles, not a chance (see `shotEffect`). */
  shot?: 'multishot' | 'pierce' | 'ricochet';
  /** Its roll is a whole number (pierce, bounces). */
  int?: boolean;
  /** A melee art (MELEE_ARTS): each attack has its chance to set it off, at its power × a hit. */
  melee?: MeleeArt;
  /** Fireburst: each kill by the weapon has its chance to burst within `radius`. */
  onKill?: { radius: number; damageType: DamageType };
  /** Thunder Call and the pulses: each of the wearer's attacks has its chance to set this off. */
  onAttack?: GearEffect;
  /** Armor specials (thorns, evade, block): each time they could, they activate at its chance. */
  effect?: GearEffect;
  fits: (def: GearDef) => boolean;
  /** In words, given its rolled chance, power and the piece's TIER_HIT. */
  text: (chance: number, power: number, tierHit: number) => string;
}

const dmg = (v: number, t: number) => txt('game.hitText.baseDamage', { v: Math.round(v * t * 10) / 10 });
const infusion = (t: DamageType, icon: string): EnchantDef => ({
  name: `${DAMAGE_TYPES[t].name} Infusion`,
  icon,
  range: [0.1, 0.25],
  power: [0.05, 0.15],
  weight: 0.4,
  infuse: t,
  fits: isWeapon,
  text: (c, p) => `${txt('game.infusion_text.addsDamageHitsSplit', { v: DAMAGE_TYPES[t].name, v2: pct(p), v3: DAMAGE_TYPES[t].effect ? `${txt('game.infusion_text.chanceTo', { v: pct(c), v2: DAMAGE_TYPES[t].effect!.split(':')[0].toLowerCase() })}` : '' })}`,
});

/**
 * Spells are for ranged and magic weapons only, and melee arts for melee weapons only: neither goes on
 * accessories, so the two pools never mix.
 */
const castsSpells = (d: GearDef) => isWeapon(d) && d.kind !== 'melee';
/** Spell enchantments and melee arts: weapon-only enchantments that accessories don't take. */
export const weaponOnlyEnchant = (en: EnchantDef): boolean => !!en.melee || en.onAttack?.kind === 'spell';
const spellEnchant = (id: SpellId): EnchantDef => ({
  name: SPELLS[id].name,
  icon: SPELLS[id].icon,
  range: [0.04, 0.08],
  power: [0.8, 1.2],
  weight: 0.3,
  onAttack: { kind: 'spell', spell: id, base: 1, damageType: SPELLS[id].damageType },
  fits: castsSpells,
  text: (c, p, t) => `${txt('game.spellEnchant_text.chanceOnAttackTo', { v: pct(c), v2: SPELLS[id].name, v3: SPELLS[id].desc.charAt(0).toLowerCase(), v4: SPELLS[id].desc.slice(1, -1), v5: dmg(p, t) })}`,
});
const melee = (cls: WeaponClass) => (d: GearDef) => d.weaponClass === cls;
const gun = (d: GearDef) => d.weaponClass === 'pistol' || d.weaponClass === 'rifle' || d.weaponClass === 'repeater';
const bow = (d: GearDef) => d.weaponClass === 'shortbow' || d.weaponClass === 'longbow' || d.weaponClass === 'crossbow';
const hits = (p: number) => `${txt('game.hits.aHit', { v: Math.round(p * 100) / 100 })}`;
export const spellEnchantId = (id: SpellId): SpellEnchantId => `spell${id.charAt(0).toUpperCase()}${id.slice(1)}` as SpellEnchantId;

/**
 * Bane enchantments, one per kind of monster, on weapons and accessories: extra damage against that kind, and the
 * same bonus to the wearer's summons of that kind (SUMMON_ARCHETYPE). Together they roll about as often as one and
 * a third ordinary enchantments.
 */
export type BaneEnchantId = `bane${Capitalize<Archetype>}`;
export const baneEnchantId = (a: Archetype): BaneEnchantId => `bane${a.charAt(0).toUpperCase()}${a.slice(1)}` as BaneEnchantId;
const baneEnchant = (a: Archetype): EnchantDef => ({
  name: `${ARCHETYPES[a].name} Bane`,
  icon: ARCHETYPES[a].icon,
  range: [0.08, 0.16],
  weight: 0.15,
  bane: a,
  fits: (d) => isWeapon(d) || d.kind === 'accessory',
  text: (v) => `${txt('game.baneEnchant_text.damageAgainstS', { v: pct(v), v2: ARCHETYPES[a].name, v3: summonOf(a) ? ` ${txt('game.baneEnchant_text.andFromSummons', { v: ARCHETYPES[a].name })}` : '' })}`,
});
const summonOf = (a: Archetype): SummonType | undefined => (Object.keys(SUMMON_ARCHETYPE) as SummonType[]).find((t) => SUMMON_ARCHETYPE[t] === a);

/**
 * Unique built-in effects: Artifact pieces' (strong abilities of their own) and Exalted pieces' (field-wide
 * cataclysms), each on its own cooldown, dealing the piece's own damage (its power × its area's TIER_HIT).
 */
export type UniqueId = 'stormcaller' | 'spellweaver' | 'gravewarden' | 'meteorCaller' | 'eyeOfFlame' | 'cataclysm' | 'meteorStorm' | 'singularity' | 'eternalLegion';
export const UNIQUE_EFFECTS: Record<UniqueId, { name: string; icon: string; rarity: 'artifact' | 'exalted'; cooldown: number; damageType: DamageType; desc: string }> = {
  stormcaller: { name: 'Stormcaller', icon: '🌩️', rarity: 'artifact', cooldown: 5, damageType: 'lightning', desc: 'calls a Thunderstorm down on the monsters' },
  spellweaver: { name: 'Spellweaver', icon: '🔮', rarity: 'artifact', cooldown: 4, damageType: 'arcane', desc: 'casts a random spell of any element at the monsters' },
  gravewarden: { name: 'Gravewarden', icon: '💀', rarity: 'artifact', cooldown: 8, damageType: 'decay', desc: 'curses the ground under the thickest crowd: whatever dies there rises to fight for the wearer' },
  meteorCaller: { name: 'Meteor Caller', icon: '☄️', rarity: 'artifact', cooldown: 6, damageType: 'fire', desc: 'drops a Fireball and a Rockfall on the monsters' },
  eyeOfFlame: { name: 'Eye of Flame', icon: '👁️', rarity: 'artifact', cooldown: 7, damageType: 'fire', desc: 'opens a flaming eye somewhere on the field that fires a beam through every monster in its path' },
  cataclysm: { name: 'Elemental Cataclysm', icon: '🌈', rarity: 'exalted', cooldown: 10, damageType: 'arcane', desc: 'unleashes a spell of every element at once, each at a different monster' },
  meteorStorm: { name: 'Meteor Storm', icon: '🌠', rarity: 'exalted', cooldown: 12, damageType: 'fire', desc: 'rains meteors down across the whole field' },
  singularity: { name: 'Singularity', icon: '🕳️', rarity: 'exalted', cooldown: 12, damageType: 'void', desc: 'opens a vast gravity well that drags the whole crowd together, then collapses' },
  eternalLegion: { name: 'Eternal Legion', icon: '⚰️', rarity: 'exalted', cooldown: 20, damageType: 'decay', desc: 'for 8 seconds, every monster that dies anywhere rises to fight for the wearer' },
};
/** Eye of Flame: the eye opens for `delay` seconds before its beam, `width` wide (× area size), each monster on it hit once for `k` × the piece's damage. */
export const EYE_OF_FLAME = { delay: 0.55, width: 24, k: 2.5 };
/** Lightning Ball: how fast it drifts, and its burst at the end (× its radius, and `k` × the cast). */
export const LIGHTNING_BALL = { speed: 75, burstR: 0.9, burstK: 1.2 };
const uniqueEnchant = (id: UniqueId): EnchantDef => {
  const u = UNIQUE_EFFECTS[id];
  return {
    name: u.name,
    icon: u.icon,
    range: [1, 1],
    power: [1.5, 2.5],
    weight: 0,
    builtInOnly: true,
    effect: { kind: 'unique', id, base: 1, damageType: u.damageType, cooldown: u.cooldown },
    fits: () => true,
    text: (_c, p, t) => `${txt('game.uniqueEnchant_text.everySeconds', { cooldown: u.cooldown, desc: u.desc, v: dmg(p, t) })}`,
  };
};

/** A unique effect: only ever built in, and not one of the shot effects any piece can draw. */
export const isUniqueEnchant = (en: EnchantDef): boolean => !!en.builtInOnly && !en.builtInPool;

export const ENCHANTS: Record<EnchantId, EnchantDef> = {
 ...(Object.fromEntries((Object.keys(UNIQUE_EFFECTS) as UniqueId[]).map((id) => [id, uniqueEnchant(id)])) as Record<UniqueId, EnchantDef>),
  infuseFire: infusion('fire', '🔥'),
  infuseFrost: infusion('frost', '❄️'),
  infuseAcid: infusion('acid', '🧪'),
  infusePoison: infusion('poison', '☠️'),
  infuseLightning: infusion('lightning', '⚡'),
  infuseRadiant: infusion('radiant', '✨'),
  infuseArcane: infusion('arcane', '🔮'),
  infuseDecay: infusion('decay', '🥀'),
  infuseVoid: infusion('void', '🌀'),
  // Shot effects: built in only, on ranged and magic weapons; Piercing on a magic weapon or Ricochet on a ranged
  // one is the special case (their refinements are the other way round).
  shotMultishot: { name: 'Multishot', icon: '🔱', range: [0.4, 0.6], weight: 0, builtInOnly: true, builtInPool: true, shot: 'multishot', fits: firesShots, text: (c) => `${txt('game.ENCHANTS_text.t1ProjectilePerShot', { v: pct(c) })}` },
  shotPierce: { name: 'Piercing Shots', icon: '🏹', range: [1, 2], int: true, weight: 0, builtInOnly: true, builtInPool: true, shot: 'pierce', fits: firesShots, text: (c) => `${txt('game.ENCHANTS_text.projectilesPierceMoreMonster', { c, s: c === 1 ? '' : 's' })}` },
  shotRicochet: { name: 'Ricochet Shots', icon: '💫', range: [1, 2], int: true, weight: 0, builtInOnly: true, builtInPool: true, shot: 'ricochet', fits: firesShots, text: (c) => `${txt('game.ENCHANTS_text.projectilesBounceOnTo', { c, s: c === 1 ? '' : 's' })}` },
  potency: { name: 'Potency', icon: '🧫', range: [0.08, 0.15], weight: 1, potency: true, fits: isWeapon, text: (c) => `${txt('game.ENCHANTS_text.statusEffectChance', { v: pct(c) })}` },
  fireburst: { name: 'Fireburst', icon: '💥', range: [0.25, 0.5], power: [0.6, 1], weight: 1, onKill: { radius: 70, damageType: 'fire' }, fits: isWeapon, text: (c, p, t) => `${txt('game.ENCHANTS_text.chanceAMonsterThe', { v: pct(c), v2: dmg(p, t) })}` },
  thunderCall: { name: 'Thunder Call', icon: '🌩️', range: [0.05, 0.12], power: [0.5, 0.8], weight: 1, onAttack: { kind: 'strike', base: 1, damageType: 'lightning', targets: 2, cooldown: 0, range: 300 }, fits: () => true, text: (c, p, t) => `${txt('game.ENCHANTS_text.chanceOnAttackTo', { v: pct(c), v2: dmg(p, t) })}` },
  frostPulse: { name: 'Frost Pulse', icon: '🧊', range: [0.05, 0.12], power: [0.6, 0.9], weight: 1, onAttack: { kind: 'pulse', base: 1, damageType: 'frost', radius: 90, cooldown: 0 }, fits: () => true, text: (c, p, t) => `${txt('game.ENCHANTS_text.chanceOnAttackFor', { v: pct(c), v2: dmg(p, t) })}` },
  emberPulse: { name: 'Ember Pulse', icon: '🔥', range: [0.05, 0.12], power: [0.6, 0.9], weight: 1, onAttack: { kind: 'pulse', base: 1, damageType: 'fire', radius: 90, cooldown: 0 }, fits: (d) => !isWeapon(d), text: (c, p, t) => `${txt('game.ENCHANTS_text.chanceOnAttackFor2', { v: pct(c), v2: dmg(p, t) })}` },
  // More on-attack abilities for accessories and armor (weapons have their spells and arts), so Thunder Call and
  // the two Pulses aren't all they draw.
  acidPulse: { name: 'Acid Pulse', icon: '🫧', range: [0.05, 0.12], power: [0.6, 0.9], weight: 1, onAttack: { kind: 'pulse', base: 1, damageType: 'acid', radius: 90, cooldown: 0 }, fits: (d) => !isWeapon(d), text: (c, p, t) => `${txt('game.ENCHANTS_text.chanceOnAttackFor3', { v: pct(c), v2: dmg(p, t) })}` },
  toxicPulse: { name: 'Toxic Pulse', icon: '☠️', range: [0.05, 0.12], power: [0.6, 0.9], weight: 1, onAttack: { kind: 'pulse', base: 1, damageType: 'poison', radius: 90, cooldown: 0 }, fits: (d) => !isWeapon(d), text: (c, p, t) => `${txt('game.ENCHANTS_text.chanceOnAttackFor4', { v: pct(c), v2: dmg(p, t) })}` },
  voidPulse: { name: 'Void Pulse', icon: '🌀', range: [0.05, 0.12], power: [0.6, 0.9], weight: 1, onAttack: { kind: 'pulse', base: 1, damageType: 'void', radius: 90, cooldown: 0 }, fits: (d) => !isWeapon(d), text: (c, p, t) => `${txt('game.ENCHANTS_text.chanceOnAttackFor5', { v: pct(c), v2: dmg(p, t) })}` },
  smite: { name: 'Smite', icon: '☀️', range: [0.05, 0.12], power: [0.5, 0.8], weight: 1, onAttack: { kind: 'strike', base: 1, damageType: 'radiant', targets: 2, cooldown: 0, range: 300 }, fits: (d) => !isWeapon(d), text: (c, p, t) => `${txt('game.ENCHANTS_text.chanceOnAttackTo2', { v: pct(c), v2: dmg(p, t) })}` },
  thorns: { name: 'Thorns', icon: '🌵', range: [0.3, 0.6], power: [0.8, 1.2], weight: 1, effect: { kind: 'thorns', base: 1, damageType: 'physical' }, fits: isArmor, text: (c, p, t) => `${txt('game.ENCHANTS_text.chanceAMonsterThat', { v: pct(c), v2: dmg(p, t) })}` },
  evasion: { name: 'Evasion', icon: '💨', range: [0.05, 0.1], weight: 1, effect: { kind: 'evade', chance: 1 }, fits: isArmor, text: (c) => `${txt('game.ENCHANTS_text.chanceToSlipA', { v: pct(c) })}` },
  virulence: { name: 'Virulence', icon: '🧫', range: [0.1, 0.25], weight: 1, boost: 'status', fits: isWeapon, text: (v) => `${txt('game.ENCHANTS_text.statusEffectStrengthDamaging', { v: pct(v) })}` },
  haste: { name: 'Haste', icon: '⏱️', range: [0.08, 0.16], weight: 1, boost: 'cooldown', fits: hasCooldown, text: (v) => `${txt('game.ENCHANTS_text.abilityCooldowns', { v: pct(v) })}` },
  amplify: { name: 'Amplify', icon: '🌀', range: [0.2, 0.4], weight: 1, boost: 'radius', fits: () => true, text: (v) => `${txt('game.ENCHANTS_text.areaSizeEveryArea', { v: pct(v) })}` },
  binding: { name: 'Binding', icon: '⏳', range: [0.15, 0.3], weight: 1, boost: 'summonDur', fits: summons, text: (v) => `${txt('game.ENCHANTS_text.summonDuration', { v: pct(v) })}` },
  lingering: { name: 'Lingering', icon: '⌛', range: [0.15, 0.3], weight: 1, boost: 'duration', fits: () => true, text: (v) => `${txt('game.ENCHANTS_text.effectDurationStatusEffects', { v: pct(v) })}` },
 ...(Object.fromEntries((Object.keys(SPELLS) as SpellId[]).map((id) => [spellEnchantId(id), spellEnchant(id)])) as Record<SpellEnchantId, EnchantDef>),
 ...(Object.fromEntries((Object.keys(ARCHETYPES) as Archetype[]).map((a) => [baneEnchantId(a), baneEnchant(a)])) as Record<BaneEnchantId, EnchantDef>),
  artWave: { name: 'Elemental Wave', icon: '🌊', range: [0.1, 0.2], power: [0.8, 1.2], weight: 1, melee: 'wave', fits: melee('sword'), text: (c, p) => `${txt('game.ENCHANTS_text.chanceOnAttackTo3', { v: pct(c), v2: hits(p) })}` },
  artPhantomSword: { name: 'Phantom Sword', icon: '⚔️', range: [0.1, 0.2], power: [1.1, 1.6], weight: 1, melee: 'phantomSword', fits: melee('sword'), text: (c, p) => `${txt('game.ENCHANTS_text.chanceOnAttackFor6', { v: pct(c), v2: hits(p) })}` },
  artPhantomHammer: { name: 'Phantom Hammer', icon: '🔨', range: [0.1, 0.2], power: [1.2, 1.8], weight: 1, melee: 'phantomHammer', fits: melee('hammer'), text: (c, p) => `${txt('game.ENCHANTS_text.chanceOnAttackFor7', { v: pct(c), v2: hits(p) })}` },
  artSpear: { name: 'Phantom Spear', icon: '🔱', range: [0.1, 0.2], power: [1.2, 1.8], weight: 1, melee: 'spear', fits: melee('spear'), text: (c, p) => `${txt('game.ENCHANTS_text.chanceOnAttackFor8', { v: pct(c), v2: hits(p) })}` },
  artGlaive: { name: 'Phantom Glaive', icon: '🪓', range: [0.1, 0.2], power: [1, 1.5], weight: 1, melee: 'glaive', fits: melee('glaive'), text: (c, p) => `${txt('game.ENCHANTS_text.chanceOnAttackFor9', { v: pct(c), v2: hits(p) })}` },
  artAftershock: { name: 'Aftershock', icon: '💥', range: [0.15, 0.3], power: [0.6, 1], weight: 1, melee: 'aftershock', fits: melee('hammer'), text: (c, p) => `${txt('game.ENCHANTS_text.chanceASlamIs', { v: pct(c), v2: hits(p) })}` },
  artBigDagger: { name: 'Spectral Dagger', icon: '🗡️', range: [0.1, 0.2], power: [1.5, 2.5], weight: 1, melee: 'bigDagger', fits: melee('dagger'), text: (c, p) => `${txt('game.ENCHANTS_text.chanceOnAttackTo4', { v: pct(c), v2: hits(p) })}` },
  artBlastDaggers: { name: 'Blast Daggers', icon: '💣', range: [0.25, 0.5], power: [0.5, 0.9], weight: 1, melee: 'blastDaggers', fits: melee('dagger'), text: (c, p) => `${txt('game.ENCHANTS_text.chanceEachThrownDagger', { v: pct(c), v2: hits(p) })}` },
  artWhirlwind: { name: 'Whirlwind', icon: '🌪️', range: [0.08, 0.15], power: [1, 1.4], weight: 1, melee: 'whirlwind', fits: (d) => d.weaponClass === 'sword' || d.weaponClass === 'glaive', text: (c, p) => `${txt('game.ENCHANTS_text.chanceOnAttackTo5', { v: pct(c), v2: hits(p) })}` },
  artRiposte: { name: 'Riposte', icon: '🤺', range: [0.2, 0.4], power: [1, 1.5], weight: 1, melee: 'riposte', fits: (d) => d.kind === 'melee', text: (c, p) => `${txt('game.ENCHANTS_text.chanceToStrikeA', { v: pct(c), v2: hits(p) })}` },
  artExecutioner: { name: 'Executioner', icon: '🪓', range: [0.04, 0.08], power: [0.5, 1], weight: 1, melee: 'executioner', fits: (d) => d.weaponClass === 'dagger' || d.weaponClass === 'sword', text: (c, p) => `${txt('game.ENCHANTS_text.damageToMonstersBelow', { v: pct(p), v2: MELEE_ARTS.executeAt * 100, v3: pct(c) })}` },
  artEarthshatter: { name: 'Earthshatter', icon: '⛰️', range: [0.15, 0.3], power: [0.2, 0.35], weight: 1, melee: 'earthshatter', fits: melee('hammer'), text: (c, p) => `${txt('game.ENCHANTS_text.chanceASlamCracks', { v: pct(c), fissureTick: MELEE_ARTS.fissureTick, fissureLife: MELEE_ARTS.fissureLife, v2: hits(p) })}` },
  artMomentum: { name: 'Momentum', icon: '📈', range: [0.08, 0.15], weight: 1, melee: 'momentum', fits: melee('spear'), text: (c) => `${txt('game.ENCHANTS_text.eachThrustInA', { v: pct(c), momentumMax: MELEE_ARTS.momentumMax })}` },
  artBloodthirst: { name: 'Bloodthirst', icon: '🩸', range: [0.15, 0.3], power: [0.3, 0.6], weight: 1, melee: 'bloodthirst', fits: (d) => d.kind === 'melee', text: (c, p) => `${txt('game.ENCHANTS_text.chanceAKillGives', { v: pct(c), v2: pct(p), frenzyTime: MELEE_ARTS.frenzyTime, stunCut: MELEE_ARTS.stunCut })}` },
  artOpeningShot: { name: 'Opening Shot', icon: '🎯', range: [1, 1], power: [1, 2], weight: 1, melee: 'openingShot', fits: gun, text: (_c, p) => `${txt('game.ENCHANTS_text.theFirstShotOf', { v: pct(p) })}` },
  artClosingShot: { name: 'Closing Shot', icon: '🔚', range: [1, 1], power: [1, 2], weight: 1, melee: 'closingShot', fits: gun, text: (_c, p) => `${txt('game.ENCHANTS_text.theLastShotOf', { v: pct(p) })}` },
  artExplodingAmmo: { name: 'Exploding Ammo', icon: '💣', range: [0.15, 0.3], power: [0.4, 0.8], weight: 1, melee: 'explodingAmmo', fits: gun, text: (c, p) => `${txt('game.ENCHANTS_text.chanceEachShotExplodes', { v: pct(c), v2: hits(p) })}` },
  artElementalArrows: { name: 'Elemental Arrows', icon: '🏹', range: [0.15, 0.3], power: [0.6, 1], weight: 1, melee: 'elementalArrows', fits: bow, text: (c, p) => `${txt('game.ENCHANTS_text.chanceAnArrowIs', { v: pct(c), v2: hits(p) })}` },
  artExplodingArrows: { name: 'Exploding Arrows', icon: '💥', range: [0.15, 0.3], power: [0.5, 0.9], weight: 1, melee: 'explodingArrows', fits: bow, text: (c, p) => `${txt('game.ENCHANTS_text.chanceAnArrowExplodes', { v: pct(c), v2: hits(p) })}` },
  artFanHammer: { name: 'Fan the Hammer', icon: '🔫', range: [0.08, 0.15], weight: 1, melee: 'fanHammer', fits: melee('pistol'), text: (c) => `${txt('game.ENCHANTS_text.chanceAShotEmpties', { v: pct(c) })}` },
  artPointBlank: { name: 'Point Blank', icon: '💢', range: [1, 1], power: [0.5, 1], weight: 1, melee: 'pointBlank', fits: melee('pistol'), text: (_c, p) => `${txt('game.ENCHANTS_text.shotsDealMoreDamage', { v: pct(p) })}` },
  artOverpenetration: { name: 'Overpenetration', icon: '➶', range: [1, 1], weight: 1, melee: 'overpenetration', fits: melee('rifle'), text: () => txt('game.ENCHANTS_text.aShotPiercesOne') },
  artSteadyAim: { name: 'Steady Aim', icon: '🎯', range: [1, 1], power: [0.03, 0.06], weight: 1, melee: 'steadyAim', fits: melee('rifle'), text: (_c, p) => `${txt('game.ENCHANTS_text.critChanceForEvery', { v: pct(p), v2: pct(MELEE_ARTS.steadyCap) })}` },
  artRicochet: { name: 'Ricochet Rounds', icon: '↩️', range: [0.3, 0.6], weight: 1, melee: 'ricochet', fits: melee('repeater'), text: (c) => `${txt('game.ENCHANTS_text.chanceABoltThat', { v: pct(c) })}` },
  artSuppressing: { name: 'Suppressing Fire', icon: '🧊', range: [0.2, 0.4], power: [0.5, 1], weight: 1, melee: 'suppressing', fits: melee('repeater'), text: (c, p) => `${txt('game.ENCHANTS_text.chanceABoltSlows', { v: pct(c), v2: Math.round(p * 10) / 10 })}` },
  artDoubleNock: { name: 'Double Nock', icon: '🏹', range: [0.15, 0.3], weight: 1, melee: 'doubleNock', fits: melee('shortbow'), text: (c) => `${txt('game.ENCHANTS_text.chanceToLooseA', { v: pct(c) })}` },
  artQuickDraw: { name: 'Quick Draw', icon: '⚡', range: [1, 1], power: [0.06, 0.12], weight: 1, melee: 'quickDraw', fits: melee('shortbow'), text: (_c, p) => `${txt('game.ENCHANTS_text.eachKillGivesAttack', { v: pct(p), quickDrawMax: MELEE_ARTS.quickDrawMax, quickDrawTime: MELEE_ARTS.quickDrawTime })}` },
  artArrowRain: { name: 'Volley of Rain', icon: '🌧️', range: [0.08, 0.15], power: [0.3, 0.5], weight: 1, melee: 'arrowRain', fits: melee('longbow'), text: (c, p) => `${txt('game.ENCHANTS_text.chanceAnArrowArcs', { v: pct(c), rainArrows: MELEE_ARTS.rainArrows, v2: hits(p) })}` },
  artHuntersMark: { name: "Hunter's Mark", icon: '🎯', range: [0.15, 0.3], power: [0.2, 0.4], weight: 1, melee: 'huntersMark', fits: melee('longbow'), text: (c, p) => `${txt('game.ENCHANTS_text.chanceAnArrowMarks', { v: pct(c), v2: pct(p), markTime: MELEE_ARTS.markTime })}` },
  artPinningBolt: { name: 'Pinning Bolt', icon: '📌', range: [0.15, 0.3], power: [0.8, 1.5], weight: 1, melee: 'pinningBolt', fits: melee('crossbow'), text: (c, p) => `${txt('game.ENCHANTS_text.chanceABoltPins', { v: pct(c), v2: Math.round(p * 10) / 10 })}` },
  artHarpoon: { name: 'Harpoon', icon: '🪝', range: [0.1, 0.2], weight: 1, melee: 'harpoon', fits: melee('crossbow'), text: (c) => `${txt('game.ENCHANTS_text.chanceABoltDrags', { v: pct(c) })}` },
  // A Divine Modification (see DIVINES): never rolled as an enchantment, only by the Divine chance; what it does is its gear's.
  divine: { name: 'Divine', icon: '✨', range: [1, 1], weight: 0, builtInOnly: true, builtInPool: false, fits: () => false, text: () => txt('game.ENCHANTS_text.divineModification') },
  shieldBurst: { name: 'Shield Burst', icon: '🛡️', range: [0.4, 0.8], power: [0.8, 1.2], weight: 1, effect: { kind: 'block', base: 1, damageType: 'radiant', radius: 80 }, fits: isArmor, text: (c, p, t) => `${txt('game.ENCHANTS_text.chanceABlockedHit', { v: pct(c), v2: dmg(p, t) })}` },
};

/** `t`: how many rarities above the piece's own the roll's ceiling reached (Enhanced / Ultimate Modification). */
type ModLike = { kind: 'refine'; stat: RefineStat; q: number; t?: number } | { kind: 'enchant'; id: EnchantId; q: number; p?: number; t?: number };

/** A rolled modifier's value on a piece: a Refine stat, or an Enchantment's chance (its quality step in its range). */
export function modValue(m: ModLike, def: GearDef): number {
  const d = m.kind === 'refine' ? REFINES[m.stat] : ENCHANTS[m.id];
  return modRoll(d.range, 'int' in d ? d.int : false, def.rarity, m.q, m.t ?? 0);
}

/** An Enchantment's second roll on a piece (an infusion's bonus, an ability's damage multiple); 0 if it has none. */
export function modPower(m: ModLike, def: GearDef): number {
  if (m.kind !== 'enchant') return 0;
  const r = ENCHANTS[m.id].power;
  return r ? modRoll(r, false, def.rarity, m.p ?? Math.round(MOD_QUALITY_STEPS / 2), m.t ?? 0) : 0;
}

/** A perfect roll: the top of its range (shown with a special border). */
export const modPerfect = (m: { q: number }): boolean => m.q >= MOD_QUALITY_STEPS;

/** The TIER_HIT an enchantment's damage is a multiple of: the piece's area's. */
export const enchantTierHit = (def: GearDef): number => TIER_HIT[Math.max(1, Math.min(TIER_HIT.length, gearArea(def))) - 1];

/**
 * What a Refine or Enchant roll costs: some of the piece's own recipe (like an upgrade: MOD_RECIPE_SHARE of it),
 * plus golem metals for Refine or golem gems for Enchant, rarer ones for rarer pieces.
 */
export const MOD_RECIPE_SHARE = 0.5;

/** Gold a piece's area pays per kill (Forest gear: the Forest's), for pricing upgrades and modifiers in gold. */
const gearAreaGold = (def: GearDef): number => areaDef(AREAS[Math.max(1, Math.min(AREAS.length, costArea(def))) - 1].id).gold;
/** The area a piece is priced as (an Unbound piece as only UNBOUND_COST_TIERS deeper than its original). */
function costArea(def: GearDef): number {
  return Math.max(1, Math.floor(def.unboundOf ? gearTier(gearDef(def.unboundOf)) + UNBOUND_COST_TIERS : gearTier(def)));
}
/** Upgrading also costs gold: this many kills' worth in the piece's area for 1★ → 2★, doubling each star. */
export const UPGRADE_GOLD_KILLS = 300;
/** Gold for a star (an Unbound piece: its original's, ×unboundCostMult). */
export const gearUpgradeGold = (def: GearDef, stars: number): number =>
  def.unboundOf ? Math.ceil(gearUpgradeGold(gearDef(def.unboundOf), stars) * unboundCostMult(def).gold) : Math.ceil(gearAreaGold(def) * UPGRADE_GOLD_KILLS * 2 ** (stars - 1));
/** Refining also costs this many kills' worth of gold in the piece's area; enchanting twice as much. */
export const MOD_GOLD_KILLS = 2_000;
/** An Unbound piece: its original's, ×unboundCostMult. */
export const modGold = (def: GearDef, kind: 'refine' | 'enchant'): number =>
  def.unboundOf ? Math.ceil(modGold(gearDef(def.unboundOf), kind) * unboundCostMult(def).gold) : Math.ceil(gearAreaGold(def) * MOD_GOLD_KILLS * (kind === 'enchant' ? 2 : 1));
/**
 * Golem metals for a Refine and gems for an Enchant, by rarity: each a tenth of what every golem that drops it gives in
 * a day in the first run (so ~10 modifications a day with a team farming golems, fewer without). An Unbound piece's
 * are ×unboundCostMult, so it's the same once the drop-rate node past its area is owned.
 */
export const MOD_METALS: Partial<Record<Rarity, Partial<Record<MaterialId, number>>>> = {
  veryRare: { ironOre: 300 },
  legendary: { silverOre: 84, cobaltOre: 230 },
  exotic: { goldOre: 28, venomite: 70, frostIron: 250 },
  relic: { frostIron: 250, skysteel: 230 },
  artifact: { coldsteel: 62, orichalcum: 58, starIron: 230 },
  exalted: { adamantite: 58, voidsteel: 240 },
};
export const MOD_GEMS: Partial<Record<Rarity, Partial<Record<MaterialId, number>>>> = {
  veryRare: { quartz: 190 },
  legendary: { amethyst: 75 },
  exotic: { topaz: 37, aquamarine: 190 },
  relic: { emerald: 15, sapphire: 47 },
  artifact: { diamond: 6, opal: 170 },
  exalted: { stormstone: 44, voidPrism: 240 },
};
/** The rarity whose metals and gems a piece takes to Refine or Enchant: its own, or its area's usual one for Guardian gear. */
export function modRarity(def: GearDef): Rarity {
  const d = def.unboundOf ? gearDef(def.unboundOf) : def;
  return isGuardianGear(d) ? AREA_RARITY[Math.min(AREA_RARITY.length, gearArea(d)) - 1] : def.rarity;
}
export function modCost(def: GearDef, kind: 'refine' | 'enchant'): Partial<Record<MaterialId, number>> {
  const out: Partial<Record<MaterialId, number>> = {};
  // (One of a Guardian's spoils a roll, however many the piece is made with.)
  for (const [m, n] of Object.entries(def.recipe) as [MaterialId, number][]) out[m] = isSpoils(m) ? 1 : Math.max(1, Math.ceil(n * MOD_RECIPE_SHARE));
  // An Unbound piece takes the Unbound metals and gems (the originals stop dropping once their area is Unbound), all
  // ×unboundCostMult.
  for (const [m, n] of Object.entries((kind === 'refine' ? MOD_METALS : MOD_GEMS)[modRarity(def)] ?? {}) as [MaterialId, number][]) {
    const id = def.unboundOf ? unboundId(m as BaseMaterialId) : m;
    out[id] = (out[id] ?? 0) + n;
  }
  if (def.unboundOf) {
    const k = unboundCostMult(def).mats;
    for (const m of Object.keys(out) as MaterialId[]) if (!isSpoils(m)) out[m] = Math.ceil(out[m]! * k);
  }
  return out;
}
/** Gear stats at each star, as a multiple of 1★ (0★ = not crafted). */
export const GEAR_STAR_POWER = [0, 1, 2, 4, 7, 10, 13];
/** Gear costs grow this much per step of power (so a star costs the sum of the steps it skips). */
export const GEAR_COST_GROWTH = 1.8;
/** The ★★★☆☆ display of a star count. */
export const starsText = (stars: number): string => '★'.repeat(stars) + '☆'.repeat(Math.max(0, MAX_STARS - stars));
/** Salvaging returns this share of the materials spent on a piece. */
export const SALVAGE_REFUND = 0.5;
/** Stun reductions from gear stack additively up to this cap. */
export const GEAR_STUN_CAP = 0.7;

// ---- Weapon classes: how a weapon attacks ----
// Your Hunter attacks the way their weapon does. Guild Hunters keep their own signature attack; their
// weapon's class reshapes it (a longbow makes Galladair's arrows slower, heavier and longer-ranged).
// Each class's rate × damage is about 1, so none is simply better: they trade speed, reach and crowd hits.

export type WeaponClass = 'tome' | 'dagger' | 'sword' | 'glaive' | 'spear' | 'hammer' | 'shortbow' | 'longbow' | 'crossbow' | 'pistol' | 'rifle' | 'repeater' | 'wand' | 'staff' | 'focus' | 'scepter';


export interface WeaponClassDef {
  name: string;
  /**
   * How your Hunter attacks with it. 'shot': a projectile out to their range × `range`. 'sweep': an arc of
   * `arc` radians in front of them, `reach` deep, hitting everything in it. 'stab': a thrust `reach` long that
   * pierces `pierce` extra enemies in a line. 'dagger': a swipe (like a small sweep) when something is within
   * `reach`, else a thrown dagger out to their range × `range`. 'nova': when a monster comes within `reach`,
   * a burst hits every monster in that radius around the Hunter. 'slam': a hammer smashes the ground, hitting
   * every monster within `reach` all around (× area size) and knocking them far back. 'summon': calls up a
   * creature (see `summon`).
   */
  attack: 'shot' | 'sweep' | 'stab' | 'dagger' | 'nova' | 'slam' | 'summon';
  /** Chekhov's Gun: its rounds are massive and creep across the field (CHEKHOV). */
  creep?: boolean;
  /** Projectile look for shots and throws. */
  projectile?: 'bolt' | 'arrow' | 'spark' | 'pistol' | 'dagger';
  range: number;
  reach?: number;
  arc?: number;
  rate: number;
  damage: number;
  pierce?: number;
  /**
   * Guns: shots in a magazine, then a reload lasting `reload` shots' worth of time (so reloads keep pace with
   * attack speed). Bows and blades never reload.
   */
  mag?: number;
  reload?: number;
  /** Longbows: after hitting its target, the arrow carries on this far and hits anything just behind it. */
  followThrough?: number;
  /**
   * Repeaters: projectiles per attack, fired at random angles within a fan `fan` radians wide. Each extra one
   * from the same volley that hits the same monster deals `stack` more (the 2nd ×1.5, the 3rd ×2...).
   */
  volley?: number;
  fan?: number;
  stack?: number;
  /** Daggers: stabs per attack, in quick succession at the same monster (or daggers thrown, when it's far). */
  thrusts?: number;
  /** Orb Scepter: each bolt leaves an orb where it lands, hurting each monster that walks into it (see SCEPTER_ORB). */
  orb?: boolean;
  /**
   * Daggers: the gap between stabs, as a share of the standard dagger's. An archetype with fewer or more stabs spreads
   * them over the standard burst's time (a Stiletto's 2 a long beat apart, a Throwing Knife's 4 quicker); stabs added
   * on top (Apex Hunter, a piece's own burst) come at that same beat.
   */
  stabGap?: number;
  /** Focuses that send out a wave: it expands from the Hunter out to `reach`, hitting monsters as it passes. */
  wave?: boolean;
  /** Spears: how wide the thrust is (it hits everything in that band). */
  width?: number;
  /** Melee: how hard a hit knocks a surviving monster back (daggers: only the last stab). */
  knock?: number;
  /** Scepters: each bolt bounces on to this many more monsters nearby. */
  bounces?: number;
  /**
   * Multishot from gear (refinements, built-in effects): extra projectiles per shot worth this many shots'
   * damage in all (0.4: one more at 40%; over 1, split evenly over enough projectiles to stay at or under 1 each).
   */
  multishot?: number;
  /**
   * Staffs: after `every` bolts, the next attack is a big spell (an explosion `radius` wide, dealing `damage` ×
   * a bolt to everything in it), then a short cooldown (the magazine's reload).
   */
  spell?: { every: number; radius: number; damage: number };
  /**
   * Tomes: each attack summons a creature that charges through the monsters for `duration` seconds, striking every
   * one it passes (see SUMMON_RUN in field.ts). Attack speed shortens the wait.
   */
  /**
   * Tomes: how long a creature hunts, the strikes a second it lands on one monster it keeps charging back through
   * (for the background model; a crowd's extra is in `farm`), its speed, each strike's share of the Hunter's shot
   * (`hit`), and its name.
   */
  summon?: { duration: number; bites: number; speed: number; name: string; hit?: number };
  /**
   * Rough crowd efficiency for the background model (sweeps and stabs hit several; ranged and magic shots splash,
   * more for ones that pierce or bounce: see SHOT_SPLASH).
   */
  farm: number;
  /** What it does, with its numbers (Advanced Info, and Advanced tooltips). */
  describe: string;
  /** What it does in plain words, without numbers (the default). */
  simple: string;
}

/** Share of time a weapon spends firing rather than reloading (1 for weapons that never reload). */
export const weaponUptime = (c: WeaponClassDef | null | undefined): number => (c?.mag ? c.mag / (c.mag + (c.reload ?? 0)) : 1);

/**
 * Hits per attack for the background model: a dagger's stabs, or a repeater's volley (with some of it stacking
 * on the same monster: about half the extra shots land on the first one).
 */
export const weaponHitsPerAttack = (c: WeaponClassDef | null | undefined): number => {
  if (!c) return 1;
  if (c.thrusts) return c.thrusts;
  if (c.summon) return c.summon.duration * c.summon.bites * (c.summon.hit ?? 1);
  if (c.spell) return (c.spell.every + c.spell.damage) / (c.spell.every + 1);
  const v = c.volley ?? 1;
  return v * (1 + ((c.stack ?? 0) * (v - 1)) / 4) + (c.multishot ?? 0);
};

export const WEAPON_CLASSES: Record<WeaponClass, WeaponClassDef> = {
  dagger: { name: 'Dagger', attack: 'dagger', projectile: 'dagger', range: 0.8, reach: 60, thrusts: 3, knock: 160, rate: 0.9, damage: 0.4, farm: 1, describe: "A quick burst of 3 stabs at a monster within 60 range, and the last stab knocks it back. Further off, daggers are thrown instead, out to 80% of the Hunter's range.", simple: "A quick burst of stabs at a close monster, and the last stab knocks it back. Daggers are thrown when monsters are further away." },
  sword: { name: 'Sword', attack: 'sweep', range: 1, reach: 80, arc: 2.4, knock: 120, rate: 0.9, damage: 1.1, farm: 1.8, describe: "A slash across a 138\u00b0 arc in front of the Hunter, out to 80 range, that hits every monster in it and knocks them back.", simple: "The basic melee weapon, with a wide slash that hits every monster in front of the Hunter and knocks them back." },
  glaive: { name: 'Glaive', attack: 'sweep', range: 1, reach: 100, arc: 3.2, knock: 160, rate: 0.7, damage: 1.4, farm: 2, describe: 'A wide, heavy cleave around the front that knocks monsters back.', simple: 'A wide, heavy cleave around the front that knocks monsters back.' },
  spear: { name: 'Spear', attack: 'stab', range: 1, reach: 170, width: 24, knock: 200, rate: 0.8, damage: 1.2, farm: 2, describe: 'A long, wide thrust straight out that hits everything in its path and drives it back.', simple: 'A long, wide thrust straight out that hits everything in its path and drives it back.' },
  hammer: { name: 'Hammer', attack: 'slam', range: 1, reach: 68, knock: 460, rate: 0.45, damage: 2.3, farm: 2.2, describe: 'Very slow, crushing slams on the ground that hit every monster close around and send them flying.', simple: 'Very slow, crushing slams on the ground that hit every monster close around and send them flying.' },
  shortbow: { name: 'Shortbow', attack: 'shot', projectile: 'arrow', range: 0.85, rate: 1.35, damage: 0.75, farm: 1.1, describe: 'The basic bow, with quick, light shots that never stop.', simple: 'The basic bow, with quick, light shots that never stop.' },
  longbow: { name: 'Longbow', attack: 'shot', projectile: 'arrow', range: 1.35, rate: 0.65, damage: 1.5, followThrough: 45, farm: 1.4, describe: 'Slow, heavy shots from far away. Each arrow carries on through its target into whatever is just behind it.', simple: 'Slow, heavy shots from far away. Each arrow carries on through its target into whatever is just behind it.' },
  crossbow: { name: 'Crossbow', attack: 'shot', projectile: 'bolt', range: 1.1, rate: 0.8, damage: 1.25, pierce: 1, farm: 1.45, describe: 'Heavy bolts that always pierce at least one more monster.', simple: 'Heavy bolts that always pierce at least one more monster.' },
  pistol: { name: 'Pistol', attack: 'shot', projectile: 'pistol', range: 0.7, rate: 1.6, damage: 1, mag: 6, reload: 3, farm: 1.1, describe: 'Hard hitting shots at close range, with 6 shots before reloading.', simple: "Hard hitting shots at close range, with a few shots before each reload." },
  rifle: { name: 'Rifle', attack: 'shot', projectile: 'pistol', range: 1.5, rate: 0.8, damage: 2.4, pierce: 1, mag: 4, reload: 3, farm: 1.3, describe: 'Very hard hitting, very long-range shots that pierce, with 4 shots before a long reload.', simple: "Very hard hitting, very long-range shots that pierce, with a few shots before each long reload." },
  repeater: { name: 'Repeater', attack: 'shot', projectile: 'bolt', range: 0.9, rate: 1.2, damage: 0.32, volley: 3, fan: 0.5, stack: 0.5, mag: 6, reload: 3, farm: 1.15, describe: 'Sprays volleys of 3 bolts in a random fan, and each extra bolt that hits the same monster hits 50% harder. Fires 6 volleys before reloading.', simple: "Sprays volleys of bolts in a random fan, and bolts that hit the same monster hit harder. Fires several volleys before reloading." },
  wand: { name: 'Wand', attack: 'shot', projectile: 'spark', range: 0.85, rate: 1.35, damage: 0.75, farm: 1.1, describe: 'The basic magic weapon, with quick, light bolts at shorter range.', simple: 'The basic magic weapon, with quick, light bolts at shorter range.' },
  scepter: { name: 'Scepter', attack: 'shot', projectile: 'spark', range: 1.25, rate: 0.75, damage: 1.3, bounces: 2, farm: 1.85, describe: 'Slower, longer-range bolts that bounce on to 2 more monsters nearby.', simple: "Slower, longer-range bolts that bounce on to more monsters nearby." },
  staff: { name: 'Staff', attack: 'shot', projectile: 'spark', range: 1.1, rate: 0.8, damage: 1.25, spell: { every: 5, radius: 70, damage: 3 }, mag: 6, reload: 2, farm: 1.55, describe: "Casts 5 bolts, then its element's spell (a Fire staff's Fireball or Fire Volley, a Frost staff's Ice Spikes or Frost Fan, and so on), then a short cooldown.", simple: "Casts a few bolts, then its element's spell (a Fire staff's Fireball or Fire Volley, a Frost staff's Ice Spikes or Frost Fan, and so on), then a short cooldown." },
  focus: { name: 'Focus', attack: 'nova', range: 1, reach: 90, rate: 0.8, damage: 1.2, farm: 2, describe: 'When monsters come close, bursts with power that hits every monster around the Hunter.', simple: 'When monsters come close, bursts with power that hits every monster around the Hunter.' },
  tome: { name: 'Tome', attack: 'summon', range: 1, rate: 0.16, damage: 0.7, summon: { duration: 8, bites: 1.5, speed: 200, name: 'spirit', hit: 0.7 }, farm: 1.7, describe: 'Summons a spirit that charges through the monsters for a while, striking every one it runs past, then fades. A new one is summoned after a cooldown.', simple: "Summons a spirit that charges through the monsters for a while, striking every one it passes, then fades. A new one is summoned after a cooldown." },
};

/**
 * A weapon archetype: one of three takes on a weapon class, so a new weapon is a new way to fight, not just
 * bigger numbers. The first of each class is the class as it is; the other two trade one strength for another
 * (multipliers on the class's numbers, `crit` added to crit chance, counts set outright). `farm` says how much
 * more (or less) the change does against a crowd (a bigger slam hits more monsters), so damage-per-second
 * estimates follow it. Each variant is tuned to land within about 12% of its standard's crowd DPS.
 */
export interface WeaponArchetype {
  name: string;
  /** What's different, for the item card ("Slower, much wider slams"), with its numbers where it has any. */
  desc: string;
  /** The same without numbers (Advanced Info off), for archetypes whose `desc` has them. */
  simple?: string;
  /** Item names that promise this archetype ("Titan Maul" is a Maul), which take it before the rotation. */
  hint?: RegExp;
  /** The class's standard form (the class's own numbers). */
  standard?: boolean;
  damage?: number;
  rate?: number;
  range?: number;
  reach?: number;
  arc?: number;
  width?: number;
  knock?: number;
  crit?: number;
  pierce?: number;
  mag?: number;
  reload?: number;
  thrusts?: number;
  volley?: number;
  fan?: number;
  bounces?: number;
  orb?: boolean;
  followThrough?: number;
  spellEvery?: number;
  spellDamage?: number;
  spellRadius?: number;
  summonDuration?: number;
  summonBites?: number;
  summonSpeed?: number;
  farm?: number;
}

/**
 * The Orb Scepter's orb: it stays `life` seconds (× the Hunter's effect duration), `radius` wide (× the weapon's range
 * over a bow's), and hurts each monster that touches it once, for `share` of the bolt's hit.
 */
export const SCEPTER_ORB = { life: 1.5, radius: 16, share: 0.5 };

/** A class's standard form: its own name and what it does (no changes to its numbers). */
const STANDARD = (name: string, desc: string): WeaponArchetype => ({ name, desc, standard: true });

/** An archetype's description: with its numbers (Advanced Info) or without. */
export function archetypeText(a: WeaponArchetype, advanced: boolean): string {
  return advanced ? a.desc : (a.simple ?? a.desc);
}

/** How much of a Hunter's area size bonus a hammer's slam gets (half: see Game.slamRadiusMult). */
export const HAMMER_AREA_SHARE = 0.5;

export const WEAPON_ARCHETYPES: Record<WeaponClass, [WeaponArchetype, WeaponArchetype, WeaponArchetype]> = {
  dagger: [STANDARD('Dirk', "A balanced Dagger: 3 stabs at a steady pace."),
    { name: 'Stiletto', desc: 'A slower, harder hitting Dagger with a higher Crit chance. Stabs 2 times instead of 3 in the same amount of time, with +15% Crit chance.', simple: "A slower, harder hitting Dagger with a higher Crit chance. Stabs fewer times in the same amount of time.", thrusts: 2, damage: 1.25, crit: 0.15 },
    { name: 'Throwing Knife', desc: 'A Dagger that attacks in quicker bursts and flies further. Stabs or throws 4 lighter hits instead of 3 in the same amount of time.', simple: "A Dagger that attacks in quicker bursts and flies further, with more, lighter hits in the same amount of time.", thrusts: 4, rate: 1.4, damage: 0.55, range: 1.1 }],
  sword: [STANDARD('Longsword', "A balanced Sword: a moderate slash at a moderate pace."),
    { name: 'Rapier', desc: 'A quicker Sword with a narrower slash. Attacks 50% faster in a tighter arc, with +10% Crit chance.', simple: "A quicker Sword with a narrower slash and a higher Crit chance.", rate: 1.5, damage: 0.72, arc: 0.6, reach: 0.9, crit: 0.1, farm: 0.85 },
    { name: 'Greatsword', desc: 'A slower, heavier Sword with wide slashes that reach further and knock monsters back harder.', rate: 0.65, damage: 1.45, arc: 1.25, reach: 1.2, knock: 1.5, farm: 1.15 }],
  glaive: [STANDARD('War Glaive', "A balanced Glaive: a wide cleave at middling reach."),
    { name: 'Scythe', desc: 'A slower Glaive that sweeps almost all the way around the Hunter.', arc: 1.45, reach: 1.05, rate: 0.8, damage: 1.05, farm: 1.2 },
    { name: 'Halberd', desc: 'A Glaive with a narrower cleave that reaches much further and hits harder.', arc: 0.7, reach: 1.35, damage: 1.25, rate: 0.95, farm: 0.9 }],
  spear: [STANDARD('Partisan', "A balanced Spear: a straight thrust of middling length and width."),
    { name: 'Pike', hint: /\b(pike|lance)\b/i, desc: 'A slower, harder hitting Spear with a much longer, narrower thrust.', reach: 1.4, width: 0.7, rate: 0.75, damage: 1.35 },
    { name: 'Trident', desc: 'A Spear with a shorter thrust that is three times as wide, but hits a little lighter.', simple: "A Spear with a shorter, much wider thrust, but hits a little lighter.", reach: 0.8, width: 1.8, damage: 0.8, farm: 1.2 }],
  hammer: [STANDARD('Warhammer', "A balanced Hammer: a moderate slam at a moderate pace."),
    { name: 'Maul', hint: /\bmaul\b/i, desc: 'An even slower Hammer that slams over a larger area.', rate: 0.65, reach: 1.35, damage: 1.2, knock: 1.3, farm: 1.35 },
    { name: 'Mallet', hint: /\b(mallet|club)\b/i, desc: 'A quicker Hammer that slams over a smaller area.', rate: 1.6, reach: 0.7, damage: 0.75, knock: 0.7, farm: 0.8 }],
  shortbow: [STANDARD('Flatbow', "A balanced Shortbow: quick, light shots that never stop."),
    { name: 'Hunting Bow', desc: 'A slightly slower Shortbow with harder hitting shots and longer range.', damage: 1.25, range: 1.15, rate: 0.85 },
    { name: 'Quickbow', desc: 'A faster Shortbow with lighter shots. Shoots a third faster, at shorter range.', simple: "A faster Shortbow with lighter shots, at shorter range.", rate: 1.35, damage: 0.75, range: 0.9 }],
  longbow: [STANDARD('Yew Longbow', "A balanced Longbow: heavy arrows at long range."),
    { name: 'Warbow', desc: 'A slower Longbow with very heavy arrows that carry on twice as far through their target.', simple: "A slower Longbow with very heavy arrows that carry on further through their target.", damage: 1.45, rate: 0.65, followThrough: 2, farm: 1.05 },
    { name: 'Recurve Bow', desc: 'A quicker Longbow with lighter arrows and a little less range.', rate: 1.35, damage: 0.75, range: 0.85 }],
  crossbow: [STANDARD('Field Crossbow', "A balanced Crossbow: piercing bolts at a steady pace."),
    { name: 'Arbalest', desc: 'A slow Crossbow with huge bolts that pierce 2 more monsters, from further away.', simple: "A slow Crossbow with huge bolts that pierce more monsters, from further away.", damage: 1.5, rate: 0.6, pierce: 1, range: 1.15, farm: 1.1 },
    { name: 'Hand Crossbow', desc: 'A Crossbow that shoots 50% faster at closer range, with lighter bolts.', simple: "A Crossbow that shoots much faster at closer range, with lighter bolts.", rate: 1.5, damage: 0.68, range: 0.8 }],
  pistol: [STANDARD('Revolver', "A balanced Pistol: a moderate magazine of moderate shots."),
    { name: 'Hand Cannon', desc: 'A Pistol with 4 very heavy shots before reloading, and +5% Crit chance.', simple: "A Pistol with fewer, very heavy shots before reloading, and a higher Crit chance.", damage: 1.6, rate: 0.7, mag: 4, crit: 0.05 },
    { name: 'Machine Pistol', desc: 'A Pistol with 12 rapid, lighter shots before reloading, at shorter range.', simple: "A Pistol with many rapid, lighter shots before reloading, at shorter range.", rate: 1.6, damage: 0.55, mag: 12, range: 0.85 }],
  rifle: [STANDARD('Musket', "A balanced Rifle: hard, far-reaching shots with a few before reloading."),
    { name: 'Carbine', desc: 'A quicker Rifle with 6 shots before reloading, but shorter range and a little less damage.', simple: "A quicker Rifle with more shots before reloading, but shorter range and a little less damage.", range: 0.8, damage: 0.8, rate: 1.15, mag: 6 },
    { name: 'Marksman Rifle', desc: 'A slower Rifle with much further range, much harder hits, and +25% Crit chance, but only 2 shots before reloading.', simple: "A slower Rifle with much further range, much harder hits, and a much higher Crit chance, but very few shots before reloading.", range: 1.5, damage: 1.65, rate: 0.6, mag: 2, crit: 0.25 }],
  repeater: [STANDARD('Field Repeater', "A balanced Repeater: volleys of bolts in a moderate fan."),
    { name: 'Volley Gun', desc: 'A Repeater that fires volleys of 5 lighter bolts in a wider fan.', simple: "A Repeater that fires bigger volleys of lighter bolts in a wider fan.", volley: 5, fan: 1.5, damage: 0.6, rate: 0.85 },
    { name: 'Chain Repeater', desc: 'A much faster Repeater that fires volleys of 2 bolts in a tight fan, with 10 volleys before reloading.', simple: "A much faster Repeater that fires small volleys in a tight fan, with more volleys before reloading.", volley: 2, fan: 0.5, rate: 1.6, mag: 10, damage: 0.95 }],
  wand: [STANDARD('Bolt Wand', "A balanced Wand: steady bolts at middling range."),
    { name: 'Rod', desc: 'A slightly slower Wand with heavier bolts that fly further.', damage: 1.3, rate: 0.75, range: 1.15 },
    { name: 'Sparkler', desc: 'A Wand that fires a stream of light bolts 40% faster, at shorter range.', simple: "A Wand that fires a fast stream of light bolts, at shorter range.", rate: 1.4, damage: 0.7, range: 0.85 }],
  scepter: [STANDARD('Arc Scepter', "A balanced Scepter: bolts that bounce on to a few monsters."),
    { name: 'Chain Scepter', desc: 'A Scepter with lighter bolts that bounce on to 4 more monsters.', simple: "A Scepter with lighter bolts that bounce on to more monsters.", bounces: 4, damage: 0.75, rate: 0.9, farm: 1.5 },
    { name: 'Orb Scepter', desc: 'A Scepter whose bolts don\'t bounce, but hit far harder, fly further, and leave a glowing orb where they land that hurts monsters walking into it.', bounces: 0, damage: 1.9, range: 1.1, rate: 0.85, orb: true, farm: 0.68 }],
  staff: [STANDARD('Spell Staff', "A balanced Staff: bolts with its spell every few casts."),
    { name: 'Battle Staff', desc: 'A Staff with faster bolts that only casts its spell every 8 bolts.', simple: "A Staff with faster bolts that casts its spell less often.", spellEvery: 8, rate: 1.3, damage: 0.8 },
    { name: 'Archmage Staff', desc: 'A Staff with slower bolts that casts its spell every 3 bolts, a quarter wider and stronger.', simple: "A Staff with slower bolts that casts a bigger, stronger spell more often.", spellEvery: 3, spellDamage: 1.2, spellRadius: 1.25, rate: 0.75, farm: 1.2 }],
  focus: [STANDARD('Burst Focus', "A balanced Focus: bursts of moderate reach at a moderate pace."),
    { name: 'Orb', desc: 'A slower Focus with bursts that reach 40% further.', simple: "A slower Focus with bursts that reach much further.", reach: 1.4, rate: 0.7, damage: 1.1, farm: 1.3 },
    { name: 'Pulse Focus', desc: 'A quicker Focus with small bursts close around the Hunter.', reach: 0.75, rate: 1.5, damage: 0.82, farm: 0.8 }],
  tome: [STANDARD('Codex', "A balanced Tome: creatures summoned at a steady pace for a steady time."),
    { name: 'Grimoire', desc: 'A Tome whose creatures stay 60% longer and hit 20% harder, but are summoned less often.', simple: "A Tome whose creatures stay longer and hit harder, but are summoned less often.", summonDuration: 1.6, summonBites: 1.2, rate: 0.52 },
    { name: 'Primer', desc: 'A Tome whose creatures are summoned 50% more often and move faster, but fade sooner.', simple: "A Tome whose creatures are summoned more often and move faster, but fade sooner.", summonDuration: 0.65, summonSpeed: 1.3, rate: 1.5 }],
};

/** A weapon class as an archetype changes it. */
export function withArchetype(cls: WeaponClassDef, a: WeaponArchetype | undefined): WeaponClassDef {
  if (!a || a.standard) return cls;
  const c: WeaponClassDef = {...cls };
  const mul = (v: number | undefined, m: number | undefined) => (v === undefined || m === undefined ? v : v * m);
  c.rate = cls.rate * (a.rate ?? 1);
  c.range = cls.range * (a.range ?? 1);
  c.reach = mul(cls.reach, a.reach);
  c.arc = mul(cls.arc, a.arc);
  c.width = mul(cls.width, a.width);
  c.knock = mul(cls.knock, a.knock);
  c.fan = mul(cls.fan, a.fan);
  c.followThrough = mul(cls.followThrough, a.followThrough);
  c.reload = mul(cls.reload, a.reload);
  if (a.pierce) c.pierce = (cls.pierce ?? 0) + a.pierce;
  if (a.mag !== undefined) c.mag = a.mag;
  if (a.thrusts !== undefined) {
    c.thrusts = a.thrusts;
    // Its burst takes the standard burst's time, however many stabs.
    if (cls.thrusts && a.thrusts > 1) c.stabGap = (cls.thrusts - 1) / (a.thrusts - 1);
  }
  if (a.volley !== undefined) c.volley = a.volley;
  if (a.bounces !== undefined) c.bounces = a.bounces;
  if (a.orb) c.orb = true;
  if (cls.spell && (a.spellEvery || a.spellDamage || a.spellRadius)) {
    c.spell = { every: a.spellEvery ?? cls.spell.every, damage: cls.spell.damage * (a.spellDamage ?? 1), radius: cls.spell.radius * (a.spellRadius ?? 1) };
    if (a.spellEvery) c.mag = a.spellEvery + 1;
  }
  if (cls.summon && (a.summonDuration || a.summonBites || a.summonSpeed))
    c.summon = {...cls.summon, duration: cls.summon.duration * (a.summonDuration ?? 1), hit: (cls.summon.hit ?? 1) * (a.summonBites ?? 1), speed: cls.summon.speed * (a.summonSpeed ?? 1) };
  c.farm = cls.farm * (a.farm ?? 1);
  return c;
}

/**
 * How strong an archetype is against a crowd, relative to its standard: damage × rate × uptime × hits per attack ×
 * crowd factor × crit factor (crit counts the class's base chance plus the archetype's). For tuning and tests.
 */
export function archetypeValue(cls: WeaponClass, i: 0 | 1 | 2): number {
  const base = WEAPON_CLASSES[cls];
  const a = WEAPON_ARCHETYPES[cls][i];
  const score = (c: WeaponClassDef, dmg: number, crit: number) => dmg * c.rate * weaponUptime(c) * weaponHitsPerAttack(c) * c.farm * (1 + (BASE_CRIT_CHANCE + crit) * (CRIT_MULT - 1));
  return score(withArchetype(base, a), base.damage * (a.damage ?? 1), a.crit ?? 0) / score(base, base.damage, 0);
}

// ---- The gear catalog (gearCatalog.ts): one line per item, filled out here ----

/** Each area's usual rarity (Wandering Woods … Void Rift). */
const AREA_RARITY: Rarity[] = ['common', 'uncommon', 'uncommon', 'rare', 'rare', 'veryRare', 'veryRare', 'legendary', 'exotic', 'relic', 'artifact', 'exalted'];
/**
 * Gear made with an area's rarest material (`top`; its Guardian's spoils, where it has its own) gets this rarity: above
 * everything else its area makes, so a Guardian's gear is a tier up when it's first found. (The Cloud Fortress' and the
 * Meteor Field's Guardians drop what their monsters do, and the Void Rift is Exalted throughout.) What a Refine or an
 * Enchant takes still goes by the area's usual rarity (modRarity): the metals and gems of a higher one may only drop
 * from golems further on.
 */
const AREA_TOP_RARITY: Rarity[] = ['rare', 'rare', 'rare', 'veryRare', 'veryRare', 'legendary', 'legendary', 'exotic', 'relic', 'relic', 'artifact', 'exalted'];
const RARITY_ORDER: Rarity[] = ['common', 'uncommon', 'rare', 'veryRare', 'legendary', 'exotic', 'relic', 'artifact', 'exalted'];
const MELEE_CLASSES: WeaponClass[] = ['dagger', 'sword', 'glaive', 'spear', 'hammer'];
const MAGIC_CLASSES: WeaponClass[] = ['wand', 'staff', 'focus', 'scepter', 'tome'];
/** A catalog accessory's stats at the Restless Graveyard (tier 3); they grow 30% per area after. */
/** A bane talisman's side stat, by the kind of monster it hunts. */
const BANE_SIDE_STAT: Record<Archetype, GearStat> = {
  slime: 'radius',
  beast: 'rate',
  undead: 'duration',
  demon: 'critDamage',
  elemental: 'statusChance',
  humanoid: 'crit',
  plant: 'radius',
  dragon: 'stun',
  construct: 'stun',
  monstrosity: 'critDamage',
};

/**
 * How much more a potion gives, averaged over its cooldown, than a plain accessory's always-on stat of the same area
 * and stars: it's up only a quarter to two fifths of the time, so it must hit much harder while it is to be worth it.
 */
export const POTION_EDGE = 1.5;

const CATALOG_ACC_STATS: Record<string, number> = {
  damage: 0.06, rate: 0.05, crit: 0.02, gold: 0.15, drops: 0.15, range: 12, radius: 0.08, stun: 0.04,
  cooldown: 0.015, critDamage: 0.06, duration: 0.06, abilityPower: 0.08, statusChance: 0.01,
  // One weapon group's damage: a quarter more than plain damage, since it only works with that group.
  bowDamage: 0.075, gunDamage: 0.075, meleeDamage: 0.075, magicDamage: 0.075,
};

/** The element of each area's armor specials (Ember Mines on; earlier armor is below Very Rare and has none). */
const AREA_ELEMENT: DamageType[] = ['physical', 'physical', 'physical', 'physical', 'physical', 'fire', 'acid', 'frost', 'lightning', 'lightning', 'radiant', 'void'];

/**
 * From Very Rare up, armor has a special, by kind: Heavy armor Thorns, Light armor Evasion, Robes a Pulse and
 * Shields a Shield burst, with the area's base damage (the same scale as the hand-made ones, e.g. Chitin Carapace).
 */
function catalogArmorEffect(armor: ArmorType, rarity: Rarity, area: number): { effect?: GearEffect } {
  if (RARITY_ORDER.indexOf(rarity) < RARITY_ORDER.indexOf('veryRare')) return {};
  const base = TIER_HIT[Math.min(TIER_HIT.length, area) - 1];
  const damageType = AREA_ELEMENT[area - 1];
  switch (armor) {
    case 'heavy':
      return { effect: { kind: 'thorns', base, damageType } };
    case 'light':
      return { effect: { kind: 'evade', chance: Math.min(0.4, Math.round((0.05 * area - 0.2) * 100) / 100) } };
    case 'robe':
      return { effect: { kind: 'pulse', base, damageType, radius: 90 + 5 * (area - 6), cooldown: 5 } };
  }
}

/**
 * Specials of the accessories that mirror armor: every pair of Boots has a chance to dodge (smaller than light
 * armor's, but from the first area); from Very Rare up a Shield bursts out when it blocks and a Hood pulses
 * (at half a robe's damage, a little slower).
 */
function mirrorEffect(acc: MirrorAcc, rarity: Rarity, area: number): { effect?: GearEffect } {
  if (acc === 'boots') return { effect: { kind: 'evade', chance: Math.min(0.2, Math.round((0.02 + 0.012 * area) * 100) / 100) } };
  if (RARITY_ORDER.indexOf(rarity) < RARITY_ORDER.indexOf('veryRare')) return {};
  const base = TIER_HIT[Math.min(TIER_HIT.length, area) - 1];
  const damageType = AREA_ELEMENT[area - 1];
  return acc === 'shield'
    ? { effect: { kind: 'block', base, damageType, radius: 80 + 5 * (area - 6) } }
    : { effect: { kind: 'pulse', base: Math.round(base * 0.5), damageType, radius: 80 + 5 * (area - 6), cooldown: 6 } };
}

/** A summoning accessory's creatures strike for this share of their area's base hit (TIER_HIT). */
const SUMMON_ACC_SHARE = 0.53;

/** A catalog accessory's ability; damaging ones hit for their area's base damage (TIER_HIT), like armor specials. */
function catalogAccEffect(e: CatalogAccEffect | undefined, area: number, m: number): { effect?: GearEffect } {
  if (!e) return {};
  const base = TIER_HIT[Math.min(TIER_HIT.length, area) - 1];
  switch (e.kind) {
    case 'potion': {
      // A potion's boost is sized from what a plain accessory of its area gives in that stat, so that over its
      // cooldown it averages POTION_EDGE times that (it's only up part of the time, so it hits harder while it is).
      const plain = CATALOG_ACC_STATS[e.stat] * m;
      const v = (POTION_EDGE * plain * e.cooldown) / e.duration;
      return { effect: {...e, value: e.stat === 'range' ? Math.round(v) : Math.round(v * 1000) / 1000 } };
    }
    case 'evade':
    case 'chill':
      return { effect: e };
    case 'pulse':
      return { effect: { kind: 'pulse', base, damageType: e.dmg, radius: e.radius, cooldown: e.cooldown } };
    case 'strike':
      return { effect: { kind: 'strike', base, damageType: e.dmg, targets: e.targets, cooldown: e.cooldown, range: e.range } };
    case 'thorns':
      return { effect: { kind: 'thorns', base, damageType: e.dmg } };
    case 'summon':
      // A share of the area's hit, as the Puppeteer's Fiddle is of the Forsaken Crypt's (8 of 15).
      return {
        effect: { kind: 'summon', base: Math.round(base * SUMMON_ACC_SHARE * 10) / 10, damageType: e.dmg, look: 'monster', art: e.art as EnemyId, type: e.type, name: e.name, count: e.count, duration: e.duration, cooldown: e.cooldown, bites: e.bites, speed: e.speed },
      };
  }
}

function catalogGear(spec: CatalogSpec): GearDef {
  const recipe = spec.recipe as Partial<Record<MaterialId, number>>;
  const tier = gearTier({ recipe } as GearDef);
  const areaIdx = AREAS.findIndex((a) => a.id === spec.area);
  const rarity = spec.top ? AREA_TOP_RARITY[areaIdx] : AREA_RARITY[areaIdx];
  const common = { id: spec.id as GearId, name: spec.name, icon: spec.icon, rarity, recipe };
  if (spec.type === 'armor') return {...common, kind: 'armor', armorType: spec.armor, stats: armorStats(spec.armor, tier),...catalogArmorEffect(spec.armor, rarity, areaIdx + 1) };
  if (spec.type === 'accessory' && spec.acc && (spec.acc === 'shield' || spec.acc === 'boots' || spec.acc === 'hood'))
    return {...common, kind: 'accessory', accType: spec.acc, stats: mirrorStats(spec.acc, tier),...mirrorEffect(spec.acc, rarity, areaIdx + 1) };
  if (spec.type === 'accessory') {
    const m = 1 + 0.3 * (tier - 3);
    const stats: Partial<Record<GearStat, number>> = {};
    for (const st of spec.stats) stats[st] = st === 'range' ? Math.round(CATALOG_ACC_STATS[st] * m) : Math.round(CATALOG_ACC_STATS[st] * m * 1000) / 1000;
    // Every accessory has at least one stat: a bane talisman with none listed gets a half-strength one that fits
    // the monsters it hunts (its bane stays its main bonus).
    if (spec.bane && !spec.stats.length) {
      const st = BANE_SIDE_STAT[spec.bane];
      stats[st] = Math.round(CATALOG_ACC_STATS[st] * m * 0.5 * 1000) / 1000;
    }
    return {...common, kind: 'accessory',...(spec.acc ? { accType: spec.acc } : {}), stats,...(spec.bane ? { bane: { archetype: spec.bane, bonus: Math.round(0.06 * m * 1000) / 1000 } } : {}),...catalogAccEffect(spec.effect, areaIdx + 1, m) };
  }
  const cls = spec.cls as WeaponClass;
  // Elemental weapons inflict their effect more often in later areas; among Physical weapons only blades bleed.
  const proc = spec.dmg !== 'physical' ? Math.min(0.3, 0.15 + 0.01 * (areaIdx - 1)) : cls === 'dagger' ? 0.15 : cls === 'sword' || cls === 'spear' ? 0.1 : 0;
  return {
   ...common,
    kind: MELEE_CLASSES.includes(cls) ? 'melee' : MAGIC_CLASSES.includes(cls) ? 'magic' : 'weapon',
    weaponClass: cls,
    damageType: spec.dmg,
   ...(proc ? { proc } : {}),
    // Stone tomes call up stone golems.
   ...('stone' in spec && spec.stone && cls === 'tome' ? { summon: { look: 'rock' as const, name: 'stone golem' }, summonType: 'construct' as const } : {}),
   ...('look' in spec && spec.look === 'mushroom' && cls === 'tome' ? { summon: { look: 'mushroom' as const, name: 'toadstool' } } : {}),
    stats: {},
  };
}

export const GEAR: GearDef[] = [
  // Starting gear (not craftable): your Hunter begins with the Training Sword and Common Garb on, and a Training Bow and
  // Training Wand spare.
  { id: 'shortSword', name: 'Training Sword', icon: '🗡️', kind: 'melee', rarity: 'common', weaponClass: 'sword', damageType: 'physical', hit: 1, stats: {}, recipe: { goo: 6 }, starter: true },
  { id: 'shortBow', name: 'Training Bow', icon: '🏹', kind: 'weapon', rarity: 'common', weaponClass: 'shortbow', damageType: 'physical', hit: 1, stats: {}, recipe: { goo: 6 }, starter: true },
  { id: 'trainingWand', name: 'Training Wand', icon: '🪄', kind: 'magic', rarity: 'common', weaponClass: 'wand', archetype: 0, damageType: 'physical', hit: 1, stats: {}, recipe: { goo: 6 }, starter: true },
  { id: 'commonClothes', name: 'Common Garb', icon: '👕', kind: 'armor', armorType: 'light', rarity: 'common', stats: {}, recipe: { goo: 4 }, starter: true },
  // Weapons
  // Wandering Woods: tiers (and damage) come from how deep into the Woods each recipe's materials are
  { id: 'slimeSword', name: 'Sword', icon: '⚔️', kind: 'melee', rarity: 'common', weaponClass: 'sword', damageType: 'physical', stats: {}, recipe: { goo: 8 } },
  { id: 'forestBow', name: 'Shortbow', icon: '🏹', kind: 'weapon', rarity: 'common', weaponClass: 'shortbow', damageType: 'physical', stats: {}, recipe: { goo: 6, twig: 6 } },
  { id: 'furCoat', name: 'Light Armor', icon: '🧥', kind: 'armor', armorType: 'light', rarity: 'common', stats: armorStats('light', gearTier({ recipe: { pelt: 8 } } as GearDef)), recipe: { pelt: 8 } },
  { id: 'boneArmor', name: 'Heavy Armor', icon: '🦴', kind: 'armor', armorType: 'heavy', rarity: 'common', stats: armorStats('heavy', gearTier({ recipe: { beastBone: 8 } } as GearDef)), recipe: { beastBone: 8 } },
  { id: 'boneSpear', name: 'Spear', icon: '🔱', kind: 'melee', rarity: 'common', weaponClass: 'spear', damageType: 'physical', stats: {}, recipe: { goo: 6, beastBone: 5 } },
  { id: 'forestLongbow', name: 'Longbow', icon: '🏹', kind: 'weapon', rarity: 'common', weaponClass: 'longbow', damageType: 'physical', stats: {}, recipe: { scrap: 6, twig: 8 } },
  { id: 'forestGlaive', name: 'Glaive', icon: '🪓', kind: 'melee', rarity: 'common', weaponClass: 'glaive', damageType: 'physical', stats: {}, recipe: { scrap: 8, twig: 6 } },
  { id: 'beastBlade', name: 'Dagger', icon: '🔪', kind: 'melee', rarity: 'uncommon', weaponClass: 'dagger', damageType: 'physical', proc: 0.25, stats: {}, recipe: { bearClaw: 5, beastBone: 6 } },
  { id: 'fangTalisman', name: 'Fang Charm', icon: '🦷', kind: 'accessory', rarity: 'uncommon', stats: { rate: 0.05 }, bane: { archetype: 'beast', bonus: 0.05 }, recipe: { bearClaw: 4, beastBone: 4, pelt: 6, bone: 6 } },
  { id: 'forestBlade', name: 'Forest Blade', icon: '🗡️', kind: 'melee', rarity: 'uncommon', weaponClass: 'sword', damageType: 'physical', stats: {}, recipe: { scrap: 8, beastBone: 6, bearClaw: 4 } },
  { id: 'natureBow', name: 'Nature Bow', icon: '🏹', kind: 'weapon', rarity: 'uncommon', weaponClass: 'shortbow', damageType: 'physical', stats: {}, recipe: { bearClaw: 4, twig: 10, scrap: 5 } },
  { id: 'slimeVial', name: 'Slime Charm', icon: '🧪', kind: 'accessory', rarity: 'rare', stats: { drops: 0.125 }, bane: { archetype: 'slime', bonus: 0.1 }, recipe: { goo: 15, royalSlime: 2, vampEssence: 3 } },
  { id: 'forestCrossbow', name: 'Crossbow', icon: '🎯', kind: 'weapon', rarity: 'rare', weaponClass: 'crossbow', damageType: 'physical', stats: {}, recipe: { royalSlime: 2, twig: 12 } },
  { id: 'forestShield', name: 'Shield', icon: '🛡️', kind: 'accessory', accType: 'shield', rarity: 'rare', stats: mirrorStats('shield', gearTier({ recipe: { royalSlime: 2, scrap: 10 } } as GearDef)), recipe: { royalSlime: 2, scrap: 10 } },
  { id: 'royalGlaive', name: 'Royal Glaive', icon: '🪓', kind: 'melee', rarity: 'rare', weaponClass: 'glaive', damageType: 'physical', stats: {}, recipe: { scrap: 10, royalSlime: 2, beastBone: 6 } },
  { id: 'leatherArmor', name: 'Leather Armor', icon: '🦺', kind: 'armor', armorType: 'light', rarity: 'rare', stats: armorStats('light', gearTier({ recipe: { pelt: 12, royalSlime: 2 } } as GearDef)), recipe: { pelt: 12, royalSlime: 2 } },
  { id: 'plateArmor', name: 'Plate Armor', icon: '🪖', kind: 'armor', armorType: 'heavy', rarity: 'rare', stats: armorStats('heavy', gearTier({ recipe: { scrap: 12, royalSlime: 2 } } as GearDef)), recipe: { scrap: 12, royalSlime: 2 } },
  { id: 'slimeWand', name: 'Slime Wand', icon: '🪄', kind: 'magic', rarity: 'rare', weaponClass: 'wand', damageType: 'poison', proc: 0.2, stats: {}, recipe: { twig: 10, royalSlime: 2 } },
  { id: 'sparkWand', name: 'Spark Wand', icon: '🪄', kind: 'magic', rarity: 'rare', weaponClass: 'wand', damageType: 'fire', proc: 0.2, stats: {}, recipe: { royalSlime: 2, twig: 10, scrap: 6 } },
  // Later areas
  { id: 'boneCrossbow', name: 'Bone Crossbow', icon: '🎯', kind: 'weapon', rarity: 'uncommon', weaponClass: 'crossbow', tier: 3, damageType: 'physical', stats: { range: 8 }, recipe: { bone: 10, spore: 5 } },
  { id: 'emberLongbow', name: 'Ember Longbow', icon: '🔥', kind: 'weapon', rarity: 'veryRare', weaponClass: 'longbow', tier: 6, damageType: 'fire', proc: 0.3, stats: { rate: 0.12 }, recipe: { ember: 10, chitin: 5 } },
  { id: 'bonePistol', name: 'Bone Pistol', icon: '🔫', kind: 'weapon', rarity: 'rare', weaponClass: 'pistol', tier: 5, damageType: 'physical', stats: {}, recipe: { darkClaw: 6, bone: 8 } },
  { id: 'frostRifle', name: 'Frost Rifle', icon: '🔫', kind: 'weapon', rarity: 'legendary', weaponClass: 'rifle', tier: 8, damageType: 'frost', proc: 0.35, stats: { range: 15 }, recipe: { fur: 10, ore: 5 } },
  // Its volleys start with Arcane and cycle through every element, one per bolt (shown as Special).
  { id: 'elementalCataclysm', name: 'Elemental Cataclysm', icon: '🌈', kind: 'weapon', rarity: 'exalted', weaponClass: 'repeater', tier: 12, damageType: 'arcane', extraTypes: ['fire', 'frost', 'acid', 'poison', 'lightning', 'radiant', 'decay', 'void'], perShot: true, special: true, proc: 0.25, stats: { rate: 0.2 }, recipe: { soul: 10, void: 8, shade: 8 } },
  { id: 'voidRepeater', name: 'Void Repeater', icon: '🌀', kind: 'weapon', rarity: 'exalted', weaponClass: 'repeater', tier: 12, damageType: 'void', stats: { rate: 0.2 }, recipe: { shade: 10, meteor: 5 } },
  // Melee
  { id: 'boneMaul', name: 'Bone Maul', icon: '🔨', kind: 'melee', rarity: 'uncommon', weaponClass: 'hammer', tier: 3, damageType: 'physical', stats: {}, recipe: { bone: 12, flesh: 6 } },
  { id: 'ironSpear', name: 'Undead Spear', icon: '🔱', kind: 'melee', rarity: 'uncommon', weaponClass: 'spear', tier: 3, damageType: 'physical', proc: 0.2, stats: {}, recipe: { bone: 10, flesh: 5 } },
  { id: 'magmaGlaive', name: 'Magma Glaive', icon: '🪓', kind: 'melee', rarity: 'veryRare', weaponClass: 'glaive', tier: 6, damageType: 'fire', proc: 0.4, stats: { range: 6 }, recipe: { demonTooth: 8, magma: 6 } },
  { id: 'soulLance', name: 'Soulreaver Lance', icon: '⚜️', kind: 'melee', rarity: 'exalted', weaponClass: 'spear', tier: 12, damageType: 'decay', proc: 0.2, stats: { pierce: 0.2 }, recipe: { soul: 8, void: 4 } },
  // Magic (Andrejz and Glimmer)
  { id: 'gravewoodStaff', name: 'Gravewood Staff', icon: '🪵', kind: 'magic', rarity: 'uncommon', weaponClass: 'staff', tier: 3, damageType: 'decay', proc: 0.15, stats: { rate: 0.06 }, recipe: { sacredText: 8, vampEssence: 5 } },
  { id: 'emberFocus', name: 'Ember Focus', icon: '🕯️', kind: 'magic', rarity: 'veryRare', weaponClass: 'focus', tier: 6, damageType: 'fire', proc: 0.3, stats: { rate: 0.15 }, tweak: { wave: true }, recipe: { ember: 10, demonBone: 5 } },
  { id: 'crystalFocus', name: 'Crystal Focus', icon: '💎', kind: 'magic', rarity: 'legendary', weaponClass: 'focus', tier: 8, damageType: 'frost', proc: 0.3, stats: { rate: 0.1 }, recipe: { frost: 8, ecto: 6 } },
  { id: 'voidScepter', name: 'Void Scepter', icon: '🪬', kind: 'magic', rarity: 'exalted', weaponClass: 'scepter', tier: 12, damageType: 'void', stats: { rate: 0.25 }, recipe: { shade: 10, meteor: 5 } },
  { id: 'wispTome', name: 'Tome of Wisps', icon: '📖', kind: 'magic', rarity: 'rare', weaponClass: 'tome', tier: 3, damageType: 'arcane', proc: 0.15, stats: {}, recipe: { nightmareWisp: 10, sacredText: 6, calciumCrystal: 2 } },
  {
    id: 'wolfTome',
    name: 'Tome of the Wolf Spirit',
    icon: '🐺',
    kind: 'magic',
    rarity: 'uncommon',
    weaponClass: 'tome',
    tier: 2,
    damageType: 'physical',
    stats: {},
    recipe: { pelt: 24, dust: 12 },
    summon: { look: 'wolf', name: 'wolf spirit', dash: { cooldown: 4, range: 150, speed: 520, damage: 2.5 } },
    ability: 'Every 4 seconds, its wolves lunge into a faster charge, and everything they strike in it takes ×2.5.',
  },
  // Chekhov's Gun: one massive round, then a very long reload; the round creeps across the whole field, crushing every
  // monster in its path (CHEKHOV).
  { id: 'chekhovGun', name: "Chekhov's Gun", icon: '🔫', kind: 'weapon', rarity: 'exalted', weaponClass: 'rifle', tier: 12, damageType: 'physical', stats: {}, tweak: { creep: true }, ability: 'Fires one massive round, then a very long reload. The round creeps slowly across the whole field, crushing every monster in its path for an enormous hit.', recipe: { voidsteel: 6, void: 12, timeShard: 2 } },
  { id: 'soulfireStaff', name: 'Soulfire Staff', icon: '🌟', kind: 'magic', rarity: 'exalted', weaponClass: 'staff', tier: 12, damageType: 'radiant', proc: 0.2, stats: { rate: 0.15 }, tweak: { bolts: 8 }, recipe: { soul: 8, void: 4 } },
  // A weapon for every area tier (ranged, melee and magic), crafted from that area's materials.
  { id: 'thornLongbow', name: 'Thorn Longbow', icon: '🌿', kind: 'weapon', rarity: 'uncommon', weaponClass: 'longbow', tier: 2, damageType: 'physical', stats: {}, recipe: { thorn: 10, sap: 5 } },
  { id: 'thornSpear', name: 'Thorn Spear', icon: '🌱', kind: 'melee', rarity: 'uncommon', weaponClass: 'spear', tier: 2, damageType: 'poison', proc: 0.2, stats: {}, recipe: { thorn: 8, enchantedBone: 5 } },
  { id: 'faerieWand', name: 'Faerie Scepter', icon: '🧚', kind: 'magic', rarity: 'rare', weaponClass: 'scepter', tier: 2, damageType: 'arcane', proc: 0.15, stats: {}, recipe: { unicornHorn: 6, dust: 8, regalEssence: 2 } },
  { id: 'bansheeBow', name: 'Banshee Bow', icon: '👻', kind: 'weapon', rarity: 'rare', weaponClass: 'longbow', tier: 4, damageType: 'decay', proc: 0.2, stats: {}, recipe: { undeadFeather: 10, bone: 5 } },
  { id: 'knightGlaive', name: 'Bone Knight Glaive', icon: '🪓', kind: 'melee', rarity: 'rare', weaponClass: 'glaive', tier: 4, damageType: 'physical', stats: {}, recipe: { enchantedScrap: 8, knightHelm: 6 } },
  { id: 'necroTome', name: 'Necronomicon', icon: '📕', kind: 'magic', rarity: 'veryRare', weaponClass: 'tome', summonType: 'undead', tier: 4, damageType: 'decay', proc: 0.2, stats: {}, recipe: { grave: 8, wrap: 8, eldritchText: 2 } },
  { id: 'gloomPistol', name: 'Gloom Pistol', icon: '🔫', kind: 'weapon', rarity: 'rare', weaponClass: 'pistol', tier: 5, damageType: 'arcane', proc: 0.15, stats: {}, recipe: { darkClaw: 10, undeadFeather: 4 } },
  { id: 'umbralDagger', name: 'Umbral Dagger', icon: '🗡️', kind: 'melee', rarity: 'rare', weaponClass: 'dagger', tier: 5, damageType: 'physical', proc: 0.3, stats: {}, tweak: { thrusts: 5, rate: 0.65 }, recipe: { darkClaw: 8, shadowWisp: 6 } },
  { id: 'umbralFocus', name: 'Umbral Focus', icon: '🌑', kind: 'magic', rarity: 'veryRare', weaponClass: 'focus', tier: 5, damageType: 'arcane', proc: 0.25, stats: {}, recipe: { umbralEye: 8, umbra: 4, everwatchingEye: 2 } },
  { id: 'mithrilCrossbow', name: 'Mithril Crossbow', icon: '🎯', kind: 'weapon', rarity: 'veryRare', weaponClass: 'crossbow', tier: 7, damageType: 'physical', stats: {}, recipe: { ore: 10, scale: 5 } },
  { id: 'drakeHammer', name: 'Drakebone Hammer', icon: '🔨', kind: 'melee', rarity: 'veryRare', weaponClass: 'hammer', tier: 7, damageType: 'fire', proc: 0.3, stats: {}, recipe: { scale: 10, ore: 6 } },
  { id: 'drakeScepter', name: 'Drake Scepter', icon: '🐉', kind: 'magic', rarity: 'veryRare', weaponClass: 'scepter', tier: 7, damageType: 'fire', proc: 0.25, stats: {}, recipe: { scale: 8, magma: 6 } },
  { id: 'frostbiteBlade', name: 'Frostbite Blade', icon: '❄️', kind: 'melee', rarity: 'legendary', weaponClass: 'sword', tier: 8, damageType: 'frost', proc: 0.3, stats: {}, recipe: { frost: 10, fur: 6 } },
  { id: 'skyLongbow', name: 'Skyward Longbow', icon: '🏹', kind: 'weapon', rarity: 'exotic', weaponClass: 'longbow', tier: 9, damageType: 'physical', stats: {}, recipe: { plume: 10, fur: 5 } },
  { id: 'griffinSpear', name: 'Griffin Spear', icon: '🔱', kind: 'melee', rarity: 'exotic', weaponClass: 'spear', tier: 9, damageType: 'physical', proc: 0.2, stats: {}, recipe: { griffinClaw: 8, skystone: 6 } },
  { id: 'skyStaff', name: 'Sky Staff', icon: '🌤️', kind: 'magic', rarity: 'exotic', weaponClass: 'staff', tier: 9, damageType: 'lightning', proc: 0.2, stats: {}, tweak: { bolts: 3 }, recipe: { skystone: 10, plume: 4 } },
  { id: 'thunderRepeater', name: 'Thunder Repeater', icon: '⚡', kind: 'weapon', rarity: 'relic', weaponClass: 'repeater', tier: 10, damageType: 'lightning', proc: 0.2, stats: {}, recipe: { thunder: 10, feather: 5 } },
  { id: 'stormbreaker', name: 'Stormbreaker', icon: '🔨', kind: 'melee', rarity: 'relic', weaponClass: 'hammer', tier: 10, damageType: 'lightning', proc: 0.25, stats: {}, recipe: { thunder: 12, feather: 6 } },
  { id: 'stormTome', name: 'Tome of Storms', icon: '📘', kind: 'magic', rarity: 'relic', weaponClass: 'tome', summonType: 'elemental', tier: 10, damageType: 'lightning', proc: 0.2, stats: {}, recipe: { feather: 10, thunder: 6 } },
  { id: 'meteorRifle', name: 'Meteor Rifle', icon: '☄️', kind: 'weapon', rarity: 'artifact', weaponClass: 'rifle', tier: 11, damageType: 'fire', proc: 0.3, stats: {}, recipe: { meteor: 10, feather: 5 } },
  { id: 'starsteelSword', name: 'Starsteel Sword', icon: '⚔️', kind: 'melee', rarity: 'artifact', weaponClass: 'sword', tier: 11, damageType: 'radiant', proc: 0.25, stats: {}, recipe: { meteor: 10, stardust: 6 } },
  { id: 'starScepter', name: 'Star Scepter', icon: '🌟', kind: 'magic', rarity: 'artifact', weaponClass: 'scepter', tier: 11, damageType: 'radiant', proc: 0.25, stats: {}, recipe: { stardust: 10, meteor: 4 } },
  // Armor: Light, Heavy, Robes and Shields; stats from their kind and tier (armorStats), specials from Very Rare up
  { id: 'silkTunic', name: 'Ivy Mantle', icon: '👚', kind: 'armor', armorType: 'light', rarity: 'uncommon', tier: 2, stats: armorStats('light', 2), recipe: { dust: 8, spore: 5, thorn: 4 } },
  { id: 'buckler', name: 'Wooden Buckler', icon: '🛡️', kind: 'accessory', accType: 'shield', rarity: 'uncommon', tier: 2, stats: mirrorStats('shield', 2), recipe: { sap: 6, enchantedBone: 6 } },
  { id: 'cultistRobe', name: 'Cultist Robe', icon: '🥻', kind: 'armor', armorType: 'robe', rarity: 'uncommon', tier: 3, stats: armorStats('robe', 3), recipe: { robePiece: 10, sacredText: 5 } },
  { id: 'bonePlate', name: 'Bone Plate', icon: '🦴', kind: 'armor', armorType: 'heavy', rarity: 'uncommon', tier: 3, stats: armorStats('heavy', 3), recipe: { bone: 10, flesh: 6 } },
  { id: 'boneShield', name: 'Bone Shield', icon: '🛡️', kind: 'accessory', accType: 'shield', rarity: 'uncommon', tier: 3, stats: mirrorStats('shield', 3), recipe: { bone: 8, wing: 6 } },
  { id: 'wrapRobe', name: 'Mummy-Wrap Robe', icon: '🧻', kind: 'armor', armorType: 'robe', rarity: 'rare', tier: 4, stats: armorStats('robe', 4), recipe: { wrap: 10, grave: 5 } },
  { id: 'hauntedPlate', name: 'Haunted Plate', icon: '🛡️', kind: 'armor', armorType: 'heavy', rarity: 'rare', tier: 4, stats: armorStats('heavy', 4), recipe: { enchantedScrap: 10, wrap: 5 } },
  { id: 'gloomLeathers', name: 'Gloom Leathers', icon: '🥋', kind: 'armor', armorType: 'light', rarity: 'rare', tier: 5, stats: armorStats('light', 5), recipe: { gloom: 10, umbralSlime: 5 } },
  { id: 'chitinCarapace', name: 'Chitin Carapace', icon: '🪲', kind: 'armor', armorType: 'heavy', rarity: 'veryRare', tier: 6, stats: armorStats('heavy', 6), recipe: { chitin: 10, magma: 5 }, effect: { kind: 'thorns', base: 45, damageType: 'physical' } },
  { id: 'emberRobe', name: 'Ember Robe', icon: '🔥', kind: 'armor', armorType: 'robe', rarity: 'veryRare', tier: 6, stats: armorStats('robe', 6), recipe: { demonWing: 10, ember: 5 }, effect: { kind: 'pulse', base: 45, damageType: 'fire', radius: 90, cooldown: 5 } },
  { id: 'drakeShield', name: 'Drake Shield', icon: '🐉', kind: 'accessory', accType: 'shield', rarity: 'veryRare', tier: 7, stats: mirrorStats('shield', 7), recipe: { scale: 10, ore: 6 }, effect: { kind: 'block', base: 72, damageType: 'fire', radius: 80 } },
  { id: 'frostMail', name: 'Frost Mail', icon: '🧥', kind: 'armor', armorType: 'heavy', rarity: 'legendary', tier: 8, stats: armorStats('heavy', 8), recipe: { fur: 10, ore: 6 }, effect: { kind: 'block', base: 110, damageType: 'frost', radius: 90 } },
  { id: 'griffinHide', name: 'Griffin Hide', icon: '🪶', kind: 'armor', armorType: 'light', rarity: 'exotic', tier: 9, stats: armorStats('light', 9), recipe: { plume: 10, fur: 5 }, effect: { kind: 'evade', chance: 0.25 } },
  { id: 'stormplate', name: 'Stormplate', icon: '⚡', kind: 'armor', armorType: 'heavy', rarity: 'relic', tier: 10, stats: armorStats('heavy', 10), recipe: { thunder: 10, feather: 6 }, effect: { kind: 'block', base: 230, damageType: 'lightning', radius: 100 } },
  { id: 'cloudRobe', name: 'Cloudsilk Robe', icon: '☁️', kind: 'armor', armorType: 'robe', rarity: 'relic', tier: 10, stats: armorStats('robe', 10), recipe: { feather: 10, thunder: 5 }, effect: { kind: 'pulse', base: 230, damageType: 'lightning', radius: 110, cooldown: 5 } },
  { id: 'starweave', name: 'Starweave Jerkin', icon: '✨', kind: 'armor', armorType: 'light', rarity: 'artifact', tier: 11, stats: armorStats('light', 11), recipe: { stardust: 10, meteor: 5 }, effect: { kind: 'evade', chance: 0.35 } },
  { id: 'starAegis', name: 'Star Aegis', icon: '🌟', kind: 'accessory', accType: 'shield', rarity: 'artifact', tier: 11, stats: mirrorStats('shield', 11), recipe: { meteor: 10, feather: 6 }, effect: { kind: 'block', base: 320, damageType: 'radiant', radius: 110 } },
  { id: 'voidPlate', name: 'Void Plate', icon: '🌀', kind: 'armor', armorType: 'heavy', rarity: 'exalted', tier: 12, stats: armorStats('heavy', 12), recipe: { void: 10, shade: 6 }, effect: { kind: 'thorns', base: 440, damageType: 'void' } },
  { id: 'soulRobe', name: 'Soul Vestments', icon: '👻', kind: 'armor', armorType: 'robe', rarity: 'exalted', tier: 12, stats: armorStats('robe', 12), recipe: { soul: 10, shade: 5 }, effect: { kind: 'pulse', base: 440, damageType: 'void', radius: 120, cooldown: 5 } },
  // Accessories
  { id: 'goldTooth', name: 'Gilded Belt', icon: '🦷', kind: 'accessory', rarity: 'uncommon', stats: { gold: 0.15 }, recipe: { scrap: 8, bone: 6 } },
  { id: 'satchel', name: "Scavenger's Belt", icon: '👜', kind: 'accessory', rarity: 'uncommon', stats: { drops: 0.15 }, recipe: { robePiece: 6, flesh: 8 } },
  { id: 'emberOrb', name: 'Ember Cloak', icon: '🔮', kind: 'accessory', rarity: 'veryRare', stats: { radius: 0.12, damage: 0.08 }, recipe: { ember: 8, magma: 4 } },
  { id: 'hawkeyeLens', name: 'Hawkeye Lens', icon: '🔭', kind: 'accessory', rarity: 'rare', stats: { range: 20 }, recipe: { chitin: 8, umbralEye: 4 } },
  { id: 'soulRing', name: 'Soul Ring', icon: '💍', kind: 'accessory', rarity: 'relic', stats: { damage: 0.25, crit: 0.02 }, recipe: { soul: 6, ecto: 6 } },
  // Accessories with abilities of their own (found on nothing else)
  { id: 'puppetDoll', name: "Puppeteer's Fiddle", icon: '🪆', kind: 'accessory', rarity: 'rare', tier: 4, stats: { stun: 0.03 }, recipe: { string: 10, wrap: 5 }, effect: { kind: 'summon', base: 8, damageType: 'physical', look: 'puppet', type: 'construct', name: 'puppet', count: 2, duration: 6, cooldown: 8, bites: 1.5, speed: 170 } },
  { id: 'flameBrand', name: 'Flame Crown', icon: '🔥', kind: 'accessory', rarity: 'legendary', tier: 6, stats: { damage: 0.061 }, recipe: { demonTooth: 8, ember: 6, forsakenSoul: 2 }, effect: { kind: 'wave', base: 45, damageType: 'fire', radius: 100, chance: 0.3 } },
  { id: 'frostCharm', name: 'Frostbite Cloak', icon: '❄️', kind: 'accessory', rarity: 'legendary', tier: 8, stats: { duration: 0.077 }, recipe: { spriteWing: 10, ecto: 6 }, effect: { kind: 'chill', radius: 110 } },
  { id: 'thunderTotem', name: 'Thunder Amulet', icon: '🗿', kind: 'accessory', rarity: 'relic', tier: 10, stats: { cooldown: 0.024 }, recipe: { thunder: 10, feather: 6 }, effect: { kind: 'strike', base: 230, damageType: 'lightning', targets: 3, cooldown: 3, range: 320 } },
 ...GEAR_CATALOG.map(catalogGear),
];

/**
 * What each tome calls up: a monster of the area it's crafted in (one whose drops go into it), drawn in that
 * monster's art, its summon type the monster's kind. Every kind of monster has a tome or two. The Tome of the
 * Wolf Spirit keeps its lunging spirit wolves.
 */
const TOME_SUMMONS: Partial<Record<GearId, EnemyId>> = {
  bloomTome: 'toadstool',
  wispTome: 'graveWraith',
  cultistTome: 'cultist',
  necroTome: 'skeleton',
  wrappingTome: 'mummy',
  shadowTome: 'shadowWisp',
  golemTome: 'oreGolem',
  demonTome: 'imp',
  deepTome: 'magmaSlime',
  broodTome: 'fireDrake',
  spiritTome: 'wraith',
  frostTome: 'frostSprite',
  featherTome: 'harpy',
  griffinTome: 'griffin',
  heavensTome: 'valkyrie',
  thunderbirdTome: 'thunderbird',
  stormTome: 'stormTitan',
  meteoriteTome: 'meteorGolem',
  cosmicTome: 'cometWisp',
  riftTome: 'voidWyrm',
  lichTome: 'lich',
};
for (const g of GEAR) {
  const art = g.weaponClass === 'tome' ? TOME_SUMMONS[g.id] : undefined;
  if (!art) continue;
  const m = enemyDef(art);
  g.summon = { look: 'monster', art, name: m.name.toLowerCase() };
  g.summonType = m.archetype;
}

/**
 * Every summoned creature's own ability, by the monster it is (a tome's or a summoning accessory's art, or a Hunter's
 * own creatures: Deku's wolves, Theon's puppets, Azir's skeletons). field.ts runs them; the cards show these words.
 */
export const SUMMON_ABILITIES: Record<string, { name: string; desc: string }> = {
  wolf: { name: 'Lunge', desc: 'Every 4 seconds they lunge into a faster charge, and everything they strike in it takes ×2.5.' },
  toadstool: { name: 'Spore Burst', desc: 'When its time runs out, it bursts into a poison cloud that hurts every monster inside for 3 seconds.' },
  graveWraith: { name: 'Haunting Pulse', desc: 'Every 3 seconds it stops for a second, pulsing damage at every monster around it.' },
  cultist: { name: 'Dark Bolt', desc: 'Every 2 seconds it fires a bolt that pierces every monster in its path.' },
  skeleton: { name: 'Legion', desc: 'More of them rise: a tome raises two at a time, and a Hunter\'s legion is half as big again.' },
  mummy: { name: 'Wrapping Sweep', desc: 'Every 1.5 seconds it swings its wrappings all the way around, hitting every monster in reach.' },
  shadowWisp: { name: 'Shadow Surge', desc: 'Every 3 seconds it surges through the monsters at three times the speed, striking ×1.5.' },
  oreGolem: { name: 'Ground Slam', desc: 'Every 3 seconds it slams the ground, hurting and knocking back every monster around it.' },
  meteorGolem: { name: 'Starfall', desc: 'It crashes down as a meteor where it\'s summoned, then slams the ground every 3 seconds like the other golems.' },
  imp: { name: 'Fire Breath', desc: 'Every 2 seconds it breathes a cone of fire at the monsters in front of it.' },
  magmaSlime: { name: 'Burning Trail', desc: 'It leaves burning patches behind it that hurt the monsters walking through them.' },
  wraith: { name: 'Frost Wail', desc: 'A second after it appears it shrieks, freezing every monster near it for 1.5 seconds.' },
  frostSprite: { name: 'Ice Shards', desc: 'Every 1.5 seconds it fires an ice bolt that shatters into shards, hitting up to 3 more monsters nearby.' },
  harpy: { name: 'Dive Bomb', desc: 'Every 3 seconds it dives onto a monster, hitting it twice as hard and knocking back everything around it.' },
  griffin: { name: 'Snatch', desc: 'Every 3 seconds it snatches a monster and carries it back toward the edge (Guardians are too heavy).' },
  valkyrie: { name: 'Guardian Wings', desc: 'Blocks one blow that would stun her Hunter, as a shield charge does, and is spent doing it.' },
  thunderbird: { name: 'Chain Strike', desc: 'Every strike arcs lightning on to 3 more monsters nearby.' },
  stormTitan: { name: 'Tempest', desc: 'Calls lightning down on a monster near it every second.' },
  cometWisp: { name: 'Final Flare', desc: 'When its time runs out, it streaks into the nearest monster and explodes.' },
  voidWyrm: { name: 'Event Horizon', desc: 'Pulls the monsters around it into its path.' },
  lich: { name: 'Raise Dead', desc: 'Monsters it kills rise as skeletons that fight for you for 4 seconds.' },
  duskmoth: { name: 'Sleep Dust', desc: 'Each strike has a 20% chance to put the monster to sleep for 2 seconds.' },
  kobold: { name: 'Dynamite', desc: 'Each one throws a lit stick of dynamite that blows up a moment later, hitting everything nearby.' },
  iceWolf: { name: 'Frostbite', desc: 'Its bites chill, and every third bite on the same monster freezes it for a second.' },
  shade: { name: 'Shadow Step', desc: 'Every 2.5 seconds it steps through the shadows to another monster, striking everything around where it lands.' },
  puppet: { name: 'Tangled Strings', desc: 'Monsters it strikes are tangled up and slowed by half for 2 seconds.' },
  fireDrake: { name: 'Web Spit', desc: 'Every 3 seconds she spits webbing at a monster, sticking it and every monster around it in place for 1.5 seconds.' },
};

/** Which SUMMON_ABILITIES entry a creature uses: the monster whose art it wears, or its look's monster. */
export function summonAbilityKey(art: EnemyId | undefined, look: string): string | null {
  const key = art ?? ({ wolf: 'wolf', puppet: 'puppet', skeleton: 'skeleton', mushroom: 'toadstool', rock: 'oreGolem' } as Record<string, string>)[look];
  return key && SUMMON_ABILITIES[key] ? key : null;
}

/** The ability of what a piece summons (a tome's creature or a summoning accessory's), if any. */
export function gearSummonAbility(g: GearDef): { name: string; desc: string } | null {
  if (g.effect?.kind === 'summon') {
    const k = summonAbilityKey(g.effect.art, g.effect.look);
    return k ? SUMMON_ABILITIES[k] : null;
  }
  if (g.weaponClass !== 'tome') return null;
  const k = summonAbilityKey(g.summon?.art, g.summon?.look ?? 'wisp');
  return k ? SUMMON_ABILITIES[k] : null;
}

/** A weapon's archetype (undefined for anything that isn't a weapon). */
export function weaponArchetype(def: GearDef): WeaponArchetype | undefined {
  return def.weaponClass ? WEAPON_ARCHETYPES[def.weaponClass][def.archetype ?? 0] : undefined;
}

/**
 * Archetypes and armor stat mixes take turns through the gear, by class (or armor kind) from the earliest tier
 * up: the first of each is the standard, then each variant in turn, so every area has a mix. Weapons with
 * their own tweak (a dagger's 5 stabs, a focus's wave, a staff's bolt count) stay standard: that's their twist.
 */
(() => {
  const byTier = (list: GearDef[]) => list.map((g, i) => ({ g, i })).sort((a, b) => gearTier(a.g) - gearTier(b.g) || a.i - b.i).map((x) => x.g);
  for (const cls of Object.keys(WEAPON_CLASSES) as WeaponClass[]) {
    const list = byTier(GEAR.filter((d) => d.weaponClass === cls && !d.tweak && d.archetype === undefined));
    WEAPON_ARCHETYPES[cls].forEach((a, i) => {
      for (const g of list) if (a.hint?.test(g.name)) g.archetype = i as 0 | 1 | 2;
    });
    // The rest go round in turn, each to whichever archetype has the fewest so far (so named ones don't pile up).
    const count = [0, 1, 2].map((i) => list.filter((g) => g.archetype === i).length);
    let prev = -1;
    for (const g of list) {
      if (g.archetype !== undefined) continue;
      const i = [0, 1, 2].sort((x, y) => count[x] - count[y] || ((x - prev + 2) % 3) - ((y - prev + 2) % 3))[0];
      g.archetype = i as 0 | 1 | 2;
      count[i]++;
      prev = i;
    }
  }
  for (const type of ['shield', 'boots', 'hood'] as MirrorAcc[]) {
    let n = 0;
    for (const g of byTier(GEAR.filter((d) => d.accType === type))) {
      const v = n++ % 3;
      const tier = [gearTier(g), Math.round(gearTier(g))].find((t) => JSON.stringify(g.stats) === JSON.stringify(mirrorStats(type, t)));
      if (v && tier !== undefined) g.stats = mirrorStats(type, tier, v as 1 | 2);
    }
  }
  for (const type of Object.keys(ARMOR_TYPES) as ArmorType[]) {
    let n = 0;
    for (const g of byTier(GEAR.filter((d) => d.armorType === type))) {
      const v = n++ % 3;
      // Only armor still on its kind's standard stats takes a mix (hand-tuned stats stay as written).
      const tier = [gearTier(g), Math.round(gearTier(g))].find((t) => JSON.stringify(g.stats) === JSON.stringify(armorStats(type, t)));
      if (v && tier !== undefined) g.stats = armorStats(type, tier, v as 1 | 2);
    }
  }
})();

/**
 * Gear variants: what built-in effects (`fx`, or a unique) and how many modifier slots a piece of each rarity
 * can have. Each piece gets one of its rarity's variants, picked from its id, so the same item is always the
 * same. Rare gear past the middle of the Rare areas (tier 5 and up) is the first to have built-in effects.
 */
export const GEAR_VARIANTS: Partial<Record<Rarity, Array<{ fx: number | 'unique'; slots: number }>>> = {
  rare: [{ fx: 1, slots: 0 }, { fx: 0, slots: 0 }],
  veryRare: [{ fx: 1, slots: 0 }, { fx: 0, slots: 1 }],
  legendary: [{ fx: 1, slots: 1 }, { fx: 0, slots: 2 }],
  exotic: [{ fx: 0, slots: 2 }, { fx: 1, slots: 1 }, { fx: 1, slots: 2 }],
  relic: [{ fx: 1, slots: 2 }, { fx: 0, slots: 3 }],
  artifact: [{ fx: 2, slots: 3 }, { fx: 'unique', slots: 3 }],
  exalted: [{ fx: 2, slots: 3 }, { fx: 'unique', slots: 3 }],
};
/** Rare gear only has built-in effects from this tier on (the middle of the Rare areas). */
export const BUILT_IN_FROM_TIER = 5;
/** Enchantments too plain to be a piece's built-in effect (it should do something you can see). */
// Lingering reads as a stat bonus (like Amplify), not an ability: Enchant can roll it, but no piece has it built in.
const PLAIN_ENCHANTS: ReadonlySet<EnchantId> = new Set(['potency', 'virulence', 'haste', 'amplify', 'binding', 'lingering']);

/** A piece's seeded random numbers (the same every game), from its id. */
function gearRng(id: string): () => number {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}

/**
 * Shot effects placed by hand on a few pieces (in place of their last drawn built-in effect): ricochet and
 * multishot on ranged weapons, piercing on a wand, besides those the draw itself gives.
 */
const SHOT_BUILT_INS: Partial<Record<string, EnchantId>> = {
  harpyBow: 'shotMultishot', // a flurry of feathers
  voltPistol: 'shotRicochet', // bolts that jump like lightning
  cometWand: 'shotPierce', // comets punch straight through
};

/**
 * Accessories draw their built-in effects from the weapons' too: every spell (cast from the wearer, on attack) and
 * Fireburst (on the wearer's kills). Melee arts and shot effects change the weapon's own swing or shots, so they
 * stay on weapons. (Enchant keeps its own pools: this is only the built-in draw.)
 */
export const accessoryBuiltIn = (d: GearDef, en: EnchantDef): boolean => d.kind === 'accessory' && (en.onAttack?.kind === 'spell' || !!en.onKill || (!!en.melee && en.melee in PHANTOM_ARTS));

/**
 * The phantom arts (Phantom Spear, Phantom Glaive, Spectral Dagger), which accessories can have built in too: on
 * the wearer's attacks they strike as that weapon would, whatever the wearer holds, in its damage type.
 */
export const PHANTOM_ARTS: Partial<Record<MeleeArt, WeaponClass>> = { spear: 'spear', glaive: 'glaive', bigDagger: 'dagger', phantomSword: 'sword', phantomHammer: 'hammer' };


/** The built-in effects a piece can draw (see assignVariants). */
/**
 * Effects added after every piece's built-ins were drawn: kept out of the seeded draws below so no existing piece's
 * built-ins change (they still roll from enchanting and loot). The Eye of Flame goes on the piece PLACED_UNIQUES names.
 */
const LATE_EFFECTS: ReadonlySet<string> = new Set(['eyeOfFlame', 'spellLightningBall', 'spellPoisonSpray']);
/** Unique effects placed on a particular piece instead of drawn. */
const PLACED_UNIQUES: Partial<Record<string, UniqueId>> = { supernovaRifle: 'eyeOfFlame' };

function builtInPool(d: GearDef): EnchantId[] {
  return (Object.keys(ENCHANTS) as EnchantId[]).filter((id) => {
    if (LATE_EFFECTS.has(id)) return false;
    const en = ENCHANTS[id];
    // Banes stay out of the draw (a piece's own bane is its `bane`), which also keeps every built-in as it was.
    return (!en.builtInOnly || en.builtInPool) && !PLAIN_ENCHANTS.has(id) && !en.infuse && !en.bane && (en.fits(d) || accessoryBuiltIn(d, en));
  });
}

/**
 * An Unbound copy's built-in effects: its original's, and one more from the same draw (seeded by its own id, so it's
 * always the same), so even Common gear has one.
 */
function unboundBuiltIns(base: GearDef, id: string): GearDef['builtIn'] {
  const rng = gearRng(id);
  const have = new Set((base.builtIn ?? []).map((b) => b.id));
  const pool = builtInPool(base).filter((e) => !have.has(e));
  if (!pool.length) return base.builtIn;
  const pick = pool[Math.floor(rng() * pool.length)];
  const roll = () => 5 + Math.floor(rng() * 5);
  return [...(base.builtIn ?? []), { id: pick, q: roll(), p: roll() }];
}

/** Gives every piece its variant: its built-in effects and its modifier slots. */
function assignVariants(): void {
  for (const d of GEAR) {
    const variants = GEAR_VARIANTS[d.rarity];
    d.slots = 0;
    if (!variants || d.starter) continue;
    const rng = gearRng(d.id);
    // A piece with an ability of its own (armor's Thorns, a Puppeteer's Doll) already has one built-in effect.
    const own = d.effect ? 1 : 0;
    const eligible = d.rarity !== 'rare' || gearTier(d) >= BUILT_IN_FROM_TIER;
    // A hand-made special (the Elemental Cataclysm) is always a unique piece, with the unique of its own name.
    const options = d.special ? variants.filter((v) => v.fx === 'unique') : variants.filter((v) => (own ? v.fx === 'unique' || v.fx >= 1 : true) && (eligible || v.fx === 0));
    if (!options.length) continue;
    const v = options[Math.floor(rng() * options.length)];
    d.slots = v.slots;
    const pool = builtInPool(d);
    const pick = <T,>(ids: T[]) => ids.splice(Math.floor(rng() * ids.length), 1)[0];
    const roll = () => 5 + Math.floor(rng() * 5); // a good roll: 5–9 of 10
    const builtIn: Array<{ id: EnchantId; q: number; p: number }> = [];
    if (v.fx === 'unique') {
      const uniques = (Object.keys(UNIQUE_EFFECTS) as UniqueId[]).filter((u) => UNIQUE_EFFECTS[u].rarity === d.rarity && !LATE_EFFECTS.has(u));
      const named = uniques.find((u) => UNIQUE_EFFECTS[u].name === d.name);
      const drawn = named ?? pick(uniques);
      builtIn.push({ id: PLACED_UNIQUES[d.id] ?? drawn, q: MOD_QUALITY_STEPS, p: roll() });
    } else for (let i = own; i < v.fx && pool.length; i++) builtIn.push({ id: pick(pool), q: roll(), p: roll() });
    const placed = SHOT_BUILT_INS[d.id];
    if (placed && v.fx !== 'unique' && builtIn.length > own && !builtIn.some((b) => b.id === placed)) builtIn[builtIn.length - 1] = { id: placed, q: roll(), p: roll() };
    if (builtIn.length) d.builtIn = builtIn;
  }
}
assignVariants();
for (const [t, ids] of Object.entries(TRINKETS) as Array<[TrinketType, string[]]>) for (const id of ids) byId(GEAR, id).trinket = t;
for (const [id, v] of Object.entries(GOLDEN_LENSES)) byId(GEAR, id).golden = v;

// ---- Armor and accessory stats: one table for every area ----
/**
 * Armor and accessories at 5★ are their 1★ × their area's star multiplier (the stars between in even steps): ×2 in
 * the first areas, easing to ×1.5 from the Venom Caverns on, so high numbers don't double. Each area's 1★ is about the
 * last area's 3.5★: new gear is a step up on well-upgraded old gear, and old 5★ gear carries you until it's found.
 */
export const AREA_STAR_MULT: number[] = [2, 2, 2, 1.85, 1.7, 1.6, 1.5, 1.5, 1.5, 1.5, 1.5, 1.5];
/**
 * What a stat-only accessory is worth at 1★ in each area, as damage (0.1 = +10%); past the Void Rift (the Unbound
 * areas) each step ×UNBOUND_WORTH_STEP. Pieces deeper into an area sit a little toward the next area's.
 */
export const AREA_WORTH: number[] = [0.1, 0.15, 0.25, 0.4, 0.6, 0.85, 1.15, 1.5, 2, 2.6, 3.4, 4.5];
export const UNBOUND_WORTH_STEP = 1.3;
/** Damage-type stats, per 1% of damage they're worth: narrower ones give more (crit damage only counts on crits). */
export const WORTH_RATE: Partial<Record<GearStat, number>> = { damage: 1, bowDamage: 1.25, gunDamage: 1.25, meleeDamage: 1.25, magicDamage: 1.25, abilityPower: 1.25, duration: 1.5, critDamage: 2 };
/** A bane (damage against one kind of monster) and a type bonus (one damage type), per 1% of damage. */
export const BANE_RATE = 2.5;
export const TYPE_BONUS_RATE = 1.5;
/**
 * Stats that are capped or multiply each other don't grow with damage: a stat-only accessory's 1★ value in the
 * Wandering Woods and in the Void Rift, in a straight line between (and on past, for the Unbound areas).
 */
export const STAT_SCALE: Partial<Record<GearStat, [number, number]>> = {
  rate: [0.1, 0.4], crit: [0.03, 0.12], stun: [0.15, 0.4], cooldown: [0.03, 0.12], radius: [0.1, 0.35], range: [8, 40],
  gold: [0.2, 1.5], drops: [0.2, 1.5], statusChance: [0.02, 0.08], knockback: [0.25, 0.8], flurry: [0.04, 0.1],
};
/** Light armor's Flurry at 1★ (Woods, Rift): its own ability, on top of its stats. */
export const FLURRY_CHANCE: [number, number] = [0.05, 0.12];
/**
 * Robes' own ability, Rally: now and then one of the wearer's attacks, gear abilities or specials is empowered, hitting for
 * `rally` more (the stat, by rarity, RALLY_BONUS, growing with stars like any stat) with a golden glow. Each attack or
 * ability or special rolls RALLY_CHANCE, plus RALLY_STEP for every one since the last Rally, so it comes every few (RALLY_RATE).
 */
export const RALLY_CHANCE = 0.05;
export const RALLY_STEP = 0.05;
export const RALLY_BONUS: Record<Rarity, number> = { common: 0.08, uncommon: 0.1, rare: 0.12, veryRare: 0.14, legendary: 0.16, exotic: 0.18, relic: 0.2, artifact: 0.22, exalted: 0.25 };
/** The share of attacks that Rally, on average (one in about 5.2). */
export const RALLY_RATE = (() => {
  let left = 1;
  let mean = 0;
  for (let k = 1; left > 1e-9; k++) {
    const p = Math.min(1, RALLY_CHANCE + RALLY_STEP * (k - 1));
    mean += k * left * p;
    left *= 1 - p;
  }
  return 1 / mean;
})();
/** Armor's stats are this share of an accessory's: its ability (Pulse, Thorns and shield charges, Flurry) is the rest. */
export const ARMOR_SHARE = 0.5;
/**
 * Each ability and modifier slot a piece has past what its rarity usually has costs it this share of its stats,
 * and each it's short of gains it (a stat-only accessory hits harder than one that summons, at the same rarity).
 */
export const EXTRA_STEP = 0.3;

/**
 * The Unbound Woods' worth against the Void Rift's: enough that every Unbound Woods piece, Commons included, has more
 * stats than the Void Rift's Exalted pieces of its kind (they have fewer abilities and slots than an Exalted's usual,
 * so the table gives them more of it), then ×UNBOUND_WORTH_STEP an area.
 */
export const UNBOUND_WORTH_ENTRY = 2.5;
const areaWorth = (i: number): number =>
  i < AREA_WORTH.length ? AREA_WORTH[Math.max(0, i)] : AREA_WORTH[AREA_WORTH.length - 1] * UNBOUND_WORTH_ENTRY * UNBOUND_WORTH_STEP ** (i - AREA_WORTH.length);
/** The table's place for a (fractional) tier: its area, plus half the way toward the next for how deep into it. */
const tierPlace = (tier: number): number => {
  const a = Math.max(1, Math.floor(tier));
  return a + 0.5 * Math.min(0.99, Math.max(0, tier - a));
};
/** A stat-only accessory's worth at 1★ at a tier. */
export function worthAt(tier: number): number {
  const t = tierPlace(tier);
  const a = Math.floor(t);
  const lo = areaWorth(a - 1);
  // The Void Rift's deepest pieces lean toward an ordinary next step, not the Unbound Woods' jump.
  const hi = a === AREA_WORTH.length ? lo * UNBOUND_WORTH_STEP : areaWorth(a);
  return lo * (hi / lo) ** (t - a);
}
/** A capped stat's 1★ value on a stat-only accessory at a tier. */
export function scaleAt(stat: GearStat, tier: number, scale = STAT_SCALE[stat]): number {
  if (!scale) return 0;
  const line = (p: number) => scale[0] + ((scale[1] - scale[0]) * (p - 1)) / 11;
  const p = tierPlace(tier);
  // Past the Void Rift's deepest pieces (Unbound gear), only UNBOUND_SCALE_GROWTH more an area: they're capped or
  // multiply each other, so a straight line on would soon max them out.
  return p <= SCALE_LINE_END ? line(p) : line(SCALE_LINE_END) * (1 + UNBOUND_SCALE_GROWTH * (p - SCALE_LINE_END));
}
const SCALE_LINE_END = 12.5;
/** How much more of a capped stat (STAT_SCALE) each Unbound area's gear has than the last's. */
export const UNBOUND_SCALE_GROWTH = 0.03;
/** A non-weapon piece's power at a star count, as a multiple of its 1★ (5★ = its area's star multiplier). */
export function gearStarPower(def: GearDef, stars: number): number {
  const s = Math.max(0, Math.min(MAX_EFFECTIVE_STARS, stars));
  if (!s) return 0;
  if (def.weaponClass) return GEAR_STAR_POWER[s];
  const mult = AREA_STAR_MULT[Math.min(AREA_STAR_MULT.length, Math.max(1, Math.floor(gearTier(def)))) - 1];
  return 1 + ((s - 1) * (mult - 1)) / 4;
}

/** How many abilities and modifier slots a piece has (an armor's own ability isn't counted: ARMOR_SHARE covers it). */
const gearExtras = (d: GearDef): number => (d.effect ? 1 : 0) + (d.builtIn?.length ?? 0) + (d.slots ?? 0);
/** What each rarity's pieces usually have (the average of its variants). */
const RARITY_EXTRAS: Partial<Record<Rarity, number>> = Object.fromEntries(
  Object.entries(GEAR_VARIANTS).map(([r, vs]) => [r, vs!.reduce((sum, v) => sum + (v.fx === 'unique' ? 1 : v.fx) + v.slots, 0) / vs!.length]),
);
/** The share of the table a piece's stats get: armor's half, more for fewer abilities and slots than its rarity's usual. */
export function statShare(d: GearDef): number {
  const kind = d.kind === 'armor' ? ARMOR_SHARE : 1;
  // An Unbound copy's extra built-in effect is a bonus: it keeps its original's share.
  const src = d.unboundOf ? gearDef(d.unboundOf) : d;
  return kind * Math.min(1.6, Math.max(0.5, 1 + EXTRA_STEP * ((RARITY_EXTRAS[src.rarity] ?? 0) - gearExtras(src))));
}

/**
 * What each stat on a piece weighed in the old hand-made numbers (how much of it made a full stat), so a piece keeps
 * its mix: the Soulforged Crown stays half damage, half crit damage.
 */
const OLD_UNIT: Partial<Record<GearStat | 'bane' | 'typeBonus', number>> = {
  damage: 1, critDamage: 1, rate: 0.82, crit: 0.37, stun: 0.7, radius: 1.3, range: 170, gold: 2.7, drops: 2.5, cooldown: 0.25,
  duration: 1, abilityPower: 1.35, statusChance: 0.17, bowDamage: 1.25, gunDamage: 1.25, meleeDamage: 1.25, magicDamage: 1.25,
  knockback: 2, flurry: 0.4, bane: 0.75, typeBonus: 1,
};
type Mix = Partial<Record<GearStat | 'bane' | 'typeBonus', number>>;
/**
 * Armor mixes, as shares of its stats (they take turns through each kind's pieces). Light: attack speed, with crit,
 * damage, crit damage or status. Heavy: shorter stuns, with damage, knockback or reach. Robe: damage, with area,
 * ability power or cooldowns.
 */
export const ARMOR_MIXES: Record<ArmorType, Mix[]> = {
  light: [{ rate: 0.7, damage: 0.3 }, { rate: 0.6, crit: 0.4 }, { rate: 0.6, critDamage: 0.4 }, { rate: 0.6, statusChance: 0.2, duration: 0.2 }],
  heavy: [{ stun: 0.6, damage: 0.4 }, { stun: 0.6, knockback: 0.4 }, { stun: 0.6, range: 0.4 }],
  robe: [{ damage: 0.6, radius: 0.4 }, { damage: 0.5, abilityPower: 0.5 }, { damage: 0.5, cooldown: 0.5 }],
};
/** A piece's stats (and bane / type bonus) at a tier, from its mix and its share of the table. */
function statsFromMix(d: GearDef, mix: Mix, tier: number): { stats: GearDef['stats']; bane?: number; typeBonus?: number } {
  const total = Object.values(mix).reduce((a, b) => a + b!, 0) || 1;
  // Guardian gear: all the way to the end of its area, and GUARDIAN_EDGE more.
  const edge = isGuardianGear(d) ? GUARDIAN_EDGE : 1;
  const at = edge > 1 ? Math.max(tier, Math.floor(tier) + 0.9) : tier;
  const share = statShare(d) * edge;
  const worth = worthAt(at);
  const stats: GearDef['stats'] = {};
  let bane: number | undefined;
  let typeBonus: number | undefined;
  for (const [k, w] of Object.entries(mix) as Array<[keyof Mix, number]>) {
    const part = (w / total) * share;
    if (k === 'bane') bane = Math.round(worth * part * BANE_RATE * 1000) / 1000;
    else if (k === 'typeBonus') typeBonus = Math.round(worth * part * TYPE_BONUS_RATE * 1000) / 1000;
    else {
      const v = k in WORTH_RATE ? worth * part * WORTH_RATE[k]! : scaleAt(k, at) * part;
      stats[k] = k === 'range' ? Math.round(v * 10) / 10 : Math.round(v * 1000) / 1000;
    }
  }
  if (d.stats.guard) stats.guard = d.stats.guard;
  return { stats, bane, typeBonus };
}
/** A piece's mix from its hand-made numbers (or its armor kind's turn). */
function mixOf(d: GearDef, armorTurn?: number): Mix {
  if (d.armorType && armorTurn !== undefined) return ARMOR_MIXES[d.armorType][armorTurn % ARMOR_MIXES[d.armorType].length];
  const mix: Mix = {};
  for (const [k, v] of Object.entries(d.stats) as [GearStat, number][]) if (k !== 'guard' && k !== 'pierce' && v > 0 && OLD_UNIT[k]) mix[k] = v / OLD_UNIT[k]!;
  if (d.bane) mix.bane = d.bane.bonus / OLD_UNIT.bane!;
  if (d.typeBonus) mix.typeBonus = d.typeBonus.bonus / OLD_UNIT.typeBonus!;
  return mix;
}
/**
 * Knockback on the melee and heavy side: Gauntlets whose second stat was shorter stuns, Shields that had stun and
 * attack speed (their attack speed), and the heavier metal Helms (their second stat) trade it for knockback, at
 * the same share of the piece. It only pushes harder for melee weapons (they're the ones that knock monsters back).
 */
const KNOCK_HELMS = new Set(['hornedHelm', 'cobaltHelm', 'starHelm', 'voidHelm']);
function knockSwap(d: GearDef, mix: Mix): Mix {
  const swap = (from: keyof Mix) => {
    if (!mix[from]) return mix;
    const out: Mix = { ...mix, knockback: mix[from] };
    delete out[from];
    return out;
  };
  if (d.accType === 'gauntlet') return swap('stun');
  if (d.accType === 'shield' && mix.stun && mix.rate) return swap('rate');
  if (KNOCK_HELMS.has(d.id)) {
    const second = (Object.keys(mix) as Array<keyof Mix>).find((k) => k !== 'stun');
    return second ? swap(second) : mix;
  }
  return mix;
}
/** Every armor and accessory's stats at a tier from the table (also used for Unbound copies). */
export function rebuildGearStats(d: GearDef, mix: Mix, tier: number): void {
  const { stats, bane, typeBonus } = statsFromMix(d, mix, tier);
  // Light armor's own ability: Flurry, outside its share.
  if (d.armorType === 'light') stats.flurry = Math.round(scaleAt('flurry', tier, FLURRY_CHANCE) * 1000) / 1000;
  // A Robe's own ability: Rally, outside its share too.
  if (d.armorType === 'robe') stats.rally = RALLY_BONUS[d.rarity];
  d.stats = stats;
  if (d.bane && bane !== undefined) d.bane = { ...d.bane, bonus: bane };
  if (d.typeBonus && typeBonus !== undefined) d.typeBonus = { ...d.typeBonus, bonus: typeBonus };
  // Potions: three times a stat-only piece's value of their stat, for their duration.
  if (d.effect?.kind === 'potion') {
    const st = d.effect.stat;
    const edge = isGuardianGear(d) ? GUARDIAN_EDGE : 1;
    const v = 3 * edge * (st in WORTH_RATE ? worthAt(tier) * WORTH_RATE[st]! : scaleAt(st, tier));
    d.effect = { ...d.effect, value: st === 'range' ? Math.round(v) : Math.round(v * 1000) / 1000 };
  }
}
/** The mixes the catalog's armor and accessories were given (kept for their Unbound copies). */
const GEAR_MIX = new Map<string, Mix>();
(() => {
  const turns: Partial<Record<ArmorType, number>> = {};
  const byTier = GEAR.map((g, i) => ({ g, i })).sort((a, b) => gearTier(a.g) - gearTier(b.g) || a.i - b.i).map((x) => x.g);
  for (const d of byTier) {
    if (d.weaponClass || d.starter || WEAPON_KINDS.includes(d.kind)) continue;
    const tier = gearTier(d);
    const area = Math.min(AREAS.length, Math.max(1, Math.floor(tier)));
    // Armor's own ability: all Heavy armor has Thorns (a piece that had one keeps its element). Robes Rally instead (a
    // stat, rebuildGearStats); the few with a pulse of their own (the Ember Robe) keep it as their built-in ability.
    if (d.armorType === 'heavy') {
      const own = d.effect && (d.effect.kind === 'pulse' || d.effect.kind === 'thorns') ? d.effect : undefined;
      if (own) delete d.effect;
      const base = Math.round(tierHitAt(tier) * (isGuardianGear(d) ? GUARDIAN_EDGE : 1) * 10) / 10;
      const damageType = own && 'damageType' in own ? own.damageType : AREA_ELEMENT[area - 1];
      d.identity = { kind: 'thorns', base, damageType };
    }
    // Guardian gear's other abilities hit that much harder too.
    if (isGuardianGear(d) && d.effect && 'base' in d.effect) d.effect = { ...d.effect, base: Math.round(d.effect.base * GUARDIAN_EDGE * 10) / 10 } as GearEffect;
    // Dodging grows with stars now: its 1★ chance a little lower than it was.
    if (d.effect?.kind === 'evade') d.effect = { ...d.effect, chance: Math.round(d.effect.chance * 0.75 * 1000) / 1000 };
    const turn = d.armorType ? (turns[d.armorType] = (turns[d.armorType] ?? -1) + 1) : undefined;
    const mix = knockSwap(d, mixOf(d, turn));
    GEAR_MIX.set(d.id, mix);
    rebuildGearStats(d, mix, tier);
  }
})();
/** A piece's mix (for its Unbound copy). */
export const gearMix = (id: string): Mix | undefined => GEAR_MIX.get(id);

/** A piece's modifier slots. */
export const modSlotCount = (def: GearDef): number => def.slots ?? MOD_SLOTS[def.rarity];

export const gearDef = (id: GearId): GearDef => (isUnboundId(id) ? unboundGearDef(id as UnboundGearId) : byId(GEAR, id));

/** The Special damage type's look (weapons with `special`: they change elements, or deal too many to list). */
export const SPECIAL_TYPE = { name: 'Special', icon: '✴️', color: '#ffd84a' };

/** Every damage type a piece deals (none for armor and accessories). */
export const gearTypes = (def: GearDef): DamageType[] => (def.damageType ? [def.damageType,...(def.extraTypes ?? [])] : []);

/** Colour of a gear piece's rarity. */
export const gearColor = (id: GearId): string => RARITIES[gearDef(id).rarity].color;

/** A piece's stats at a star count. */
export function gearStats(def: GearDef, stars: number): Partial<Record<GearStat, number>> {
  const out: Partial<Record<GearStat, number>> = {};
  const st = Math.max(0, Math.min(MAX_EFFECTIVE_STARS, stars));
  // Shield charges grow slowly with stars (a 5★ piece has twice its 1★ charges); everything else by gearStarPower.
  const power = gearStarPower(def, st);
  for (const [k, v] of Object.entries(def.stats) as [GearStat, number][]) out[k] = v * (k === 'guard' ? GUARD_STAR_POWER[st] : power);
  return out;
}

/** Shield charges at each star, as a multiple of 1★. */
export const GUARD_STAR_POWER = [0, 1, 1.25, 1.5, 1.75, 2, 2.25];

/** A piece's stats at its stars, plus its armor kind's fixed penalty. */
export function gearTotals(def: GearDef, stars: number): Partial<Record<GearStat, number>> {
  const out = gearStats(def, stars);
  if (def.armorType) for (const [k, v] of Object.entries(ARMOR_TYPES[def.armorType].penalty) as [GearStat, number][]) out[k] = (out[k] ?? 0) + v;
  return out;
}

export function describeGear(stats: Partial<Record<GearStat, number>>): string {
  return (Object.entries(stats) as [GearStat, number][])
   .filter(([k, v]) => (k === 'guard' || k === 'pierce' ? Math.floor(v) >= 1 : v !== 0))
   .map(([k, v]) => (v < 0 ? GEAR_STATS[k](-v).replace(/^\+/, '−') : GEAR_STATS[k](v)))
   .join(', ');
}

/** The type of creature a tome summons. */
export const tomeSummonType = (def: GearDef): SummonType => def.summonType ?? (def.summon?.look === 'wolf' ? 'beast' : 'spirit');

/** A gear effect in words, with its damage at a star count (before the wearer's bonuses). */
export function describeEffect(e: GearEffect, stars: number, def?: GearDef): string {
  const dmg = 'base' in e ? `${fmtNum(effectBase(e, stars, def))} ${DAMAGE_TYPES[e.damageType].name}` : '';
  switch (e.kind) {
    case 'thorns':
      return `${txt('game.describeEffect.thornsMonstersThatReach', { dmg })}`;
    case 'block':
      return `${txt('game.describeEffect.shieldBurstEachBlock', { dmg })}`;
    case 'evade':
      return `${txt('game.describeEffect.evasionChanceToSlip', { v: Math.round(effectChance(e, stars, def) * 100) })}`;
    case 'pulse':
      return `${txt('game.describeEffect.pulseEverySecondsA', { cooldown: e.cooldown, dmg })}`;
    case 'summon':
      return `${txt('game.describeEffect.everySecondsSummonsS', { cooldown: e.cooldown, count: e.count, name: plural(e.name), v: SUMMON_TYPES[e.type].icon, v2: SUMMON_TYPES[e.type].name, duration: e.duration, v3: SUMMON_TYPES[e.type].verb, dmg })}`;
    case 'wave':
      return `${txt('game.describeEffect.waveMeleeAttacksHave', { v: Math.round(e.chance * 100), dmg })}`;
    case 'strike':
      return `${txt('game.describeEffect.lightningStrikeEverySeconds', { cooldown: e.cooldown, targets: e.targets, dmg })}`;
    case 'chill':
      return txt('game.describeEffect.chillAuraMonstersNear');
    case 'spell':
      return `${txt('game.describeEffect.damage', { v: SPELLS[e.spell].name, v2: SPELLS[e.spell].desc, dmg })}`;
    case 'unique':
      return `${txt('game.describeEffect.everySecondsDamage', { v: UNIQUE_EFFECTS[e.id].name, cooldown: e.cooldown, v2: UNIQUE_EFFECTS[e.id].desc, dmg })}`;
    case 'potion':
      return `${txt('game.describeEffect.potionEverySecondsGain', { cooldown: e.cooldown, v: GEAR_STATS[e.stat](potionValue(e, stars, def)), duration: e.duration })}`;
  }
}

/** A potion's boost at a piece's stars: it grows with stars like the piece's stats (gearStarPower). */
export const potionValue = (e: Extract<GearEffect, { kind: 'potion' }>, stars: number, def?: GearDef): number => e.value * (def ? gearStarPower(def, Math.max(1, stars)) : GEAR_STAR_POWER[Math.max(1, Math.min(MAX_EFFECTIVE_STARS, stars))]);

/**
 * The spell a staff casts after its bolts: one of its type's (TYPE_SPELLS), taking turns between that type's
 * staffs by tier so neighbouring staffs of one element cast different spells. None for Physical staffs.
 */
export function staffSpell(def: GearDef): SpellId | null {
  if (def.weaponClass !== 'staff' || !def.damageType) return null;
  const spells = TYPE_SPELLS[def.damageType];
  if (!spells.length) return null;
  const peers = GEAR.filter((d) => d.weaponClass === 'staff' && d.damageType === def.damageType).sort((a, b) => (a.tier ?? 0) - (b.tier ?? 0));
  return spells[Math.max(0, peers.indexOf(def)) % spells.length];
}

/** Compact number for item cards (no formatter import here). */
function fmtNum(n: number): string {
  return n >= 100 ? String(Math.round(n)) : String(Math.round(n * 10) / 10);
}

/**
 * The step whose price a star costs (0 = crafting): two thirds of the way (geometrically) through the steps
 * it covers. Its power arrives in one go, so pricing it below the top step keeps the pace about where paying
 * step by step had it (the top step made it slower, the middle one faster).
 */
function starStep(from: number, to: number): number {
  return from === 0 ? 0 : Math.max(from, Math.round(from ** (1 / 3) * to ** (2 / 3)) - 1);
}

/**
 * Upgrading gear takes grinding, each star harder than the last: a star costs its recipe × STAR_STEPS (3× the star
 * before) × its area's STAR_COST_AREA, set so that taking a piece from 1★ to 5★ takes about a day of what its
 * area's most plentiful material drops (later areas pay out far more, so their stars cost far more). Each material
 * is scaled by how plentiful it is in its own area (materialAbundance), so a piece of rare drops takes about as
 * long as one of common drops. A Guardian's spoils (isSpoils) go by wins instead: SPOILS_STEPS.
 */
export const STAR_STEPS = [3, 9, 27, 81];
// The Ember Mines ×2.5 (10 → 25), the Ascendant Steps and the Void Rift ×1.5: on the paced full-game run 60% of the
// Mines' pieces went from crafted straight to 5★ (its materials pile up over a long stay), as did a fifth of the
// Rift's and a quarter of the Steps'; elsewhere a piece takes one to eight days to reach 5★.
export const STAR_COST_AREA = [1.1, 1.1, 5.7, 8.3, 8.3, 25, 18, 25, 38, 40, 50, 78];
/** Unbound gear's star costs carry on from this (the Void Rift's before its ×1.5), ×UNBOUND_STAR_COST_STEP a tier. */
export const UNBOUND_STAR_COST_BASE = 52;
/** Past the Void Rift (Unbound gear): each area's stars cost this much more than the last's. */
export const UNBOUND_STAR_COST_STEP = 1.2;
/**
 * A star's Guardian spoils, as a multiple of the recipe's: a win brings BOSS_MATERIAL_DROP of them whatever your drop
 * bonuses are, so these stay small. A piece made with 2 takes 32 in all to reach 5★ (about 3 wins), one with 3 takes 48
 * (about 5). They were 172 and 257: 17 to 26 wins for every piece.
 */
export const SPOILS_STEPS = [1, 2, 4, 8];
let MATERIAL_ABUNDANCE: Map<MaterialId, number> | null = null;
/**
 * How plentiful a material is in its own area, against that area's most plentiful (1): the monsters that drop it,
 * weighed by how many come (spawn rate × pack size) and its share of their drop chance. Undefined for materials no
 * monster drops.
 */
export function materialAbundance(m: MaterialId): number | undefined {
  if (!MATERIAL_ABUNDANCE) {
    MATERIAL_ABUNDANCE = new Map();
    for (const a of AREAS) {
      const here = new Map<MaterialId, number>();
      for (const e of areaEnemies(a.id)) {
        const w = e.spawn * (e.pack[0] + e.pack[1]) / 2;
        here.set(e.material, (here.get(e.material) ?? 0) + w);
        for (const d of enemyExtraDrops(e)) here.set(d.material, (here.get(d.material) ?? 0) + w * d.share);
      }
      const top = Math.max(...here.values());
      // (To the 1.5 power: the monsters with rarer drops are unlocked later in the area, so they're about for less of it.)
      for (const [mat, v] of here) if (!MATERIAL_ABUNDANCE.has(mat)) MATERIAL_ABUNDANCE.set(mat, (v / top) ** 1.5);
    }
  }
  return MATERIAL_ABUNDANCE.get((isUnboundId(m) ? unboundBase(m) : m) as MaterialId);
}
/** A piece's star-cost scale from its area (Unbound gear carries on past the Void Rift). */
export function starCostArea(def: GearDef): number {
  const a = costArea(def);
  return a <= STAR_COST_AREA.length ? STAR_COST_AREA[a - 1] : UNBOUND_STAR_COST_BASE * UNBOUND_STAR_COST_STEP ** (a - STAR_COST_AREA.length);
}
/**
 * How much more an Unbound piece costs than its original (crafting, stars, Refine and Enchant), in materials and in
 * gold, so upgrading and modifying it takes about as long as its original did in the first run once a player owns the
 * first drop-rate node past its Unbound area: ×the drop and spawn (for gold: gold and spawn) bonuses out to there (the
 * Regression Tree out to the outer ring, then the Unbound ring through that node), and for gold ×how much richer the
 * Unbound area pays than the original. Until that node is bought, a newly reached area's gear comes up slowly.
 */
const unboundCostCache = new Map<number, { mats: number; gold: number; richer: number }>();
export function unboundCostMult(def: GearDef): { mats: number; gold: number; richer: number } {
  const orig = def.unboundOf ? gearDef(def.unboundOf) : def;
  const i = Math.max(1, Math.min(UNBOUND_ORDER.length, Math.floor(gearTier(orig)))) - 1;
  let c = unboundCostCache.get(i);
  if (!c) {
    const owned = REGRESSION_TREE.filter((n) => n.ring <= 3);
    const ring = REGRESSION_TREE.filter((n) => n.ring > 3);
    // Through the first drop-rate node after the area (Deep Recall, or the Rift's Perfect Recall): until it's bought,
    // a newly reached area's upgrades come slowly; with it, at the first run's pace.
    const at = ring.findIndex((n) => n.id === `unbound-${UNBOUND_ORDER[i]}`);
    const next = ring.findIndex((n, k) => k > at && (n.mult?.drops ?? 1) > 1);
    owned.push(...ring.slice(0, next < 0 ? ring.length : next + 1));
    const prod = (k: RegKind) => owned.reduce((m, n) => m * (n.mult?.[k] ?? 1), 1);
    const area = UNBOUND_ORDER[i];
    const richer = unboundAreaDef(area).gold / areaDef(area).gold;
    unboundCostCache.set(i, (c = { mats: prod('drops') * prod('spawn'), gold: prod('gold') * prod('spawn') * richer, richer }));
  }
  return c;
}

/**
 * Materials to go from `stars` to `stars + 1` (0 = crafting it). An Unbound piece: its original's, ×unboundCostMult,
 * but for its Guardian's spoils (an Unbound Guardian drops as many as the original did).
 */
export function gearCost(def: GearDef, stars: number): Partial<Record<MaterialId, number>> {
  if (def.unboundOf) {
    const k = unboundCostMult(def).mats;
    const out: Partial<Record<MaterialId, number>> = {};
    for (const [m, n] of Object.entries(gearCost(gearDef(def.unboundOf), stars)) as [MaterialId, number][]) out[isUnboundId(m) ? m : unboundId(m as BaseMaterialId)] = isSpoils(m) ? n : Math.ceil(n * k);
    return out;
  }
  if (stars <= 0) return { ...def.recipe };
  const step = STAR_STEPS[Math.min(STAR_STEPS.length, stars) - 1];
  const area = starCostArea(def);
  const out: Partial<Record<MaterialId, number>> = {};
  for (const [m, n] of Object.entries(def.recipe) as [MaterialId, number][]) {
    const rel = materialAbundance(m);
    out[m] = isSpoils(m) ? n * SPOILS_STEPS[Math.min(SPOILS_STEPS.length, stars) - 1] : Math.max(1, Math.ceil(n * step * area * Math.max(0.01, rel ?? 1)));
  }
  return out;
}

/** The cost of steps `from` … `to − 1` of a recipe whose step `l` costs `recipe × growth^l`. */
export function stepsCost(recipe: Partial<Record<MaterialId, number>>, growth: number, from: number, to: number): Partial<Record<MaterialId, number>> {
  const cost: Partial<Record<MaterialId, number>> = {};
  for (const [m, n] of Object.entries(recipe) as [MaterialId, number][]) {
    let sum = 0;
    for (let l = from; l < to; l++) sum += Math.ceil(n * growth ** l);
    cost[m] = sum;
  }
  return cost;
}

// ---- Upgrades: crafted from materials, permanent, for the whole camp (spawns, drops, gold, an area, offline time) ----
/** The areas with a Totem: all but the Void Rift, always the best of its kind (there's nothing to raise it to). */
export type TotemArea = Exclude<AreaId, 'rift'>;
export type ItemId =
  | 'pixiePotion'
  | 'bonePotion'
  | 'lichPotion'
  | 'watcherPotion'
  | 'demonPotion'
  | 'venomPotion'
  | 'glacialPotion'
  | 'skyPotion'
  | 'stormPotion'
  | 'starPotion'
  | 'timeRelease'
  | 'forestElixir'
  | 'gladeElixir'
  | 'graveyardElixir'
  | 'cryptElixir'
  | 'depthsElixir'
  | 'cavesElixir'
  | 'minesElixir'
  | 'peaksElixir'
  | 'cliffsElixir'
  | 'fortressElixir'
  | 'meteorsElixir'
  | 'riftElixir'
  | `${TotemArea}Totem`
  | `u_${TotemArea}Totem`;

/**
 * The least chance an attuned weapon's hits have of bringing its new type's status effect (Burn, Chill...): a weapon with a
 * status chance of its own keeps that if it's higher.
 */
export const ATTUNE_PROC = 0.1;
/** Whether a weapon can be attuned: any but the specials, whose damage types are what they are. */
export const attunable = (def: GearDef): boolean => !!def.weaponClass && !def.special && !def.perShot;
const ATTUNED_DEFS = new Map<string, GearDef>();
/**
 * A piece as it is: its gear's own definition, or for an attuned weapon that of its new type: all its damage is that type's
 * (an infusion still splits it, as it would any weapon's), and its name says so ("Burning Longbow").
 */
export function pieceDef(it: { base: GearId; attuned?: DamageType }): GearDef {
  const d = gearDef(it.base);
  if (!it.attuned || !attunable(d)) return d;
  const key = `${it.base}:${it.attuned}`;
  let as = ATTUNED_DEFS.get(key);
  if (!as) {
    const type = it.attuned;
    as = { ...d, damageType: type, proc: Math.max(d.proc ?? 0, ATTUNE_PROC) };
    // (Looked up each time: names follow the language.)
    Object.defineProperty(as, 'name', { enumerable: true, get: () => txt(`game.attunedName.${type}`, { weapon: d.name }) });
    ATTUNED_DEFS.set(key, as);
  }
  return as;
}

export interface ItemDef {
  id: ItemId;
  name: string;
  icon: string;
  rarity: Rarity;
  /**
   * Its strength at 5★, in steps (1★ is 1 step). Uncommon Upgrades stop at 15, since rarer gear
   * and Upgrades take over from there. The stars between are spread out geometrically.
   */
  maxLevel: number;
  recipe: Partial<Record<MaterialId, number>>;
  /** Material cost multiplier per step already owned. */
  growth: number;
  /** Materials for each star (index 0 = crafting it), instead of `recipe` × `growth` per step. */
  starCosts?: Partial<Record<MaterialId, number>>[];
  /** Crafted once, no stars (an Energy Potion): done at 1★. */
  once?: boolean;
  /** Its pixel icon (a key into public/icons), drawn instead of the emoji. */
  sprite?: string;
  /** A line of story, shown above what it does. */
  flavor?: string;
  /** What it does at a strength (in steps; see itemLevel). */
  describe: (level: number) => string;
  /** Offered (and craftable) only with the Regression node that has this switch. */
  needsFlag?: 'potionPotion';
  /** A Totem: the older area it raises to the health and gold of the best area of its kind, original or Unbound (Game.areaBoost). */
  raises?: TotemArea;
  /** An Unbound area's Totem: the original it copies. */
  unboundOf?: ItemId;
}

/**
 * A Totem's charge, in seconds of standing: what each Guardian Challenge won in its area adds once it's crafted, and
 * the most it holds. (A challenge costs 1 energy in the first four areas, then 2 and 3. Guardian materials alone wouldn't
 * send anyone back to fight one: an area's most evolved monsters drop them too.)
 */
export const TOTEM_WIN_SEC = 4 * 3600;
export const TOTEM_MAX_SEC = 12 * 3600;

/** An area's Totem: its original's, or its Unbound self's (none for the Void Rift). */
export const totemId = (area: AreaId, unbound = false): ItemId | null => (area === 'rift' ? null : unbound ? `u_${area}Totem` : `${area}Totem`);

/** The most of one Attunement you can hold. */
export const MAX_ATTUNEMENTS = 99;
/**
 * An Attunement: one for each damage type. Crafted (from the drops of the first area whose swarm holds its element, once that
 * swarm is open), then finished by harnessing the element: surviving a swarm that holds it (see AREA_SWARMS). Then it's used
 * up on one weapon, which takes on its type in place of its own (see pieceDef).
 */
export interface AttunementDef {
  id: `${DamageType}Attunement`;
  attunes: DamageType;
  name: string;
  icon: string;
  sprite: string;
  rarity: Rarity;
  recipe: Partial<Record<BaseMaterialId, number>>;
}
const attunement = (attunes: DamageType, name: string, sprite: string, rarity: Rarity, recipe: AttunementDef['recipe']): AttunementDef => ({ id: `${attunes}Attunement`, attunes, name, icon: '🔮', sprite: `rpg-items/${sprite}`, rarity, recipe });
/** In the order their areas come. Each takes a few minutes' hunting there (the swarm's energy is the real cost). */
export const ATTUNEMENTS: readonly AttunementDef[] = [
  attunement('fire', 'Fire Attunement', '138', 'common', { goo: 20, twig: 10 }),
  attunement('acid', 'Acid Attunement', '058', 'common', { goo: 25, scrap: 6 }),
  attunement('physical', 'Physical Attunement', '118', 'common', { beastBone: 6, bearClaw: 4 }),
  attunement('decay', 'Decay Attunement', '158', 'uncommon', { spore: 24, thorn: 6 }),
  attunement('radiant', 'Radiant Attunement', '218', 'uncommon', { dust: 12, unicornHorn: 3 }),
  attunement('void', 'Void Attunement', '198', 'rare', { undeadFeather: 60, string: 20 }),
  attunement('lightning', 'Lightning Attunement', '258', 'veryRare', { darkClaw: 120, gloom: 40 }),
  attunement('frost', 'Frost Attunement', '038', 'veryRare', { demonBone: 120, demonWing: 50 }),
  attunement('poison', 'Poison Attunement', '178', 'legendary', { ore: 160, scale: 30 }),
  attunement('arcane', 'Arcane Attunement', '238', 'exotic', { fur: 250, frost: 60 }),
];
export const attunementDef = (type: DamageType): AttunementDef => ATTUNEMENTS.find((a) => a.attunes === type)!;

const totemText = (area: AreaId): string => txt('game.ITEMS_describe.totem', { area: areaDef(area).name });

/** How many times its 1★ cost each star of an Idol takes: drastically more of the area's drops, a few more ores. */
export const IDOL_DROP_STEPS = [1, 4, 12, 30, 80];
export const IDOL_ORE_STEPS = [1, 2, 3, 4, 5];

/** An area Idol's star costs: far more of the area's own drops (`drops`) each star, a few more ores and gems (`ores`). */
function areaIdol(drops: Partial<Record<MaterialId, number>>, ores: Partial<Record<MaterialId, number>> = {}): Pick<ItemDef, 'maxLevel' | 'recipe' | 'growth' | 'starCosts'> {
  const scale = (r: Partial<Record<MaterialId, number>>, k: number) => Object.fromEntries(Object.entries(r).map(([m, n]) => [m, n! * k]));
  const starCosts = IDOL_DROP_STEPS.map((k, i) => ({...scale(drops, k),...scale(ores, IDOL_ORE_STEPS[i]) }));
  return { maxLevel: 5, recipe: starCosts[0], starCosts, growth: 1 };
}

/**
 * The area Idols, since removed (more spawns did little early on; the minigames will bring the Unbound areas' boosts):
 * what each star cost, so a save that crafted one gets it all back.
 */
export const REMOVED_IDOLS: Record<string, Pick<ItemDef, 'maxLevel' | 'recipe' | 'growth' | 'starCosts'>> = {
  forestIdol: areaIdol({ goo: 10_000, twig: 5_000, bearClaw: 1_000 }),
  groveIdol: areaIdol({ spore: 500_000, dust: 150_000 }, { goldOre: 400, topaz: 120 }),
  graveIdol: areaIdol({ bone: 1_500_000, flesh: 800_000 }, { silverOre: 1_000, amethyst: 400 }),
  cryptIdol: areaIdol({ undeadFeather: 4_000_000, string: 800_000 }, { cobaltOre: 2_500, venomite: 750 }),
  depthsIdol: areaIdol({ darkClaw: 5_000_000, gloom: 3_000_000 }, { frostIron: 2_000, aquamarine: 1_200 }),
  emberIdol: areaIdol({ demonBone: 5_000_000, chitin: 2_000_000 }, { coldsteel: 400, sapphire: 250 }),
  venomIdol: areaIdol({ ore: 6_000_000, scale: 300_000, broodSac: 300_000 }, { skysteel: 2_000, orichalcum: 400 }),
  frostIdol: areaIdol({ fur: 4_000_000, frost: 1_000_000 }, { opal: 2_000, stormstone: 400 }),
  skyIdol: areaIdol({ plume: 4_000_000, skystone: 1_000_000 }, { starIron: 2_000, adamantite: 400 }),
  cloudIdol: areaIdol({ feather: 5_000_000, thunder: 1_500_000 }, { voidsteel: 1_500, voidPrism: 250 }),
  starIdol: areaIdol({ stardust: 5_000_000, meteor: 2_000_000 }, { voidPrism: 500, diamond: 100 }),
};

export const ITEMS: ItemDef[] = [
  // Energy Potions: crafted once each, 2 more hours of offline time apiece (4 hours to start, 24 with all ten).
  // One an area from the Fey Grove to the Meteor Field (not the Woods or the Rift): a Guardian's spoils early on, rare
  // ores and gems later (Guardian spoils to come for the later areas once they have their own Guardians); each costs
  // a good share of what you'd hold of them on reaching the next area.
  { id: 'pixiePotion', name: 'Pixie Energy Potion', icon: '🧪', sprite: 'rpg-items/230', rarity: 'uncommon', once: true, maxLevel: 1, recipe: { regalEssence: 4, obsidian: 3, dust: 400 }, growth: 1, describe: () => txt('game.ITEMS_describe.t2hOfflineTime') },
  { id: 'bonePotion', name: 'Bone Energy Potion', icon: '🧪', sprite: 'rpg-items/110', rarity: 'rare', once: true, maxLevel: 1, recipe: { calciumCrystal: 4, bone: 50_000, sacredText: 5_000 }, growth: 1, describe: () => txt('game.ITEMS_describe.t2hOfflineTime') },
  { id: 'lichPotion', name: 'Lich Energy Potion', icon: '🧪', sprite: 'rpg-items/170', rarity: 'rare', once: true, maxLevel: 1, recipe: { eldritchText: 4, grave: 4_000, enchantedBone: 25_000 }, growth: 1, describe: () => txt('game.ITEMS_describe.t2hOfflineTime') },
  { id: 'watcherPotion', name: 'Watcher Energy Potion', icon: '🧪', sprite: 'rpg-items/190', rarity: 'veryRare', once: true, maxLevel: 1, recipe: { everwatchingEye: 8, umbra: 6_000, umbralEye: 12_000 }, growth: 1, describe: () => txt('game.ITEMS_describe.t2hOfflineTime') },
  { id: 'demonPotion', name: 'Demon Energy Potion', icon: '🧪', sprite: 'rpg-items/130', rarity: 'veryRare', once: true, maxLevel: 1, recipe: { forsakenSoul: 8, goldOre: 75, topaz: 75, amethyst: 150 }, growth: 1, describe: () => txt('game.ITEMS_describe.t2hOfflineTime') },
  { id: 'venomPotion', name: 'Venom Energy Potion', icon: '🧪', sprite: 'rpg-items/050', rarity: 'legendary', once: true, maxLevel: 1, recipe: { cobaltOre: 600, ore: 150_000, emerald: 40, crownShards: 8 }, growth: 1, describe: () => txt('game.ITEMS_describe.t2hOfflineTime') },
  { id: 'glacialPotion', name: 'Glacial Energy Potion', icon: '🧪', sprite: 'rpg-items/030', rarity: 'exotic', once: true, maxLevel: 1, recipe: { coldsteel: 400, sapphire: 200, diamond: 15, gargoyleHeart: 8 }, growth: 1, describe: () => txt('game.ITEMS_describe.t2hOfflineTime') },
  { id: 'skyPotion', name: 'Sky Energy Potion', icon: '🧪', sprite: 'rpg-items/250', rarity: 'exotic', once: true, maxLevel: 1, recipe: { orichalcum: 225, skysteel: 1_000, skystone: 12_000 }, growth: 1, describe: () => txt('game.ITEMS_describe.t2hOfflineTime') },
  { id: 'stormPotion', name: 'Storm Energy Potion', icon: '🧪', sprite: 'rpg-items/070', rarity: 'artifact', once: true, maxLevel: 1, recipe: { opal: 750, stormstone: 200, thunder: 30_000 }, growth: 1, describe: () => txt('game.ITEMS_describe.t2hOfflineTime') },
  // Potion Potion's Elixirs: an hour of offline time apiece, one an area, crafted from its monsters' own drops.
  { id: 'forestElixir', name: 'Woodland Elixir', icon: '🧪', sprite: 'rpg-items/054', rarity: 'uncommon', once: true, maxLevel: 1, recipe: { goo: 100_000, twig: 50_000 }, growth: 1, needsFlag: 'potionPotion', describe: () => txt('game.ITEMS_describe.t1hOfflineTime') },
  { id: 'gladeElixir', name: 'Fey Elixir', icon: '🧪', sprite: 'rpg-items/089', rarity: 'uncommon', once: true, maxLevel: 1, recipe: { spore: 200_000, dust: 100_000 }, growth: 1, needsFlag: 'potionPotion', describe: () => txt('game.ITEMS_describe.t1hOfflineTime') },
  { id: 'graveyardElixir', name: 'Grave Elixir', icon: '🧪', sprite: 'rpg-items/109', rarity: 'rare', once: true, maxLevel: 1, recipe: { bone: 400_000, flesh: 200_000 }, growth: 1, needsFlag: 'potionPotion', describe: () => txt('game.ITEMS_describe.t1hOfflineTime') },
  { id: 'cryptElixir', name: 'Crypt Elixir', icon: '🧪', sprite: 'rpg-items/107', rarity: 'rare', once: true, maxLevel: 1, recipe: { wrap: 800_000, grave: 400_000 }, growth: 1, needsFlag: 'potionPotion', describe: () => txt('game.ITEMS_describe.t1hOfflineTime') },
  { id: 'depthsElixir', name: 'Shadow Elixir', icon: '🧪', sprite: 'rpg-items/163', rarity: 'veryRare', once: true, maxLevel: 1, recipe: { darkClaw: 1_600_000, gloom: 800_000 }, growth: 1, needsFlag: 'potionPotion', describe: () => txt('game.ITEMS_describe.t1hOfflineTime') },
  { id: 'cavesElixir', name: 'Ember Elixir', icon: '🧪', sprite: 'rpg-items/123', rarity: 'veryRare', once: true, maxLevel: 1, recipe: { demonBone: 3_200_000, magma: 1_600_000 }, growth: 1, needsFlag: 'potionPotion', describe: () => txt('game.ITEMS_describe.t1hOfflineTime') },
  { id: 'minesElixir', name: 'Venom Elixir', icon: '🧪', sprite: 'rpg-items/175', rarity: 'legendary', once: true, maxLevel: 1, recipe: { ore: 6_400_000, scale: 3_200_000 }, growth: 1, needsFlag: 'potionPotion', describe: () => txt('game.ITEMS_describe.t1hOfflineTime') },
  { id: 'peaksElixir', name: 'Frost Elixir', icon: '🧪', sprite: 'rpg-items/095', rarity: 'exotic', once: true, maxLevel: 1, recipe: { fur: 12_800_000, frost: 6_400_000 }, growth: 1, needsFlag: 'potionPotion', describe: () => txt('game.ITEMS_describe.t1hOfflineTime') },
  { id: 'cliffsElixir', name: 'Ascendant Elixir', icon: '🧪', sprite: 'rpg-items/205', rarity: 'exotic', once: true, maxLevel: 1, recipe: { plume: 25_600_000, skystone: 12_800_000 }, growth: 1, needsFlag: 'potionPotion', describe: () => txt('game.ITEMS_describe.t1hOfflineTime') },
  { id: 'fortressElixir', name: 'Cloud Elixir', icon: '🧪', sprite: 'rpg-items/225', rarity: 'relic', once: true, maxLevel: 1, recipe: { feather: 51_200_000, thunder: 25_600_000 }, growth: 1, needsFlag: 'potionPotion', describe: () => txt('game.ITEMS_describe.t1hOfflineTime') },
  { id: 'meteorsElixir', name: 'Meteor Elixir', icon: '🧪', sprite: 'rpg-items/139', rarity: 'artifact', once: true, maxLevel: 1, recipe: { stardust: 102_400_000, meteor: 51_200_000 }, growth: 1, needsFlag: 'potionPotion', describe: () => txt('game.ITEMS_describe.t1hOfflineTime') },
  { id: 'riftElixir', name: 'Void Elixir', icon: '🧪', sprite: 'rpg-items/243', rarity: 'exalted', once: true, maxLevel: 1, recipe: { shade: 204_800_000, void: 102_400_000 }, growth: 1, needsFlag: 'potionPotion', describe: () => txt('game.ITEMS_describe.t1hOfflineTime') },
  // Totems: one an area, from its Guardian's spoils and a lot of its monsters' drops. Its Guardian, beaten, charges it
  // (TOTEM_WIN_SEC a win); raised, it runs its charge down, and the area's monsters bring the health and gold of the best
  // area you've opened meanwhile (one stands at a time). Its charge spent, it's gone: another has to be crafted and
  // charged. Their materials stay the area's own.
  { id: 'forestTotem', name: 'Woodland Totem', icon: '🗿', sprite: 'custom/017', rarity: 'uncommon', once: true, maxLevel: 1, recipe: { royalSlime: 30, goo: 100_000, twig: 150_000, beastBone: 25_000 }, growth: 1, raises: 'forest', describe: () => totemText('forest') },
  { id: 'gladeTotem', name: 'Fey Totem', icon: '🗿', sprite: 'custom/018', rarity: 'uncommon', once: true, maxLevel: 1, recipe: { regalEssence: 30, spore: 300_000, dust: 60_000, unicornHorn: 10_000 }, growth: 1, raises: 'glade', describe: () => totemText('glade') },
  { id: 'graveyardTotem', name: 'Grave Totem', icon: '🗿', sprite: 'custom/019', rarity: 'rare', once: true, maxLevel: 1, recipe: { calciumCrystal: 30, bone: 250_000, flesh: 150_000, nightmareWisp: 30_000 }, growth: 1, raises: 'graveyard', describe: () => totemText('graveyard') },
  { id: 'cryptTotem', name: 'Crypt Totem', icon: '🗿', sprite: 'custom/020', rarity: 'rare', once: true, maxLevel: 1, recipe: { eldritchText: 30, undeadFeather: 500_000, string: 200_000, knightHelm: 30_000 }, growth: 1, raises: 'crypt', describe: () => totemText('crypt') },
  { id: 'depthsTotem', name: 'Shadow Totem', icon: '🗿', sprite: 'custom/021', rarity: 'veryRare', once: true, maxLevel: 1, recipe: { everwatchingEye: 20, darkClaw: 750_000, gloom: 200_000, umbralSlime: 30_000 }, growth: 1, raises: 'depths', describe: () => totemText('depths') },
  { id: 'cavesTotem', name: 'Ember Totem', icon: '🗿', sprite: 'custom/022', rarity: 'veryRare', once: true, maxLevel: 1, recipe: { forsakenSoul: 20, demonBone: 750_000, demonWing: 200_000, demonTooth: 30_000 }, growth: 1, raises: 'caves', describe: () => totemText('caves') },
  { id: 'minesTotem', name: 'Venom Totem', icon: '🗿', sprite: 'custom/023', rarity: 'legendary', once: true, maxLevel: 1, recipe: { crownShards: 20, ore: 1_500_000, scale: 200_000, trollTusk: 3_000 }, growth: 1, raises: 'mines', describe: () => totemText('mines') },
  { id: 'peaksTotem', name: 'Frost Totem', icon: '🗿', sprite: 'custom/024', rarity: 'exotic', once: true, maxLevel: 1, recipe: { gargoyleHeart: 20, fur: 1_000_000, frost: 250_000, polarClaw: 15_000 }, growth: 1, raises: 'peaks', describe: () => totemText('peaks') },
  { id: 'cliffsTotem', name: 'Ascendant Totem', icon: '🗿', sprite: 'custom/025', rarity: 'exotic', once: true, maxLevel: 1, recipe: { skystone: 8_000, plume: 750_000, owlFeather: 120_000, giantBone: 1_500 }, growth: 1, raises: 'cliffs', describe: () => totemText('cliffs') },
  { id: 'fortressTotem', name: 'Cloud Totem', icon: '🗿', sprite: 'custom/026', rarity: 'relic', once: true, maxLevel: 1, recipe: { thunder: 15_000, feather: 600_000, thunderPlume: 75_000, stormCore: 750 }, growth: 1, raises: 'fortress', describe: () => totemText('fortress') },
  { id: 'meteorsTotem', name: 'Meteor Totem', icon: '🗿', sprite: 'custom/027', rarity: 'artifact', once: true, maxLevel: 1, recipe: { stardust: 200_000, meteor: 500_000, miteShell: 40_000, starFang: 800 }, growth: 1, raises: 'meteors', describe: () => totemText('meteors') },
  // Time Release: the Time Eater's shards, from bringing it to half its health. Crafting it opens Regression (see Game.craft).
  {
    id: 'timeRelease',
    name: 'Time Release',
    icon: '⏳',
    sprite: 'jewelry/042',
    rarity: 'exalted',
    once: true,
    maxLevel: 1,
    recipe: { timeShard: BOSS_MATERIAL_DROP },
    growth: 1,
    flavor: 'The Time Eater could not be defeated. But by stepping into the Void Rift, your Hunters can release themselves from time as well: going back to the very start, with every ability and memory kept, to grow stronger and try again.',
    describe: () => txt('game.ITEMS_describe.unlocksRegression'),
  },
  { id: 'starPotion', name: 'Star Energy Potion', icon: '🧪', sprite: 'rpg-items/010', rarity: 'artifact', once: true, maxLevel: 1, recipe: { adamantite: 250, starIron: 1_000, diamond: 50 }, growth: 1, describe: () => txt('game.ITEMS_describe.t2hOfflineTime') },
];

export const itemDef = (id: ItemId): ItemDef => byId(ITEMS, id);

/** An Upgrade's strength (in steps) at each star: 1★ = 1, 5★ = maxLevel, geometric in between. */
const itemLevelCache = new Map<ItemId, number[]>();
export function itemLevels(item: ItemDef): number[] {
  const hit = itemLevelCache.get(item.id);
  if (hit) return hit;
  const out = [0, 1];
  for (let s = 2; s <= MAX_STARS; s++) out.push(Math.max(out[s - 1] + 1, Math.round(item.maxLevel ** ((s - 1) / (MAX_STARS - 1)))));
  out[MAX_STARS] = Math.max(out[MAX_STARS], item.maxLevel);
  itemLevelCache.set(item.id, out);
  return out;
}

/** The stars an Upgrade goes up to: 5, or 1 for one crafted once (a Totem: one at a time, until its charge is spent). */
export const itemMaxStars = (item: ItemDef): number => (item.once ? 1 : MAX_STARS);

/** An Upgrade's strength at a star count. */
export const itemLevel = (item: ItemDef, stars: number): number => itemLevels(item)[Math.max(0, Math.min(MAX_STARS, stars))];

/** Materials to go from `stars` to `stars + 1` (0 = crafting it). */
export function itemCost(item: ItemDef, stars: number): Partial<Record<MaterialId, number>> {
  if (item.starCosts) return {...item.starCosts[stars] };
  const levels = itemLevels(item);
  const step = starStep(levels[stars], levels[stars + 1]);
  return stepsCost(item.recipe, item.growth, step, step + 1);
}

/**
 * Converts an old level-based piece or Upgrade to stars: the highest star at or below its level, and the
 * materials spent on the levels above that star (refunded).
 */
export function starsFromLevel(levels: number[], level: number, recipe: Partial<Record<MaterialId, number>>, growth: number): { stars: number; refund: Partial<Record<MaterialId, number>> } {
  let stars = 0;
  while (stars < MAX_STARS && levels[stars + 1] <= level) stars++;
  return { stars, refund: level > levels[stars] ? stepsCost(recipe, growth, levels[stars], level) : {} };
}

/**
 * Each area's first event: a swarm of its signature monsters. Only monsters of that archetype spawn, twice as
 * fast, at least SWARM_SPAWN times as many a second as the area usually has (and at least 10 a second of its first
 * monster). It unlocks after slaying that many of
 * them there, and its Guardian Challenge waits until it has been survived once.
 * Surviving one harnesses the element of one Attunement you've crafted, of the two or three types it `holds` (Game.harness): some
 * are for the monsters about, some for the areas ahead, so nobody has to go far back for one. Every Guardian is weak to one harnessed in its area or before.
 */
/** A swarm brings at least this many times the monsters a second its area usually has (all of its archetype). */
export const SWARM_SPAWN = 3;
const AREA_SWARMS: Record<AreaId, { id: string; name: string; icon: string; archetype: Archetype; blurb: string; unlockKills: number; holds: DamageType[] }> = {
  forest: { id: 'slimeSwarm', name: 'Slime Swarm', icon: '🟢', archetype: 'slime', blurb: 'A massive swarm of Slimes invades the forest. Survive against them for 60 seconds.', unlockKills: 1000, holds: ['fire', 'acid', 'physical'] },
  glade: { id: 'sporeBloom', name: 'Spore Bloom', icon: '🍄', archetype: 'plant', blurb: 'The grove bursts into bloom as walking mushrooms and man traps pour in. Survive against them for 60 seconds.', unlockKills: 15_000, holds: ['decay', 'radiant'] },
  graveyard: { id: 'nightOfTheDead', name: 'Night of the Dead', icon: '💀', archetype: 'undead', blurb: 'The graves empty as skeletons, zombies and wraiths rise. Survive against them for 60 seconds.', unlockKills: 70_000, holds: ['decay', 'physical'] },
  crypt: { id: 'carrionFlock', name: 'Carrion Flock', icon: '🐦', archetype: 'beast', blurb: 'A black cloud of carrion crows descends. Survive against them for 60 seconds.', unlockKills: 52_000, holds: ['physical', 'void'] },
  depths: { id: 'gloomSwarm', name: 'Gloom Swarm', icon: '🌑', archetype: 'beast', blurb: 'Gloomcrawlers and duskmoths boil up from the dark. Survive against them for 60 seconds.', unlockKills: 100_000, holds: ['void', 'lightning'] },
  caves: { id: 'demonSurge', name: 'Demon Surge', icon: '😈', archetype: 'demon', blurb: 'The mines break open onto the pit, and imps and hellhounds pour out. Survive against them for 60 seconds.', unlockKills: 140_000, holds: ['fire', 'frost'] },
  mines: { id: 'koboldRaid', name: 'Kobold Raid', icon: '⛏️', archetype: 'humanoid', blurb: 'Every kobold in the Caverns comes yipping out at once. Survive against them for 60 seconds.', unlockKills: 125_000, holds: ['acid', 'poison'] },
  peaks: { id: 'wolfBlizzard', name: 'Wolf Blizzard', icon: '🐺', archetype: 'beast', blurb: 'Ice wolves and yetis howl down the mountain in a blizzard. Survive against them for 60 seconds.', unlockKills: 265_000, holds: ['arcane', 'frost'] },
  cliffs: { id: 'harpyStorm', name: 'Harpy Storm', icon: '🪶', archetype: 'beast', blurb: 'Harpies, owls and griffins dive from the sky. Survive against them for 60 seconds.', unlockKills: 68_000, holds: ['radiant', 'lightning'] },
  fortress: { id: 'cloudburst', name: 'Cloudburst', icon: '☁️', archetype: 'slime', blurb: 'The clouds break open and cloudlings rain down. Survive against them for 60 seconds.', unlockKills: 125_000, holds: ['radiant', 'acid'] },
  meteors: { id: 'meteorShower', name: 'Meteor Shower', icon: '☄️', archetype: 'elemental', blurb: 'A meteor shower sends meteorites and comet wisps crashing in. Survive against them for 60 seconds.', unlockKills: 115_000, holds: ['frost', 'radiant'] },
  rift: { id: 'shadowTide', name: 'Shadow Tide', icon: '🌀', archetype: 'slime', blurb: 'The Rift spills over with shadow slimes. Survive against them for 60 seconds.', unlockKills: 480_000, holds: ['radiant', 'arcane'] },
};

/** Minigames by area (more to come): the third event, opened by recruiting the Hunter who stars in it. */
/** The third event in each area: a minigame starring one of its Hunters, opened by recruiting them. */
const MINIGAME_GOLD = 0.2;
/**
 * A minigame's gold for a par score, in seconds of your gold income: an hour's worth while its area is the furthest
 * you've reached (so a newly opened minigame pays a lot for where you are), 20 minutes' once you've moved on (still
 * worth playing, since your income keeps growing).
 */
export const MINIGAME_INCOME_NEW = 60 * 60;
export const MINIGAME_INCOME = 20 * 60;
/**
 * Events pay in offline gains too, so playing keeps up with being away once the Regression Tree's offline nodes stack up
 * (×2 billion with all of them): a minigame's par score is worth this many seconds of them (gold and materials, from
 * everywhere you hunt), whenever that's more than its pay above.
 */
export const MINIGAME_AWAY = 20 * 60;
/** A swarm survived pays this many seconds of its own area's offline gains, once you own an offline node. */
export const SWARM_AWAY = 15 * 60;

/**
 * Each minigame's lasting buff, filled by playing it. A timed buff holds `per` seconds for a par score (more or less
 * by score, from half to one and a half times), up to `cap`, and runs down in play and while you're away, working
 * for your Hunters either way. A charge buff gains `per` charges a play (Forge Strike and Rune Match only for a
 * score that earns a blessing), up to `cap`, and each is spent on the next thing it helps.
 */
export interface MinigameBuff {
  name: string;
  kind: 'timed' | 'charges';
  per: number;
  cap: number;
  desc: string;
}
export const BUFF_KEEN_EYE = 0.25;
/** Alluring Hymn (Ba'al's Pixie Serenade): monsters spawn this much more often, in every area. */
export const BUFF_ALLURE = 0.5;
export const BUFF_GOLD = 0.3;
export const BUFF_ENCORE = 0.2;
export const BUFF_CRIT = 0.05;
export const BUFF_CRIT_DMG = 0.25;
/** Overclock: extra stars every Hunter's gear works at. */
export const BUFF_OVERCLOCK = 1;
/** Loaded Dice: extra loot chance (1: twice as often), and the extra chance a piece comes as 2★. */
export const BUFF_LOOT = 1;
export const BUFF_LOOT_TWO_STAR = 0.1;
/** Stardust: the shortest time away a charge is spent on (shorter ones are quiet anyway). */
export const STARDUST_MIN_AWAY = 15 * 60;
const TIMED = { kind: 'timed' as const, per: 30 * 60, cap: 2 * 60 * 60 };
export const MINIGAME_BUFFS: Record<MinigameId, MinigameBuff> = {
  huntingPractice: { name: 'Keen Eye',...TIMED, desc: `+${BUFF_KEEN_EYE * 100}% material drop chance across every area. Continues while offline.` },
  pixieSerenade: { name: 'Alluring Hymn',...TIMED, desc: `Monsters spawn ${BUFF_ALLURE * 100}% more often, in every area: more to slay on the way to each Guardian. Continues while offline.` },
  graveRobbing: { name: 'Sticky Fingers',...TIMED, desc: `+${BUFF_GOLD * 100}% gold from every kill. Continues while offline.` },
  puppetShow: { name: 'Encore',...TIMED, desc: `Every Hunter's abilities and specials recharge ${BUFF_ENCORE * 100}% faster. Continues while offline.` },
  shootingGallery: { name: 'Dead Eye',...TIMED, desc: `+${BUFF_CRIT * 100}% crit chance and +${BUFF_CRIT_DMG * 100}% crit damage for every Hunter. Continues while offline.` },
  forgeStrike: { name: 'Forge Blessing', kind: 'charges', per: 2, cap: 6, desc: 'Each charge blesses one Refine: every choice rolls its quality 1 to 3 extra times (by your best score) and keeps the best.' },
  runeMatch: { name: 'Rune Blessing', kind: 'charges', per: 2, cap: 6, desc: 'Each charge blesses one Enchant: every choice rolls its quality 1 to 3 extra times (by your best score) and keeps the best.' },
  icebreaker: { name: 'Giant Slayer', kind: 'charges', per: 1, cap: 3, desc: 'Each charge pays for your next Guardian Challenge: it costs no energy.' },
  clockworkTower: { name: 'Overclock',...TIMED, desc: 'Every Hunter uses their gear as if it had one more star (gear at 5★ gets what a 6th would give). Continues while offline.' },
  highOrLow: { name: 'Loaded Dice',...TIMED, desc: `Loot drops twice as often, and ${BUFF_LOOT_TWO_STAR * 100}% more of it comes as 2★. Continues while offline.` },
  meteorBounce: { name: 'Stardust', kind: 'charges', per: 1, cap: 3, desc: 'Each charge doubles the gold and materials of an hour of your next time away (of 15 minutes or more).' },
};
const AREA_MINIGAMES: Partial<Record<AreaId, Omit<EventDef, 'area' | 'kind' | 'unlockKills' | 'duration'>>> = {
  forest: {
    id: 'huntingPractice',
    name: "Galladair's Hunting Practice",
    icon: '🏹',
    blurb: 'Slimes hop across the clearing, faster and faster: tap to aim Galladair\'s arrows. Three that get across end it.',
    minigame: 'huntingPractice',
    hunter: 'ranger',
    rewards: { gold: MINIGAME_GOLD, par: 30 },
  },
  glade: {
    id: 'pixieSerenade',
    name: "Ba'al's Pixie Serenade",
    icon: '🪕',
    blurb: 'Notes fall down three lanes: tap each as it crosses the line. Missed notes and empty taps cost a heart.',
    minigame: 'pixieSerenade',
    hunter: 'bard',
    rewards: { gold: MINIGAME_GOLD, par: 60 },
  },
  graveyard: {
    id: 'graveRobbing',
    name: "Alias's Grave Robbing",
    icon: '🦹',
    blurb: 'Move Alias between the graves with the arrows to grab loot, and dodge the skeletons bursting out of the ground. Sixty seconds.',
    minigame: 'graveRobbing',
    hunter: 'thief',
    rewards: { gold: MINIGAME_GOLD, par: 40 },
  },
  crypt: {
    id: 'puppetShow',
    name: "Theon's Puppet Show",
    icon: '🎎',
    blurb: 'Watch the puppets dance, then repeat the sequence. One move longer each round.',
    minigame: 'puppetShow',
    hunter: 'puppeteer',
    rewards: { gold: MINIGAME_GOLD, par: 15 },
  },
  depths: {
    id: 'shootingGallery',
    // (Ricochet, Spirit Slide and Golem Works keep the ids of the games they replaced: buffs, feats and saves go by them.)
    name: "Wilhelm's Ricochet",
    icon: '🎯',
    blurb: "Bounce Wilhelm's bullets around a cave full of beholders. The more of them one shot goes through, the more each is worth.",
    minigame: 'shootingGallery',
    hunter: 'wilhelm',
    // A casual round scores about 60, a good one 150 and a great one 400, so points past 3 stars pay a fifth of the gold.
    rewards: { gold: MINIGAME_GOLD, par: 70, past: 0.2 },
  },
  caves: {
    id: 'forgeStrike',
    name: "Kargesh's Forge Strike",
    icon: '⚒️',
    blurb: 'Strike the metal when the marker is in the sweet spot. A good score blesses your next Refine.',
    minigame: 'forgeStrike',
    hunter: 'blacksmith',
    rewards: {
      gold: MINIGAME_GOLD,
      par: 140,
    },
    blessing: { kind: 'refine', tiers: [60, 120, 180] },
  },
  mines: {
    id: 'runeMatch',
    name: "Marceline's Rune Match",
    icon: '✨',
    blurb: 'Remember the cards, then find the pairs once they\'re turned over: the board grows each time you clear it. A good score blesses your next Enchant.',
    minigame: 'runeMatch',
    hunter: 'enchantress',
    rewards: { gold: MINIGAME_GOLD, par: 50 },
    blessing: { kind: 'enchant', tiers: [50, 85, 120] },
  },
  peaks: {
    id: 'icebreaker',
    name: "Lilith's Spirit Slide",
    icon: '👻',
    blurb: 'Swipe to send Lilith sliding down the frozen mountain, freeing spirits from the ice, with an avalanche close behind.',
    minigame: 'icebreaker',
    hunter: 'haunter',
    // A casual run scores about 150, a good one 250 and a great one 1,200 (it goes on till the hearts run out).
    rewards: { gold: MINIGAME_GOLD, par: 150, past: 0.2 },
  },
  cliffs: {
    id: 'clockworkTower',
    name: "Reginald's Golem Works",
    icon: '⚙️',
    blurb: "Drop parts into Reginald's case: two alike that touch become the next one up, all the way to a Sky Golem. Don't let the pile stay over the top.",
    minigame: 'clockworkTower',
    hunter: 'artificer',
    // A casual shift scores about 430, a good one 700 and a great one 1,000.
    rewards: { gold: MINIGAME_GOLD, par: 320, past: 0.2 },
  },
  fortress: {
    id: 'highOrLow',
    name: "Ted's Card Hop",
    icon: '🃏',
    blurb: 'Hop Ted up the rows of sliding cards. Higher cards score more, the next card up scores double, and Jokers always count as the next card.',
    // Ted's minigame was High or Low: it keeps the id, so its buff, best score and saves carry on.
    minigame: 'highOrLow',
    hunter: 'gambler',
    // A steady climb scores about 50 to 90 in the minute; runs of next cards take it well past that.
    rewards: { gold: MINIGAME_GOLD, par: 70 },
  },
  meteors: {
    id: 'meteorBounce',
    name: "Norm's Stampede",
    icon: '☄️',
    blurb: 'Steer Norm through the gates and he splits into a stampede of Norms. Dodge rocks and falling meteorites, run down monsters, and go as far as you can.',
    // 3 stars (60) come about 45 seconds into a decent run; good runs go on for minutes, for the leaderboard.
    minigame: 'meteorBounce',
    hunter: 'spaceslime',
    // A middling run scores about 125 and a great one 350, so points past the stars pay a fifth of the gold: up to
    // 3 stars it pays as every minigame does (×1.5 a par score's), then about ×1.8 and ×3, not ×3 and ×9.
    rewards: { gold: MINIGAME_GOLD, par: 40, past: 0.2 },
  },
};

/** The Rift Echo pays (gold, materials and minigame buffs) this many times what its game normally does. */
export const ECHO_MULT = 2;
/** An Expert play's gold, times a normal play's at the same score (Expert opens with its area Unbound). */
export const EXPERT_MULT = 3;
/** Every minigame, in a fixed order the Rift Echo's hourly shuffle starts from. */
export const MINIGAME_IDS = Object.keys(MINIGAME_BUFFS) as MinigameId[];
const HOUR_MS = 3_600_000;
/** The clock the Rift Echo's game follows (tests set their own). */
let echoNow: () => number = () => Date.now();
export function setEchoClock(fn: () => number): void {
  echoNow = fn;
}
/** The game a Rift Echo play in progress is held to, so an hour turning mid-game can't change what it pays. */
let echoPin: MinigameId | null = null;
export function pinEcho(mg: MinigameId | null): void {
  echoPin = mg;
}
/** The Rift Echo's game right now (the one a play in progress is held to). */
export const echoGame = (): MinigameId => echoPin ?? echoGameAt(echoNow());
/** The minigame event a game belongs to: its area's own (not the Rift Echo). */
export const homeEvent = (mg: MinigameId): EventDef => EVENTS.find((e) => e.minigame === mg && !e.echo)!;

/** A cycle's order of the games: the same for everyone (seeded by the cycle), so a given hour is the same game for all. */
function echoCycle(cycle: number): MinigameId[] {
  let h = (cycle * 2654435761) >>> 0 || 1;
  const rand = () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
  const order = [...MINIGAME_IDS];
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

/**
 * The Rift Echo's game for the hour holding `now`: every game once per cycle (one cycle is as many hours as there are
 * games), in a shuffled order, and never the same game two hours running (a cycle that would start with the last
 * one's final game swaps its first two).
 */
export function echoGameAt(now: number): MinigameId {
  const hour = Math.floor(now / HOUR_MS);
  const n = MINIGAME_IDS.length;
  const cycle = Math.floor(hour / n);
  const order = echoCycle(cycle);
  if (order[0] === echoCycle(cycle - 1)[n - 1]) [order[0], order[1]] = [order[1], order[0]];
  return order[hour - cycle * n];
}

/** Milliseconds until the Rift Echo's game changes. */
export function echoChangesIn(now: number): number {
  return HOUR_MS - (now % HOUR_MS);
}


/** Each minigame's item: what its game is played with (a bow, a lute, a shovel...). */
export const MINIGAME_SPRITES: Record<MinigameId, string> = {
  huntingPractice: 'weapons/031',
  pixieSerenade: 'instruments/011',
  graveRobbing: 'resources3/008',
  puppetShow: 'rpg-items/273',
  shootingGallery: 'rpg-items/269',
  forgeStrike: 'resources3/003',
  runeMatch: 'rpg-items/261',
  icebreaker: 'resources3/097',
  clockworkTower: 'custom/002',
  highOrLow: 'rpg-items/287',
  meteorBounce: 'resources3/089',
};

/**
 * Boss Rush (opened by its Regression node past the Bound Void Rift), fought in the Bound Void Rift: Time Attack's
 * twelve Guardians in a row (each with the Bound Time Eater's health) against RUSH_TIME_LIMIT; Guardian Assault's
 * new Guardian every RUSH_ASSAULT_EVERY seconds for RUSH_ASSAULT_TIME; Tag Team's two at once.
 */
export const RUSH_TIME_LIMIT = 600;
export const RUSH_ASSAULT_EVERY = 15;
export const RUSH_ASSAULT_TIME = 180;
export const RUSH_TAG_TIME = 2 * GUARDIAN_TIME;
/** Each Guardian brought down in Boss Rush pays its own Guardian bounty this many times over. */
export const RUSH_SPOILS = 3;
const BOSS_RUSH: EventDef[] = [
  { id: 'rushTimeAttack', area: 'rift', kind: 'rush', rush: 'timeAttack', name: 'Time Attack', icon: '⏱️', unlockKills: 0, duration: RUSH_TIME_LIMIT, blurb: `All twelve Guardians, one after another, each as strong as the Bound Time Eater: bring them all down as fast as you can (within ${RUSH_TIME_LIMIT / 60} minutes).` },
  { id: 'rushAssault', area: 'rift', kind: 'rush', rush: 'assault', name: 'Guardian Assault', icon: '🌊', unlockKills: 0, duration: RUSH_ASSAULT_TIME, blurb: `A new Guardian every ${RUSH_ASSAULT_EVERY} seconds for ${RUSH_ASSAULT_TIME / 60} minutes, whether or not the last one has fallen: how many can you bring down?` },
  { id: 'rushTagTeam', area: 'rift', kind: 'rush', rush: 'tagTeam', name: 'Tag Team', icon: '🤝', unlockKills: 0, duration: RUSH_TAG_TIME, blurb: `Two Guardians at once, picked at random: bring both down within ${RUSH_TAG_TIME} seconds.` },
];
export const EVENTS: EventDef[] = AREAS.flatMap((a): EventDef[] => {
  const sw = AREA_SWARMS[a.id];
  const first = ENEMIES.find((e) => e.area === a.id && e.archetype === sw.archetype && e.unlock === 0) ?? ENEMIES.find((e) => e.area === a.id && e.archetype === sw.archetype)!;
  const out: EventDef[] = [
    {
      id: sw.id,
      area: a.id,
      kind: 'swarm',
      name: sw.name,
      icon: sw.icon,
      blurb: sw.blurb,
      unlockKills: sw.unlockKills,
      unlockArchetype: sw.archetype,
      duration: 60,
      archetype: sw.archetype,
      holds: sw.holds,
      spawnMult: 2,
      speedMult: 2,
      minSpawn: { [first.id]: 10 },
    },
  ];
  if (Number.isFinite(a.mastery))
    out.push({
      id: `guardian-${a.id}`,
      area: a.id,
      kind: 'guardian',
      name: 'Guardian Challenge',
      icon: '⚔️',
      blurb: `Bring down the ${guardianName(a.id)}, the ${a.name} Guardian, within ${GUARDIAN_TIME} seconds.`,
      unlockKills: a.mastery,
      duration: GUARDIAN_TIME,
      requires: { event: sw.id, times: 1 },
    });
  const mg = AREA_MINIGAMES[a.id];
  if (mg) out.push({...mg, sprite: MINIGAME_SPRITES[mg.minigame!], area: a.id, kind: 'minigame', unlockKills: 0, duration: 0 });
  return out;
});EVENTS.push(...BOSS_RUSH);


// The Rift Echo: one event in the Void Rift whose game (and with it its Hunter, rewards and blessing) is the hour's.
{
  const echo = {
    id: 'riftEcho',
    area: 'rift',
    kind: 'minigame',
    name: 'Rift Echo',
    icon: '🔮',
    sprite: 'rpg-items/312',
    blurb: "The Rift echoes another area's minigame, a new one every hour, at double the rewards: twice the gold, and twice the buff, for twice as long.",
    unlockKills: 0,
    duration: 0,
    echo: true,
    requires: { event: AREA_SWARMS.rift.id, times: 1 },
  } as EventDef;
  Object.defineProperties(echo, {
    minigame: { get: echoGame, enumerable: true },
    hunter: { get: () => homeEvent(echoGame()).hunter, enumerable: true },
    blessing: { get: () => homeEvent(echoGame()).blessing, enumerable: true },
    rewards: {
      get: () => {
        const r = homeEvent(echoGame()).rewards!;
        return { gold: r.gold, par: r.par, past: r.past };
      },
      enumerable: true,
    },
  });
  EVENTS.push(echo);
}

export const eventDef = (id: string): EventDef => byId(EVENTS, id);

/** A minigame's star ranks, as a share of its par score: half par for 1 star, par for 2, half again for 3. */
export const MINIGAME_STAR_PAR = [0.5, 1, 1.5];

/**
 * An Expert play's five star ranks, as a share of par (for the blessing games, of their 2-star tier): a harder game
 * and a higher bar for the first star, but room for five.
 */
export const EXPERT_STAR_PAR = [0.75, 1.25, 1.75, 2.25, 2.75];

/**
 * The songs of Ba'al's Pixie Serenade: each has star scores, best scores and leaderboards of its own, and opens with an
 * area (staying open through a Regression). `par` is set so the same player does about as well on each of them. Magic
 * Temple is the first one: its scores are the event's own.
 */
export type SongId = 'magicTemple' | 'pyramid' | 'theEvilOne';
export interface SongDef {
  id: SongId;
  name: string;
  /** The area that opens it. */
  area: AreaId;
  level: 'medium' | 'hard' | 'veryHard';
  par: number;
}
export const SONGS: SongDef[] = [
  { id: 'magicTemple', name: 'Magic Temple', area: 'glade', level: 'medium', par: 60 },
  { id: 'pyramid', name: 'Pyramid', area: 'crypt', level: 'hard', par: 55 },
  { id: 'theEvilOne', name: 'The Evil One', area: 'caves', level: 'veryHard', par: 55 },
];
export const songDef = (id: SongId): SongDef => SONGS.find((s) => s.id === id) ?? SONGS[0];
/** A minigame play's par score: its song's, in the Pixie Serenade. */
export const parOf = (def: EventDef, song?: SongId): number => (song && def.minigame === 'pixieSerenade' ? songDef(song).par : (def.rewards?.par ?? 1));

/**
 * The scores that earn each star in a minigame: its blessing tiers for the ones that bless Refine or Enchant,
 * otherwise a share of par (3 stars is where its timed buff stops growing); an Expert play, five (EXPERT_STAR_PAR).
 */
export function minigameStars(def: EventDef, expert = false, song?: SongId): number[] {
  // Every star's score ends in 5 or 0 (the nearest such, at least 5, each at least 5 past the last).
  const fives = (xs: number[]) => {
    const out: number[] = [];
    for (const x of xs) out.push(Math.max(out.length ? out[out.length - 1] + 5 : 5, Math.round(x / 5) * 5));
    return out;
  };
  if (expert) {
    const par = def.blessing ? def.blessing.tiers[1] : parOf(def, song);
    return fives(EXPERT_STAR_PAR.map((k) => par * k));
  }
  if (def.blessing) return fives(def.blessing.tiers);
  const par = parOf(def, song);
  return fives(MINIGAME_STAR_PAR.map((k) => par * k));
}

/**
 * Expert buffs: earned by Expert plays on top of the minigame's own buff (most help with Item Prestige).
 *  timed: a tank (EXPERT_BUFF_PER a star, up to EXPERT_BUFF_CAP), as strong as the stars of the play that last filled it.
 *  charges: EXPERT_CHARGES[stars] a play (Ted's Lucky Streak: EXPERT_LUCKY_CHARGES a star), up to `cap`, each spent on
 *    the next thing it helps (Forge Strike's and Rune Match's: their blessing charges come Immaculate).
 *  instant: done at the end of the play (Wilhelm slays a Guardian you've beaten).
 * Aimed ones (`target`) aim at what's chosen on the minigame's page.
 */
export interface ExpertBuff {
  name: string;
  kind: 'timed' | 'charges' | 'instant';
  cap?: number;
  target?: 'monster' | 'area' | 'guardian';
  /** An aimed buff: what its target picker says at the top (at `stars`, the latest play's). */
  pick?: (stars: number) => string;
  desc: (stars: number) => string;
}
export const EXPERT_BUFF_PER = 15 * 60;
export const EXPERT_BUFF_CAP = 2 * 60 * 60;
/** Charges an Expert play earns, by its stars. */
export const EXPERT_CHARGES = [0, 1, 1, 2, 2, 3];
export const EXPERT_LUCKY_CHARGES = 2;
/** Curtain Call: the chance a star of double gold and materials from the chosen monster. */
export const EXPERT_CURTAIN = 0.1;
export const EXPERT_HYMN_DOUBLE = 0.05;
export const EXPERT_GILDED = 0.2;
/** Giant's Bane: what the next Guardian kill counts as. */
export const EXPERT_GIANT_MULT = 3;
/** Fine Tuning: the next star upgrade's cost. */
export const EXPERT_TUNING = 0.5;
/** Lucky Streak: the chance an upgrade or modification is free (the charge is spent either way). */
export const EXPERT_LUCKY_FREE = 0.2;
/** Stardust: a charge doubles an hour away; a Starfall charge (Expert) triples one. */
export const STARDUST_HOUR = 60 * 60;
export const EXPERT_BUFFS: Partial<Record<MinigameId, ExpertBuff>> = {
  huntingPractice: { name: 'Marked Quarry', kind: 'timed', target: 'monster', pick: () => txt('game.EXPERT_BUFFS_pick.selectAMonsterAs'), desc: () => txt('game.EXPERT_BUFFS_desc.theMonsterYouMark') },
  pixieSerenade: { name: 'Echoing Hymn', kind: 'timed', target: 'area', pick: (n) => `${txt('game.EXPERT_BUFFS_pick.selectAnAreaAs', { v: Math.round(EXPERT_HYMN_DOUBLE * Math.max(1, n) * 100) })}`, desc: (n) => `${txt('game.EXPERT_BUFFS_desc.inTheAreaYou', { v: Math.round(EXPERT_HYMN_DOUBLE * n * 100) })}` },
  graveRobbing: { name: 'Gilded Graves', kind: 'timed', desc: (n) => `${txt('game.EXPERT_BUFFS_desc.goldMonstersAppearAs', { v: (1 + EXPERT_GILDED * n).toFixed(1) })}` },
  puppetShow: { name: 'Curtain Call', kind: 'timed', target: 'monster', pick: (n) => `${txt('game.EXPERT_BUFFS_pick.selectAMonsterAs2', { v: Math.round(EXPERT_CURTAIN * Math.max(1, n) * 100) })}`, desc: (n) => `${txt('game.EXPERT_BUFFS_desc.theMonsterYouChoose', { v: Math.round(EXPERT_CURTAIN * n * 100) })}` },
  shootingGallery: { name: "Wilhelm's Hunt", kind: 'instant', target: 'guardian', pick: () => txt('game.EXPERT_BUFFS_pick.selectAGuardianYou'), desc: () => txt('game.EXPERT_BUFFS_desc.wilhelmSlaysAGuardian') },
  forgeStrike: { name: 'Immaculate Blessing', kind: 'charges', desc: () => txt('game.EXPERT_BUFFS_desc.theForgeBlessingCharges') },
  runeMatch: { name: 'Immaculate Blessing', kind: 'charges', desc: () => txt('game.EXPERT_BUFFS_desc.theRuneBlessingCharges') },
  icebreaker: { name: "Giant's Bane", kind: 'charges', cap: 3, desc: () => `${txt('game.EXPERT_BUFFS_desc.eachChargeYourNext', { eXPERT_GIANT_MULT: EXPERT_GIANT_MULT })}` },
  clockworkTower: { name: 'Fine Tuning', kind: 'charges', cap: 3, desc: () => `${txt('game.EXPERT_BUFFS_desc.eachChargeYourNext2', { v: Math.round(EXPERT_TUNING * 100) })}` },
  highOrLow: { name: 'Lucky Streak', kind: 'charges', cap: 10, desc: () => `${txt('game.EXPERT_BUFFS_desc.eachUpgradeOrModification', { v: Math.round(EXPERT_LUCKY_FREE * 100) })}` },
  meteorBounce: { name: 'Starfall', kind: 'charges', cap: 3, desc: () => txt('game.EXPERT_BUFFS_desc.eachChargeTriplesThe') },
};

/** Your Hunter's sessions from Lv 1 to 100, and from becoming the Slayer to Lv 200. */
export const MAIN_SESSIONS_TO_ASCEND = sessionsToLevel(MAIN_ASCEND_LEVEL, MAIN_ASCEND_LEVEL);
export const MAIN_SESSIONS_AFTER_ASCEND = sessionsToLevel(MAIN_MAX_LEVEL, MAIN_ASCEND_LEVEL) - MAIN_SESSIONS_TO_ASCEND;

// ---- Names and descriptions the Text editor can change (gear and Upgrades are the Item Forge's, tree nodes the
// Skill Trees editor's). An edit replaces the field in place, so everything that reads it shows the new text; text
// already built from it at load (a swarm's blurb naming its monster) keeps the old name until edited too. ----
const textRec = <T>(r: Record<string, T>, name: (v: T, id: string) => string): Array<[string, T, string]> => Object.entries(r).map(([id, v]) => [id, v, name(v, id)]);
const areaName = (id: AreaId): string => AREAS.find((a) => a.id === id)?.name ?? id;
editableData('Areas', 'area', AREAS.map((a) => [a.id, a, a.name]), { name: 'Name', blurb: 'Description' });
editableData('Monsters', 'monster', ENEMIES.map((e) => [e.id, e, `${areaName(e.area)} · ${e.name}`]), { name: 'Name', blurb: 'Description' });
editableData('Monsters', 'archetype', textRec(ARCHETYPES, () => 'Monster kinds'), { name: 'Name' });
editableData('Hunters', 'hunter', HUNTERS.map((h) => [h.id, h, `${h.name} the ${h.title}`]), {
  name: 'Name',
  title: 'Title',
  ascendedTitle: 'Ascended title',
  short: 'Card line',
  ability: 'Ability',
  story: 'Unlock story',
  'special.name': 'Special: name',
  'special.describe': 'Special: description',
  'wall.name': 'Wall: name',
  'wall.describe': 'Wall: description',
});
editableData('Hunters', 'tap', TAP_ABILITIES.map((t) => [t.id, t, 'Tap abilities']), { name: 'Name', desc: 'Description' });
editableData('Materials', 'material', MATERIALS.map((m) => [m.id, m, m.name]), { name: 'Name', desc: 'Description' });
editableData('Events', 'event', EVENTS.map((e) => [e.id, e, `${areaName(e.area)} · ${e.name}`]), { name: 'Name', blurb: 'Description' });
editableData('Events', 'song', SONGS.map((s) => [s.id, s, `Pixie Serenade song · ${s.name}`]), { name: 'Name' });
editableData('Events', 'buff', textRec(MINIGAME_BUFFS, (b) => `Minigame buff · ${b.name}`), { name: 'Name', desc: 'Description' });
editableData('Combat', 'damage', textRec(DAMAGE_TYPES, () => 'Damage types'), { name: 'Name', simple: 'Status effect (tooltip)', effect: 'Status effect (advanced tooltip)' });
editableData('Combat', 'weapon', textRec(WEAPON_CLASSES, (w) => `Weapon type · ${w.name}`), { name: 'Name', simple: 'Description', describe: 'Description (Advanced Info)' });
editableData(
  'Combat',
  'archetypeWeapon',
  Object.entries(WEAPON_ARCHETYPES).flatMap(([cls, arr]) => arr.map((a, i): [string, WeaponArchetype, string] => [`${cls}.${i}`, a, `Weapon type · ${WEAPON_CLASSES[cls as WeaponClass].name}`])),
  { name: 'Archetype name', simple: 'Archetype description', desc: 'Archetype description (Advanced Info, or the only one)' },
);
editableData('Combat', 'spell', textRec(SPELLS, () => 'Staff spells'), { name: 'Name', desc: 'Description' });
editableData('Combat', 'unique', textRec(UNIQUE_EFFECTS, () => 'Unique enchantments'), { name: 'Name', desc: 'Description' });
editableData('Combat', 'armor', textRec(ARMOR_TYPES, () => 'Armor types'), { name: 'Name', desc: 'Description' });
editableData('Combat', 'acc', textRec(ACC_TYPES, () => 'Accessory types'), { name: 'Name', desc: 'Description' });
editableData('Combat', 'summon', textRec(SUMMON_TYPES, () => 'Summon types'), { name: 'Name' });
editableData('Combat', 'rarity', textRec(RARITIES, () => 'Rarities'), { name: 'Name' });
editableData('Shop', 'premium', textRec(PREMIUM_UPGRADES, (d) => `Upgrade kind · ${d.name}`), { name: 'Kind', 'names.0': 'Item 1', 'names.1': 'Item 2', 'names.2': 'Item 3', 'names.3': 'Item 4', 'names.4': 'Item 5' });
// Everything else in the data the game shows (registered for translation; the Skill Trees editor and the Item Forge
// still own trees and gear, so an edit to their text belongs there).
const hunterName = (id: string): string => (id === 'main' ? 'Your Hunter' : HUNTERS.find((h) => h.id === id)?.name ?? id);
editableTree('Skill trees', 'tree', SKILL_TREES, { name: 'Name', desc: 'Description' }, (who) => `${hunterName(who)} · First tree`);
editableTree('Skill trees', 'slayer', SLAYER_TREE, { name: 'Name', desc: 'Description' }, () => "Your Hunter · Slayer's tree");
editableTree('Skill trees', 'ascended', ASCENDED_TREES, { name: 'Name', desc: 'Description' }, (who) => `${hunterName(who)} · Ascended tree`);
editableTree('Skill trees', 'ascendNode', { main: MAIN_ASCEND_NODE, hunter: ASCEND_NODE }, { name: 'Name', desc: 'Description' }, () => 'Ascend nodes');
editableTree('Regression', 'regression', REGRESSION_TREE, { name: 'Name', desc: 'Description' }, () => 'Regression Tree');
editableTree('Monsters', 'evo', MONSTER_EVO_TREES, { name: 'Name', desc: 'Description' }, (id) => `Evolution · ${ENEMIES.find((e) => e.id === id)?.name ?? id}`);
editableTree('Hunters', 'hunterSlot', Object.fromEntries(HUNTERS.map((h) => [h.id, h.slots ?? []])), { label: 'Slot' }, (id) => `${hunterName(id)} · Slots`);
editableTree('Hunters', 'ability', { main: MAIN_ABILITIES, ...HUNTER_ABILITIES }, { name: 'Name', text: 'Text' }, (id) => `${hunterName(id)} · Abilities`);
editableRecord('Hunters', 'bane', 'Bane abilities', BANE_NAMES, 'Name');
editableRecord('Hunters', 'weaponsNote', 'Weapons each Hunter uses', WEAPONS_NOTES, 'Weapons sentence');
editableRecord('Hunters', 'alchemistWording', 'Andrejz · Potion wording', ALCHEMIST_WORDING);
editableTree('Gear', 'gear', GEAR, { name: 'Name', ability: 'Ability', flavor: 'Flavour' }, () => 'Gear');
editableTree('Combat', 'summonVerb', SUMMON_TYPES, { verb: 'Verb ("mauling")' }, () => 'Summon types');
editableTree('Gear', 'gearKind', GEAR_KINDS, { name: 'Name' }, () => 'Gear kinds');
editableTree('Gear', 'slot', { main: MAIN_SLOTS, default: DEFAULT_SLOTS, bonus: BONUS_SLOTS }, { label: 'Slot', only: 'Only' }, () => 'Slots');
editableTree('Gear', 'trinket', TRINKET_TYPES, { name: 'Name', desc: 'Description' }, () => 'Trinket types');
editableTree('Gear', 'divine', DIVINES, { name: 'Name', desc: 'Description' }, () => 'Divine abilities');
editableRecord('Gear', 'prestigeSpecial', 'Prestige specials', PRESTIGE_SPECIALS);
editableTree('Gear', 'summonAbility', SUMMON_ABILITIES, { name: 'Name', desc: 'Description' }, () => 'Summon abilities');
editableTree('Gear', 'enchant', ENCHANTS, { name: 'Name' }, () => 'Enchantments');
editableTree('Gear', 'refine', REFINES, { name: 'Name' }, () => 'Refines');
editableTree('Gear', 'special', { special: SPECIAL_TYPE }, { name: 'Name' }, () => 'Gear kinds');
editableTree('Items', 'item', ITEMS, { name: 'Name', flavor: 'Flavour' }, () => 'Items');
editableData('Items', 'item', ATTUNEMENTS.map((a) => [a.id, a, 'Attunements']), { name: 'Name' });
editableTree('Shop', 'boost', BOOSTS, { name: 'Name' }, () => 'Boosts');
editableTree('Events', 'expertBuff', EXPERT_BUFFS, { name: 'Name' }, () => 'Expert buffs');
registerPlurals('Plurals', /^(monster|archetype|weapon|armor|acc|trinket|material|summon)\.[^.]+\.name$|^gear\.[^.]+\.summon\.name$/);


// ---- Unbound areas: the original twelve, reborn far stronger (see the Regression Tree's Unbound ring) ----

/** How many tiers deeper an Unbound area is than its original: the Unbound Woods is area 13. */
export const UNBOUND_TIERS = 12;
/**
 * How many tiers stronger an Unbound piece of gear is than its original (its weapon hit, stats, abilities and bane
 * are that tier's): as deep as its area (UNBOUND_TIERS), so the Unbound Woods' Commons already beat the Void Rift's
 * Exalted gear, and each Unbound area's gear is a step past the last's, as the original areas' are.
 */
export const UNBOUND_GEAR_TIERS = UNBOUND_TIERS;
/**
 * Unbound gear's star costs are worked out as if it were only this many tiers deeper (they were set on the paced
 * Regression chain, and the materials it's upgraded with drop no faster for the stronger stats).
 */
export const UNBOUND_COST_TIERS = 4;
/** Is this an Unbound copy's id (`u_…`)? (Functions, not arrows: the gear catalog calls them while the module loads.) */
export function isUnboundId(id: string): boolean {
  return id.startsWith('u_');
}
/** The id an Unbound copy copies (the id itself for an original). */
export function unboundBase(id: string): string {
  return isUnboundId(id) ? id.slice(2) : id;
}
/** An original's Unbound copy's id. */
export function unboundId<T extends string>(id: T): `u_${T}` {
  return `u_${id}` as `u_${T}`;
}

/** Gear stats (armor, accessories, banes) grow by this with tier, as the catalog's do (1 + 30% an area past the Graveyard). */
const tierStatScale = (t: number): number => 1 + 0.3 * (t - 3);
/** A weapon's base hit at a (fractional) tier, as weaponHit works it out. */
function tierHitAt(t: number): number {
  const c = Math.max(1, Math.min(TIER_HIT.length, t));
  const lo = Math.floor(c);
  return lo >= TIER_HIT.length ? TIER_HIT[TIER_HIT.length - 1] : TIER_HIT[lo - 1] * (TIER_HIT[lo] / TIER_HIT[lo - 1]) ** (c - lo);
}

const UNBOUND_MATERIAL_MAP = new Map<string, MaterialDef>();
/** An original material's Unbound copy: same name, colour and look; its own count. */
function unboundMaterialDef(id: UnboundMaterialId): MaterialDef {
  let d = UNBOUND_MATERIAL_MAP.get(id);
  if (!d) {
    const base = byId(MATERIALS, unboundBase(id));
    d = {...base, id, unboundOf: base.id as BaseMaterialId };
    UNBOUND_MATERIAL_MAP.set(id, d);
  }
  return d;
}
/** Every material's Unbound copy. */
export const UNBOUND_MATERIALS: MaterialDef[] = MATERIALS.map((m) => unboundMaterialDef(unboundId(m.id as BaseMaterialId)));

/**
 * How many times an original Totem's monster materials its Unbound copy takes: a few 5★ Unbound pieces' worth of each
 * (their costs climb with rarity). Its Guardian's own stay at two or three wins' worth.
 */
const UNBOUND_TOTEM_COST: Record<TotemArea, number> = {
  forest: 5e5, glade: 5e5, graveyard: 4e6, crypt: 4e6, depths: 2.5e7, caves: 2.5e7, mines: 2.5e7, peaks: 2e8, cliffs: 2e8, fortress: 1.5e9, meteors: 1.5e9,
};
/** The most of a material a Totem's recipe takes as "wins' worth" of its Guardian's (see UNBOUND_TOTEM_COST). */
const TOTEM_WINS_WORTH = 30;
/** The Unbound areas' Totems: made of Unbound materials, they raise one to the best Unbound area's health and gold. */
export const UNBOUND_TOTEMS: ItemDef[] = ITEMS.filter((it) => it.raises).map((base) => ({
  ...base,
  // (Read when shown: the original's name in the language in use.)
  get name() {
    return base.name;
  },
  id: unboundId(base.id) as ItemId,
  unboundOf: base.id,
  recipe: Object.fromEntries((Object.entries(base.recipe) as [BaseMaterialId, number][]).map(([m, n]) => [unboundId(m), n <= TOTEM_WINS_WORTH ? n : n * UNBOUND_TOTEM_COST[base.raises!]])),
  describe: () => txt('game.ITEMS_describe.totemUnbound', { area: areaDef(base.raises!).name }),
}));
ITEMS.push(...UNBOUND_TOTEMS);

const UNBOUND_GEAR_MAP = new Map<string, GearDef>();
/**
 * An original piece's Unbound copy: the same piece (name, look, rarity, built-in effects and modifier slots), made
 * from the Unbound copies of its materials, so it sits UNBOUND_TIERS deeper: its weapon hit is that tier's, and its
 * stats, abilities and bane grow as the catalog's do with tier.
 */
function unboundGearDef(id: UnboundGearId): GearDef {
  let d = UNBOUND_GEAR_MAP.get(id);
  if (d) return d;
  const base = byId(GEAR, unboundBase(id));
  const t0 = gearTier(base);
  const t1 = t0 + UNBOUND_GEAR_TIERS;
  const k = tierStatScale(t1) / Math.max(0.1, tierStatScale(t0));
  const hk = tierHitAt(t1) / tierHitAt(t0);
  const stats: GearDef['stats'] = {};
  for (const [s, v] of Object.entries(base.stats) as [GearStat, number][]) stats[s] = s === 'pierce' ? v : s === 'guard' ? Math.round(v * k) : s === 'range' ? Math.round(v * k) : Math.round(v * k * 1000) / 1000;
  const recipe: GearDef['recipe'] = {};
  for (const [m, n] of Object.entries(base.recipe) as [MaterialId, number][]) recipe[isUnboundId(m) ? m : unboundId(m as BaseMaterialId)] = n;
  d = {
   ...base,
    id,
    unboundOf: base.id as BaseGearId,
    recipe,
    tier: Math.round(t1 * 100) / 100,
   ...(base.hit ? { hit: Math.round(base.hit * hk * 10) / 10 } : {}),
    // Weapons' own stats are what kind of weapon they are; everything else grows with the tier.
    stats: base.weaponClass ? {...base.stats } : stats,
   ...(base.effect && 'base' in base.effect ? { effect: {...base.effect, base: base.effect.base * hk } as GearEffect } : {}),
   ...(base.bane ? { bane: {...base.bane, bonus: Math.round(base.bane.bonus * k * 1000) / 1000 } } : {}),
    // One more built-in effect than its original (the starting kit's copies have none: they're only stronger).
    builtIn: base.starter ? base.builtIn : unboundBuiltIns(base, id),
    starter: !!base.starter,
   ...(base.identity && 'base' in base.identity ? { identity: { ...base.identity, base: Math.round(base.identity.base * hk * 10) / 10 } as GearEffect } : {}),
  };
  // Armor and accessories: the table carried on past the Void Rift (their mix, at their Unbound tier).
  const mix = gearMix(base.id);
  if (!base.weaponClass && mix) rebuildGearStats(d, mix, t1);
  UNBOUND_GEAR_MAP.set(id, d);
  return d;
}
/** Every craftable piece's Unbound copy. */
export const UNBOUND_GEAR: GearDef[] = GEAR.filter((g) => !g.starter).map((g) => unboundGearDef(unboundId(g.id as BaseGearId)));
/**
 * The starting kit's Unbound copies (not craftable): with the Unbound Woods owned, a Regression starts you in these,
 * and buying it turns the starting pieces you have into them.
 */
export const UNBOUND_STARTERS: GearDef[] = GEAR.filter((g) => g.starter).map((g) => unboundGearDef(unboundId(g.id as BaseGearId)));

/**
 * An Unbound area's strength: the Void Rift's, carried on past it (the Unbound Woods is area 13, the Unbound Grove
 * area 14 …), with a difficulty bump on top. It keeps its name, look and monsters; its Guardian unlocks as quickly
 * as the original's (the same mastery).
 */
/**
 * Each Unbound area's monsters are this much tougher than the last's. Set on saves from the paced Regression chain,
 * giving a team the area before's Unbound gear (4★ weapon, 3★ the rest): at one strength, each area takes about 1.3
 * times the hits the last did (that gear alone keeps up with ×2.7), while the Regression Tree and levels gained
 * between areas (about ×1.5 an area along the chain) ease it back, so each new area is a small step up.
 */
export const UNBOUND_HP_STEP = 3.6;
/**
 * Unbound gold: ×UNBOUND_GOLD_STEP an area on the Void Rift's, ×UNBOUND_GOLD_BUMP. (For a while the first Unbound
 * areas paid less, while their monsters were too frail for the stronger Unbound gear; with their health back up,
 * the paced chain's Memory Shards need the full gold again.)
 */
export const UNBOUND_GOLD_STEP = 30;
export const UNBOUND_GOLD_BUMP = 1;
/**
 * Each Unbound Guardian's step on the last's: as much as the gear an area gives (a team in each area's Unbound
 * gear is about ×1.21 stronger than one in the last's, against the old ×2.5 Guardians).
 */
export const UNBOUND_GUARDIAN_STEP = 3.025;
/**
 * How an Unbound area's monsters' health sits against the trend it carries on: set so your Hunter, fresh from a
 * Regression with the Unbound Woods bought, needs about 7 hits a monster there (measured on the paced Regression
 * chain, after the first run's retune made the Void Rift's monsters four times tougher). You first fight there
 * fresh from a Regression, in the starting kit, which is Unbound by then: the Unbound Short Sword hits about 468
 * times as hard as the Short Sword that was measured with, so the health is that much more (0.1528 × 467.8).
 */
export const UNBOUND_BUMP = 71.5;
/**
 * The same for an Unbound area's Guardian: set so it falls as quickly as it did to a team in its area's Unbound
 * gear before that gear was made twelve tiers deeper (about 450 times more damage in the Unbound Woods), and the
 * Unbound Time Eater stays the long fight it was.
 */
export const UNBOUND_GUARDIAN_BUMP = 2.98; // 0.818 × 31B / 8.5B: kept where it was when the Time Eater's health came down
const UNBOUND_AREA_MAP = new Map<AreaId, AreaDef>();
export function unboundAreaDef(area: AreaId): AreaDef {
  let d = UNBOUND_AREA_MAP.get(area);
  if (d) return d;
  const base = areaDef(area);
  const rift = AREAS[AREAS.length - 1];
  const n = AREAS.findIndex((a) => a.id === area) + 1; // steps past the Void Rift: the Woods 1, the Grove 2 …
  d = {
   ...base,
    // The Void Rift alone becomes Bound (sealed, so the Time Eater can't escape through it).
    name: area === 'rift' ? `${txt('game.unboundAreaDef.bound', { name: base.name })}` : `${txt('game.unboundAreaDef.unbound', { name: base.name })}`,
    hp: rift.hp * UNBOUND_HP_STEP ** n * UNBOUND_BUMP,
    gold: rift.gold * UNBOUND_GOLD_STEP ** n * UNBOUND_GOLD_BUMP,
    speed: Math.min(70, rift.speed + 2 * n),
    guardian: rift.guardian * UNBOUND_GUARDIAN_STEP ** n * UNBOUND_GUARDIAN_BUMP,
  };
  UNBOUND_AREA_MAP.set(area, d);
  return d;
}
