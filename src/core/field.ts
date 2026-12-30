import { txt } from './textRegistry';
import './gameTexts';
import { GATED, gateWalls } from './gates';
import {
  MAIN_RANGE,
  WEAPON_CLASSES,
  GUARDIAN_TAP_TAKEN,
  GUARDIAN_WEAK_MULT,
  areaDef,
  type Rarity,
  type WeaponClassDef,
  DAMAGE_TYPES,
  FLYING,
  STATUS,
  affinity,
  typeMult,
  type DamageType,
  BULLET_SPEED,
  CHEKHOV,
  enemyDef,
  fieldZoom,
  screenZoom,
  FROST_TAP_CHILL,
  MIASMA_PUDDLE,
  TAP_EFFECTS,
  tapAbilityDef,
  DIVINES,
  GEAR,
  gearTypeKey,
  type GearTypeKey,
  DIVINE_FREEZE_SEC,
  DIVINE_GUARDIAN_SHARE,
  DIVINE_PAY,
  DIVINE_RALLY,
  type DivineDef,
  REFLEX_IDLE_SEC,
  type TapAbilityId,
  SPELLS,
  RISEN,
  RISEN_MAX,
  ANCHOR_COLLAPSE,
  PLAGUE_SPREAD,
  BOULDER,
  ARROW_RAIN,
  EFFECT_CAP,
  GROUND_LAYERS,
  MELEE_ARTS,
  PASSIVE_ARTS,
  type SpellId,
  type UniqueId,
  TYPE_SPELLS,
  type MeleeArt,
  FLAME_BURST_COOLDOWN,
  FROST_NOVA,
  FLEE_SPEED_MULT,
  GUARD_RECHARGE,
  hunterDef,
  GHOSTS,
  FIRE_TRAILS,
  gearDef,
  type GearDef,
  type GearEffect,
  type GearStat,
  type SummonType,
  tomeSummonType,
  effectBase,
  effectChance,
  effectCooldown,
  MAX_ENEMIES,
  areaScale,
  STUN_IMMUNITY,
  STUN_RELIEF,
  SCEPTER_ORB,
  SHOT_SPLASH,
  GUARDIAN_KITS,
  GUARDIAN_MOVES_ON,
  GUARDIAN_STANDOFF,
  type GuardianMove,
  EYE_OF_FLAME,
  LIGHTNING_BALL,
  SHIELD_DEFLECT_PAUSE,
  type EnemyDef,
  type EnemyId,
  type HunterDef,
  type HunterId,
  type MaterialId,
  type HunterSpecial,
  HUNTERS,
  artScale,
  GOLDEN_GOLD,
  FOCUS_VIEW_SHARE,
  summonAbilityKey,
  TWIN_POWER,
  REVERB_NOTE,
  REVERB_RANGE,
  REVERB_SLOW,
  VULN_TIME,
  TURRET,
  POSSESSION_REACH,
  BIG_SUMMON,
  type TreeStat,
  FIREBURST_MAX_GROW,
  THUNDER_ARC_REACH,
  GUARDIAN_ARMOR,
  weaponHitsPerAttack,
  weaponUptime,
  RALLY_CHANCE,
  RALLY_STEP,
} from './balance';
import type { Game, GearMode, KillReward, Shooter } from './game';
import { holdEffects, type EffectRules } from './effectCap';
import { COUNTER_ART, DASH_ART, gearCooldownArt, specialTint, TAP_ART, WALL_ART, type CooldownTint } from './cooldownArt';

/** How long a line across (x, y) is. (Math.hypot, several times slower, was a good part of a crowded fight.) */
export const hyp = (x: number, y: number): number => Math.sqrt(x * x + y * y);

export const PLAYER_RADIUS = 13;
/** How often (s) the battlefield works out again the numbers it keeps (see Field.slowly). */
const SLOW_REFRESH = 0.5;
/** Hits a step the renderer hears of (for their numbers). */
const MAX_HITS_SHOWN = 120;
const BULLET_RADIUS = 4;
/** Size of a tome's summoned creature. */
export const SUMMON_RADIUS = 9;
/** How fast a focus's wave expands, in world units per second. */
const WAVE_SPEED = 420;
/** Seconds between a dagger's stabs in one burst. */
const DAGGER_GAP = 0.09;
/** Apex Hunter: how soon a melee attack's follow-up strike comes after it (seconds). */
const ENCORE_GAP = 0.12;
/** Apex Hunter: how far apart (radians) a shot's extra projectiles fan out. */
const EXTRA_SHOT_SPREAD = 0.12;
const BOSS_BOUNCE = 260;
/** A Guardian charges in this many times faster than it walks, until it first reaches a Hunter. */
const GUARDIAN_RUSH = 10;
const GUARD_BOUNCE = 220;
/** Projectiles that ranged and magic weapons fire as their own shots (these splash: see SHOT_SPLASH). */
const SHOT_KINDS: ReadonlySet<BulletKind> = new Set<BulletKind>(['arrow', 'bolt', 'pistol', 'spark', 'rock']);
/** A shield block pushes back the monsters this far beyond touching the Hunter. */
const GUARD_PUSH_RANGE = 30;
/** How far out a hammer's smash lands, as a fraction of its radius (the Hunter stands near its edge). */
export const SLAM_OFFSET = 0.85;
/** Seconds between puddle ticks; a puddle lasts its special's `ticks` of these. */
const PUDDLE_TICK = 0.5;
/** What a Hunter calls out when a potion kicks in. */
const POTION_WORD: Record<GearStat, string> = {
  damage: txt('field.POTION_WORD.might'), rate: txt('field.POTION_WORD.haste'), range: txt('field.POTION_WORD.farsight'), crit: txt('field.POTION_WORD.keen'), stun: txt('field.POTION_WORD.steady'), guard: txt('field.POTION_WORD.shielded'), gold: txt('field.POTION_WORD.greed'), drops: txt('field.POTION_WORD.fortune'), radius: txt('field.POTION_WORD.surge'), pierce: txt('field.POTION_WORD.pierce'),
  cooldown: txt('field.POTION_WORD.quicken'), critDamage: txt('field.POTION_WORD.fury'), duration: txt('field.POTION_WORD.fester'), abilityPower: txt('field.POTION_WORD.empower'), statusChance: txt('field.POTION_WORD.afflict'),
  bowDamage: txt('field.POTION_WORD.trueAim'), gunDamage: txt('field.POTION_WORD.hotShot'), meleeDamage: txt('field.POTION_WORD.brawn'), magicDamage: txt('field.POTION_WORD.arcana'),
  knockback: txt('field.POTION_WORD.heave'), flurry: txt('field.POTION_WORD.flurry'), rally: txt('field.POTION_WORD.rally'),
};
/**
 * Where the Beholden Watcher's eye beam starts, from its middle, in its radii: the centre of the ring round its eye in
 * its beam frames (6 art pixels ahead of the art's centre, 1 above, at its drawn scale of 3.3 radii across 63 pixels).
 */
export const WATCHER_EYE = { x: (6 * 3.3) / 63, y: (-1 * 3.3) / 63 };
/**
 * Each Guardian move's numbers: seconds between uses (`cd`) and before the first (`first`); how near a Hunter must be
 * to start it (`reach`); its wind-up before it lands (`windup`); and its size (a cone's reach, a circle's radius, a
 * beam's width) and a cone's spread (`arc`, radians).
 */
const GUARDIAN_MOVE: Record<GuardianMove, { cd: number; first: number; reach?: number; windup?: number; size?: number; arc?: number }> = {
  reap: { cd: 4, first: 2, reach: 160, windup: 0.55, size: 170, arc: 2.2 },
  wisps: { cd: 10, first: 5 },
  scythe: { cd: 4, first: 2, reach: 170, windup: 0.6, size: 185, arc: 2.6 },
  ghosts: { cd: 11, first: 5 },
  beam: { cd: 6, first: 2.5, windup: 1, size: 34 },
  balls: { cd: 4, first: 1.2 },
  slam: { cd: 9, first: 4, windup: 1.2 },
  imps: { cd: 12, first: 7 },
  charge: { cd: 12, first: 5, windup: 0.9 },
  bombs: { cd: 5, first: 2, windup: 1.1 },
  gust: { cd: 9, first: 3 },
  dive: { cd: 8, first: 5, windup: 0.9, size: 80 },
  breath: { cd: 5, first: 2, reach: 260, windup: 0.6, size: 250, arc: 1.1 },
  flight: { cd: 10, first: 6, windup: 1, size: 110 },
  storm: { cd: 6, first: 2, windup: 0.9, size: 45 },
  overload: { cd: 12, first: 6, windup: 1.3, size: 200 },
  meteors: { cd: 7, first: 2.5, windup: 0.8, size: 55 },
  plunge: { cd: 10, first: 6, windup: 1, size: 120 },
  freeze: { cd: 15, first: 6 },
  echo: { cd: 5, first: 2 },
};
/** The Undead Executioner's wisps: how many around each Hunter, how far out, how fast, and how long they hang first. */
const WISPS = { count: 5, ring: 150, speed: 230, wait: 0.7 };
/** The Awoken Lich's ghosts around each Hunter, and how far out they rise. */
const LICH_GHOSTS = { count: 4, ring: 190 };
/** Minions that glow: the Awoken Lich's risen skeletons, in its own grave-magic green. */
const LICH_GLOW: Partial<Record<EnemyId, string>> = { awokenLich: '#6dff5a' };
/** The Demon Lord's imps, and how much faster than an imp's walk they fly. */
const IMPS = { count: 6, speed: 3 };
/** The Kobold King's charge: seconds per lap across the field, how many laps he runs, and how far in from his side he pulls up after. */
const CHARGE = { lap: 0.9, laps: 3, stop: 140 };
/** How fast (field units a second, on top of its own walk) a Guardian strides into view on its entrance. */
const ENTRANCE_WALK = 60;
/** The Kobold King's bombs, and how big each burst is. */
const BOMBS = { count: 3, r: 50 };
/** Seconds no Hunter projectile can fly after the Frost Gargoyle's Wing Gust. */
const GUST_TIME = 1;
/** The Time Eater's frozen time: how long it lasts, when its first slam lands, and the seconds between slams. */
const FREEZE = { time: 2.6, first: 0.6, gap: 0.8 };
/** A frozen slam on a Hunter who's already down: seconds it adds to the stun, and the most a stun can reach so. */
const GUARDIAN_STACK = 0.8;
/**
 * The Time Eater persisting (at half health, before the Unbound Void Rift): time stops, and it strikes the ground
 * `slams` times, sped up (its swing played `rate` times as fast), the first at `first` seconds and `gap` apart. The
 * last strike shatters every shield and stuns every Hunter; then it glows red for `glow` seconds and fades away.
 */
export const PERSIST = { first: 0.8, gap: 0.3, slams: 9, rate: 2.5, glow: 1.6 };
/**
 * The Bound Time Eater (once the Unbound Void Rift is yours it can die, and must lose all its health) flies into the
 * same rage at half health, time stopping as it raises its blade, but before its first slam can land a shockwave
 * bursts from your Hunter (`at` seconds in), throwing it back `knock` (a push, decaying as any knockback: about
 * 400 across the field, though never off the screen) and breaking the stopped time; it staggers for `stagger` seconds, standing and starting no
 * move. It rages once a fight.
 */
export const BREAK_FREE = { at: 0.55, knock: 3200, stagger: 1.5 };
/** How fast a push on a monster dies away (per second): it moves it 1/KNOCK_DECAY of its strength in all. */
const KNOCK_DECAY = 8;
/** When the last slam lands, and when the Time Eater is gone. */
const PERSIST_LAST = PERSIST.first + (PERSIST.slams - 1) * PERSIST.gap;
export const PERSIST_TIME = PERSIST_LAST + PERSIST.glow;
const GUARDIAN_STACK_MAX = 5;
/**
 * An echo (a ghost of another Guardian the Time Eater calls up) shows for `lead` seconds before it does its move,
 * and stays `linger` seconds after its move's strikes have landed.
 */
const ECHO_TIMING = { lead: 1.2, strikes: 2.5, linger: 1.5 };
/** The Time Eater's echoes: the other Guardians' moves its ghosts can do. */
const ECHOES: Array<{ type: EnemyId; move: GuardianMove }> = [
  { type: 'skeletonKing', move: 'wisps' },
  { type: 'beholdenWatcher', move: 'beam' },
  { type: 'demonLord', move: 'slam' },
  { type: 'koboldKing', move: 'bombs' },
  { type: 'stormTitan', move: 'storm' },
  { type: 'starEater', move: 'meteors' },
];

/** Splitting Slime: each half's share of the slain slime's health and size. */
const SPLIT_HP = 0.5;
/** Undead that rise again (an evolution) come back once at this share of their HP. */
const RISE_HP = 0.5;
/** Monsters that burst when slain (an evolution) hurt every monster this close for this share of their own max HP. */
const BURST_RADIUS = 48;
const BURST_DAMAGE = 0.5;
const SPLIT_SIZE = 0.75;
/** Fire Starter's burning sticks: how long they burn, how far they reach, and each tick's damage (a share of the Twiggling's health). */
const STICKS_LIFE = 4;
const STICKS_RADIUS = 26;
const STICKS_DAMAGE = 0.3;
/** Hunter Hunter: a wolf this close to a Hunter lunges, this many times its speed for LUNGE_TIME seconds, then waits LUNGE_COOLDOWN. */
const LUNGE_RANGE = 90;
const LUNGE_SPEED = 3.5;
const LUNGE_TIME = 0.35;
const LUNGE_COOLDOWN = 2.5;
const RICOCHET_RANGE = 160;

/** How far a blood bolt flies looking for its next monster. */
const BLOOD_BOLT_RANGE = 220;
/** How far Tonk's Eye Lasers reach: past the edge of the field from anywhere on it. */
const LASER_LENGTH = 3000;

export interface Enemy {
  /** A Boss Rush Guardian (its kill is the rush's, not a Guardian Challenge's). */
  inRush?: boolean;
  /** A never-beaten Guardian's hyper armor (GUARDIAN_ARMOR): full damage it took while being measured, and the scale on every hit after. */
  armor?: { dealt: number; k: number; set: boolean; budget?: number; at?: number };
  id: number;
  type: EnemyId;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  r: number;
  speed: number;
  boss: boolean;
  /** Reached a Hunter and is running away with its loot. */
  fleeing: boolean;
  /** 0..1 hit flash. */
  flash: number;
  /** Knockback velocity. */
  kx: number;
  ky: number;
  /** Per-enemy phase for wobble animation. */
  phase: number;
  /** Seconds of half-speed left (frost hammers, Frost chill). */
  slow?: number;
  /** How hard a chill bites while it lasts: speed is halved, then divided by this (Status power and Virulence). */
  chill?: number;
  /** How big its art is drawn (artScale: 0.5 to 1.5, mostly near 1); its hit size doesn't change. */
  scale?: number;
  /** A gold monster (1 in GOLDEN_ODDS): GOLDEN_GOLD × the gold and GOLDEN_DROPS × the drop chance. */
  golden?: boolean;
  /** One of the two halves a Splitting Slime breaks into (they don't split again). */
  half?: boolean;
  /** Called up by a summoner (the id of the one that summoned it): no loot, no kill credit, never summons. */
  minion?: number;
  /** Drawn in this monster sheet instead of its kind's (a Broodmother's spiders), at medium size. */
  art?: string;
  /** A glowing border in this colour (the Awoken Lich's risen skeletons: green). */
  glow?: string;
  /** A summoner's state: seconds until it next summons, and seconds left standing still to summon. */
  summon?: { cd: number; stop: number };
  /**
   * A Guardian's moves (GUARDIAN_KITS): each one's cooldown, the move under way (and seconds into it, the steps of it
   * already done, and what it picked: an aim, a spot, a lane), and the animation the renderer should play.
   */
  gm?: { cd: Partial<Record<GuardianMove, number>>; move: GuardianMove | null; t: number; step: number; a: number; x: number; y: number; laps: number; hit: Shooter[] };
  /** Out of reach for the moment (vanished, up in the air): it can't be hurt, and it's drawn faint or not at all. */
  phased?: boolean;
  /** The attack animation the renderer plays (a Guardian's): which one, and the field clock when it began. */
  anim?: { key: string; at: number; /** Played faster (the Time Eater's sped-up slams). */ rate?: number };
  /** The Time Eater persisting: how brightly it glows red (0 to 1) before it fades away. */
  persist?: number;
  /** The Bound Time Eater has flown into its rage (see BREAK_FREE): it does so once. */
  raged?: boolean;
  /** Hunter Hunter (a Forest Wolf evolution): it lunges at Hunters who come close. `dash`: seconds of lunge left; `cd`: until the next. */
  lunge?: { dash: number; cd: number };
  /** A Guardian still charging in (GUARDIAN_RUSH) from where it appeared: it slows to its walk once it reaches a Hunter. */
  rush?: boolean;
  /**
   * Charmed by Norm (or a copy of his Smooth Talk): for `left` seconds it hunts the nearest other monster instead
   * of the Hunters, biting it every CHARM_BITE seconds for `frac` of its own max health, credited to `by`.
   */
  charm?: { left: number; by: Shooter; frac: number; bite: number; /** Heartbreak: it bursts for this share of its health when the charm wears off. */ hb?: number };
  /** Seconds left pinned in place by Gideon's bone spikes (it can't move, though hits still knock it). */
  held?: number;
  /** Hunter's Mark: for `left` seconds every Hunter deals +`bonus` damage to it. */
  mark?: { left: number; bonus: number };
  /** Damage over time from Fire and Poison. */
  burn?: Dot;
  poison?: Dot;
  /** Decay's dark aura: hurts the monsters around it. */
  aura?: Dot;
  /** Seconds left with its resistances stripped (Arcane). */
  exposed?: number;
  /** Exposed Seams: crits on it deal this much more while it's exposed. */
  seams?: number;
  /** Bone Prison: while held, it takes this much more from everyone. */
  prison?: number;
  /** Seconds left of Void's gravity well around it, pulling nearby monsters in (`wellPull` × as hard). */
  well?: number;
  wellPull?: number;
  /** Plague (a spell): for `left` seconds it poisons every monster it touches for `amount` × PLAGUE_SPREAD. */
  plague?: { left: number; by: Shooter; amount: number };
  /** Withering Touch's curse: `left` seconds; if it dies cursed, the curse passes to the monsters nearest it. */
  wither?: { left: number; amount: number };
  /** Bleeds (Physical): the only status that stacks, each its own instance. */
  bleeds?: Dot[];
  /** Its acid puddle, if one is still on the ground (one per monster; a new proc refreshes it). */
  acidPuddle?: { p: Puddle; /** What this monster's own part of it hits for, and until when (Field.clock). */ hit: number; until: number };
  /** The last repeater volley that hit it, and how many of its bolts have (each extra hits harder). */
  volley?: number;
  volleyHits?: number;
  /** A ranged monster's seconds until its next shot. */
  shotCd?: number;
}

/** A ranged monster's projectile, flying at a Hunter (over the scenery). */
export interface EnemyShot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  from: EnemyId;
  /** The Hunter it was fired at: only they can break it with a melee weapon (it flies past anyone else). */
  at?: Shooter;
  /** A Guardian's: how it looks (a shadow wisp, an eye's energy ball), and seconds it hangs in the air before flying. */
  look?: 'wisp' | 'eyeball';
  wait?: number;
}

/**
 * A Guardian's telegraphed strike: shown on the ground for `max` seconds, then it lands on every Hunter inside it.
 * 'circle' around (x, y) of radius r; 'line' from (x, y) along `a`, `len` long and `w` wide; 'cone' from (x, y) along
 * `a`, reaching r over `arc` radians; 'all' every Hunter on the field. `stack`: it lengthens a stun already running
 * (the Time Eater's frozen slams). `fx`: how it looks when it lands.
 */
export interface Hazard {
  kind: 'circle' | 'line' | 'cone' | 'all';
  x: number;
  y: number;
  r: number;
  a: number;
  arc: number;
  len: number;
  w: number;
  t: number;
  max: number;
  stack?: boolean;
  fx: 'reap' | 'beam' | 'explode' | 'bomb' | 'dive' | 'frost' | 'lightning' | 'shock' | 'meteor' | 'slam';
}
/** How big a monster's projectile is (for hitting a Hunter). */
/** A monster going after one Hunter fights another instead if it comes within this much of touching them. */
export const ENGAGE_RANGE = 14;
export const SHOT_RADIUS = 5;

/** A creature summoned by a Hunter's tome: roams to the nearest monster and bites it until it fades. */
export interface Summon {
  /** The Hunter whose tome summoned it (damage and kills are theirs). */
  who: Shooter;
  x: number;
  y: number;
  life: number;
  maxLife: number;
  bite: number;
  look: 'wisp' | 'wolf' | 'puppet' | 'rock' | 'skeleton' | 'mushroom' | 'monster';
  /** A tome's creature: the monster whose art it wears. */
  art?: EnemyId;
  /** What kind of creature it is (some Hunters' summons of a type hit harder). */
  type: SummonType;
  /** Summoned by an off-hand tome (its weapon's damage, not the primary's). */
  mode?: GearMode;
  /** A gear ability's creature (a Puppeteer's Doll's puppets): the piece that made it and its own bite. */
  gear?: { uid: number; base: number; damageType: DamageType; bites: number; speed: number };
  /** Raised by Raise Dead: bites for the spell's cast × RISEN.k; `enemy` is what it was. */
  risen?: { c: SpellCast; enemy: EnemyId };
  /** A Hunter's own creature (Deku's spirit wolves): it strikes for their special's damage. */
  own?: { bites: number; speed: number; mult: number; /** Its special's crowd: it strikes the same monster at most every SUMMON_RUN.rehit × crowd seconds. */ crowd?: number };
  /** Twice the size and twice the damage (a dire wolf, a Grand Marionette, a Death Knight). */
  big?: boolean;
  /** × its hits, others having joined it (EFFECT_CAP). */
  worth?: number;
  /** Seconds left in a lunge (their tome's ability), and whether this lunge has landed yet. */
  dash: number;
  dashHit: boolean;
  /** Its own ability's state (SUMMON_ABILITIES): see runSummonAbility. */
  ab?: SummonAbilityState;
  /** Raised by a Lich's Raise Dead: a plain skeleton with no ability of its own. */
  raised?: boolean;
  /** A tome's creature charging through the crowd: the point it's running for, and when it last struck each monster. */
  run?: { tx: number; ty: number; t: number; struck: Map<number, number> };
  /** The way it last moved (for facing). */
  vx?: number;
  vy?: number;
}

/**
 * A tome's creature doesn't stop to bite one monster: it charges through the crowd, past the nearest monster and on
 * `overshoot` beyond it, then turns for the next, striking every monster it brushes (each at most once every `rehit`
 * seconds) for the class's `hit` × the Hunter's shot. A lunge (the Wolf Spirit's) is a faster charge whose strikes
 * hit for its damage instead.
 */
/** A summon's ability state: its cooldown, a stop (a Wraith's pulse), a surge, a once-only use, and so on. */
export interface SummonAbilityState {
  key: string;
  t: number;
  stop: number;
  tick: number;
  surge: number;
  surgeK: number;
  surgeSpeed: number;
  used: boolean;
  /** A Kobold's lit dynamite, burning down where it landed. */
  bomb?: { x: number; y: number; fuse: number };
  /** Ice Wolves: bites on each monster, every third freezing it. */
  bites?: Map<number, number>;
}

/** Charging summons: how far past a monster they run, how often they can strike the same one, how long before they pick a new mark, how close counts as a strike, and how hard a strike knocks a monster away from their Hunter. */
export const SUMMON_RUN = { overshoot: 70, rehit: 0.6, retarget: 1.6, reach: 6, knock: 140, bossRehit: 1.5 };

/** A damage-over-time effect: damage per second, seconds left, who applied it (for kill credit). */
export interface Dot {
  dps: number;
  left: number;
  by: Shooter;
  acc: number;
  /** Ticks still to deal (counted rather than timed, so a 2s burn always ticks 4 times). */
  ticks: number;
  /** Poison: extra damage per tick as a fraction of the monster's max HP. */
  maxHpPerTick?: number;
}

/** A stationed Hunter fighting next to you, with their own attack style and stun state. */
export interface Helper {
  id: HunterId;
  /** Swap Shot: deadly shots left from his last switch of guns (Wilhelm). */
  swap?: number;
  x: number;
  y: number;
  aim: number;
  fireAcc: number;
  stun: number;
  stunTotal: number;
  immune: number;
  /** Knockouts in a row (each within STUN_RELIEF.window of the last), and seconds since the last one. */
  koStreak: number;
  sinceKo: number;
  /** Shield charges left (Paladin) and recharge progress. */
  guard: number;
  guardAcc: number;
  /** Wilhelm firing his secondary weapon (his primary is reloading). */
  close: boolean;
  /** Seconds until their special attack (potion, fireball) is ready. */
  specialCd: number;
  /** A gun's magazine: shots left and seconds of reload left (see Field.gun). */
  gun: GunState;
  /** Wilhelm's secondary weapon's magazine (his primary's is `gun`): each reloads on its own. */
  gun2: GunState;
  /** An off-hand weapon's attack charge and magazine (an Ascended Hunter's second weapon slot). */
  offAcc: number;
  gun3: GunState;
  /** Seconds until their tome's lunge is ready (a Wolf Spirit tome). */
  dashCd: number;
  /** Seconds until their Bone Wall can rise again (Gideon). */
  wallCd: number;
}

/** Ammo for a gun-class weapon: shots left in the magazine, and seconds until the reload finishes. */
export interface GunState {
  cls: string | null;
  ammo: number;
  reload: number;
  /** Length of the current reload, for how far along it is. */
  total?: number;
  /** Seconds since the last reload finished (Steady Aim). */
  steady?: number;
}

/** An ability recharging, for the cooldown icons: who or what it belongs to, and 0..1 recharged. */
export interface CooldownView {
  key: string;
  icon: string;
  name: string;
  progress: number;
  /** Its ability-pack icon (a Hunter's special leaves it out: it shows their own icon) and the colours it's drawn in. */
  art?: string;
  tint: CooldownTint;
  /** A Divine ability: its piece's uid (tapping it holds it, or fires it when held and ready), and whether it's held. */
  divine?: number;
  held?: boolean;
}

/** Where stationed Hunters stand, relative to your Hunter (room for them all at their drawn size). */
const HELPER_SPOTS = [
  { x: -72, y: 42 },
  { x: 72, y: 42 },
  { x: 0, y: -80 },
];

export type BulletKind = 'mass' | 'slash' | 'bigDagger' | 'rock' | 'spell' | 'blood' | 'bolt' | 'spark' | 'arrow' | 'fireball' | 'potion' | 'pellet' | 'dagger' | 'pistol' | 'ricochet' | 'hammer' | 'riftbolt' | 'note';

export interface Bullet {
  shooter: Shooter;
  /** Fired by a copy or a turret that hits harder (Astral Bond): × its hits. */
  boost?: number;
  /** What kind of shot it is (EFFECT_CAP), and × its hits for those of its kind there was no room for. */
  like?: string;
  strong?: number;
  /** Empowered by a Robe's Rally: glows gold. */
  rally?: boolean;
  /** The attack that loosed it (for Crowd feats). */
  atk?: number;
  kind: BulletKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  crit: boolean;
  pierce: number;
  life: number;
  hits: number[];
  /** Multiplier on the shooter's shot damage (e.g. a staff's spell). */
  dmg: number;
  /** One of Alias's flurry daggers: how many flurries deep (1 for a crit's own flurry). */
  flurry?: number;
  /** Which of Wilhelm's weapons fired it (gear in that slot applies). */
  mode?: GearMode;
  /** Fireball explosion / potion puddle radius. */
  radius?: number;
  bounces?: number;
  slow?: number;
  /** Longbow arrows: how far they carry on after their first hit. */
  followThrough?: number;
  /** Repeater bolts: their volley, and how much harder each extra bolt of it hits the same monster. */
  volley?: number;
  stack?: number;
  /** Potions fly to a point and burst there. */
  tx?: number;
  ty?: number;
  /** A special attack (potion, fireball): deals the Hunter's own damage type. */
  special?: boolean;
  /** Themus's blood bolts: always make what they hit bleed. */
  bleed?: boolean;
  /** A multi-type weapon firing one type per projectile: the one this projectile deals (at full damage). */
  dtype?: DamageType;
  /** A copied potion's puddle length, in ticks (Thomas's tome; otherwise the thrower's own special's). */
  ticks?: number;
  /** A spell's projectile: its cast, and the share of it each hit deals. */
  cast?: SpellCast;
  k?: number;
  /** A big projectile (a sword's wave, a spectral dagger): how far from its centre it hits. */
  size?: number;
  /** Blast Daggers, Exploding Ammo and Arrows: explodes where it hits, for `k` × a hit within `r`. */
  blast?: { r: number; k: number };
  /** A ranged or magic weapon's shot: pushes what it hits back, and splashes onto monsters this close to its edge. */
  splash?: number;
  /** An Orb Scepter's bolt: leaves an orb where it lands. */
  orb?: boolean;
  /** Elemental Arrows: bursts with its element's effect where it hits, at this × a hit. */
  elem?: number;
  /** Other ranged arts riding on it (see MeleeArt): what it does when it hits, or misses. */
  arts?: ShotArts;
  /** Id's void bolts: how fast they turn toward the monster they're chasing (radians a second). */
  homing?: number;
  /** A magic shot's or spell bolt's look: its element (a lightning bolt, a fireball, an icicle, a falling rock...). */
  art?: DamageType;
}

/** Celeste's Astral Projection: a copy of `by` standing at (x, y) for `max` seconds, then exploding. */
export interface Projection {
  by: Shooter;
  x: number;
  y: number;
  t: number;
  max: number;
  aim: number;
  fireAcc: number;
  gun: GunState;
  dmg: number;
  blast: number;
  only?: DamageType;
  /** Reginald's clockwork turret (not a copy of Celeste): no blast at the end, and its own attack speed. */
  turret?: boolean;
  /** × its hits, others having joined it (EFFECT_CAP). */
  worth?: number;
}

/** One of Id's rifts: open at (x, y) for `max` seconds, loosing `left` more homing void bolts, one every `every`. */
export interface Rift {
  by: Shooter;
  x: number;
  y: number;
  t: number;
  max: number;
  left: number;
  every: number;
  next: number;
  dmg: number;
  /** How wide each bolt's blast is. */
  blast: number;
  /** A copied special (Thomas's tome) keeps Id's damage type. */
  only?: DamageType;
  /** Event Horizon: it drags the monsters near it in. */
  pull?: boolean;
}

/** Id's void bolts: how fast they fly and turn, and how far they go before fizzling out. */
export const RIFT_BOLT = { speed: 260, turn: 7, range: 700 };

/** Ranged arts a projectile carries. */
/** What shotArts hands each projectile. */
type ShotOptions = { dmg?: number; blast?: { r: number; k: number }; elem?: number; arts?: ShotArts; critBonus?: number };

/** A projectile's arts with its damage scaled by `k` (an extra projectile's share). */
const withShare = (o: ShotOptions, k: number): ShotOptions => (k === 1 ? o : { ...o, dmg: (o.dmg ?? 1) * k });

export interface ShotArts {
  overpen?: boolean;
  ricochet?: boolean;
  /** Suppressing Fire: seconds of half speed. */
  slowHit?: number;
  /** Volley of Rain: × a hit per arrow of the rain. */
  rain?: number;
  /** Hunter's Mark: the bonus the mark gives. */
  mark?: number;
  /** Pinning Bolt: seconds pinned. */
  pin?: number;
  harpoon?: boolean;
}

/** A spell being cast: by whom, of what element, and how hard (a staff's shot multiple, or an enchantment's base damage). */
export interface SpellCast {
  who: Shooter;
  dtype: DamageType;
  mult?: number;
  base?: number;
  mode?: GearMode;
  /** A Hunter's special (Arrow Rain): hits as one, in `only` if set (a copy from Thomas's tome) or its own types. */
  special?: boolean;
  /** Your tap ability's effect: `base` is your tap damage, and Guardians shrug off as much of it as of a tap. */
  tap?: boolean;
  only?: DamageType;
  /** Ricochet Rain: each arrow ricochets on to this many more monsters. */
  bounce?: number;
  /** Marked Prey / Rune Brand: what it hits takes this much more from everyone, for `markTime` seconds. */
  mark?: number;
  markTime?: number;
}

/** A spell's hit a moment from now (an ice spike, a sunbeam pulse, a lightning strike from the sky). */
export interface SpellHit {
  c: SpellCast;
  t: number;
  x: number;
  y: number;
  r: number;
  k: number;
  fx?: 'spike' | 'sun' | 'storm' | 'rock' | 'shock' | 'arrows' | 'rune';
  /** A beam instead of a blast (the Eye of Flame's): from (x, y) along `a`, `len` long and `w` wide, through everything on it. */
  beam?: { a: number; len: number; w: number };
}

/** What a spell's cast hits for, and which casts can stand in for each other (EFFECT_CAP). */
const castWorth = (c: SpellCast): number => c.base ?? c.mult ?? 1;
const castKind = (c: SpellCast): string => `${c.who} ${c.dtype} ${c.base === undefined ? 'hit' : 'base'} ${c.mode ?? ''} ${c.special ? 'special' : ''} ${c.tap ? 'tap' : ''} ${c.only ?? ''}`;

/** Which lasting ground is of a kind (EFFECT_CAP): one Hunter's zones of one spell, or puddles of one damage type and source. */
export const zoneKind = (z: SpellZone): string => `${z.kind} ${castKind(z.c)}`;
export const puddleKind = (p: Puddle): string =>
  p.haunt ? '' : `${p.sticks ? `sticks ${p.look ?? ''}` : 'pool'} ${p.dtype ?? 'poison'} ${p.shooter} ${p.cast ? castKind(p.cast) : p.abs !== undefined ? 'set' : 'shot'}`;

/** What's drawn of lasting ground: the newest of each kind in a list (oldest first), until they lie `layers` deep over a field of this `area`. */
export function newestOfKind<T extends { r: number }>(list: T[], kind: (x: T) => string, area: number, layers = GROUND_LAYERS): T[] {
  const deep = new Map<string, number>();
  const out: T[] = [];
  for (let i = list.length - 1; i >= 0; i--) {
    const x = list[i];
    const k = kind(x);
    const d = deep.get(k) ?? 0;
    if (k && d >= layers) continue;
    deep.set(k, d + Math.min(1, (Math.PI * x.r * x.r) / area));
    out.push(x);
  }
  return out.length === list.length ? list : out.reverse();
}

const here = (x: { x: number; y: number }): { x: number; y: number } => x;

/** How each sort of effect joins another once there's no room for both (holdEffects): what it hits for, and for how much longer. */
const PUDDLES: EffectRules<Puddle> = {
  kind: puddleKind,
  // Over its whole ground: joined, small ones spread out (EFFECT_CAP.puddles.grow) before they hit harder.
  power: (p) => p.r * p.r * (p.cast ? (p.k ?? 1) * castWorth(p.cast) : (p.abs ?? p.dmg)),
  left: (p) => Math.max(0, p.life - p.tick),
  at: here,
  join: (into, gone, power, left) => {
    const share = 1 - (PUDDLES.power(gone) * PUDDLES.left(gone)) / Math.max(1e-300, power * left);
    // (In steps of 10: each size of pool is drawn once and kept.)
    into.r = Math.max(into.r, gone.r, Math.min(EFFECT_CAP.puddles.grow, Math.floor(hyp(into.r, gone.r) / 10) * 10));
    into.x = into.x * share + gone.x * (1 - share);
    into.y = into.y * share + gone.y * (1 - share);
    const hit = power / (into.r * into.r);
    if (into.cast) into.k = hit / castWorth(into.cast);
    else if (into.abs !== undefined) into.abs = hit;
    else into.dmg = hit;
    into.life = left + into.tick;
    if (gone.corrode) into.corrode = Math.max(into.corrode ?? 0, gone.corrode);
    if (gone.chain) into.chain = Math.max(into.chain ?? 0, gone.chain);
    into.joined = gone.joined = true;
  },
};
const ZONES: EffectRules<SpellZone> = {
  kind: zoneKind,
  power: (z) => z.k * castWorth(z.c),
  // A boulder crushes each monster once, however long it rolls.
  left: (z) => (z.kind === 'boulder' ? 1 : Math.max(0, z.life - z.tick)),
  at: here,
  join: (into, gone, power, left) => {
    // Their last hits (an anchor's collapse, a boulder's break) are both cast's too.
    into.n = (into.n ?? 1) + ((gone.n ?? 1) * castWorth(gone.c)) / castWorth(into.c);
    into.k = power / castWorth(into.c);
    if (into.kind !== 'boulder') {
      into.life = left + into.tick;
      into.max = Math.max(into.max, into.life);
    }
  },
};
const RAINS: EffectRules<ArrowRain> = {
  kind: (r) => castKind(r.c),
  power: (r) => r.k * castWorth(r.c),
  left: (r) => r.left,
  at: here,
  join: (into, _gone, power, left) => {
    into.left = Math.ceil(left);
    into.k = (power * left) / into.left / castWorth(into.c);
  },
};
const HITS: EffectRules<SpellHit> = {
  kind: (h) => `${h.fx ?? ''} ${h.beam ? 'beam' : ''} ${castKind(h.c)}`,
  power: (h) => h.k * castWorth(h.c),
  left: () => 1,
  at: here,
  join: (into, _gone, power) => (into.k = power / castWorth(into.c)),
};
const WAVES: EffectRules<Field['waves'][number]> = {
  kind: (w) => `${w.who} ${w.mode ?? ''} ${w.k === undefined ? '' : 'song'}`,
  power: (w) => w.k ?? 1,
  left: () => 1,
  at: here,
  join: (into, _gone, power) => (into.k = power),
};
const ORBS: EffectRules<Field['orbs'][number]> = {
  kind: (o) => `${o.who} ${o.mode ?? ''} ${o.dtype ?? ''} ${o.crit}`,
  power: (o) => o.dmg,
  left: () => 1,
  at: here,
  join: (into, _gone, power) => (into.dmg = power),
};
const FISSURES: EffectRules<Fissure> = {
  kind: (f) => `${f.who} ${f.mode ?? ''}`,
  power: (f) => f.power,
  left: (f) => Math.max(0, f.life - f.tick),
  at: (f) => ({ x: (f.x1 + f.x2) / 2, y: (f.y1 + f.y2) / 2 }),
  join: (into, _gone, power, left) => {
    into.power = power;
    into.life = left + into.tick;
  },
};
const RIFTS: EffectRules<Rift> = {
  kind: (r) => `${r.by} ${r.only ?? ''}`,
  power: (r) => r.dmg,
  left: (r) => r.left,
  at: here,
  join: (into, _gone, power, left) => {
    into.left = Math.ceil(left);
    into.dmg = into.left ? (power * left) / into.left : power;
  },
};
const COPIES: EffectRules<Projection> = {
  kind: (p) => `${p.by} ${p.turret ? 'turret' : ''} ${p.only ?? ''}`,
  power: (p) => p.worth ?? 1,
  left: (p) => Math.max(0, p.max - p.t),
  at: here,
  join: (into, gone, power, left) => {
    into.worth = power;
    into.max = into.t + left;
    // Both end in a blast.
    into.dmg += gone.dmg;
  },
};
const SUMMONS: EffectRules<Summon> = {
  kind: (s) => `${s.who} ${s.type} ${s.look} ${s.mode ?? ''} ${s.gear?.uid ?? ''} ${s.own ? 'own' : ''} ${s.risen ? castKind(s.risen.c) : ''} ${s.raised ? 'raised' : ''} ${s.big ? 'big' : ''}`,
  power: (s) => s.worth ?? 1,
  left: (s) => Math.max(0, s.life),
  at: here,
  join: (into, _gone, power, left) => {
    into.worth = power;
    into.life = left;
    into.maxLife = Math.max(into.maxLife, left);
  },
};

/** Galladair's Arrow Rain, falling: `left` more arrows, the next in `next` seconds, each somewhere within `r` of (x, y). */
export interface ArrowRain {
  c: SpellCast;
  x: number;
  y: number;
  r: number;
  next: number;
  left: number;
  /** How hard each arrow hits (more once rains have merged). */
  k: number;
}

/** Earthshatter: a crack in the ground from (x1, y1) to (x2, y2), hurting monsters on it each tick for `power` × a hit. */
export interface Fissure {
  who: Shooter;
  mode?: GearMode;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  width: number;
  life: number;
  tick: number;
  power: number;
  color: string;
}

/** A spell that lingers: an acid cloud, a drifting poison mist, cursed ground, a gravity anchor. */
export interface SpellZone {
  kind: SpellId;
  c: SpellCast;
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  tick: number;
  k: number;
  /** How many casts it's worth, others having joined it (EFFECT_CAP): its last hit is theirs too. */
  n?: number;
  /** Poison Mist: when (by its life) it last poisoned each monster. */
  touched: Map<number, number>;
}

/** Who can cast a special: a Guild Hunter on the field, or the Hunter in the middle when that's one of them. */
type SpecialCaster = { id: HunterId; x: number; y: number; specialCd: number; aim: number };

/** One of Thomas's tomes: where it opened, whose special it copies, and how long it's been open. */
export interface Tome {
  by: HunterId;
  source: HunterId;
  special: HunterSpecial;
  x: number;
  y: number;
  age: number;
  cast: boolean;
  /** Double Entry: the second tome casts at this share. */
  power?: number;
}

/** A pair of Ted's dice in the air or settling: thrown from (x0, y0) to land at (x1, y1), showing `faces`. */
export interface DiceThrow {
  by: Shooter;
  special: HunterSpecial;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  faces: [number, number];
  /** Which of the four turns of each landed face the sheet shows. */
  turns: [number, number];
  age: number;
  landed: boolean;
  radius: number;
  dmg: number;
  only?: DamageType;
  id: number;
}

/** Seconds Ted's dice fly before landing (they bounce in the last part), and how long they lie there after. */
export const DICE_FLIGHT = 0.7;
export const DICE_REST = 0.8;
/** Seconds snake eyes leave Ted dazed. */
export const SNAKE_EYES_DAZE = 1.5;

/** Norm's Smooth Talk: how many monsters one cast charms, for how long, and how often each bites. */
export const CHARM_MAX = 1;
export const CHARM_TIME = 6;
export const CHARM_BITE = 1;

/** Seconds a tome takes to open before its copy bursts out, and how long it stays before fading. */
export const TOME_OPEN = 0.5;
export const TOME_LIFE = 1.6;
/** Chance Thomas's tome copies a Hunter fighting here (rather than any other Hunter you've recruited). */
export const RECALL_HERE_CHANCE = 0.85;

export interface Puddle {
  shooter: Shooter;
  x: number;
  y: number;
  r: number;
  life: number;
  tick: number;
  /** Multiplier on the thrower's shot damage per tick (Andrejz's potions). */
  dmg: number;
  /** An acid puddle from an Acid proc: fixed damage per tick, of this type. */
  abs?: number;
  dtype?: DamageType;
  /** A spell's puddle (Acid Pool): each tick is `k` of its cast. */
  cast?: SpellCast;
  k?: number;
  /** Burning sticks a Twiggling left behind (Fire Starter): drawn as smouldering twigs rather than a pool. */
  sticks?: boolean;
  /** For sticks: the plant's own drop they're drawn as (FIRE_TRAILS), twigs if not set. */
  look?: MaterialId;
  /** For sticks: how deep in a chain of kill effects they were left (Field.chain), so their kills' effects thin out. */
  chain?: number;
  /** A ghost's haunt (Lilith): drawn as the ghost hovering over rotting ground; monsters dying in it may become ghosts. */
  haunt?: boolean;
  /** Soul Chain: more spots its ghost haunts once this one ends. */
  hops?: number;
  /** Andrejz's Corrosion: monsters in it take this much more from everyone. */
  corrode?: number;
  /** Joined with another (EFFECT_CAP), or into one: it's no single monster's any more (see acidUnder). */
  joined?: boolean;
}

/** One of Lilith's ghosts, flying from where a monster died to the spot it will haunt. */
export interface Ghost {
  shooter: Shooter;
  x: number;
  y: number;
  tx: number;
  ty: number;
  /** How deep in a chain of kill effects it was released (Field.chain). */
  chain: number;
  /** Soul Chain: more spots it haunts after this one. */
  hops?: number;
}

export type FieldEvent =
  | { type: 'hit'; x: number; y: number; dmg: number; crit: boolean; dtype: DamageType; affinity?: 'weak' | 'resist' | null }
  | { type: 'kill'; x: number; y: number; enemy: EnemyId; boss: boolean; reward: KillReward; foe?: Enemy }
  /** A Guardian's telegraphed strike landed (see Hazard). */
  | { type: 'gstrike'; hz: Hazard }
  | { type: 'blast'; x: number; y: number; color?: string; /** A tap ability's spell went off with it (Flame Burst's explosion, Frost Nova's freeze). */ spell?: boolean }
  | { type: 'dodge'; x: number; y: number }
  | { type: 'boss' }
  | { type: 'stun'; x: number; y: number; boss: boolean; who: Shooter }
  | { type: 'guard'; x: number; y: number }
  /** Thorns armor stabbed a monster that reached a Hunter. */
  | { type: 'thorns'; x: number; y: number; r: number }
  /** A monster bursting as it dies (a burst signature): an explosion of particles in its colour. */
  | { type: 'deathBurst'; x: number; y: number; r: number; color: string }
  | { type: 'boneWall'; r: number }
  | { type: 'escape'; x: number; y: number }
  /** `magic`: a spell's blast, which sounds like its element rather than a plain explosion. */
  | { type: 'explode'; x: number; y: number; r: number; color: string; magic?: DamageType; /** Drawn in this colour (Id's bolts). */ tint?: string }
  /** `burst`: a Focus's attack, drawn as a shockwave. */
  | { type: 'nova'; x: number; y: number; r: number; color?: string; burst?: boolean; /** A gear pulse (or a melee weapon's wave burst) of this element: drawn as its sphere. */ pulse?: DamageType }
  /** A magic shot or spell bolt struck (x, y) flying along `a`: its element's impact. */
  | { type: 'impact'; x: number; y: number; a: number; art: DamageType; kind: 'spark' | 'rock' | 'spell' }
  | { type: 'beam'; x1: number; y1: number; x2: number; y2: number; color: string; width: number; zigzag?: boolean; thrust?: boolean }
  | { type: 'sweep'; x: number; y: number; a: number; arc: number; r: number; color: string; heavy?: boolean; blade?: boolean }
  /** A focus's wave: a ring growing to `r` over `time` seconds. */
  | { type: 'wave'; x: number; y: number; r: number; time: number; color: string; /** Ba'al's: a ring of music notes. */ notes?: boolean }
  /** A Divine buff reaching a Hunter: its picture plays over them. */
  | { type: 'bless'; art: 'phoenix' | 'stonearmor' | 'speedbuff'; x: number; y: number; color: string }
  /** The shockwave from your Hunter (at x, y) that breaks the Bound Time Eater's stopped time (BREAK_FREE). */
  | { type: 'breakFree'; x: number; y: number }
  /** A hammer's ground slam: a shockwave ring of radius `r`. */
  | { type: 'slam'; x: number; y: number; r: number; color: string }
  /**
   * The Time Eater striking the ground as it persists, at its feet (it stands at x, y): `r` is how big, in its own
   * size as drawn (`big`: the last, shattering strike).
   */
  | { type: 'quake'; x: number; y: number; r: number; color: string; big: boolean; foe: Enemy }
  /** Sciirj's Mountain Fist thrown from (x, y) at angle `a`; `r` is its reach. */
  | { type: 'punch'; x: number; y: number; a: number; r: number }
  /**
   * A phantom weapon (Phantom Spear, Glaive, Sword or Hammer): its own sprite, whatever the Hunter holds, thrusting,
   * sweeping or slamming from (x, y) along `a`; `r` is its reach (a hammer's blast lands at `r` out).
   */
  | { type: 'phantom'; weapon: 'spear' | 'glaive' | 'sword' | 'hammer'; x: number; y: number; a: number; r: number; arc: number; color: string }
  /** A Hunter attacked with their weapon (the renderer swings, thrusts or raises it). */
  | { type: 'attack'; who: Shooter; a: number }
  | { type: 'reload'; who: Shooter; x: number; y: number }
  /** A Robe's Rally empowered this attack or ability: a golden flash on the Hunter. */
  | { type: 'rally'; who: Shooter; x: number; y: number }
  /** A ranged monster shot at a Hunter. */
  | { type: 'enemyShot'; x: number; y: number; a: number }
  /** A melee Hunter broke a projectile in the air (at x, y). */
  | { type: 'parry'; who: Shooter; x: number; y: number; a: number }
  /** A monster's projectile swallowed by a gravity well (Void's, a Gravity Anchor's), at x, y. */
  | { type: 'swallow'; x: number; y: number }
  /** A Hunter's shield deflected a projectile (at x, y), sending it off at angle `a`. */
  | { type: 'deflect'; who: Shooter; x: number; y: number; a: number }
  /** Floating words on the field: a dice roll's call, Double or Nothing's ×2 / BUST. */
  | { type: 'say'; x: number; y: number; text: string; color: string; size: number }
  /** A spell's moment: an ice spike, a fan of frost, a sunbeam, an acid drop, an anchor landing, the dead rising. */
  | { type: 'spell'; fx: 'spike' | 'cone' | 'sun' | 'drop' | 'anchor' | 'rise' | 'rock' | 'break' | 'shock' | 'arrows' | 'rune' | 'meteor' | 'wings' | 'iceburst' | 'spray' | 'lburst' | 'bones' | 'eye'; x: number; y: number; r: number; color: string; a?: number; arc?: number };

/**
 * The survivor-style battlefield in world coordinates centered on your Hunter.
 * The view is zoomed out (fieldZoom: more in later areas, which are bigger), so enemies spawn far off and walk in.
 * They head for the nearest Hunter; one that reaches a Hunter stuns them and flees,
 * escaping with its loot if it makes it off-screen. Stationed Hunters fight with their own style.
 * No rendering here: BattleView draws it, and tests run it headless.
 */
/** Siege Line: how many crossbows line the side of the field, and when (a share of the freeze) they start to fire. */
export const SIEGE_ROWS = 7;
export const SIEGE_FIRE = 0.5;
/** Bulwark Charge: when the Hunter's charge starts and ends crossing the field (shares of the freeze). */
export const SHIELD_RUSH: [number, number] = [0.15, 0.75];

export class Field {
  enemies: Enemy[] = [];
  bullets: Bullet[] = [];
  /** Ranged monsters' projectiles in flight. */
  shots: EnemyShot[] = [];
  /** Guardian moves (see GUARDIAN_KITS): on or off (the sim switches them on), telegraphed strikes, and field states. */
  guardianMoves = GUARDIAN_MOVES_ON;
  hazards: Hazard[] = [];
  /** Seconds left of the Frost Gargoyle's Wing Gust (no Hunter projectile can fly), and of the Time Eater's frozen time. */
  gust = 0;
  freeze = 0;
  /** A Divine ability playing out (time frozen): whose, which piece, its definition, seconds in, where it began. */
  divineAct: {
    who: Shooter;
    uid: number;
    dv: DivineDef;
    def: GearDef;
    t: number;
    x: number;
    y: number;
    script: Array<{ at: number; ev: FieldEvent }>;
    /** The monsters it goes to in turn (thrown dagger, teleports, aim), each with when (a share of DIVINE_FREEZE_SEC). */
    path: Array<{ x: number; y: number; at: number }>;
  } | null = null;
  /** The path the Divine script being built visits (see divineAct.path). */
  private divinePath: Array<{ x: number; y: number; at: number }> = [];
  /** A held Divine ability tapped: fire it when it's ready (this frame). */
  private divineAsk: number | null = null;
  /**
   * The Time Eater persisting (see PERSIST): it, seconds in, the beats done, and who dealt the blow that brought it to
   * half. `broken`: the Bound Time Eater's rage, which your Hunter's shockwave breaks (BREAK_FREE).
   */
  persisting: { e: Enemy; t: number; step: number; shooter: Shooter; broken?: boolean } | null = null;
  /** The Time Eater's echoes: a ghost of another Guardian, shown where it appears for a moment. */
  echoes: Array<{ type: EnemyId; x: number; y: number; t: number; max: number; /** The ghost, until it has done its move. */ ghost?: Enemy; move?: GuardianMove }> = [];
  puddles: Puddle[] = [];
  ghosts: Ghost[] = [];
  /** Seconds the field has run (for timing things like a summon's repeat strikes). */
  clock = 0;
  /**
   * Alias's Flurry of Knives: set just around a weapon's own strike or projectile hit (not its splash, status
   * effects or specials), so only those throw a flurry when they crit; `flurryDepth` is how deep the hitting dagger
   * already is (0 for his weapon's own hits).
   */
  private flurryArmed = false;
  /** Each Hunter's gear stats this frame (Flurry, knockback: read on every attack and hit). */
  private gearCache = new Map<Shooter, Record<GearStat, number>>();
  /** Item Prestige feats a Hunter wears that the battlefield reports (overkill at, crowd sizes, statuses), this frame. */
  private featCache = new Map<Shooter, { overkill: number; crowd: number[]; status: boolean }>();
  private featsOf(who: Shooter): { overkill: number; crowd: number[]; status: boolean } {
    let v = this.featCache.get(who);
    if (!v) this.featCache.set(who, (v = { overkill: this.game.overkillAt(who), crowd: this.game.crowdTargets(who), status: this.game.prestigeWants(who, 'status') }));
    return v;
  }
  /** The attack going on now (its projectiles carry it), and the monsters each recent one hit (for Crowd feats). */
  private atkSeq = 0;
  private curAtk = 0;
  private atkHits = new Map<number, Set<number>>();
  private gearOf(who: Shooter): Record<GearStat, number> {
    let v = this.gearCache.get(who);
    if (!v) this.gearCache.set(who, (v = this.game.gear(who)));
    return v;
  }
  /** How far a Hunter's hits push monsters, as a multiple (heavy armor's knockback). */
  private knockMult(who: Shooter): number {
    return 1 + this.gearOf(who).knockback;
  }
  private flurryDepth = 0;
  /** × the hits of whatever is attacking right now (a copy with Astral Bond); a projectile carries it with it. */
  private boost = 1;
  /** Rally (Robes): attacks and abilities since each Hunter's last, and whether one is going on now (and empowered). */
  private rallyMiss = new Map<Shooter, number>();
  private rallying = false;
  private rallyGlow = false;
  /** Swap Shot: the Hunter whose next projectile always crits and pierces everything. */
  private swapFor: Shooter | null = null;
  /** Each Hunter's calls of their summoning special (every third brings a big one: Wild Hunt, Theater of Puppets). */
  private calls = new Map<Shooter, number>();
  /** Seconds until each Hunter with Clockwork Turret sets down the next (Reginald). */
  private turretCd = new Map<Shooter, number>();
  /** Gideon's Ossuary: who raised the Bone Wall standing now, and seconds until it next bites the monsters at it. */
  private boneWallBy: Shooter | null = null;
  private wallBite = 0;
  /** How deep a chain of Combustion blasts is (kept short). */
  private combusting = 0;

  /** A Hunter's total in one of their skills. */
  private perk(who: Shooter, stat: TreeStat): number {
    return who === 'main' ? 0 : this.game.tree(who)[stat];
  }

  /** Every Hunter deals `bonus` more to it for `secs` seconds (the strongest mark, and the longest, holds). */
  private markFor(e: Enemy, bonus: number, secs: number): void {
    if (!(bonus > 0) || e.hp <= 0) return;
    e.mark = { left: Math.max(e.mark?.left ?? 0, secs), bonus: Math.max(e.mark?.bonus ?? 0, bonus) };
  }

  /** A Guild Hunter on this field, with their special's cooldown (null for your Hunter, or one not here). */
  private casterOf(who: Shooter): SpecialCaster | null {
    if (who === 'main') return null;
    if (who === this.lead) return this.leadCaster;
    return this.helpers.find((h) => h.id === who) ?? null;
  }

  /**
   * Casts again (Double Dose, Twin Cast, Twin Tide...): `pk`'s `twin` more times (a fraction is the chance of one
   * more), each at another monster if there is one, at TWIN_POWER (+ their twinPower) of the first.
   */
  private castTwins(by: Shooter, sp: HunterSpecial, x: number, y: number, first: Enemy, range: number, radius: number, dmg: number, only: DamageType | undefined, pk: Shooter): void {
    const g = this.game;
    const twin = this.perk(pk, 'twin');
    if (!(twin > 0)) return;
    const n = Math.floor(twin) + (g.rng() < twin % 1 ? 1 : 0);
    const power = TWIN_POWER + this.perk(pk, 'twinPower');
    const taken = [first.id];
    for (let i = 0; i < n; i++) {
      const t = this.nearest(x, y, range, taken) ?? first;
      taken.push(t.id);
      this.castSpecial(by, sp, x, y, t, range, radius, dmg * power, only, pk);
    }
  }

  /** Lilith's ghosts: where one flies to haunt (Possession: half the time, the thickest crowd of a few spots tried). */
  private ghostSpot(owner: Shooter): { x: number; y: number } {
    const g = this.game;
    const pick = () => ({ x: (g.rng() * 2 - 1) * this.halfW * 0.8, y: (g.rng() * 2 - 1) * this.halfH * 0.75 });
    if (!this.perk(owner, 'possession') || g.rng() < 0.5) return pick();
    let best = pick();
    let most = -1;
    for (let i = 0; i < 3; i++) {
      // Near a monster: the spots worth trying.
      const e = this.enemies[Math.floor(g.rng() * this.enemies.length)];
      const at = e && e.hp > 0 ? { x: e.x, y: e.y } : pick();
      let n = 0;
      for (const o of this.enemies) if (o.hp > 0 && hyp(o.x - at.x, o.y - at.y) <= POSSESSION_REACH) n++;
      if (n > most) {
        most = n;
        best = at;
      }
    }
    return best;
  }

  /** Lance's Retribution (his own blocks) and Aegis (blocks by any shield his Zone of Protection gave): a spear at the attacker. */
  private retribute(who: Shooter, x: number, y: number): void {
    const g = this.game;
    const target = this.nearest(x, y, 160);
    if (!target) return;
    const a = Math.atan2(target.y - y, target.x - x);
    const own = who === 'main' ? undefined : hunterDef(who).holySpear;
    if (own && this.perk(who, 'retribution')) {
      this.holySpear(who, x, y, a, own, 'long');
      return;
    }
    if (g.rallyFor(who) <= 0) return;
    for (const h of HUNTERS) if (h.holySpear && h.id !== who && g.sameArea(h.id, who) && g.tree(h.id).aegis > 0) this.holySpear(h.id, x, y, a, h.holySpear, 'long');
  }
  /** Orb Scepter orbs: where bolts landed, hurting each monster that walks into one, once. */
  orbs: Array<{ who: Shooter; x: number; y: number; r: number; life: number; max: number; dmg: number; crit: boolean; mode?: GearMode; dtype?: DamageType; hit: Set<number> }> = [];
  /** Thomas's tomes, open on the field (see recall). */
  tomes: Tome[] = [];
  /** Ted's dice, in the air or lying where they landed (see rollDice). */
  dice: DiceThrow[] = [];
  /** The Hunter in the middle's special cooldown, when that's a Guild Hunter (see update). */
  /**
   * How deep in a chain of kill effects the current damage is: 0 for a hit, 1 inside a burst set off by a kill,
   * 2 inside a burst set off by a kill that burst made, and so on. A kill effect's chance is taken once more for
   * each step (chained), so a chain of bursts thins out instead of clearing the field.
   */
  private chain = 0;
  private leadCaster: SpecialCaster = { id: 'alchemist', x: 0, y: 0, specialCd: 1, aim: 0 };
  /** A focus's waves: rings expanding from where they were sent, hitting each monster once as they pass. */
  waves: Array<{ who: Shooter; x: number; y: number; r: number; max: number; hit: Set<number>; /** × a hit (1 if unset). */ k?: number; mode?: GearMode; /** Lullaby: seconds it slows. */ lull?: number; /** Reverberate: notes at this many × REVERB_NOTE of the wave. */ reverb?: number }> = [];
  /** Ba'al's attacks since his last sound wave. */
  private songCount = new Map<Shooter, number>();
  /** Attacks toward Lance's next holy spear. */
  private spearCount = new Map<Shooter, number>();
  /** Counters that just went off (`<who>:song`, `<who>:spear`): their cooldown icon shows full until the next attack. */
  private countFired = new Set<string>();
  /** Seconds of stun left on your Hunter (can't shoot while > 0). */
  stun = 0;
  /** Seconds left of Gideon's Bone Wall, and how far out it stands around each Hunter. */
  boneWall = 0;
  boneWallR = 0;
  /** Length of the current stun, for drawing its bar. */
  stunTotal = 0;
  /** Knockouts in a row (each within STUN_RELIEF.window of the last), and seconds since the last one. */
  koStreak = 0;
  sinceKo = Infinity;
  /** Seconds of post-stun immunity left. */
  immune = 0;
  /** Your Hunter's shield charges (from gear or a rally) and recharge progress. */
  guard = 0;
  guardAcc = 0;
  /** Direction of your last volley, for drawing the aim. */
  aim = -Math.PI / 2;
  /** Stationed Hunters in the current area, fighting alongside. */
  helpers: Helper[] = [];
  /** Events since the last drain, consumed by the renderer. */
  events: FieldEvent[] = [];
  private spawnAcc = 0;
  /** Seconds a Guardian waits before it comes on (its entrance playing), and where it then comes on from. */
  bossHold = 0;
  bossFrom: { x: number; y: number } | null = null;
  private entering: Enemy | null = null;
  /** The top edge of the view, in field units. */
  get top(): number {
    return -this.halfH;
  }
  /** Enemies arrive in packs; this is the next pack's type and size. */
  private nextPack: { type: EnemyId; size: number } | null = null;
  /** Your Hunter's attack charge (an attack at 1; below 0 while a shield deflection pauses them). */
  fireAcc = 0;
  /** Your Hunter's gun magazine (when their weapon is a pistol, rifle or repeater). */
  gunState: GunState = { cls: null, ammo: 0, reload: 0 };
  /**
   * The Hunter in the middle's two weapons, when that's Wilhelm (an observed area or a background sample): his
   * secondary's magazine and whether it's in hand, as a stationed Hunter's `close` and `gun2`.
   */
  readonly leadArms: { close: boolean; gun: GunState; gun2: GunState; offAcc: number; gun3: GunState; swap?: number } = { close: false, gun: this.gunState, gun2: { cls: null, ammo: 0, reload: 0 }, offAcc: 0, gun3: { cls: null, ammo: 0, reload: 0 } };
  /** Seconds until the Hunter in the middle's Bone Wall can rise again (Gideon, observed or sampled). */
  leadWallCd = 0;
  /** Daggers' bursts in progress (anyone's): stabs (or throws) still to come, at a monster. */
  private stabs: Array<{ who: Shooter; t: number; target: number; last: boolean; mode?: GearMode }> = [];
  /** Apex Hunter's follow-up strikes, due in `t` seconds. */
  private encores: Array<{ who: Shooter; t: number; target: number; mode: GearMode }> = [];
  /** Seconds until each worn piece's ability is ready again, by `${who}:${uid}`. */
  private gearCd = new Map<string, number>();
  /** Creatures your Hunter's tome has summoned. */
  summons: Summon[] = [];
  /** Spells' hits still to land, and the spells lingering on the field. */
  spellHits: SpellHit[] = [];
  /** What shots there was no room for would have hit for, by kind, until the next of that kind takes it (see shoot). */
  private heldShots = new Map<string, number>();
  /** Hits told to the renderer this step, and the monsters from left to right (see separate). */
  private hitsShown = 0;
  private across: Enemy[] = [];
  /** Arrow Rains still falling. */
  rains: ArrowRain[] = [];
  /** Id's open rifts. */
  rifts: Rift[] = [];
  /** Celeste's astral projections. */
  projections: Projection[] = [];
  zones: SpellZone[] = [];
  /** Earthshatter's fissures: cracks in the ground hurting the monsters on them. */
  fissures: Fissure[] = [];
  /** Bloodthirst: seconds of faster attacks left, and how much faster, per Hunter. */
  private frenzy = new Map<Shooter, number>();
  private frenzyBonus = new Map<Shooter, number>();
  /** Quick Draw: each Hunter's kill streak stacks and seconds left on it. */
  private quickDraw = new Map<Shooter, { stacks: number; left: number; per: number }>();
  /** Momentum: each Hunter's current spear target and stacks on it. */
  private momentum = new Map<Shooter, { target: number; stacks: number }>();
  /** Each Hunter's melee arts this frame (looked up on every hit, so kept for the frame). */
  private artCache = new Map<string, Array<{ art: MeleeArt; chance: number; power: number }>>();
  /** Seconds until your tome's creatures can lunge again (a tome with a lunge ability, e.g. the Wolf Spirit). */
  dashCd = 0;
  /** Seconds until a tap with Melting Miasma equipped can leave another poison puddle. */
  miasmaCd = 0;
  flameCd = 0;
  /** Frost Nova: seconds until a tap freezes again. */
  frostCd = 0;
  /** The newer tap abilities (TAP_EFFECTS): seconds until the equipped one's effect can go off again. */
  tapCd = 0;
  /** Reflex: time until it casts a tap ability with no cooldown. */
  private reflexWait = 0;
  /** Arcane Echo: taps waiting to go off again. */
  private tapEchoes: Array<{ x: number; y: number; t: number }> = [];
  private nextVolley = 1;
  /** Each Hunter's turn through their weapon's types, for weapons that fire one type per projectile. */
  private typeTurn = new Map<Shooter, number>();
  private nextId = 1;
  private halfW = 320;
  private halfH = 350;

  /**
   * @param lead Who stands in the middle: your Hunter on the real battlefield, or (sampling a stationed group in
   * the background, see sampler.ts) one of the Guild Hunters stationed there.
   */
  constructor(
    private game: Game,
    readonly lead: Shooter = 'main',
  ) {
    if (lead !== 'main') this.leadCaster.id = lead;
    game.on((e) => {
      if (e.type === 'travel') this.clear();
      // A Totem raised or taken down here: the monsters still about were the old ones, so new ones take their place.
      if (e.type === 'totem' && e.area === game.area) this.enemies = this.enemies.filter((en) => en.boss);
      if (e.type === 'guardianFail') this.enemies = this.enemies.filter((en) => !en.boss);
    });
  }

  /**
   * The battlefield's big objects (rocks, trees, coffins), as circles at their bases: walking monsters go around
   * them (fliers pass over), projectiles fly over them. Set by the renderer for the current view.
   */
  obstacles: Array<{ x: number; y: number; r: number }> = [];

  /** A gated area's corner walls (see gates.ts), in world units: walking monsters are kept out of them. */
  walls: Array<{ x0: number; y0: number; x1: number; y1: number }> = [];

  /** The last screen size set (the background battlefield samples use the same view). */
  view = { w: 390, h: 420 };

  /** The battlefield's zoom now: the area's, times the screen's (bigger screens zoom in a little). */
  zoom = 1;

  /** Screen size in CSS pixels; the visible world is larger by 1 / the zoom. */
  setView(w: number, h: number): void {
    this.view = { w, h };
    const z = (this.zoom = fieldZoom(this.game.area) * screenZoom(w, h));
    this.halfW = w / 2 / z;
    this.halfH = h / 2 / z;
    this.walls = GATED.has(this.game.area) ? gateWalls(w, h).map(([x, y, rw, rh]) => ({ x0: (x - w / 2) / z, y0: (y - h / 2) / z, x1: (x + rw - w / 2) / z, y1: (y + rh - h / 2) / z })) : [];
  }

  /** Whether monsters only come in through the gates (the middle third of each side). */
  private get gated(): boolean {
    return GATED.has(this.game.area);
  }

  get stunned(): boolean {
    return this.stun > 0;
  }

  /** Whether a Hunter on the field is knocked out right now. */
  isDown(who: Shooter): boolean {
    if (who === this.lead) return this.stunned;
    return (this.helpers.find((h) => h.id === who)?.stun ?? 0) > 0;
  }

  clear(): void {
    this.enemies = [];
    this.bullets = [];
    this.heldShots.clear();
    this.shots = [];
    this.puddles = [];
    this.ghosts = [];
    this.orbs = [];
    this.spellHits = [];
    this.rains = [];
    this.zones = [];
    this.tapEchoes = [];
    this.fissures = [];
    this.tomes = [];
    this.dice = [];
    this.stun = 0;
    this.immune = 0;
    this.koStreak = 0;
    this.sinceKo = Infinity;
    this.guard = this.game.guardOf(this.lead);
    this.spawnAcc = 0;
    this.nextPack = null;
    for (const h of this.helpers) Object.assign(h, { stun: 0, immune: 0, koStreak: 0, sinceKo: Infinity, guard: this.game.guardOf(h.id) });
  }

  drainEvents(): FieldEvent[] {
    const e = this.events;
    this.events = [];
    return e;
  }

  /** Enemies beyond this distance are off-screen. */
  private get spawnRadius(): number {
    return hyp(this.halfW, this.halfH) + 24;
  }

  /** A random point just outside the visible rectangle (in a gated area, outside one of the four gates). */
  private edgePoint(): { x: number; y: number } {
    const rng = this.game.rng;
    const w = this.halfW + 24;
    const h = this.halfH + 24;
    if (this.gated) {
      // Any of the four gates, somewhere across its middle half (a pack spreads out from there).
      const side = Math.floor(rng() * 4);
      const along = (rng() - 0.5) / 3;
      if (side < 2) return { x: along * 2 * this.halfW, y: side ? h : -h };
      return { x: side === 2 ? -w : w, y: along * 2 * this.halfH };
    }
    let t = rng() * (4 * w + 4 * h);
    if (t < 2 * w) return { x: t - w, y: -h };
    t -= 2 * w;
    if (t < 2 * w) return { x: t - w, y: h };
    t -= 2 * w;
    if (t < 2 * h) return { x: -w, y: t - h };
    return { x: w, y: t - 3 * h };
  }

  private spawn(type: EnemyId, boss: boolean, at = this.edgePoint()): void {
    const g = this.game;
    const stats = g.statsOf(type);
    const def = enemyDef(type);
    const hp = boss ? g.guardianHp : stats.hp;
    this.enemies.push({
      id: this.nextId++,
      type,
      x: this.inGate(at.x + (boss ? 0 : (g.rng() - 0.5) * 50), this.halfW, Math.abs(at.y) > this.halfH),
      y: this.inGate(at.y + (boss ? 0 : (g.rng() - 0.5) * 50), this.halfH, Math.abs(at.x) > this.halfW),
      hp,
      maxHp: hp,
      r: boss ? def.radius * 2.6 : def.radius * (0.9 + g.rng() * 0.2),
      speed: stats.speed * (boss ? 0.55 : 0.85 + g.rng() * 0.3),
      boss,
      fleeing: false,
      flash: 0,
      kx: 0,
      ky: 0,
      phase: g.rng() * 10,
      ...(boss ? {} : { scale: artScale(g.rng(), g.rng(), g.rng()), ...(g.rng() < g.goldenChance(g.state.area, type) ? { golden: true } : {}) }),
      ...(!boss && stats.lunge ? { lunge: { dash: 0, cd: g.rng() * LUNGE_COOLDOWN } } : {}),
      ...(boss ? { rush: true } : {}),
      ...(!boss && def.summoner ? { summon: { cd: def.summoner.every * (0.4 + g.rng() * 0.6), stop: 0 } } : {}),
    });
  }

  /** `n` of a summoner's minions around (x, y), thrown a little apart (see EnemyDef.summoner). */
  private summonMinions(e: Enemy, n: number, x = e.x, y = e.y): void {
    const sm = enemyDef(e.type).summoner;
    if (!sm || n <= 0) return;
    const g = this.game;
    const kind = enemyDef(sm.minion);
    const hp = Math.max(1, e.maxHp * sm.hp);
    for (let i = 0; i < n; i++) {
      const a = g.rng() * Math.PI * 2;
      const d = e.r * (0.6 + g.rng() * 0.8);
      this.enemies.push({
        id: this.nextId++,
        type: sm.minion,
        x: x + Math.cos(a) * d,
        y: y + Math.sin(a) * d,
        hp,
        maxHp: hp,
        r: kind.radius * (sm.size ?? 1) * (0.9 + g.rng() * 0.2),
        speed: g.statsOf(sm.minion).speed * (sm.speed ?? 1) * (0.9 + g.rng() * 0.2),
        boss: false,
        fleeing: false,
        flash: 0,
        kx: Math.cos(a) * 60,
        ky: Math.sin(a) * 60,
        phase: g.rng() * 10,
        minion: e.id,
        ...(sm.art ? { art: sm.art } : {}),
      });
    }
    this.events.push({ type: 'nova', x, y, r: e.r * 1.8, color: enemyDef(e.type).color });
  }

  /** A summoner's turn: count down, and when it's ready (near enough a Hunter, with room for more) call them up. */
  private runSummoner(e: Enemy, d: number, dt: number): void {
    const sm = enemyDef(e.type).summoner!;
    const st = e.summon!;
    if (st.stop > 0) {
      st.stop -= dt;
      if (st.stop <= 0) this.summonMinions(e, this.summonRoom(e, sm));
      return;
    }
    st.cd -= dt;
    if (st.cd > 0 || d > sm.near) return;
    const room = this.summonRoom(e, sm);
    if (room <= 0) {
      st.cd = 1;
      return;
    }
    st.cd = sm.every;
    if (sm.stop) st.stop = sm.stop; // stands still to chant, then the minions come
    else this.summonMinions(e, room);
  }

  /** How many more minions a summoner may call up now (its own still alive count against its cap). */
  private summonRoom(e: Enemy, sm: NonNullable<EnemyDef['summoner']>): number {
    const alive = this.enemies.reduce((n, o) => n + (o.minion === e.id && o.hp > 0 ? 1 : 0), 0);
    return Math.min(sm.count, sm.max - alive);
  }

  /** An undead that rises again where it fell, at half its HP (once: a risen one stays down). */
  private rise(e: Enemy): void {
    const hp = e.maxHp * RISE_HP;
    this.enemies.push({ id: this.nextId++, type: e.type, x: e.x, y: e.y, hp, maxHp: hp, r: e.r, speed: e.speed, boss: false, fleeing: false, flash: 0, kx: 0, ky: 0, phase: this.game.rng() * 10, scale: e.scale, half: true });
    this.say(e.x, e.y - e.r - 6, txt('field.rise.rises'), '#b8f0c0', 9);
  }

  /** A kill effect's chance at the current depth of the chain: taken once more for each step (0 for a plain hit). */
  private chained(p: number): number {
    return p ** (this.chain + 1);
  }

  /** Runs a kill effect one step deeper in the chain, so the kills it makes set off their own effects less often. */
  private inChain(fn: () => void): void {
    this.chain++;
    try {
      fn();
    } finally {
      this.chain--;
    }
  }

  /** A monster that bursts as it dies: every other monster close by takes a share of its max HP. */
  private burstAt(shooter: Shooter, e: Enemy): void {
    this.events.push({ type: 'deathBurst', x: e.x, y: e.y, r: BURST_RADIUS, color: enemyDef(e.type).color });
    for (const o of this.enemies)
      if (o !== e && o.hp > 0 && !o.boss && hyp(o.x - e.x, o.y - e.y) <= BURST_RADIUS + o.r) {
        const d = hyp(o.x - e.x, o.y - e.y) || 1;
        this.damage(o, e.maxHp * BURST_DAMAGE, false, (o.x - e.x) / d, (o.y - e.y) / d, shooter, 'physical');
      }
  }

  /** Splitting Slime: a slain slime breaks into two smaller halves, thrown apart where it fell. */
  private split(e: Enemy): void {
    const g = this.game;
    for (const side of [-1, 1]) {
      const a = g.rng() * Math.PI * 2;
      const hp = e.maxHp * SPLIT_HP;
      this.enemies.push({
        id: this.nextId++,
        type: e.type,
        x: e.x + side * e.r * 0.6,
        y: e.y,
        hp,
        maxHp: hp,
        r: e.r * SPLIT_SIZE,
        speed: e.speed,
        boss: false,
        fleeing: false,
        flash: 0,
        kx: Math.cos(a) * 120 + side * 60,
        ky: Math.sin(a) * 120,
        phase: g.rng() * 10,
        scale: (e.scale ?? 1) * SPLIT_SIZE,
        half: true,
      });
    }
  }

  /**
   * The Guild Hunters' own skills that run every frame: what each has out (Feral Bond, Mind Link and Soul Siphon
   * read it), Reginald's turrets going down, and Gideon's Ossuary wall biting the monsters at it.
   */
  private runPerks(dt: number): void {
    const g = this.game;
    const counts = g.fieldCounts;
    counts.clear();
    const add = (k: string) => counts.set(k, (counts.get(k) ?? 0) + 1);
    for (const s of this.summons) if (s.own && s.look === 'wolf') add(`${s.who}:wolves`);
    for (const p of this.projections) if (!p.turret) add(`${p.by}:copies`);
    for (const gh of this.ghosts) add(`${gh.shooter}:ghosts`);
    for (const p of this.puddles) if (p.haunt) add(`${p.shooter}:ghosts`);
    // Clockwork Turret: every so often, one (or two) set down beside him, firing his weapon for a while.
    const here: Array<{ who: Shooter; x: number; y: number; down: boolean }> = [{ who: this.lead, x: 0, y: 0, down: this.stunned }, ...this.helpers.map((h) => ({ who: h.id as Shooter, x: h.x, y: h.y, down: h.stun > 0 }))];
    for (const h of here) {
      const n = Math.round(this.perk(h.who, 'turret'));
      if (!n) continue;
      const cd = (this.turretCd.get(h.who) ?? 1) - dt;
      if (cd > 0 || h.down || !this.nearest(h.x, h.y, g.shooterRange(h.who))) {
        this.turretCd.set(h.who, Math.max(0, cd));
        continue;
      }
      this.turretCd.set(h.who, TURRET.every * g.cooldownMult(h.who));
      for (let i = 0; i < n; i++) {
        const side = i % 2 === 0 ? 1 : -1;
        const x = h.x + side * 40;
        const y = h.y + 16;
        this.projections.push({ by: h.who, x, y, t: 0, max: TURRET.life, aim: -Math.PI / 2, fireAcc: 0, gun: { cls: null, ammo: 0, reload: 0 }, dmg: 0, blast: 0, turret: true });
        this.events.push({ type: 'nova', x, y, r: 20, color: '#d8b060' });
      }
    }
    // Ossuary: monsters at Gideon's Bone Wall are impaled, once a second.
    if (this.boneWall > 0 && this.boneWallBy && this.perk(this.boneWallBy, 'wallSpikes')) {
      this.wallBite -= dt;
      if (this.wallBite <= 0) {
        this.wallBite = 1;
        const by = this.boneWallBy;
        const dmg = g.specialDamageMult(by) * 0.5;
        for (const e of [...this.enemies]) {
          if (e.hp <= 0) continue;
          if (!here.some((h) => Math.abs(hyp(e.x - h.x, e.y - h.y) - this.boneWallR) <= e.r + 10)) continue;
          this.hitWith(by, e, dmg, e.x, e.y + 10, undefined, undefined, true, true);
          if (!e.boss) e.held = Math.max(e.held ?? 0, 1);
        }
      }
    } else this.wallBite = 0;
  }

  /** In a gated area, a coordinate across a gate kept within its opening (`across`: this is the gate's width). */
  private inGate(v: number, half: number, across: boolean): number {
    if (!this.gated || !across) return v;
    const max = half / 3 - 14;
    return Math.max(-max, Math.min(max, v));
  }

  private rollPack(): { type: EnemyId; size: number } {
    const type = this.game.pickEnemy();
    const [lo, hi] = this.game.packOf(type);
    return { type, size: lo + Math.floor(this.game.rng() * (hi - lo + 1)) };
  }

  /**
   * Numbers that change only when something is bought or learned (a Hunter's shield charges and their recharge, the
   * area's spawn rate), worked out at most every SLOW_REFRESH seconds rather than on every frame.
   */
  private slow = new Map<string, { v: number; at: number }>();
  private slowly(key: string, work: () => number): number {
    const hit = this.slow.get(key);
    if (hit && this.clock - hit.at < SLOW_REFRESH) return hit.v;
    const v = work();
    this.slow.set(key, { v, at: this.clock });
    return v;
  }

  update(dt: number): void {
    // Derived stats (monster stats, the spawn roster, gear totals...) are worked out once a frame, not per hit.
    this.game.withFrameCache(() => this.updateNow(dt));
  }

  private updateNow(dt: number): void {
    const g = this.game;
    this.clock += dt;
    this.hitsShown = 0;
    this.artCache.clear();
    this.gearCache.clear();
    this.featCache.clear();
    for (const [who, t] of this.frenzy) if (t - dt > 0) this.frenzy.set(who, t - dt);
    else this.frenzy.delete(who);
    for (const [who, q] of this.quickDraw) if ((q.left -= dt) <= 0) this.quickDraw.delete(who);

    // Stuns, immunity and shields
    this.sinceKo += dt;
    if (this.stun > 0) {
      this.stun = Math.max(0, this.stun - dt);
      if (this.stun === 0) this.getUp(this.lead, this, 0, 0);
    } else this.immune = Math.max(0, this.immune - dt);
    this.syncHelpers();
    this.boneWall = Math.max(0, this.boneWall - dt);
    this.leadWallCd = Math.max(0, this.leadWallCd - dt);
    this.runPerks(dt);
    for (const h of this.helpers) {
      h.wallCd = Math.max(0, h.wallCd - dt);
      h.sinceKo += dt;
      if (h.stun > 0) {
        h.stun = Math.max(0, h.stun - dt);
        if (h.stun === 0) this.getUp(h.id, h, h.x, h.y);
      } else h.immune = Math.max(0, h.immune - dt);
    }
    for (const [who, h] of [[this.lead, this], ...this.helpers.map((x) => [x.id, x])] as Array<[Shooter, { guard: number; guardAcc: number }]>) {
      const max = this.slowly(`guard:${who}`, () => g.guardOf(who));
      if (h.guard > max) h.guard = max;
      else if (h.guard < max) {
        h.guardAcc += dt;
        if (h.guardAcc * this.slowly(`recharge:${who}`, () => g.guardRechargeMult(who)) >= GUARD_RECHARGE) {
          h.guardAcc = 0;
          h.guard++;
        }
      }
    }

    // The Time Eater persisting: time stays stopped while it plays out.
    if (this.persisting) {
      this.runPersist(dt);
      return;
    }
    // A Divine ability: time stays stopped (the fight's timers too) while it plays out, then it lands.
    this.checkDivine();
    if (this.divineAct) {
      this.runDivine(dt);
      return;
    }

    // Guardian moves: telegraphed strikes land, the Wing Gust passes, and in frozen time only the Time Eater moves.
    if (this.guardianMoves) {
      this.gust = Math.max(0, this.gust - dt);
      this.runHazards(dt);
      for (const x of this.echoes) {
        x.t += dt;
        if (x.ghost && x.move && x.t >= ECHO_TIMING.lead) {
          this.echoMove(x.ghost, x.move);
          x.ghost = undefined;
        }
      }
      this.echoes = this.echoes.filter((x) => x.t < x.max);
      if (!g.guardianActive) this.hazards = [];
      if (this.freeze > 0) {
        this.freeze = Math.max(0, this.freeze - dt);
        const boss = this.enemies.find((e) => e.boss && e.hp > 0);
        if (boss) {
          boss.phase += dt;
          this.runGuardian(boss, dt);
        }
        return;
      }
    }

    // Spawning (a Guardian waits while its entrance plays: the Time Eater's wings lifting off the Rift)
    this.bossHold = Math.max(0, this.bossHold - dt);
    if (this.entering) {
      // a steady stride into view, then the usual Guardian charge
      if (this.entering.hp > 0) this.entering.y += ENTRANCE_WALK * dt;
      if (this.entering.hp <= 0 || this.entering.y > -this.halfH + 130) {
        if (this.entering.hp > 0) this.entering.rush = true;
        this.entering = null;
      }
    }
    // Boss Rush: its Guardians come out as it calls them (and go when it ends).
    if (g.rush) {
      for (const type of g.rushSpawns(this.enemies.filter((e) => e.inRush && e.hp > 0).length)) {
        this.spawn(type, true);
        const e = this.enemies[this.enemies.length - 1];
        e.inRush = true;
        e.hp = e.maxHp = g.rushHp(type);
        this.events.push({ type: 'boss' });
      }
    } else if (this.enemies.some((e) => e.inRush)) this.enemies = this.enemies.filter((e) => !e.inRush);
    if (g.guardianActive && !g.bossAlive && !this.enemies.some((e) => e.boss) && this.bossHold <= 0) {
      this.spawn(g.guardianType, true, this.bossFrom ?? undefined);
      if (this.bossFrom) {
        // It walks in from where it was watching rather than charging (until it's well into view).
        const boss = this.enemies.find((e) => e.boss);
        if (boss) {
          boss.rush = false;
          this.entering = boss;
        }
        this.bossFrom = null;
      }
      g.bossSpawned();
      if (g.guardianArmored()) {
        const boss = this.enemies.find((e) => e.boss);
        if (boss) boss.armor = { dealt: 0, k: 1, set: false };
      }
      this.events.push({ type: 'boss' });
    }
    this.spawnAcc += dt * this.slowly('spawn', () => g.spawnRate);
    this.nextPack ??= this.rollPack();
    while (this.spawnAcc >= this.nextPack.size) {
      this.spawnAcc -= this.nextPack.size;
      const at = this.edgePoint();
      const cap = MAX_ENEMIES * areaScale(g.area);
      for (let i = 0; i < this.nextPack.size && this.enemies.length < cap; i++) this.spawn(this.nextPack.type, false, at);
      this.nextPack = this.rollPack();
    }

    this.moveEnemies(dt);
    this.separate();
    this.moveShots(dt);

    // Your Hunter (not while stunned): attacks the way their weapon's class does. In the middle of an observed area
    // or a background sample it's a Guild Hunter, with everything they have beside you (Wilhelm's two weapons).
    const ready = this.armsReady(this.lead, this.leadArms, dt);
    const leadMode: GearMode = this.leadArms.close ? 'short' : 'long';
    const leadGun = this.leadArms.close ? this.leadArms.gun2 : this.gunState;
    const leadRate = g.shooterRate(this.lead, leadMode);
    this.fireAcc = Math.min(this.fireAcc + dt * leadRate * this.frenzyMult(this.lead), 3);
    // A stun holds the attack back without losing its charge (a tome's summon takes several seconds).
    if (this.stunned) this.fireAcc = Math.min(this.fireAcc - dt * leadRate * this.frenzyMult(this.lead), 0.999);
    const cls = g.weaponClassOf(this.lead, leadMode);
    const range = g.shooterRange(this.lead, leadMode);
    if (!ready) this.fireAcc = 0;
    while (this.fireAcc >= 1) {
      const target = this.nearest(0, 0, range);
      if (!target) {
        this.fireAcc = Math.min(this.fireAcc, 1);
        break;
      }
      this.fireAcc -= 1;
      this.aim = Math.atan2(target.y, target.x);
      this.weaponAttack(this.lead, 0, 0, this.aim, target, cls, leadGun, range, leadMode);
      if (this.spendShot(leadGun, cls, leadRate, this.lead)) {
        this.events.push({ type: 'reload', who: this.lead, x: 0, y: 0 });
        this.fireAcc = 0;
        break;
      }
      // Flurry (light armor): sometimes the attack goes off again straight away.
      if (g.rng() < this.gearOf(this.lead).flurry) this.fireAcc += 1;
    }
    this.offhandAttack(this.lead, this.leadArms, 0, 0, dt, this.stunned);
    // The Hunter in the middle's special, when that's a Guild Hunter (a stationed group's background sample).
    if (this.lead !== 'main' && hunterDef(this.lead).special && !this.stunned) {
      this.leadCaster.x = 0;
      this.leadCaster.y = 0;
      this.helperSpecial(this.leadCaster, dt);
      this.aim = this.leadCaster.aim;
    }
    this.runTomes(dt);
    this.runDice(dt);
    this.runStabs(dt);
    this.runEncores(dt);
    this.runSpells(dt);
    this.runSummons(dt);
    this.runGearEffects(dt);
    for (const h of this.helpers) this.helperAttack(h, dt);

    this.updateRifts(dt);
    this.runProjections(dt);
    this.moveBullets(dt);
    this.tickPuddles(dt);
    this.tickGhosts(dt);
    this.tickOrbs(dt);
    this.miasmaCd = Math.max(0, this.miasmaCd - dt);
    this.flameCd = Math.max(0, this.flameCd - dt);
    this.frostCd = Math.max(0, this.frostCd - dt);
    this.tapCd = Math.max(0, this.tapCd - dt);
    if (this.game.hasRegFlag('reflex')) this.reflex(dt);
    if (this.tapEchoes.length) {
      for (const ec of this.tapEchoes) if ((ec.t -= dt) <= 0) this.blast(ec.x, ec.y, true);
      this.tapEchoes = this.tapEchoes.filter((ec) => ec.t > 0);
    }
    for (const e of this.enemies) if (e.wither && (e.wither.left -= dt) <= 0) e.wither = undefined;
    this.runWaves(dt);
    this.limitEffects();
    this.bullets = this.bullets.filter((b) => b.life > 0);
    this.enemies = this.enemies.filter((e) => e.hp > 0);
  }

  // ---- Enemies ----

  /** The Hunter (you or a helper) closest to a point. */
  private nearestHunter(x: number, y: number): { who: Shooter; x: number; y: number } {
    let best: { who: Shooter; x: number; y: number } = { who: this.lead, x: 0, y: 0 };
    let bestD = x * x + y * y;
    for (const h of this.helpers) {
      const d = (x - h.x) ** 2 + (y - h.y) ** 2;
      if (d < bestD) {
        bestD = d;
        best = { who: h.id, x: h.x, y: h.y };
      }
    }
    return best;
  }

  /**
   * Who a monster goes after. Not simply the nearest Hunter (the Guild Hunters stand between the edge and you, so
   * you'd never be the nearest): each monster has its own fixed pick, so an even share of them (one in however many
   * Hunters there are) heads for the Hunter in the middle, and the rest for the Guild Hunter on their side of the
   * field (the one whose direction from the middle is closest to theirs). One that bumps into another Hunter on the
   * way fights that one; a Guardian goes for the nearest.
   */
  private targetOf(e: Enemy): { who: Shooter; x: number; y: number } {
    const near = this.nearestHunter(e.x, e.y);
    if (e.boss || !this.helpers.length || hyp(e.x - near.x, e.y - near.y) <= e.r + PLAYER_RADIUS + ENGAGE_RANGE) return near;
    // A pick of its own from its id (not the game's random numbers, so nothing else changes for it).
    const pick = (Math.abs(Math.sin(e.id * 12.9898) * 43758.5453) % 1) * (this.helpers.length + 1);
    if (pick < 1) return { who: this.lead, x: 0, y: 0 };
    const a = Math.atan2(e.y, e.x);
    let best = this.helpers[0];
    let bestA = Infinity;
    for (const h of this.helpers) {
      const da = Math.abs(Math.atan2(Math.sin(Math.atan2(h.y, h.x) - a), Math.cos(Math.atan2(h.y, h.x) - a)));
      if (da < bestA) {
        bestA = da;
        best = h;
      }
    }
    return { who: best.id, x: best.x, y: best.y };
  }

  private moveEnemies(dt: number): void {
    const g = this.game;
    const decay = Math.exp(-KNOCK_DECAY * dt);
    const escapeR = this.spawnRadius + 30;
    for (const e of this.enemies) {
      e.flash = Math.max(0, e.flash - dt * 6);
      e.phase += dt;
      if (e.slow) e.slow = Math.max(0, e.slow - dt);
      if (!e.slow) e.chill = undefined;
      if (e.burn || e.poison || e.aura || e.exposed || e.well) this.tickStatus(e, dt);
      if (e.held) e.held = Math.max(0, e.held - dt);
      if (e.mark && (e.mark.left -= dt) <= 0) e.mark = undefined;
      // Held by bone spikes: it can't walk, though hits still knock it about.
      // Slowed to half speed; a stronger chill (Status power) slows further, never below a fifth.
      const speed = e.held ? 0 : e.speed * (e.slow ? Math.max(0.2, 0.5 / (e.chill ?? 1)) : 1);
      if (e.fleeing) {
        const d = hyp(e.x, e.y) || 1;
        // Straight out, or (walking, in a gated area) out through the nearest gate.
        const [ox, oy] = this.walls.length && !FLYING.has(e.type) ? this.gateOut(e, escapeR) : [e.x / d, e.y / d];
        e.x += ox * speed * FLEE_SPEED_MULT * dt + e.kx * dt;
        e.y += oy * speed * FLEE_SPEED_MULT * dt + e.ky * dt;
        if (d > escapeR) {
          e.hp = 0;
          if (!e.minion) g.registerEscape();
          this.events.push({ type: 'escape', x: e.x, y: e.y });
        }
      } else if (e.charm) {
        this.charmed(e, speed, dt);
      } else {
        const t = this.targetOf(e);
        const dx = e.x - t.x;
        const dy = e.y - t.y;
        const d = hyp(dx, dy) || 1;
        // A Bone Wall keeps every monster at its edge: nothing reaches a Hunter while it stands.
        const walled = this.boneWall > 0;
        const ranged = e.boss || e.minion ? undefined : enemyDef(e.type).ranged;
        // A summoner (not its minions) calls up more; one that keeps its distance stops there like a ranged one.
        // A Guardian's moves (with Guardian moves on): it stands still while it makes one (or runs its own course).
        if (e.boss && this.guardianMoves) this.runGuardian(e, dt);
        const busy = !!e.gm?.move;
        const standoff = (e.summon && !e.minion ? enemyDef(e.type).summoner!.standoff : undefined) ?? (e.boss && this.guardianMoves ? GUARDIAN_STANDOFF[e.type] : undefined);
        if (e.summon && !e.minion) this.runSummoner(e, d, dt);
        // A ranged monster stops within its range and shoots instead.
        const keep = ranged ? ranged.range * 0.9 : standoff;
        const reach = keep ? Math.max(keep, walled ? this.boneWallR + e.r : 0) : walled ? this.boneWallR + e.r : e.r + PLAYER_RADIUS;
        if (ranged) this.rangedAttack(e, ranged, t, d, dt);
        // Hunter Hunter: close enough, it lunges.
        let lunge = 1;
        if (e.lunge && !walled) {
          e.lunge.cd = Math.max(0, e.lunge.cd - dt);
          if (e.lunge.dash > 0) {
            e.lunge.dash = Math.max(0, e.lunge.dash - dt);
            lunge = LUNGE_SPEED;
          } else if (e.lunge.cd === 0 && d - reach < LUNGE_RANGE && !e.held) {
            e.lunge.dash = LUNGE_TIME;
            e.lunge.cd = LUNGE_COOLDOWN;
            lunge = LUNGE_SPEED;
          }
        }
        // A Guardian charges in, then walks once it's there.
        if (e.rush && d - reach <= 1) e.rush = false;
        if (e.rush) lunge = GUARDIAN_RUSH;
        // Standing still to summon (a Cultist's chant).
        const chanting = e.summon && e.summon.stop > 0 ? 0 : 1;
        const step = Math.min(speed * lunge * chanting * (busy ? 0 : 1) * dt, Math.max(0, d - reach));
        const [ux, uy] = this.steer(e, -dx / d, -dy / d);
        // Mid-move a Guardian keeps to its own course: no knockback, nothing in the way (see keepOut below).
        e.x += ux * step + (busy ? 0 : e.kx * dt);
        e.y += uy * step + (busy ? 0 : e.ky * dt);
        if (walled && d < reach) {
          // Pushed back out to the wall (a knockback toward a Hunter can't carry it through).
          e.x = t.x + (dx / d) * reach;
          e.y = t.y + (dy / d) * reach;
        } else if (!walled && !ranged && !standoff && !e.phased && d <= reach + 1) this.contact(e, t.who, dx / d, dy / d);
      }
      if (!(e.boss && e.gm?.move)) this.keepOut(e);
      e.kx *= decay;
      e.ky *= decay;
    }
  }

  /** How close (beyond touching) a walking monster starts to turn aside from an obstacle. */
  private static readonly STEER_RANGE = 28;

  /**
   * A walking monster's heading (ux, uy) turned to slip around any obstacle it's closing on: it veers along the
   * obstacle's edge, on whichever side it was already going (or by its id if dead-on), more the closer it gets.
   */
  private steer(e: Enemy, ux: number, uy: number): [number, number] {
    if (!this.obstacles.length || FLYING.has(e.type)) return [ux, uy];
    let sx = ux;
    let sy = uy;
    for (const o of this.obstacles) {
      const ox = e.x - o.x;
      const oy = e.y - o.y;
      const dist = hyp(ox, oy) || 1;
      const R = o.r + e.r * 0.6;
      if (dist > R + Field.STEER_RANGE) continue;
      const nx = ox / dist;
      const ny = oy / dist;
      if (ux * nx + uy * ny >= 0) continue; // already heading away from it
      let tx = -ny;
      let ty = nx;
      const side = tx * ux + ty * uy;
      if (side < 0 || (Math.abs(side) < 0.05 && e.id % 2)) {
        tx = -tx;
        ty = -ty;
      }
      const w = 1 - Math.max(0, dist - R) / Field.STEER_RANGE;
      sx += tx * w * 1.6;
      sy += ty * w * 1.6;
    }
    const m = hyp(sx, sy) || 1;
    return [sx / m, sy / m];
  }

  /** Which way a monster fleeing a gated area runs: toward the gate nearest it, and on out past the edge. */
  private gateOut(e: Enemy, far: number): [number, number] {
    const top = Math.abs(e.y) / this.halfH >= Math.abs(e.x) / this.halfW;
    const tx = top ? 0 : Math.sign(e.x || 1) * (far + 20);
    const ty = top ? Math.sign(e.y || 1) * (far + 20) : 0;
    const d = hyp(tx - e.x, ty - e.y) || 1;
    return [(tx - e.x) / d, (ty - e.y) / d];
  }

  /** A walking monster (knocked back or not) never ends up inside an obstacle or a wall: it's put back at the edge. */
  private keepOut(e: Enemy): void {
    if (FLYING.has(e.type)) return;
    for (const w of this.walls) {
      if (e.x <= w.x0 || e.x >= w.x1 || e.y <= w.y0 || e.y >= w.y1) continue;
      // Out the nearest side that isn't the view's own edge.
      const outs: Array<[number, number, number]> = [];
      if (w.x0 > -this.halfW + 1) outs.push([e.x - w.x0, w.x0, e.y]);
      if (w.x1 < this.halfW - 1) outs.push([w.x1 - e.x, w.x1, e.y]);
      if (w.y0 > -this.halfH + 1) outs.push([e.y - w.y0, e.x, w.y0]);
      if (w.y1 < this.halfH - 1) outs.push([w.y1 - e.y, e.x, w.y1]);
      const best = outs.sort((a, b) => a[0] - b[0])[0];
      if (best) [, e.x, e.y] = best;
    }
    if (!this.obstacles.length) return;
    for (const o of this.obstacles) {
      const ox = e.x - o.x;
      const oy = e.y - o.y;
      const R = o.r + e.r * 0.6;
      const dist = hyp(ox, oy);
      if (dist >= R) continue;
      const k = dist > 0.001 ? R / dist : 0;
      e.x = dist > 0.001 ? o.x + ox * k : o.x + R;
      e.y = dist > 0.001 ? o.y + oy * k : o.y;
    }
  }

  /** An enemy reached a Hunter: shields block it, otherwise the Hunter is stunned (unless immune) and the enemy runs. */
  private contact(e: Enemy, who: Shooter, ux: number, uy: number): void {
    const helper = who === this.lead ? null : this.helpers.find((h) => h.id === who)!;
    const state = helper ?? this;
    const hx = helper?.x ?? 0;
    const hy = helper?.y ?? 0;
    const effects = this.game.gearEffects(who);
    // Thorns: whatever reaches you gets hurt, blocked or not.
    for (const { effect: ef, stars, def } of effects)
      if (ef.kind === 'thorns' && (ef.chance === undefined || this.game.rng() < ef.chance)) {
        this.abilityHit(who, e, effectBase(ef, stars, def), ef.damageType, false);
        this.events.push({ type: 'thorns', x: e.x, y: e.y, r: e.r });
      }
    // Riposte: a melee Hunter may strike first, with a critical hit; if that kills it, it never lands its blow.
    const riposte = this.arts(who).find((a) => a.art === 'riposte');
    if (riposte && !(helper ? helper.stun > 0 : this.stunned) && this.game.rng() < riposte.chance) {
      this.events.push({ type: 'attack', who, a: Math.atan2(e.y - hy, e.x - hx) });
      this.events.push({ type: 'say', x: hx, y: hy - 30, text: 'RIPOSTE', color: '#fff4d0', size: 11 });
      this.hitWith(who, e, riposte.power, hx, hy, true);
      if (e.hp <= 0) return;
    }
    // Evasion (light armor): slip it entirely, no stun and no shield used, and Flurry: an attack straight back.
    if (!e.boss && effects.some(({ effect: ef, stars, def }) => ef.kind === 'evade' && this.game.rng() < effectChance(ef, stars, def))) {
      e.fleeing = true;
      this.events.push({ type: 'dodge', x: hx, y: hy });
      this.flurryOnDodge(state);
      return;
    }
    // Still in the moment of grace after a block or a stun: it bounces off, and no shield charge is spent.
    if (state.immune > 0 && !e.boss) {
      e.kx += ux * GUARD_BOUNCE;
      e.ky += uy * GUARD_BOUNCE;
      e.fleeing = true;
      return;
    }
    if (state.guard > 0 && !e.boss) {
      this.blockWith(who, state, hx, hy, effects);
      return;
    }
    if (!e.boss && this.valkyrieWard(who, state, hx, hy)) return;
    this.knockOut(who, e.boss, e.x, e.y);
    if (e.boss) {
      e.kx += ux * BOSS_BOUNCE;
      e.ky += uy * BOSS_BOUNCE;
    } else e.fleeing = true;
  }

  /**
   * A Hunter gets back up from a stun: they shove the monsters close around them back, and get a moment of grace,
   * longer for each time they've been knocked out in a row (STUN_RELIEF), so a crowd can't keep them down.
   */
  private getUp(who: Shooter, state: { immune: number; koStreak: number }, x: number, y: number): void {
    // Recovery Speed lengthens the protection by the share it cuts from the stun.
    state.immune = (STUN_IMMUNITY + STUN_RELIEF.perStreak * (Math.min(state.koStreak, STUN_RELIEF.maxStreak) - 1)) * (1 + this.game.recoveryCut(who));
    this.shove(x, y, STUN_RELIEF.shoveRange, STUN_RELIEF.shove);
    this.events.push({ type: 'nova', x, y, r: PLAYER_RADIUS + STUN_RELIEF.shoveRange, color: '#f4f4f4' });
  }

  /** Pushes the monsters within `range` of a Hunter's edge at (x, y) away from them (Guardians hold their ground). */
  private shove(x: number, y: number, range: number, force: number): void {
    for (const o of this.enemies) {
      if (o.hp <= 0 || o.boss) continue;
      const dx = o.x - x;
      const dy = o.y - y;
      const d = hyp(dx, dy) || 1;
      if (d > PLAYER_RADIUS + o.r + range) continue;
      o.kx += (dx / d) * force;
      o.ky += (dy / d) * force;
    }
  }

  /** A Hunter is stunned (unless already stunned or immune: a stun runs its course, so no stun loops). */
  private knockOut(who: Shooter, boss: boolean, x: number, y: number): void {
    const helper = who === this.lead ? null : this.helpers.find((h) => h.id === who)!;
    const state = helper ?? this;
    if (state.immune > 0 || state.stun > 0) return;
    state.koStreak = state.sinceKo <= STUN_RELIEF.window ? state.koStreak + 1 : 1;
    state.sinceKo = 0;
    const t = this.game.stunTime(boss, who);
    state.stun = t;
    state.stunTotal = t;
    this.game.registerKnockout(who);
    this.events.push({ type: 'stun', x, y, boss, who });
    // Gideon's Bone Wall: his stun raises a wall of bone around every Hunter.
    const wall = who === 'main' ? undefined : hunterDef(who).wall;
    if (wall && (helper ? helper.wallCd : this.leadWallCd) <= 0) {
      if (helper) helper.wallCd = wall.cooldown;
      else this.leadWallCd = wall.cooldown;
      this.boneWall = wall.duration + this.perk(who, 'wallLong');
      this.boneWallR = wall.radius;
      this.boneWallBy = who;
      this.events.push({ type: 'boneWall', r: wall.radius });
    }
  }

  // ---- Guardian moves (GUARDIAN_KITS) ----

  /** Every Hunter on the field, where they stand. */
  private hunterSpots(): Array<{ who: Shooter; x: number; y: number }> {
    return [{ who: this.lead, x: 0, y: 0 }, ...this.helpers.map((h) => ({ who: h.id as Shooter, x: h.x, y: h.y }))];
  }

  /**
   * A Guardian's move lands on a Hunter: a Guardian's long stun, unless a shield charge, a moment of grace or a
   * Valkyrie takes it. `stack`: a stun already running lasts longer instead (the Time Eater's slams in frozen time).
   */
  private guardianStrike(who: Shooter, x: number, y: number, stack = false): void {
    const helper = who === this.lead ? null : this.helpers.find((h) => h.id === who);
    if (who !== this.lead && !helper) return;
    const state = helper ?? this;
    if (stack && state.stun > 0) {
      state.stun = Math.min(state.stun + GUARDIAN_STACK, GUARDIAN_STACK_MAX);
      state.stunTotal = Math.max(state.stunTotal, state.stun);
      this.events.push({ type: 'stun', x, y, boss: true, who });
      return;
    }
    if (state.immune > 0 && !stack) return;
    const effects = this.game.gearEffects(who);
    if (state.guard > 0) {
      this.blockWith(who, state, x, y, effects);
      return;
    }
    if (this.valkyrieWard(who, state, x, y)) return;
    if (stack) state.immune = 0;
    this.knockOut(who, true, x, y);
  }

  /** A telegraphed strike, landing `delay` seconds from now. */
  private hazard(h: Omit<Hazard, 't' | 'max' | 'r' | 'a' | 'arc' | 'len' | 'w'> & Partial<Hazard>, delay: number): void {
    this.hazards.push({ r: 0, a: 0, arc: 0, len: 0, w: 0, ...h, t: delay, max: delay });
  }

  /** Counts down the telegraphed strikes and lands the ones that are due. */
  private runHazards(dt: number): void {
    if (!this.hazards.length) return;
    for (const h of this.hazards) {
      h.t -= dt;
      if (h.t > 0) continue;
      this.events.push({ type: 'gstrike', hz: { ...h } });
      for (const p of this.hunterSpots()) {
        let hit = h.kind === 'all';
        if (h.kind === 'circle') hit = hyp(p.x - h.x, p.y - h.y) <= h.r + PLAYER_RADIUS;
        else if (h.kind === 'line') {
          const t = (p.x - h.x) * Math.cos(h.a) + (p.y - h.y) * Math.sin(h.a);
          hit = t >= -PLAYER_RADIUS && t <= h.len + PLAYER_RADIUS && Math.abs(-(p.x - h.x) * Math.sin(h.a) + (p.y - h.y) * Math.cos(h.a)) <= h.w / 2 + PLAYER_RADIUS;
        } else if (h.kind === 'cone') {
          const d = hyp(p.x - h.x, p.y - h.y);
          const off = Math.abs(Math.atan2(Math.sin(Math.atan2(p.y - h.y, p.x - h.x) - h.a), Math.cos(Math.atan2(p.y - h.y, p.x - h.x) - h.a)));
          hit = d <= h.r + PLAYER_RADIUS && (d < PLAYER_RADIUS * 2 || off <= h.arc / 2);
        }
        if (hit) this.guardianStrike(p.who, p.x, p.y, h.stack);
      }
    }
    this.hazards = this.hazards.filter((h) => h.t > 0);
  }

  /** A Guardian's minion (the Awoken Lich's ghosts, the Demon Lord's imps): a monster of `type` at (x, y), worth nothing. */
  private guardianMinion(boss: Enemy, type: EnemyId, x: number, y: number, speed = 1): void {
    const g = this.game;
    const st = g.statsOf(type);
    this.enemies.push({ id: this.nextId++, type, x, y, hp: st.hp, maxHp: st.hp, r: enemyDef(type).radius, speed: st.speed * speed, boss: false, fleeing: false, flash: 0, kx: 0, ky: 0, phase: g.rng() * 10, minion: boss.id, ...(LICH_GLOW[boss.type] ? { glow: LICH_GLOW[boss.type] } : {}) });
  }

  /** A projectile of a Guardian's, hanging in the air `wait` seconds, then flying at `speed` toward (tx, ty). */
  private guardianShot(from: EnemyId, x: number, y: number, tx: number, ty: number, speed: number, look: 'wisp' | 'eyeball', wait = 0, at?: Shooter): void {
    const a = Math.atan2(ty - y, tx - x);
    this.shots.push({ x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, life: wait + 900 / speed, from, look, wait, ...(at ? { at } : {}) });
  }

  /**
   * A spot for a Guardian to reappear at (or a ghost to stand on): at least `away` from every Hunter, but no further
   * than `within` from your Hunter, so the fight stays in reach of the Hunters' weapons.
   */
  private spotAway(away: number, within = 240): { x: number; y: number } {
    const g = this.game;
    let best = { x: within, y: 0 };
    for (let i = 0; i < 16; i++) {
      const a = g.rng() * Math.PI * 2;
      const d = away + g.rng() * Math.max(0, within - away);
      const p = { x: Math.max(-this.halfW * 0.9, Math.min(this.halfW * 0.9, Math.cos(a) * d)), y: Math.max(-this.halfH * 0.9, Math.min(this.halfH * 0.9, Math.sin(a) * d)) };
      best = p;
      if (this.hunterSpots().every((h) => hyp(h.x - p.x, h.y - p.y) >= away)) break;
    }
    return best;
  }

  /** A Guardian's turn (with Guardian moves on): carry on with the move under way, or start the next one that's ready. */
  private runGuardian(e: Enemy, dt: number): void {
    const kit = GUARDIAN_KITS[e.type];
    if (!kit) return;
    e.gm ??= { cd: Object.fromEntries(kit.map((m) => [m, GUARDIAN_MOVE[m].first])), move: null, t: 0, step: 0, a: 0, x: 0, y: 0, laps: 0, hit: [] };
    const gm = e.gm;
    if (gm.move) {
      gm.t += dt;
      this.stepMove(e, gm.move, dt);
      return;
    }
    for (const m of kit) gm.cd[m] = (gm.cd[m] ?? 0) - dt;
    const near = this.hunterSpots().reduce((best, h) => Math.min(best, hyp(h.x - e.x, h.y - e.y)), Infinity);
    const next = kit.find((m) => (gm.cd[m] ?? 0) <= 0 && near <= (GUARDIAN_MOVE[m].reach ?? Infinity));
    if (!next) return;
    gm.cd[next] = GUARDIAN_MOVE[next].cd;
    Object.assign(gm, { move: next, t: 0, step: 0, laps: 0, hit: [] });
    this.stepMove(e, next, 0);
  }

  /** An echo does its move: its opening beat, from where the ghost stands (the moves that play out from there in one go). */
  private echoMove(ghost: Enemy, move: GuardianMove): void {
    this.stepMove(ghost, move, 0);
    for (let t = 0; t < 2.5 && ghost.gm!.move; t += 0.05) {
      ghost.gm!.t += 0.05;
      this.stepMove(ghost, move, 0.05);
    }
  }

  /** Plays the anim `key` on the Guardian. */
  private animate(e: Enemy, key: string, rate?: number): void {
    e.anim = { key, at: this.clock, ...(rate ? { rate } : {}) };
  }

  /** The Time Eater, brought to half its health while it can't die: it persists (see PERSIST). */
  private persist(e: Enemy, shooter: Shooter, broken = false): void {
    if (this.persisting) return;
    this.persisting = { e, t: 0, step: 0, shooter, ...(broken ? { broken } : {}) };
    e.gm = e.gm && { ...e.gm, move: null, t: 0, step: 0, hit: [] };
    e.held = 0;
    this.hazards = [];
    this.freeze = PERSIST_TIME;
    this.animate(e, 'special');
  }

  /** One step of the Time Eater persisting: its nine slams, the last one breaking every shield, then it glows and is gone. */
  private runPersist(dt: number): void {
    const p = this.persisting!;
    const e = p.e;
    const g = this.game;
    p.t += dt;
    this.freeze = Math.max(0.05, PERSIST_TIME - p.t);
    // Its fight's clock stands still too.
    g.bossTimer = Math.max(g.bossTimer, 1);
    const beat = (at: number) => {
      if (p.t < at || p.step > at) return false;
      p.step = at + 1e-6;
      return true;
    };
    // The Bound Time Eater's rage: it glows red as it raises its blade, then your Hunter's shockwave throws it back
    // and time runs again, before its first slam (BREAK_FREE).
    if (p.broken) {
      e.persist = 0.7 * Math.min(1, p.t / BREAK_FREE.at);
      if (p.t < BREAK_FREE.at) return;
      const d = hyp(e.x, e.y) || 1;
      this.events.push({ type: 'breakFree', x: 0, y: 0 });
      // (Never off the screen: a wide one has little room above and below.)
      const edge = Math.min(this.halfW / Math.max(1e-6, Math.abs(e.x) / d), this.halfH / Math.max(1e-6, Math.abs(e.y) / d)) - e.r;
      const knock = Math.min(BREAK_FREE.knock, Math.max(0, edge - d) * KNOCK_DECAY);
      e.kx += (e.x / d) * knock;
      e.ky += (e.y / d) * knock;
      e.held = BREAK_FREE.stagger;
      if (e.gm) for (const m of Object.keys(GUARDIAN_MOVE) as GuardianMove[]) e.gm.cd[m] = Math.max(e.gm.cd[m] ?? 0, BREAK_FREE.stagger);
      e.persist = 0;
      e.anim = undefined;
      this.persisting = null;
      this.freeze = 0;
      return;
    }
    // The swing's blade meets the ground about a third of the way in (12 frames a second, sped up).
    const lead = 4 / (12 * PERSIST.rate);
    for (let i = 0; i < PERSIST.slams; i++) {
      const at = PERSIST.first + i * PERSIST.gap;
      if (beat(at - lead)) this.animate(e, 'attack3', PERSIST.rate);
      if (!beat(at)) continue;
      const last = i === PERSIST.slams - 1;
      // Each strike a little bigger than the last; the ninth a huge red one.
      this.events.push({ type: 'quake', x: e.x, y: e.y, r: last ? 3 : 0.9 + i * 0.12, color: last ? '#ff3a3a' : '#c8b8ff', big: last, foe: e });
      if (!last) continue;
      this.events.push({ type: 'wave', x: e.x, y: e.y, r: 900, time: 0.6, color: '#ff3a3a' });
      // Every shield shatters (shield charges, a moment of grace, a Valkyrie, a Bone Wall), and every Hunter goes down.
      for (const s of this.summons) if (s.ab?.key === 'valkyrie') s.life = 0;
      for (const h of this.hunterSpots()) {
        const state = h.who === this.lead ? this : this.helpers.find((x) => x.id === h.who);
        if (!state) continue;
        if (state.guard > 0) this.events.push({ type: 'guard', x: h.x, y: h.y });
        state.guard = 0;
        state.guardAcc = 0;
        state.immune = 0;
        state.stun = 0;
        this.knockOut(h.who, true, h.x, h.y);
      }
      this.boneWall = 0;
    }
    if (p.t > PERSIST_LAST) e.persist = Math.min(1, (p.t - PERSIST_LAST) / (PERSIST.glow * 0.6));
    if (p.t < PERSIST_TIME) return;
    // Gone: it counts as beaten (its spoils, the Rift's conquest), and time runs again.
    this.persisting = null;
    this.freeze = 0;
    e.persist = 1;
    e.hp = 0;
    this.slain(e, p.shooter);
  }

  /** One step of a Guardian's move: each move is a short script, its beats at set seconds into it (`gm.t`). */
  private stepMove(e: Enemy, m: GuardianMove, dt: number): void {
    const gm = e.gm!;
    const g = this.game;
    const spots = this.hunterSpots();
    const nearest = spots.reduce((b, h) => (hyp(h.x - e.x, h.y - e.y) < hyp(b.x - e.x, b.y - e.y) ? h : b), spots[0]);
    // A beat: true once, the first frame at or past `at` seconds (each move's beats in order).
    const beat = (at: number) => {
      if (gm.t < at || gm.step > at) return false;
      gm.step = at + 1e-6;
      return true;
    };
    const done = (at: number) => {
      if (gm.t < at) return;
      gm.move = null;
      e.phased = false;
    };
    const def = GUARDIAN_MOVE[m];
    switch (m) {
      case 'reap':
      case 'scythe':
      case 'breath': {
        // A sweep (a scythe, a frost breath) in a cone toward the nearest Hunter, after a wind-up.
        if (beat(0)) {
          gm.a = Math.atan2(nearest.y - e.y, nearest.x - e.x);
          this.animate(e, m === 'breath' ? 'attack2' : m === 'scythe' ? 'attack3' : 'attack');
          this.hazard({ kind: 'cone', x: e.x, y: e.y, r: def.size!, a: gm.a, arc: def.arc!, fx: m === 'breath' ? 'frost' : 'reap' }, def.windup!);
        }
        done(def.windup! + 0.35);
        break;
      }
      case 'wisps': {
        // Shadow Burst: it bursts into shadow and is gone, then reappears far off and calls the damned: wisps rise
        // in a ring around every Hunter and fly in at them.
        if (beat(0)) {
          this.animate(e, 'skill');
          e.phased = true;
        }
        if (beat(0.7)) {
          const p = this.spotAway(150, 230);
          e.x = p.x;
          e.y = p.y;
          this.animate(e, 'summon');
          this.events.push({ type: 'nova', x: e.x, y: e.y, r: e.r * 1.4, color: '#2a1838' });
        }
        if (beat(1.0)) {
          e.phased = false;
          for (const h of spots)
            for (let i = 0; i < WISPS.count; i++) {
              const a = (i / WISPS.count) * Math.PI * 2 + g.rng() * 0.5;
              const x = h.x + Math.cos(a) * WISPS.ring;
              const y = h.y + Math.sin(a) * WISPS.ring;
              this.guardianShot(e.type, x, y, h.x, h.y, WISPS.speed, 'wisp', WISPS.wait + i * 0.08, h.who);
            }
        }
        done(1.4);
        break;
      }
      case 'ghosts': {
        // The Awoken Lich raises skeletons in a ring around every Hunter (its skeleton-raising cast); they close in,
        // glowing green.
        if (beat(0)) this.animate(e, 'attack1');
        if (beat(0.6))
          for (const h of spots)
            for (let i = 0; i < LICH_GHOSTS.count; i++) {
              const a = (i / LICH_GHOSTS.count) * Math.PI * 2 + g.rng() * 0.4;
              this.guardianMinion(e, 'skeleton', h.x + Math.cos(a) * LICH_GHOSTS.ring, h.y + Math.sin(a) * LICH_GHOSTS.ring);
            }
        done(1.1);
        break;
      }
      case 'beam': {
        // A charged eye beam along a line through the nearest Hunter, telegraphed while it charges. It shoots from the
        // ring that flares round its eye (WATCHER_EYE), on whichever side it faces (toward your Hunter, as it's drawn).
        if (beat(0)) {
          const face = -e.x > 0 ? 1 : -1;
          const ox = e.x + face * WATCHER_EYE.x * e.r;
          const oy = e.y + WATCHER_EYE.y * e.r;
          gm.a = Math.atan2(nearest.y - oy, nearest.x - ox);
          this.animate(e, 'attack2');
          this.hazard({ kind: 'line', x: ox, y: oy, a: gm.a, len: 1200, w: def.size!, fx: 'beam' }, def.windup!);
        }
        done(def.windup! + 0.4);
        break;
      }
      case 'balls': {
        // A fan of energy balls at the nearest Hunter.
        if (beat(0)) this.animate(e, 'attack3');
        if (beat(0.35)) {
          const a = Math.atan2(nearest.y - e.y, nearest.x - e.x);
          for (let i = 0; i < 5; i++) {
            const b = a + (i - 2) * 0.22;
            this.guardianShot(e.type, e.x, e.y, e.x + Math.cos(b) * 100, e.y + Math.sin(b) * 100, 190, 'eyeball', 0, nearest.who);
          }
        }
        done(0.8);
        break;
      }
      case 'slam': {
        // Hellcleave: the Demon Lord raises his cleaver and smashes it down; the blast reaches every Hunter.
        if (beat(0)) {
          this.animate(e, 'cleave');
          this.hazard({ kind: 'all', x: e.x, y: e.y, fx: 'explode' }, def.windup!);
        }
        done(def.windup! + 0.4);
        break;
      }
      case 'imps': {
        // He holds his cleaver high and imps come screaming in from the edges, far faster than any imp walks.
        if (beat(0)) this.animate(e, 'raise');
        if (beat(0.8))
          for (let i = 0; i < IMPS.count; i++) {
            const p = this.edgePoint();
            this.guardianMinion(e, 'imp', p.x, p.y, IMPS.speed);
          }
        done(1.1);
        break;
      }
      case 'charge': {
        // The Kobold King runs to the edge level with a Hunter, then charges clean across, comes back in from the
        // side he started on and goes again, lap after lap, knocking down every Hunter in his way.
        const W = this.halfW + 60;
        if (beat(0)) {
          gm.x = e.x >= 0 ? 1 : -1; // the side he starts from
          gm.y = nearest.y;
          this.events.push({ type: 'say', x: e.x, y: e.y - e.r - 10, text: txt('field.stepMove.charge'), color: '#ffd84a', size: 12 });
        }
        if (gm.t < def.windup!) {
          // Into position at the edge, his lane shown across the field.
          const tx = gm.x * W;
          const k = Math.min(1, dt * 6);
          e.x += (tx - e.x) * k;
          e.y += (gm.y - e.y) * k;
          if (beat(0.05)) this.hazard({ kind: 'line', x: -W, y: gm.y, a: 0, len: W * 2, w: e.r * 2, fx: 'slam' }, def.windup! - 0.05);
          break;
        }
        if (beat(def.windup!)) {
          e.x = gm.x * W;
          e.y = gm.y;
          this.animate(e, 'attack2');
        }
        e.x -= gm.x * ((2 * W) / CHARGE.lap) * dt; // each lap across the field in the same time, however wide
        for (const h of spots)
          if (!gm.hit.includes(h.who) && hyp(h.x - e.x, h.y - e.y) <= e.r + PLAYER_RADIUS) {
            gm.hit.push(h.who);
            this.guardianStrike(h.who, h.x, h.y);
          }
        // Off the far side: back in from the side he started on for the next lap. The last lap ends as he comes
        // back in, pulling up near the Hunters.
        if (gm.laps >= CHARGE.laps && e.x * gm.x <= CHARGE.stop) {
          gm.move = null;
          e.anim = undefined;
        } else if (e.x * gm.x < -W) {
          gm.laps++;
          gm.hit = [];
          e.x = gm.x * W;
        }
        break;
      }
      case 'bombs': {
        // Lit bombs lobbed at the Hunters, bursting where they land.
        if (beat(0)) {
          this.animate(e, 'attack4');
          for (let i = 0; i < BOMBS.count; i++) {
            const h = spots[i % spots.length];
            this.hazard({ kind: 'circle', x: h.x + (g.rng() - 0.5) * 50, y: h.y + (g.rng() - 0.5) * 50, r: BOMBS.r, fx: 'bomb' }, def.windup! + i * 0.15);
          }
        }
        done(0.9);
        break;
      }
      case 'gust': {
        // Wing Gust: one beat of its wings blows every Hunter projectile out of the air, and none can fly for a second.
        if (beat(0)) this.animate(e, 'attack3');
        if (beat(0.35)) {
          for (const b of this.bullets) this.events.push({ type: 'swallow', x: b.x, y: b.y });
          this.bullets = [];
          this.gust = GUST_TIME;
          this.events.push({ type: 'wave', x: e.x, y: e.y, r: 600, time: 0.5, color: '#d8f0ff' });
        }
        done(0.9);
        break;
      }
      case 'dive':
      case 'flight':
      case 'plunge': {
        // Up and out of reach, then down onto a Hunter (the spot shown on the ground first).
        if (beat(0)) {
          e.phased = true;
          this.animate(e, m === 'dive' ? 'attack4' : 'rise');
        }
        if (beat(0.6)) {
          const h = spots[Math.floor(g.rng() * spots.length)];
          gm.x = h.x;
          gm.y = h.y;
          this.hazard({ kind: 'circle', x: h.x, y: h.y, r: def.size!, fx: m === 'flight' ? 'frost' : m === 'plunge' ? 'meteor' : 'dive' }, def.windup!);
        }
        if (beat(0.6 + def.windup!)) {
          e.x = gm.x + (e.x > gm.x ? 1 : -1) * e.r * 0.5;
          e.y = gm.y;
          e.phased = false;
          this.animate(e, m === 'dive' ? 'attack1' : 'landing');
        }
        done(0.9 + def.windup!);
        break;
      }
      case 'storm': {
        // Lightning called down on and around the Hunters.
        if (beat(0)) {
          this.animate(e, 'attack1');
          for (let i = 0; i < 6; i++) {
            const h = spots[i % spots.length];
            const j = i < spots.length ? 0 : 70;
            this.hazard({ kind: 'circle', x: h.x + (g.rng() - 0.5) * j, y: h.y + (g.rng() - 0.5) * j, r: def.size!, fx: 'lightning' }, def.windup! + i * 0.12);
          }
        }
        done(def.windup! + 0.8);
        break;
      }
      case 'overload':
        // It charges up, then a shockwave bursts out all around it.
        if (beat(0)) {
          this.animate(e, 'attack2');
          this.hazard({ kind: 'circle', x: e.x, y: e.y, r: def.size!, fx: 'shock' }, def.windup!);
        }
        done(def.windup! + 0.3);
        break;
      case 'meteors': {
        // Meteors rain down across the Hunters' ground, one after another.
        if (beat(0)) {
          this.animate(e, 'special');
          for (let i = 0; i < 8; i++) {
            const h = spots[i % spots.length];
            this.hazard({ kind: 'circle', x: h.x + (g.rng() - 0.5) * 140, y: h.y + (g.rng() - 0.5) * 140, r: def.size!, fx: 'meteor' }, def.windup! + i * 0.15);
          }
        }
        done(def.windup! + 1.4);
        break;
      }
      case 'freeze': {
        // Time stops: everything but the Time Eater goes still and grey, and it slams the ground three times, every
        // slam knocking every Hunter down again.
        if (beat(0)) {
          this.freeze = FREEZE.time;
          this.animate(e, 'special');
          for (let i = 0; i < 3; i++) this.hazard({ kind: 'all', x: e.x, y: e.y, fx: 'slam', stack: true }, FREEZE.first + i * FREEZE.gap);
        }
        // Each slam swings the blade down (the attack timed to land on it).
        for (let i = 0; i < 3; i++) if (beat(FREEZE.first + i * FREEZE.gap - 0.35)) this.animate(e, 'attack3');
        done(FREEZE.time);
        break;
      }
      case 'echo': {
        // A ghost of another Guardian appears for a moment and does its move.
        if (beat(0)) {
          this.animate(e, 'attack');
          const pick = ECHOES[Math.floor(g.rng() * ECHOES.length)];
          const p = this.spotAway(180);
          // It appears, waits a moment (ECHO_TIMING.lead), does its move, and stays a while after.
          const ghost: Enemy = { ...e, id: -1, type: pick.type, x: p.x, y: p.y, gm: { ...gm, move: pick.move, t: 0, step: 0, hit: [] } };
          this.echoes.push({ type: pick.type, x: p.x, y: p.y, t: 0, max: ECHO_TIMING.lead + ECHO_TIMING.strikes + ECHO_TIMING.linger, ghost, move: pick.move });
        }
        done(1.0);
        break;
      }
    }
  }

  /** A ranged monster within range of its Hunter counts down and shoots a projectile at them. */
  private rangedAttack(e: Enemy, ranged: { range: number; cooldown: number; speed: number }, t: { who: Shooter; x: number; y: number }, d: number, dt: number): void {
    e.shotCd ??= ranged.cooldown * (0.3 + this.game.rng() * 0.5);
    if (d > ranged.range + e.r) return;
    e.shotCd -= dt;
    if (e.shotCd > 0) return;
    e.shotCd = ranged.cooldown * (0.85 + this.game.rng() * 0.3);
    const a = Math.atan2(t.y - e.y, t.x - e.x);
    const x = e.x + Math.cos(a) * e.r;
    const y = e.y + Math.sin(a) * e.r;
    this.shots.push({ x, y, vx: Math.cos(a) * ranged.speed, vy: Math.sin(a) * ranged.speed, life: (ranged.range * 1.6) / ranged.speed, from: e.type, at: t.who });
    this.events.push({ type: 'enemyShot', x, y, a });
  }

  /** Every Hunter on the field: where they stand, their state, and whether they can act (not stunned). */
  private hunters(): Array<{ who: Shooter; x: number; y: number; state: { fireAcc: number; stun: number; immune: number; guard: number; guardAcc: number } }> {
    return [{ who: this.lead, x: 0, y: 0, state: this }, ...this.helpers.map((h) => ({ who: h.id as Shooter, x: h.x, y: h.y, state: h }))];
  }

  /** Whether a Hunter is wearing a shield (an accessory). */
  private hasShield(who: Shooter): boolean {
    return this.game.equipped(who).some((it) => !!it && gearDef(it.base).accType === 'shield');
  }

  /**
   * Monsters' projectiles fly straight (over the scenery). A melee Hunter breaks one that comes within reach
   * with a swing (their own attacks carry on), and a Hunter's shot in flight breaks any it flies through; one that reaches a Hunter is deflected by a shield (pausing their attacks a
   * moment), dodged by light armor, blocked by a shield charge, or stuns them. A Bone Wall stops them, and a
   * gravity well (Void's, a Gravity Anchor's) swallows any that fly into it.
   */
  private moveShots(dt: number): void {
    if (!this.shots.length) return;
    const hunters = this.hunters();
    // Gravity wells swallow projectiles that fly into them: Void's (around a monster) and Gravity Anchors.
    const wells: Array<{ x: number; y: number; r: number }> = [
      ...this.enemies.filter((e) => e.hp > 0 && (e.well ?? 0) > 0).map((e) => ({ x: e.x, y: e.y, r: STATUS.well.radius })),
      ...this.zones.filter((z) => z.kind === 'gravityAnchor').map((z) => ({ x: z.x, y: z.y, r: z.r })),
    ];
    for (const s of this.shots) {
      // A Guardian's projectile hanging in the air before it flies (the Executioner's wisps).
      if (s.wait && s.wait > 0) {
        s.wait -= dt;
        s.life -= dt;
        continue;
      }
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.life -= dt;
      if (s.life <= 0) continue;
      if (wells.some((w) => hyp(s.x - w.x, s.y - w.y) <= w.r + SHOT_RADIUS)) {
        s.life = 0;
        this.events.push({ type: 'swallow', x: s.x, y: s.y });
        continue;
      }
      for (const h of hunters) {
        const d = hyp(s.x - h.x, s.y - h.y);
        if (this.boneWall > 0 && d <= this.boneWallR) {
          s.life = 0;
          this.events.push({ type: 'parry', who: h.who, x: s.x, y: s.y, a: Math.atan2(s.y - h.y, s.x - h.x) });
          break;
        }
        const up = h.state.stun <= 0;
        // A melee weapon swats it out of the air as it comes within reach, without breaking off the Hunter's own
        // attacks (their charge, aim and swing carry on). Only the Hunter it was fired at does: one aimed at a
        // Hunter beside them (a tome's summoner, say) flies on to its mark.
        if (up && (!s.at || s.at === h.who) && this.isMelee(h.who) && d <= Math.min(this.game.shooterRange(h.who), 90) + SHOT_RADIUS) {
          s.life = 0;
          const a = Math.atan2(s.y - h.y, s.x - h.x);
          // They swing at it (the look of an attack only: their own attack timer is untouched).
          this.events.push({ type: 'attack', who: h.who, a });
          this.events.push({ type: 'parry', who: h.who, x: s.x, y: s.y, a });
          break;
        }
        if (d > PLAYER_RADIUS + SHOT_RADIUS) continue;
        s.life = 0;
        this.shotHit(h.who, h.x, h.y, s, up);
        break;
      }
    }
    this.shots = this.shots.filter((s) => s.life > 0);
  }

  /** A projectile reached a Hunter. */
  private shotHit(who: Shooter, hx: number, hy: number, s: EnemyShot, up: boolean): void {
    const state = who === this.lead ? this : this.helpers.find((h) => h.id === who)!;
    // A shield deflects it (if they're up to raise it), but their attacks stop for a moment.
    if (up && this.hasShield(who)) {
      const a = Math.atan2(s.y - hy, s.x - hx) + (this.game.rng() - 0.5) * 1.2;
      state.fireAcc = Math.min(state.fireAcc, 0) - SHIELD_DEFLECT_PAUSE * this.game.shooterRate(who);
      this.events.push({ type: 'deflect', who, x: s.x, y: s.y, a });
      return;
    }
    const effects = this.game.gearEffects(who);
    if (effects.some(({ effect: ef, stars, def }) => ef.kind === 'evade' && this.game.rng() < effectChance(ef, stars, def))) {
      this.events.push({ type: 'dodge', x: hx, y: hy });
      this.flurryOnDodge(state);
      return;
    }
    if (state.immune > 0) return;
    if (state.guard > 0) {
      this.blockWith(who, state, hx, hy, effects);
      return;
    }
    if (this.valkyrieWard(who, state, hx, hy)) return;
    this.knockOut(who, false, hx, hy);
  }

  /**
   * A shield charge spent on a blow or a projectile: the monsters close around the Hunter are pushed back a little
   * (Guardians hold their ground), the Hunter gets the same moment of grace as after a stun (nothing gets through
   * and no more charges are spent), and a shield burst may go off.
   */
  private blockWith(who: Shooter, state: { guard: number; guardAcc: number; immune: number }, hx: number, hy: number, effects: ReturnType<Game['gearEffects']>): void {
    state.guard--;
    state.guardAcc = 0;
    state.immune = Math.max(state.immune, STUN_IMMUNITY);
    this.events.push({ type: 'guard', x: hx, y: hy });
    this.shove(hx, hy, GUARD_PUSH_RANGE, GUARD_BOUNCE);
    this.retribute(who, hx, hy);
    if (this.game.divineActive('thorns')) this.divineThorns(who, hx, hy);
    // Shield burst: the block blasts everything around the wearer.
    for (const { effect: ef, stars, def } of effects)
      if (ef.kind === 'block' && (ef.chance === undefined || this.game.rng() < ef.chance)) this.abilityBurst(who, hx, hy, ef.radius, effectBase(ef, stars, def), ef.damageType);
  }

  /** Flurry after a dodge: the dodger's next attack comes at once. */
  private flurryOnDodge(state: { fireAcc: number }): void {
    state.fireAcc = Math.max(state.fireAcc, 1);
  }

  /** Cheap pairwise push-apart so the horde spreads into a crowd instead of a single dot. */
  private separate(): void {
    // From left to right, so each only looks at the ones right after it, close enough to touch (rather than at all of them).
    const es = this.across;
    es.length = 0;
    let widest = 0;
    for (const e of this.enemies) {
      es.push(e);
      if (e.r > widest) widest = e.r;
    }
    es.sort((a, b) => a.x - b.x);
    for (let i = 0; i < es.length; i++) {
      const a = es[i];
      for (let j = i + 1; j < es.length; j++) {
        const b = es[j];
        if (b.x - a.x > a.r + widest) break;
        if (a.fleeing !== b.fleeing) continue; // runners slip through the crowd
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const min = a.r + b.r;
        const d2 = dx * dx + dy * dy;
        if (d2 >= min * min || d2 === 0) continue;
        const d = Math.sqrt(d2);
        const push = (min - d) / 2;
        const wa = a.boss ? 0.1 : 1;
        const wb = b.boss ? 0.1 : 1;
        a.x -= (dx / d) * push * wa;
        a.y -= (dy / d) * push * wa;
        b.x += (dx / d) * push * wb;
        b.y += (dy / d) * push * wb;
      }
    }
  }

  /** Closest enemy within `range` of (ox, oy); runners are only targeted when nothing is approaching. */
  private nearest(ox: number, oy: number, range: number, exclude?: number[]): Enemy | null {
    let best: Enemy | null = null;
    let bestD = Infinity;
    for (const e of this.enemies) {
      // Charmed monsters are on the Hunters' side for now: nobody aims at them.
      if (e.hp <= 0 || e.charm || exclude?.includes(e.id)) continue;
      const d2 = (e.x - ox) ** 2 + (e.y - oy) ** 2;
      if (d2 > (range + e.r) ** 2) continue;
      const d = d2 + (e.fleeing ? 1e12 : 0);
      if (d < bestD) {
        bestD = d;
        best = e;
      }
    }
    return best;
  }

  // ---- Stationed Hunters ----

  /** Keep the on-field Hunters in sync with who's stationed here. */
  private syncHelpers(): void {
    const ids = this.game.helpersHere.filter((id) => id !== this.lead);
    if (ids.length === this.helpers.length && ids.every((id, i) => this.helpers[i].id === id)) return;
    this.helpers = ids.map((id, i) => ({
      id,
      ...HELPER_SPOTS[i % HELPER_SPOTS.length],
      aim: -Math.PI / 2,
      fireAcc: 0,
      stun: 0,
      stunTotal: 0,
      immune: 0,
      koStreak: 0,
      sinceKo: Infinity,
      guard: this.game.guardOf(id),
      guardAcc: 0,
      close: false,
      specialCd: 1,
      gun: { cls: null, ammo: 0, reload: 0 },
      gun2: { cls: null, ammo: 0, reload: 0 },
      offAcc: 0,
      gun3: { cls: null, ammo: 0, reload: 0 },
      dashCd: 0,
      wallCd: 0,
    }));
  }

  /** A Guild Hunter fights exactly as their weapon's class does (a basic bolt unarmed), with their special on top. */
  private helperAttack(h: Helper, dt: number): void {
    const g = this.game;
    const def = hunterDef(h.id);
    this.offhandAttack(h.id, h, h.x, h.y, dt, h.stun > 0);
    if (h.stun > 0) {
      // A stun holds the attack back, but doesn't lose its charge (a tome's summon takes several seconds).
      h.fireAcc = Math.min(h.fireAcc, 0.999);
      return;
    }
    const ready = this.armsReady(h.id, h, dt);
    const mode: GearMode = h.close ? 'short' : 'long';
    const gun = h.close ? h.gun2 : h.gun;
    const rate = g.shooterRate(h.id, mode);
    if (def.special) this.helperSpecial(h, dt);
    h.fireAcc = Math.min(h.fireAcc + dt * rate * this.frenzyMult(h.id), 3);
    const cls = g.weaponClassOf(h.id, mode);
    if (!ready) h.fireAcc = 0;
    const range = g.shooterRange(h.id, mode);
    while (h.fireAcc >= 1) {
      const target = this.nearest(h.x, h.y, range);
      if (!target) {
        h.fireAcc = Math.min(h.fireAcc, 1);
        return;
      }
      h.fireAcc -= 1;
      h.aim = Math.atan2(target.y - h.y, target.x - h.x);
      this.weaponAttack(h.id, h.x, h.y, h.aim, target, cls, gun, range, mode);
      if (this.spendShot(gun, cls, rate, h.id)) {
        this.events.push({ type: 'reload', who: h.id, x: h.x, y: h.y });
        h.fireAcc = 0;
        return;
      }
      if (g.rng() < this.gearOf(h.id).flurry) h.fireAcc += 1;
    }
  }

  /**
   * An Ascended Hunter's off-hand weapon: it attacks on its own, the way its class does, at OFFHAND_RATE of its speed
   * (see shooterRate) with its full stats. A stun holds it back without losing its charge.
   */
  private offhandAttack(who: Shooter, s: { offAcc: number; gun3: GunState }, x: number, y: number, dt: number, stunned: boolean): void {
    const g = this.game;
    if (who === 'main' || !g.weaponItem(who, 'off')) {
      s.offAcc = 0;
      return;
    }
    if (stunned) {
      s.offAcc = Math.min(s.offAcc, 0.999);
      return;
    }
    const cls = g.weaponClassOf(who, 'off');
    if (!this.gunReady(s.gun3, cls, dt, who)) {
      s.offAcc = 0;
      return;
    }
    const rate = g.shooterRate(who, 'off');
    s.offAcc = Math.min(s.offAcc + dt * rate * this.frenzyMult(who), 3);
    const range = g.shooterRange(who, 'off');
    while (s.offAcc >= 1) {
      const target = this.nearest(x, y, range);
      if (!target) {
        s.offAcc = Math.min(s.offAcc, 1);
        return;
      }
      s.offAcc -= 1;
      this.weaponAttack(who, x, y, Math.atan2(target.y - y, target.x - x), target, cls, s.gun3, range, 'off');
      if (this.spendShot(s.gun3, cls, rate, who)) {
        this.events.push({ type: 'reload', who, x, y });
        s.offAcc = 0;
        return;
      }
    }
  }

  /**
   * Whether a Hunter's weapon is ready to attack (its magazine or recharge), counting down its reload. Wilhelm: his
   * secondary weapon covers his primary's reloads (see backupGun), and `close` marks the secondary in hand.
   */
  private armsReady(who: Shooter, s: { close: boolean; gun: GunState; gun2: GunState; swap?: number }, dt: number): boolean {
    const g = this.game;
    if (who === 'main' || !hunterDef(who).backupGun) {
      s.close = false;
      return this.gunReady(s.gun, g.weaponClassOf(who, 'long'), dt, who);
    }
    const prim = g.weaponClassOf(who, 'long');
    const sec = g.weaponClassOf(who, 'short');
    // Both magazines keep reloading whichever is in hand.
    const primReady = this.gunReady(s.gun, prim, dt, who);
    const secReady = this.gunReady(s.gun2, sec, dt, who);
    const was = s.close;
    const hasPrim = !!g.weaponItem(who, 'long');
    const hasSec = !!g.weaponItem(who, 'short');
    if (!hasSec) s.close = false;
    else if (!hasPrim) s.close = true;
    else if (!s.close) s.close = !primReady && secReady;
    // On the secondary: a gun keeps firing until its own reload; anything else only until the primary is ready.
    else if (sec?.mag ? !secReady : primReady) s.close = false;
    // Swap Shot: switching guns readies that many deadly shots.
    if (s.close !== was) s.swap = Math.round(this.perk(who, 'swapShot'));
    return s.close ? secReady : primReady;
  }

  /**
   * One attack the way a weapon's class makes it, for your Hunter and Guild Hunters alike: a dagger's burst of
   * stabs, a sword's sweep, a spear's thrust, a focus's burst, a tome's summon, a staff's spell, a bow's or
   * gun's shots. Unarmed, a basic bolt.
   */
  private weaponAttack(who: Shooter, x: number, y: number, aim: number, target: Enemy, cls: WeaponClassDef | null, gun: GunState, range: number, mode: GearMode = 'long', encore = false): void {
    this.withRally(who, x, y, () => this.weaponAttackAs(who, x, y, aim, target, cls, gun, range, mode, encore));
  }

  /**
   * A Robe's Rally (its `rally` stat): each attack, gear ability or Hunter special rolls RALLY_CHANCE, plus RALLY_STEP for every one
   * since the wearer's last Rally; one that Rallies hits `rally` harder (its projectiles carry it, glowing gold).
   * Whatever it sets off (an enchant, a burst) is part of it and doesn't roll again.
   */
  private withRally<T>(who: Shooter, x: number, y: number, f: () => T): T {
    if (this.rallying) return f();
    // A new attack (for Crowd feats: the monsters it hits, its projectiles' included).
    const atk = this.curAtk;
    this.curAtk = ++this.atkSeq;
    // Ascension (a Robe's Divine ability): every attack Rallies while it runs.
    const forced = this.game.divineActive('rally');
    const bonus = forced ? Math.max(this.gearOf(who).rally, DIVINE_RALLY) : this.gearOf(who).rally;
    if (!(bonus > 0)) {
      this.rallying = true;
      try {
        return f();
      } finally {
        this.rallying = false;
        this.curAtk = atk;
      }
    }
    const miss = this.rallyMiss.get(who) ?? 0;
    const hit = forced || this.game.rng() < RALLY_CHANCE + RALLY_STEP * miss;
    this.rallyMiss.set(who, hit ? 0 : miss + 1);
    const was = this.boost;
    this.rallying = true;
    if (hit) {
      this.boost = was * (1 + bonus);
      this.rallyGlow = true;
      this.events.push({ type: 'rally', who, x, y });
    }
    try {
      return f();
    } finally {
      this.boost = was;
      this.rallying = false;
      this.rallyGlow = false;
      this.curAtk = atk;
    }
  }

  private weaponAttackAs(who: Shooter, x: number, y: number, aim: number, target: Enemy, cls: WeaponClassDef | null, gun: GunState, range: number, mode: GearMode, encore: boolean): void {
    const g = this.game;
    const m = mode === 'long' ? undefined : mode;
    this.events.push({ type: 'attack', who, a: aim });
    if (who !== 'main' && !encore) {
      // Momentum: every strike brings his special closer.
      const mo = this.perk(who, 'momentum');
      const c = mo ? this.casterOf(who) : null;
      if (c) c.specialCd = Math.max(0, c.specialCd - mo);
      // Swap Shot: the first shots after switching guns.
      this.swapFor = null;
      const arms: { swap?: number } | undefined = who === this.lead ? this.leadArms : this.helpers.find((h) => h.id === who);
      if (arms && (arms.swap ?? 0) > 0) {
        arms.swap!--;
        this.swapFor = who;
      }
    }
    // Ba'al: every few attacks, a sound wave rings out around him as well (Resonance: sooner).
    const song = who === 'main' || encore ? undefined : hunterDef(who).songWave;
    if (song) {
      const every = this.songEvery(who);
      const n = (this.songCount.get(who) ?? 0) + 1;
      this.songCount.set(who, n % every);
      if (n >= every) this.countFired.add(`${who}:song`);
      else this.countFired.delete(`${who}:song`);
      if (n >= every) {
        const max = this.focusReach(song.reach * g.radiusMult(who));
        this.waves.push({ who, x, y, r: 0, max, hit: new Set(), k: song.damage, lull: this.perk(who, 'lull'), reverb: this.perk(who, 'reverb') });
        this.events.push({ type: 'wave', x, y, r: max, time: max / WAVE_SPEED, color: hunterDef(who as HunterId).color, notes: true });
      }
    }
    // Lance: every few attacks, a holy spear thrusts out toward his target as well.
    const spear = who === 'main' || encore ? undefined : hunterDef(who).holySpear;
    if (spear) {
      // Spear of Dawn: sooner.
      const every = this.spearEvery(who);
      const n = (this.spearCount.get(who) ?? 0) + 1;
      this.spearCount.set(who, n % every);
      if (n >= every) this.countFired.add(`${who}:spear`);
      else this.countFired.delete(`${who}:spear`);
      if (n >= every) this.holySpear(who, x, y, aim, spear, mode);
    }
    // Apex Hunter: extra projectiles on shots, one more dagger in a burst, a follow-up strike for other melee.
    const extra = encore ? 0 : g.tree(who).multishot;
    // Multishot from gear: more projectiles at a share of the damage (one at 40%, or two at 60% for 1.2 in all).
    const share = encore ? 0 : (cls?.multishot ?? 0);
    const gearShots = share > 0 ? Math.ceil(share) : 0;
    const gearDmg = gearShots ? share / gearShots : 0;
    /** A shot plus its extra projectiles, fanned out around the aim (each with its damage multiplier). */
    const fan = (shot: (a: number, k: number) => void) => {
      shot(aim, 1);
      const spread = (i: number) => aim + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * EXTRA_SHOT_SPREAD;
      for (let i = 1; i <= extra; i++) shot(spread(i), 1);
      for (let i = 1; i <= gearShots; i++) shot(spread(extra + i), gearDmg);
    };
    if (extra > 0 && cls && (cls.attack === 'sweep' || cls.attack === 'stab' || cls.attack === 'slam' || cls.attack === 'nova')) this.encores.push({ who, t: ENCORE_GAP, target: target.id, mode });
    if (cls?.attack === 'dagger') {
      // A burst of stabs (or throws, if it's out of reach) at this monster, a moment apart.
      const n = (cls.thrusts ?? 1) + extra;
      const gap = DAGGER_GAP * (cls.stabGap ?? 1);
      for (let i = 0; i < n; i++) this.stabs.push({ who, t: i * gap, target: target.id, last: i === n - 1, mode: m });
    } else if (cls?.attack === 'nova' && cls.wave) {
      // A focus's wave: a ring expanding out to its reach (× area size), hitting monsters as it passes.
      const max = this.focusReach(cls.reach! * g.radiusMult(who));
      this.waves.push({ who, x, y, r: 0, max, hit: new Set(), mode: m });
      this.events.push({ type: 'wave', x, y, r: max, time: max / WAVE_SPEED, color: DAMAGE_TYPES[g.damageTypeOf(who, mode)].color });
    } else if (cls?.attack === 'nova') {
      // A burst of power around the Hunter: every monster in the radius (× area size).
      const r = this.focusReach(cls.reach! * g.radiusMult(who));
      this.events.push({ type: 'nova', x, y, r, color: DAMAGE_TYPES[g.damageTypeOf(who, mode)].color, burst: true });
      for (const e of this.enemies) if (e.hp > 0 && hyp(e.x - x, e.y - y) <= r + e.r) this.hitWith(who, e, 1, x, y, undefined, m);
    } else if (cls?.summon) {
      this.summon(who, x, y, aim, cls, m);
    } else if (cls?.spell && gun.ammo === 1) {
      // A staff's big spell: the last round of each cast, its element's spell (a Physical staff's a blast).
      const spell = g.spellOf(who, mode);
      if (spell) this.castSpell(who, x, y, spell, target, { mult: cls.spell.damage, mode: m });
      else fan((a, k) => this.shoot(who, 'fireball', x, y, a, 380, range, { radius: cls.spell!.radius * g.radiusMult(who), dmg: cls.spell!.damage * k, mode: m }));
    } else if (cls?.attack === 'slam') {
      // A hammer smashes the ground out in front: the Hunter stands at the edge of the blast, so its centre is
      // further out the bigger it is. Everything in it is hit and thrown far back, away from the Hunter (not from the
      // blast's centre, which would throw the monsters between them and it back onto the Hunter).
      const r = cls.reach! * g.slamRadiusMult(who);
      const cx = x + Math.cos(aim) * r * SLAM_OFFSET;
      const cy = y + Math.sin(aim) * r * SLAM_OFFSET;
      this.events.push({ type: 'slam', x: cx, y: cy, r, color: this.typeColor(who, mode) });
      for (const e of [...this.enemies]) if (e.hp > 0 && hyp(e.x - cx, e.y - cy) <= r + e.r) this.meleeHit(who, e, 1, x, y, cls.knock ?? 0, m);
    } else if (cls?.attack === 'sweep') this.strikeArc(who, x, y, aim, cls.reach!, cls.arc!, 1, cls.knock ?? 0, true, this.typeColor(who, mode), m);
    else if (cls?.attack === 'stab') this.strikeLine(who, x, y, aim, range, cls.width ?? 10, Infinity, this.momentumOn(who, target, mode), this.typeColor(who, mode), (cls.width ?? 10) / 2, cls.knock ?? 0, m);
    else if (cls?.volley) {
      // A fan: each bolt at a random angle within it. Bolts of one volley stack on the same monster.
      const volley = this.nextVolley++;
      const arts = this.shotArts(who, cls, gun, mode, hyp(target.x - x, target.y - y), range);
      for (let i = 0; i < cls.volley + extra + gearShots; i++) {
        const a = aim + (g.rng() - 0.5) * (cls.fan ?? 0);
        const k = i >= cls.volley + extra ? gearDmg : 1;
        this.shoot(who, cls.projectile ?? 'bolt', x, y, a, BULLET_SPEED, range, { pierce: g.pierceOf(who, mode), volley, stack: cls.stack, mode: m, bounces: cls.bounces, ...withShare(arts(), k) });
      }
    } else if (cls?.creep) {
      // Chekhov's Gun: one massive round crawling across the whole field (out past its far edge), crushing every
      // monster it touches, once each (CHEKHOV).
      const across = hyp(this.halfW, this.halfH) * 2.2;
      this.shoot(who, 'mass', x, y, aim, CHEKHOV.speed, across, { pierce: Infinity, size: CHEKHOV.size, mode: m });
    } else {
      // A longbow's follow-through grows with the Hunter's range.
      const follow = cls?.followThrough ? cls.followThrough * (range / (MAIN_RANGE * cls.range)) : undefined;
      const arts = this.shotArts(who, cls, gun, mode, hyp(target.x - x, target.y - y), range);
      fan((a, k) => this.shoot(who, cls?.projectile ?? 'bolt', x, y, a, BULLET_SPEED, range, { pierce: g.pierceOf(who, mode), followThrough: follow, bounces: cls?.bounces, mode: m, ...withShare(arts(), k) }));
      if (cls && !encore) this.extraShots(who, x, y, aim, target, cls, gun, range, mode, arts);
    }
    if (this.isMelee(who)) {
      this.meleeWave(who, x, y);
      if (!encore) for (const art of this.arts(who, mode)) if (!PASSIVE_ARTS.has(art.art) && g.rng() < art.chance) this.meleeArt(who, x, y, aim, art.art, art.power, cls!, mode);
    }
    // Phantom arts on accessories strike as their own weapon would, from the Hunter, whatever they hold, at their rolled chance.
    if (!encore) for (const a of g.accessoryArts(who)) if (g.rng() < a.chance) this.meleeArt(who, x, y, aim, a.art, a.power, WEAPON_CLASSES[a.cls], mode);
    // Enchantments set off by attacks (Thunder Call, the pulses), each at its rolled chance.
    for (const { effect, chance } of g.attackEnchants(who)) if (g.rng() < chance) this.fireGear(who, x, y, effect, 1, 0);
  }

  /** A Guild Hunter's special (Andrejz's potion, Glimmer's fireball…): cast at the nearest monster in range when it's up. */
  private helperSpecial(h: SpecialCaster, dt: number): void {
    const g = this.game;
    const sp = hunterDef(h.id).special!;
    h.specialCd = Math.max(0, h.specialCd - dt);
    if (h.specialCd > 0) return;
    if (sp.kind === 'recall') {
      this.recall(h);
      return;
    }
    // Specials reach at least as far as a bow would, even for a Hunter holding a melee weapon.
    const range = Math.max(g.shooterRange(h.id), MAIN_RANGE);
    const target = this.nearest(h.x, h.y, range);
    if (!target) return;
    // A Robe's Rally can empower a Hunter's special too (and its twins with it).
    const cast = this.withRally(h.id, h.x, h.y, () => {
      if (!this.castSpecial(h.id, sp, h.x, h.y, target, range, g.specialRadius(h.id), g.specialDamageMult(h.id))) return false;
      this.castTwins(h.id, sp, h.x, h.y, target, range, g.specialRadius(h.id), g.specialDamageMult(h.id), undefined, h.id);
      return true;
    });
    if (!cast) return;
    h.specialCd = sp.cooldown * g.cooldownMult(h.id);
    h.aim = Math.atan2(target.y - h.y, target.x - h.x);
  }

  /**
   * Casts a special from (x, y) at `target`, as `by` (their damage and gear power it): its own Hunter's, or a
   * copy from Thomas's tome (`only` then keeps the copied special's damage type). False if it can't go yet.
   */
  private castSpecial(by: Shooter, sp: HunterSpecial, x: number, y: number, target: Enemy, range: number, radius: number, dmg: number, only?: DamageType, pk: Shooter = by): boolean {
    const g = this.game;
    const a = Math.atan2(target.y - y, target.x - x);
    // The skills that shape it are `pk`'s: the caster's own, or (Great Library) those of the Hunter whose special a tome copies.
    const t = pk === 'main' ? null : g.tree(pk);
    if (sp.kind === 'wave') {
      // Themus's Crimson Wave: a surge of blood along a band toward the nearest monster, hurting and bleeding
      // everything in it. With Blood Rain, each monster it kills bursts into blood bolts at others nearby.
      const cx = Math.cos(a);
      const cy = Math.sin(a);
      const width = sp.width ?? 24;
      this.events.push({ type: 'beam', x1: x, y1: y, x2: x + cx * radius, y2: y + cy * radius, color: '#c0242c', width: width * 1.4 });
      const bolts = Math.round(g.tree(by).bolts);
      for (const o of [...this.enemies]) {
        if (o.hp <= 0) continue;
        const t = (o.x - x) * cx + (o.y - y) * cy;
        const perp = Math.abs((o.x - x) * cy - (o.y - y) * cx);
        if (t <= 0 || t > radius + o.r || perp > width + o.r) continue;
        this.hitWith(by, o, dmg, x, y, undefined, undefined, true, true, only);
        this.bleed(o, by, dmg);
        if (o.hp <= 0 && bolts > 0) {
          const taken: number[] = [o.id];
          for (let i = 0; i < bolts; i++) {
            const next = this.nearest(o.x, o.y, BLOOD_BOLT_RANGE, taken);
            if (!next) break;
            taken.push(next.id);
            this.shoot(by, 'blood', o.x, o.y, Math.atan2(next.y - o.y, next.x - o.x), 420, BLOOD_BOLT_RANGE, { dmg: dmg * 0.5, special: true, bleed: true });
          }
        }
      }
      return true;
    }
    if (sp.kind === 'rain') {
      // Galladair's Arrow Rain: arrows pour down around the nearest monster for a while, each hitting where it lands.
      // Her piercing widens the patch; each extra arrow she shoots makes it last longer.
      const rain = g.rainOf(by);
      const r = rain.radius * (radius / Math.max(1, g.specialRadius(by)));
      // Ricochet Rain: each arrow ricochets on; Marked Prey: what it hits takes more from everyone.
      const c: SpellCast = { who: by, dtype: only ?? g.damageTypeOf(by, 'long', true), mult: dmg, special: true, only, bounce: Math.round(t?.rainBounce ?? 0), mark: t?.rainMark, markTime: VULN_TIME };
      // Cloudburst: more arrows.
      const n = Math.max(1, Math.round(rain.time * ARROW_RAIN.rate * (1 + (t?.rainMore ?? 0))));
      this.rains.push({ c, x: target.x, y: target.y, r, next: 0.35, left: n, k: 1 });
      return true;
    }
    if (sp.kind === 'rift' && sp.rift) {
      // Id's Rift Swarm: rifts tear open around the nearest monster, a little way off it, and each looses a swarm
      // of homing void bolts that explode where they strike.
      // Fourth Seam: one more rift; Long Dark: open longer, loosing more bolts; Event Horizon: they pull.
      const count = sp.rift.count + Math.round(t?.extra ?? 0);
      const longer = 1 + (t?.riftLife ?? 0);
      const life = sp.rift.life * longer;
      const bolts = Math.round(sp.rift.bolts * longer);
      const spin = g.rng() * Math.PI * 2;
      for (let i = 0; i < count; i++) {
        const ang = spin + (i / count) * Math.PI * 2;
        const d = 70 + g.rng() * 30;
        this.rifts.push({ by, x: target.x + Math.cos(ang) * d, y: target.y + Math.sin(ang) * d * 0.7, t: 0, max: life, left: bolts, every: life / (bolts + 1), next: 0.2, dmg, blast: radius, only, ...(t?.riftPull ? { pull: true } : {}) });
      }
      return true;
    }
    if (sp.kind === 'projection' && sp.projection) {
      // Celeste's Astral Projection: a copy appears at a random spot on the field with a monster in its reach
      // (beside one, if it fights up close), attacks as she does for a while, then explodes.
      const reach = Math.max(g.shooterRange(by, 'long'), 40);
      // Twin Projection: more than one copy; Lingering Echo: they last longer; Omniscience: they end in a bigger blast.
      const copies = 1 + Math.round(t?.extra ?? 0);
      for (let n = 0; n < copies; n++) {
      let spot: { x: number; y: number } | null = null;
      for (let i = 0; i < 8 && !spot; i++) {
        const px = (g.rng() * 2 - 1) * this.halfW * 0.85;
        const py = (g.rng() * 2 - 1) * this.halfH * 0.85;
        const t = this.nearest(px, py, reach);
        if (!t) continue;
        if (this.isMelee(by)) {
          const ang = g.rng() * Math.PI * 2;
          spot = { x: t.x + Math.cos(ang) * (t.r + 18), y: t.y + Math.sin(ang) * (t.r + 18) };
        } else spot = { x: px, y: py };
      }
      // Nothing near any spot tried: beside the monster she was aiming at.
      if (!spot) spot = { x: target.x - Math.cos(a) * (target.r + 30), y: target.y - Math.sin(a) * (target.r + 30) };
      const life = sp.projection.life * g.lastingMult(by) * (1 + (t?.copyLife ?? 0));
      this.projections.push({ by, x: spot.x, y: spot.y, t: 0, max: life, aim: a, fireAcc: 0, gun: { cls: null, ammo: 0, reload: 0 }, dmg: dmg * (1 + (t?.copyBurst ?? 0)), blast: radius, only });
      this.events.push({ type: 'nova', x: spot.x, y: spot.y, r: 28, color: '#c9a8ff' });
      }
      return true;
    }
    if (sp.kind === 'laser') {
      // Tonk's Eye Lasers: twin beams toward the nearest monster that pierce the whole field, hitting everything in
      // their band (area skills widen it).
      const cx = Math.cos(a);
      const cy = Math.sin(a);
      const width = (sp.width ?? 12) * (radius / sp.radius);
      const far = LASER_LENGTH;
      // Third Eye: more beams, side by side (each one's share of the hit); Sweep: the beam swings through an arc.
      const beams = 2 + Math.round(t?.extra ?? 0);
      const sweep = t?.sweep ?? 0;
      for (let i = 0; i < beams; i++) {
        const side = (i - (beams - 1) / 2) * 0.7;
        const ox = -cy * side * width;
        const oy = cx * side * width;
        this.events.push({ type: 'beam', x1: x + ox, y1: y + oy, x2: x + ox + cx * far, y2: y + oy + cy * far, color: '#9dff5a', width: width * 0.7 });
      }
      if (sweep > 0)
        for (const da of [-sweep / 2, sweep / 2]) this.events.push({ type: 'beam', x1: x, y1: y, x2: x + Math.cos(a + da) * far, y2: y + Math.sin(a + da) * far, color: '#9dff5a', width: width * 0.4 });
      const k = dmg * (beams / 2);
      for (const o of [...this.enemies]) {
        if (o.hp <= 0) continue;
        const along = (o.x - x) * cx + (o.y - y) * cy;
        const perp = Math.abs((o.x - x) * cy - (o.y - y) * cx);
        let off = Math.atan2(o.y - y, o.x - x) - a;
        off = Math.atan2(Math.sin(off), Math.cos(off));
        if (along <= 0 || (perp > width * Math.max(1, beams / 2) + o.r && Math.abs(off) > sweep / 2)) continue;
        this.hitWith(by, o, k, x, y, undefined, undefined, true, true, only);
        // Overheat: the beam leaves it taking more from everyone.
        if (t?.overheat) this.markFor(o, t.overheat, VULN_TIME);
      }
      // Scorch Line: the path burns on for a while; Death Ray: it burns again a moment later.
      if (t?.scorchLine) this.fissures.push({ who: by, x1: x, y1: y, x2: x + cx * far, y2: y + cy * far, width: width * 2, life: 2, tick: 0, power: dmg * t.scorchLine * MELEE_ARTS.fissureTick, color: '#ff8a3d' });
      if (t?.beamLinger) this.spellHits.push({ c: { who: by, dtype: only ?? sp.damageType, mult: k * 0.5, special: true, only }, t: 0.5, x, y, r: 0, k: 1, beam: { a, len: far, w: width * 2 } });
      return true;
    }
    if (sp.kind === 'spikes') {
      // Gideon's Bone Spikes burst up under the nearest monster, hurting everything around it and holding it in
      // place. They wait while his Bone Wall stands.
      if (this.boneWall > 0 && !only) return false;
      const tx = target.x;
      const ty = target.y;
      this.events.push({ type: 'spell', fx: 'bones', x: tx, y: ty, r: radius, color: '#efe4c8' });
      // Impale, Bone Prison: held longer, and a held monster takes more from everyone; Bone Harvest: a kill on the
      // spikes may raise a smaller ring of its own.
      const hold = ((sp.hold ?? 1) + (t?.holdLong ?? 0)) * g.lastingMult(by);
      const harvest: Enemy[] = [];
      for (const o of [...this.enemies])
        if (o.hp > 0 && hyp(o.x - tx, o.y - ty) <= radius + o.r) {
          this.hitWith(by, o, dmg, tx, ty, undefined, undefined, true, true, only);
          const held = hold * (o.boss ? 0.25 : 1);
          o.held = Math.max(o.held ?? 0, held);
          if (t?.prison) this.markFor(o, t.prison, held);
          if (o.hp <= 0 && t?.harvest && g.rng() < t.harvest) harvest.push(o);
        }
      for (const d of harvest) {
        this.events.push({ type: 'spell', fx: 'bones', x: d.x, y: d.y, r: radius * 0.5, color: '#efe4c8' });
        for (const o of [...this.enemies])
          if (o.hp > 0 && hyp(o.x - d.x, o.y - d.y) <= radius * 0.5 + o.r) {
            this.hitWith(by, o, dmg * 0.5, d.x, d.y, undefined, undefined, true, true, only);
            o.held = Math.max(o.held ?? 0, hold * 0.5 * (o.boss ? 0.25 : 1));
          }
      }
      return true;
    }
    if (sp.kind === 'hammer' && sp.hammer) {
      // Kargesh's Forge Hammer: thrown end over end at the monster, it lands like a blow on the anvil. The shockwave
      // hits everything around it, knocks it back and cracks its armour (Exposed); sparks shower down around it.
      const tx = target.x;
      const ty = target.y;
      const dist = hyp(tx - x, ty - y);
      const dtype = only ?? sp.damageType;
      this.events.push({ type: 'phantom', weapon: 'hammer', x, y, a, r: dist, arc: 0, color: DAMAGE_TYPES[dtype].color });
      this.events.push({ type: 'slam', x: tx, y: ty, r: radius, color: DAMAGE_TYPES[dtype].color });
      // Masterwork: cracked for longer; Exposed Seams: crits on it hit harder while it is.
      const expose = sp.hammer.expose * g.lastingMult(by) * (1 + (t?.exposeLong ?? 0));
      for (const o of [...this.enemies]) {
        if (o.hp <= 0 || hyp(o.x - tx, o.y - ty) > radius + o.r) continue;
        this.hitWith(by, o, dmg, tx, ty, undefined, undefined, true, true, dtype);
        o.exposed = Math.max(o.exposed ?? 0, o.boss ? expose / 2 : expose);
        if (t?.seams) o.seams = Math.max(o.seams ?? 0, t.seams);
        if (o.hp > 0 && !o.boss && sp.knock) {
          const d = hyp(o.x - tx, o.y - ty) || 1;
          o.kx += ((o.x - tx) / d) * sp.knock;
          o.ky += ((o.y - ty) / d) * sp.knock;
        }
      }
      const c: SpellCast = { who: by, dtype, mult: dmg * sp.hammer.spark, special: true, only: dtype };
      // Aftershock: the shockwave strikes again; Spark Shower: more sparks.
      if (t?.aftershock) this.spellHits.push({ c: { who: by, dtype, mult: dmg * t.aftershock, special: true, only: dtype }, t: 0.5, x: tx, y: ty, r: radius, k: 1, fx: 'shock' });
      for (let i = 0; i < sp.hammer.sparks + Math.round(t?.sparks ?? 0); i++) {
        const ang = g.rng() * Math.PI * 2;
        const d = radius * (0.6 + g.rng() * 0.7);
        this.spellHits.push({ c, t: 0.2 + g.rng() * 0.35, x: tx + Math.cos(ang) * d, y: ty + Math.sin(ang) * d, r: 18, k: 1, fx: 'sun' });
      }
      return true;
    }
    if (sp.kind === 'runes' && sp.runes) {
      // Marceline's Rune Circle: inscribed under the monster, it pulses once in each of its enchantments, each pulse
      // certain to set off its type's effect (a copy from Thomas's tome pulses in his chosen type only).
      const tx = target.x;
      const ty = target.y;
      // Storm Glyph: a Lightning pulse too; Overcharged Runes: more pulses (through her types again); Rune Brand:
      // what a pulse hits takes more from everyone for a moment.
      const types: DamageType[] = [...sp.runes.types, ...(t?.stormGlyph ? (['lightning'] as DamageType[]) : [])];
      const pulses = types.length + Math.round(t?.runePulses ?? 0);
      for (let i = 0; i < pulses; i++) {
        const dtype = only ?? types[i % types.length];
        this.spellHits.push({ c: { who: by, dtype, mult: dmg, ...(t?.runeVuln ? { mark: t.runeVuln, markTime: 2 } : {}) }, t: 0.25 + i * sp.runes!.gap, x: tx, y: ty, r: radius, k: 1, fx: 'rune' });
      }
      this.events.push({ type: 'nova', x: tx, y: ty, r: radius, color: DAMAGE_TYPES[only ?? sp.runes.types[0]].color });
      return true;
    }
    if (sp.kind === 'punch') {
      // Sciirj's Mountain Fist: waits until a monster is within reach, then one huge blow at everything in front
      // of him, knocking the survivors far back.
      if (hyp(target.x - x, target.y - y) > radius + target.r) return false;
      // Mountain Breaker: all round him.
      const arc = t?.fistCircle ? Math.PI * 2 : (sp.arc ?? 1.6);
      const struck = this.enemies.filter((o) => {
        if (o.hp <= 0 || hyp(o.x - x, o.y - y) > radius + o.r) return false;
        let da = Math.atan2(o.y - y, o.x - x) - a;
        da = Math.atan2(Math.sin(da), Math.cos(da));
        return Math.abs(da) <= arc / 2;
      });
      this.strikeArc(by, x, y, a, radius, arc, dmg, sp.knock ?? 0);
      // Stunning Palm: what it hits stands dazed; Crash Landing: what it flings hits the monsters behind.
      const crashed = new Set<number>(struck.map((o) => o.id));
      for (const o of struck) {
        if (o.hp <= 0 || o.boss) continue;
        if (t?.palm) o.held = Math.max(o.held ?? 0, t.palm);
        if (!t?.crash) continue;
        const d = hyp(o.x - x, o.y - y) || 1;
        const ux = (o.x - x) / d;
        const uy = (o.y - y) / d;
        const fly = (sp.knock ?? 0) * 0.25;
        for (const b of [...this.enemies]) {
          if (b.hp <= 0 || crashed.has(b.id)) continue;
          const along = (b.x - o.x) * ux + (b.y - o.y) * uy;
          if (along <= 0 || along > fly + b.r || Math.abs((b.x - o.x) * uy - (b.y - o.y) * ux) > o.r + b.r) continue;
          crashed.add(b.id);
          this.hitWith(by, b, dmg * t.crash, o.x, o.y, undefined, undefined, true, true, only);
        }
      }
      const px = x + Math.cos(a) * radius * 0.6;
      const py = y + Math.sin(a) * radius * 0.6;
      this.events.push({ type: 'punch', x, y, a, r: radius });
      this.events.push({ type: 'nova', x: px, y: py, r: radius * 0.55, color: '#ffb060' });
      return true;
    }
    if (sp.kind === 'charm') {
      // Norm's Smooth Talk: the monsters nearest him (within reach) turn on their own for a while.
      const near = this.enemies
        .filter((o) => o.hp > 0 && !o.boss && !o.charm && !o.fleeing && hyp(o.x - x, o.y - y) <= radius + o.r)
        .sort((p, q) => hyp(p.x - x, p.y - y) - hyp(q.x - x, q.y - y))
        .slice(0, CHARM_MAX + Math.round(t?.extra ?? 0));
      if (!near.length) return false;
      this.events.push({ type: 'nova', x, y, r: radius, color: '#ff8ad0' });
      // Silver Tongue: a Guardian in reach is dazed for a moment.
      if (t?.charmBoss) for (const o of this.enemies) if (o.boss && o.hp > 0 && hyp(o.x - x, o.y - y) <= radius + o.r) o.held = Math.max(o.held ?? 0, t.charmBoss);
      for (const o of near) {
        // Double Date: more at a time; Love Bites: they attack harder; Heartbreak: they burst when it wears off.
        o.charm = { left: CHARM_TIME * g.lastingMult(by) * (t?.extra ? 0.75 : 1), by, frac: dmg * (1 + (t?.loveBites ?? 0)), bite: CHARM_BITE * 0.5, ...(t?.heartbreak ? { hb: t.heartbreak } : {}) };
        this.events.push({ type: 'nova', x: o.x, y: o.y, r: o.r + 6, color: '#ff8ad0' });
      }
      return true;
    }
    if (sp.kind === 'dice') {
      // Ted's dice: thrown at the monsters, they land a moment later and the roll decides what happens there.
      const rng = g.rng;
      const roll = (): number => 1 + Math.floor(rng() * 6);
      // Third Die: roll three and keep the best two.
      const rolled = [roll(), roll(), ...(t?.threeDice ? [roll()] : [])].sort((p, q) => q - p);
      const faces: [number, number] = [rolled[0], rolled[1]];
      // Loaded dice: his crit chance can re-roll the lower die (keeping the better of the two).
      if (rng() < g.critChanceOf(by)) {
        const lo = faces[0] <= faces[1] ? 0 : 1;
        faces[lo] = Math.max(faces[lo], roll());
      }
      const land = Math.min(hyp(target.x - x, target.y - y), range);
      const ang = a + (rng() - 0.5) * 0.4;
      this.dice.push({
        by,
        special: sp,
        x0: x,
        y0: y,
        x1: x + Math.cos(ang) * land,
        y1: y + Math.sin(ang) * land,
        faces,
        turns: [Math.floor(rng() * 4), Math.floor(rng() * 4)],
        age: 0,
        landed: false,
        radius,
        dmg,
        only,
        id: this.nextId++,
      });
      return true;
    }
    if (sp.summon) {
      // Creatures that hunt for a while (two of Deku's spirit wolves or Theon's puppets for 6s; Azir's skeletal
      // legion, nine for 10s), each biting 1.5 times a second for the special's damage (their "radius" skills make
      // them fiercer).
      const mult = dmg * g.summonFerocity(by);
      // Moonlit Pack, Strings of Fate: they stay longer; Pack Leader, Understudy, Swelling Ranks: more of them;
      // Wild Hunt, Theater of Puppets: every third call a big one too; Lich King: a Death Knight with every legion.
      const life = (sp.summon.life ?? 6) * g.summonDurationMult(by) * (1 + (t?.summonLife ?? 0));
      const count = (sp.summon.count ?? 2) + Math.round(t?.extra ?? 0);
      const call = (this.calls.get(by) ?? 0) + 1;
      this.calls.set(by, call);
      const big = (t?.deathKnight ?? 0) > 0 || ((t?.dire ?? 0) > 0 && call % 3 === 0);
      for (let i = 0; i < count + (big ? 1 : 0); i++) {
        const at = count === 2 && i < 2 ? (i === 0 ? Math.PI : 0) : (i / count) * Math.PI * 2;
        const r = i >= count ? 0 : count === 2 ? 18 : 30;
        this.summons.push({ who: by, type: sp.summon.type, x: x + Math.cos(at) * r, y: y + Math.sin(at) * r, life, maxLife: life, bite: 0, look: sp.summon.look, dash: 0, dashHit: false, own: { bites: 1.5, speed: sp.summon.look === 'wolf' ? 200 : 170, mult, crowd: sp.crowd }, ...(i >= count ? { big: true } : {}) });
      }
      this.events.push({ type: 'nova', x, y, r: count > 2 ? 44 : 30, color: sp.summon.look === 'wolf' ? '#8fdc7a' : sp.summon.look === 'skeleton' ? '#7fd8e0' : '#d8a878' });
    } else if (sp.kind === 'potion') {
      const d = hyp(target.x - x, target.y - y);
      this.shoot(by, 'potion', x, y, a, 300, d, { radius, dmg, tx: target.x, ty: target.y, special: true, dtype: only, ticks: sp.ticks });
    } else this.shoot(by, 'fireball', x, y, a, 380, range, { radius, dmg, special: true, dtype: only });
    return true;
  }

  /**
   * Thomas's Recall: a tome opens somewhere on the field, and a moment later another Hunter's special bursts from
   * it. Mostly the special of a Hunter fighting here; now and then that of any other Hunter you've recruited.
   */
  private recall(h: SpecialCaster): void {
    const g = this.game;
    const pick = this.recallPick(h.id);
    if (!pick) return;
    const sp = pick.special;
    // Somewhere on the field with a monster within reach of it (a punch needs one right beside it).
    let spot: { x: number; y: number } | null = null;
    for (let i = 0; i < 6 && !spot; i++) {
      const x = (g.rng() * 2 - 1) * this.halfW * 0.85;
      const y = (g.rng() * 2 - 1) * this.halfH * 0.85;
      const t = this.nearest(x, y, sp.kind === 'punch' ? MAIN_RANGE * 0.6 : MAIN_RANGE);
      if (!t) continue;
      if (sp.kind === 'punch') {
        // Opens right beside it, so the blow lands.
        const a = g.rng() * Math.PI * 2;
        spot = { x: t.x + Math.cos(a) * (t.r + 20), y: t.y + Math.sin(a) * (t.r + 20) };
      } else spot = { x, y };
    }
    if (!spot) return; // nothing on the field yet: try again next moment
    h.specialCd = hunterDef(h.id).special!.cooldown * this.game.cooldownMult(h.id);
    this.tomes.push({ by: h.id, source: pick.id, special: sp, x: spot.x, y: spot.y, age: 0, cast: false });
    this.events.push({ type: 'nova', x: spot.x, y: spot.y, r: 26, color: '#c9b8ff' });
    // Double Entry: a second tome opens elsewhere, at a share of the first's strength.
    const twin = this.perk(h.id, 'twin');
    if (twin > 0 && g.rng() < twin) {
      const e2 = this.enemies[Math.floor(g.rng() * this.enemies.length)];
      if (e2 && e2.hp > 0) {
        const a2 = g.rng() * Math.PI * 2;
        const x2 = e2.x + Math.cos(a2) * 60;
        const y2 = e2.y + Math.sin(a2) * 60;
        const p2 = this.recallPick(h.id) ?? pick;
        this.tomes.push({ by: h.id, source: p2.id, special: p2.special, x: x2, y: y2, age: 0, cast: false, power: TWIN_POWER + this.perk(h.id, 'twinPower') });
        this.events.push({ type: 'nova', x: x2, y: y2, r: 26, color: '#c9b8ff' });
      }
    }
  }

  /** Which Hunter's special Thomas's tome copies (null if no recruited Hunter has an active one). */
  private recallPick(by: HunterId): { id: HunterId; special: HunterSpecial } | null {
    const g = this.game;
    const active = (id: HunterId) => id !== by && !!hunterDef(id).special && hunterDef(id).special!.kind !== 'recall';
    const here = [this.lead, ...this.helpers.map((x) => x.id)].filter((id): id is HunterId => id !== 'main' && active(id as HunterId));
    const others = HUNTERS.filter((d) => active(d.id) && g.state.hunters[d.id].recruited && !here.includes(d.id)).map((d) => d.id);
    const pool = here.length && (!others.length || g.rng() < RECALL_HERE_CHANCE) ? here : others;
    if (!pool.length) return null;
    // Bestseller: half the time, the strongest Hunter beside him.
    if (here.length && this.perk(by, 'bestseller') && g.rng() < 0.5) {
      const best = here.reduce((p, q) => (g.dpsOf(q) > g.dpsOf(p) ? q : p));
      return { id: best, special: hunterDef(best).special! };
    }
    const id = pool[Math.floor(g.rng() * pool.length)];
    return { id, special: hunterDef(id).special! };
  }

  /** A charmed monster: it goes for the nearest monster that isn't charmed and bites it, until the charm wears off. */
  private charmed(e: Enemy, speed: number, dt: number): void {
    const c = e.charm!;
    c.left -= dt;
    if (c.left <= 0) {
      e.charm = undefined;
      if (c.hb && e.hp > 0) {
        this.events.push({ type: 'nova', x: e.x, y: e.y, r: e.r + 40, color: '#ff8ad0' });
        for (const o of [...this.enemies]) if (o !== e && o.hp > 0 && hyp(o.x - e.x, o.y - e.y) <= e.r + o.r + 40) this.damage(o, e.maxHp * c.hb, false, 0, 0, c.by, 'physical');
      }
      return;
    }
    let t: Enemy | null = null;
    let best = Infinity;
    for (const o of this.enemies) {
      if (o === e || o.hp <= 0 || o.charm) continue;
      const d = (o.x - e.x) ** 2 + (o.y - e.y) ** 2;
      if (d < best) {
        best = d;
        t = o;
      }
    }
    c.bite = Math.max(0, c.bite - dt);
    if (!t) return;
    const dx = t.x - e.x;
    const dy = t.y - e.y;
    const d = hyp(dx, dy) || 1;
    const reach = e.r + t.r + 2;
    if (d > reach) {
      const step = Math.min(speed * 1.2 * dt, d - reach);
      e.x += (dx / d) * step + e.kx * dt;
      e.y += (dy / d) * step + e.ky * dt;
    } else if (c.bite <= 0) {
      c.bite = CHARM_BITE;
      this.damage(t, e.maxHp * c.frac, false, dx / d, dy / d, c.by, 'physical');
    }
  }

  /**
   * Ted's dice: once they land, the roll plays out where they lie. 2 (snake eyes) fizzles and dazes the thrower;
   * 3-4 hits one monster; 5-9 a blast; 10-11 a bigger blast; 12 (double 6s) the whole field. Other doubles hit
   * twice as hard. Damage grows with the total (7 is par).
   */
  private runDice(dt: number): void {
    if (!this.dice.length) return;
    for (const d of this.dice) {
      d.age += dt;
      if (d.landed || d.age < DICE_FLIGHT) continue;
      d.landed = true;
      const [a, b] = d.faces;
      const total = a + b;
      const doubles = a === b && total !== 2 && total !== 12;
      const mult = d.dmg * (total / 7) * (doubles ? 2 : 1);
      const { x1: x, y1: y } = d;
      const hit = (o: Enemy, m: number) => this.hitWith(d.by, o, m, x, y, undefined, undefined, true, true, d.only);
      if (total === 2) {
        this.say(x, y, txt('field.runDice.snakeEyes'), '#b8b8c8', 12);
        const who = d.by;
        const caster = who === this.lead ? this : this.helpers.find((h) => h.id === who);
        // Dazed, as if knocked out briefly (not through immunity: it's his own bad luck). Poker Face: not him.
        if (caster && caster.stun <= 0 && !this.perk(who, 'noDaze')) {
          caster.stun = SNAKE_EYES_DAZE;
          caster.stunTotal = SNAKE_EYES_DAZE;
        }
        continue;
      }
      if (total === 12) {
        this.say(x, y, txt('field.runDice.jackpot'), '#ffd84a', 16);
        this.events.push({ type: 'explode', x, y, r: d.radius * 2.5, color: '#ffd84a' });
        for (const o of [...this.enemies]) if (o.hp > 0) hit(o, d.dmg * 3);
        continue;
      }
      this.say(x, y, doubles ? `${txt('field.runDice.doubles', { total })}` : `${total}!`, total >= 10 ? '#ffd84a' : '#f4f4f4', total >= 10 || doubles ? 13 : 11);
      if (doubles) {
        // Hot Hand: doubles bring the next throw closer; High Roller: any doubles hit the whole field.
        const hot = this.perk(d.by, 'hotHand');
        const c = this.casterOf(d.by);
        if (hot && c) c.specialCd = Math.max(0, c.specialCd - hot);
        if (this.perk(d.by, 'allDoubles')) {
          this.events.push({ type: 'explode', x, y, r: d.radius * 2.5, color: '#ffd84a' });
          for (const o of [...this.enemies]) if (o.hp > 0) hit(o, mult);
          continue;
        }
      }
      if (total <= 4) {
        const t = this.nearest(x, y, d.radius * 1.5);
        if (t) hit(t, mult);
        this.events.push({ type: 'blast', x, y, color: '#f4f4f4' });
        continue;
      }
      const r = total >= 10 ? d.radius * 1.6 : d.radius;
      this.events.push({ type: total >= 10 ? 'explode' : 'nova', x, y, r, color: total >= 10 ? '#ffb040' : '#f0e6c8' });
      for (const o of [...this.enemies]) if (o.hp > 0 && hyp(o.x - x, o.y - y) <= r + o.r) hit(o, mult);
    }
    this.dice = this.dice.filter((d) => d.age < DICE_FLIGHT + DICE_REST);
  }

  private say(x: number, y: number, text: string, color: string, size: number): void {
    this.events.push({ type: 'say', x, y, text, color, size });
  }

  /** Thomas's open tomes: each casts its copied special once it has opened, then fades. */
  private runTomes(dt: number): void {
    if (!this.tomes.length) return;
    const g = this.game;
    for (const t of this.tomes) {
      t.age += dt;
      if (t.cast || t.age < TOME_OPEN) continue;
      const on = t.by === this.lead || this.helpers.some((x) => x.id === t.by);
      if (!on) {
        t.age = TOME_LIFE;
        continue;
      }
      const range = Math.max(g.shooterRange(t.by), MAIN_RANGE);
      const target = this.nearest(t.x, t.y, range);
      if (!target) {
        if (t.age > TOME_LIFE - 0.2) t.cast = true; // nothing came near: it closes unused
        continue;
      }
      // The copy: the special's own shape and power, driven by Thomas's damage, attack speed (its size) and skills.
      const radius = t.special.radius * g.radiusMult(t.by);
      const dmg = t.special.damage * g.specialDamageMult(t.by) * (t.power ?? 1);
      const only = t.special.summon ? undefined : t.special.damageType;
      // Great Library: the copy comes with its own Hunter's skills (their capstone, their second cast...).
      const pk = this.perk(t.by, 'greatLibrary') ? t.source : t.by;
      const cast = this.castSpecial(t.by, t.special, t.x, t.y, target, range, radius, dmg, only, pk);
      if (cast && pk !== t.by) this.castTwins(t.by, t.special, t.x, t.y, target, range, radius, dmg, only, pk);
      // Margin Notes: what it struck takes more from everyone for a while.
      const notes = this.perk(t.by, 'marginNotes');
      if (cast && notes) for (const o of this.enemies) if (o.hp > 0 && hyp(o.x - target.x, o.y - target.y) <= radius + o.r) this.markFor(o, notes, VULN_TIME);
      t.cast = cast || t.age > TOME_LIFE - 0.2;
    }
    this.tomes = this.tomes.filter((t) => t.age < TOME_LIFE);
  }

  // ---- Cooldowns (for the battlefield's cooldown icons) ----

  /**
   * Every ability on the field that recharges, with how far along it is: Guild Hunters' specials (Andrejz's
   * potions, Glimmer's fireballs). Weapons waiting (guns reloading, staffs recharging, tomes summoning) show
   * text over the Hunter instead (see weaponStatus).
   */
  /** Ba'al's attacks per sound wave (Resonance: fewer). */
  private songEvery(who: Shooter): number {
    return Math.max(2, (who === 'main' ? 0 : (hunterDef(who).songWave?.every ?? 0)) - Math.round(this.perk(who, 'songEvery')));
  }

  /** Lance's attacks per holy spear (Spear of Dawn: fewer). */
  private spearEvery(who: Shooter): number {
    return Math.max(2, (who === 'main' ? 0 : (hunterDef(who).holySpear?.every ?? 0)) - Math.round(this.perk(who, 'spearEvery')));
  }

  /**
   * Abilities that go off every few attacks (Ba'al's sound wave, Lance's holy spear), as cooldown icons that fill a
   * step with each attack, and show full when it goes off until the next attack.
   */
  private counterCooldowns(who: HunterId, out: CooldownView[]): void {
    const def = hunterDef(who);
    const step = (key: string, count: number, every: number) => (this.countFired.has(`${who}:${key}`) ? 1 : count / every);
    if (def.songWave)
      out.push({ key: `song:${who}`, icon: '🎵', name: `${txt('field.counterCooldowns.sSoundWave', { name: def.name })}`, art: COUNTER_ART.song, tint: { hunter: who }, progress: step('song', this.songCount.get(who) ?? 0, this.songEvery(who)) });
    if (def.holySpear)
      out.push({ key: `spear:${who}`, icon: '🔱', name: `${txt('field.counterCooldowns.sHolySpear', { name: def.name })}`, art: COUNTER_ART.spear, tint: 'radiant', progress: step('spear', this.spearCount.get(who) ?? 0, this.spearEvery(who)) });
  }

  cooldowns(): CooldownView[] {
    const out: CooldownView[] = [];
    // Items' own abilities (not the weapon's basic cooldown): e.g. the Wolf Spirit tome's lunge.
    const w = this.weaponDef(this.lead);
    const dash = w?.summon?.dash;
    if (w && dash && this.game.weaponClassOf(this.lead)?.summon)
      out.push({ key: `item:${w.id}`, icon: w.icon, name: w.name, art: DASH_ART, tint: w.damageType ?? 'physical', progress: 1 - this.dashCd / (dash.cooldown * this.game.cooldownMult(this.lead)) });
    // Flame Burst's ignite and Melting Miasma's puddle (your tap ability: not while another area is observed).
    if (this.lead !== 'main') {
      // A Guild Hunter in the middle: their special and Bone Wall, as beside you.
      const def = hunterDef(this.lead);
      const sp = def.special;
      if (sp) out.push({ key: this.lead, icon: def.icon, name: def.name, tint: specialTint(this.lead, sp), progress: 1 - Math.max(0, this.leadCaster.specialCd) / (sp.cooldown * this.game.cooldownMult(this.lead)) });
      this.counterCooldowns(this.lead, out);
      const wall = def.wall;
      if (wall) out.push({ key: `wall:${this.lead}`, icon: '🦴', name: `${def.name}'s ${wall.name}`, art: WALL_ART, tint: 'physical', progress: 1 - this.leadWallCd / wall.cooldown });
    } else if (this.game.tapAbility === 'flame') out.push({ key: 'tap:flame', icon: '🔥', name: txt('field.cooldowns.flameBurst'), art: TAP_ART.flame, tint: 'fire', progress: 1 - this.flameCd / (FLAME_BURST_COOLDOWN * this.game.cooldownMult('main')) });
    else if (this.game.tapAbility === 'frost') out.push({ key: 'tap:frost', icon: '❄️', name: txt('field.cooldowns.frostNova'), art: TAP_ART.frost, tint: 'frost', progress: 1 - this.frostCd / (FROST_NOVA.cooldown * this.game.cooldownMult('main')) });
    else if (this.game.tapAbility === 'miasma') out.push({ key: 'tap:miasma', icon: '🧪', name: txt('field.cooldowns.meltingMiasma'), art: TAP_ART.miasma, tint: 'acid', progress: 1 - this.miasmaCd / (MIASMA_PUDDLE.cooldown * this.game.cooldownMult('main')) });
    else if (this.game.tapAbility) {
      const t = tapAbilityDef(this.game.tapAbility);
      if (t.cooldown) out.push({ key: `tap:${t.id}`, icon: t.icon, name: t.name, art: TAP_ART[t.id], tint: t.damageType, progress: 1 - this.tapCd / (t.cooldown * this.game.cooldownMult('main')) });
    }
    // Divine abilities: tap one to hold it (it then waits for a tap once ready), or to let it go again.
    for (const who of [this.lead, ...this.helpers.map((h) => h.id)])
      for (const d of this.game.divinesOf(who)) {
        const held = this.game.divineHeld(d.uid);
        const owner = who === 'main' ? '' : `${hunterDef(who as HunterId).name}'s `;
        out.push({ key: `divine:${d.uid}`, icon: d.dv.icon, name: `${txt('field.cooldowns.divine', { owner, name: d.dv.name, held: held ? txt('field.cooldowns.autoUseOffTap') : txt('field.cooldowns.goesOffByItself') })}`, tint: { hunter: who }, progress: 1 - this.game.divineCd(d.uid) / this.game.divineCooldown(d.uid), divine: d.uid, held });
      }
    for (const who of [this.lead, ...this.helpers.map((h) => h.id)]) {
      for (const { uid, def, effect } of this.game.gearEffects(who)) {
        const cd = effectCooldown(effect);
        if (cd === null) continue;
        const left = this.gearCd.get(`${who}:${uid}`) ?? 0;
        const look = gearCooldownArt(effect, who) ?? { art: undefined, tint: { hunter: who } };
        out.push({ key: `gear:${who}:${uid}`, icon: def.icon, name: who === 'main' ? def.name : `${hunterDef(who as HunterId).name}'s ${def.name}`, ...look, progress: 1 - Math.max(0, left) / (cd * this.game.cooldownMult(who)) });
      }
    }
    for (const h of this.helpers) {
      const hw = this.weaponDef(h.id);
      const hd = hw?.summon?.dash;
      if (hw && hd && this.game.weaponClassOf(h.id)?.summon)
        out.push({ key: `item:${h.id}:${hw.id}`, icon: hw.icon, name: `${hunterDef(h.id).name}'s ${hw.name}`, art: DASH_ART, tint: hw.damageType ?? 'physical', progress: 1 - h.dashCd / (hd.cooldown * this.game.cooldownMult(h.id)) });
      const def = hunterDef(h.id);
      const sp = def.special;
      if (sp) out.push({ key: h.id, icon: def.icon, name: def.name, tint: specialTint(h.id, sp), progress: 1 - Math.max(0, h.specialCd) / (sp.cooldown * this.game.cooldownMult(h.id)) });
      this.counterCooldowns(h.id, out);
      // Gideon's Bone Wall has its own cooldown (it rises when he's stunned).
      const wall = def.wall;
      if (wall) out.push({ key: `wall:${h.id}`, icon: '🦴', name: `${def.name}'s ${wall.name}`, art: WALL_ART, tint: 'physical', progress: 1 - h.wallCd / wall.cooldown });
    }
    return out;
  }

  /** How far along a Hunter's gun reload is (0..1), or null when they aren't reloading a gun. */
  reloadProgress(who: Shooter): number | null {
    const st = this.weaponStatus(who);
    return st?.text === 'RELOADING!' ? st.progress : null;
  }

  /**
   * What a Hunter's weapon is waiting on, for the text over them, and how far along it is (0..1): a gun
   * "RELOADING!", a staff "RECHARGING!" its spell, or your tome "SUMMONING!" its next creature. Null otherwise.
   */
  weaponStatus(who: Shooter): { text: string; progress: number } | null {
    const gun = who === this.lead ? this.gunState : this.helpers.find((h) => h.id === who)?.gun;
    const cls = this.game.weaponClassOf(who);
    if (!gun || !cls) return null;
    if (cls.summon) {
      const h = who === this.lead ? null : this.helpers.find((x) => x.id === who);
      const acc = h ? h.fireAcc : this.fireAcc;
      const stunned = h ? h.stun > 0 : this.stunned;
      return acc < 1 && !stunned ? { text: txt('field.weaponStatus.summoning'), progress: Math.max(0, acc) } : null;
    }
    if (!cls.mag || gun.reload <= 0 || !gun.total) return null;
    return { text: cls.spell ? txt('field.weaponStatus.recharging') : txt('field.weaponStatus.reloading'), progress: 1 - gun.reload / gun.total };
  }

  // ---- Attacks ----

  /**
   * Keeps a gun's magazine up to date (a new weapon starts full) and runs down its reload. Returns whether it
   * can fire now. Weapons without a magazine always can.
   */
  private gunReady(gun: GunState, cls: WeaponClassDef | null, dt: number, who?: Shooter): boolean {
    const id = cls?.mag ? cls.name : null;
    // Extended Mag: more rounds in each magazine.
    const mag = (cls?.mag ?? 0) + (who && cls?.mag ? Math.round(this.perk(who, 'mag')) : 0);
    if (gun.cls !== id) Object.assign(gun, { cls: id, ammo: mag, reload: 0 });
    if (!cls?.mag) return true;
    if (gun.reload > 0) {
      gun.reload -= dt;
      if (gun.reload > 0) return false;
      gun.ammo = mag;
      gun.steady = 0;
    }
    gun.steady = (gun.steady ?? 0) + dt;
    return true;
  }

  /** Uses a round; when the magazine runs dry, starts the reload (the class's `reload` shots' worth of time). Returns true if it just emptied. */
  private spendShot(gun: GunState, cls: WeaponClassDef | null, rate: number, who?: Shooter): boolean {
    if (!cls?.mag) return false;
    if (--gun.ammo > 0) return false;
    // Speed Loader, Quick Swap: quicker reloads.
    gun.reload = ((cls.reload ?? 0) / Math.max(rate, 1e-6)) * Math.max(0.3, 1 - (who ? this.perk(who, 'reload') : 0));
    gun.total = gun.reload;
    gun.steady = 0;
    return true;
  }

  /** Fires a projectile. Damage is priced on hit, per target. */
  private shoot(
    shooter: Shooter,
    kind: BulletKind,
    ox: number,
    oy: number,
    angle: number,
    speed: number,
    range: number,
    o: { pierce?: number; dmg?: number; radius?: number; bounces?: number; slow?: number; tx?: number; ty?: number; mode?: GearMode; special?: boolean; followThrough?: number; volley?: number; stack?: number; bleed?: boolean; dtype?: DamageType; ticks?: number; cast?: SpellCast; k?: number; size?: number; blast?: { r: number; k: number }; elem?: number; arts?: ShotArts; critBonus?: number; flurry?: number },
  ): Bullet | undefined {
    // The Frost Gargoyle's Wing Gust: nothing gets off the ground for a moment (so there's no shot to return).
    if (this.gust > 0) return undefined;
    const g = this.game;
    // Stone magic (a Physical magic weapon) hurls rocks instead of sparks.
    if (kind === 'spark' && !o.special && !o.cast && g.damageTypeOf(shooter, o.mode) === 'physical' && g.weaponItem(shooter, o.mode)) kind = 'rock';
    // A weapon firing one type per projectile hands them out in turn.
    const types = !o.special && !o.cast && g.perShotOf(shooter, o.mode) ? g.damageTypesOf(shooter, o.mode) : null;
    // An Elemental Arrow carries its bow's element (for its colour, and for its burst).
    let dtype: DamageType | undefined = o.dtype ?? (o.elem ? g.damageTypeOf(shooter, o.mode) : undefined);
    if (types) {
      const turn = this.typeTurn.get(shooter) ?? 0;
      this.typeTurn.set(shooter, turn + 1);
      dtype = types[turn % types.length];
    }
    // A ranged or magic weapon's own shots (not a special's, a spell's or a melee weapon's) splash, more the
    // further the weapon reaches.
    const shot = SHOT_KINDS.has(kind) && !o.special && !o.cast && this.weaponDef(shooter)?.kind !== 'melee';
    const splash = shot ? (SHOT_SPLASH.gap * g.shooterRange(shooter, o.mode)) / MAIN_RANGE : undefined;
    const art = kind === 'spark' || kind === 'rock' || kind === 'spell' ? (dtype ?? g.damageTypeOf(shooter, o.mode)) : undefined;
    // No room for more of its kind (EFFECT_CAP): its hit goes to the next one there's room for.
    const like = `${shooter} ${kind} ${o.mode ?? ''} ${o.special ? 'special' : ''} ${o.flurry === undefined ? '' : 'flurry'} ${o.cast ? castKind(o.cast) : (o.dtype ?? '')}`;
    const worth = this.boost * (o.cast ? (o.k ?? 1) * castWorth(o.cast) : (o.dmg ?? 1));
    let same = 0;
    for (const b of this.bullets) if (b.like === like) same++;
    if (same >= EFFECT_CAP.shots.each || (same && this.bullets.length >= EFFECT_CAP.shots.all)) {
      this.heldShots.set(like, (this.heldShots.get(like) ?? 0) + worth);
      return undefined;
    }
    const strong = worth > 0 ? 1 + (this.heldShots.get(like) ?? 0) / worth : 1;
    if (strong > 1) this.heldShots.delete(like);
    // Swap Shot: this one always crits and pierces everything.
    const swap = this.swapFor === shooter;
    if (swap) this.swapFor = null;
    const b: Bullet = {
      ...(art ? { art } : {}),
      ...(this.boost !== 1 ? { boost: this.boost } : {}),
      ...(strong > 1 ? { strong } : {}),
      ...(this.rallyGlow ? { rally: true } : {}),
      ...(this.curAtk ? { atk: this.curAtk } : {}),
      like,
      splash,
      orb: shot && !!this.game.weaponClassOf(shooter, o.mode)?.orb,
      shooter,
      kind,
      x: ox + Math.cos(angle) * PLAYER_RADIUS,
      y: oy + Math.sin(angle) * PLAYER_RADIUS,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      crit: swap || g.rng() < g.critChanceOf(shooter) + (o.critBonus ?? 0),
      pierce: swap ? Infinity : (o.pierce ?? 0),
      life: Math.max(0.05, (range + 20) / speed),
      hits: [],
      dmg: o.dmg ?? 1,
      radius: o.radius,
      bounces: o.bounces,
      slow: o.slow,
      tx: o.tx,
      ty: o.ty,
      special: o.special,
      bleed: o.bleed,
      mode: o.mode,
      followThrough: o.followThrough,
      volley: o.volley,
      stack: o.stack,
      dtype,
      ticks: o.ticks,
      cast: o.cast,
      k: o.k,
      size: o.size,
      blast: o.blast,
      elem: o.elem,
      arts: o.arts,
      flurry: o.flurry,
    };
    this.bullets.push(b);
    return b;
  }

  /** A melee art going off (see MeleeArt): in the weapon's element, `power` × a hit. */
  private meleeArt(who: Shooter, x: number, y: number, aim: number, art: MeleeArt, power: number, cls: WeaponClassDef, mode: GearMode): void {
    const g = this.game;
    const m = mode === 'long' ? undefined : mode;
    const color = this.typeColor(who, mode);
    const reach = cls.reach ?? 80;
    switch (art) {
      case 'wave':
        // A crescent of the sword's element flying out through everything in its path.
        this.shoot(who, 'slash', x, y, aim, MELEE_ARTS.waveSpeed, reach * MELEE_ARTS.waveReach, { pierce: Infinity, dmg: power, size: reach * MELEE_ARTS.waveSize * g.radiusMult(who), mode: m });
        break;
      case 'spear':
        // A giant phantom spear stabbing out twice as far and wide.
        this.strikeLine(who, x, y, aim, reach * MELEE_ARTS.spearReach, (cls.width ?? 24) * MELEE_ARTS.spearWidth, Infinity, power, color, (cls.width ?? 24) * MELEE_ARTS.spearWidth, cls.knock ?? 0);
        this.events.push({ type: 'phantom', weapon: 'spear', x, y, a: aim, r: reach * MELEE_ARTS.spearReach, arc: 0, color });
        break;
      case 'glaive':
        this.strikeArc(who, x, y, aim, reach * MELEE_ARTS.glaiveReach, cls.arc ?? 3, power, cls.knock ?? 0, true, color);
        this.events.push({ type: 'phantom', weapon: 'glaive', x, y, a: aim, r: reach * MELEE_ARTS.glaiveReach, arc: cls.arc ?? 3, color });
        break;
      case 'phantomSword':
        // A giant phantom blade cleaving a wide arc, much further out than the sword reaches.
        this.strikeArc(who, x, y, aim, reach * MELEE_ARTS.phantomSwordReach, MELEE_ARTS.phantomSwordArc, power, cls.knock ?? 0, true, color);
        this.events.push({ type: 'phantom', weapon: 'sword', x, y, a: aim, r: reach * MELEE_ARTS.phantomSwordReach, arc: MELEE_ARTS.phantomSwordArc, color });
        break;
      case 'phantomHammer': {
        // A giant phantom hammer slamming down out in front: everything in its blast is hit and thrown far back.
        const r = reach * MELEE_ARTS.phantomHammerReach * g.slamRadiusMult(who);
        const cx = x + Math.cos(aim) * r * SLAM_OFFSET;
        const cy = y + Math.sin(aim) * r * SLAM_OFFSET;
        this.events.push({ type: 'phantom', weapon: 'hammer', x, y, a: aim, r: r * SLAM_OFFSET, arc: 0, color });
        this.events.push({ type: 'slam', x: cx, y: cy, r, color });
        const knock = (cls.knock ?? 300) * MELEE_ARTS.phantomHammerKnock;
        for (const e of [...this.enemies]) if (e.hp > 0 && hyp(e.x - cx, e.y - cy) <= r + e.r) this.meleeHit(who, e, power, x, y, knock);
        break;
      }
      case 'aftershock': {
        // A second slam a moment later, where the first landed, in the hammer's element.
        const r = reach * g.slamRadiusMult(who);
        const cx = x + Math.cos(aim) * r * SLAM_OFFSET;
        const cy = y + Math.sin(aim) * r * SLAM_OFFSET;
        this.spellHits.push({ c: { who, dtype: g.damageTypeOf(who, mode), mult: power, mode: m }, t: MELEE_ARTS.aftershockDelay, x: cx, y: cy, r, k: 1, fx: 'shock' });
        break;
      }
      case 'bigDagger':
        this.shoot(who, 'bigDagger', x, y, aim, BULLET_SPEED * 0.8, g.shooterRange(who, mode) * 1.5, { pierce: Infinity, dmg: power, size: MELEE_ARTS.bigDaggerSize, mode: m });
        break;
      case 'whirlwind': {
        // A full spin: everything all the way around is hit, and monsters further out are drawn in.
        const r = reach * MELEE_ARTS.whirlReach * g.radiusMult(who);
        for (const e of this.enemies) {
          const d = hyp(e.x - x, e.y - y);
          if (e.boss || e.hp <= 0 || d <= r || d > reach * MELEE_ARTS.pullReach * g.radiusMult(who)) continue;
          e.x += (x - e.x) * MELEE_ARTS.pull;
          e.y += (y - e.y) * MELEE_ARTS.pull;
        }
        this.strikeArc(who, x, y, aim, r, Math.PI * 2, power, 0, true, color);
        this.events.push({ type: 'wave', x, y, r, time: 0.25, color });
        break;
      }
      case 'earthshatter': {
        // The ground cracks out in a line from where the slam landed.
        const r = reach * g.slamRadiusMult(who);
        const cx = x + Math.cos(aim) * r * SLAM_OFFSET;
        const cy = y + Math.sin(aim) * r * SLAM_OFFSET;
        const len = reach * MELEE_ARTS.fissureLength;
        this.fissures.push({ who, mode: m, x1: cx, y1: cy, x2: cx + Math.cos(aim) * len, y2: cy + Math.sin(aim) * len, width: MELEE_ARTS.fissureWidth * g.radiusMult(who), life: MELEE_ARTS.fissureLife * g.lastingMult(who), tick: 0, power, color });
        break;
      }
      default:
        break; // passive arts act elsewhere (PASSIVE_ARTS)
    }
  }

  /** Bloodthirst: a kill may speed up the killer's attacks for a while, or take some time off their stun. */
  private bloodthirst(who: Shooter): void {
    const art = this.arts(who).find((a) => a.art === 'bloodthirst');
    if (!art || this.game.rng() >= art.chance) return;
    const h = who === this.lead ? null : this.helpers.find((x) => x.id === who);
    if (who !== this.lead && !h) return;
    if (h ? h.stun > 0 : this.stun > 0) {
      if (h) h.stun = Math.max(0, h.stun - MELEE_ARTS.stunCut);
      else this.stun = Math.max(0, this.stun - MELEE_ARTS.stunCut);
      return;
    }
    if (!this.frenzy.has(who)) this.say(h?.x ?? 0, (h?.y ?? 0) - 34, 'FRENZY', '#ff6a6a', 10);
    this.frenzy.set(who, MELEE_ARTS.frenzyTime);
    this.frenzyBonus.set(who, art.power);
  }

  /**
   * Ranged arts on a shot: Opening Shot (a full magazine's first round) and Closing Shot (its last) hit harder;
   * Exploding Ammo and Arrows and Elemental Arrows roll for each projectile. Returns each projectile's options.
   */
  private shotArts(who: Shooter, cls: WeaponClassDef | null, gun: GunState, mode: GearMode, dist = Infinity, range = Infinity): () => ShotOptions {
    const arts = this.arts(who, mode);
    if (!arts.length) return () => ({});
    let dmg = 1;
    let critBonus = 0;
    for (const a of arts) {
      if ((a.art === 'openingShot' && cls?.mag && gun.ammo >= cls.mag) || (a.art === 'closingShot' && cls?.mag && gun.ammo === 1)) dmg *= 1 + a.power;
      // Point Blank: the closer the monster, the harder the shot.
      else if (a.art === 'pointBlank' && Number.isFinite(dist)) dmg *= 1 + a.power * Math.max(0, 1 - dist / Math.max(1, range));
      else if (a.art === 'steadyAim') critBonus += Math.min(MELEE_ARTS.steadyCap, a.power * (gun.steady ?? 0));
    }
    const g = this.game;
    return () => {
      const o: ShotOptions = {};
      if (dmg > 1) o.dmg = dmg;
      if (critBonus > 0) o.critBonus = critBonus;
      const x: ShotArts = {};
      for (const a of arts) {
        if ((a.art === 'explodingAmmo' || a.art === 'explodingArrows') && g.rng() < a.chance) o.blast = { r: MELEE_ARTS.shotBlastRadius * g.radiusMult(who), k: a.power };
        else if (a.art === 'elementalArrows' && g.rng() < a.chance) o.elem = a.power;
        else if (a.art === 'overpenetration') x.overpen = true;
        else if (a.art === 'ricochet' && g.rng() < a.chance) x.ricochet = true;
        else if (a.art === 'suppressing' && g.rng() < a.chance) x.slowHit = a.power;
        else if (a.art === 'arrowRain' && g.rng() < a.chance) x.rain = a.power;
        else if (a.art === 'huntersMark' && g.rng() < a.chance) x.mark = a.power;
        else if (a.art === 'pinningBolt' && g.rng() < a.chance) x.pin = a.power;
        else if (a.art === 'harpoon' && g.rng() < a.chance) x.harpoon = true;
      }
      if (Object.keys(x).length) o.arts = x;
      return o;
    };
  }

  /** Arts that loose extra shots: Fan the Hammer (the rest of the magazine at once) and Double Nock (an arrow at another monster). */
  private extraShots(who: Shooter, x: number, y: number, aim: number, target: Enemy, cls: WeaponClassDef, gun: GunState, range: number, mode: GearMode, opts: () => ShotOptions): void {
    const g = this.game;
    const m = mode === 'long' ? undefined : mode;
    for (const a of this.arts(who, mode)) {
      if (a.art === 'fanHammer' && cls.mag && gun.ammo > 1 && g.rng() < a.chance) {
        // The rest of the magazine, all at once, sprayed around the aim; the reload follows.
        for (let i = 1; i < gun.ammo; i++) this.shoot(who, cls.projectile ?? 'bolt', x, y, aim + (g.rng() - 0.5) * MELEE_ARTS.fanSpread, BULLET_SPEED, range, { pierce: g.pierceOf(who, mode), mode: m, ...opts() });
        gun.ammo = 1;
        this.say(x, y - 34, txt('field.extraShots.fan'), '#ffe9a0', 10);
      } else if (a.art === 'doubleNock' && g.rng() < a.chance) {
        const other = this.nearest(x, y, range, [target.id]);
        if (other) this.shoot(who, cls.projectile ?? 'bolt', x, y, Math.atan2(other.y - y, other.x - x), BULLET_SPEED, range, { pierce: g.pierceOf(who, mode), mode: m, ...opts() });
      }
    }
  }

  /** Ranged arts a projectile carries, when it hits. */
  private shotArtsHit(b: Bullet, e: Enemy): void {
    const a = b.arts!;
    if (a.slowHit && !e.boss) e.slow = Math.max(e.slow ?? 0, a.slowHit);
    if (a.mark) {
      e.mark = { left: MELEE_ARTS.markTime, bonus: Math.max(e.mark?.bonus ?? 0, a.mark) };
      this.events.push({ type: 'nova', x: e.x, y: e.y, r: e.r + 8, color: '#ff5a5a' });
    }
    if (e.hp <= 0 || e.boss) {
      if (a.rain) this.arrowRain(b, e, a.rain);
      return;
    }
    if (a.pin) {
      e.held = Math.max(e.held ?? 0, a.pin);
      this.events.push({ type: 'spell', fx: 'spike', x: e.x, y: e.y, r: e.r, color: '#c8b48a' });
    }
    if (a.harpoon) {
      // Dragged part of the way back toward whoever shot it.
      const h = b.shooter === this.lead ? { x: 0, y: 0 } : (this.helpers.find((x) => x.id === b.shooter) ?? { x: 0, y: 0 });
      const d = hyp(e.x - h.x, e.y - h.y);
      const k = Math.min(MELEE_ARTS.harpoonPull, Math.max(0, (d - e.r - 50) / Math.max(1, d)));
      this.events.push({ type: 'beam', x1: h.x, y1: h.y, x2: e.x, y2: e.y, color: '#c8b48a', width: 1.5 });
      e.x += (h.x - e.x) * k;
      e.y += (h.y - e.y) * k;
    }
    if (a.rain) this.arrowRain(b, e, a.rain);
  }

  /** Volley of Rain: arrows come down around where it hit, a moment later. */
  private arrowRain(b: Bullet, e: Enemy, k: number): void {
    const g = this.game;
    const c: SpellCast = { who: b.shooter, dtype: b.dtype ?? g.damageTypeOf(b.shooter, b.mode), mult: k, mode: b.mode };
    for (let i = 0; i < MELEE_ARTS.rainArrows; i++) {
      const a = g.rng() * Math.PI * 2;
      const d = Math.sqrt(g.rng()) * MELEE_ARTS.rainSpread;
      this.spellHits.push({ c, t: 0.3 + i * 0.07, x: e.x + Math.cos(a) * d, y: e.y + Math.sin(a) * d, r: MELEE_ARTS.rainRadius, k: 1, fx: 'arrows' });
    }
  }

  /** Elemental Arrows: an arrow charged with its element bursts with that element's effect where it hits. */
  private elementalArrow(b: Bullet, e: Enemy): void {
    const g = this.game;
    const dtype = b.dtype ?? g.damageTypeOf(b.shooter, b.mode);
    const c: SpellCast = { who: b.shooter, dtype, mult: b.elem!, mode: b.mode };
    const area = g.radiusMult(b.shooter);
    const color = DAMAGE_TYPES[dtype].color;
    const aim = Math.atan2(b.vy, b.vx);
    const around = (r: number, k: number) => {
      for (const o of [...this.enemies]) if (o.hp > 0 && hyp(o.x - e.x, o.y - e.y) <= r + o.r) this.spellHit(c, o, k, e.x, e.y);
    };
    switch (dtype) {
      case 'fire':
        this.events.push({ type: 'explode', x: e.x, y: e.y, r: 45 * area, color });
        around(45 * area, 1);
        break;
      case 'frost':
        // Shatters into shards flying on past it.
        for (const da of [-0.4, 0, 0.4]) this.shoot(b.shooter, 'spell', e.x, e.y, aim + da, BULLET_SPEED, 120, { dtype, cast: c, k: 0.5, mode: b.mode });
        break;
      case 'acid':
        this.puddles.push({ shooter: b.shooter, x: e.x, y: e.y, r: 40 * area, life: 4 * PUDDLE_TICK * this.game.lastingMult(b.shooter), tick: 0, dmg: 0, dtype, cast: c, k: 0.3 });
        break;
      case 'poison':
        this.infect(e, c, this.spellAmount(c, e));
        break;
      case 'lightning': {
        const struck = [e.id];
        let from: Enemy = e;
        for (let i = 0; i < 3; i++) {
          const next = this.nearest(from.x, from.y, 120 * area, struck);
          if (!next) break;
          this.events.push({ type: 'beam', x1: from.x, y1: from.y, x2: next.x, y2: next.y, color, width: 2.5, zigzag: true });
          struck.push(next.id);
          this.spellHit(c, next, 0.8, from.x, from.y);
          from = next;
        }
        break;
      }
      case 'radiant':
        this.events.push({ type: 'explode', x: e.x, y: e.y, r: 50 * area, color });
        around(50 * area, 0.8);
        break;
      case 'arcane':
        // Splits into two bolts that pierce everything on past it.
        for (const da of [-0.3, 0.3]) this.shoot(b.shooter, 'spell', e.x, e.y, aim + da, BULLET_SPEED, 400, { pierce: Infinity, dtype, cast: c, k: 0.6, mode: b.mode });
        break;
      case 'decay':
        this.zones.push({ kind: 'raiseDead', c, x: e.x, y: e.y, r: 50 * area, vx: 0, vy: 0, life: 3 * this.game.lastingMult(c.who), max: 3 * this.game.lastingMult(c.who), tick: 0, k: 0.1, touched: new Map() });
        break;
      case 'void':
        this.zones.push({ kind: 'gravityAnchor', c, x: e.x, y: e.y, r: 70 * area, vx: 0, vy: 0, life: 1.5 * this.game.lastingMult(c.who), max: 1.5 * this.game.lastingMult(c.who), tick: 0, k: 0.1, touched: new Map() });
        break;
      default:
        // Physical: barbed, it leaves two more bleeds.
        this.bleed(e, b.shooter, b.elem!);
        this.bleed(e, b.shooter, b.elem!);
    }
  }

  /** An Artifact's or Exalted piece's unique effect (UNIQUE_EFFECTS). Returns false when there's nothing to use it on. */
  private unique(who: Shooter, x: number, y: number, id: UniqueId, base: number): boolean {
    const g = this.game;
    const live = this.enemies.filter((e) => e.hp > 0 && !e.fleeing);
    if (!live.length) return false;
    const target = this.nearest(x, y, 2000) ?? live[0];
    const any = () => live[Math.floor(g.rng() * live.length)];
    const ids = Object.keys(SPELLS) as SpellId[];
    switch (id) {
      case 'stormcaller':
        this.castSpell(who, x, y, 'thunderstorm', target, { base });
        break;
      case 'spellweaver':
        this.castSpell(who, x, y, ids[Math.floor(g.rng() * ids.length)], target, { base });
        break;
      case 'gravewarden':
        this.castSpell(who, x, y, 'raiseDead', target, { base });
        break;
      case 'meteorCaller':
        this.castSpell(who, x, y, 'fireball', target, { base });
        this.castSpell(who, x, y, 'rockfall', target, { base });
        break;
      case 'eyeOfFlame': {
        // An eye opens somewhere toward the edge of the field, looks at a monster, and fires a beam through every
        // monster on that line, out past the far side.
        const e = any();
        let ex = 0;
        let ey = 0;
        for (let i = 0; i < 6; i++) {
          ex = (g.rng() * 2 - 1) * this.halfW * 0.85;
          ey = (g.rng() * 2 - 1) * this.halfH * 0.85;
          if (hyp(ex - e.x, ey - e.y) > 120) break;
        }
        const a = Math.atan2(e.y - ey, e.x - ex);
        const len = hyp(this.halfW, this.halfH) * 2;
        this.events.push({ type: 'spell', fx: 'eye', x: ex, y: ey, r: 26, a, color: DAMAGE_TYPES.fire.color });
        this.spellHits.push({ c: { who, dtype: 'fire', base }, t: EYE_OF_FLAME.delay, x: ex, y: ey, r: 0, k: EYE_OF_FLAME.k, beam: { a, len, w: EYE_OF_FLAME.width * g.radiusMult(who) } });
        break;
      }
      case 'cataclysm':
        // One spell of every element at once, each at a monster of its own.
        this.events.push({ type: 'nova', x, y, r: 120, color: '#ffffff' });
        for (const t of Object.keys(TYPE_SPELLS) as DamageType[]) {
          const spells = TYPE_SPELLS[t];
          if (spells.length) this.castSpell(who, x, y, spells[Math.floor(g.rng() * spells.length)], any(), { base });
        }
        break;
      case 'meteorStorm': {
        // Meteors crash down all over the field, a moment apart.
        const c: SpellCast = { who, dtype: 'fire', base };
        for (let i = 0; i < 14; i++) {
          const e = i % 2 ? any() : null;
          const px = e ? e.x : (g.rng() * 2 - 1) * this.halfW * 0.9;
          const py = e ? e.y : (g.rng() * 2 - 1) * this.halfH * 0.9;
          this.spellHits.push({ c, t: i * 0.12, x: px, y: py, r: 45 * g.radiusMult(who), k: 1, fx: 'rock' });
        }
        break;
      }
      case 'singularity': {
        // A vast well at the heart of the crowd.
        const cx = live.reduce((a, e) => a + e.x, 0) / live.length;
        const cy = live.reduce((a, e) => a + e.y, 0) / live.length;
        const r = 260 * g.radiusMult(who);
        this.zones.push({ kind: 'gravityAnchor', c: { who, dtype: 'void', base }, x: cx, y: cy, r, vx: 0, vy: 0, life: 3 * this.game.lastingMult(who), max: 3 * this.game.lastingMult(who), tick: 0, k: 0.25, touched: new Map() });
        this.events.push({ type: 'spell', fx: 'anchor', x: cx, y: cy, r, color: DAMAGE_TYPES.void.color });
        break;
      }
      case 'eternalLegion':
        // Cursed ground under the whole field: everything that dies rises (it deals no damage of its own).
        this.zones.push({ kind: 'raiseDead', c: { who, dtype: 'decay', base }, x: 0, y: 0, r: hyp(this.halfW, this.halfH) * 2, vx: 0, vy: 0, life: 8 * this.game.lastingMult(who), max: 8 * this.game.lastingMult(who), tick: 0, k: 0, touched: new Map() });
        this.events.push({ type: 'nova', x, y, r: 200, color: DAMAGE_TYPES.decay.color });
        break;
    }
    return true;
  }

  /** A Hunter's melee arts (cached for the frame). */
  private arts(who: Shooter, mode: GearMode = 'long'): Array<{ art: MeleeArt; chance: number; power: number }> {
    const key = `${who}:${mode}`;
    let a = this.artCache.get(key);
    if (!a) this.artCache.set(key, (a = this.game.meleeArts(who, mode)));
    return a;
  }

  /** Bloodthirst and Quick Draw: how much faster a Hunter is attacking right now. */
  private frenzyMult(who: Shooter): number {
    const q = this.quickDraw.get(who);
    return (this.frenzy.has(who) ? 1 + (this.frenzyBonus.get(who) ?? 0) : 1) * (q ? 1 + q.stacks * q.per : 1);
  }

  /** Quick Draw: each kill stacks a little attack speed, until a few seconds pass without one. */
  private quickDrawKill(who: Shooter): void {
    const art = this.arts(who).find((a) => a.art === 'quickDraw');
    if (!art) return;
    const q = this.quickDraw.get(who);
    this.quickDraw.set(who, { stacks: Math.min(MELEE_ARTS.quickDrawMax, (q?.stacks ?? 0) + 1), left: MELEE_ARTS.quickDrawTime, per: art.power });
  }

  /** Momentum: a spear's thrust at the same monster as last time stacks; at a new one it starts over. */
  private momentumOn(who: Shooter, target: Enemy, mode: GearMode): number {
    const art = this.arts(who, mode).find((a) => a.art === 'momentum');
    if (!art) return 1;
    const m = this.momentum.get(who);
    const stacks = m && m.target === target.id ? Math.min(MELEE_ARTS.momentumMax, m.stacks + 1) : 0;
    this.momentum.set(who, { target: target.id, stacks });
    return 1 + stacks * art.chance;
  }

  /** Earthshatter's fissures hurt the monsters standing on them every tick. */
  private runFissures(dt: number): void {
    for (const f of this.fissures) {
      f.life -= dt;
      f.tick -= dt;
      if (f.tick > 0) continue;
      f.tick = MELEE_ARTS.fissureTick;
      const dx = f.x2 - f.x1;
      const dy = f.y2 - f.y1;
      const len2 = dx * dx + dy * dy || 1;
      for (const e of [...this.enemies]) {
        if (e.hp <= 0 || FLYING.has(e.type)) continue;
        const t = Math.max(0, Math.min(1, ((e.x - f.x1) * dx + (e.y - f.y1) * dy) / len2));
        if (hyp(f.x1 + dx * t - e.x, f.y1 + dy * t - e.y) <= f.width / 2 + e.r) this.hitWith(f.who, e, f.power, e.x, e.y + 20, undefined, f.mode);
      }
    }
    this.fissures = this.fissures.filter((f) => f.life > 0);
  }

  /**
   * Lance's holy spear: a great thrust of light along `a`, striking every monster on it once for a share of his hit
   * as Radiant (crits as his attacks do), each with a chance to set off Radiant's burst.
   */
  private holySpear(who: Shooter, ox: number, oy: number, a: number, sp: NonNullable<HunterDef['holySpear']>, mode: GearMode): void {
    const g = this.game;
    const len = sp.length * Math.sqrt(g.radiusMult(who));
    const cx = Math.cos(a);
    const cy = Math.sin(a);
    const color = DAMAGE_TYPES.radiant.color;
    // A broad golden glow under the spear's own thrust, so it reads as more than a weapon's stab.
    this.events.push({ type: 'beam', x1: ox, y1: oy, x2: ox + cx * len, y2: oy + cy * len, color, width: sp.width });
    this.events.push({ type: 'beam', x1: ox, y1: oy, x2: ox + cx * len, y2: oy + cy * len, color: '#fff6c2', width: sp.width * 0.8, thrust: true });
    for (const e of [...this.enemies]) {
      if (e.hp <= 0) continue;
      const t = (e.x - ox) * cx + (e.y - oy) * cy;
      const perp = Math.abs((e.x - ox) * cy - (e.y - oy) * cx);
      if (t <= 0 || t > len + e.r || perp > sp.width + e.r) continue;
      const crit = g.rng() < g.critChanceOf(who);
      const amount = g.shotDamage(who, enemyDef(e.type).archetype, mode) * sp.damage * this.typeMultOn('radiant', e) * g.typeBonus(who, 'radiant') * (crit ? g.critMultOf(who) : 1);
      this.damage(e, amount, crit, cx, cy, who, 'radiant');
      if (g.rng() < sp.proc + this.perk(who, 'judgement')) this.applyStatus(e, 'radiant', amount, who);
    }
  }

  /** Instant strike along a line (lance thrust, sniper shot): hits up to `maxHits` enemies within `width`. */
  private strikeLine(shooter: Shooter, ox: number, oy: number, a: number, len: number, width: number, maxHits: number, dmg: number, color: string, beamWidth: number, knock = 0, mode?: GearMode): void {
    const cx = Math.cos(a);
    const cy = Math.sin(a);
    const hits = this.enemies
      .filter((e) => e.hp > 0)
      .map((e) => {
        const t = (e.x - ox) * cx + (e.y - oy) * cy;
        const perp = Math.abs((e.x - ox) * cy - (e.y - oy) * cx);
        return { e, t, perp };
      })
      .filter((x) => x.t > 0 && x.t <= len + x.e.r && x.perp <= width + x.e.r)
      .sort((p, q) => p.t - q.t)
      .slice(0, maxHits);
    const end = Number.isFinite(maxHits) && hits.length ? hits[hits.length - 1].t : len;
    // Drawn as a spear's thrust.
    this.events.push({ type: 'beam', x1: ox, y1: oy, x2: ox + cx * end, y2: oy + cy * end, color, width: beamWidth, thrust: true });
    for (const { e } of hits) this.meleeHit(shooter, e, dmg, ox, oy, knock, mode);
  }

  /**
   * Dagger bursts: each stab lands in turn on its monster if it's within reach (else a dagger is thrown at it);
   * the last stab knocks it back. A burst stops if its Hunter is stunned or no longer holds a dagger.
   */
  /** Apex Hunter's follow-up strikes: the same attack again, at the same monster if it's still there. */
  private runEncores(dt: number): void {
    if (!this.encores.length) return;
    for (const c of this.encores) c.t -= dt;
    const due = this.encores.filter((c) => c.t <= 0);
    this.encores = this.encores.filter((c) => c.t > 0);
    for (const c of due) {
      const h = c.who === this.lead ? null : this.helpers.find((x) => x.id === c.who);
      if ((c.who !== this.lead && !h) || (h ? h.stun > 0 : this.stunned)) continue;
      const ox = h?.x ?? 0;
      const oy = h?.y ?? 0;
      const range = this.game.shooterRange(c.who, c.mode);
      const e = this.enemies.find((x) => x.id === c.target && x.hp > 0) ?? this.nearest(ox, oy, range);
      if (!e) continue;
      const a = Math.atan2(e.y - oy, e.x - ox);
      this.weaponAttack(c.who, ox, oy, a, e, this.game.weaponClassOf(c.who, c.mode), c.mode === 'off' ? (h ?? this.leadArms).gun3 : h ? h.gun : this.gunState, range, c.mode, true);
    }
  }

  private runStabs(dt: number): void {
    if (!this.stabs.length) return;
    for (const s of this.stabs) s.t -= dt;
    const due = this.stabs.filter((s) => s.t <= 0);
    this.stabs = this.stabs.filter((s) => s.t > 0);
    for (const s of due) {
      const h = s.who === this.lead ? null : this.helpers.find((x) => x.id === s.who);
      if (s.who !== this.lead && !h) continue;
      const cls = this.game.weaponClassOf(s.who, s.mode);
      if (cls?.attack !== 'dagger' || (h ? h.stun > 0 : this.stunned)) {
        this.stabs = this.stabs.filter((x) => x.who !== s.who || x.mode !== s.mode);
        continue;
      }
      const ox = h?.x ?? 0;
      const oy = h?.y ?? 0;
      const range = this.game.shooterRange(s.who, s.mode);
      const e = this.enemies.find((x) => x.id === s.target && x.hp > 0) ?? this.nearest(ox, oy, range);
      if (!e) continue;
      const a = Math.atan2(e.y - oy, e.x - ox);
      if (h) h.aim = a;
      else this.aim = a;
      const d = hyp(e.x - ox, e.y - oy);
      if (d <= cls.reach! + e.r) {
        this.events.push({ type: 'beam', x1: ox, y1: oy, x2: ox + Math.cos(a) * (d - e.r * 0.3), y2: oy + Math.sin(a) * (d - e.r * 0.3), color: this.typeColor(s.who, s.mode), width: 3 });
        this.meleeHit(s.who, e, 1, ox, oy, s.last ? (cls.knock ?? 0) : 0, s.mode);
      } else {
        // Blast Daggers: some thrown daggers explode where they hit.
        const blast = this.arts(s.who, s.mode).find((x) => x.art === 'blastDaggers');
        const boom = blast && this.game.rng() < blast.chance ? { r: MELEE_ARTS.blastRadius * this.game.radiusMult(s.who), k: blast.power } : undefined;
        this.shoot(s.who, 'dagger', ox, oy, a, BULLET_SPEED, range, { pierce: this.game.pierceOf(s.who, s.mode), blast: boom, mode: s.mode });
      }
    }
  }

  /** The colour of the damage a Hunter's weapon deals (its first type), for tinting its attack effects. */
  private typeColor(who: Shooter, mode: GearMode = 'long'): string {
    return DAMAGE_TYPES[this.game.damageTypeOf(who, mode)].color;
  }

  // ---- Gear abilities (accessories and rarer armor): their own base damage, the wearer's bonuses ----

  /** Is a Hunter's weapon a melee one (for melee-only gear abilities)? */
  private isMelee(who: Shooter): boolean {
    return this.weaponDef(who)?.kind === 'melee';
  }

  /** One gear-ability hit: its own base damage × the wearer's bonuses (not their weapon), and its type. */
  private abilityHit(who: Shooter, e: Enemy, base: number, dtype: DamageType, status: boolean): void {
    if (e.hp <= 0 || base <= 0) return;
    const crit = this.game.rng() < this.game.critChanceOf(who);
    const amount = base * this.boost * this.game.abilityMult(who, enemyDef(e.type).archetype) * this.typeMultOn(dtype, e) * this.game.typeBonus(who, dtype) * (crit ? this.game.critMultOf(who) : 1);
    this.damage(e, amount, crit, 0, 0, who, dtype);
    if (status) this.applyStatus(e, dtype, amount, who);
  }

  /** A gear burst around a point: every monster within `r` is hit (and gets its type's effect). */
  private abilityBurst(who: Shooter, x: number, y: number, r: number, base: number, dtype: DamageType, maxGrow = Infinity): void {
    // Area-size upgrades (gear, skills) and the Hunter's level widen it, as they do every area effect (up to
    // `maxGrow` times its own size, for bursts that set each other off).
    r *= Math.min(maxGrow, this.game.radiusMult(who));
    this.events.push({ type: 'nova', x, y, r, color: DAMAGE_TYPES[dtype].color, pulse: dtype });
    for (const e of [...this.enemies]) if (e.hp > 0 && hyp(e.x - x, e.y - y) <= r + e.r) this.abilityHit(who, e, base, dtype, true);
  }

  /** A melee attack with a wave-sending accessory (the Flame Crown): sometimes a wave bursts out. */
  private meleeWave(who: Shooter, x: number, y: number): void {
    for (const { effect: ef, stars, def } of this.game.gearEffects(who))
      if (ef.kind === 'wave' && this.game.rng() < ef.chance) this.abilityBurst(who, x, y, ef.radius, effectBase(ef, stars, def), ef.damageType);
  }

  /**
   * Abilities that run on their own: summons, pulses and lightning strikes recharge (a Hunter that's stunned
   * still recharges, but only acts once they're up), and chill auras slow everything near the wearer.
   */
  private runGearEffects(dt: number): void {
    const wearers: Array<{ who: Shooter; x: number; y: number; stunned: boolean }> = [
      { who: this.lead, x: 0, y: 0, stunned: this.stunned },
      ...this.helpers.map((h) => ({ who: h.id as Shooter, x: h.x, y: h.y, stunned: h.stun > 0 })),
    ];
    for (const w of wearers) {
      for (const { uid, effect: ef, stars, def } of this.game.gearEffects(w.who)) {
        if (ef.kind === 'chill') {
          for (const e of this.enemies) if (!e.boss && !this.immuneTo(e, 'frost') && hyp(e.x - w.x, e.y - w.y) <= ef.radius * this.game.radiusMult(w.who) + e.r) e.slow = Math.max(e.slow ?? 0, 0.2);
          continue;
        }
        const cd = effectCooldown(ef);
        if (cd === null) continue;
        const key = `${w.who}:${uid}`;
        const left = Math.max(0, (this.gearCd.get(key) ?? 0) - dt);
        this.gearCd.set(key, left);
        if (left > 0 || w.stunned) continue;
        // Steady Hands (potions), Stagehand (summons): those recharge faster.
        const own = ef.kind === 'potion' ? this.perk(w.who, 'potionCdr') : ef.kind === 'summon' ? this.perk(w.who, 'stagehand') : 0;
        if (this.fireGear(w.who, w.x, w.y, ef, stars, uid, def)) this.gearCd.set(key, cd * this.game.cooldownMult(w.who) * Math.max(0.3, 1 - own));
      }
    }
  }

  /** Sets off a recharging gear ability (a Robe's Rally can empower it). Returns false (staying ready) when there's nothing to use it on. */
  private fireGear(who: Shooter, x: number, y: number, ef: GearEffect, stars: number, uid: number, def?: GearDef): boolean {
    return this.withRally(who, x, y, () => this.fireGearAs(who, x, y, ef, stars, uid, def));
  }

  private fireGearAs(who: Shooter, x: number, y: number, ef: GearEffect, stars: number, uid: number, def?: GearDef): boolean {
    const base = effectBase(ef, stars, def);
    switch (ef.kind) {
      case 'pulse':
        if (!this.nearest(x, y, ef.radius * this.game.radiusMult(who))) return false;
        this.abilityBurst(who, x, y, ef.radius, base, ef.damageType);
        return true;
      case 'summon': {
        if (!this.nearest(x, y, 2000)) return false;
        for (let i = 0; i < ef.count; i++) {
          const a = (i / ef.count) * Math.PI * 2 + this.game.rng();
          this.summons.push({ who, type: this.perk(who, 'stagehand') ? 'construct' : ef.type, x: x + Math.cos(a) * 22, y: y + Math.sin(a) * 22, life: ef.duration * this.game.summonDurationMult(who), maxLife: ef.duration * this.game.summonDurationMult(who), bite: 0, look: ef.look, ...(ef.art ? { art: ef.art } : {}), dash: 0, dashHit: false, gear: { uid, base, damageType: ef.damageType, bites: ef.bites, speed: ef.speed } });
        }
        this.events.push({ type: 'nova', x, y, r: 30, color: '#d8a878' });
        return true;
      }
      case 'strike': {
        // Lightning from above: random monsters in range, each bolt arcing on (Lightning's effect).
        const near = this.enemies.filter((e) => e.hp > 0 && !e.fleeing && hyp(e.x - x, e.y - y) <= ef.range + e.r);
        if (!near.length) return false;
        for (let i = 0; i < ef.targets && near.length; i++) {
          const e = near.splice(Math.floor(this.game.rng() * near.length), 1)[0];
          // Lightning zigzags down; other strikes (Smite's holy light) fall straight.
          this.events.push({ type: 'beam', x1: e.x + (this.game.rng() - 0.5) * 60, y1: e.y - 220, x2: e.x, y2: e.y, color: DAMAGE_TYPES[ef.damageType].color, width: ef.damageType === 'lightning' ? 3 : 6, zigzag: ef.damageType === 'lightning' });
          this.abilityHit(who, e, base, ef.damageType, true);
        }
        return true;
      }
      case 'spell': {
        const target = this.nearest(x, y, Math.max(this.game.shooterRange(who), MAIN_RANGE));
        if (!target) return false;
        this.castSpell(who, x, y, ef.spell, target, { base });
        return true;
      }
      case 'potion': {
        // Drunk when there's a fight on: the boost, and a word over the Hunter.
        if (!this.nearest(x, y, Math.max(this.game.shooterRange(who), MAIN_RANGE) * 1.5)) return false;
        const item = this.game.gearItem(uid);
        this.game.drinkPotion(who, uid, ef, item ? this.game.effStars(item, who) : 1, def);
        this.events.push({ type: 'say', x, y: y - 34, text: POTION_WORD[ef.stat], color: '#9fe8ff', size: 9 });
        return true;
      }
      case 'unique':
        return this.unique(who, x, y, ef.id, base);
      default:
        return false;
    }
  }

  // ---- Spells: a staff's cast after its bolts, or a Spell enchantment going off ----

  /**
   * Casts a spell from (x, y) at `target`. A staff's cast (`mult`) hits like its shots, × `mult`; an enchantment's
   * (`base`) deals its own base damage, like gear abilities. Every hit sets off the spell's element's effect.
   */
  private castSpell(who: Shooter, x: number, y: number, spell: SpellId, target: Enemy, power: { mult?: number; base?: number; mode?: GearMode }): void {
    const g = this.game;
    const sp = SPELLS[spell];
    const c: SpellCast = { who, dtype: sp.damageType, mult: power.mult, base: power.base, mode: power.mode };
    const aim = Math.atan2(target.y - y, target.x - x);
    const area = g.radiusMult(who);
    const color = DAMAGE_TYPES[sp.damageType].color;
    const range = Math.max(g.shooterRange(who, power.mode), MAIN_RANGE);
    // Projectiles carry the cast with them: a staff's as a shot multiple, an enchantment's as fixed damage.
    const shot = (kind: BulletKind, a: number, o: { pierce?: number; radius?: number; tx?: number; ty?: number; reach?: number; ticks?: number }) =>
      this.shoot(who, kind, x, y, a, kind === 'potion' ? 380 : BULLET_SPEED, o.reach ?? range, { ...o, dtype: sp.damageType, mode: power.mode, cast: c, k: sp.k });
    switch (spell) {
      case 'fireVolley':
        for (let i = 0; i < sp.count!; i++) shot('spell', aim + (i / (sp.count! - 1) - 0.5) * sp.spread!, {});
        break;
      case 'fireball':
        shot('fireball', aim, { radius: sp.r! * area });
        break;
      case 'acidPool':
        shot('potion', aim, { radius: sp.r! * area, tx: target.x, ty: target.y, ticks: Math.round(sp.life! / PUDDLE_TICK) });
        break;
      case 'arcaneBolts':
        // Out to the edge of the field, through everything.
        for (let i = 0; i < sp.count!; i++) shot('spell', aim + (i - (sp.count! - 1) / 2) * sp.spread!, { pierce: Infinity, reach: hyp(this.halfW, this.halfH) * 2 });
        break;
      case 'iceSpikes': {
        // A line of spikes from the Hunter toward the monster, each erupting a moment after the last.
        const step = sp.r! * 1.5;
        const d0 = Math.max(step, hyp(target.x - x, target.y - y) - (sp.count! / 2) * step);
        for (let i = 0; i < sp.count!; i++) {
          const d = d0 + i * step;
          this.spellHits.push({ c, t: i * 0.06, x: x + Math.cos(aim) * d, y: y + Math.sin(aim) * d, r: sp.r! * area, k: sp.k, fx: 'spike' });
        }
        break;
      }
      case 'frostFan': {
        const reach = sp.r! * area;
        this.events.push({ type: 'spell', fx: 'cone', x, y, r: reach, a: aim, arc: sp.spread! * 2, color });
        for (const e of [...this.enemies]) {
          const d = hyp(e.x - x, e.y - y);
          if (e.hp <= 0 || d > reach + e.r) continue;
          const off = Math.abs(Math.atan2(Math.sin(Math.atan2(e.y - y, e.x - x) - aim), Math.cos(Math.atan2(e.y - y, e.x - x) - aim)));
          if (off <= sp.spread! + Math.atan2(e.r, Math.max(1, d))) this.spellHit(c, e, sp.k, x, y);
        }
        break;
      }
      case 'radiantBeam': {
        const len = range * 1.2;
        const w = sp.r! * area;
        this.events.push({ type: 'beam', x1: x, y1: y, x2: x + Math.cos(aim) * len, y2: y + Math.sin(aim) * len, color, width: w * 0.5 });
        for (const e of [...this.enemies]) {
          const t = (e.x - x) * Math.cos(aim) + (e.y - y) * Math.sin(aim);
          if (e.hp <= 0 || t < 0 || t > len) continue;
          if (Math.abs(-(e.x - x) * Math.sin(aim) + (e.y - y) * Math.cos(aim)) <= w / 2 + e.r) this.spellHit(c, e, sp.k, x, y);
        }
        break;
      }
      case 'sunbeam':
        for (let i = 0; i < sp.count!; i++) this.spellHits.push({ c, t: i * sp.tick!, x: target.x, y: target.y, r: sp.r! * area, k: sp.k, fx: i === 0 ? 'sun' : undefined });
        break;
      case 'thunderstorm':
        for (let i = 0; i < sp.count!; i++) this.spellHits.push({ c, t: i * sp.tick!, x: target.x, y: target.y, r: sp.r! * area, k: sp.k, fx: 'storm' });
        break;
      case 'chainLightning': {
        // From the Hunter to the monster, then on to the nearest one not yet struck, each jump a little weaker.
        const struck: number[] = [];
        let from = { x, y };
        let e: Enemy | null = target;
        for (let i = 0; i < sp.count! && e; i++) {
          this.events.push({ type: 'beam', x1: from.x, y1: from.y, x2: e.x, y2: e.y, color, width: 3, zigzag: true });
          struck.push(e.id);
          this.spellHit(c, e, sp.k * 0.85 ** i, from.x, from.y);
          from = { x: e.x, y: e.y };
          e = this.nearest(from.x, from.y, sp.r! * area, struck);
        }
        break;
      }
      case 'acidRain':
      case 'raiseDead':
      case 'gravityAnchor': {
        // Where the monsters are thickest around the target.
        const near = this.enemies.filter((o) => o.hp > 0 && hyp(o.x - target.x, o.y - target.y) <= sp.r! * area);
        // (Where the target fell, when the blow that cast it has slain it and no other is near.)
        const cx = near.length ? near.reduce((a, o) => a + o.x, 0) / near.length : target.x;
        const cy = near.length ? near.reduce((a, o) => a + o.y, 0) / near.length : target.y;
        this.zones.push({ kind: spell, c, x: cx, y: cy, r: sp.r! * area, vx: 0, vy: 0, life: sp.life! * this.game.lastingMult(c.who), max: sp.life! * this.game.lastingMult(c.who), tick: 0, k: sp.k, touched: new Map() });
        if (spell === 'gravityAnchor') this.events.push({ type: 'spell', fx: 'anchor', x: cx, y: cy, r: sp.r! * area, color });
        break;
      }
      case 'boulder': {
        // Rolls out from the Hunter toward the monster and on, until the monsters it crushes stop it.
        this.zones.push({ kind: spell, c, x: x + Math.cos(aim) * 24, y: y + Math.sin(aim) * 24, r: sp.r! * area, vx: Math.cos(aim) * BOULDER.speed, vy: Math.sin(aim) * BOULDER.speed, life: 12, max: 12, tick: 0, k: sp.k, touched: new Map() });
        break;
      }
      case 'rockfall':
        // Rocks land around the target, one after another.
        for (let i = 0; i < sp.count!; i++) {
          const a = this.game.rng() * Math.PI * 2;
          const d = i === 0 ? 0 : Math.sqrt(this.game.rng()) * sp.r! * 2.5 * area;
          this.spellHits.push({ c, t: i * sp.tick!, x: target.x + Math.cos(a) * d, y: target.y + Math.sin(a) * d, r: sp.r! * area, k: sp.k, fx: 'rock' });
        }
        break;
      case 'poisonSpray': {
        // A spray of venom fanning out in front of the Hunter.
        const reach = sp.r! * area;
        this.events.push({ type: 'spell', fx: 'spray', x, y, r: reach, a: aim, arc: sp.spread! * 2, color });
        for (const e of [...this.enemies]) {
          const d = hyp(e.x - x, e.y - y);
          if (e.hp <= 0 || d > reach + e.r) continue;
          const off = Math.abs(Math.atan2(Math.sin(Math.atan2(e.y - y, e.x - x) - aim), Math.cos(Math.atan2(e.y - y, e.x - x) - aim)));
          if (off <= sp.spread! + Math.atan2(e.r, Math.max(1, d))) this.spellHit(c, e, sp.k, x, y);
        }
        break;
      }
      case 'lightningBall': {
        // A ball of lightning drifting out toward the monster, zapping what comes near it, then bursting.
        const v = LIGHTNING_BALL.speed;
        this.zones.push({ kind: spell, c, x: x + Math.cos(aim) * 24, y: y + Math.sin(aim) * 24, r: sp.r! * area, vx: Math.cos(aim) * v, vy: Math.sin(aim) * v, life: sp.life! * this.game.lastingMult(c.who), max: sp.life! * this.game.lastingMult(c.who), tick: 0.15, k: sp.k, touched: new Map() });
        break;
      }
      case 'poisonMist': {
        // A cloud rolling out from the Hunter, through the target and on across the field.
        const speed = 70;
        this.zones.push({ kind: spell, c, x: x + Math.cos(aim) * 30, y: y + Math.sin(aim) * 30, r: sp.r! * area, vx: Math.cos(aim) * speed, vy: Math.sin(aim) * speed, life: sp.life! * this.game.lastingMult(c.who), max: sp.life! * this.game.lastingMult(c.who), tick: 0, k: sp.k, touched: new Map() });
        break;
      }
      case 'plague': {
        this.events.push({ type: 'nova', x: target.x, y: target.y, r: sp.r! * area, color });
        for (const e of [...this.enemies]) if (e.hp > 0 && hyp(e.x - target.x, e.y - target.y) <= sp.r! * area + e.r) this.infect(e, c, this.spellAmount(c, e) * sp.k);
        break;
      }
    }
  }

  /** What one hit of a cast deals to `e` before its weaknesses (for the effects a spell sets off). */
  private spellAmount(c: SpellCast, e: Enemy): number {
    const g = this.game;
    return c.base !== undefined ? c.base * g.abilityMult(c.who, enemyDef(e.type).archetype) : g.shotDamage(c.who, enemyDef(e.type).archetype, c.mode) * (c.mult ?? 1);
  }

  /** One hit of a spell, `k` of its cast, always setting off its element's effect. */
  private spellHit(c: SpellCast, e: Enemy, k: number, fx: number, fy: number): void {
    if (e.hp <= 0) return;
    if (c.tap) return this.tapHit(e, (c.base ?? 0) * k, c.dtype, c.dtype !== 'physical');
    if (c.mark) this.markFor(e, c.mark, c.markTime ?? VULN_TIME);
    if (c.special) {
      this.hitWith(c.who, e, (c.mult ?? 1) * k, fx, fy, undefined, c.mode, true, true, c.only);
      // Ricochet Rain: the arrow ricochets on to the nearest other monster.
      if (c.bounce) {
        const next = this.nearest(e.x, e.y, RICOCHET_RANGE, [e.id]);
        if (next) {
          this.shoot(c.who, 'arrow', e.x, e.y, Math.atan2(next.y - e.y, next.x - e.x), BULLET_SPEED, RICOCHET_RANGE + 20, { dmg: (c.mult ?? 1) * k, special: true, dtype: c.only, bounces: c.bounce - 1 })?.hits.push(e.id);
        }
      }
      return;
    }
    // Stone (Physical) spells crush rather than cut: no bleeding.
    const effect = c.dtype !== 'physical';
    if (c.base !== undefined) this.abilityHit(c.who, e, c.base * k, c.dtype, effect);
    else {
      this.hitWith(c.who, e, (c.mult ?? 1) * k, fx, fy, undefined, c.mode, false, false, c.dtype);
      if (effect && e.hp > 0) this.applyStatus(e, c.dtype, this.spellAmount(c, e) * k * this.typeMultOn(c.dtype, e), c.who, this.game.procRarity(c.who, c.mode));
    }
  }

  /** Plague: poisons the monster and leaves it infectious (it passes the plague on to monsters it touches). */
  private infect(e: Enemy, c: SpellCast, amount: number): void {
    if (e.hp <= 0 || e.plague || this.immuneTo(e, 'poison')) return;
    e.plague = { left: SPELLS.plague.life!, by: c.who, amount };
    this.applyStatus(e, 'poison', amount * this.typeMultOn('poison', e), c.who, this.game.procRarity(c.who, c.mode));
  }

  /** Arrow Rains: each looses its arrows one by one. */
  private runRains(dt: number): void {
    const g = this.game;
    for (const rain of this.rains) {
      rain.next -= dt;
      while (rain.next <= 0 && rain.left > 0) {
        rain.next += 1 / ARROW_RAIN.rate;
        rain.left--;
        const ang = g.rng() * Math.PI * 2;
        const d = Math.sqrt(g.rng()) * rain.r;
        const x = rain.x + Math.cos(ang) * d;
        const y = rain.y + Math.sin(ang) * d;
        this.events.push({ type: 'spell', fx: 'arrows', x, y, r: ARROW_RAIN.arrow, color: DAMAGE_TYPES[rain.c.dtype].color });
        for (const e of [...this.enemies]) if (e.hp > 0 && hyp(e.x - x, e.y - y) <= ARROW_RAIN.arrow + e.r) this.spellHit(rain.c, e, rain.k, x, y);
      }
    }
    this.rains = this.rains.filter((rain) => rain.left > 0);
  }

  /**
   * The most effects there can be on the field at once (EFFECT_CAP): past it, the weakest left join the nearest of their
   * kind, which hit as much harder. Shots have their own (see shoot).
   */
  private limitEffects(): void {
    const cap = EFFECT_CAP;
    this.puddles = holdEffects(this.puddles, cap.puddles, PUDDLES);
    this.zones = holdEffects(this.zones, cap.zones, ZONES);
    this.rains = holdEffects(this.rains, cap.rains, RAINS);
    this.spellHits = holdEffects(this.spellHits, cap.hits, HITS);
    this.waves = holdEffects(this.waves, cap.waves, WAVES);
    this.orbs = holdEffects(this.orbs, cap.orbs, ORBS);
    this.fissures = holdEffects(this.fissures, cap.fissures, FISSURES);
    this.rifts = holdEffects(this.rifts, cap.rifts, RIFTS);
    this.projections = holdEffects(this.projections, cap.copies, COPIES);
    this.summons = holdEffects(this.summons, cap.summons, SUMMONS);
  }

  /** Spells' delayed hits (spikes, sunbeams, lightning from the sky), lingering zones and the plague. */
  private runSpells(dt: number): void {
    if (this.rains.length) this.runRains(dt);
    for (const h of this.spellHits) {
      h.t -= dt;
      if (h.t > 0) continue;
      const color = DAMAGE_TYPES[h.c.dtype].color;
      if (h.fx === 'storm') {
        // Lightning from the sky on a monster near the spot.
        const near = this.enemies.filter((e) => e.hp > 0 && hyp(e.x - h.x, e.y - h.y) <= h.r + e.r);
        if (near.length) {
          const e = near[Math.floor(this.game.rng() * near.length)];
          this.events.push({ type: 'beam', x1: e.x + (this.game.rng() - 0.5) * 60, y1: e.y - 220, x2: e.x, y2: e.y, color, width: 3, zigzag: true });
          this.spellHit(h.c, e, h.k, e.x, e.y - 50);
        }
        continue;
      }
      if (h.beam) {
        // A beam through everything on its line (the Eye of Flame's).
        const { a, len, w } = h.beam;
        const cx = Math.cos(a);
        const cy = Math.sin(a);
        this.events.push({ type: 'beam', x1: h.x, y1: h.y, x2: h.x + cx * len, y2: h.y + cy * len, color, width: w });
        this.events.push({ type: 'beam', x1: h.x, y1: h.y, x2: h.x + cx * len, y2: h.y + cy * len, color: '#fff2b0', width: w * 0.4 });
        for (const e of [...this.enemies]) {
          if (e.hp <= 0) continue;
          const t = (e.x - h.x) * cx + (e.y - h.y) * cy;
          if (t > 0 && t <= len + e.r && Math.abs((e.x - h.x) * cy - (e.y - h.y) * cx) <= w / 2 + e.r) this.spellHit(h.c, e, h.k, h.x, h.y);
        }
        continue;
      }
      if (h.fx) this.events.push({ type: 'spell', fx: h.fx, x: h.x, y: h.y, r: h.r, color });
      for (const e of [...this.enemies]) if (e.hp > 0 && hyp(e.x - h.x, e.y - h.y) <= h.r + e.r) this.spellHit(h.c, e, h.k, h.x, h.y);
    }
    this.spellHits = this.spellHits.filter((h) => h.t > 0);
    if (this.fissures.length) this.runFissures(dt);

    for (const z of this.zones) {
      z.life -= dt;
      z.x += z.vx * dt;
      z.y += z.vy * dt;
      z.tick -= dt;
      const sp = SPELLS[z.kind];
      if (z.kind === 'boulder') {
        // Crushes each monster it rolls into once, knocking it aside and losing speed, until it stops and breaks.
        for (const e of [...this.enemies]) {
          if (e.hp <= 0 || z.touched.has(e.id) || hyp(e.x - z.x, e.y - z.y) > z.r + e.r) continue;
          z.touched.set(e.id, z.life);
          this.spellHit(z.c, e, z.k, z.x, z.y);
          if (!e.boss) {
            const sx = Math.sign((e.x - z.x) * -z.vy + (e.y - z.y) * z.vx) || 1;
            const v = hyp(z.vx, z.vy) || 1;
            e.kx += (-z.vy / v) * sx * 160;
            e.ky += (z.vx / v) * sx * 160;
          }
          z.vx *= BOULDER.slow;
          z.vy *= BOULDER.slow;
        }
        const v = hyp(z.vx, z.vy);
        if (v > 0) {
          const k = Math.max(0, v - BOULDER.friction * dt) / v;
          z.vx *= k;
          z.vy *= k;
        }
        if (hyp(z.vx, z.vy) < BOULDER.stop && z.life > 0) {
          z.life = 0;
          const r = z.r * BOULDER.breakR;
          this.events.push({ type: 'spell', fx: 'break', x: z.x, y: z.y, r, color: DAMAGE_TYPES.physical.color });
          for (const e of [...this.enemies]) if (e.hp > 0 && hyp(e.x - z.x, e.y - z.y) <= r + e.r) this.spellHit(z.c, e, BOULDER.breakK * (z.n ?? 1), z.x, z.y);
        }
        continue;
      }
      if (z.kind === 'gravityAnchor') {
        // Pulls everything in reach toward the anchor (not Guardians, nor monsters that resist Void).
        for (const o of this.enemies) {
          if (o.hp <= 0 || o.boss || this.immuneTo(o, 'void')) continue;
          const dx = z.x - o.x;
          const dy = z.y - o.y;
          const d = hyp(dx, dy);
          if (d > z.r + o.r || d < 4) continue;
          const step = Math.min(d - 4, STATUS.well.pull * dt);
          o.x += (dx / d) * step;
          o.y += (dy / d) * step;
        }
        if (z.life <= 0) {
          this.events.push({ type: 'explode', x: z.x, y: z.y, r: z.r * ANCHOR_COLLAPSE.r, color: DAMAGE_TYPES.void.color });
          for (const e of [...this.enemies]) if (e.hp > 0 && hyp(e.x - z.x, e.y - z.y) <= z.r * ANCHOR_COLLAPSE.r + e.r) this.spellHit(z.c, e, ANCHOR_COLLAPSE.k * (z.n ?? 1), z.x, z.y);
        }
      }
      if (z.kind === 'lightningBall') {
        if (z.life <= 0) {
          // Its end: a burst of lightning where it is.
          const r = z.r * LIGHTNING_BALL.burstR;
          this.events.push({ type: 'spell', fx: 'lburst', x: z.x, y: z.y, r, color: DAMAGE_TYPES.lightning.color });
          for (const e of [...this.enemies]) if (e.hp > 0 && hyp(e.x - z.x, e.y - z.y) <= r + e.r) this.spellHit(z.c, e, z.k * LIGHTNING_BALL.burstK, z.x, z.y);
          continue;
        }
        if (z.tick > 0) continue;
        // Zaps the nearest few monsters in reach.
        z.tick = sp.tick!;
        const near = this.enemies
          .filter((e) => e.hp > 0 && hyp(e.x - z.x, e.y - z.y) <= z.r + e.r)
          .sort((p, q) => hyp(p.x - z.x, p.y - z.y) - hyp(q.x - z.x, q.y - z.y))
          .slice(0, sp.count!);
        for (const e of near) {
          this.events.push({ type: 'beam', x1: z.x, y1: z.y, x2: e.x, y2: e.y, color: DAMAGE_TYPES.lightning.color, width: 2, zigzag: true });
          this.spellHit(z.c, e, z.k, z.x, z.y);
        }
        continue;
      }
      if (z.tick > 0 || z.life <= 0) continue;
      if (z.kind === 'acidRain') {
        // A drop lands somewhere under the cloud.
        z.tick = sp.tick!;
        const a = this.game.rng() * Math.PI * 2;
        const d = Math.sqrt(this.game.rng()) * z.r;
        const px = z.x + Math.cos(a) * d;
        const py = z.y + Math.sin(a) * d;
        this.events.push({ type: 'spell', fx: 'drop', x: px, y: py, r: 22, color: DAMAGE_TYPES.acid.color });
        for (const e of [...this.enemies]) if (e.hp > 0 && hyp(e.x - px, e.y - py) <= 22 + e.r) this.spellHit(z.c, e, z.k, px, py - 30);
        continue;
      }
      z.tick = sp.tick ?? 0.5;
      for (const e of [...this.enemies]) {
        if (e.hp <= 0 || hyp(e.x - z.x, e.y - z.y) > z.r + e.r) continue;
        if (z.kind === 'poisonMist') {
          // Each monster the cloud touches is poisoned (again, if it's still in it a second later).
          if ((z.touched.get(e.id) ?? -Infinity) > z.life + 1) continue;
          z.touched.set(e.id, z.life);
        }
        this.spellHit(z.c, e, z.k, z.x, z.y);
      }
    }
    this.zones = this.zones.filter((z) => z.life > 0 && hyp(z.x, z.y) < hyp(this.halfW, this.halfH) + z.r * 2);

    // The plague spreads by touch.
    for (const e of this.enemies) {
      const p = e.plague;
      if (!p) continue;
      p.left -= dt;
      if (p.left <= 0 || e.hp <= 0) {
        e.plague = undefined;
        continue;
      }
      for (const o of this.enemies)
        if (o !== e && !o.plague && o.hp > 0 && hyp(o.x - e.x, o.y - e.y) <= e.r + o.r + 4) {
          this.infect(o, { who: p.by, dtype: 'poison' }, p.amount * PLAGUE_SPREAD);
          if (o.plague) this.events.push({ type: 'nova', x: o.x, y: o.y, r: o.r + 6, color: DAMAGE_TYPES.poison.color });
        }
    }
  }

  /** Raise Dead: a monster dying on cursed ground rises to fight for whoever cursed it. */
  private raiseFallen(e: Enemy): void {
    const z = this.zones.find((z) => z.kind === 'raiseDead' && hyp(e.x - z.x, e.y - z.y) <= z.r + e.r);
    if (!z || e.boss) return;
    // A cap per Hunter: with monsters pouring in, the risen would otherwise pile up into the hundreds.
    let risen = 0;
    for (const s of this.summons) if (s.risen && s.who === z.c.who && ++risen >= RISEN_MAX) return;
    const look = enemyDef(e.type);
    this.summons.push({ who: z.c.who, type: 'undead', x: e.x, y: e.y, life: RISEN.life * this.game.summonDurationMult(z.c.who), maxLife: RISEN.life * this.game.summonDurationMult(z.c.who), bite: 0, look: 'wisp', dash: 0, dashHit: false, risen: { c: z.c, enemy: look.id } });
    this.events.push({ type: 'spell', fx: 'rise', x: e.x, y: e.y, r: e.r + 8, color: DAMAGE_TYPES.decay.color });
  }

  /** The gear in a Hunter's weapon slot, if any. */
  private weaponDef(who: Shooter, mode?: GearMode): GearDef | null {
    const w = this.game.weaponItem(who, mode);
    return w ? gearDef(w.base) : null;
  }

  /** A tome's creature appears beside the Hunter holding it. */
  private summon(who: Shooter, ox: number, oy: number, aim: number, cls: WeaponClassDef, mode?: GearMode): void {
    const sm = cls.summon!;
    const def = this.weaponDef(who, mode);
    const look = def?.summon?.look ?? 'wisp';
    // Skeletons' Legion: a tome raises two at a time.
    const n = summonAbilityKey(def?.summon?.art, look) === 'skeleton' ? 2 : 1;
    for (let i = 0; i < n; i++) {
      const a = aim + (i - (n - 1) / 2) * 0.9;
      this.summons.push({ who, type: def ? tomeSummonType(def) : 'spirit', x: ox + Math.cos(a) * 20, y: oy + Math.sin(a) * 20, life: sm.duration * this.game.summonDurationMult(who), maxLife: sm.duration * this.game.summonDurationMult(who), bite: 0, look, art: def?.summon?.art, dash: 0, dashHit: false, mode });
    }
    this.events.push({ type: 'nova', x: ox, y: oy, r: 30, color: '#c9a8ff' });
  }

  /**
   * Tome creatures: each heads for the nearest monster and bites it while in reach, until it fades. A tome with
   * a lunge ability (the Wolf Spirit) sends them all lunging at their monsters when it's off cooldown; a lunge
   * that lands bites extra hard.
   */
  private runSummons(dt: number): void {
    this.dashCd = Math.max(0, this.dashCd - dt);
    for (const h of this.helpers) h.dashCd = Math.max(0, h.dashCd - dt);
    if (!this.summons.length) return;
    // A creature fades at once if its Hunter put the tome (or the piece that made it) away, or left the area.
    this.summons = this.summons.filter(
      (s) =>
        (s.who === this.lead || this.helpers.some((h) => h.id === s.who)) &&
        (s.own || s.risen || (s.gear ? this.game.equipped(s.who).some((it) => it?.uid === s.gear!.uid) : this.game.weaponClassOf(s.who, s.mode)?.summon)),
    );
    for (const who of new Set(this.summons.filter((s) => !s.gear && !s.own && !s.risen && !s.mode).map((s) => s.who))) {
      const dash = this.weaponDef(who)?.summon?.dash;
      const owner: { dashCd: number } = who === this.lead ? this : this.helpers.find((h) => h.id === who)!;
      if (!dash || owner.dashCd > 0) continue;
      let lunged = false;
      for (const s of this.summons) {
        if (s.who !== who || s.gear || s.own || s.risen || s.mode) continue;
        const e = this.nearest(s.x, s.y, dash.range);
        if (!e || s.dash > 0) continue;
        s.dash = dash.range / dash.speed + 0.05;
        s.dashHit = false;
        lunged = true;
      }
      if (lunged) owner.dashCd = dash.cooldown * this.game.cooldownMult(who);
    }
    for (const s of this.summons) {
      this.boost = s.worth ?? 1;
      if (!s.risen) {
        this.chargeSummon(s, dt);
        if (!s.raised) this.runSummonAbility(s, dt);
        continue;
      }
      // Raised dead (Raise Dead) walk to the nearest monster and bite it with the spell's power.
      const sm = { bites: RISEN.bites, speed: enemyDef(s.risen.enemy).speed * 1.2 };
      s.life -= dt;
      const e = this.nearest(s.x, s.y, 2000);
      if (!e) continue;
      const dx = e.x - s.x;
      const dy = e.y - s.y;
      const d = hyp(dx, dy) || 1;
      const reach = SUMMON_RADIUS + e.r;
      if (d > reach) {
        const step = Math.min(sm.speed * dt, d - reach + 1);
        s.x += (dx / d) * step;
        s.y += (dy / d) * step;
        s.vx = dx;
        s.vy = dy;
      }
      if (d <= reach + 2) {
        s.bite += dt * sm.bites;
        while (s.bite >= 1 && e.hp > 0) {
          s.bite -= 1;
          this.spellHit(s.risen.c, e, RISEN.k, s.x, s.y);
        }
      } else s.bite = Math.min(s.bite + dt * sm.bites, 1);
    }
    // Abilities that go off as a creature's time runs out (a Toadstool's spores, a Comet Wisp's last flare).
    for (const s of this.summons) {
      this.boost = s.worth ?? 1;
      if (s.life <= 0 && s.ab && !s.ab.used) this.summonExpires(s);
    }
    // Final Bow (puppets), Bone Burst (skeletons): a Hunter's own creatures burst as they go.
    for (const s of this.summons) {
      if (s.life > 0 || !s.own) continue;
      this.boost = s.worth ?? 1;
      const k = this.perk(s.who, s.look === 'puppet' ? 'finalBow' : s.look === 'skeleton' ? 'boneBurst' : 'finalBow') * (s.look === 'wolf' ? 0 : 1);
      if (!k) continue;
      this.events.push({ type: 'nova', x: s.x, y: s.y, r: 40, color: s.look === 'skeleton' ? '#7fd8e0' : '#d8a878' });
      for (const o of [...this.enemies]) if (o.hp > 0 && hyp(o.x - s.x, o.y - s.y) <= 40 + o.r) this.hitWith(s.who, o, s.own.mult * k * (s.big ? BIG_SUMMON : 1), s.x, s.y, undefined, undefined, true, true);
    }
    this.boost = 1;
    this.summons = this.summons.filter((s) => s.life > 0);
  }

  /**
   * A summon's strike for `k` times its usual hit: a summoning accessory's creatures hit for the piece's own
   * damage, a Hunter's own creatures for their special's, and a tome's for its wielder's weapon.
   */
  private summonHit(s: Summon, e: Enemy, k: number): void {
    const g = this.game;
    const m = g.summonMult(s.who, s.type) * k * (s.big ? BIG_SUMMON : 1);
    if (s.gear) this.abilityHit(s.who, e, s.gear.base * m, s.gear.damageType, false);
    // A Hunter's own creatures strike with their weapon's type, and can inflict its status effect.
    else if (s.own) {
      this.hitWith(s.who, e, s.own.mult * m, s.x, s.y, undefined, undefined, true);
      // Rending Fangs: the bite bleeds.
      const fangs = this.perk(s.who, 'fangs');
      if (fangs && e.hp > 0) this.bleed(e, s.who, s.own.mult * m * fangs);
      // Raise Dead: a monster his skeletons kill may rise as another.
      const raise = s.look === 'skeleton' ? this.perk(s.who, 'raiseDead') : 0;
      if (raise && e.hp <= 0 && !e.boss && g.rng() < raise) {
        this.summons.push({ who: s.who, type: s.type, x: e.x, y: e.y, life: s.maxLife * 0.5, maxLife: s.maxLife * 0.5, bite: 0, look: 'skeleton', dash: 0, dashHit: false, own: s.own });
        this.events.push({ type: 'spell', fx: 'rise', x: e.x, y: e.y, r: e.r + 8, color: DAMAGE_TYPES.decay.color });
      }
    }
    else this.hitWith(s.who, e, m * (g.weaponClassOf(s.who, s.mode)?.summon?.hit ?? 1), s.x, s.y, undefined, s.mode);
    if (e.hp <= 0 && s.ab?.key === 'lich' && !s.raised) this.lichRaise(s, e);
  }

  /** A summon's usual hit as a multiplier on its Hunter's shot (for puddles and shots), or fixed damage (gear). */
  private summonPower(s: Summon, k: number): { dmg: number; abs?: number } {
    const g = this.game;
    const m = g.summonMult(s.who, s.type) * k;
    if (s.gear) return { dmg: 0, abs: s.gear.base * m };
    if (s.own) return { dmg: s.own.mult * m };
    return { dmg: m * (g.weaponClassOf(s.who, s.mode)?.summon?.hit ?? 1) };
  }

  /** The damage type a summon strikes with (for its abilities' colours and puddles). */
  private summonDtype(s: Summon): DamageType {
    return s.gear?.damageType ?? this.game.damageTypeOf(s.who, s.mode);
  }

  /** Every monster within `r` of (x, y) takes a summon's strike × `k`, knocked `knock` away from there. */
  private summonArea(s: Summon, x: number, y: number, r: number, k: number, knock = 0): void {
    for (const e of [...this.enemies]) {
      if (e.hp <= 0 || hyp(e.x - x, e.y - y) > r + e.r) continue;
      this.summonHit(s, e, k);
      if (knock && e.hp > 0 && !e.boss) {
        const d = hyp(e.x - x, e.y - y) || 1;
        e.kx += ((e.x - x) / d) * knock;
        e.ky += ((e.y - y) / d) * knock;
      }
    }
  }

  /** Strikes that carry a creature's ability: Thunderbirds' chains, Duskmoths' sleep, Ice Wolves' frostbite, puppets' strings. */
  private onSummonStrike(s: Summon, e: Enemy): void {
    const key = s.ab?.key;
    if (!key || s.raised) return;
    if (key === 'thunderbird') {
      const near = this.enemies
        .filter((o) => o !== e && o.hp > 0 && hyp(o.x - e.x, o.y - e.y) <= 90 + o.r)
        .sort((a, b) => hyp(a.x - e.x, a.y - e.y) - hyp(b.x - e.x, b.y - e.y));
      let from = { x: e.x, y: e.y };
      for (const o of near.slice(0, 3)) {
        this.events.push({ type: 'beam', x1: from.x, y1: from.y, x2: o.x, y2: o.y, color: DAMAGE_TYPES.lightning.color, width: 2, zigzag: true });
        from = { x: o.x, y: o.y };
        this.summonHit(s, o, 0.5);
      }
    } else if (key === 'duskmoth') {
      if (e.hp > 0 && this.game.rng() < 0.2) {
        e.held = Math.max(e.held ?? 0, 2 * (e.boss ? 0.25 : 1));
        this.events.push({ type: 'say', x: e.x, y: e.y - e.r - 6, text: 'z', color: '#c9a8ff', size: 9 });
      }
    } else if (key === 'iceWolf') {
      if (e.hp <= 0) return;
      e.slow = Math.max(e.slow ?? 0, 2);
      const bites = (s.ab!.bites ??= new Map());
      const n = (bites.get(e.id) ?? 0) + 1;
      bites.set(e.id, n % 3);
      if (n >= 3) {
        e.held = Math.max(e.held ?? 0, e.boss ? 0.25 : 1);
        this.events.push({ type: 'spell', fx: 'iceburst', x: e.x, y: e.y, r: e.r + 8, color: DAMAGE_TYPES.frost.color });
      }
    } else if (key === 'puppet') {
      if (e.hp > 0 && !e.boss) e.slow = Math.max(e.slow ?? 0, 2);
    }
  }

  /** A Lich's Raise Dead: a monster it kills gets up as a skeleton fighting for its Hunter for a few seconds. */
  private lichRaise(s: Summon, e: Enemy): void {
    if (e.boss) return;
    let raised = 0;
    for (const o of this.summons) if (o.raised && o.who === s.who && ++raised >= 6) return;
    this.summons.push({ who: s.who, type: 'undead', x: e.x, y: e.y, life: 4, maxLife: 4, bite: 0, look: 'skeleton', dash: 0, dashHit: false, raised: true, ...(s.gear ? { gear: s.gear } : {}), ...(s.own ? { own: s.own } : {}), ...(s.mode ? { mode: s.mode } : {}) });
    this.events.push({ type: 'spell', fx: 'rise', x: e.x, y: e.y, r: e.r + 8, color: DAMAGE_TYPES.decay.color });
  }

  /**
   * A summon's own ability (SUMMON_ABILITIES), run every frame beside its charge. Most go off on a cooldown when
   * there's a monster to use them on; a few are passive (a Valkyrie's block, Thunderbirds' chains) or happen once.
   */
  private runSummonAbility(s: Summon, dt: number): void {
    if (!s.ab) {
      const key = summonAbilityKey(s.art, s.look);
      if (!key) return;
      s.ab = { key, t: 0.6 + this.game.rng() * 0.6, stop: 0, tick: 0, surge: 0, surgeK: 1, surgeSpeed: 1, used: false };
    }
    const ab = s.ab;
    const g = this.game;
    const rm = g.radiusMult(s.who);
    const color = DAMAGE_TYPES[this.summonDtype(s)].color;
    ab.t -= dt;
    ab.stop = Math.max(0, ab.stop - dt);
    ab.surge = Math.max(0, ab.surge - dt);
    const age = s.maxLife - s.life;
    const ready = ab.t <= 0;
    switch (ab.key) {
      case 'wolf':
        // A tome's wolves lunge on the tome's own cooldown (runSummons); a Hunter's or a piece's on their own.
        if ((s.gear || s.own) && ready && this.nearest(s.x, s.y, 150)) {
          Object.assign(ab, { surge: 0.35, surgeK: 2.5, surgeSpeed: 3, t: 4 });
          if (s.run) s.run.t = 0;
        }
        break;
      case 'shadowWisp':
        if (ready && this.nearest(s.x, s.y, 200)) {
          Object.assign(ab, { surge: 0.5, surgeK: 1.5, surgeSpeed: 3, t: 3 });
          if (s.run) s.run.t = 0;
          this.events.push({ type: 'nova', x: s.x, y: s.y, r: 22, color });
        }
        break;
      case 'graveWraith':
        if (ready && this.nearest(s.x, s.y, 120)) Object.assign(ab, { stop: 1, t: 3, tick: 0 });
        if (ab.stop > 0) {
          ab.tick -= dt;
          if (ab.tick <= 0) {
            ab.tick = 0.25;
            this.events.push({ type: 'nova', x: s.x, y: s.y, r: 55 * rm, color });
            this.summonArea(s, s.x, s.y, 55 * rm, 0.35);
          }
        }
        break;
      case 'cultist': {
        const e = ready ? this.nearest(s.x, s.y, 320) : null;
        if (!e) break;
        ab.t = 2;
        const a = Math.atan2(e.y - s.y, e.x - s.x);
        // A tome's cultist fires a real bolt (the tome's power, piercing everything); anyone else's strikes along the line.
        if (!s.gear && !s.own) this.shoot(s.who, 'spark', s.x, s.y, a, BULLET_SPEED, 320, { pierce: 999, dmg: this.summonPower(s, 1.2).dmg, special: true, mode: s.mode, dtype: this.summonDtype(s) });
        else {
          const x2 = s.x + Math.cos(a) * 320;
          const y2 = s.y + Math.sin(a) * 320;
          this.events.push({ type: 'beam', x1: s.x, y1: s.y, x2, y2, color, width: 4 });
          for (const o of [...this.enemies]) {
            if (o.hp <= 0) continue;
            const t = Math.max(0, Math.min(1, ((o.x - s.x) * (x2 - s.x) + (o.y - s.y) * (y2 - s.y)) / (320 * 320)));
            if (hyp(s.x + (x2 - s.x) * t - o.x, s.y + (y2 - s.y) * t - o.y) <= o.r + 8) this.summonHit(s, o, 1.2);
          }
        }
        break;
      }
      case 'mummy':
        if (ready && this.nearest(s.x, s.y, 50 * rm)) {
          ab.t = 1.5;
          this.events.push({ type: 'sweep', x: s.x, y: s.y, a: 0, arc: Math.PI * 2, r: 50 * rm, color: '#d8c8a0' });
          this.summonArea(s, s.x, s.y, 50 * rm, 0.8, 60);
        }
        break;
      case 'meteorGolem':
      case 'oreGolem':
        // Starfall: a Meteor Golem lands as a meteor, once; then both golems slam the ground.
        if (ab.key === 'meteorGolem' && !ab.used) {
          ab.used = true;
          this.events.push({ type: 'spell', fx: 'meteor', x: s.x, y: s.y, r: 70 * rm, color: '#ff9a4a' });
          this.summonArea(s, s.x, s.y, 70 * rm, 2, 160);
        }
        if (ready && this.nearest(s.x, s.y, 70 * rm)) {
          ab.t = 3;
          this.events.push({ type: 'slam', x: s.x, y: s.y, r: 70 * rm, color: '#c8a878' });
          this.summonArea(s, s.x, s.y, 70 * rm, 1.2, 160);
        }
        break;
      case 'imp': {
        const e = ready ? this.nearest(s.x, s.y, 110) : null;
        if (!e) break;
        ab.t = 2;
        const a = Math.atan2(e.y - s.y, e.x - s.x);
        const r = 110 * rm;
        this.events.push({ type: 'spell', fx: 'cone', x: s.x, y: s.y, r, color: DAMAGE_TYPES.fire.color, a, arc: 1 });
        for (const o of [...this.enemies]) {
          if (o.hp <= 0 || hyp(o.x - s.x, o.y - s.y) > r + o.r) continue;
          let da = Math.atan2(o.y - s.y, o.x - s.x) - a;
          da = Math.atan2(Math.sin(da), Math.cos(da));
          if (Math.abs(da) <= 0.5) this.summonHit(s, o, 0.8);
        }
        break;
      }
      case 'fireDrake': {
        // Web Spit: a glob of webbing that sticks the monster and those around it in place (Guardians only briefly).
        const e = ready ? this.nearest(s.x, s.y, 160) : null;
        if (!e) break;
        ab.t = 3;
        const r = 45 * rm;
        this.events.push({ type: 'beam', x1: s.x, y1: s.y, x2: e.x, y2: e.y, color: '#e8e8e0', width: 2 });
        this.events.push({ type: 'nova', x: e.x, y: e.y, r, color: '#e8e8e0' });
        for (const o of [...this.enemies]) {
          if (o.hp <= 0 || hyp(o.x - e.x, o.y - e.y) > r + o.r) continue;
          o.held = Math.max(o.held ?? 0, 1.5 * (o.boss ? 0.25 : 1));
          this.summonHit(s, o, 0.5);
        }
        break;
      }
      case 'magmaSlime':
        if (ready) {
          ab.t = 0.6;
          const pw = this.summonPower(s, 0.3 * (s.worth ?? 1));
          this.puddles.push({ shooter: s.who, x: s.x, y: s.y, r: 24 * rm, life: 5 * PUDDLE_TICK, tick: 0, dmg: pw.dmg, ...(pw.abs !== undefined ? { abs: pw.abs } : {}), dtype: this.summonDtype(s) });
        }
        break;
      case 'wraith':
        if (!ab.used && age >= 1) {
          ab.used = true;
          const r = 80 * rm;
          this.events.push({ type: 'wave', x: s.x, y: s.y, r, time: 0.35, color: DAMAGE_TYPES.frost.color });
          for (const e of this.enemies) if (e.hp > 0 && hyp(e.x - s.x, e.y - s.y) <= r + e.r) e.held = Math.max(e.held ?? 0, 1.5 * (e.boss ? 0.25 : 1));
        }
        break;
      case 'frostSprite': {
        const e = ready ? this.nearest(s.x, s.y, 180) : null;
        if (!e) break;
        ab.t = 1.5;
        this.events.push({ type: 'beam', x1: s.x, y1: s.y, x2: e.x, y2: e.y, color: DAMAGE_TYPES.frost.color, width: 3 });
        const near = this.enemies.filter((o) => o !== e && o.hp > 0 && hyp(o.x - e.x, o.y - e.y) <= 70 + o.r).slice(0, 3);
        const ex = e.x;
        const ey = e.y;
        this.events.push({ type: 'spell', fx: 'iceburst', x: ex, y: ey, r: e.r + 10, color: DAMAGE_TYPES.frost.color });
        this.summonHit(s, e, 1);
        for (const o of near) {
          this.events.push({ type: 'beam', x1: ex, y1: ey, x2: o.x, y2: o.y, color: DAMAGE_TYPES.frost.color, width: 2 });
          this.summonHit(s, o, 0.5);
        }
        break;
      }
      case 'harpy': {
        const e = ready ? this.nearest(s.x, s.y, 220) : null;
        if (!e) break;
        ab.t = 3;
        const ex = e.x;
        const ey = e.y;
        this.events.push({ type: 'beam', x1: s.x, y1: s.y - 30, x2: ex, y2: ey, color: '#d8c8a0', width: 3 });
        s.x = ex;
        s.y = ey;
        this.summonHit(s, e, 2);
        this.events.push({ type: 'slam', x: ex, y: ey, r: 50 * rm, color: '#d8c8a0' });
        for (const o of this.enemies) {
          if (o === e || o.hp <= 0 || o.boss || hyp(o.x - ex, o.y - ey) > 50 * rm + o.r) continue;
          const d = hyp(o.x - ex, o.y - ey) || 1;
          o.kx += ((o.x - ex) / d) * 200;
          o.ky += ((o.y - ey) / d) * 200;
        }
        break;
      }
      case 'griffin': {
        const e = ready ? this.enemies.find((o) => o.hp > 0 && !o.boss && hyp(o.x - s.x, o.y - s.y) <= 160 + o.r) : undefined;
        if (!e) break;
        ab.t = 3;
        this.summonHit(s, e, 1);
        if (e.hp > 0) {
          const [hx, hy] = this.hunterPos(s.who);
          const d = hyp(e.x - hx, e.y - hy) || 1;
          e.kx += ((e.x - hx) / d) * 700;
          e.ky += ((e.y - hy) / d) * 700;
          e.held = Math.max(e.held ?? 0, 0.6);
          this.events.push({ type: 'say', x: e.x, y: e.y - e.r - 8, text: txt('field.runSummonAbility.snatched'), color: '#ffe08a', size: 8 });
        }
        break;
      }
      case 'stormTitan':
        if (ready) {
          const near = this.enemies.filter((o) => o.hp > 0 && hyp(o.x - s.x, o.y - s.y) <= 220 + o.r);
          if (!near.length) break;
          ab.t = 1;
          const e = near[Math.floor(g.rng() * near.length)];
          this.events.push({ type: 'beam', x1: e.x + (g.rng() - 0.5) * 60, y1: e.y - 220, x2: e.x, y2: e.y, color: DAMAGE_TYPES.lightning.color, width: 3, zigzag: true });
          this.summonHit(s, e, 0.8);
        }
        break;
      case 'voidWyrm':
        for (const e of this.enemies) {
          if (e.hp <= 0 || e.boss) continue;
          const d = hyp(s.x - e.x, s.y - e.y);
          if (d > 120 * rm || d < 4) continue;
          e.kx += ((s.x - e.x) / d) * 500 * dt;
          e.ky += ((s.y - e.y) / d) * 500 * dt;
        }
        if (ready) {
          ab.t = 1;
          this.events.push({ type: 'spell', fx: 'anchor', x: s.x, y: s.y, r: 120 * rm, color: DAMAGE_TYPES.void.color });
        }
        break;
      case 'shade': {
        if (!ready) break;
        const near = this.enemies.filter((o) => o.hp > 0 && hyp(o.x - s.x, o.y - s.y) <= 250 + o.r);
        if (!near.length) break;
        ab.t = 2.5;
        const e = near[Math.floor(g.rng() * near.length)];
        this.events.push({ type: 'nova', x: s.x, y: s.y, r: 18, color });
        s.x = e.x;
        s.y = e.y;
        if (s.run) s.run.t = 0;
        this.events.push({ type: 'nova', x: s.x, y: s.y, r: 40 * rm, color, burst: true });
        this.summonArea(s, s.x, s.y, 40 * rm, 1);
        break;
      }
      case 'kobold':
        if (!ab.used && !ab.bomb && age >= 0.6) {
          const e = this.nearest(s.x, s.y, 200);
          if (e) {
            ab.bomb = { x: e.x, y: e.y, fuse: 0.7 };
            this.events.push({ type: 'beam', x1: s.x, y1: s.y, x2: e.x, y2: e.y, color: '#ffb04a', width: 2 });
          }
        }
        if (ab.bomb) {
          ab.bomb.fuse -= dt;
          if (ab.bomb.fuse <= 0) {
            ab.used = true;
            this.events.push({ type: 'explode', x: ab.bomb.x, y: ab.bomb.y, r: 55 * rm, color: '#ffb04a' });
            this.summonArea(s, ab.bomb.x, ab.bomb.y, 55 * rm, 2, 140);
            ab.bomb = undefined;
          }
        }
        break;
    }
  }

  /** Abilities set off as a creature's time runs out. */
  private summonExpires(s: Summon): void {
    const ab = s.ab!;
    const rm = this.game.radiusMult(s.who);
    if (ab.key === 'toadstool') {
      ab.used = true;
      const pw = this.summonPower(s, 0.35 * (s.worth ?? 1));
      this.puddles.push({ shooter: s.who, x: s.x, y: s.y, r: 55 * rm, life: 6 * PUDDLE_TICK, tick: 0, dmg: pw.dmg, ...(pw.abs !== undefined ? { abs: pw.abs } : {}), dtype: 'poison' });
      this.events.push({ type: 'nova', x: s.x, y: s.y, r: 55 * rm, color: DAMAGE_TYPES.poison.color });
    } else if (ab.key === 'cometWisp') {
      ab.used = true;
      const e = this.nearest(s.x, s.y, 250);
      const x = e?.x ?? s.x;
      const y = e?.y ?? s.y;
      this.events.push({ type: 'beam', x1: s.x, y1: s.y, x2: x, y2: y, color: DAMAGE_TYPES.arcane.color, width: 4 });
      this.events.push({ type: 'explode', x, y, r: 60 * rm, color: DAMAGE_TYPES.arcane.color });
      this.summonArea(s, x, y, 60 * rm, 2);
    }
  }

  /** A Valkyrie out for this Hunter blocks the blow that would stun them, and is spent doing it. */
  private valkyrieWard(who: Shooter, state: { immune: number }, hx: number, hy: number): boolean {
    const v = this.summons.find((s) => s.who === who && s.life > 0 && s.ab?.key === 'valkyrie');
    if (!v) return false;
    v.life = 0;
    state.immune = Math.max(state.immune, STUN_IMMUNITY);
    this.events.push({ type: 'guard', x: hx, y: hy });
    this.events.push({ type: 'spell', fx: 'wings', x: hx, y: hy, r: 30, color: '#ffe08a' });
    this.events.push({ type: 'say', x: hx, y: hy - 30, text: txt('field.valkyrieWard.guarded'), color: '#ffe08a', size: 9 });
    this.shove(hx, hy, GUARD_PUSH_RANGE, GUARD_BOUNCE);
    return true;
  }


  /**
   * A creature charging through the crowd (SUMMON_RUN): a tome's, a Hunter's own (Deku's wolves, Theon's puppets,
   * Azir's skeletons) or a gear ability's (the Puppeteer's Fiddle).
   */
  private chargeSummon(s: Summon, dt: number): void {
    const g = this.game;
    const cls = s.gear || s.own ? null : g.weaponClassOf(s.who, s.mode)?.summon;
    if (!s.gear && !s.own && !cls) return;
    const surging = (s.ab?.surge ?? 0) > 0;
    const speed = (s.gear?.speed ?? s.own?.speed ?? cls!.speed) * (surging ? s.ab!.surgeSpeed : 1) * ((s.ab?.stop ?? 0) > 0 ? 0 : 1);
    // (An off-hand tome's creatures don't lunge: the lunge is the primary tome's.)
    const dash = cls && !s.mode ? this.weaponDef(s.who)?.summon?.dash : undefined;
    const lunging = s.dash > 0 && !!dash;
    s.life -= dt;
    s.dash = Math.max(0, s.dash - dt);
    const run = (s.run ??= { tx: s.x, ty: s.y, t: 0, struck: new Map() });
    run.t -= dt;
    // Reached its mark (or ran too long at it): pick the nearest monster and run on through it.
    if (run.t <= 0 || hyp(run.tx - s.x, run.ty - s.y) < 6) {
      const e = this.nearest(s.x, s.y, 2000);
      if (!e) return;
      const dx = e.x - s.x;
      const dy = e.y - s.y;
      const d = hyp(dx, dy) || 1;
      run.tx = e.x + (dx / d) * SUMMON_RUN.overshoot;
      run.ty = e.y + (dy / d) * SUMMON_RUN.overshoot;
      run.t = SUMMON_RUN.retarget;
    }
    const dx = run.tx - s.x;
    const dy = run.ty - s.y;
    const d = hyp(dx, dy) || 1;
    const step = Math.min((lunging ? dash!.speed : speed) * dt, d);
    s.x += (dx / d) * step;
    s.y += (dy / d) * step;
    s.vx = dx;
    s.vy = dy;
    // Everything it brushes past takes a strike (each monster once every `rehit` seconds from this creature).
    const now = this.clock;
    const m = g.summonMult(s.who, s.type);
    for (const e of [...this.enemies]) {
      if (e.hp <= 0 || hyp(e.x - s.x, e.y - s.y) > SUMMON_RADIUS + e.r + SUMMON_RUN.reach) continue;
      const last = run.struck.get(e.id);
      // A Hunter's own creatures are counted as catching their special's crowd, as a blast is: against one monster they
      // strike it no more often than that crowd allows (so they don't land a crowd's worth of hits on one target).
      const rehit = SUMMON_RUN.rehit * (s.own?.crowd ?? 1);
      if (last !== undefined && now - last < (e.boss ? Math.max(SUMMON_RUN.bossRehit, rehit) : rehit)) continue;
      run.struck.set(e.id, now);
      if (lunging) this.hitWith(s.who, e, m * dash!.damage, s.x, s.y, undefined, s.mode);
      else this.summonHit(s, e, surging ? s.ab!.surgeK : 1);
      this.onSummonStrike(s, e);
      // The strike knocks the monster away from the Hunter who summoned it (Guardians hold their ground).
      if (e.hp > 0 && !e.boss) {
        const [hx, hy] = this.hunterPos(s.who);
        const kd = hyp(e.x - hx, e.y - hy) || 1;
        e.kx += ((e.x - hx) / kd) * SUMMON_RUN.knock;
        e.ky += ((e.y - hy) / kd) * SUMMON_RUN.knock;
      }
    }
    const forget = Math.max(SUMMON_RUN.bossRehit, SUMMON_RUN.rehit * (s.own?.crowd ?? 1));
    if (run.struck.size > 40) for (const [id, t] of run.struck) if (now - t > forget) run.struck.delete(id);
  }

  /** Where a Hunter stands on this field: yours (or the lead) in the middle, a Guild Hunter at their spot. */
  private hunterPos(who: Shooter): [number, number] {
    const h = who === this.lead ? undefined : this.helpers.find((x) => x.id === who);
    return h ? [h.x, h.y] : [0, 0];
  }

  /** A melee hit: damage, then a knock back if the monster survives (Guardians hold their ground). */
  private meleeHit(shooter: Shooter, e: Enemy, dmg: number, ox: number, oy: number, knock: number, mode?: GearMode): void {
    this.flurryArmed = true;
    this.flurryDepth = 0;
    this.hitWith(shooter, e, dmg, ox, oy, undefined, mode);
    this.flurryArmed = false;
    if (knock <= 0 || e.hp <= 0 || e.boss) return;
    const d = hyp(e.x - ox, e.y - oy) || 1;
    knock *= this.knockMult(shooter);
    e.kx += ((e.x - ox) / d) * knock;
    e.ky += ((e.y - oy) / d) * knock;
  }

  /** Instant strike in an arc in front (sword sweep, glaive cleave): hits every enemy within `reach` and `arc`. */
  /** A strike across an arc (a blade's sweep, Sciirj's punch); `blade` draws it as a blade's swing, in `color`. */
  private strikeArc(shooter: Shooter, ox: number, oy: number, a: number, reach: number, arc: number, dmg: number, knock = 0, blade = false, color = '#f4f4f4', mode?: GearMode): void {
    this.events.push({ type: 'sweep', x: ox, y: oy, a, arc, r: reach, color, heavy: knock >= 300, blade });
    for (const e of this.enemies) {
      if (e.hp <= 0) continue;
      const dx = e.x - ox;
      const dy = e.y - oy;
      if (hyp(dx, dy) > reach + e.r) continue;
      let da = Math.atan2(dy, dx) - a;
      da = Math.atan2(Math.sin(da), Math.cos(da));
      if (Math.abs(da) <= arc / 2) this.meleeHit(shooter, e, dmg, ox, oy, knock, mode);
    }
  }

  /** A Focus's (or Ba'al's song's) reach, kept to FOCUS_VIEW_SHARE of the way to the field's nearest edge. */
  private focusReach(r: number): number {
    return Math.min(r, FOCUS_VIEW_SHARE * Math.min(this.halfW, this.halfH));
  }

  /**
   * Alias's Flurry of Knives: daggers fly from the monster he crit at the monsters around it (the nearest first; any
   * spare ones scatter), each for a share of his hit. They're his weapon's damage, so they crit, and a crit throws
   * the next flurry, down to the flurry's depth.
   */
  private knifeFlurry(shooter: Shooter, e: Enemy, mode?: GearMode): void {
    const fl = shooter === 'main' ? undefined : hunterDef(shooter).flurry;
    // Grand Heist: deeper chains; Knife Juggler: more daggers; Ricochet Knives: they bounce on; Shadow Daggers: they pierce.
    if (!fl || this.flurryDepth >= fl.depth + Math.round(this.perk(shooter, 'knifeDepth'))) return;
    const daggers = fl.daggers + Math.round(this.perk(shooter, 'knives'));
    const bounces = Math.round(this.perk(shooter, 'knifeBounce'));
    const pierce = Math.round(this.perk(shooter, 'knifePierce'));
    const depth = this.flurryDepth + 1;
    const near = this.enemies
      .filter((o) => o !== e && o.hp > 0 && hyp(o.x - e.x, o.y - e.y) <= fl.reach + o.r)
      .sort((a, b) => hyp(a.x - e.x, a.y - e.y) - hyp(b.x - e.x, b.y - e.y));
    for (let i = 0; i < daggers; i++) {
      const t = near[i];
      const a = t ? Math.atan2(t.y - e.y, t.x - e.x) : this.game.rng() * Math.PI * 2;
      // From the monster's edge, so the dagger doesn't strike it again on the way out.
      const ox = e.x + Math.cos(a) * (e.r - PLAYER_RADIUS + 2);
      const oy = e.y + Math.sin(a) * (e.r - PLAYER_RADIUS + 2);
      this.shoot(shooter, 'dagger', ox, oy, a, BULLET_SPEED * 1.15, fl.reach, { dmg: fl.damage, mode, flurry: depth, ...(bounces ? { bounces } : {}), ...(pierce ? { pierce } : {}) })?.hits.push(e.id);
    }
  }

  /**
   * One hit from a shooter, priced by their damage vs the enemy's archetype. Every bonus multiplies: archetype
   * bonuses (banes) × the monster's weakness or resistance to the type × the shooter's bonus to that type.
   * A multi-type weapon splits the hit evenly between its types, each priced and rolling its status effect
   * on its own; `only` is a projectile's single type (weapons that fire one type per projectile).
   */
  private hitWith(
    shooter: Shooter,
    e: Enemy,
    mult: number,
    fromX: number,
    fromY: number,
    crit = this.game.rng() < this.game.critChanceOf(shooter),
    mode?: GearMode,
    special = false,
    status = true,
    only?: DamageType,
  ): void {
    const g = this.game;
    const types = only ? [only] : g.damageTypesOf(shooter, mode, special);
    // Executioner: monsters near death take extra.
    const exec = e.hp < e.maxHp * MELEE_ARTS.executeAt ? this.arts(shooter, mode ?? 'long').find((a) => a.art === 'executioner') : undefined;
    if (exec) mult *= 1 + exec.power;
    // A Guild Hunter's own edges: Kindled Strikes (burning), Open Veins (bleeding); anyone's crits on armour Kargesh
    // cracked (Exposed Seams); and a copy's or turret's boost (Astral Bond).
    if (shooter !== 'main') {
      const t = g.tree(shooter);
      if (t.kindle && e.burn) mult *= 1 + t.kindle;
      if (t.veins && e.bleeds?.length) mult *= 1 + t.veins;
    }
    if (crit && e.exposed && e.seams) mult *= 1 + e.seams;
    mult *= this.boost;
    const base = (g.shotDamage(shooter, enemyDef(e.type).archetype, mode) * mult * (crit ? g.critMultOf(shooter) : 1)) / types.length;
    const d = hyp(e.x - fromX, e.y - fromY) || 1;
    for (const t of types) {
      const dmg = base * this.typeMultOn(t, e) * g.typeBonus(shooter, t);
      this.damage(e, dmg, crit, (e.x - fromX) / d, (e.y - fromY) / d, shooter, t);
      // Each type rolls its own effect (an infused type at its infusion's chance).
      if (status && g.rng() < g.procFor(shooter, t, mode, special)) this.applyStatus(e, t, dmg, shooter, g.procRarity(shooter, mode, special));
    }
    // Marked for Death: his crits mark the monster.
    if (crit && e.hp > 0) {
      const cm = this.perk(shooter, 'critMark');
      if (cm) this.markFor(e, cm, VULN_TIME);
    }
    // Alias's Flurry of Knives: a critical strike (his weapon's own, or a flurry dagger's) throws daggers around.
    if (crit && this.flurryArmed && !special) {
      this.flurryArmed = false;
      this.knifeFlurry(shooter, e, mode);
    }
    // Lilith's Grave Touch: their strikes deal a share of their damage again as Decay.
    const haunt = shooter !== 'main' && !special && !only ? hunterDef(shooter).haunt : undefined;
    if (haunt && e.hp > 0) {
      const dmg = base * types.length * haunt.decay * this.typeMultOn('decay', e) * g.typeBonus(shooter, 'decay');
      this.damage(e, dmg, crit, (e.x - fromX) / d, (e.y - fromY) / d, shooter, 'decay');
      if (status && !types.includes('decay') && g.rng() < g.procFor(shooter, 'decay', mode, special)) this.applyStatus(e, 'decay', dmg, shooter, g.procRarity(shooter, mode, special));
    }
    // Executioner: a monster left near death may be finished off outright (never a Guardian).
    if (e.hp > 0 && !e.boss && e.hp < e.maxHp * MELEE_ARTS.executeAt) {
      const ex = this.arts(shooter, mode ?? 'long').find((a) => a.art === 'executioner');
      if (ex && g.rng() < ex.chance) {
        this.say(e.x, e.y - e.r - 10, 'EXECUTE', '#ff5a5a', 10);
        this.damage(e, e.hp, true, 0, 0, shooter, types[0]);
      }
    }
  }

  /** Weakness/resistance multiplier, with resistances ignored while the monster is exposed (Arcane). */
  private typeMultOn(dtype: DamageType, e: Enemy): number {
    const m = typeMult(dtype, e.type);
    if (e.boss && m > 1) return GUARDIAN_WEAK_MULT;
    return e.exposed && m < 1 ? 1 : m;
  }

  /** Fixed damage of a type to every monster within `r` of a point (bursts, auras, acid). */
  private hitArea(x: number, y: number, r: number, amount: number, dtype: DamageType, by: Shooter, except?: Enemy): void {
    for (const o of this.enemies) if (o !== except && o.hp > 0 && hyp(o.x - x, o.y - y) <= r + o.r) this.damage(o, amount * this.typeMultOn(dtype, o), false, 0, 0, by, dtype);
  }

  /**
   * A proc'd status effect. Fire burns, Poison poisons, Frost chills, Acid drops a puddle, Radiant bursts,
   * Decay gives the monster a dark aura, Arcane strips its resistances. Timed effects refresh rather than stack.
   */
  /** A monster that resists a damage type is immune to its status effect (unless Arcane has stripped its resistances). */
  private immuneTo(e: Enemy, dtype: DamageType): boolean {
    return this.typeMultOn(dtype, e) < 1;
  }

  /**
   * A guaranteed bleed (Themus's Crimson Wave and blood bolts), unless the monster is immune to Physical: sized,
   * like any bleed, from the hit that caused it (`mult` × the Hunter's shot damage on this monster).
   */
  private bleed(e: Enemy, by: Shooter, mult: number): void {
    this.applyStatus(e, 'physical', this.game.shotDamage(by, enemyDef(e.type).archetype) * mult, by);
  }

  /**
   * An acid puddle under a monster, `hit` a tick for `life` seconds. If the last one it left is still there, that one is
   * refreshed where the monster is now, at the stronger strength. Once its puddle has joined others (EFFECT_CAP), what
   * refreshing it would have added goes down as a puddle of its own.
   */
  private acidUnder(e: Enemy, hit: number, life: number, by: Shooter): void {
    const was = e.acidPuddle && e.acidPuddle.until > this.clock ? e.acidPuddle : undefined;
    const best = Math.max(was?.hit ?? 0, hit);
    const own = { hit: best, until: this.clock + life };
    if (was && !was.p.joined && was.p.life > 0) {
      // (It's less than its monster's own part when it came down after that had joined others.)
      const elsewhere = Math.max(0, was.hit * (was.until - this.clock) - was.p.abs! * was.p.life);
      Object.assign(was.p, { x: e.x, y: e.y, life, shooter: by, abs: Math.max(0, best - elsewhere / life) });
      e.acidPuddle = { p: was.p, ...own };
      return;
    }
    const added = was ? Math.max(0, best - (was.hit * (was.until - this.clock)) / life) : best;
    const p: Puddle = { shooter: by, x: e.x, y: e.y, r: STATUS.acid.radius, life, tick: 0, dmg: 0, abs: added, dtype: 'acid' };
    this.puddles.push(p);
    e.acidPuddle = { p, ...own };
  }

  private applyStatus(e: Enemy, dtype: DamageType, dmg: number, by: Shooter, rarity: Rarity = 'common'): void {
    // Virulence: damaging effects hit harder; the others last longer (or pull harder).
    const k = this.game.statusStrength(by);
    dmg *= k;
    if (this.immuneTo(e, dtype)) return;
    if (this.featsOf(by).status) this.game.prestigeHit(by, 'status', 1, dtype);
    // Extended Effects: everything lasts longer at the same strength per second (so damage over time deals more).
    const ext = this.game.effectDurationMult(by);
    const dot = (cur: Dot | undefined, share: number, duration: number): Dot => {
      const dps = (dmg * share) / duration;
      const left = duration * ext;
      const ticks = Math.round(left / STATUS.tick);
      return cur && cur.left > 0 && cur.dps > dps ? { ...cur, left, ticks } : { dps, left, by, acc: cur?.acc ?? 0, ticks };
    };
    // Every effect but bleeding is one instance per monster: a new proc refreshes it (keeping the stronger).
    switch (dtype) {
      case 'physical':
        if (e.hp > 0) {
          const b = STATUS.bleed;
          e.bleeds = [...(e.bleeds ?? []), dot(undefined, b.share, b.duration)].slice(-b.maxStacks);
        }
        break;
      case 'fire':
        if (e.hp > 0) e.burn = dot(e.burn, STATUS.burn.share, STATUS.burn.duration);
        break;
      case 'poison':
        if (e.hp > 0) {
          const p = STATUS.poison;
          e.poison = dot(e.poison, p.share, p.duration);
          const pct = p.maxHp[rarity] * (e.boss ? p.guardian : 1) * k;
          e.poison.maxHpPerTick = Math.max(e.poison.maxHpPerTick ?? 0, pct / Math.round(p.duration / STATUS.tick));
        }
        break;
      case 'frost':
        // Status power (and Virulence) make the chill bite deeper, as well as last longer.
        e.slow = Math.max(e.slow ?? 0, STATUS.chill.duration * k * ext);
        e.chill = Math.max(e.chill ?? 1, k);
        break;
      case 'acid':
        this.acidUnder(e, dmg * STATUS.acid.share, STATUS.acid.duration * ext, by);
        break;
      case 'radiant':
        this.events.push({ type: 'explode', x: e.x, y: e.y, r: STATUS.burst.radius, color: DAMAGE_TYPES.radiant.color });
        this.hitArea(e.x, e.y, STATUS.burst.radius, dmg * STATUS.burst.share, 'radiant', by, e);
        break;
      case 'decay':
        // Per tick, `share` of the hit to everything around it: stored as damage per second.
        if (e.hp > 0) {
          const dps = (dmg * STATUS.aura.share) / STATUS.tick;
          const left = STATUS.aura.duration * ext;
          const ticks = Math.round(left / STATUS.tick);
          e.aura = e.aura && e.aura.dps > dps ? { ...e.aura, left, ticks } : { dps, left, by, acc: e.aura?.acc ?? 0, ticks };
        }
        break;
      case 'arcane':
        e.exposed = STATUS.expose.duration * k * ext;
        break;
      case 'lightning':
        this.arc(e, dmg * STATUS.arc.share, by);
        break;
      case 'void':
        if (e.hp > 0) {
          // A well opens on it, and it's held where it stands while the well lasts (a Guardian a quarter as long), so
          // the monsters it pulls in gather there instead of being dragged along with it.
          e.well = Math.max(e.well ?? 0, STATUS.well.duration * k * ext);
          e.wellPull = Math.max(e.wellPull ?? 0, k);
          e.held = Math.max(e.held ?? 0, e.well * (e.boss ? 0.25 : 1));
        }
        break;
    }
  }

  /**
   * Lightning: a bolt jumps from a monster to another creature within the arc radius (picked at random), and
   * strikes it and every creature whose body the bolt passes through on the way.
   */
  private arc(from: Enemy, amount: number, by: Shooter, within?: { x: number; y: number; r: number }): void {
    // To a monster near it, or (Thunderclap) any other monster within the given circle.
    const c = within ?? { x: from.x, y: from.y, r: STATUS.arc.radius };
    const near = this.enemies.filter((o) => o !== from && o.hp > 0 && hyp(o.x - c.x, o.y - c.y) <= c.r + o.r);
    if (!near.length) return;
    const to = near[Math.floor(this.game.rng() * near.length)];
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const len2 = dx * dx + dy * dy || 1;
    this.events.push({ type: 'beam', x1: from.x, y1: from.y, x2: to.x, y2: to.y, color: DAMAGE_TYPES.lightning.color, width: 2.5, zigzag: true });
    for (const o of near) {
      // Closest point on the bolt to this creature: struck if the bolt crosses its body.
      const t = Math.max(0, Math.min(1, ((o.x - from.x) * dx + (o.y - from.y) * dy) / len2));
      if (o !== to && hyp(from.x + dx * t - o.x, from.y + dy * t - o.y) > o.r) continue;
      this.damage(o, amount * this.typeMultOn('lightning', o), false, 0, 0, by, 'lightning');
    }
  }

  /**
   * Void's gravity well: monsters around `e` (held in place while its well lasts) are drawn in toward it until they
   * touch it. Guardians, monsters that resist Void, and monsters held in a well of their own aren't moved.
   */
  private pullIn(e: Enemy, dt: number): void {
    const w = STATUS.well;
    for (const o of this.enemies) {
      if (o === e || o.hp <= 0 || o.well || o.boss || this.immuneTo(o, 'void')) continue;
      const dx = e.x - o.x;
      const dy = e.y - o.y;
      const d = hyp(dx, dy);
      const gap = d - e.r - o.r;
      if (d > w.radius + o.r || gap <= 0) continue;
      const step = Math.min(gap, w.pull * (e.wellPull ?? 1) * dt);
      o.x += (dx / d) * step;
      o.y += (dy / d) * step;
    }
  }

  /** Focus waves expand; each monster the ring reaches is hit once. */
  private runWaves(dt: number): void {
    for (const w of this.waves) {
      w.r = Math.min(w.max, w.r + WAVE_SPEED * dt);
      for (const e of this.enemies)
        if (e.hp > 0 && !w.hit.has(e.id) && hyp(e.x - w.x, e.y - w.y) <= w.r + e.r) {
          w.hit.add(e.id);
          this.hitWith(w.who, e, w.k ?? 1, w.x, w.y, undefined, w.mode);
          if (w.lull && !e.boss) e.slow = Math.max(e.slow ?? 0, w.lull);
          // Reverberate: a note flies on outward from it, through every monster in its path, slowing them.
          if (w.reverb) {
            const a = Math.atan2(e.y - w.y, e.x - w.x);
            this.shoot(w.who, 'note', e.x - Math.cos(a) * PLAYER_RADIUS, e.y - Math.sin(a) * PLAYER_RADIUS, a, 380, REVERB_RANGE, { dmg: (w.k ?? 1) * REVERB_NOTE * w.reverb, pierce: Infinity, slow: REVERB_SLOW + (w.lull ?? 0), special: true, mode: w.mode })?.hits.push(e.id);
          }
        }
    }
    this.waves = this.waves.filter((w) => w.r < w.max);
  }

  /** A burning monster can set the ones right next to it alight, weaker each time it spreads. */
  private spreadBurn(e: Enemy, d: Dot): void {
    const b = STATUS.burn;
    for (const o of this.enemies) {
      if (o === e || o.hp <= 0 || o.burn || this.immuneTo(o, 'fire')) continue;
      if (hyp(o.x - e.x, o.y - e.y) > e.r + o.r + b.spreadRadius || this.game.rng() >= b.spreadChance) continue;
      o.burn = { dps: d.dps * b.spreadFalloff, left: b.duration, by: d.by, acc: 0, ticks: Math.round(b.duration / STATUS.tick) };
    }
  }

  /** Ticks burns, poisons and dark auras, runs down Arcane exposure, and pulls monsters into Void's gravity wells. */
  private tickStatus(e: Enemy, dt: number): void {
    if (e.exposed) e.exposed = Math.max(0, e.exposed - dt);
    if (e.well) {
      e.well = Math.max(0, e.well - dt);
      this.pullIn(e, dt);
      if (!e.well) e.wellPull = undefined;
    }
    if (e.bleeds?.length) {
      // Each bleed ticks on its own.
      for (const d of e.bleeds) {
        d.left -= dt;
        d.acc += dt;
        while (d.acc >= STATUS.tick - 1e-9 && d.ticks > 0 && e.hp > 0) {
          d.acc -= STATUS.tick;
          d.ticks--;
          this.damage(e, d.dps * STATUS.tick, false, 0, 0, d.by, 'physical');
        }
      }
      e.bleeds = e.bleeds.filter((d) => d.ticks > 0 && !(d.left <= 0 && d.acc < STATUS.tick));
    }
    for (const [key, dtype] of [['burn', 'fire'], ['poison', 'poison'], ['aura', 'decay']] as const) {
      const d = e[key];
      if (!d) continue;
      d.left -= dt;
      d.acc += dt;
      while (d.acc >= STATUS.tick - 1e-9 && d.ticks > 0 && e.hp > 0) {
        d.acc -= STATUS.tick;
        d.ticks--;
        if (key === 'aura') this.hitArea(e.x, e.y, STATUS.aura.radius, d.dps * STATUS.tick, 'decay', d.by, e);
        else this.damage(e, d.dps * STATUS.tick + (d.maxHpPerTick ?? 0) * e.maxHp, false, 0, 0, d.by, dtype);
        if (key === 'burn') this.spreadBurn(e, d);
      }
      if (d.ticks <= 0 || (d.left <= 0 && d.acc < STATUS.tick)) e[key] = undefined;
    }
  }

  /**
   * Celeste's projections attack exactly as she does (her weapon, its rate, magazine and range, from where they
   * stand), then explode once their time is up.
   */
  private runProjections(dt: number): void {
    if (!this.projections.length) return;
    const g = this.game;
    for (const p of this.projections) {
      p.t += dt;
      if (p.t >= p.max && p.turret) continue;
      if (p.t >= p.max) {
        this.events.push({ type: 'nova', x: p.x, y: p.y, r: p.blast, color: '#c9a8ff', burst: true });
        for (const o of [...this.enemies]) if (o.hp > 0 && hyp(o.x - p.x, o.y - p.y) <= p.blast + o.r) this.hitWith(p.by, o, p.dmg, p.x, p.y, undefined, undefined, true, true, p.only);
        continue;
      }
      const cls = g.weaponClassOf(p.by, 'long');
      if (!this.gunReady(p.gun, cls, dt, p.by)) {
        p.fireAcc = 0;
        continue;
      }
      // A turret fires bolts of his hit at its own pace (Ammo Feed: faster), whatever weapon he holds.
      if (p.turret) {
        p.fireAcc = Math.min(p.fireAcc + dt * g.shooterRate(p.by, 'long') * TURRET.rate * (1 + this.perk(p.by, 'ammoFeed')), 3);
        const reach = Math.max(g.shooterRange(p.by, 'long'), MAIN_RANGE);
        while (p.fireAcc >= 1) {
          const target = this.nearest(p.x, p.y, reach);
          if (!target) {
            p.fireAcc = Math.min(p.fireAcc, 1);
            break;
          }
          p.fireAcc -= 1;
          p.aim = Math.atan2(target.y - p.y, target.x - p.x);
          // A shot like any ranged weapon's: it splashes onto the monsters packed around what it hits. It never
          // reloads and fires one bolt, so each carries his weapon's reloads and volleys (as his DPS counts it).
          const cls = g.weaponClassOf(p.by, 'long');
          this.shoot(p.by, 'bolt', p.x, p.y, p.aim, BULLET_SPEED, reach + 20, { dmg: weaponUptime(cls) * weaponHitsPerAttack(cls) * (p.worth ?? 1) });
        }
        continue;
      }
      // A copy of Celeste hits harder with Astral Bond.
      const rate = g.shooterRate(p.by, 'long');
      const was = this.boost;
      this.boost = (1 + this.perk(p.by, 'astral')) * (p.worth ?? 1);
      p.fireAcc = Math.min(p.fireAcc + dt * rate * this.frenzyMult(p.by), 3);
      const range = g.shooterRange(p.by, 'long');
      while (p.fireAcc >= 1) {
        const target = this.nearest(p.x, p.y, range);
        if (!target) {
          p.fireAcc = Math.min(p.fireAcc, 1);
          break;
        }
        p.fireAcc -= 1;
        p.aim = Math.atan2(target.y - p.y, target.x - p.x);
        this.weaponAttack(p.by, p.x, p.y, p.aim, target, cls, p.gun, range, 'long');
        if (this.spendShot(p.gun, cls, rate, p.by)) {
          p.fireAcc = 0;
          break;
        }
      }
      this.boost = was;
    }
    this.projections = this.projections.filter((p) => p.t < p.max);
  }

  /** Id's rifts loose their bolts, and close once they've all gone and their time is up. */
  private updateRifts(dt: number): void {
    if (!this.rifts.length) return;
    for (const r of this.rifts) {
      r.t += dt;
      r.next -= dt;
      // Event Horizon: it drags the monsters near it in.
      if (r.pull && r.t < r.max)
        for (const o of this.enemies) {
          if (o.hp <= 0 || o.boss) continue;
          const d = hyp(r.x - o.x, r.y - o.y);
          if (d > 100 || d < 8) continue;
          const step = Math.min(d - 8, 50 * dt);
          o.x += ((r.x - o.x) / d) * step;
          o.y += ((r.y - o.y) / d) * step;
        }
      while (r.left > 0 && r.next <= 0) {
        r.left--;
        r.next += r.every;
        // Out in a random direction; the bolt soon curves round onto its prey.
        const a = this.game.rng() * Math.PI * 2;
        const bolt = this.shoot(r.by, 'riftbolt', r.x - Math.cos(a) * PLAYER_RADIUS, r.y - Math.sin(a) * PLAYER_RADIUS, a, RIFT_BOLT.speed, RIFT_BOLT.range, { dmg: r.dmg, radius: r.blast, special: true, dtype: r.only });
        if (bolt) bolt.homing = RIFT_BOLT.turn;
      }
    }
    this.rifts = this.rifts.filter((r) => r.t < r.max || r.left > 0);
  }

  private moveBullets(dt: number): void {
    for (const b of this.bullets) {
      if (b.homing) {
        // A void bolt turns toward the nearest monster, a little at a time.
        const prey = this.nearest(b.x, b.y, RIFT_BOLT.range);
        if (prey) {
          const speed = hyp(b.vx, b.vy);
          const cur = Math.atan2(b.vy, b.vx);
          let want = Math.atan2(prey.y - b.y, prey.x - b.x) - cur;
          while (want > Math.PI) want -= Math.PI * 2;
          while (want < -Math.PI) want += Math.PI * 2;
          const turn = Math.max(-b.homing * dt, Math.min(b.homing * dt, want));
          b.vx = Math.cos(cur + turn) * speed;
          b.vy = Math.sin(cur + turn) * speed;
        }
      }
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.life -= dt;
      // A shot in flight smashes any monster's projectile it passes through (and flies on). Ranged Hunters never aim
      // at projectiles: only shots already fired at monsters break them.
      if (this.shots.length && b.kind !== 'slash' && b.kind !== 'potion') this.breakShotsOnPath(b, dt);
      if (b.life <= 0 && b.arts?.ricochet && !b.hits.length) {
        // Ricochet Rounds: a bolt that missed bounces once toward the nearest monster.
        b.arts.ricochet = false;
        const next = this.nearest(b.x, b.y, MELEE_ARTS.ricochetRange);
        if (next) {
          const speed = hyp(b.vx, b.vy);
          const a = Math.atan2(next.y - b.y, next.x - b.x);
          b.vx = Math.cos(a) * speed;
          b.vy = Math.sin(a) * speed;
          b.life = (MELEE_ARTS.ricochetRange + 20) / speed;
        }
      }
      // An Orb Scepter's bolt that hit nothing leaves its orb where it comes down.
      if (b.life <= 0 && b.orb) this.dropOrb(b, b.x, b.y, b.dmg);
      if (b.kind === 'potion') {
        // Flies to its target point, then shatters into a puddle.
        if (b.life <= 0 || (b.tx !== undefined && (b.tx - b.x) * b.vx + (b.ty! - b.y) * b.vy <= 0)) {
          b.life = 0;
          const ticks = b.ticks ?? (b.shooter === 'main' ? undefined : hunterDef(b.shooter).special?.ticks) ?? 6;
          const px = b.tx ?? b.x;
          const py = b.ty ?? b.y;
          const r = b.radius ?? 40;
          const corrode = b.special ? this.perk(b.shooter, 'corrode') : 0;
          this.puddles.push({ shooter: b.shooter, x: px, y: py, r, life: ticks * PUDDLE_TICK * this.game.lastingMult(b.shooter), tick: 0, dmg: b.dmg * (b.strong ?? 1), dtype: b.dtype, cast: b.cast, k: (b.k ?? 1) * (b.strong ?? 1), ...(corrode ? { corrode } : {}) });
          // Volatile Brew: it bursts as it lands.
          const burst = b.special ? this.perk(b.shooter, 'burst') : 0;
          if (burst) {
            this.events.push({ type: 'nova', x: px, y: py, r, color: DAMAGE_TYPES[b.dtype ?? 'poison'].color });
            for (const o of [...this.enemies]) if (o.hp > 0 && hyp(o.x - px, o.y - py) <= r + o.r) this.hitWith(b.shooter, o, b.dmg * (b.strong ?? 1) * burst, px, py, b.crit, b.mode, true, true, b.dtype);
          }
        }
        continue;
      }
      for (const e of this.enemies) {
        if (b.life <= 0) break;
        const rr = e.r + (b.size ?? BULLET_RADIUS);
        const dx = e.x - b.x;
        const dy = e.y - b.y;
        if (dx * dx + dy * dy > rr * rr || e.hp <= 0 || b.hits.includes(e.id)) continue;
        b.hits.push(e.id);
        if (b.art && b.hits.length === 1 && (b.kind === 'spark' || b.kind === 'rock' || b.kind === 'spell')) this.events.push({ type: 'impact', x: b.x, y: b.y, a: Math.atan2(b.vy, b.vx), art: b.art, kind: b.kind });
        this.bulletHit(b, e);
        // Overpenetration: each kill lets it pierce one more.
        if (b.arts?.overpen && e.hp <= 0) b.pierce++;
        if (b.followThrough) {
          // A longbow arrow drives on through its target a short way, hitting anything just behind.
          b.life = b.followThrough / hyp(b.vx, b.vy);
          b.pierce = Infinity;
          b.followThrough = undefined;
        } else if (b.life > 0 && b.pierce-- <= 0) b.life = 0;
      }
    }
  }

  /** Breaks monsters' projectiles lying along the path a Hunter's shot just flew this tick. */
  private breakShotsOnPath(b: Bullet, dt: number): void {
    const x0 = b.x - b.vx * dt;
    const y0 = b.y - b.vy * dt;
    const len2 = (b.vx * dt) ** 2 + (b.vy * dt) ** 2 || 1;
    const rr = (b.size ?? BULLET_RADIUS) + SHOT_RADIUS;
    let broke = false;
    for (const s of this.shots) {
      if (s.life <= 0) continue;
      const t = Math.max(0, Math.min(1, ((s.x - x0) * b.vx * dt + (s.y - y0) * b.vy * dt) / len2));
      const dx = s.x - (x0 + b.vx * dt * t);
      const dy = s.y - (y0 + b.vy * dt * t);
      if (dx * dx + dy * dy > rr * rr) continue;
      s.life = 0;
      broke = true;
      this.events.push({ type: 'parry', who: b.shooter, x: s.x, y: s.y, a: Math.atan2(b.vy, b.vx) });
    }
    if (broke) this.shots = this.shots.filter((s) => s.life > 0);
  }

  /**
   * A ranged or magic shot's hit: it pushes the monster back (a bit more than other hits do) and splashes a share of
   * its damage onto the monsters packed around it (SHOT_SPLASH), which can set off its status effects too.
   */
  private shotSplash(b: Bullet, e: Enemy, mult: number): void {
    const speed = hyp(b.vx, b.vy) || 1;
    if (!e.boss && e.hp > 0) {
      const k = SHOT_SPLASH.knock * this.knockMult(b.shooter);
      e.kx += (b.vx / speed) * k;
      e.ky += (b.vy / speed) * k;
    }
    for (const o of [...this.enemies]) {
      if (o === e || o.hp <= 0) continue;
      if (hyp(o.x - e.x, o.y - e.y) > e.r + o.r + b.splash!) continue;
      this.hitWith(b.shooter, o, mult * SHOT_SPLASH.share, e.x, e.y, b.crit, b.mode, false, true, b.dtype);
    }
  }

  /** An Orb Scepter's bolt lands (on a monster, or at the end of its flight): it leaves an orb there. */
  private dropOrb(b: Bullet, x: number, y: number, mult: number, struck?: number): void {
    const g = this.game;
    b.orb = false;
    const life = SCEPTER_ORB.life * g.effectDurationMult(b.shooter);
    const r = (SCEPTER_ORB.radius * g.shooterRange(b.shooter, b.mode)) / MAIN_RANGE;
    // The monster it struck has had its hit; the orb is for the ones that come after.
    this.orbs.push({ who: b.shooter, x, y, r, life, max: life, dmg: mult * SCEPTER_ORB.share * (b.strong ?? 1), crit: b.crit, mode: b.mode, dtype: b.dtype, hit: new Set(struck === undefined ? [] : [struck]) });
  }

  /** Orbs fade; each monster that touches one is hurt by it, once. */
  private tickOrbs(dt: number): void {
    if (!this.orbs.length) return;
    for (const o of this.orbs) {
      o.life -= dt;
      for (const e of [...this.enemies]) {
        if (e.hp <= 0 || o.hit.has(e.id) || hyp(e.x - o.x, e.y - o.y) > o.r + e.r) continue;
        o.hit.add(e.id);
        this.hitWith(o.who, e, o.dmg, o.x, o.y, o.crit, o.mode, false, true, o.dtype);
      }
    }
    this.orbs = this.orbs.filter((o) => o.life > 0);
  }

  private bulletHit(b: Bullet, e: Enemy): void {
    const was = this.boost;
    const atk = this.curAtk;
    this.boost = (b.boost ?? 1) * (b.strong ?? 1);
    this.curAtk = b.atk ?? 0;
    try {
      this.bulletHitAs(b, e);
    } finally {
      this.boost = was;
      this.curAtk = atk;
    }
  }

  private bulletHitAs(b: Bullet, e: Enemy): void {
    if (b.kind === 'note') {
      // Reverberate: a music note, through everything in its path, slowing it.
      this.hitWith(b.shooter, e, b.dmg, b.x - b.vx, b.y - b.vy, b.crit, b.mode, true, true);
      if (b.slow && !e.boss) e.slow = Math.max(e.slow ?? 0, b.slow);
      return;
    }
    if (b.cast) {
      // A spell's projectile: a fireball bursts, the rest strike what they hit.
      if (b.kind === 'fireball') {
        const r = b.radius ?? 50;
        this.events.push({ type: 'explode', x: b.x, y: b.y, r, color: DAMAGE_TYPES[b.cast.dtype].color, magic: b.cast.dtype });
        for (const o of [...this.enemies]) if (o.hp > 0 && hyp(o.x - b.x, o.y - b.y) <= r + o.r) this.spellHit(b.cast, o, b.k ?? 1, b.x, b.y);
        b.life = 0;
      } else this.spellHit(b.cast, e, b.k ?? 1, b.x - b.vx, b.y - b.vy);
      return;
    }
    if (b.kind === 'blood') {
      // A blood bolt: Themus's special damage, and a bleed.
      this.hitWith(b.shooter, e, b.dmg, b.x - b.vx, b.y - b.vy, b.crit, b.mode, true, true);
      this.bleed(e, b.shooter, b.dmg);
      b.life = 0;
      return;
    }
    if (b.kind === 'riftbolt') {
      // A void bolt explodes where it strikes, hurting everything around (in Id's damage type, or a copy's).
      const r = b.radius ?? 30;
      const t = b.dtype ?? (b.shooter === 'main' ? undefined : hunterDef(b.shooter).special?.damageType) ?? 'void';
      this.events.push({ type: 'explode', x: b.x, y: b.y, r, color: DAMAGE_TYPES[t].color, magic: t, tint: DAMAGE_TYPES[t].color });
      for (const o of [...this.enemies]) if (o.hp > 0 && hyp(o.x - b.x, o.y - b.y) <= r + o.r) this.hitWith(b.shooter, o, b.dmg, b.x, b.y, b.crit, b.mode, true, true, b.dtype);
      b.life = 0;
      return;
    }
    if (b.kind === 'fireball') {
      const r = b.radius ?? 50;
      this.events.push({ type: 'explode', x: b.x, y: b.y, r, color: '#ff8a3d' });
      for (const o of [...this.enemies]) if (o.hp > 0 && hyp(o.x - b.x, o.y - b.y) <= r + o.r) this.hitWith(b.shooter, o, b.dmg, b.x, b.y, b.crit, b.mode, b.special, true, b.dtype);
      // Scorched Earth: the ground burns on for a while.
      const scorch = b.special ? this.perk(b.shooter, 'scorch') : 0;
      if (scorch) this.puddles.push({ shooter: b.shooter, x: b.x, y: b.y, r: r * 0.8, life: 2, tick: 0, dmg: b.dmg * (b.strong ?? 1) * scorch * PUDDLE_TICK, dtype: b.dtype ?? 'fire' });
      b.life = 0;
      return;
    }
    let mult = b.dmg;
    if (b.volley) {
      // Each extra bolt of the same volley on this monster hits harder (×1.5, ×2, ...).
      e.volleyHits = e.volley === b.volley ? (e.volleyHits ?? 0) + 1 : 0;
      e.volley = b.volley;
      mult *= 1 + (b.stack ?? 0) * e.volleyHits;
    }
    // A Flurry dagger only throws more from the first monster it strikes (not once it bounces or pierces on).
    this.flurryArmed = !(b.kind === 'dagger' && b.flurry && b.hits.length > 1);
    this.flurryDepth = b.flurry ?? 0;
    this.hitWith(b.shooter, e, mult, b.x - b.vx, b.y - b.vy, b.crit, b.mode, false, true, b.dtype);
    this.flurryArmed = false;
    // Pinning Shot: her arrows slow what they hit.
    if (b.kind === 'arrow' && !e.boss) {
      const pin = this.perk(b.shooter, 'pin');
      if (pin) e.slow = Math.max(e.slow ?? 0, pin);
    }
    if (b.splash !== undefined) this.shotSplash(b, e, mult);
    if (b.orb) this.dropOrb(b, e.x, e.y, mult, e.id);
    if (b.elem) this.elementalArrow(b, e);
    if (b.arts) this.shotArtsHit(b, e);
    if (b.blast) {
      // A Blast Dagger (or exploding round or arrow) goes off: everything around (the monster it struck included) takes the blast.
      this.events.push({ type: 'explode', x: e.x, y: e.y, r: b.blast.r, color: this.typeColor(b.shooter, b.mode) });
      for (const o of [...this.enemies]) if (o.hp > 0 && hyp(o.x - e.x, o.y - e.y) <= b.blast.r + o.r) this.hitWith(b.shooter, o, b.blast.k, e.x, e.y, undefined, b.mode);
      b.blast = undefined;
      b.life = 0;
    }
    if (b.kind === 'hammer' && b.slow) e.slow = Math.max(e.slow ?? 0, b.slow);
    if ((b.bounces ?? 0) > 0) {
      const next = this.nearest(e.x, e.y, RICOCHET_RANGE, b.hits);
      if (next) {
        const speed = hyp(b.vx, b.vy);
        const a = Math.atan2(next.y - e.y, next.x - e.x);
        b.vx = Math.cos(a) * speed;
        b.vy = Math.sin(a) * speed;
        b.life = (RICOCHET_RANGE + 20) / speed;
        b.bounces!--;
        b.pierce = 1; // keep flying after this hit
      }
    }
  }

  private tickPuddles(dt: number): void {
    for (const p of this.puddles) {
      p.life -= dt;
      p.tick -= dt;
      // Soul Chain: a haunt that ends sends its ghost on to haunt somewhere else.
      if (p.life <= 0 && p.haunt && (p.hops ?? 0) > 0) {
        const to = this.ghostSpot(p.shooter);
        this.ghosts.push({ shooter: p.shooter, x: p.x, y: p.y, tx: to.x, ty: to.y, chain: p.chain ?? 0, hops: p.hops! - 1 });
        p.hops = 0;
      }
      if (p.tick > 0) continue;
      p.tick = PUDDLE_TICK;
      // Corrosion: monsters in it take more from everyone.
      if (p.corrode) for (const e of this.enemies) if (e.hp > 0 && hyp(e.x - p.x, e.y - p.y) <= p.r + e.r) this.markFor(e, p.corrode, PUDDLE_TICK + 0.1);
      if (p.cast) {
        for (const e of [...this.enemies]) if (e.hp > 0 && hyp(e.x - p.x, e.y - p.y) <= p.r + e.r) this.spellHit(p.cast, e, p.k ?? 1, p.x, p.y);
      } else if (p.abs !== undefined) {
        // Burning sticks carry the chain they were left in.
        const was = this.chain;
        this.chain = p.chain ?? was;
        this.hitArea(p.x, p.y, p.r, p.abs, p.dtype ?? 'acid', p.shooter);
        this.chain = was;
      }
      else {
        // A haunt carries the chain its ghost was released in.
        const was = this.chain;
        if (p.haunt) this.chain = p.chain ?? was;
        for (const e of [...this.enemies]) if (e.hp > 0 && hyp(e.x - p.x, e.y - p.y) <= p.r + e.r) this.hitWith(p.shooter, e, p.dmg, p.x, p.y, undefined, undefined, true, false, p.dtype);
        this.chain = was;
      }
    }
    this.puddles = this.puddles.filter((p) => p.life > 0);
  }

  /** Lilith's ghosts fly to their spot, then settle into a haunt there (GHOSTS). */
  private tickGhosts(dt: number): void {
    if (!this.ghosts.length) return;
    for (const gh of this.ghosts) {
      const dx = gh.tx - gh.x;
      const dy = gh.ty - gh.y;
      const d = hyp(dx, dy);
      const step = GHOSTS.speed * dt;
      if (d > step) {
        gh.x += (dx / d) * step;
        gh.y += (dy / d) * step;
        continue;
      }
      gh.x = gh.tx;
      gh.y = gh.ty;
      const g = this.game;
      const life = GHOSTS.life * (1 + g.tree(gh.shooter).duration) * g.lastingMult(gh.shooter);
      this.puddles.push({ shooter: gh.shooter, x: gh.x, y: gh.y, r: GHOSTS.radius * g.radiusMult(gh.shooter), life, tick: 0, dmg: GHOSTS.damage, dtype: 'decay', haunt: true, chain: gh.chain, hops: gh.hops ?? Math.round(g.tree(gh.shooter).soulChain) });
      gh.chain = -1; // settled
    }
    this.ghosts = this.ghosts.filter((gh) => gh.chain >= 0);
  }

  /**
   * A monster died: Lilith's kills may release a ghost, and so may any death inside one of their haunts. It flies
   * from the body to a random spot on the field (at most GHOSTS.max ghosts and haunts at once).
   */
  private releaseGhost(shooter: Shooter, e: Enemy): void {
    const g = this.game;
    let owner: Shooter | null = null;
    if (shooter !== 'main' && hunterDef(shooter).haunt && g.rng() < this.chained(GHOSTS.chance + g.tree(shooter).ghosts)) owner = shooter;
    else {
      const h = this.puddles.find((p) => p.haunt && hyp(e.x - p.x, e.y - p.y) <= p.r + e.r);
      if (h && g.rng() < this.chained(GHOSTS.spread)) owner = h.shooter;
    }
    if (!owner) return;
    let n = this.ghosts.length;
    for (const p of this.puddles) if (p.haunt) n++;
    // Legion of Souls: more at once; Possession: they make for the thickest crowd.
    if (n >= GHOSTS.max + Math.round(this.perk(owner, 'ghostCap'))) return;
    const to = this.ghostSpot(owner);
    this.ghosts.push({ shooter: owner, x: e.x, y: e.y, tx: to.x, ty: to.y, chain: this.chain + 1 });
  }

  /** Item Prestige: a hit's overkill (× the monster's health), and the attack's crowd as it grows. */
  private featHit(e: Enemy, dmg: number, who: Shooter): void {
    const f = this.featsOf(who);
    if (dmg >= f.overkill * e.maxHp) this.game.prestigeHit(who, 'overkill', dmg / e.maxHp);
    if (!f.crowd.length || !this.curAtk) return;
    let hit = this.atkHits.get(this.curAtk);
    if (!hit) {
      // Only recent attacks are kept (a projectile outliving dozens more attacks is done hitting by then).
      if (this.atkHits.size > 64) this.atkHits.delete(this.atkHits.keys().next().value!);
      this.atkHits.set(this.curAtk, (hit = new Set()));
    }
    if (hit.has(e.id)) return;
    hit.add(e.id);
    if (f.crowd.includes(hit.size)) this.game.prestigeHit(who, 'crowd', hit.size);
  }

  /** The share of its health a Guardian is beaten at: 0, but for the Time Eater before it can be slain for good. */
  private winAtOf(e: Enemy): number {
    return e.type === 'timeEater' && this.game.timeEaterMortal ? 0 : enemyDef(e.type).winAt ?? 0;
  }

  private damage(e: Enemy, dmg: number, crit: boolean, dirX: number, dirY: number, shooter: Shooter = 'main', dtype: DamageType = 'physical'): void {
    if (e.hp <= 0 || e.phased || this.persisting?.e === e) return;
    if (e.mark) dmg *= 1 + e.mark.bonus;
    if (e.armor) {
      dmg = this.throughArmor(e, dmg);
      if (dmg <= 0) return;
    }
    // The whole hit counts toward the Hunter's damage (their DPS), overkill and all, not just the health it took.
    this.game.noteDealt(shooter, dmg);
    this.featHit(e, dmg, shooter);
    e.hp -= dmg;
    e.flash = 1;
    if (!e.boss) {
      const k = 90 * this.knockMult(shooter);
      e.kx += dirX * k;
      e.ky += dirY * k;
    }
    // (Past this many in a step there are far more numbers than can be shown.)
    if (++this.hitsShown <= MAX_HITS_SHOWN) this.events.push({ type: 'hit', x: e.x, y: e.y - e.r, dmg, crit, dtype, affinity: affinity(dtype, e.type) });
    // Some Guardians are beaten before their HP runs out (the Time Eater: at half).
    // (The Time Eater fights to the death once the Unbound Void Rift is yours, raging once at half: BREAK_FREE.)
    const rageAt = enemyDef(e.type).winAt ?? 0;
    if (e.type === 'timeEater' && this.game.timeEaterMortal && !e.raged && e.hp > 0 && rageAt && e.hp <= e.maxHp * rageAt) {
      e.raged = true;
      e.hp = e.maxHp * rageAt;
      this.persist(e, shooter, true);
      return;
    }
    const winAt = this.winAtOf(e);
    if (e.boss && e.hp > 0 && winAt && e.hp <= e.maxHp * winAt) {
      // The Time Eater doesn't simply fall: it persists (see PERSIST), and counts as beaten once it has faded away.
      if (e.type === 'timeEater') {
        e.hp = e.maxHp * winAt;
        this.persist(e, shooter);
        return;
      }
      e.hp = 0;
    }
    if (e.hp <= 0 && shooter !== 'main') {
      const t = this.game.tree(shooter);
      // Bloodfeast: a bleeding kill brings his Crimson Wave closer.
      if (t.feast && e.bleeds?.length) {
        const c = this.casterOf(shooter);
        if (c) c.specialCd = Math.max(0, c.specialCd - t.feast);
      }
      // Combustion: a burning monster he kills explodes (a short chain at most).
      if (t.combust && e.burn && this.combusting < 2) {
        this.combusting++;
        this.events.push({ type: 'explode', x: e.x, y: e.y, r: 45, color: '#ff8a3d' });
        for (const o of [...this.enemies]) if (o !== e && o.hp > 0 && hyp(o.x - e.x, o.y - e.y) <= 45 + o.r) this.hitWith(shooter, o, t.combust, e.x, e.y, undefined, undefined, true, true, 'fire');
        this.combusting--;
      }
    }
    if (e.hp <= 0) this.slain(e, shooter);
  }

  /** A monster has fallen: its rewards, and everything its death sets off. */
  private slain(e: Enemy, shooter: Shooter): void {
    // A summoner's minion is worth nothing: no gold, drops or kill credit.
    const reward: KillReward = e.minion ? { gold: 0, material: null, amount: 0 } : e.inRush ? this.game.rushDown(e.type) : this.game.registerKill(e.type, e.boss, shooter, !!e.golden);
    this.game.noteFieldGold(reward.gold);
    // A summoner that dies with minions to spare bursts into them (a Broodmother's brood).
    if (!e.minion && !e.boss && enemyDef(e.type).summoner?.onDeath) this.summonMinions(e, enemyDef(e.type).summoner!.onDeath!);
    if (e.golden) this.say(e.x, e.y - 18, `${txt('field.slain.gold', { gOLDEN_GOLD: GOLDEN_GOLD })}`, '#ffd84a', 12);
    if (this.zones.length) this.raiseFallen(e);
    if (!e.boss && !e.minion) {
      const st = this.game.statsOf(e.type);
      // Splitting Slime and Fire Starter (evolutions).
      if (st.split && !e.half && this.game.rng() < st.split) this.split(e);
      // Kill effects that hurt other monsters (sticks, bursts) roll their chance once more for each step down a
      // chain of them (see `chain`).
      // Its own drop (FIRE_TRAILS: a Toadstool's poisonous caps, a Treant's sap; twigs otherwise).
      const trail = FIRE_TRAILS[e.type];
      if (st.fireTrail && (e.burn || (trail?.poison && e.poison)) && this.game.rng() < this.chained(st.fireTrail))
        this.puddles.push({ shooter, x: e.x, y: e.y, r: STICKS_RADIUS, life: STICKS_LIFE, tick: PUDDLE_TICK, dmg: 0, abs: e.maxHp * STICKS_DAMAGE, dtype: trail?.dtype ?? 'fire', sticks: true, look: trail?.material, chain: this.chain + 1 });
      // Undead that rise again, and monsters that burst (evolutions).
      if (st.rise && !e.half && this.game.rng() < st.rise) this.rise(e);
      if (st.burst && this.game.rng() < this.chained(st.burst)) this.inChain(() => this.burstAt(shooter, e));
    }
    this.releaseGhost(shooter, e);
    // Withering Touch: a cursed monster's death passes the curse on.
    if (e.wither) this.spreadWither(e);
    this.bloodthirst(shooter);
    this.quickDrawKill(shooter);
    // Fireburst (an enchantment): monsters the weapon kills burst, hurting everything around them.
    const burst = this.game.killBurst(shooter);
    if (burst && this.game.rng() < this.chained(burst.chance)) this.inChain(() => this.abilityBurst(shooter, e.x, e.y, burst.radius, burst.base, burst.damageType, FIREBURST_MAX_GROW));
    this.events.push({ type: 'kill', x: e.x, y: e.y, enemy: e.type, boss: e.boss, reward, ...(e.boss ? { foe: e } : {}) });
    // Double or Nothing (Ted in this area).
    if (reward.luck === 'double') this.say(e.x, e.y - 14, '×2!', '#ffd84a', 11);
    else if (reward.luck === 'bust') this.say(e.x, e.y - 14, txt('field.slain.bust'), '#9a9aa8', 9);
  }

  /** Tap blast at a world position: damages every enemy in the radius. Works even while stunned. */
  tap(x: number, y: number): void {
    this.game.registerTap();
    this.blast(x, y, false);
  }

  /** A tap blast, and its tap ability's effect. An Arcane Echo's repeat (`echo`) only blasts: it sets off nothing. */
  private blast(x: number, y: number, echo: boolean): void {
    const g = this.game;
    const ability = g.tapAbility;
    const blast: Extract<FieldEvent, { type: 'blast' }> = { type: 'blast', x, y, color: ability ? DAMAGE_TYPES[g.tapDamageType].color : undefined };
    this.events.push(blast);
    const crit = g.rng() < g.critChanceOf('main');
    const dmg = g.tapDamage * (crit ? g.critMultOf('main') : 1) * (echo ? TAP_EFFECTS.echo.k : 1);
    const dtype = g.tapDamageType;
    const hit: Array<{ e: Enemy; dmg: number }> = [];
    for (const e of this.enemies) {
      if (e.hp <= 0) continue;
      const dx = e.x - x;
      const dy = e.y - y;
      const d = hyp(dx, dy);
      if (d > g.tapRadius + e.r) continue;
      // Guardians shrug off much of a tap blast (AreaDef.guardianTap), so the Hunters' own damage counts.
      const amount = dmg * this.typeMultOn(dtype, e) * g.typeBonus('main', dtype) * (e.boss ? this.guardianTap() : 1);
      this.damage(e, amount, crit, dx / (d || 1), dy / (d || 1), 'main', dtype);
      hit.push({ e, dmg: amount });
    }
    // An elemental tap ability sets off its effect on everything the blast hit (Flame Burst's and Frost Nova's only
    // when they're ready, and then the tap goes off with its spell: an explosion, a falling ice shard).
    const ignite = !echo && ability === 'flame' && this.flameCd <= 0 && hit.length > 0;
    if (ignite) this.flameCd = FLAME_BURST_COOLDOWN * g.cooldownMult('main');
    const freeze = !echo && ability === 'frost' && this.frostCd <= 0 && hit.length > 0;
    if (freeze) this.frostCd = FROST_NOVA.cooldown * g.cooldownMult('main');
    // The newer abilities: their effect goes off when ready (Withering Touch's and Sunburst's only on a tap that
    // found something to curse or strike).
    const def = ability ? tapAbilityDef(ability) : null;
    // Thunderclap: when ready, a tap that hits something calls the thunder down (each monster hit arcs a bolt).
    const zap = !echo && ability === 'thunder' && this.tapCd <= 0 && hit.length > 0;
    const ready = !echo && !!def?.cooldown && ability !== 'thunder' && this.tapCd <= 0 && (ability !== 'wither' || hit.length > 0);
    if (zap) this.tapCd = def!.cooldown! * g.cooldownMult('main');
    blast.spell = ignite || freeze || zap;
    for (const { e, dmg: amount } of hit) {
      if (e.hp <= 0) continue;
      if (ability === 'flame') {
        if (ignite) this.applyStatus(e, 'fire', amount, 'main');
      } else if (ability === 'frost') {
        if (freeze && !this.immuneTo(e, 'frost')) {
          const hold = FROST_NOVA.freeze * g.effectDurationMult('main') * (e.boss ? 0.25 : 1);
          e.held = Math.max(e.held ?? 0, hold);
          e.slow = Math.max(e.slow ?? 0, hold + FROST_TAP_CHILL * g.effectDurationMult('main'));
        }
      } else if (ability === 'thunder') {
        if (zap && !this.immuneTo(e, 'lightning')) this.arc(e, amount * STATUS.arc.share, 'main', { x, y, r: g.tapRadius * THUNDER_ARC_REACH });
      }
      else if (ability === 'miasma') this.applyStatus(e, 'acid', amount, 'main', g.procRarity('main'));
      else if (ability === 'venom') this.applyStatus(e, 'poison', amount, 'main', g.procRarity('main'));
      else if (ability === 'echo') this.applyStatus(e, 'arcane', amount, 'main', g.procRarity('main'));
      else if (ability === 'wither' && ready) {
        e.wither = { left: TAP_EFFECTS.wither.life * g.effectDurationMult('main'), amount: amount * TAP_EFFECTS.wither.k };
        this.applyStatus(e, 'decay', e.wither.amount, 'main');
      }
    }
    // Melting Miasma: when it's ready, the tap also leaves an acid puddle the size of the blast.
    if (!echo && ability === 'miasma' && this.miasmaCd <= 0) {
      this.miasmaCd = MIASMA_PUDDLE.cooldown * g.cooldownMult('main');
      const life = MIASMA_PUDDLE.ticks * PUDDLE_TICK * g.effectDurationMult('main');
      this.puddles.push({ shooter: 'main', x, y, r: g.tapRadius, life, tick: 0, dmg: 0, abs: g.tapDamage * MIASMA_PUDDLE.share, dtype: 'acid' });
    }
    if (ready && def) {
      this.tapCd = def.cooldown! * g.cooldownMult('main');
      this.tapEffect(def.id, x, y);
    }
    this.enemies = this.enemies.filter((e) => e.hp > 0);
  }

  /** A held Divine ability was tapped: it goes off as soon as it's ready (now, if it is). */
  fireDivine(uid: number): void {
    this.divineAsk = uid;
  }

  /**
   * Dev: plays the Divine ability of a kind of gear (`type`) now, from your Hunter, as if a stand-in piece of that kind
   * (a Very Rare one, the first rarity that can hold it) held it (its animation and its effect; no cooldown spent). False if one is already playing.
   */
  previewDivine(type: GearTypeKey): boolean {
    if (type === 'other' || this.divineAct) return false;
    const dv = DIVINES[type];
    const def = GEAR.find((d) => !d.unboundOf && d.rarity === 'veryRare' && gearTypeKey(d) === type) ?? GEAR.find((d) => !d.unboundOf && gearTypeKey(d) === type);
    if (!dv || !def) return false;
    this.game.timeFrozen = true;
    const at = this.spotOf(this.lead);
    const script = this.divineScript(dv, def, at.x, at.y);
    this.divineAct = { who: this.lead, uid: -1, dv, def, t: 0, ...at, script, path: this.divinePath };
    this.events.push({ type: 'say', x: at.x, y: at.y - 46, text: dv.name.toUpperCase(), color: dv.color, size: 14 });
    return true;
  }

  /** Where a Hunter stands on this field. */
  private spotOf(who: Shooter): { x: number; y: number } {
    const h = this.helpers.find((x) => x.id === who);
    return h ? { x: h.x, y: h.y } : { x: 0, y: 0 };
  }

  /** Starts the first Divine ability that's ready (and not held, unless tapped), if there's anything for it to do. */
  private checkDivine(): void {
    if (this.divineAct || this.persisting) return;
    const g = this.game;
    const ask = this.divineAsk;
    this.divineAsk = null;
    const live = this.enemies.some((e) => e.hp > 0 && !e.minion);
    for (const who of [this.lead, ...this.helpers.map((h) => h.id)])
      for (const d of g.divinesOf(who)) {
        if (g.divineCd(d.uid) > 0 || (g.divineHeld(d.uid) && ask !== d.uid)) continue;
        const k = d.dv.effect.kind;
        if ((k === 'clear' || k === 'bane' || k === 'stun' || k === 'golden') && !live) continue;
        g.spendDivine(d.uid);
        g.timeFrozen = true;
        const at = this.spotOf(who);
        const script = this.divineScript(d.dv, d.def, at.x, at.y);
        this.divineAct = { who, uid: d.uid, dv: d.dv, def: d.def, t: 0, ...at, script, path: this.divinePath };
        this.events.push({ type: 'say', x: at.x, y: at.y - 46, text: d.dv.name.toUpperCase(), color: d.dv.color, size: 14 });
        return;
      }
  }

  private runDivine(dt: number): void {
    const act = this.divineAct!;
    act.t += dt;
    // Its animation: the game's own attack effects, each at its moment.
    while (act.script.length && act.script[0].at <= act.t) this.events.push(act.script.shift()!.ev);
    if (act.t < DIVINE_FREEZE_SEC) return;
    this.divineAct = null;
    this.game.timeFrozen = false;
    this.landDivine(act);
  }

  /**
   * A Divine ability's animation, made of the attack effects the game already draws (sweeps, phantom weapons, slams,
   * beams, explosions, waves, spells), timed across the frozen moment: [seconds in, event], in order.
   */
  private divineScript(dv: DivineDef, def: GearDef, X: number, Y: number): Array<{ at: number; ev: FieldEvent }> {
    const T = DIVINE_FREEZE_SEC;
    const out: Array<{ at: number; ev: FieldEvent }> = [];
    const add = (at: number, ev: FieldEvent) => out.push({ at: at * T, ev });
    const col = dv.color;
    const foes = this.enemies.filter((e) => e.hp > 0).sort((a, b) => Math.atan2(a.y - Y, a.x - X) - Math.atan2(b.y - Y, b.x - X));
    const n = foes.length;
    const along = (i: number, from = 0.15, to = 0.8) => from + ((to - from) * i) / Math.max(1, n - 1);
    const reach = hyp(this.halfW, this.halfH);
    const rnd = (i: number) => {
      const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453;
      return v - Math.floor(v);
    };
    const spot = (i: number) => ({ x: (rnd(i) * 2 - 1) * this.halfW * 0.85, y: (rnd(i + 50) * 2 - 1) * this.halfH * 0.85 });
    const element: DamageType = def.damageType ?? 'radiant';
    const tints: DamageType[] = ['fire', 'frost', 'lightning', 'poison', 'acid', 'arcane', 'radiant', 'void', 'decay'];
    // Where it goes in turn (battle.ts draws the piece itself there: the thrown dagger, the teleports, the aim).
    const path: Array<{ x: number; y: number; at: number }> = [];
    this.divinePath = path;
    switch (dv.fx) {
      case 'afterimages':
        // The sword's afterimages (battle.ts draws the Hunter's own sprite at each spot) each sweep their blade.
        for (let i = 0; i < 14; i++) {
          const p = spot(i);
          add(0.58 + i * 0.02, { type: 'phantom', weapon: 'sword', x: p.x, y: p.y, a: rnd(i + 3) * 6.28, r: 90, arc: 2.6, color: col });
          add(0.6 + i * 0.02, { type: 'sweep', x: p.x, y: p.y, a: rnd(i + 3) * 6.28, arc: 2.6, r: 90, color: col, blade: true, heavy: true });
        }
        break;
      case 'blinks':
      case 'dash': {
        let px = X;
        let py = Y;
        foes.forEach((e, i) => {
          const t = along(i, 0.1, 0.85);
          path.push({ x: e.x, y: e.y, at: t });
          add(t, { type: 'beam', x1: px, y1: py, x2: e.x, y2: e.y, color: col, width: dv.fx === 'dash' ? 5 : 2, thrust: true });
          add(t + 0.02, { type: 'sweep', x: e.x, y: e.y, a: rnd(i) * 6.28, arc: 1.2, r: 30, color: col, blade: true });
          add(t + 0.02, { type: 'impact', x: e.x, y: e.y, a: rnd(i) * 6.28, art: 'physical', kind: 'spark' });
          px = e.x;
          py = e.y;
        });
        break;
      }
      case 'orbit':
        add(0.1, { type: 'phantom', weapon: 'glaive', x: X, y: Y, a: -Math.PI / 2, r: reach, arc: Math.PI * 2, color: col });
        for (let k = 0; k < 8; k++) add(0.15 + k * 0.08, { type: 'sweep', x: X, y: Y, a: -Math.PI / 2 + (k * Math.PI) / 4, arc: Math.PI / 4, r: reach, color: col, blade: true, heavy: true });
        break;
      case 'spearRain':
        foes.forEach((e, i) => {
          add(along(i, 0.2, 0.75), { type: 'phantom', weapon: 'spear', x: e.x, y: e.y - 70, a: Math.PI / 2, r: 80, arc: 0.3, color: col });
          add(along(i, 0.2, 0.75) + 0.08, { type: 'impact', x: e.x, y: e.y, a: Math.PI / 2, art: 'radiant', kind: 'spell' });
        });
        break;
      case 'quake':
        // The piece itself (hammer, gauntlet) is raised and slammed down (battle.ts), splitting the ground open: fissures
        // run out from it with spikes of rock bursting up along them and under each monster as the split reaches it
        // (battle.ts draws those, at the path's stops).
        add(0.3, { type: 'slam', x: X, y: Y, r: reach / 4, color: col });
        foes.forEach((e, i) => {
          const at = 0.34 + (hyp(e.x - X, e.y - Y) / reach) * 0.4;
          path.push({ x: e.x, y: e.y, at });
          add(at + 0.03, { type: 'impact', x: e.x, y: e.y, a: rnd(i) * 6.28, art: 'physical', kind: 'rock' });
        });
        break;
      case 'arrowStorm':
      case 'volley':
        for (let i = 0; i < 24; i++) {
          const p = spot(i + 100);
          add(0.1 + rnd(i) * 0.65, { type: 'spell', fx: 'arrows', x: p.x, y: p.y, r: 60, color: col });
        }
        foes.forEach((e, i) => add(along(i, 0.3, 0.8), { type: 'spell', fx: 'arrows', x: e.x, y: e.y, r: 40, color: col }));
        break;
      case 'starfall':
        add(0.05, { type: 'beam', x1: X, y1: Y, x2: X, y2: Y - reach, color: '#fffbe0', width: 6, thrust: true });
        foes.forEach((e, i) => add(along(i, 0.35, 0.8), { type: 'spell', fx: 'meteor', x: e.x, y: e.y, r: 30, color: '#fff2a8' }));
        break;
      case 'siege':
        // Crossbows drop into a line down the side of the field one by one (battle.ts, SIEGE_ROWS); once the last has
        // landed they fire, top to bottom, a bolt across the field each.
        for (let row = 0; row < SIEGE_ROWS; row++) {
          const y = -this.halfH + ((row + 0.5) / SIEGE_ROWS) * 2 * this.halfH;
          add(SIEGE_FIRE + row * 0.05, { type: 'beam', x1: -this.halfW, y1: y, x2: this.halfW, y2: y, color: col, width: 5, thrust: true });
        }
        foes.forEach((e) => {
          const row = Math.min(SIEGE_ROWS - 1, Math.max(0, Math.floor(((e.y + this.halfH) / (2 * this.halfH)) * SIEGE_ROWS)));
          add(SIEGE_FIRE + row * 0.05 + 0.02, { type: 'impact', x: e.x, y: e.y, a: 0, art: 'physical', kind: 'spark' });
        });
        break;
      case 'lockon':
        foes.forEach((e, i) => {
          path.push({ x: e.x, y: e.y, at: along(i, 0.1, 0.65) });
          add(along(i, 0.1, 0.65), { type: 'impact', x: e.x, y: e.y, a: rnd(i) * 6.28, art: 'fire', kind: 'spark' });
        });
        foes.forEach((e) => add(0.82, { type: 'explode', x: e.x, y: e.y, r: e.r * 2.5, color: col }));
        break;
      case 'ricochet':
      case 'chain': {
        let px = X;
        let py = Y;
        foes.forEach((e, i) => {
          const t = along(i, 0.1, 0.8);
          path.push({ x: e.x, y: e.y, at: t });
          add(t, { type: 'beam', x1: px, y1: py, x2: e.x, y2: e.y, color: dv.fx === 'chain' ? '#c8f0ff' : '#fff6c8', width: 3, zigzag: dv.fx === 'chain' });
          add(t, { type: 'impact', x: e.x, y: e.y, a: 0, art: dv.fx === 'chain' ? 'lightning' : 'radiant', kind: 'spell' });
          px = e.x;
          py = e.y;
        });
        break;
      }
      case 'turret':
        for (let k = 0; k < 36; k++) {
          const a = (k / 36) * 6.28 * 2;
          add(0.1 + k * 0.02, { type: 'beam', x1: X, y1: Y, x2: X + Math.cos(a) * reach, y2: Y + Math.sin(a) * reach, color: col, width: 3, thrust: true });
        }
        break;
      case 'elements':
        foes.forEach((e, i) => add(along(i, 0.2, 0.75), { type: 'explode', x: e.x, y: e.y, r: e.r * 3, color: col, magic: tints[i % tints.length] }));
        break;
      case 'cataclysm':
        for (let i = 0; i < 6; i++) {
          const p = spot(i + 200);
          add(0.15 + i * 0.1, { type: 'spell', fx: 'meteor', x: p.x, y: p.y, r: 90, color: col });
          add(0.25 + i * 0.1, { type: 'explode', x: p.x, y: p.y, r: 110, color: col, magic: element });
        }
        foes.forEach((e) => add(0.8, { type: 'explode', x: e.x, y: e.y, r: e.r * 2, color: col, magic: element }));
        break;
      case 'nova':
        // Out, back in (battle.ts draws the light rushing back to the orb), then out again across the whole field.
        add(0.15, { type: 'nova', x: X, y: Y, r: reach * 0.6, color: col, burst: true });
        add(0.62, { type: 'nova', x: X, y: Y, r: reach, color: col, burst: true });
        add(0.7, { type: 'nova', x: X, y: Y, r: reach * 0.8, color: '#ffffff' });
        break;
      case 'pages':
        add(0.1, { type: 'spell', fx: 'rune', x: X, y: Y, r: 50, color: col });
        foes.forEach((e, i) => add(along(i, 0.3, 0.8), { type: 'spell', fx: 'rise', x: e.x, y: e.y, r: 30, color: col }));
        break;
      case 'swarm':
        for (let k = 0; k < 4; k++) add(0.1 + k * 0.12, { type: 'wave', x: X, y: Y, r: reach, time: 1, color: col, notes: true });
        foes.forEach((e, i) => add(along(i, 0.35, 0.85), { type: 'spell', fx: 'wings', x: e.x, y: e.y, r: 30, color: col }));
        break;
      case 'shieldRush':
        // The Hunter charges across the field behind the shield, twice its size (battle.ts), bowling everything over.
        for (let k = 0; k < 8; k++) {
          const x = -this.halfW + ((k + 0.5) / 8) * 2 * this.halfW;
          add(SHIELD_RUSH[0] + ((SHIELD_RUSH[1] - SHIELD_RUSH[0]) * (k + 0.5)) / 8, { type: 'guard', x, y: Y });
        }
        foes.forEach((e) => add(SHIELD_RUSH[0] + (SHIELD_RUSH[1] - SHIELD_RUSH[0]) * ((e.x + this.halfW) / (2 * this.halfW)), { type: 'impact', x: e.x, y: e.y, a: 0, art: 'physical', kind: 'rock' }));
        break;
      case 'coins':
        foes.forEach((e, i) => add(along(i, 0.15, 0.75), { type: 'deathBurst', x: e.x, y: e.y, r: e.r * 2.5, color: '#ffd84a' }));
        break;
      case 'eye':
        add(0.05, { type: 'spell', fx: 'eye', x: 0, y: -this.halfH * 0.5, r: 60, color: col });
        foes.forEach((e, i) => add(along(i, 0.3, 0.8), { type: 'nova', x: e.x, y: e.y, r: e.r * 2, color: '#ffd84a' }));
        break;
      case 'roar':
        for (let k = 0; k < 4; k++) add(0.1 + k * 0.15, { type: 'wave', x: X, y: Y, r: reach, time: 0.8, color: col });
        break;
      case 'decree':
        foes.forEach((e, i) => add(along(i, 0.2, 0.75), { type: 'spell', fx: 'drop', x: e.x, y: e.y, r: 30, color: col }));
        break;
      case 'banish': {
        const kind = def.bane?.archetype;
        foes.forEach((e, i) => {
          if (kind && enemyDef(e.type).archetype === kind) add(along(i, 0.2, 0.75), { type: 'spell', fx: 'rune', x: e.x, y: e.y, r: 30, color: col });
        });
        break;
      }
      case 'clock':
        add(0.1, { type: 'spell', fx: 'rune', x: X, y: Y, r: 80, color: col });
        for (let k = 0; k < 3; k++) add(0.3 + k * 0.15, { type: 'wave', x: X, y: Y, r: reach * 0.6, time: 0.8, color: col });
        break;
      case 'eclipse':
        add(0.1, { type: 'spell', fx: 'sun', x: 0, y: -this.halfH * 0.45, r: 60, color: col });
        add(0.3, { type: 'nova', x: X, y: Y, r: reach, color: col });
        break;
      case 'overcharge':
      case 'clones':
      case 'aura':
      default: {
        const team: Array<{ who: Shooter; x: number; y: number }> = [{ who: this.lead, x: 0, y: 0 }, ...this.helpers.map((h) => ({ who: h.id as Shooter, x: h.x, y: h.y }))];
        team.forEach((m, i) => {
          if (dv.fx === 'overcharge') add(0.2 + i * 0.08, { type: 'beam', x1: m.x, y1: m.y - this.halfH, x2: m.x, y2: m.y, color: col, width: 3, zigzag: true });
          if (dv.bless) {
            add(0.2 + i * 0.05, { type: 'bless', art: dv.bless, x: m.x, y: m.y, color: col });
            return;
          }
          add(0.25 + i * 0.08, { type: 'rally', who: m.who, x: m.x, y: m.y });
          add(0.35 + i * 0.08, { type: 'nova', x: m.x, y: m.y, r: 60, color: col });
        });
      }
    }
    return out.sort((a, b) => a.at - b.at);
  }

  /** A Divine strike: a monster slain outright, a Guardian losing DIVINE_GUARDIAN_SHARE of its health (whatever its armor). */
  private divineStrike(e: Enemy, who: Shooter): void {
    if (e.hp <= 0) return;
    const armor = e.armor;
    e.armor = undefined;
    e.phased = false;
    this.damage(e, e.boss ? e.maxHp * DIVINE_GUARDIAN_SHARE : e.hp * 2 + 1, true, 0, 0, who, 'radiant');
    e.armor = armor;
  }

  private landDivine(act: NonNullable<Field['divineAct']>): void {
    const g = this.game;
    const ef = act.dv.effect;
    const live = () => this.enemies.filter((e) => e.hp > 0);
    switch (ef.kind) {
      case 'clear':
        g.killPay = DIVINE_PAY * (ef.pay ?? 1);
        try {
          for (const e of live()) this.divineStrike(e, act.who);
        } finally {
          g.killPay = 1;
        }
        break;
      case 'bane': {
        const kind = act.def.bane?.archetype;
        g.killPay = DIVINE_PAY;
        try {
          for (const e of live()) if (!e.boss && kind && enemyDef(e.type).archetype === kind) this.divineStrike(e, act.who);
        } finally {
          g.killPay = 1;
        }
        g.addDivineBuff('damage', 2, ef.sec);
        break;
      }
      case 'stun':
        for (const e of live()) {
          e.held = Math.max(e.held ?? 0, e.boss ? ef.sec * 0.25 : ef.sec);
          if (e.boss) continue;
          const d = hyp(e.x, e.y) || 1;
          const to = Math.max(d, this.spawnRadius * 0.85);
          e.x = (e.x / d) * to;
          e.y = (e.y / d) * to;
        }
        break;
      case 'golden':
        for (const e of live()) if (!e.boss && !e.minion) e.golden = true;
        break;
      case 'offline': {
        const got = g.skipTime(ef.sec);
        this.say(act.x, act.y - 30, `${txt('field.landDivine.minOfEarnings', { v: Math.round(ef.sec / 60) })}`, act.dv.color, 12);
        if (got.gold > 0) g.noteFieldGold(got.gold);
        break;
      }
      case 'cooldowns':
        this.tapCd = this.flameCd = this.frostCd = this.miasmaCd = this.dashCd = 0;
        this.leadCaster.specialCd = 0;
        for (const h of this.helpers) {
          h.specialCd = 0;
          h.dashCd = 0;
        }
        this.gearCd.clear();
        break;
      case 'buff':
        g.addDivineBuff(ef.stat, ef.mult, ef.sec);
        break;
    }
    this.enemies = this.enemies.filter((e) => e.hp > 0);
  }

  /** Retribution (Heavy armor's Divine ability): a broken shield charge blasts everything around the Hunter. */
  private divineThorns(who: Shooter, x: number, y: number): void {
    const g = this.game;
    const k = g.divineMult('thorns');
    const hit = g.shotDamage(who) * k;
    this.events.push({ type: 'thorns', x, y, r: 120 });
    for (const e of [...this.enemies]) if (e.hp > 0 && hyp(e.x - x, e.y - y) <= 120 + e.r) this.damage(e, hit * (e.boss ? this.guardianTap() : 1), false, 0, 0, who, 'physical');
  }

  /**
   * Reflex (a Regression node): the tap ability casts itself on the thickest crowd whenever its cooldown is ready,
   * or every REFLEX_IDLE_SEC for one without a cooldown (or a plain tap).
   */
  private reflex(dt: number): void {
    const g = this.game;
    const ab = g.tapAbility;
    let ready: boolean;
    let timed = false;
    if (ab === 'flame') ready = this.flameCd <= 0;
    else if (ab === 'frost') ready = this.frostCd <= 0;
    else if (ab === 'miasma') ready = this.miasmaCd <= 0;
    else if (ab && tapAbilityDef(ab).cooldown) ready = this.tapCd <= 0;
    else {
      timed = true;
      this.reflexWait -= dt;
      ready = this.reflexWait <= 0;
    }
    if (!ready) return;
    const live = this.enemies.filter((e) => e.hp > 0);
    if (!live.length) return;
    // The monster with the most others within the blast's reach (a sample, on a big field).
    const r = g.tapRadius;
    const pool = live.length > 40 ? live.filter((_, i) => i % Math.ceil(live.length / 40) === 0) : live;
    let best = pool[0];
    let most = -1;
    for (const e of pool) {
      let n = 0;
      for (const o of live) if (hyp(o.x - e.x, o.y - e.y) <= r) n++;
      if (n > most) [best, most] = [e, n];
    }
    if (timed) this.reflexWait = REFLEX_IDLE_SEC;
    this.blast(best.x, best.y, false);
  }

  /** How much of a tap a Guardian takes (the rest it shrugs off). */
  private guardianTap(): number {
    return areaDef(this.game.state.area).guardianTap ?? GUARDIAN_TAP_TAKEN;
  }

  /** A hit from your tap ability's effect: your tap damage, its type's strengths, a Guardian's shrug, a crit. */
  private tapHit(e: Enemy, base: number, dtype: DamageType, status: boolean): void {
    if (e.hp <= 0 || base <= 0) return;
    const g = this.game;
    const crit = g.rng() < g.critChanceOf('main');
    const amount = base * this.typeMultOn(dtype, e) * g.typeBonus('main', dtype) * (e.boss ? this.guardianTap() : 1) * (crit ? g.critMultOf('main') : 1);
    this.damage(e, amount, crit, 0, 0, 'main', dtype);
    if (status && e.hp > 0) this.applyStatus(e, dtype, amount, 'main', g.procRarity('main'));
  }

  /**
   * A never-beaten Guardian's hyper armor (GUARDIAN_ARMOR): what a hit really takes. Measured at full strength for
   * its first seconds, then scaled so the rest of its health takes the rest of `beatIn` seconds at that pace; and
   * never below a straight line from full to beaten over `beatIn` (so it can't be wiped, even by damage that grows),
   * nor faster than 1/`beatIn` of its health in any one second.
   */
  private throughArmor(e: Enemy, dmg: number): number {
    const a = e.armor!;
    const { measure, beatIn } = GUARDIAN_ARMOR;
    const t = this.game.guardianElapsed;
    const winHp = e.maxHp * this.winAtOf(e);
    if (t < measure) a.dealt += dmg;
    else {
      if (!a.set) {
        a.set = true;
        const pace = a.dealt / measure;
        const need = Math.max(0, e.hp - winHp) / Math.max(1, beatIn - t);
        a.k = pace > 0 ? Math.min(1, need / pace) : 1;
      }
      dmg *= a.k;
    }
    const floor = winHp + (e.maxHp - winHp) * Math.max(0, 1 - t / beatIn);
    dmg = Math.min(dmg, Math.max(0, e.hp - floor));
    // And never faster than its share a second (1/beatIn of its health, 3.3%), from its very first hit: what it may
    // still take refills at that rate and banks at most a second's worth, so time spent not hitting it can't be
    // cashed in as one big burst later.
    const rate = (e.maxHp - winHp) / beatIn;
    a.budget = Math.min(rate, (a.budget ?? 0) + Math.max(0, t - (a.at ?? 0)) * rate);
    a.at = t;
    dmg = Math.min(dmg, a.budget);
    a.budget -= dmg;
    return dmg;
  }

  /** The newer tap abilities' effects, where the tap landed (TAP_EFFECTS). */
  private tapEffect(id: TapAbilityId, x: number, y: number): void {
    const g = this.game;
    const R = g.tapRadius;
    const cast = (dtype: DamageType, base: number): SpellCast => ({ who: 'main', dtype, base, tap: true });
    switch (id) {
      case 'earth': {
        // The ground breaks: boulders roll out from the tap in every direction.
        const fx = TAP_EFFECTS.earth;
        const c = cast('physical', g.tapDamage);
        const turn = g.rng() * Math.PI * 2;
        this.events.push({ type: 'spell', fx: 'break', x, y, r: R * 0.6, color: DAMAGE_TYPES.physical.color });
        for (let i = 0; i < fx.count; i++) {
          const a = turn + (i / fx.count) * Math.PI * 2;
          this.zones.push({ kind: 'boulder', c, x: x + Math.cos(a) * 10, y: y + Math.sin(a) * 10, r: fx.r * g.radiusMult('main'), vx: Math.cos(a) * BOULDER.speed, vy: Math.sin(a) * BOULDER.speed, life: 12, max: 12, tick: 0, k: fx.k, touched: new Map() });
        }
        break;
      }
      case 'venom': {
        const fx = TAP_EFFECTS.venom;
        const life = fx.life * g.lastingMult('main');
        this.zones.push({ kind: 'poisonMist', c: cast('poison', g.tapDamage), x, y, r: R * fx.r, vx: 0, vy: 0, life, max: life, tick: 0, k: fx.k, touched: new Map() });
        break;
      }
      case 'sun': {
        // The toughest monster near the tap (Guardians included) takes the beam.
        const fx = TAP_EFFECTS.sun;
        const reach = R * fx.reach;
        let target: Enemy | null = null;
        for (const e of this.enemies) if (e.hp > 0 && hyp(e.x - x, e.y - y) <= reach + e.r && (!target || e.hp > target.hp)) target = e;
        if (!target) break;
        const c = cast('radiant', g.tapDamage);
        for (let i = 0; i < fx.hits; i++) this.spellHits.push({ c, t: i * 0.25, x: target.x, y: target.y, r: R * fx.r, k: fx.k, fx: i === 0 ? 'sun' : undefined });
        break;
      }
      case 'echo':
        this.tapEchoes.push({ x, y, t: TAP_EFFECTS.echo.delay });
        break;
      case 'collapse': {
        const fx = TAP_EFFECTS.collapse;
        const life = fx.life * g.lastingMult('main');
        this.zones.push({ kind: 'gravityAnchor', c: cast('void', g.tapDamage * fx.k), x, y, r: R * fx.r, vx: 0, vy: 0, life, max: life, tick: 0, k: fx.tick / fx.k, touched: new Map() });
        this.events.push({ type: 'spell', fx: 'anchor', x, y, r: R * fx.r, color: DAMAGE_TYPES.void.color });
        break;
      }
      default:
        break;
    }
  }

  /** Withering Touch: a cursed monster died, so the nearest few around it take up the curse. */
  private spreadWither(from: Enemy): void {
    const w = from.wither!;
    from.wither = undefined;
    const fx = TAP_EFFECTS.wither;
    const near = this.enemies
      .filter((o) => o !== from && o.hp > 0 && !o.wither && hyp(o.x - from.x, o.y - from.y) <= fx.reach + o.r)
      .sort((p, q) => hyp(p.x - from.x, p.y - from.y) - hyp(q.x - from.x, q.y - from.y))
      .slice(0, fx.spread);
    for (const o of near) {
      this.events.push({ type: 'beam', x1: from.x, y1: from.y, x2: o.x, y2: o.y, color: DAMAGE_TYPES.decay.color, width: 2 });
      o.wither = { left: fx.life * this.game.effectDurationMult('main'), amount: w.amount };
      this.applyStatus(o, 'decay', w.amount, 'main');
    }
  }
}
