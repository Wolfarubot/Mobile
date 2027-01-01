import { cleanEarnings, type EarnEntry } from './earnings';
import { PRESTIGE } from './prestige';
import { EXPERT_BUFFS, EXPERT_BUFF_CAP, EXPERT_STAR_PAR,
  ATTUNEMENTS,
  attunable,
  type DamageType, MAX_ATTUNEMENTS } from './balance';
import { DEFAULT_LOOK, readLook, type MainLook } from './mainLook';
import {
  ASCENDED_TREES,
  SLAYER_TREE,
  AREAS,
  TOTEM_MAX_SEC,
  ENEMIES,
  ENERGY_MAX,
  EVENTS,
  MINIGAME_BUFFS,
  type MinigameId,
  SONGS,
  type SongId,
  type Quest,
  PREMIUM_IDS,
  BOOST_IDS,
  BOOST_MAX_SEC,
  BOOST_TIERS,
  type BoostId,
  PREMIUM_UPGRADES,
  premiumItem,
  OLD_ENERGY_ITEMS,
  AUTO_EMPOWER_SHARES,
  MERCHANT_MATERIALS,
  MONSTER_EVO_TREES,
  GEAR,
  GEAR_COST_GROWTH,
  GEAR_STAR_POWER,
  gearDef,
  itemCost,
  itemLevels,
  MAX_STARS,
  modSlotCount,
  MOD_QUALITY_STEPS,
  REFINES,
  ENCHANTS,
  type EnchantId,
  type RefineStat,
  starsFromLevel,
  HUNTERS,
  ITEMS,
  REMOVED_IDOLS,
  MATERIALS,
  UNBOUND_MATERIALS,
  UNBOUND_GEAR,
  UNBOUND_STARTERS,
  SKILL_TREES,
  RARITIES,
  type Rarity,
  type AreaId,
  type EnemyId,
  type GearId,
  type HunterId,
  type ItemDef,
  type ItemId,
  type MaterialId,
  TAP_ABILITIES,
  type TapAbilityId,
  MAX_EMPOWER_SESSIONS,
  levelFromTrains,
  EMPOWER_SESSIONS_PER_LEVEL,
  skillNode,
} from './balance';

export interface QuestState {
  day: string;
  week: string;
  daily: Quest[];
  weekly: Quest[];
  dailyClaimed: boolean;
  weeklyClaimed: boolean;
  /** Today's check-in bonus collected. */
  checkIn: boolean;
  /** Today's dailies all done (counted once toward the weekly quest). */
  dailyDone: boolean;
  /** Energy ads watched today. */
  ads: number;
  /** Total kills when the day / week began (kill quests count from there). */
  dayKills: number;
  weekKills: number;
}

export const newQuests = (): QuestState => ({ day: '', week: '', daily: [], weekly: [], dailyClaimed: false, weeklyClaimed: false, checkIn: false, dailyDone: false, ads: 0, dayKills: 0, weekKills: 0 });

export interface EventState {
  runs: number;
  completed: number;
  /** A minigame's best score. */
  best?: number;
  /** Its best Expert score (Expert opens once its area is Unbound). */
  bestExpert?: number;
  /** Play the Expert version (the Play button's choice, kept). */
  expert?: boolean;
  /** A minigame played at least once, ever (kept through every Regression): its leaderboards show from then on. */
  played?: boolean;
}

export type BuyAmount = 1 | 5 | 10 | 100 | 'max';
/** The Train switch's choices, and the Empower switch's (its own choice, kept apart from Train's). */
export const TRAIN_AMOUNTS: BuyAmount[] = [1, 10, 100, 'max'];
export const EMPOWER_AMOUNTS: BuyAmount[] = [1, 5, 10, 'max'];

export interface BestiaryEntry {
  unlocked: boolean;
  /** Empower sessions bought (they set the monster's level). */
  empower: number;
  /** Ranks in each evolution-tree node. */
  evo: Record<string, number>;
  /** How many of this monster have been slain (on the field, stationed and offline). */
  kills: number;
}

export interface AreaState {
  unlocked: boolean;
  /** Kills here (by anyone) toward challenging the area's Guardian. */
  kills: number;
  /** Lifetime stats for the Areas tab. */
  gold: number;
  escaped: number;
  knockouts: number;
}

/** Gold training and the skill points spent from it (see levelFromTrains). */
export interface Training {
  /** Training sessions so far: each adds damage; enough of them raise the level. */
  trains: number;
  /** Ranks bought in each skill-tree node (by node id). */
  skills: Record<string, number>;
  /** Guild Hunters: `trains` when they ascended (their level curve restarts from there). */
  ascendAt?: number;
  /** Ranks in their ascended tree. */
  skills2?: Record<string, number>;
  /** Your Hunter: the tap ability equipped (unlocked in the skill tree; none = a plain blast). */
  tapAbility?: TapAbilityId;
}

export interface HunterState extends Training {
  recruited: boolean;
  /** Has met what it takes to recruit them (it stays met; see Game.hunterAvailable). */
  met?: boolean;
  /** Area they're stationed in, earning in the background (null = resting). */
  station: AreaId | null;
}

/** One crafted piece of equipment in the inventory. */
export interface GearItem {
  uid: number;
  base: GearId;
  /** 1★ when crafted, up to MAX_STARS. */
  stars: number;
  /** Modifier slots (Very Rare and up, see MOD_SLOTS): each empty (null) or holding a modifier. */
  mods?: Array<GearMod | null>;
  /** The damage type it's attuned to (an Attunement used on it), in place of its own: see pieceDef. */
  attuned?: DamageType;
  /** A paid-for roll waiting on you to pick one of its choices (kept if you close the window). */
  pending?: PendingMod;
  /**
   * Everything spent on it (crafting, stars, every Refine and Enchant roll), counted toward Memory Shards when you
   * regress. Missing on pieces from before it was tracked: those are estimated from their stars and modifiers.
   */
  invested?: Invested;
  /** Enhanced Forging: the roll you paid for earned this piece a free one. */
  freeRoll?: boolean;
  /** Masterwork: its second star came free when crafted (salvaging doesn't return it). */
  freeStar?: boolean;
}

/** Gold and materials spent on something. */
export interface Invested {
  gold: number;
  mats: Partial<Record<MaterialId, number>>;
}

/** Regression: going back to the start of the game, keeping your Hunters' levels, for Memory Shards. */
export interface RegressionState {
  /** You can regress (the Time Eater has swallowed the first run). */
  unlocked: boolean;
  /** Regressions so far. */
  runs: number;
  /** Memory Shards held. */
  shards: number;
  /** Memory Shards earned in all, ever. */
  totalShards: number;
  /** Ranks bought in each Regression Tree node. */
  tree: Record<string, number>;
  /** Item Prestige: progress toward each piece's feat (by original gear id), and the pieces Prestiged. */
  /** Item Prestige: each piece's progress on each part of its feat, Hand It Down's kills by Hunter (`key#part`), and the Prestiged. */
  prestige: { prog: Record<string, number[]>; done: string[]; hands?: Record<string, Partial<Record<string, number>>> };
  /** Epoch ms the current run began (the first run: when the save was made). */
  runStart: number;
  /** Perpetual Growth: the most of your gold one purchase may cost (one of AUTO_EMPOWER_SHARES). */
  autoShare: number;
  /** Gold earned in all (stats.totalGold) when this run began: the run's own earnings are what's been earned since. */
  goldAtStart: number;
  /**
   * Materials gained in all (stats.matGained) when this run began: a recipe is known once all its materials have been
   * gathered this run (or are on hand), so Regression hides them again.
   */
  matsAtStart: Partial<Record<MaterialId, number>>;
  /** Unbound materials found: a monster that drops one has been slain in its Unbound area (kept for good). */
  ubFound: MaterialId[];
  /** Unbound areas you've been to since they became Unbound (the first time plays AppUI.unboundReveal). */
  ubEntered: AreaId[];
}

/** A modifier on a piece of gear: a Refine stat (Kargesh) or an Enchantment (Marceline). */
/** `q` is its rolled quality step (0 to MOD_QUALITY_STEPS; the top step is a perfect roll). */
/** Enchantments also roll `p`, their power step (an infusion's bonus, an ability's damage). */
/** A rolled modifier: its quality step (and an Enchantment's power step), and `t`, the rarities above its gear its
 * ceiling reached when rolled (Enhanced / Ultimate Modification). */
export type GearMod = { kind: 'refine'; stat: RefineStat; q: number; t?: number } | { kind: 'enchant'; id: EnchantId; q: number; p?: number; t?: number };

/** A roll's choices for a slot, waiting to be picked. */
export interface PendingMod {
  slot: number;
  kind: 'refine' | 'enchant';
  options: GearMod[];
}

/** Who can wear gear: your Hunter ('main') or a recruited Hunter. */
export type Wearer = 'main' | HunterId;

/** Totals from simulated time on an area's battlefield, for one group of Hunters at one strength (`sig`). */
export interface FieldSample {
  group: Wearer[];
  /** The group's strength and the area's monsters when it was measured (Game.sampleSig). */
  sig: string;
  /** Seconds of battle measured. */
  seconds: number;
  kills: Partial<Record<EnemyId, number>>;
  gold: number;
  materials: Partial<Record<MaterialId, number>>;
  /** Knockouts, seconds spent knocked out, and kills, per Hunter. */
  stuns: Partial<Record<Wearer, number>>;
  down: Partial<Record<Wearer, number>>;
  hunterKills: Partial<Record<Wearer, number>>;
  /** Damage each Hunter dealt (missing on samples from before it was measured). */
  damage?: Partial<Record<Wearer, number>>;
}

/** The main menu tabs, in their default order. */
export const TAB_IDS = ['hunters', 'inventory', 'beasts', 'events', 'areas'] as const;
export type TabId = (typeof TAB_IDS)[number];

/** A saved tab order, keeping known tabs once each and appending any that are missing. */
function readTabOrder(v: unknown): TabId[] {
  // The Inventory tab used to be called Equipment.
  const renamed = Array.isArray(v) ? v.map((t) => (t === 'equipment' ? 'inventory' : t)) : v;
  const saved = Array.isArray(renamed) ? renamed.filter((t): t is TabId => (TAB_IDS as readonly unknown[]).includes(t)) : [];
  const order = [...new Set(saved)];
  for (const t of TAB_IDS) if (!order.includes(t)) order.push(t);
  return order;
}

/** A boost running: its bonus, seconds left, and the seconds it had when last bought (its icon drains against that). */
export interface Boost {
  value: number;
  left: number;
  full: number;
}

export interface GameState {
  version: number;
  gold: number;
  /** Where your main Hunter is fighting. */
  area: AreaId;
  areas: Record<AreaId, AreaState>;
  /** Your Hunter's training and skills. */
  main: Training;
  /** Which enemy types spawn and their Swarm/Bounty levels. */
  bestiary: Record<EnemyId, BestiaryEntry>;
  hunters: Record<HunterId, HunterState>;
  materials: Record<MaterialId, number>;
  items: Record<ItemId, number>;
  /** Attunements ready to use, by damage type: crafted, and their element harnessed from a swarm. Used up on weapons. */
  attunements: Partial<Record<DamageType, number>>;
  /** Attunements crafted, still to be harnessed from a swarm. */
  unharnessed: Partial<Record<DamageType, number>>;
  /** Swarms survived whose element is still to be picked (the pop-up waits for you). */
  harnessing: string[];
  /** Every crafted piece of gear, equipped or not. */
  inventory: GearItem[];
  /**
   * Every kind of gear you've ever crafted (loot is mostly pieces from this list). Saves from before it was kept start
   * with every piece in the inventory that cost materials (crafted, not looted).
   */
  crafted: GearId[];
  /** Gear uid in each of a Hunter's slots (null = empty), indexed like their slot list. */
  equipment: Partial<Record<Wearer, Array<number | null>>>;
  nextGearUid: number;
  /** Epoch ms of the last save; used to compute offline progress. */
  lastSeen: number;
  /**
   * What a background copy of the battlefield measured for the group farming each area (see sampler.ts): offline
   * gains and stationed Hunters earn at these rates instead of the estimate in Game.farmRates.
   */
  samples: Partial<Record<AreaId, FieldSample>>;
  /** Player preferences (Settings page). */
  settings: {
    leftHanded: boolean;
    /** Your Hunter's name ('' shows as "You"). */
    name: string;
    /** Your Hunter's look: head, body, skin tone and eye colour (see mainLook.ts). */
    look: MainLook;
    /** Left-to-right order of the main menu tabs. */
    tabOrder: TabId[];
    /** Font chosen in Settings (an id from ui/fonts). */
    font: string;
    /** The DPS meter on the battlefield, and which corner it sits in. */
    dps: boolean;
    dpsCorner: DpsCorner;
    /** The pick-up pop-ups (materials just gained) on the battlefield, and which corner they sit in. */
    pickups: boolean;
    pickupCorner: DpsCorner;
    /** A pop-up along the bottom of the battlefield for each piece of loot (when they come quickly, they join the pick-ups instead). */
    lootPopups: boolean;
    /** Phone notifications while away: offline gains full, Event energy full. */
    notifyOffline: boolean;
    notifyEnergy: boolean;
    /** Leaderboard uploads: scores go up under the account's generated name. Null until asked (after a first minigame). */
    lbUpload: boolean | null;
    /** Where the event timer and Guardian health bar go: the battlefield's top or bottom edge. */
    hudPos: HudPos;
    /** Cooldown icons on the battlefield (abilities recharging), and which edge they sit on. */
    cooldowns: boolean;
    cooldownPos: CooldownPos;
    /** "RELOADING!" over Hunters whose gun is reloading, and whether it's above or below them. */
    reloads: boolean;
    reloadPos: ReloadPos;
    /** 'fancy' adds effects (pixels at the reload text's fading edge, a glowing line on refilling icons). */
    reloadStyle: IndicatorStyle;
    /** The reload indicator's "SUMMONING!" for tomes (off by default: summoning isn't a reload). */
    summonText: boolean;
    cooldownStyle: IndicatorStyle;
    /** Tooltips with the numbers (proc chances, damage, durations); off: what each thing does, in plain words. */
    advancedTips: boolean;
    /** Holding Train (or Empower) on a card asks first before training to the max; off: it just trains to the max. */
    maxTrainPopup: boolean;
    /** Salvaging a piece above 2★ or with modifiers asks first (Settings → Gameplay). */
    salvageConfirm: boolean;
    /** Holding a Hunter's card asks first before spending their skill points; off: it just spends them. */
    autoSkillPopup: boolean;
    /** Travelling from an Unbound area to a normal one warns first; off: it just travels. */
    leaveUnboundPopup: boolean;
    /** Holding a monster's card asks first before spending its evolution points; off: it just spends them. */
    autoEvoPopup: boolean;
    /** Rarities of looted gear to salvage the moment it drops (Equipment → Auto Salvage, from the Restless Graveyard). */
    autoSalvage: Rarity[];
    /** Which visual effects show (damage numbers by kind, status effects by kind). All on by default. */
    fx: Record<FxKey, boolean>;
    /** Area effects (puddles, explosions, fireballs, bursts, auras): pixel squares ('fancy') or plain circles ('basic'). */
    aoeStyle: IndicatorStyle;
    /** Menu look: parchment & wood tinted by the area (default), or the original flat cards. */
    uiStyle: UiStyle;
    /** A white outline round Hunters, monsters and their projectiles, for legibility: how strong (Low by default). */
    clarity: ClarityLevel;
    /** Vibration on button presses and battlefield taps (Medium by default). */
    haptics: HapticLevel;
    /** Rotate (default) follows the phone; the others lock the screen that way round (on the phone app). */
    orientation: Orientation;
    /** Highest battlefield frame rate: Auto is 60, or 30 while the phone struggles; 30 or 60 save battery; 'max' follows the screen (up to 120 on some phones). */
    fps: FrameRate;
    /** How big all text is drawn: Medium is the size the UI was laid out for; Small and Large go a step either way. */
    textSize: TextSize;
    /** In landscape, where a recipe's card opens: over the battlefield (default) or over the menu's column. */
    /** In landscape, where pop-ups (and a recipe's card) open: over the menu's column (leaving the battlefield clear) or over the battlefield. */
    popupPos: PopupPos;
    /** A recipe's card opens in its large version (its arrow toggles it; the last choice is kept for the next). */
    craftCardBig: boolean;
    /** In a Hunter's gear picker, the piece worn is shown in full (its arrow folds it to a short card, and is remembered). */
    wornCardFull: boolean;
    /** Sound effects and music: switches and volumes. */
    audio: AudioSettings;
  };
  /** One-time tutorial moments already shown. */
  flags: {
    eventsIntro: boolean;
    /** The first-launch welcome has been shown. */
    welcome: boolean;
    /** The "you can train your Hunter" tip has been shown. */
    trainIntro: boolean;
    /** Empower is unlocked (100 slimes slain) and its intro has been shown. */
    empowerIntro: boolean;
    /** The "you can craft your first item" tip has been shown. */
    craftIntro: boolean;
    /** The tip shown when you can first afford to unlock the wolf (also explains the full-screen menu). */
    wolfIntro: boolean;
    /** The quest log is open (you've reached the Restless Graveyard) and its intro has been shown. */
    questsIntro: boolean;
    /** The "how minigames work" tip, shown once the first minigame opens. */
    minigameIntro: boolean;
    /** The "Introducing Feedback" announcement has been shown. */
    feedbackIntro: boolean;
    /** The tip on holding Train / Empower and holding a card's Expand (first Hunter or monster at Lv 5). */
    quickTrainIntro: boolean;
    /** The tip on salvaging (Mass Salvage and Auto Salvage), shown once 100 pieces fill the inventory. */
    salvageIntro: boolean;
    /** The tip on Unbound areas, shown once the Unbound Woods is yours. */
    unboundIntro: boolean;
    /** The first time a piece's Salvage button is pressed: what salvaging does. */
    salvageExplained: boolean;
  };
  /** Per event: seconds of cooldown left, times started and times completed (a Guardian beaten, a swarm survived). */
  events: Record<string, EventState>;
  /** Permanent upgrade items owned (PREMIUM_ITEMS ids). */
  premium: string[];
  /** Boosts running (Exalted Gems, the Shop): each kind's bonus, seconds left, and what it had when last bought (`full`). */
  boosts: Partial<Record<BoostId, Boost>>;
  /** Today's items on sale in the Shop. */
  shop: { day: string; items: string[] };
  /** The Monster Merchant's materials today, and those already traded today. */
  merchant: { day: string; offers: MaterialId[]; traded: MaterialId[] };
  /** Exalted Gems: the premium currency. */
  gems: number;
  /** Ads have been removed (a purchase): no ad offers, a bigger energy bar, the check-in bonus without an ad. */
  noAds: boolean;
  /** Store purchases already delivered (their transaction keys, newest last), so none is ever granted twice. */
  iapTx: string[];
  /** Times the leaderboard name was rerolled (the name is made from the account id and this). */
  lbRoll: number;
  /** Today's and this week's quests (keys are the local date, and the date of the week's Monday). */
  quests: QuestState;
  /** Well Rested: the local date (dayKey) the day's free minigame play was last used ('' if never). */
  freePlayDay: string;
  /** Call to Arms: a free swarm saved up while you were away, kept until you start one. */
  freeSwarm: boolean;
  /** A minigame play saved up by Daydreams while you were away: the next one costs no energy (after the day's Well Rested one). */
  freeMinigame: boolean;
  /**
   * The Totem standing, if any: its area is raised to your newest area's health and gold. `sample`: what was measured
   * there before it, for when it comes down.
   */
  totem: { area: AreaId; sample?: FieldSample } | null;
  /** Each area's Totem's charge: seconds it can still stand (real ones: they run down while it does, played or away). */
  totemCharge: Partial<Record<AreaId, number>>;
  /** Minigame buffs: seconds left of a timed one, charges of a charge one. */
  buffs: Partial<Record<MinigameId, number>>;
  /** Expert buffs (EXPERT_BUFFS): seconds left, the stars of the play that last filled each, and what it's aimed at. */
  expertBuffs: Partial<Record<MinigameId, { left: number; stars: number }>>;
  /** Divine abilities: seconds until each piece's is ready (by its uid), and the pieces held for a tap. */
  divine: { cd: Record<string, number>; hold: number[] };
  /** The Pixie Serenade's songs: the one last picked, and the best scores on each but Magic Temple (whose are the event's). */
  songs: { pick: SongId; best: Partial<Record<SongId, number>>; bestExpert: Partial<Record<SongId, number>> };
  /** What each aimable Expert buff is aimed at (a monster, or an area), kept between plays. */
  expertTargets: Partial<Record<MinigameId, string>>;
  /** Seconds a timed buff works at double strength (from a Rift Echo play). */
  echo: Partial<Record<MinigameId, number>>;
  regression: RegressionState;
  /** Event energy (refilling over time up to ENERGY_MAX; an ad can overcharge it past that): every event costs some. */
  energy: number;
  /** What the player has already looked at, so new things can be flagged with a "!". */
  seen: SeenState;
  /** Blessings from Kargesh's and Marceline's minigames: extra quality rolls for your next Refine / Enchant. */
  blessings: { refine: number; enchant: number };
  buyAmount: BuyAmount;
  /** How many sessions the full monster view's Empower button buys (its own ×1/×5/×10/MAX switch). */
  empowerAmount: BuyAmount;
  /** One-time tips that came due while you were away, waiting behind the battlefield's envelope (oldest first). */
  mailbox: string[];
  /** What the last two days brought in, playing and away (see earnings.ts). */
  earnings: EarnEntry[];
  stats: {
    totalKills: number;
    totalGold: number;
    taps: number;
    escaped: number;
    guardians: number;
    /** Kills per Hunter (you are 'main'). */
    hunterKills: Partial<Record<Wearer, number>>;
    /** Pieces of gear looted from monsters. */
    looted?: number;
    /** Times you've held a Train button to train to the max (the fifth brings a tip about holding cards). */
    maxTrainHolds?: number;
    /** Every material ever gained, per material (spending doesn't lower it). */
    matGained: Partial<Record<MaterialId, number>>;
    /** Lifetime records for the Account page (all kept through Regression). Counted from when they were added. */
    /** Epoch ms the save was started (older saves: their current run's start). */
    started: number;
    /** Seconds played with the game open, and seconds away that were paid out. */
    played: number;
    away: number;
    /** Gear crafted, stars added to gear, pieces salvaged (by hand or Auto Salvage), Upgrades crafted. */
    gearCrafted: number;
    starsAdded: number;
    salvaged: number;
    upgrades: number;
    /** Refine and Enchant rolls, and rerolls of either. */
    refines: number;
    enchants: number;
    rerolls: number;
    /** Hunters recruited, Empower sessions, Evolution ranks. */
    recruits: number;
    empowers: number;
    evolves: number;
    /** Swarms survived, minigames finished with a score, daily and weekly quest sets collected. */
    swarms: number;
    minigames: number;
    dailies: number;
    weeklies: number;
    /** The highest DPS (your Hunter's) and gold per second seen. */
    bestDps: number;
    bestGps: number;
    /** The fastest run that ended in a Regression (seconds; 0 before the first) and the most shards one paid. */
    fastestRun: number;
    mostShards: number;
    /** Guardians ever beaten (area ids; `u-<area>` for an Unbound area's): they've lost their hyper armor. */
    guardiansWon?: string[];
  };
}

export const SAVE_VERSION = 35;

/** What Prestige's point feats asked of the games Ricochet, Spirit Slide and Golem Works replaced (v35), by what they ask now. */
const OLD_POINT_FEATS: Partial<Record<MinigameId, Record<number, number>>> = {
  shootingGallery: { 1150: 460, 1200: 480, 1250: 500, 1300: 520 },
  icebreaker: { 2100: 420 },
  clockworkTower: { 6600: 400 },
};

/** Things already looked at: Journal entries read, recipes, monsters and events seen, and gear up to a uid. */
export interface SeenState {
  /** Journal entries read. */
  journal: string[];
  /** Journal entries unlocked (kept for good: a Regression resets what unlocked most of them). */
  journalFound: string[];
  recipes: string[];
  beasts: string[];
  /** Ready events already seen in the Events tab (an event leaves this list when it next runs or cools down). */
  events: string[];
  /** Gear with a uid up to this has been seen in the Equipment list. */
  gearUid: number;
  /** Newer gear (past gearUid) already looked at by opening its card: its "!" goes then, not only on leaving the list. */
  gearOpened: number[];
  /** Set once the lists above have been filled for a save from before they existed (everything counts as seen). */
  init: boolean;
}

/** Gear that was replaced, and what saves holding it get instead. */
const RENAMED_GEAR: Record<string, GearItem['base']> = {
  huntingBow: 'forestBow',
  fangDagger: 'beastBlade',
  goblinSword: 'slimeSword',
  apprenticeWand: 'slimeWand',
  leatherVest: 'furCoat',
  apprenticeRobe: 'furCoat',
  luckyCharm: 'fangTalisman',
};

const zeroes = <K extends string>(ids: { id: K }[]): Record<K, number> =>
  Object.fromEntries(ids.map((x) => [x.id, 0])) as Record<K, number>;

const byId = <K extends string, V>(ids: { id: K }[], make: (id: K, i: number) => V): Record<K, V> =>
  Object.fromEntries(ids.map((x, i) => [x.id, make(x.id, i)])) as Record<K, V>;

export function newGame(now = Date.now()): GameState {
  return {
    version: SAVE_VERSION,
    gold: 0,
    area: 'forest',
    areas: byId(AREAS, (_, i) => ({ unlocked: i === 0, kills: 0, gold: 0, escaped: 0, knockouts: 0 })),
    main: { trains: 0, skills: {} },
    bestiary: byId(ENEMIES, (id) => ({ unlocked: ENEMIES.find((e) => e.id === id)!.unlock === 0, empower: 0, evo: {}, kills: 0 })),
    hunters: byId(HUNTERS, () => ({ recruited: false, trains: 0, skills: {}, station: null })),
    materials: zeroes([...MATERIALS, ...UNBOUND_MATERIALS]),
    items: zeroes(ITEMS),
    attunements: {},
    unharnessed: {},
    harnessing: [],
    // Starting gear: a Training Sword and Common Garb on your Hunter, and a Training Bow and Training Wand to try.
    inventory: [
      { uid: 1, base: 'shortSword', stars: 1 },
      { uid: 2, base: 'commonClothes', stars: 1 },
      { uid: 3, base: 'shortBow', stars: 1 },
      { uid: 4, base: 'trainingWand', stars: 1 },
    ],
    equipment: { main: [1, 2, null] },
    crafted: [],
    nextGearUid: 5,
    lastSeen: now,
    samples: {},
    settings: { leftHanded: false, name: '', look: { ...DEFAULT_LOOK }, tabOrder: [...TAB_IDS], font: 'terminal', dps: true, dpsCorner: 'tr', pickups: true, pickupCorner: 'bl', lootPopups: true, notifyOffline: true, notifyEnergy: true, lbUpload: null, hudPos: 'bottom', cooldowns: true, cooldownPos: 'top', reloads: true, reloadPos: 'above', reloadStyle: 'fancy', summonText: false, cooldownStyle: 'fancy', advancedTips: false, maxTrainPopup: true, salvageConfirm: true, autoSkillPopup: true, leaveUnboundPopup: true, autoEvoPopup: true, autoSalvage: [], fx: allFx(), aoeStyle: 'fancy', uiStyle: 'parchment', clarity: 'low', haptics: 'medium', orientation: 'rotate', fps: 'auto', textSize: 'medium', popupPos: 'menu', wornCardFull: true, craftCardBig: false, audio: defaultAudio() },
    flags: { eventsIntro: false, welcome: false, trainIntro: false, empowerIntro: false, craftIntro: false, wolfIntro: false, minigameIntro: false, questsIntro: false, feedbackIntro: false, quickTrainIntro: false, salvageIntro: false, unboundIntro: false, salvageExplained: false },
    blessings: { refine: 0, enchant: 0 },
    energy: ENERGY_MAX,
    buffs: {},
    expertBuffs: {},
    divine: { cd: {}, hold: [] },
    songs: { pick: 'magicTemple', best: {}, bestExpert: {} },
    expertTargets: {},
    echo: {},
    gems: 0,
    premium: [],
    boosts: {},
    shop: { day: '', items: [] },
    merchant: { day: '', offers: [], traded: [] },
    regression: { unlocked: false, runs: 0, shards: 0, totalShards: 0, tree: {}, prestige: { prog: {}, done: [] }, runStart: now, autoShare: AUTO_EMPOWER_SHARES[0], goldAtStart: 0, matsAtStart: {}, ubFound: [], ubEntered: [] },
    noAds: false,
    iapTx: [],
    earnings: [],
    lbRoll: 0,
    quests: newQuests(),
    freePlayDay: '',
    freeSwarm: false,
    freeMinigame: false,
    totem: null,
    totemCharge: {},
    events: Object.fromEntries(EVENTS.map((e) => [e.id, { runs: 0, completed: 0 }])),
    seen: { journal: [], journalFound: [], recipes: [], beasts: [], events: [], gearUid: 3, gearOpened: [], init: true },
    buyAmount: 1,
    empowerAmount: 1,
    mailbox: [],
    stats: {
      totalKills: 0, totalGold: 0, taps: 0, escaped: 0, guardians: 0, hunterKills: {}, matGained: {},
      started: now, played: 0, away: 0, gearCrafted: 0, starsAdded: 0, salvaged: 0, upgrades: 0, refines: 0, enchants: 0, rerolls: 0,
      recruits: 0, empowers: 0, evolves: 0, swarms: 0, minigames: 0, dailies: 0, weeklies: 0, bestDps: 0, bestGps: 0, fastestRun: 0, mostShards: 0, guardiansWon: [],
    },
  };
}

export const COOLDOWN_POSITIONS = ['top', 'bottom', 'left', 'right'] as const;
export const DPS_CORNERS = ['tl', 'tr', 'bl', 'br'] as const;
export type DpsCorner = (typeof DPS_CORNERS)[number];
export const HUD_POSITIONS = ['top', 'bottom'] as const;
export type HudPos = (typeof HUD_POSITIONS)[number];
export type CooldownPos = (typeof COOLDOWN_POSITIONS)[number];
export const RELOAD_POSITIONS = ['above', 'below'] as const;
export const INDICATOR_STYLES = ['fancy', 'basic'] as const;
export type IndicatorStyle = (typeof INDICATOR_STYLES)[number];
export const UI_STYLES = ['parchment', 'classic'] as const;
export type UiStyle = (typeof UI_STYLES)[number];
/** The Clarity Border's strengths: how opaque the white outline round characters and projectiles is. */
export const CLARITY_LEVELS = ['off', 'low', 'moderate', 'strong'] as const;
export type ClarityLevel = (typeof CLARITY_LEVELS)[number];
/** Haptic feedback on presses and taps: off, or how strong. */
export const HAPTIC_LEVELS = ['off', 'light', 'medium', 'strong'] as const;
/** Screen orientation: follow the phone's rotation, or lock to portrait or one way round in landscape. */
export const ORIENTATIONS = ['rotate', 'portrait', 'landscapeLeft', 'landscapeRight'] as const;
export type Orientation = (typeof ORIENTATIONS)[number];
export type HapticLevel = (typeof HAPTIC_LEVELS)[number];
export const FRAME_RATES = ['auto', '30', '60', 'max'] as const;
export type FrameRate = (typeof FRAME_RATES)[number];
export const TEXT_SIZES = ['small', 'medium', 'large'] as const;
export type TextSize = (typeof TEXT_SIZES)[number];
export const POPUP_POSITIONS = ['menu', 'battlefield'] as const;
export type PopupPos = (typeof POPUP_POSITIONS)[number];
/** Sound effect volume: off, or how loud. */
/**
 * Audio: a switch for all of it, and under it one each for music and sound effects; a volume (0-100) for all of it,
 * for music and for sound effects. Switching one off keeps its volume for when it's switched back on.
 */
export interface AudioSettings {
  on: boolean;
  musicOn: boolean;
  sfxOn: boolean;
  master: number;
  music: number;
  sfx: number;
}
export const defaultAudio = (): AudioSettings => ({ on: true, musicOn: true, sfxOn: true, master: 80, music: 70, sfx: 80 });

/** Reads saved audio settings, or the old Off / Low / Medium / High sound and music levels they replaced. */
function readAudio(settings: Record<string, unknown> | undefined): AudioSettings {
  const d = defaultAudio();
  const a = settings?.audio as Partial<AudioSettings> | undefined;
  const vol = (v: unknown, fallback: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(100, Math.round(v))) : fallback);
  const bool = (v: unknown, fallback: boolean) => (typeof v === 'boolean' ? v : fallback);
  if (a && typeof a === 'object')
    return { on: bool(a.on, d.on), musicOn: bool(a.musicOn, d.musicOn), sfxOn: bool(a.sfxOn, d.sfxOn), master: vol(a.master, d.master), music: vol(a.music, d.music), sfx: vol(a.sfx, d.sfx) };
  const OLD: Record<string, number> = { low: 40, medium: 70, high: 100 };
  const old = (v: unknown, fallback: number): [boolean, number] => (v === 'off' ? [false, fallback] : [true, OLD[v as string] ?? fallback]);
  const [sfxOn, sfx] = old(settings?.sound, d.sfx);
  const [musicOn, music] = old(settings?.music, d.music);
  return { ...d, sfxOn, sfx, musicOn, music };
}
export type ReloadPos = (typeof RELOAD_POSITIONS)[number];

/** Effect switches in Settings: the damage numbers and status effect groups, and each kind within them. */
export const FX_KEYS = [
  'damage',
  'dmgNormal',
  'dmgCrit',
  'dmgResist',
  'dmgWeak',
  'status',
  'burn',
  'poison',
  'bleed',
  'chill',
  'acid',
  'radiant',
  'decay',
  'arcane',
  'void',
] as const;
export type FxKey = (typeof FX_KEYS)[number];
const allFx = (): Record<FxKey, boolean> => Object.fromEntries(FX_KEYS.map((k) => [k, true])) as Record<FxKey, boolean>;

export function serialize(state: GameState): string {
  return JSON.stringify(state);
}

/** Merge saved records onto defaults, ignoring ids that no longer exist. */
function mergeRecord<K extends string, V extends object>(base: Record<K, V>, saved: unknown): Record<K, V> {
  const out = { ...base };
  if (saved && typeof saved === 'object')
    for (const [k, v] of Object.entries(saved)) if (k in out && v && typeof v === 'object') out[k as K] = { ...out[k as K], ...v };
  return out;
}

function mergeNumbers<K extends string>(base: Record<K, number>, saved: unknown): Record<K, number> {
  const out = { ...base };
  if (saved && typeof saved === 'object')
    for (const [k, v] of Object.entries(saved)) if (k in out && typeof v === 'number' && Number.isFinite(v)) out[k as K] = v;
  return out;
}

/** Keeps only ranks in nodes that exist in this wearer's tree, capped at each node's max. */
function cleanSkills(who: Wearer, saved: unknown): Record<string, number> {
  return cleanRanks(SKILL_TREES[who], saved);
}

/** Saved ranks, kept only for nodes of `nodes` and capped at their max. */
function cleanRanks(nodes: ReadonlyArray<{ id: string; maxRank: number }>, saved: unknown): Record<string, number> {
  if (!saved || typeof saved !== 'object') return {};
  const out: Record<string, number> = {};
  for (const [k, v] of Object.entries(saved)) {
    const node = nodes.find((n) => n.id === k);
    if (node && typeof v === 'number' && Number.isFinite(v) && v > 0) out[k] = Math.min(node.maxRank, Math.floor(v));
  }
  return out;
}

/** Parses a save, filling in fields missing from older versions. Returns null if unusable. */
/** Attunement counts from a save: known types, whole and within what you can hold. */
function parseAttunements(data: unknown): Partial<Record<DamageType, number>> {
  const held = (data ?? {}) as Record<string, unknown>;
  return Object.fromEntries(ATTUNEMENTS.map((a) => [a.attunes, Math.min(MAX_ATTUNEMENTS, Math.max(0, Math.floor(Number(held[a.attunes]) || 0)))] as const).filter(([, n]) => n > 0));
}

/** Upgrades: old saves hold levels (converted to stars, refunding the levels above); newer ones hold stars. */
function convertItems(state: GameState, oldLevels: boolean): void {
  for (const it of ITEMS) {
    const v = Math.max(0, Math.floor(state.items[it.id] || 0));
    if (!oldLevels) {
      state.items[it.id] = Math.min(MAX_STARS, v);
      continue;
    }
    const { stars, refund } = starsFromLevel(itemLevels(it), v, it.recipe, it.growth);
    state.items[it.id] = stars;
    addMaterials(state, refund);
  }
}

/**
 * Upgrades since removed (they boosted every Hunter's combat stats; gear, skills and abilities do that now), as
 * they were: a save that crafted one gets back every material it cost.
 */
const REMOVED_UPGRADES: Record<string, Pick<ItemDef, 'maxLevel' | 'recipe' | 'growth' | 'starCosts'>> = {
  whetstone: { maxLevel: 15, recipe: { goo: 4 }, growth: 1.45 },
  gloves: { maxLevel: 15, recipe: { goo: 6, pelt: 2 }, growth: 1.5 },
  bonemail: { maxLevel: 10, recipe: { bone: 8, flesh: 4 }, growth: 1.6 },
  splitbow: { maxLevel: 5, recipe: { bone: 10, wing: 6 }, growth: 3 },
  lance: { maxLevel: 5, recipe: { chitin: 8, frost: 4 }, growth: 2.2 },
  lantern: { maxLevel: 10, recipe: { ecto: 8, fur: 6 }, growth: 1.8 },
  graveWhetstone: { maxLevel: 8, recipe: { bone: 12, flesh: 8 }, growth: 1.6 },
  batwingGloves: { maxLevel: 8, recipe: { wing: 10, bone: 6 }, growth: 1.65 },
  engine: { maxLevel: 20, recipe: { shade: 10, void: 5, soul: 3 }, growth: 1.7 },
  // The camp-wide Upgrades went too: spawns, drops and gold come from the monsters and Hunters themselves.
  lure: { maxLevel: 15, recipe: { beastBone: 5, pelt: 3 }, growth: 1.6 },
  pouch: { maxLevel: 15, recipe: { pelt: 6, scrap: 3 }, growth: 1.5 },
  idol: { maxLevel: 30, recipe: { ember: 6, magma: 3 }, growth: 1.5 },
  // The area Idols (by then in stars).
  ...REMOVED_IDOLS,
  // The roll-choice Upgrades: extra Refine and Enchant choices come from the Regression web now (Wider Horizons,
  // Endless Possibilities).
  choiceCodex: { maxLevel: 1, recipe: { orichalcum: 300, skysteel: 1_500, plume: 15_000 }, growth: 1 },
  fateSigil: { maxLevel: 1, recipe: { voidPrism: 40, voidsteel: 1_500, soul: 20_000 }, growth: 1 },
};

/** Refunds the removed Upgrades a save holds (old saves hold levels, newer ones stars). */
function refundRemovedUpgrades(state: GameState, saved: unknown, oldLevels: boolean): void {
  if (!saved || typeof saved !== 'object') return;
  for (const [id, old] of Object.entries(REMOVED_UPGRADES)) {
    const v = Math.max(0, Math.floor(Number((saved as Record<string, unknown>)[id]) || 0));
    if (!v) continue;
    const def = { id: `removed:${id}`, ...old } as unknown as ItemDef;
    let stars = Math.min(MAX_STARS, v);
    if (oldLevels) {
      const conv = starsFromLevel(itemLevels(def), v, def.recipe, def.growth);
      stars = conv.stars;
      addMaterials(state, conv.refund);
    }
    for (let s = 0; s < stars; s++) addMaterials(state, itemCost(def, s));
  }
}

function addMaterials(state: GameState, add: Partial<Record<MaterialId, number>>): void {
  for (const [m, n] of Object.entries(add) as [MaterialId, number][]) if (m in state.materials) state.materials[m] += n;
}

/** A saved value if it's one of the allowed ones, else the default. */
function pick<T extends string>(allowed: readonly T[], v: unknown, fallback: T): T {
  return allowed.includes(v as T) ? (v as T) : fallback;
}

/** A saved record of what was spent on a piece, if well-formed (known materials, finite amounts only). */
function parseInvested(v: unknown): Invested | null {
  if (!v || typeof v !== 'object') return null;
  const { gold, mats } = v as { gold?: unknown; mats?: unknown };
  const out: Invested = { gold: typeof gold === 'number' && Number.isFinite(gold) && gold > 0 ? gold : 0, mats: {} };
  if (mats && typeof mats === 'object')
    for (const [m, n] of Object.entries(mats)) if ((MATERIALS.some((d) => d.id === m) || UNBOUND_MATERIALS.some((d) => d.id === m)) && typeof n === 'number' && Number.isFinite(n) && n > 0) out.mats[m as MaterialId] = n;
  return out;
}

/** A saved modifier, if well-formed (ones from before rolls count as middling). */
function parseMod(m: unknown): GearMod | null {
  const x = m as { kind?: string; stat?: string; id?: string; q?: number; p?: number; t?: number } | null;
  if (!x) return null;
  const step = (v: unknown) => (typeof v === 'number' ? Math.max(0, Math.min(MOD_QUALITY_STEPS, Math.round(v))) : Math.round(MOD_QUALITY_STEPS / 2));
  const q = step(x.q);
  // Virulence, Binding and Haste moved from Refine to Enchant: kept, with their rolls.
  if (x.kind === 'refine' && (x.stat === 'status' || x.stat === 'summonDur' || x.stat === 'cooldown')) return { kind: 'enchant', id: x.stat === 'status' ? 'virulence' : x.stat === 'cooldown' ? 'haste' : 'binding', q, p: q };
  // How many rarities above its gear the roll's ceiling reached (Enhanced / Ultimate Modification), if any.
  const t = typeof x.t === 'number' && x.t >= 1 ? Math.min(2, Math.round(x.t)) : 0;
  if (x.kind === 'refine' && x.stat && x.stat in REFINES) return { kind: 'refine', stat: x.stat as RefineStat, q, ...(t ? { t } : {}) };
  if (x.kind === 'enchant' && x.id && x.id in ENCHANTS) return { kind: 'enchant', id: x.id as EnchantId, q, p: step(x.p), ...(t ? { t } : {}) };
  return null;
}

export function deserialize(raw: string | null | undefined, now = Date.now()): GameState | null {
  if (!raw) return null;
  let data: Record<string, unknown>;
  try {
    data = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!data || typeof data !== 'object' || typeof data.gold !== 'number') return null;
  // v15 -> v16: Alric the Gravewarden became Alias the Thief; he keeps Alric's place (recruited, training, gear, kills).
  // v17 -> v18: the first three areas' monsters were revamped. Each replaced monster's progress (unlocked,
  // Empower, evolutions, kills) passes to the one that took its place; Red Gel becomes Scrap.
  const best = data.bestiary as Record<string, unknown> | undefined;
  for (const [from, to] of [['redSlime', 'twiggling'], ['killerBee', 'brownBear'], ['boar', 'unicorn'], ['mandragora', 'manTrap'], ['ghoul', 'cultist'], ['ghost', 'graveWraith'], ['banshee', 'possessedArmor']])
    if (best && typeof best === 'object' && from in best && !(to in best)) {
      best[to] = best[from];
      delete best[from];
    }
  const mats = data.materials as Record<string, unknown> | undefined;
  if (mats && typeof mats.redgel === 'number') {
    mats.scrap = (typeof mats.scrap === 'number' ? mats.scrap : 0) + mats.redgel;
    delete mats.redgel;
  }
  // v16 -> v17: Gus the Prospector became Theon the Puppeteer, the same way.
  const hk = (data.stats as { hunterKills?: Record<string, unknown> } | undefined)?.hunterKills;
  // v20 -> v21: Sera the Demonbane became Kargesh the Blacksmith. v28 -> v29: Okrin the Frostbreaker became Lilith the
  // Haunter (their skill tree keeps its node ids, so ranks carry over).
  for (const [from, to] of [['gravewarden', 'thief'], ['prospector', 'puppeteer'], ['demonbane', 'blacksmith'], ['frostbreaker', 'haunter']])
    for (const m of [data.hunters, data.equipment, hk] as Array<Record<string, unknown> | undefined>)
      if (m && typeof m === 'object' && from in m && !(to in m)) {
        m[to] = m[from];
        delete m[from];
      }

  const base = newGame(now);
  const stats = { ...base.stats, ...((data.stats as object) ?? {}) };
  // The Account page's records arrived later: older saves count them from now, and date the save from its run.
  for (const k of Object.keys(base.stats) as Array<keyof typeof base.stats>) if (k !== 'hunterKills' && k !== 'matGained' && !(typeof stats[k] === 'number' && Number.isFinite(stats[k]))) (stats as Record<string, unknown>)[k] = base.stats[k];
  if (!(data.stats as { started?: unknown } | undefined)?.started) {
    const rs = (data.regression as { runStart?: unknown } | undefined)?.runStart;
    if (typeof rs === 'number' && Number.isFinite(rs) && rs > 0 && rs < now) stats.started = rs;
  }
  for (const k of ['deaths', 'prestiges', 'best']) delete (stats as Record<string, unknown>)[k];
  // Guardians ever beaten (their hyper armor is gone): kept as saved; older saves count those this run has beaten.
  {
    const saved = (stats as { guardiansWon?: unknown }).guardiansWon;
    const won = new Set(Array.isArray(saved) ? saved.filter((x): x is string => typeof x === 'string') : []);
    if (!Array.isArray(saved)) {
      const tree = ((data.regression as { tree?: Record<string, unknown> } | undefined)?.tree ?? {}) as Record<string, unknown>;
      const areasSaved = (data.areas as Record<string, { unlocked?: unknown }> | undefined) ?? {};
      const evs = (data.events as Record<string, { completed?: unknown }> | undefined) ?? {};
      AREAS.forEach((a, i) => {
        const done = (typeof evs[`guardian-${a.id}`]?.completed === 'number' && (evs[`guardian-${a.id}`].completed as number) > 0) || AREAS.some((b, j) => j > i && areasSaved[b.id]?.unlocked === true);
        if (done) won.add(typeof tree[`unbound-${a.id}`] === 'number' && (tree[`unbound-${a.id}`] as number) > 0 ? `u-${a.id}` : a.id);
      });
    }
    (stats as { guardiansWon?: string[] }).guardiansWon = [...won];
  }
  // Per-Hunter kills arrived after v5; older saves start them at 0.
  stats.hunterKills = Object.fromEntries(
    Object.entries(stats.hunterKills && typeof stats.hunterKills === 'object' ? stats.hunterKills : {}).filter(
      ([k, v]) => (k === 'main' || HUNTERS.some((h) => h.id === k)) && typeof v === 'number' && Number.isFinite(v),
    ),
  );

  // Materials gained arrived in v12: older saves start from what they hold now.
  const gained = (stats.matGained && typeof stats.matGained === 'object' ? stats.matGained : {}) as Record<string, unknown>;
  stats.matGained = {};
  const held = (data.materials ?? {}) as Record<string, unknown>;
  for (const m of [...MATERIALS, ...UNBOUND_MATERIALS]) {
    const had = typeof gained[m.id] === 'number' && Number.isFinite(gained[m.id]) ? (gained[m.id] as number) : 0;
    const now = typeof held[m.id] === 'number' && Number.isFinite(held[m.id]) ? (held[m.id] as number) : 0;
    if (Math.max(had, now) > 0) stats.matGained[m.id] = Math.max(had, now);
  }

  if (((data.version as number) ?? 1) < 4) {
    // Before v4 progress was stage-based; it doesn't map onto areas. Keep the things
    // that still mean the same: forged items, materials that still exist, Arena progress, stats.
    base.items = mergeNumbers(base.items, data.items);
    base.materials = mergeNumbers(base.materials, data.materials);
    base.lastSeen = typeof data.lastSeen === 'number' ? data.lastSeen : now;
    base.stats = stats;
    convertItems(base, true);
    refundRemovedUpgrades(base, data.items, true);
    return base;
  }

  const state: GameState = {
    ...base,
    ...(data as Partial<GameState>),
    areas: mergeRecord(base.areas, data.areas),
    bestiary: mergeRecord(base.bestiary, data.bestiary),
    hunters: mergeRecord(base.hunters, data.hunters),
    materials: mergeNumbers(base.materials, data.materials),
    items: mergeNumbers(base.items, data.items),
    attunements: parseAttunements(data.attunements),
    unharnessed: parseAttunements(data.unharnessed),
    harnessing: Array.isArray(data.harnessing) ? data.harnessing.filter((id) => EVENTS.some((e) => e.id === id && e.holds)) : [],
    stats,
    empowerAmount: EMPOWER_AMOUNTS.includes(data.empowerAmount as BuyAmount) ? (data.empowerAmount as BuyAmount) : 1,
    mailbox: Array.isArray(data.mailbox) ? (data.mailbox as unknown[]).filter((x): x is string => typeof x === 'string') : [],
    settings: {
      leftHanded: !!(data.settings as { leftHanded?: unknown } | undefined)?.leftHanded,
      name: String((data.settings as { name?: unknown } | undefined)?.name ?? '').slice(0, 16),
      look: readLook((data.settings as { look?: unknown } | undefined)?.look),
      tabOrder: readTabOrder((data.settings as { tabOrder?: unknown } | undefined)?.tabOrder),
      font: (() => {
        const f = (data.settings as { font?: unknown } | undefined)?.font;
        // v11 -> v12: Terminal became the default font, so the old default moves over with it.
        if (((data.version as number) ?? 1) < 12 && (f === undefined || f === 'pixel')) return 'terminal';
        return typeof f === 'string' && /^[a-z0-9-]{1,20}$/.test(f) ? f : 'terminal';
      })(),
      dps: (data.settings as { dps?: unknown } | undefined)?.dps !== false,
      dpsCorner: pick(DPS_CORNERS, (data.settings as { dpsCorner?: unknown } | undefined)?.dpsCorner, 'tr'),
      pickups: (data.settings as { pickups?: unknown } | undefined)?.pickups !== false,
      pickupCorner: pick(DPS_CORNERS, (data.settings as { pickupCorner?: unknown } | undefined)?.pickupCorner, 'bl'),
      lootPopups: (data.settings as { lootPopups?: unknown } | undefined)?.lootPopups !== false,
      notifyOffline: (data.settings as { notifyOffline?: unknown } | undefined)?.notifyOffline !== false,
      notifyEnergy: (data.settings as { notifyEnergy?: unknown } | undefined)?.notifyEnergy !== false,
      lbUpload: typeof (data.settings as { lbUpload?: unknown } | undefined)?.lbUpload === 'boolean' ? (data.settings as { lbUpload: boolean }).lbUpload : null,
      hudPos: pick(HUD_POSITIONS, (data.settings as { hudPos?: unknown } | undefined)?.hudPos, 'bottom'),
      cooldowns: (data.settings as { cooldowns?: unknown } | undefined)?.cooldowns !== false,
      cooldownPos: pick(COOLDOWN_POSITIONS, (data.settings as { cooldownPos?: unknown } | undefined)?.cooldownPos, 'top'),
      reloads: (data.settings as { reloads?: unknown } | undefined)?.reloads !== false,
      reloadPos: pick(RELOAD_POSITIONS, (data.settings as { reloadPos?: unknown } | undefined)?.reloadPos, 'above'),
      reloadStyle: pick(INDICATOR_STYLES, (data.settings as { reloadStyle?: unknown } | undefined)?.reloadStyle, 'fancy'),
      summonText: (data.settings as { summonText?: unknown } | undefined)?.summonText === true,
      advancedTips: (data.settings as { advancedTips?: unknown } | undefined)?.advancedTips === true,
      maxTrainPopup: (data.settings as { maxTrainPopup?: unknown } | undefined)?.maxTrainPopup !== false,
      salvageConfirm: (data.settings as { salvageConfirm?: unknown } | undefined)?.salvageConfirm !== false,
      leaveUnboundPopup: (data.settings as { leaveUnboundPopup?: unknown } | undefined)?.leaveUnboundPopup !== false,
      autoSkillPopup: (data.settings as { autoSkillPopup?: unknown } | undefined)?.autoSkillPopup !== false,
      autoEvoPopup: (data.settings as { autoEvoPopup?: unknown } | undefined)?.autoEvoPopup !== false,
      cooldownStyle: pick(INDICATOR_STYLES, (data.settings as { cooldownStyle?: unknown } | undefined)?.cooldownStyle, 'fancy'),
      autoSalvage: (() => {
        const a = (data.settings as { autoSalvage?: unknown } | undefined)?.autoSalvage;
        return Array.isArray(a) ? (Object.keys(RARITIES) as Rarity[]).filter((r) => a.includes(r)) : [];
      })(),
      fx: (() => {
        const saved = ((data.settings as { fx?: unknown } | undefined)?.fx ?? {}) as Record<string, unknown>;
        return Object.fromEntries(FX_KEYS.map((k) => [k, saved[k] !== false])) as Record<FxKey, boolean>;
      })(),
      aoeStyle: pick(INDICATOR_STYLES, (data.settings as { aoeStyle?: unknown } | undefined)?.aoeStyle, 'fancy'),
      uiStyle: pick(UI_STYLES, (data.settings as { uiStyle?: unknown } | undefined)?.uiStyle, 'parchment'),
      clarity: pick(CLARITY_LEVELS, (data.settings as { clarity?: unknown } | undefined)?.clarity, 'low'),
      haptics: pick(HAPTIC_LEVELS, (data.settings as { haptics?: unknown } | undefined)?.haptics, 'medium'),
      orientation: pick(ORIENTATIONS, (data.settings as { orientation?: unknown } | undefined)?.orientation, 'rotate'),
      // v32 -> v33: 60, until then the default, became Auto (60 unless the phone can't keep up).
      fps: ((v) => (v === '60' && ((data.version as number) ?? 1) < 33 ? 'auto' : v))(pick(FRAME_RATES, (data.settings as { fps?: unknown } | undefined)?.fps, 'auto')),
      textSize: pick(TEXT_SIZES, (data.settings as { textSize?: unknown } | undefined)?.textSize, 'medium'),
      // (It was only the crafting card's, craftCardPos, until pop-ups followed it; over the menu is the default now.)
      popupPos: pick(POPUP_POSITIONS, (data.settings as { popupPos?: unknown } | undefined)?.popupPos, 'menu'),
      craftCardBig: (data.settings as { craftCardBig?: unknown } | undefined)?.craftCardBig === true,
      wornCardFull: (data.settings as { wornCardFull?: unknown } | undefined)?.wornCardFull !== false,
      audio: readAudio(data.settings as Record<string, unknown> | undefined),
    },
    flags: {
      eventsIntro: !!(data.flags as { eventsIntro?: unknown } | undefined)?.eventsIntro,
      // Anyone with a save from before the welcome existed has already started playing.
      welcome: (data.flags as { welcome?: unknown } | undefined)?.welcome !== false,
      trainIntro: (data.flags as { trainIntro?: unknown } | undefined)?.trainIntro !== false,
      // Saves from before per-monster kill counts already had Empower (then Swarm/Bounty) available.
      empowerIntro: (data.flags as { empowerIntro?: unknown } | undefined)?.empowerIntro !== false,
      // Saves from before this tip already knew about crafting.
      craftIntro: (data.flags as { craftIntro?: unknown } | undefined)?.craftIntro !== false,
      // Saves from before this tip already had the wolf within reach.
      wolfIntro: (data.flags as { wolfIntro?: unknown } | undefined)?.wolfIntro !== false,
      // Saves that already reached the Restless Graveyard had the quest log all along.
      questsIntro: (() => {
        const v = (data.flags as { questsIntro?: unknown } | undefined)?.questsIntro;
        return typeof v === 'boolean' ? v : !!(data.areas as Record<string, { unlocked?: boolean }> | undefined)?.graveyard?.unlocked;
      })(),
      // Saves that have already played a minigame know how they work.
      minigameIntro:
        !!(data.flags as { minigameIntro?: unknown } | undefined)?.minigameIntro ||
        Object.values((data.events ?? {}) as Record<string, { started?: number; best?: number }>).some((e) => (e?.best ?? 0) > 0),
      // Every save from before it gets the announcement too.
      feedbackIntro: !!(data.flags as { feedbackIntro?: unknown } | undefined)?.feedbackIntro,
      quickTrainIntro: !!(data.flags as { quickTrainIntro?: unknown } | undefined)?.quickTrainIntro,
      unboundIntro: !!(data.flags as { unboundIntro?: unknown } | undefined)?.unboundIntro,
      salvageIntro: !!(data.flags as { salvageIntro?: unknown } | undefined)?.salvageIntro,
      salvageExplained: !!(data.flags as { salvageExplained?: unknown } | undefined)?.salvageExplained,
    },
    seen: (() => {
      const s = (data.seen ?? {}) as Partial<Record<keyof SeenState, unknown>>;
      const strs = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []);
      return {
        journal: strs(s.journal),
        // Saves from before it was kept: the entries already read were found.
        journalFound: [...new Set([...strs(s.journalFound), ...strs(s.journal)])],
        recipes: strs(s.recipes),
        beasts: strs(s.beasts),
        events: strs(s.events),
        gearUid: typeof s.gearUid === 'number' && Number.isFinite(s.gearUid) ? s.gearUid : 0,
        gearOpened: Array.isArray(s.gearOpened) ? s.gearOpened.filter((x): x is number => typeof x === 'number' && Number.isFinite(x)) : [],
        init: s.init === true,
      };
    })(),
    blessings: (() => {
      const b = (data.blessings ?? {}) as Partial<Record<'refine' | 'enchant', unknown>>;
      const n = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(3, Math.floor(v))) : 0);
      return { refine: n(b.refine), enchant: n(b.enchant) };
    })(),
    buffs: (() => {
      const b = (data.buffs ?? {}) as Record<string, unknown>;
      const out: Partial<Record<MinigameId, number>> = {};
      for (const id of Object.keys(MINIGAME_BUFFS) as MinigameId[]) {
        const v = b[id];
        // Room for the bigger tanks (the Lasting Blessings and Overflowing Charges upgrades, a Rift Echo's double).
        if (typeof v === 'number' && Number.isFinite(v) && v > 0) out[id] = Math.min(MINIGAME_BUFFS[id].cap * 4 + 12, v);
      }
      // A blessing from before charges: one charge of it.
      const old = (data.blessings ?? {}) as Partial<Record<'refine' | 'enchant', unknown>>;
      if (!('buffs' in data)) {
        if (typeof old.refine === 'number' && old.refine > 0) out.forgeStrike = 1;
        if (typeof old.enchant === 'number' && old.enchant > 0) out.runeMatch = 1;
      }
      return out;
    })(),
    expertBuffs: (() => {
      const b = (data.expertBuffs ?? {}) as Record<string, { left?: unknown; stars?: unknown } | undefined>;
      const out: Partial<Record<MinigameId, { left: number; stars: number }>> = {};
      for (const id of Object.keys(EXPERT_BUFFS) as MinigameId[]) {
        const v = b[id];
        const left = typeof v?.left === 'number' && Number.isFinite(v.left) ? Math.min(EXPERT_BUFF_CAP * 4, Math.max(0, v.left)) : 0;
        const stars = typeof v?.stars === 'number' ? Math.max(1, Math.min(EXPERT_STAR_PAR.length, Math.floor(v.stars))) : 0;
        if (left > 0 && stars > 0) out[id] = { left, stars };
      }
      return out;
    })(),
    divine: (() => {
      const d = (data.divine ?? {}) as { cd?: Record<string, unknown>; hold?: unknown };
      const cd: Record<string, number> = {};
      for (const [k, v] of Object.entries(d.cd ?? {})) if (typeof v === 'number' && Number.isFinite(v) && v > 0) cd[k] = v;
      const hold = Array.isArray(d.hold) ? d.hold.filter((u): u is number => typeof u === 'number') : [];
      return { cd, hold };
    })(),
    songs: (() => {
      const s = (data.songs ?? {}) as { pick?: unknown; best?: unknown; bestExpert?: unknown };
      const bests = (v: unknown) => Object.fromEntries(SONGS.flatMap(({ id }) => {
        const n = (v as Record<string, unknown> | undefined)?.[id];
        return id !== 'magicTemple' && typeof n === 'number' && Number.isFinite(n) && n > 0 ? [[id, n]] : [];
      })) as Partial<Record<SongId, number>>;
      return { pick: SONGS.find((d) => d.id === s.pick)?.id ?? 'magicTemple', best: bests(s.best), bestExpert: bests(s.bestExpert) };
    })(),
    expertTargets: (() => {
      const b = (data.expertTargets ?? {}) as Record<string, unknown>;
      const out: Partial<Record<MinigameId, string>> = {};
      for (const id of Object.keys(EXPERT_BUFFS) as MinigameId[]) if (typeof b[id] === 'string') out[id] = b[id] as string;
      return out;
    })(),
    echo: (() => {
      const b = (data.echo ?? {}) as Record<string, unknown>;
      const out: Partial<Record<MinigameId, number>> = {};
      for (const id of Object.keys(MINIGAME_BUFFS) as MinigameId[]) {
        const v = b[id];
        if (MINIGAME_BUFFS[id].kind === 'timed' && typeof v === 'number' && Number.isFinite(v) && v > 0) out[id] = Math.min(MINIGAME_BUFFS[id].cap * 4, v);
      }
      return out;
    })(),
    // The old energy items (split into Energy Recharge and Max Energy) come back as the gems they cost.
    gems:
      (typeof data.gems === 'number' && Number.isFinite(data.gems) ? Math.max(0, Math.floor(data.gems)) : 0) +
      (Array.isArray(data.premium) ? data.premium.reduce((t: number, id) => t + (typeof id === 'string' ? (OLD_ENERGY_ITEMS[id] ?? 0) : 0), 0) : 0),
    noAds: data.noAds === true,
    iapTx: Array.isArray(data.iapTx) ? data.iapTx.filter((k): k is string => typeof k === 'string').slice(-200) : [],
    lbRoll: typeof data.lbRoll === 'number' && Number.isInteger(data.lbRoll) && data.lbRoll >= 0 ? data.lbRoll : 0,
    premium: (() => {
      const p = data.premium;
      if (Array.isArray(p)) return p.filter((id): id is string => typeof id === 'string' && !!premiumItem(id));
      // Saves from when they were levels: a level per item, lowest first.
      const out: string[] = [];
      for (const id of PREMIUM_IDS) {
        const v = (p as Record<string, unknown> | undefined)?.[id];
        for (let i = 1; typeof v === 'number' && i <= Math.min(v, PREMIUM_UPGRADES[id].values.length); i++) out.push(`${id}${i}`);
      }
      return out;
    })(),
    boosts: (() => {
      const b = (data.boosts ?? {}) as Record<string, { value?: unknown; left?: unknown; full?: unknown }>;
      const out: Partial<Record<BoostId, Boost>> = {};
      for (const id of BOOST_IDS) {
        const v = b[id];
        if (!v || typeof v.left !== 'number' || !Number.isFinite(v.left) || v.left <= 0) continue;
        const tier = BOOST_TIERS.find((t) => t.gems / 100 === v.value);
        if (!tier) continue;
        const left = Math.min(BOOST_MAX_SEC, v.left);
        // Saves from before `full`: the tier's own time (or what's left, if more was added).
        const full = typeof v.full === 'number' && Number.isFinite(v.full) ? v.full : tier.minutes * 60;
        out[id] = { value: tier.gems / 100, left, full: Math.min(BOOST_MAX_SEC, Math.max(left, full)) };
      }
      return out;
    })(),
    shop: (() => {
      const sh = (data.shop ?? {}) as { day?: unknown; items?: unknown };
      return { day: typeof sh.day === 'string' ? sh.day : '', items: Array.isArray(sh.items) ? sh.items.filter((id): id is string => typeof id === 'string' && !!premiumItem(id)) : [] };
    })(),
    regression: (() => {
      const r = (data.regression ?? {}) as Partial<Record<keyof RegressionState, unknown>>;
      const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0);
      const tree: Record<string, number> = {};
      if (r.tree && typeof r.tree === 'object') for (const [k, v] of Object.entries(r.tree)) if (num(v) > 0) tree[k] = num(v);
      // Master Trainer's place went to Item Prestige (its training ÷30 to Apex Memory): bought, it's Item Prestige
      // now; and with the Unbound Woods (which need it) open, you're past it.
      if (tree.masterTrainer || tree['unbound-forest']) tree.itemPrestige = 1;
      delete tree.masterTrainer;
      // Second Wind's place went to Far Afield (stationed Hunters farm better): bought, it's Far Afield now.
      if (tree.secondWind) tree.farAfield = 1;
      delete tree.secondWind;
      // Inheritance and Far Afield gave their places to Familiar Faces and Old Rivals: bought, they're those now.
      if (tree.inheritance) tree.familiarFaces = 1;
      if (tree.farAfield) tree.oldRivals = 1;
      delete tree.inheritance;
      delete tree.farAfield;
      const autoShare = (AUTO_EMPOWER_SHARES as readonly unknown[]).includes(r.autoShare) ? (r.autoShare as number) : AUTO_EMPOWER_SHARES[0];
      // (Gold can run past whole-number precision, so this one isn't floored.) A save from before it was kept: the first
      // run began at 0; a later run, which can't be told, counts only the gold on hand (as runs were counted then).
      const lifetime = typeof (data.stats as { totalGold?: unknown } | undefined)?.totalGold === 'number' ? ((data.stats as { totalGold: number }).totalGold) : 0;
      const onHand = typeof data.gold === 'number' && Number.isFinite(data.gold) ? Math.max(0, data.gold) : 0;
      const goldAtStart =
        typeof r.goldAtStart === 'number' && Number.isFinite(r.goldAtStart) && r.goldAtStart >= 0 ? r.goldAtStart : num(r.runs) > 0 ? Math.max(0, lifetime - onHand) : 0;
      // Materials at the run's start: a save from before it was kept counts what's on hand as this run's (as with gold).
      const matsAtStart: Partial<Record<MaterialId, number>> = {};
      if (r.matsAtStart && typeof r.matsAtStart === 'object') {
        for (const [k, v] of Object.entries(r.matsAtStart)) if (typeof v === 'number' && Number.isFinite(v) && v > 0 && MATERIALS.some((m) => m.id === k)) matsAtStart[k as MaterialId] = v;
      } else if (num(r.runs) > 0) {
        for (const m of MATERIALS) {
          const left = (stats.matGained[m.id] ?? 0) - (typeof held[m.id] === 'number' && Number.isFinite(held[m.id]) ? (held[m.id] as number) : 0);
          if (left > 0) matsAtStart[m.id] = left;
        }
      }
      const ps = (r.prestige ?? {}) as { prog?: unknown; done?: unknown };
      // Progress on each part of a feat (an old save's single number is its first part).
      const prog: Record<string, number[]> = {};
      const okNum = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : 0);
      if (ps.prog && typeof ps.prog === 'object')
        for (const [k, v] of Object.entries(ps.prog)) {
          if (!(k in PRESTIGE)) continue;
          const parts = PRESTIGE[k].feats.map((f, i) => {
            const have = okNum(Array.isArray(v) ? v[i] : i === 0 ? v : 0);
            // v33 -> v34: Norm's Stampede pays more points a run than Meteor Bounce did, so the feats counting them ask
            // for 1,500 and 1,600, not 480 and 520: points already counted go up as much (what was met stays met).
            const was = f.kind === 'minigame' && f.game === 'meteorBounce' && f.measure === 'score' ? { 1500: 480, 1600: 520 }[f.count] : undefined;
            if (was) return ((data.version as number) ?? 1) < 34 ? Math.round((have * f.count) / was) : have;
            // v34 -> v35: likewise for the games that took the Shooting Gallery's, Icebreaker's and Workbench Sort's places.
            const old = f.kind === 'minigame' && f.measure === 'score' ? OLD_POINT_FEATS[f.game]?.[f.count] : undefined;
            return old && ((data.version as number) ?? 1) < 35 ? Math.round((have * f.count) / old) : have;
          });
          if (parts.some((x) => x > 0)) prog[k] = parts;
        }
      const hands: Record<string, Partial<Record<string, number>>> = {};
      const ph = (ps as { hands?: unknown }).hands;
      if (ph && typeof ph === 'object')
        for (const [k, v] of Object.entries(ph)) {
          if (!(k.split('#')[0] in PRESTIGE) || !v || typeof v !== 'object') continue;
          const h: Partial<Record<string, number>> = {};
          for (const [w, n] of Object.entries(v)) if (okNum(n)) h[w] = okNum(n);
          hands[k] = h;
        }
      const prestige = { prog, done: Array.isArray(ps.done) ? [...new Set(ps.done.filter((k): k is string => typeof k === 'string' && k in PRESTIGE))] : [], ...(Object.keys(hands).length ? { hands } : {}) };
      return { unlocked: r.unlocked === true, runs: num(r.runs), shards: num(r.shards), totalShards: num(r.totalShards), tree, prestige, runStart: num(r.runStart) || Date.now(), autoShare, goldAtStart, matsAtStart, ubFound: Array.isArray(r.ubFound) ? [...new Set(r.ubFound.filter((m): m is MaterialId => typeof m === 'string' && UNBOUND_MATERIALS.some((u) => u.id === m)))] : [], ubEntered: Array.isArray(r.ubEntered) ? AREAS.map((a) => a.id).filter((id) => (r.ubEntered as unknown[]).includes(id)) : [] };
    })(),
    merchant: (() => {
      const m = (data.merchant ?? {}) as { day?: unknown; offers?: unknown; traded?: unknown };
      const mats = (v: unknown): MaterialId[] => (Array.isArray(v) ? v.filter((id): id is MaterialId => typeof id === 'string' && MERCHANT_MATERIALS.includes(id as MaterialId)) : []);
      return { day: typeof m.day === 'string' ? m.day : '', offers: mats(m.offers), traded: mats(m.traded) };
    })(),
    freePlayDay: typeof data.freePlayDay === 'string' ? data.freePlayDay : '',
    freeSwarm: data.freeSwarm === true,
    freeMinigame: data.freeMinigame === true,
    ...(() => {
      const saved = (data.totemCharge ?? {}) as Record<string, unknown>;
      const totemCharge: GameState['totemCharge'] = {};
      for (const { id } of AREAS) {
        const n = saved[id];
        if (typeof n === 'number' && n > 0) totemCharge[id] = Math.min(TOTEM_MAX_SEC, n);
      }
      const t = data.totem as Partial<NonNullable<GameState['totem']>> | null | undefined;
      const area = AREAS.find((a) => a.id === t?.area)?.id;
      const sample = area && cleanSamples({ [area]: t!.sample })[area];
      return { totemCharge, totem: area && totemCharge[area] ? { area, ...(sample ? { sample } : {}) } : null };
    })(),
    quests: (() => {
      const q = { ...newQuests(), ...((data.quests ?? {}) as Partial<QuestState>) };
      const list = (v: unknown): Quest[] =>
        Array.isArray(v)
          ? v
              .filter((x) => x && typeof x.kind === 'string' && typeof x.need === 'number')
              .map((x) => ({
                kind: x.kind,
                need: x.need,
                have: typeof x.have === 'number' ? x.have : 0,
                ...(typeof x.event === 'string' ? { event: x.event } : {}),
                ...(typeof x.stars === 'number' ? { stars: x.stars } : {}),
                ...(Array.isArray(x.got) ? { got: x.got.filter((g: unknown): g is string => typeof g === 'string') } : {}),
              }))
          : [];
      return { ...q, daily: list(q.daily), weekly: list(q.weekly), day: String(q.day ?? ''), week: String(q.week ?? '') };
    })(),
    // Saves from before event energy start with a full bar.
    energy: typeof data.energy === 'number' && Number.isFinite(data.energy) ? Math.max(0, Math.min(ENERGY_MAX * 20, data.energy)) : ENERGY_MAX,
    events: Object.fromEntries(
      EVENTS.map((e) => {
        let saved = (data.events as Record<string, Partial<Record<keyof EventState, unknown>>> | undefined)?.[e.id];
        const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : 0);
        // v31 -> v32: Norm's Stampede took Meteor Bounce's place: its best scores start over (it stays played).
        if (e.id === 'meteorBounce' && saved && ((data.version as number) ?? 1) < 32) saved = { ...saved, played: saved.played === true || num(saved.best) > 0 || num(saved.bestExpert) > 0, best: 0, bestExpert: 0 };
        // v34 -> v35: likewise Wilhelm's Ricochet, Lilith's Spirit Slide and Reginald's Golem Works.
        if (e.id in OLD_POINT_FEATS && saved && ((data.version as number) ?? 1) < 35) saved = { ...saved, played: saved.played === true || num(saved.best) > 0 || num(saved.bestExpert) > 0, best: 0, bestExpert: 0 };
        // Older saves didn't count completions: a Guardian with any later area open was beaten at least once.
        const at = AREAS.findIndex((a) => a.id === e.area);
        const beaten = e.kind === 'guardian' && AREAS.some((a, i) => i > at && (data.areas as Record<string, { unlocked?: boolean }> | undefined)?.[a.id]?.unlocked);
        const completed = typeof saved?.completed === 'number' ? num(saved.completed) : beaten ? 1 : 0;
        return [e.id, { runs: num(saved?.runs), completed, ...(num(saved?.best) > 0 ? { best: num(saved?.best) } : {}), ...(num(saved?.bestExpert) > 0 ? { bestExpert: num(saved?.bestExpert) } : {}), ...(saved?.expert === true ? { expert: true } : {}), ...(saved?.played === true || num(saved?.best) > 0 || num(saved?.bestExpert) > 0 ? { played: true } : {}) }];
      }),
    ),
    version: SAVE_VERSION,
  };
  // v5 -> v6: Power levels and Hunter levels become training sessions; skills start unspent
  // (Rapid Fire / Steady Nerves are replaced by skill points).
  const oldPower = (data.upgrades as Record<string, unknown> | undefined)?.power;
  const main = data.main as Partial<Training> | undefined;
  // v7 -> v8: flat skills became skill trees; points spent before are refunded (skills reset).
  const trees = ((data.version as number) ?? 1) >= 8;
  state.main = {
    trains: typeof main?.trains === 'number' ? main.trains : typeof oldPower === 'number' ? oldPower : 0,
    skills: trees ? cleanSkills('main', main?.skills) : {},
  };
  // v22 -> v23: your Hunter's trees went five wide and their ranks were rebalanced, so their points are refunded
  // (tap abilities already unlocked stay unlocked).
  if (((data.version as number) ?? 1) < 23) {
    state.main.skills = Object.fromEntries(Object.entries(state.main.skills).filter(([id]) => id === 'ascend' || skillNode('main', id)?.ability));
    if (main?.skills2) main.skills2 = {};
  }
  // v25 -> v26, v26 -> v27: your Hunter's first tree was rebuilt from the Skill Trees editor (new layout, links and
  // values), so its points are refunded again; tap abilities already unlocked, and Ascend, stay.
  else if (((data.version as number) ?? 1) < 27)
    state.main.skills = Object.fromEntries(Object.entries(state.main.skills).filter(([id]) => id === 'ascend' || skillNode('main', id)?.ability));
  if (TAP_ABILITIES.some((t) => t.id === main?.tapAbility)) state.main.tapAbility = main!.tapAbility;
  // Becoming the Slayer: keep a sane point where it happened, and only ranks in the Slayer's tree.
  if (typeof main?.ascendAt === 'number' && Number.isFinite(main.ascendAt) && main.ascendAt >= 0 && main.ascendAt <= state.main.trains) {
    state.main.ascendAt = main.ascendAt;
    state.main.skills2 = cleanRanks(SLAYER_TREE, main.skills2);
  }
  // v6 -> v7: the old Arena (minigame tickets, Stars, Hangar, Frenzy) was replaced by area events.
  for (const k of ['upgrades', 'tickets', 'ticketProgress', 'frenzyTime', 'stars', 'bh']) delete (state as unknown as Record<string, unknown>)[k];
  const savedHunters = (data.hunters ?? {}) as Record<string, { trains?: unknown; level?: unknown }>;
  for (const [id, h] of Object.entries(state.hunters) as Array<[string, HunterState & { level?: number }]>) {
    const saved = savedHunters[id] ?? {};
    h.trains = typeof saved.trains === 'number' ? saved.trains : typeof saved.level === 'number' ? saved.level : 0;
    h.skills = trees ? cleanSkills(id as HunterId, h.skills) : {};
    // v26 -> v27: every Guild Hunter's trees were redesigned around what they do best, so their points are refunded.
    const redesigned = ((data.version as number) ?? 1) < 27;
    if (redesigned) h.skills = {};
    delete h.level;
    // Ascension: keep a sane point where it happened, and only ranks in nodes that exist.
    if (typeof h.ascendAt === 'number' && Number.isFinite(h.ascendAt) && h.ascendAt >= 0 && h.ascendAt <= h.trains) {
      h.skills2 = redesigned ? {} : cleanRanks(ASCENDED_TREES[id as HunterId], h.skills2);
    } else {
      delete h.ascendAt;
      delete h.skills2;
    }
  }
  // v4 -> v5: gear is new. Keep only well-formed pieces and slot references to pieces that exist.
  // v12 -> v13: gear and Upgrades use stars instead of levels (converted, with the levels above a star refunded).
  const oldLevels = ((data.version as number) ?? 1) < 13;
  state.inventory = Array.isArray(data.inventory)
    ? (data.inventory as Array<GearItem & { level?: number }>)
        // v19 -> v20: the Forest's gear was replaced; old pieces become their nearest new one.
        .map((g) => (g && typeof g.base === 'string' && g.base in RENAMED_GEAR ? { ...g, base: RENAMED_GEAR[g.base] } : g))
        .filter((g) => g && typeof g.uid === 'number' && (GEAR.some((d) => d.id === g.base) || UNBOUND_GEAR.some((d) => d.id === g.base) || UNBOUND_STARTERS.some((d) => d.id === g.base)) && typeof (oldLevels ? g.level : g.stars) === 'number')
        .map((g) => {
          if (!oldLevels) {
            const item: GearItem = { uid: g.uid, base: g.base, stars: Math.max(1, Math.min(MAX_STARS, Math.floor(g.stars))) };
            // Modifiers: only well-formed ones, in the slots the piece has.
            const slots = modSlotCount(gearDef(g.base));
            if (slots > 0 && g.pending && Array.isArray(g.pending.options) && typeof g.pending.slot === 'number' && g.pending.slot < slots) {
              const options = g.pending.options.map((m) => parseMod(m)).filter((m): m is GearMod => !!m);
              if (options.length) item.pending = { slot: g.pending.slot, kind: g.pending.kind === 'enchant' ? 'enchant' : 'refine', options };
            }
            if (Array.isArray(g.mods) && slots > 0)
              item.mods = Array.from({ length: slots }, (_, i) => parseMod(g.mods![i]));
            const inv = parseInvested(g.invested);
            if (inv) item.invested = inv;
            if (ATTUNEMENTS.some((a) => a.attunes === g.attuned) && attunable(gearDef(g.base))) item.attuned = g.attuned;
            if (g.freeRoll === true) item.freeRoll = true;
            if (g.freeStar === true) item.freeStar = true;
            return item;
          }
          const def = gearDef(g.base);
          const { stars, refund } = starsFromLevel(GEAR_STAR_POWER, Math.max(1, g.level!), def.recipe, GEAR_COST_GROWTH);
          addMaterials(state, refund);
          return { uid: g.uid, base: g.base, stars };
        })
    : [];
  state.crafted = Array.isArray(data.crafted)
    ? [...new Set((data.crafted as unknown[]).filter((id): id is GearId => typeof id === 'string' && (GEAR.some((d) => d.id === id) || UNBOUND_GEAR.some((d) => d.id === id))))]
    : [...new Set(state.inventory.filter((g) => g.invested && Object.keys(g.invested.mats).length > 0).map((g) => g.base))];
  convertItems(state, oldLevels);
  refundRemovedUpgrades(state, data.items, oldLevels);
  // v24 -> v25: Adamantite and Orichalcum traded places (Orichalcum now drops in the Ascendant Steps, Adamantite in
  // the Meteor Field, and recipes swapped with them), so what you held swaps too and keeps its place in the climb.
  if (((data.version as number) ?? 1) < 25) [state.materials.adamantite, state.materials.orichalcum] = [state.materials.orichalcum, state.materials.adamantite];
  const uids = new Set(state.inventory.map((g) => g.uid));
  state.equipment = {};
  if (data.equipment && typeof data.equipment === 'object')
    for (const [who, slots] of Object.entries(data.equipment as Record<string, unknown>))
      if (Array.isArray(slots)) state.equipment[who as Wearer] = slots.map((u) => (typeof u === 'number' && uids.has(u) ? u : null));
  // v23 -> v24: Pip the Scavenger became Sciirj the Monk, who fights with melee weapons: anything else he held
  // goes back to the inventory.
  const monk = state.equipment.scavenger;
  if (monk?.[0] != null) {
    const held = state.inventory.find((g) => g.uid === monk[0]);
    if (!held || gearDef(held.base).kind !== 'melee') monk[0] = null;
  }
  // v10 -> v11: Swarm and Bounty became Empower; each level bought carries over as an Empower session.
  // Evolution ranks are kept only for nodes that exist.
  for (const e of ENEMIES) {
    const b = state.bestiary[e.id] as BestiaryEntry & { swarm?: unknown; bounty?: unknown };
    const n = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);
    b.empower = n(b.empower) + n(b.swarm) + n(b.bounty);
    // v13 -> v14: Empower levels went from the Hunter curve (3, 4, 5 … sessions per level) to 5 per level,
    // capped at Lv 41. Monsters keep their level.
    if (((data.version as number) ?? 1) < 14 && b.empower > 0) b.empower = Math.min(MAX_EMPOWER_SESSIONS, (levelFromTrains(b.empower).level - 1) * EMPOWER_SESSIONS_PER_LEVEL);
    // v14 -> v15: monsters top out at Lv 30 and the evolution trees were resized, so points are refunded.
    b.empower = Math.min(MAX_EMPOWER_SESSIONS, b.empower);
    if (((data.version as number) ?? 1) < 15) b.evo = {};
    // v21 -> v22: the Fire Drake became the Broodmother, a Beast, so its Dragon evolutions are refunded.
    if (((data.version as number) ?? 1) < 22 && e.id === 'fireDrake') b.evo = {};
    // v26 -> v27: every archetype's evolution tree got its own shape, so evolution points are refunded.
    if (((data.version as number) ?? 1) < 27) b.evo = {};
    // v29 -> v30: the Monstrosity type: these monsters moved to its evolution tree, so their evolutions are refunded.
    if (((data.version as number) ?? 1) < 30 && ['lavaGolem', 'fireDrake', 'chimera', 'gazingEye', 'beholdenWatcher', 'watcher'].includes(e.id)) b.evo = {};
    // v27 -> v28: every tree but the Woods monsters' own was rebuilt on theirs (signature nodes), so refunded too.
    if (((data.version as number) ?? 1) < 28 && !['greenSlime', 'twiggling', 'wolf', 'goblin'].includes(e.id)) b.evo = {};
    b.kills = n(b.kills);
    delete b.swarm;
    delete b.bounty;
    const evo = b.evo && typeof b.evo === 'object' ? b.evo : {};
    b.evo = Object.fromEntries(
      MONSTER_EVO_TREES[e.id].flatMap((node) => {
        const r = Math.min(node.maxRank, n((evo as Record<string, unknown>)[node.id]));
        return r > 0 ? [[node.id, r]] : [];
      }),
    );
  }
  // A run begun before Regression hid recipes again: what was seen is worked out afresh from this run's materials.
  if (state.regression.runs > 0 && !((data.regression as { matsAtStart?: unknown } | undefined)?.matsAtStart)) state.seen = { ...state.seen, recipes: [], init: false };
  // v9 -> v10: new areas were added between the old ones. Everything before your furthest area is open.
  const furthest = AREAS.reduce((last, a, i) => (state.areas[a.id].unlocked ? i : last), 0);
  for (let i = 0; i <= furthest; i++) state.areas[AREAS[i].id].unlocked = true;
  // v8 -> v9: Glimmer's slots went from Robe · Focus · Focus to Magic weapon · Robe · Accessory.
  const glimmer = state.equipment.glimmer;
  if (((data.version as number) ?? 1) < 9 && glimmer) state.equipment.glimmer = [null, glimmer[0] ?? null, glimmer[1] ?? null];
  // A loop, not Math.max(...spread): a big enough inventory overflows the call stack.
  state.nextGearUid = state.inventory.reduce((m, g) => Math.max(m, g.uid + 1), typeof data.nextGearUid === 'number' ? data.nextGearUid : 1);
  if (!Number.isFinite(state.gold) || state.gold < 0) state.gold = 0;
  if (!(state.area in state.areas) || !state.areas[state.area].unlocked) state.area = 'forest';
  // v30 -> v31: the Training Wand joined the starting kit: a save without one (or its Unbound copy) gets one.
  if (((data.version as number) ?? 1) < 31 && !state.inventory.some((g) => g.base === 'trainingWand' || g.base === 'u_trainingWand')) {
    const unbound = (state.regression.tree['unbound-forest'] ?? 0) > 0;
    state.inventory.push({ uid: state.nextGearUid++, base: unbound ? 'u_trainingWand' : 'trainingWand', stars: 1 } as (typeof state.inventory)[number]);
  }
  state.samples = cleanSamples(data.samples);
  state.earnings = cleanEarnings(data.earnings);
  return state;
}

/** Keeps well-formed samples of areas and Hunters that exist (they're only measurements: anything odd is dropped). */
function cleanSamples(saved: unknown): Partial<Record<AreaId, FieldSample>> {
  const out: Partial<Record<AreaId, FieldSample>> = {};
  if (!saved || typeof saved !== 'object') return out;
  const wearers = new Set<string>(['main', ...HUNTERS.map((h) => h.id)]);
  const counts = <K extends string>(v: unknown, ok: (k: string) => boolean): Partial<Record<K, number>> => {
    const r: Partial<Record<K, number>> = {};
    if (v && typeof v === 'object') for (const [k, n] of Object.entries(v)) if (ok(k) && typeof n === 'number' && Number.isFinite(n) && n >= 0) r[k as K] = n;
    return r;
  };
  const enemies = new Set<string>(ENEMIES.map((e) => e.id));
  const mats = new Set<string>([...MATERIALS, ...UNBOUND_MATERIALS].map((m) => m.id));
  for (const a of AREAS) {
    const v = (saved as Record<string, Partial<FieldSample>>)[a.id];
    if (!v || typeof v !== 'object' || !Array.isArray(v.group) || typeof v.sig !== 'string') continue;
    if (typeof v.seconds !== 'number' || !(v.seconds > 0) || typeof v.gold !== 'number' || !Number.isFinite(v.gold)) continue;
    const group = v.group.filter((w): w is Wearer => typeof w === 'string' && wearers.has(w));
    if (!group.length || group.length !== v.group.length) continue;
    out[a.id] = {
      group,
      sig: v.sig,
      seconds: v.seconds,
      kills: counts<EnemyId>(v.kills, (k) => enemies.has(k)),
      gold: Math.max(0, v.gold),
      materials: counts<MaterialId>(v.materials, (k) => mats.has(k)),
      stuns: counts<Wearer>(v.stuns, (k) => wearers.has(k)),
      down: counts<Wearer>(v.down, (k) => wearers.has(k)),
      hunterKills: counts<Wearer>(v.hunterKills, (k) => wearers.has(k)),
      ...(v.damage ? { damage: counts<Wearer>(v.damage, (k) => wearers.has(k)) } : {}),
    };
  }
  return out;
}
