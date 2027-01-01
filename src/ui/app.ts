import { PRESTIGE } from '../core/prestige';
import { bigText, prestigeBonusText, prestigeFeatText } from '../core/prestigeText';
import {
  modSlotCount,
  isUnboundId,
  unboundBase,
  UNBOUND_GEAR,
  SPELLS,
  staffSpell,
  ASCEND_LEVEL,
  ASCEND_NODE,
  WEAPON_CLASSES,
  SKILL_RECOVERY,
  WEAPON_ARCHETYPES,
  weaponArchetype,
  type SummonType,
  SUMMON_ARCHETYPE,
  HELPER_FIRE_RATE,
  BASE_FIRE_RATE,
  withArchetype,
  MAX_LEVEL,
  MAIN_ASCEND_LEVEL,
  MAIN_MAX_LEVEL,
  EMPOWER_SESSIONS_PER_LEVEL,
  MAX_MONSTER_LEVEL,
  EMPOWER_UNLOCK_KILLS,
  enemyDef,
  FLYING,
  GUARDIAN_ENEMY,
  GUARDIAN_MOVES_ON,
  guardianName,
  EMPOWER,
  type EnemyId,
  type TreeNode,
  type TreeStat,
  perkLine,
  type EvoStat,
  RESIST_MULT,
  WEAK_MULT,
  DAMAGE_TYPES,
  type DamageType,
  type WeaponClass,
  type WeaponClassDef,
  type WeaponArchetype,
  archetypeText,
  slotAccepts,
  areaDef,
  areaEnemies,
  AREAS,
  ARCHETYPES,
  describeGear,
  describeEffect,
  effectBase,
  ARMOR_TYPES,
  ACC_TYPES,
  EXPERT_BUFFS,
  EXPERT_BUFF_CAP,
  EXPERT_BUFF_PER,
  EXPERT_CHARGES,
  EXPERT_LUCKY_CHARGES,
  TRINKET_TYPES,
  gearStarPower,
  enemyDrops,
  enemyExtraDrops,
  dropRarity,
  lootChance,
  SUMMON_TYPES,
  tomeSummonType,
  gearSummonAbility,
  ENEMIES,
  enemyUnlockCost,
  GEAR,
  gearArea,
  materialDepth,
  type GearId,
  recipeOrder,
  materialOrder,
  GEAR_KINDS,
  MAX_STARS,
  itemLevel,
  itemMaxStars,
  gearCost,
  gearColor,
  gearDef,
  gearTypes,
  SPECIAL_TYPE,
  gearTotals,
  gearSummary,
  hitText,
  weaponHit,
  HUNTERS,
  hunterDef,
  hunterAbilities,
  hunterWeaponsNote,
  MAIN_ABILITIES,
  MAIN_SHORT,
  TAP_ABILITIES,
  tapAbilityDef,
  type TapAbilityId,
  TOTEM_MAX_SEC,
  ATTUNEMENTS,
  attunable,
  pieceDef,
  attunementDef,
  type AttunementDef,
  TOTEM_WIN_SEC,
  ITEMS,
  materialDef,
  itemDef,
  MATERIALS,
  nextAreaOf,
  EVENTS,
  eventDef,
  type EventDef,
  RARITIES,
  REFINES,
  ENCHANTS,
  ENERGY_AD,
  ENERGY_MAX,
  ENERGY_REGEN,
  ENERGY_ADS_PER_DAY,
  ENERGY_MAX_NO_ADS,
  ENERGY_BAR_SEGMENTS,
  DAILY_QUEST_COUNT,
  WEEKLY_QUEST_COUNT,
  GEMS_CHECKIN,
  GEMS_DAILY,
  GEMS_WEEKLY,
  questText,
  PREMIUM_IDS,
  PREMIUM_ITEMS,
  PREMIUM_UPGRADES,
  BOOSTS,
  BOOST_IDS,
  BOOST_TIERS,
  type BoostId,
  premiumItem,
  premiumName,
  SHARD_ICON,
  REGRESSION_LINKS,
  REGRESSION_RINGS,
  RUSH_SPOILS,
  divineOf,
  divineCooldownOf,
  LIMITLESS_FLOOR,
  REGRESSION_TREE,
  regNode,
  type RegNode,
  type RegKind,
  GEAR_WORTH_WEIGHT,
  AUTO_EMPOWER_SHARES,
  MERCHANT_GEMS,
  type Quest,
  MINIGAME_BUFFS,
  homeEvent,
  echoGame,
  echoChangesIn,
  pinEcho,
  STATUS,
  UNIQUE_EFFECTS,
  type GearEffect,
  minigameStars,
  SONGS,
  songDef,
  type SongId,
  BOSS_MATERIAL_DROP,
  GUARDIAN_GOLD_MULT,
  GUARDIAN_TIME,
  EXPERT_MULT,
  type MinigameId,
  isUniqueEnchant,
  enchantTierHit,
  modValue,
  modPower,
  modPerfect,
  STATION_CAPACITY,
  type AreaId,
  type EnemyDef,
  type GearDef,
  type GearStat,
  type HunterDef,
  type HunterId,
  type SlotDef,
  type ItemDef,
  type MaterialId,
  type Rarity,
  effectChance,
  eventEnergyCost,
} from '../core/balance';
import { fmt, fmtDps, fmtTime, grouped } from '../core/format';
import { DEV_FLAGS, devAccess, onDevAccess } from '../core/devFlags';
import { Game, type FarmRates, type Shooter, type TreeKind, type MinigamePay } from '../core/game';
import type { OfflineResult } from '../core/offline';
import { COOLDOWN_POSITIONS, deserialize, newGame, EMPOWER_AMOUNTS, TAB_IDS, TRAIN_AMOUNTS, type GameState, type GearMod, type AudioSettings, type BuyAmount, type CooldownPos, type DpsCorner, type FxKey, type IndicatorStyle, type GearItem, type TabId, type Wearer } from '../core/state';
import { drawEventBackdrop, loadMonsterArt, portraitsDrawn, queuePortrait } from '../render/battle';
import { wipes } from '../render/kept';
import { drawFramedBar, drawFramedSegments, TIMER_COLOR } from '../render/hudBars';
import { adStatus, showRewardedAd, type AdSpot } from './ads';
import { askNotifications, notificationsAllowed, notificationsAvailable } from './notify';
import { GEM_PACKS, loadPrices, purchase, REMOVE_ADS, restorePurchases, STORE_TEST_MODE, type Product } from './store';
import { gearIconUrl, spriteUrl } from '../render/sprites';
import { warmPictures } from './warmup';
import { emojiImg } from './emojiIcons';
import { MATERIAL_SPRITES } from '../core/materialSprites';
import { GEAR_SPRITES } from '../core/gearSprites';
import { NODE_SPRITES } from '../core/nodeSprites';
import { TAP_ART } from '../core/cooldownArt';
import { tintedIconUrl } from '../render/cdIcons';
import { hunterIconHtml } from './hunterIcons';
import { startMarket } from './market';
import { startStardust } from './stardust';
import { buzz, setHaptics } from './haptics';
import { applyOrientation } from './orientation';
import { checkDevAccount } from './devAccount';
import { perfOn, setPerfOn } from './perfMeter';
import { AREA_MUSIC, GUARDIAN_MUSIC, MINIGAME_MUSIC, SONG_MUSIC, playMusic, setMusicVolume, SWARM_MUSIC } from './music';
import { audioStatus, battleSfx, pressSound, setSfxVolume, sfx } from './sound';
import { JOURNAL, type JournalEntry } from '../core/journal';
import { App as CapApp } from '@capacitor/app';
import { MINIGAMES, runMinigame } from './minigames';
import { decodeSaveCode, encodeSaveCode } from '../core/saveCode';
import { earningsOver } from '../core/earnings';
import { applyAreaTheme, applyUiStyle } from './theme';
import './texts';
import { localNumber, plural, tx, txp, txt } from '../core/textRegistry';
import { chooseLanguage, language, LANGUAGES } from '../core/lang';
import { playCutscene, TIME_EATER_CUTSCENE } from './cutscene';
import { regress, startGold } from '../core/regression';
import { Capacitor } from '@capacitor/core';
import { FEEDBACK_KINDS, FEEDBACK_MAX, feedbackReady, feedbackWait, sendFeedback, type FeedbackKind } from './feedback';
import { BOARDS, boardDef, boardFor, boardName, periodEnds, type Board, type Period } from '../core/leaderboards';
import { loadBoard, myBoardName, rerollName, scoreRanks, setUploads, signedIn, uploadsOn, type BoardView } from './leaderboard';
import { ACCOUNTS_READY, AccountError, currentUser, deleteAccount, resetPassword, signIn, signInEmail, signOut, type AuthProvider } from './account';
import { copyTurnedAway, signInReport } from './signInReport';
import { cloudSaveNow, cloudStatus, type SaveSummary } from './cloudSave';
import { applyFont, fontDef, FONTS } from './fonts';
import { GainPops } from './gainPops';
import { EYE_COLORS, HAIR_COLORS, LOOK_BODIES, LOOK_HEADS, SKIN_TONES, headName, partLevel, partName, type LookPart, type MainLook } from '../core/mainLook';
import { applyMainLook, buildMainSheet } from '../render/mainSheet';
import { HUNTER_SHEETS } from '../render/hunterSheets';
import { ACC_TAG_ICONS, TRINKET_TAG_ICONS, ARCHETYPE_TAG_ICONS, ARMOR_TAG_ICONS, BONUS_TAG_ICONS, DAMAGE_TAG_ICONS, EFFECT_TAG_ICONS, FEATURE_TAG_ICONS, SPECIAL_TAG_ICON, SUMMON_TAG_ICONS, tagIconHtml } from './tagIcons';

type Tab = TabId;
/** The one-time tips (see App.tips), as the envelope keeps them. */
type TipId = 'events' | 'train' | 'wolf' | 'craft' | 'empower' | 'minigames' | 'quests' | 'feedback' | 'quickTrain' | 'salvage' | 'unbound';
/** What treeView needs to draw and drive a skill or evolution tree. */
interface TreeAdapter {
  nodes: TreeNode[];
  /** Which tree this is in NODE_SPRITES ("main", a Hunter id, + "+" for Ascended, or "evo:<monster>"). */
  spriteTree: string;
  rank: (id: string) => number;
  points: () => number;
  active: () => boolean;
  inactiveText: string;
  waitText: () => string;
  pointName: string;
  /** The same in the plural ("skill points"). */
  pointNames: string;
  reachable: (id: string) => boolean;
  canLearn: (id: string) => boolean;
  learn: (id: string) => boolean;
  verb: string;
  /** Why a node is still closed beyond its prerequisites (e.g. kills needed), or null. */
  gate?: (id: string) => string | null;
  /** Nodes not shown yet (the Ascend node until the first tree is complete). */
  hidden?: (id: string) => boolean;
  /** Points spent in the tree and needed before a row opens (null if the row has no gate). */
  rowGate?: (row: number) => { have: number; need: number } | null;
  /** Called after a node is learned. */
  after?: (id: string) => void;
  /** What a node's stats are now, and what they'd be with one more rank (null at max): real values, e.g. "Horde size 2–4". */
  preview?: (n: TreeNode) => { current: string[]; next: string[] | null };
}
const INV_SUBS = ['equipment', 'crafting', 'materials'] as const;
type InvSub = (typeof INV_SUBS)[number];
/** Inventory Equipment filters. Types cycle in this order; weapons are split by how they fight. */
const INV_TYPES = [
  { id: 'all', name: txt('app.INV_TYPES.allTypes'), icon: '🎒' },
  // A plain sword from the weapon pack (the emoji's crossed swords read as an ability, not a weapon type).
  { id: 'melee', name: txt('app.INV_TYPES.melee'), icon: `<img class="ei" src="${gearIconUrl('weapons/001')}" alt="">` },
  { id: 'ranged', name: txt('app.INV_TYPES.ranged'), icon: '🏹' },
  { id: 'magic', name: txt('app.INV_TYPES.magic'), icon: '🪄' },
  { id: 'armor', name: txt('app.INV_TYPES.armor'), icon: '🦺' },
  { id: 'accessory', name: txt('app.INV_TYPES.accessories'), icon: '💍' },
  { id: 'upgrades', name: txt('app.INV_TYPES.upgrades'), icon: '⛺' },
] as const;
type InvType = (typeof INV_TYPES)[number]['id'];
const LEVEL_FILTERS = [
  { id: 'any', name: txt('app.LEVEL_FILTERS.any'), min: 0, max: Infinity },
  { id: '1', name: '1★', min: 1, max: 1 },
  { id: '2', name: '2★', min: 2, max: 2 },
  { id: '3', name: '3★', min: 3, max: 3 },
  { id: '4', name: '4★', min: 4, max: 4 },
  { id: '5', name: '5★', min: 5, max: 5 },
] as const;
type LevelFilter = (typeof LEVEL_FILTERS)[number]['id'];
interface InvFilter {
  type: InvType;
  rarity: Rarity | 'any';
  level: LevelFilter;
  /** A damage type, or 'special' for Special weapons (Elemental Cataclysm). */
  dtype: DamageType | 'any' | 'special';
  /** A stat the piece raises (area size, crit, attack speed...), for building toward one. */
  bonus: GearStat | 'any';
}
const NO_FILTER: InvFilter = { type: 'all', rarity: 'any', level: 'any', dtype: 'any', bonus: 'any' };
/** The Bonuses filter: every stat gear can raise, in the order a player thinks of them. */
const BONUS_FILTERS: Array<{ id: keyof typeof BONUS_TAG_ICONS; name: string }> = [
  { id: 'damage', name: txt('app.BONUS_FILTERS.damage') },
  { id: 'rate', name: txt('app.BONUS_FILTERS.attackSpeed') },
  { id: 'crit', name: txt('app.BONUS_FILTERS.critChance') },
  { id: 'radius', name: txt('app.BONUS_FILTERS.areaSize') },
  { id: 'range', name: txt('app.BONUS_FILTERS.range') },
  { id: 'pierce', name: txt('app.BONUS_FILTERS.pierce') },
  { id: 'stun', name: txt('app.BONUS_FILTERS.stunTime') },
  { id: 'guard', name: txt('app.BONUS_FILTERS.shield') },
  { id: 'cooldown', name: txt('app.BONUS_FILTERS.abilityCooldowns') },
  { id: 'critDamage', name: txt('app.BONUS_FILTERS.critDamage') },
  { id: 'statusChance', name: txt('app.BONUS_FILTERS.statusChance') },
  { id: 'duration', name: txt('app.BONUS_FILTERS.statusPower') },
  { id: 'abilityPower', name: txt('app.BONUS_FILTERS.abilityPower') },
  { id: 'meleeDamage', name: txt('app.BONUS_FILTERS.meleeDamage') },
  { id: 'bowDamage', name: txt('app.BONUS_FILTERS.bowDamage') },
  { id: 'gunDamage', name: txt('app.BONUS_FILTERS.gunDamage') },
  { id: 'magicDamage', name: txt('app.BONUS_FILTERS.magicDamage') },
  { id: 'gold', name: txt('app.BONUS_FILTERS.gold') },
  { id: 'drops', name: txt('app.BONUS_FILTERS.drops') },
  { id: 'flurry', name: txt('app.BONUS_FILTERS.flurry') },
  { id: 'rally', name: txt('app.BONUS_FILTERS.rally') },
  { id: 'knockback', name: txt('app.BONUS_FILTERS.knockback') },
];
/** Does a gear recipe match a filter (its type, rarity, damage type and bonus; stars aside)? */
const gearMatches = (gd: GearDef, f: InvFilter): boolean =>
  (f.type === 'all' || GEAR_TYPE[gd.kind] === f.type) &&
  (f.rarity === 'any' || gd.rarity === f.rarity) &&
  (f.dtype === 'any' || (f.dtype === 'special' ? !!gd.special : gearTypes(gd).includes(f.dtype))) &&
  (f.bonus === 'any' || (gearTotals(gd, 1)[f.bonus] ?? 0) > 0);
const filtering = (f: InvFilter): boolean => f.type !== 'all' || f.rarity !== 'any' || f.level !== 'any' || f.dtype !== 'any' || f.bonus !== 'any';
/** The chips under a Filter button: one per active filter, then Clear. */
function filterChips(chips: HTMLElement, f: InvFilter, clear: () => void): void {
  chips.innerHTML = '';
  // The type is picked with the quick Type selector (tap Filter), so it gets no tag: only what the full Filter
  // page sets (hold Filter) shows here.
  if (f.rarity !== 'any') {
    const c = el('span', 'filter-chip', RARITIES[f.rarity].name);
    c.style.color = RARITIES[f.rarity].color;
    chips.appendChild(c);
  }
  if (f.level !== 'any') chips.appendChild(el('span', 'filter-chip')).innerHTML = starLabel(LEVEL_FILTERS.find((l) => l.id === f.level)!.name);
  if (f.dtype !== 'any') {
    const dt = f.dtype === 'special' ? SPECIAL_TYPE : DAMAGE_TYPES[f.dtype];
    const c = el('span', 'filter-chip');
    c.innerHTML = `${f.dtype === 'special' ? specialIcon() : dtIcon(f.dtype)} ${dt.name}`;
    c.style.color = dt.color;
    chips.appendChild(c);
  }
  if (f.bonus !== 'any') {
    const b = BONUS_FILTERS.find((x) => x.id === f.bonus)!;
    chips.appendChild(el('span', 'filter-chip')).innerHTML = `${tagIconHtml(BONUS_TAG_ICONS[b.id])} ${b.name}`;
  }
  if (filtering({ ...f, type: 'all' })) {
    const btn = el('button', 'filter-clear', txt('app.filterChips.clear'));
    btn.addEventListener('click', clear);
    chips.appendChild(btn);
  }
}
/** Which filter type a gear kind falls under ('weapon' gear is ranged: bows, crossbows, rifles). */
const GEAR_TYPE: Record<string, InvType> = { weapon: 'ranged', melee: 'melee', magic: 'magic', armor: 'armor', accessory: 'accessory' };

const $ = <T extends HTMLElement = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector(sel) as T;

/** Who an Upgrade affects: every Hunter, or one area's monsters. */
/** Holding an area tile this long travels there; two taps this close together open its details (and a Hunter's or monster's tile). */
const AREA_HOLD_MS = 1000;
/** Holding Train, Empower, a skill-point badge or an evolution badge this long (ms) buys the most it can. */
const MAX_HOLD_MS = 600;
const DOUBLE_TAP_MS = 350;
/** One-time tips wait at least this long after the last popup opened or closed. */
const POPUP_GAP_MS = 30_000;
/** How long a press is held to count as a long press (a worn piece in Inventory: its wearer's slot picker). */
const LONG_PRESS_MS = 500;
/** Holding a tab this long raises (or drops) the full-screen menu. */
const MENU_HOLD_MS = 450;
/** How long a hold on Train, Empower or a skill point waits before the max-training bar comes up (so a tap never flashes it). */
const HOLD_BAR_DELAY_MS = 250;
/** The salvaging tip comes up once the inventory holds this many pieces. */
const SALVAGE_TIP_ITEMS = 100;
/** Salvaging a piece above this many stars (or with modifiers) asks first (Settings: Confirm salvage). */
const SALVAGE_ASK_STARS = 2;
/** Seconds after the Time Eater is beaten (persisting) before its pop-up: once it has faded away on the field. */
const PERSISTS_POPUP_DELAY = 2000;

/** An Upgrade's name, in the Unbound rainbow for an Unbound area's Totem. */
const itemName = (it: ItemDef): string => (it.unboundOf ? `<span class="ub-name">${it.name}</span>` : it.name);
const upgradeReach = (it: ItemDef): string => (it.raises ? txt('app.upgradeReach.temporary') : it.once ? txt('app.upgradeReach.craftedOnce') : txt('app.upgradeReach.worksInEveryArea'));

/** A star rank for inside a `.stars` element: filled stars, then the rest dimmed. */
/** A piece's stars: the drawn star (public/ui/star.png), gold for each it has, grey for the rest up to MAX_STARS. */
const starsHtml = (n: number): string => `${'<i class="star on"></i>'.repeat(n)}${'<i class="star"></i>'.repeat(Math.max(0, MAX_STARS - n))}`;
/** One gold star, in a line of text ("Now 3★", "1★"): the number in its own span, so an upgrade can reveal just it. */
const STAR_ICON = '<i class="star on"></i>';
const starLabel = (s: string): string => s.replace(/(\d+)★/g, `<span class="st-n">$1</span>${STAR_ICON}`).replace(/★/g, STAR_ICON);
/** A piece of gear's icon: its pixel art when it has some (GEAR_SPRITES), otherwise its emoji. */
/** A tree node's pixel icon (see NODE_SPRITES), or its emoji. */
const nodeIcon = (t: { spriteTree: string }, n: TreeNode, cls = 'gi'): string => {
  const url = gearIconUrl(NODE_SPRITES[`${t.spriteTree}/${n.id}`]);
  return url ? `<img class="${cls}" src="${url}" alt="">` : n.icon;
};
/** An Upgrade's icon: its pixel sprite if it has one (the Energy Potions), otherwise its emoji. */
const upgradeIcon = (it: Pick<ItemDef, 'icon' | 'sprite'>): string => {
  const url = it.sprite ? gearIconUrl(it.sprite) : null;
  return url ? `<img class="gi" src="${url}" alt="">` : it.icon;
};

/** On the web, how long from launch the loading screen may wait for icons still coming in (its own shortest time, SPLASH_MIN_MS). */
const WEB_SPLASH_MS = 3000;
/** Loot closer together than this (ms) goes to the pick-ups instead of a pop-up each. */
const LOOT_POPUP_GAP = 3000;
/** No loot pop-up for this long after the game opens or comes back to the screen. */
const LOOT_OPEN_QUIET = 1000;

const gearIcon = (gd: GearDef): string => {
  // An Unbound copy looks like its original (its frame says it's Unbound).
  const url = gearIconUrl(GEAR_SPRITES[unboundBase(gd.id) as keyof typeof GEAR_SPRITES]);
  return url ? `<img class="gi" src="${url}" alt="">` : gd.icon;
};

/**
 * Sets an element's HTML only when it changed: refreshes run several times a second, and rewriting identical
 * HTML still costs a restyle and an emoji-to-icon pass every time.
 */
const htmlCache = new WeakMap<Element, string>();
function setHtml(e: Element, html: string): void {
  if (htmlCache.get(e) === html) return;
  htmlCache.set(e, html);
  e.innerHTML = html;
}

/** The text an element shows, its icons and stars read as the emoji they stand for (see emojiIcons.ts); null if it holds anything else. */
function shownText(e: Element): string | null {
  let s = '';
  for (let n = e.firstChild; n; n = n.nextSibling) {
    if (n.nodeType === Node.TEXT_NODE) s += (n as Text).data;
    else if (n instanceof HTMLImageElement && n.className.startsWith('ei')) s += n.alt;
    else if (n instanceof HTMLElement && n.classList.contains('star') && !n.firstChild) s += n.classList.contains('on') ? '★' : '☆';
    else return null;
  }
  return s;
}

/**
 * Sets an element's text only when it changed, for the refreshes: writing the same text again still made the page work
 * out that part's style and layout, and paint it (hundreds of labels, several times a second).
 */
function setText(e: Element, text: string): void {
  if (shownText(e) !== text) e.textContent = text;
}

/**
 * An Unbound monster's line: tagged Unbound, with how much more health and gold it has than its original (same
 * name; the Unbound area's strength). Empty for a monster whose area isn't Unbound.
 */
function unboundLine(g: Game, def: EnemyDef): string {
  if (!g.isUnbound(def.area)) return '';
  const u = g.areaStats(def.area);
  const o = areaDef(def.area);
  const x = (v: number) => `×${fmt(v)}`;
  return `<div class="ub-line"><span class="ub-tag">${txt('app.unboundLine.unbound')}</span> ${txt('app.unboundLine.healthGoldDropsUnbound', { v: x(u.hp / o.hp), v2: x(u.gold / o.gold) })}</div>`;
}

/** A material's icon (its pixel art, or its coloured gem if it has none); size '' inline or 'big'. */
const gemHtml = (m: MaterialId, size = ''): string => {
  const url = gearIconUrl(MATERIAL_SPRITES[unboundBase(m) as MaterialId]);
  const ub = (isUnboundId(m) ? ' ub-ic' : '') + (unboundBase(m) === 'timeShard' ? ' iris-ic' : '');
  return url ? `<img class="gem-ic ${size}${ub}" src="${url}" alt="">` : `<i class="gem ${size}${ub}" style="background:${materialDef(m).color}"></i>`;
};

/** DOM layer: top bar, area controls, tabbed panels and modals. Refreshes numbers on a timer. */
/** Settings → Dev's Expert and infinite-energy switches, kept on this device (and off while the Dev settings are closed). */
const DEV_FLAG_KEYS = { expert: 'dev-expert-minigames', energy: 'dev-infinite-energy' } as const;
const loadDevFlags = (): void => {
  for (const k of Object.keys(DEV_FLAG_KEYS) as Array<keyof typeof DEV_FLAG_KEYS>) {
    try {
      DEV_FLAGS[k] = devAccess() && localStorage.getItem(DEV_FLAG_KEYS[k]) === '1';
    } catch {
      /* no storage: off */
    }
  }
};
loadDevFlags();
onDevAccess(loadDevFlags);
const setDevFlag = (k: keyof typeof DEV_FLAG_KEYS, on: boolean): void => {
  DEV_FLAGS[k] = on;
  try {
    if (on) localStorage.setItem(DEV_FLAG_KEYS[k], '1');
    else localStorage.removeItem(DEV_FLAG_KEYS[k]);
  } catch {
    /* not kept: this session only */
  }
};

export class AppUI {
  private refreshers: Array<() => void> = [];
  /**
   * Farming rates and DPS for display, computed at most once a second each: they change slowly, and late games
   * show many of them (every Hunter card), so recomputing them on every refresh made the menus stutter.
   */
  private shownCache = new Map<string, { t: number; v: unknown }>();
  private cached<T>(key: string, f: () => T): T {
    const now = performance.now();
    const hit = this.shownCache.get(key);
    if (hit && now - hit.t < 1000) return hit.v as T;
    const v = f();
    this.shownCache.set(key, { t: now, v });
    return v;
  }
  private rates(area: AreaId, hunters: HunterId[], eff: number): FarmRates {
    return this.cached(`r:${area}:${hunters.join(',')}:${eff}`, () => this.game.ratesFor(area, hunters, eff));
  }
  private dpsOf(who: Wearer): number {
    return this.cached(`d:${who}`, () => this.game.dpsOf(who));
  }
  /**
   * A Hunter's DPS as shown: what they're actually dealing (on the battlefield in view, or their area's background
   * battlefield); for a resting Hunter, or before anything's measured, the estimate from their gear and skills, with a "~".
   */
  /** Gold per second an area brings in (see Game.areaGoldPerSecond), worked out at most once a second. */
  private areaGps(area: AreaId): number {
    return this.cached(`g:${area}`, () => this.game.areaGoldPerSecond(area));
  }
  /** An area tile's gold-per-second badge: on every area someone is hunting in, even one earning nothing (worth moving them). */
  private areaGpsBadge(area: AreaId): string {
    const g = this.game;
    if (!g.isAreaUnlocked(area) || (area !== g.area && !g.stationedIn(area).length)) return '';
    const gps = this.areaGps(area);
    return `<b class="area-gps${gps > 0 ? '' : ' none'}">🪙${fmt(gps)}/s</b>`;
  }
  private dpsText(who: Wearer): string {
    const actual = this.cached(`a:${who}`, () => this.game.actualDps(who));
    return actual !== null ? fmt(actual) : `~${fmt(this.dpsOf(who))}`;
  }
  private panel = $('#panel');
  private modal = $('#modal');
  private modalClose: (() => void) | null = null;
  /** Keeps an open pop-up's numbers current (the boosts' time left), until it closes. */
  private modalRefresh: (() => void) | null = null;
  /** The open full-screen Hunter view, with its own refreshers. */
  private detail: { el: HTMLElement; refreshers: Array<() => void> } | null = null;
  /** A card shown over the Battle Field (e.g. a crafting recipe), with its own refresh. */
  private fieldCard: { el: HTMLElement; update: () => void } | null = null;
  /** Which tree an ascended Hunter's Skills tab last showed. */
  private treePick = new Map<Wearer, TreeKind>();
  /** The full-screen gear picker, above the Hunter view. */
  private picker: HTMLElement | null = null;
  /** Redraws the open gear picker (after its piece's full card, opened over it, closes). */
  private pickerRedraw: (() => void) | null = null;
  private equipScreen: HTMLElement | null = null;
  private gearListOpen = false;
  private equipRefresh: (() => void) | null = null;
  private tab: Tab = 'hunters';
  /** The open sub-tab of the Inventory tab. */
  private invSub: InvSub = 'equipment';
  /** Filters on the Inventory's Equipment sub-tab (kept for the session). */
  private invFilter: InvFilter = { ...NO_FILTER };
  /** Inventory's Equipment list showing only what's worn, under a bar for each Hunter (tap the title to switch). */
  private invEquipped = false;
  /** Equipment's and Crafting's title bars swapped for the quick Type selector (tap Filter to switch; hold it for the full Filter). */
  private quickType = { equipment: false, crafting: false };
  private craftFilter: InvFilter = { ...NO_FILTER };
  /** Equipment's Modify toggle: show only pieces that can be refined or enchanted, and open Modify when one is tapped. */
  private modifyMode = false;
  /** Mass Salvage: the Equipment list picks pieces (a stack picks all of it) instead of opening them. */
  private salvageMode = false;
  private salvagePick = new Set<number>();
  /** The open sub-tab of the monster view. */
  private monsterSub: 'stats' | 'evolution' = 'stats';
  /** The area selected in the Areas tab. */
  private selectedArea: AreaId | null = null;
  /** The Hunter whose card is shown under the Hunters grid. */
  private selectedHunter: Wearer = 'main';
  /** The monster whose card is pinned under the Bestiary's grid. */
  private selectedBeast: EnemyId | null = null;
  /** The pinned card is the selected monster's Guardian entry (its own card, apart from its entry as a monster). */
  private selectedBoss = false;
  /** The event whose card is pinned under the Events tab's tiles. */
  private selectedEvent: string | null = null;
  /** The last area tile tapped, for double-taps (tiles are rebuilt on each tap). */
  private areaTap: { id: AreaId | null; at: number } = { id: null, at: 0 };
  /** The menu raised to full screen over the battlefield. */
  private menuFull = false;
  /**
   * Landscape: the battlefield on one side and the menu, always at full height, on the other (the side set by
   * handedness). Full-screen views open over the menu's side only, so the fight stays in view.
   */
  private landscape = false;
  /** When the last popup opened or closed (performance.now), to space out the one-time tips. */
  // Counts from when the game opens: a tip due then goes behind the envelope (collectAwayTips), not over the
  // welcome-back summary (which would hide it).
  private lastPopup = performance.now();
  /** A minigame is on: the game behind it stands still (boot.ts), and isn't drawn (style.css, .mg-open). */
  minigameOpen = false;
  /** Makes up the time a minigame has taken so far (boot.ts). */
  beforeMinigamePays: () => void = () => {};

  constructor(
    private game: Game,
    private hooks: {
      save: () => void;
      wipe: () => Promise<void>;
      devPhase: (phase: GameState) => Promise<void>;
      devRestore: () => Promise<void>;
      hasDevBackup: () => Promise<boolean>;
      /** Regress: save the new run and start it. */
      regress: (state: GameState) => Promise<void>;
      /** Areas → Details → Observe: watch another area's stationed Hunters (false if nobody's there). */
      observe: (area: AreaId) => boolean;
      stopObserving: () => void;
      observing: () => AreaId | null;
      /** Dev: whether the Guardians' new moves are on, and switching the preview of them. */
      guardianMoves: () => boolean;
      setGuardianMoves: (on: boolean) => void;
    },
  ) {
    // Hunter icons' frames follow the game: gold once ascended, the Unbound iridescence for a Guild Hunter at Lv 100.
    heroFrame = (who) => (!game.ascended(who) ? '' : who !== 'main' && game.levelOf(who) >= MAX_LEVEL ? 'hf-max' : 'hf-asc');
    document.querySelectorAll<HTMLButtonElement>('.tabs button').forEach((b) =>
      b.addEventListener('click', () => {
        if (b.dataset.tab === 'events' && !game.eventsOpen) this.showEventsLocked();
        else if (b.dataset.tab === 'areas' && !this.areasOpen) this.showAreasLocked();
        else this.setTab(b.dataset.tab as Tab);
      }),
    );
    $('#menuBtn').addEventListener('click', () => this.openMenu());
    // Turning the phone switches between the stacked layout and the side-by-side one.
    const wide = window.matchMedia('(orientation: landscape) and (min-width: 640px)');
    let orientW = window.innerWidth;
    const orient = (): void => {
      this.landscape = wide.matches;
      orientW = window.innerWidth;
      document.body.classList.toggle('landscape', this.landscape);
      if (this.landscape && this.menuFull) this.setMenuFull(false);
    };
    orient();
    // The on-screen keyboard shortens the page, which can make a tall, wide screen (an unfolded phone held upright)
    // read as landscape: while typing with the width unchanged it's the keyboard, not a turn, so the layout stays.
    const typing = (): boolean => {
      const a = document.activeElement;
      return a instanceof HTMLInputElement || a instanceof HTMLTextAreaElement || (a instanceof HTMLElement && a.isContentEditable);
    };
    wide.addEventListener('change', () => {
      if (wide.matches === this.landscape) return;
      if (typing() && window.innerWidth === orientW) return;
      orient();
      this.closeFieldCard();
      this.setTab(this.tab, true);
    });
    $('#questBtn .qb-icon').innerHTML = sprite(MENU_SPRITES.quests);
    $('#questBtn').addEventListener('click', () => this.openQuests());
    // Gold (and, once you've regressed, the shards a Regression would pay) opens the Regression menu.
    $('#goldBox').addEventListener('click', () => {
      if (this.game.canRegress) this.openRegression(this.game.state.regression.runs > 0 ? 'regress' : 'tree');
    });
    setHtml($('#shardLine .sl-icon'), sprite(SHARD_ICON));
    $('#mailBtn').addEventListener('click', () => this.openMailbox());
    // The boosts running (Shop → Boosts) sit among the cooldown icons (battle.ts); tapping one tells its bonus and time.
    $('.battle-wrap').addEventListener('click', (e) => (e.target as HTMLElement).closest('.cd-boost') && this.openBoosts());
    $('.battle-wrap').addEventListener('click', (e) => {
      const up = this.game.state.totem?.area;
      if (up && (e.target as HTMLElement).closest('.cd-totem')) this.openAreaDetail(up);
    });
    $('#mailBtn').title = txt('popup.mailbox.button');
    // Any tap may change what the cached rates and DPS show (training, stationing, equipping): recompute them.
    document.addEventListener('pointerdown', () => this.shownCache.clear(), true);
    // A buzz when a button is pressed (on click, so a scroll that starts on a button doesn't buzz).
    document.addEventListener(
      'click',
      (e) => {
        const btn = (e.target as HTMLElement).closest?.('button');
        if (btn && !(btn as HTMLButtonElement).disabled) {
          buzz();
          pressSound(btn.closest('.tabs, .subtabs') ? 'tab' : 'button');
        }
      },
      true,
    );
    // Button press feedback: a quick squeeze, held long enough to see even on a fast tap.
    document.addEventListener(
      'pointerdown',
      (e) => {
        const btn = (e.target as HTMLElement).closest?.('button');
        if (!btn || (btn as HTMLButtonElement).disabled) return;
        btn.classList.add('pressing');
        const t0 = performance.now();
        const release = () => {
          window.removeEventListener('pointerup', release, true);
          window.removeEventListener('pointercancel', release, true);
          setTimeout(() => btn.classList.remove('pressing'), Math.max(0, 90 - (performance.now() - t0)));
        };
        window.addEventListener('pointerup', release, true);
        window.addEventListener('pointercancel', release, true);
      },
      true,
    );
    this.menuGestures();
    this.applySettings();
    // Panels that depend on which areas/enemies/Hunters exist are rebuilt when those change.
    // Materials picked up on the battlefield pop up in its bottom left.
    const pops = new GainPops($('#gainPops'), (m) => gemHtml(m), fmt);
    let lastLoot = -Infinity;
    let lootRefresh: ReturnType<typeof setTimeout> | 0 = 0;
    this.quietLoot();
    /** When recent loot dropped: past LOOT_SOUND_MAX pieces in LOOT_SOUND_WINDOW, the drop sound stays quiet. */
    const lootTimes: number[] = [];
    game.on((e) => {
      // Not during a Guardian fight: the fight matters more than its drops.
      // (Nor while a full-screen page covers the battlefield: nobody would see them.)
      if (e.type === 'gains' && !game.guardianActive && game.state.settings.pickups && !this.battleHidden()) for (const [m, n] of Object.entries(e.materials) as [MaterialId, number][]) pops.add(m, n);
      if (e.type === 'travel' || e.type === 'guardianChallenge') pops.clear();
      // Ba'al learns a new song (once they've joined, and only the first time you get there).
      const learnt = e.type === 'areaUnlocked' && game.eventUnlocked('pixieSerenade') && game.state.regression.runs === 0 && SONGS.find((s) => s.area === e.area && s.id !== 'magicTemple');
      if (learnt) this.toast(txt('song.learnt', { song: learnt.name, game: eventDef('pixieSerenade').name }));
      if (e.type === 'areaUnlocked' || e.type === 'unlock') sfx('unlock');
      else if (e.type === 'recruit') sfx('recruit');
      else if (e.type === 'eventComplete' || e.type === 'finalGuardian') sfx('eventWon');
      else if (e.type === 'eventStart') sfx('eventStart');
      else if (e.type === 'guardianFail') sfx('guardianEscapes');
      else if (e.type === 'prestige') {
        sfx('eventWon');
        const d = gearDef(e.gear);
        this.toast(`${txt('app.constructor.prestiged', { v: gearIcon(d).replace('class="gi"', 'class="gem-ic"'), name: d.name, v2: prestigeBonusText(PRESTIGE[e.gear].bonus) })}`, true);
      }
      else if (e.type === 'prestigeReady') {
        sfx('eventWon');
        const d = gearDef(e.gear);
        this.toast(`${txt('app.constructor.sPrestigeFeatIs', { v: gearIcon(d).replace('class="gi"', 'class="gem-ic"'), name: d.name })}`, true);
      }
      else if (e.type === 'loot') {
        // A flood of loot (a big swarm, a rich area) goes quiet rather than ringing on and on; so does loot
        // that drops while a minigame is open (battleSfx: off over the battlefield then).
        const now = performance.now();
        while (lootTimes.length && now - lootTimes[0] > LOOT_SOUND_WINDOW) lootTimes.shift();
        lootTimes.push(now);
        if (!e.salvaged && lootTimes.length <= LOOT_SOUND_MAX) battleSfx('gearDrop');
      }
      if (e.type === 'areaUnlocked' || e.type === 'travel' || e.type === 'unlock' || e.type === 'recruit') this.setTab(this.tab, true);
      else if (e.type === 'eventComplete') this.setTab(this.tab, true); // may have made Hunters available
      else if (e.type === 'finalGuardian' && e.slain) this.showTimeEaterSlain();
      // Brought to half its health while it can't die: it persists (once it has faded away on the field).
      else if (e.type === 'finalGuardian') this.showTimeEaterPersists();
      else if (e.type === 'regressionUnlocked') this.showRegressionUnlocked();
      else if (e.type === 'score' && eventDef(e.event).kind === 'rush' && ACCOUNTS_READY) {
        const name = eventDef(e.event).name;
        void scoreRanks(e.event, false, e.score).then((rk) => rk && this.toast(`${name}: ${this.rankLine(rk)}`));
      }
      else if (e.type === 'eventStart' || e.type === 'eventEnd' || e.type === 'guardianFail') this.refresh();
      else if (e.type === 'swarmPaid') {
        this.toast(txt('toast.swarmPaid', { gold: `🪙 ${fmt(e.gold)}`, time: span(e.away) }));
        this.lootQuietUntil = performance.now() + 3000; // loot joins the pick-ups instead of covering it
      }
      else if (e.type === 'totemCharged') this.toast(txt('toast.totem.charged', { totem: game.totemOf(e.area)!.name, time: fmtTime(game.totemCharge(e.area)) }));
      else if (e.type === 'totem' && e.spent) {
        this.toast(txt('toast.totem.spent', { totem: game.totemOf(e.area)!.name }));
        this.refresh();
      }
      else if (e.type === 'loot') {
        const d = gearDef(e.gear);
        const pieceIcon = gearIcon(d).replace('class="gi"', 'class="gem-ic"');
        // A pop-up for loot now and then; when it comes more than once every LOOT_POPUP_GAP (or loot pop-ups are
        // off), it joins the pick-ups instead: the inventory's icon and the piece's, counting up.
        const at = performance.now();
        const quick = at - lastLoot < LOOT_POPUP_GAP || at < this.lootQuietUntil;
        lastLoot = at;
        // Not during a Guardian fight (nor its pick-up, as with materials): the fight matters more than its drops,
        // which still go to the Inventory.
        if (!game.guardianActive) {
          // The piece's own icon (the one in your inventory), not its kind's.
          // Only over the battlefield: while a menu covers it, the piece joins the pick-ups instead.
          const covered = (this.menuFull || this.picker || this.detail) && !this.landscape;
          if (game.state.settings.lootPopups && !quick && !covered)
            this.toast(e.salvaged ? txt('toast.gear.salvaged', { item: `${pieceIcon} ${d.name}` }) : txt('toast.gear.loot', { item: `${pieceIcon} ${d.name}${e.stars > 1 ? ` ${e.stars}★` : ''}` }), true);
          else if (game.state.settings.pickups && !this.battleHidden()) pops.addLoot(`${emojiImg('🎒', 'gem-ic')}${pieceIcon}`);
        }
        // The open Inventory updates in place (its lists follow the loot), keeping where you've scrolled to: once
        // for a burst of loot (a horde can drop several pieces a frame), not once a piece.
        if (this.tab === 'inventory' && !lootRefresh)
          lootRefresh = setTimeout(() => {
            lootRefresh = 0;
            if (this.tab === 'inventory') this.refresh();
          }, LOOT_REFRESH_MS);
      }
    });
    this.setTab('hunters');
    // The music follows the battlefield: the area's track, or a Guardian's or swarm's while one is on.
    const pickMusic = () => {
      const area = game.state.area;
      const ev = game.activeEvent && eventDef(game.activeEvent.id);
      playMusic(game.guardianActive ? GUARDIAN_MUSIC[area] : ev?.kind === 'swarm' ? SWARM_MUSIC : AREA_MUSIC[area]);
    };
    pickMusic();
    setInterval(pickMusic, 500);
  }

  /** Tabs and pages being built behind the loading screen (they mark nothing seen and show no tips). */
  preloading = false;
  /** The Regression web's pinch zoom, kept while the view is rebuilt. */
  private regZoom = 1;
  /** The Regress page's Total bonuses and breakdown of the run's worth: folded away until opened (while the game runs). */
  private regOpen = { bonuses: false, worth: false };

  /**
   * Behind the loading screen: builds the heavy tabs and pages once (the Bestiary, Events, Areas, a monster's and a
   * Hunter's page), so their images are decoded and their portraits drawn and cached before play, not on the first
   * tap mid-game. Meanwhile every icon loads (warmup.ts). Back on the tab it started on when done, or when `budgetMs`
   * runs out; whatever pictures are left load quietly during play.
   */
  async preload(budgetMs: number): Promise<void> {
    const g = this.game;
    const start = performance.now();
    const home = this.tab;
    const frame = () => new Promise<void>((r) => requestAnimationFrame(() => r()));
    const left = () => budgetMs - (performance.now() - start);
    const settle = async () => {
      await Promise.race([portraitsDrawn(), new Promise((r) => setTimeout(r, Math.max(0, left())))]);
      await frame();
      await frame();
    };
    this.preloading = true;
    const pictures = warmPictures(g.state);
    try {
      // The monsters' art first, so the portraits drawn (and kept) are the real ones, not stand-in shapes.
      await Promise.race([loadMonsterArt(AREAS.filter((a) => g.isAreaUnlocked(a.id)).map((a) => a.id)), new Promise((r) => setTimeout(r, Math.max(0, left() * 0.6)))]);
      const tabs: Tab[] = ['beasts', ...(g.eventsOpen ? (['events'] as Tab[]) : []), ...(this.areasOpen ? (['areas'] as Tab[]) : [])];
      for (const tab of tabs) {
        if (left() <= 0) break;
        this.setTab(tab);
        await settle();
      }
      const beast = g.roster(g.area)[0];
      if (left() > 0 && beast) {
        this.openMonsterDetail(beast.id);
        await settle();
        this.closeHunterDetail();
      }
      if (left() > 0) {
        this.openHunterDetail('main', 'skills');
        await settle();
        this.closeHunterDetail();
      }
      // The icons still to come. (Not past the loading screen's own time on the web, where they come over the network.)
      const wait = Capacitor.isNativePlatform() ? left() : Math.min(left(), WEB_SPLASH_MS - performance.now());
      if (wait > 0) await Promise.race([pictures.icons, new Promise((r) => setTimeout(r, wait))]);
    } finally {
      pictures.play();
      this.preloading = false;
      this.setTab(home);
    }
  }

  /** Gear not yet seen: newer than the last look at the Equipment list, and its card not opened since. */
  private newGear(uid: number): boolean {
    const seen = this.game.state.seen;
    return uid > seen.gearUid && !seen.gearOpened.includes(uid);
  }

  setTab(tab: Tab, keepScroll = false): void {
    if (tab !== this.tab || this.invSub !== 'crafting') this.closeFieldCard();
    // Gear shown in the Equipment list counts as seen once you leave it (its "!" stays up while you look).
    if (this.gearListOpen && !(tab === 'inventory' && this.invSub === 'equipment')) {
      this.game.state.seen.gearUid = this.game.state.nextGearUid - 1;
      this.game.state.seen.gearOpened = [];
    }
    this.gearListOpen = false;
    if (tab !== 'inventory' || this.invSub !== 'equipment') this.leaveSalvage();
    this.tab = tab;
    document.querySelectorAll<HTMLButtonElement>('.tabs button').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
    const scroll = keepScroll ? this.panel.scrollTop : 0;
    this.refreshers = [];
    this.panel.innerHTML = '';
    if (tab === 'hunters') this.buildHunters();
    else if (tab === 'areas') this.buildAreas();
    else if (tab === 'beasts') this.buildBestiary();
    else if (tab === 'inventory') this.buildInventory();
    else this.buildEvents();
    this.panel.scrollTop = scroll;
    this.refresh();
  }

  /** Cheap update of all visible numbers. */
  refresh(): void {
    const g = this.game;
    const s = g.state;
    const area = areaDef(g.area);
    setText($('#gold'), fmt(s.gold));
    // After the first Regression: the shards regressing now would pay, under the gold (which shrinks to make room).
    const shardsOn = s.regression.runs > 0;
    $('#goldBox').classList.toggle('with-shards', shardsOn);
    $('#goldBox').classList.toggle('opens', g.canRegress);
    $('#shardLine').classList.toggle('hidden', !shardsOn);
    if (shardsOn) setText($('#shardsNext'), fmt(g.shardsNow));
    setText($('#dps'), fmtDps(g.dps));
    $('#dpsMeter').className = `dps-meter dps-${s.settings.dpsCorner}${s.settings.dps ? '' : ' hidden'}`;
    $('#gainPops').className = `gain-pops gp-${s.settings.pickupCorner}${s.settings.pickups ? '' : ' hidden'}`;
    setText($('#areaName'), area.name);
    // "Unbound" on a line of its own, smaller (in front of the name it made some names wrap).
    const tag = g.areaTag(g.area);
    setText($('#areaTag'), tag);
    $('#areaTag').classList.toggle('hidden', !tag);
    this.observeBar();
    $('#areaLabel').classList.toggle('hidden', !this.menuFull);
    applyAreaTheme(g.area);
    this.fieldCard?.update();

    $('.tabs button[data-tab=events]').classList.toggle('locked', !g.eventsOpen);
    $('.tabs button[data-tab=areas]').classList.toggle('locked', !this.areasOpen);
    // One-time tips, never two within POPUP_GAP of each other (or of any other popup).
    const fieldSeen = s.flags.welcome && !this.preloading && !this.modalClose && !this.detail && !this.picker && (!this.menuFull || this.landscape);
    // First time here since the area became Unbound: shown once the battlefield can be seen, between events.
    if (fieldSeen && g.newlyUnbound && !g.eventRunning && !this.hooks.observing() && !this.revealing) this.unboundReveal();
    const tipReady = s.flags.welcome && !this.revealing && !this.preloading && !this.modalClose && !this.detail && performance.now() - this.lastPopup >= POPUP_GAP_MS;
    // A swarm survived with an Attunement to finish: pick its element before anything else.
    if (g.state.harnessing.length && !this.modalClose && !this.detail && !this.picker && !this.preloading && !document.body.classList.contains('mg-open')) this.showHarness(g.state.harnessing[0]);
    else if (tipReady) this.tips().find((t) => t.ready())?.show(false);
    // The envelope: tips that came due while you were away.
    const mailBtn = $('#mailBtn');
    mailBtn.classList.toggle('hidden', !s.mailbox.length);
    mailBtn.classList.toggle('mail-low', s.settings.dps && s.settings.dpsCorner === 'tl');
    setText($('.mail-count', mailBtn), s.mailbox.length > 1 ? String(s.mailbox.length) : '');
    // The quest log's button only appears once you've reached the Restless Graveyard.
    $('#questBtn').classList.toggle('hidden', !g.questsOpen);
    $('#menuBtn .alert-mark').classList.toggle('hidden', !g.unreadJournal().length);
    $('#questBtn .alert-mark').classList.toggle('hidden', !g.questsClaimable);
    // "!" marks: red on tabs and sub-tabs, white on the new things themselves.
    this.syncSeen();
    $('#eventsBadge').classList.toggle('hidden', !EVENTS.some((e) => e.area === g.area && this.newEvent(e.id)));
    const newRecipes = GEAR.some((gd) => this.newRecipe(gd));
    const newGear = s.inventory.some((it) => this.newGear(it.uid));
    $('#forgeBadge').classList.toggle('hidden', !newRecipes && !newGear);
    this.panel.querySelector('.craft-dot')?.classList.toggle('hidden', !newRecipes);
    this.panel.querySelector('.gear-dot')?.classList.toggle('hidden', !newGear);
    $('#beastBadge').classList.toggle('hidden', !ENEMIES.some((e) => this.newBeast(e) || (g.isUnlocked(e.id) && g.canSpendEvo(e.id))));
    $('#huntersBadge').classList.toggle(
      'hidden',
      !HUNTERS.some((h) => g.canRecruit(h.id) || (s.hunters[h.id].recruited && g.skillPoints(h.id) > 0)) && g.skillPoints('main') <= 0,
    );

    for (const r of this.refreshers) r();
    if (this.detail) for (const r of this.detail.refreshers) r();
    this.modalRefresh?.();
  }

  // ---- Hunters tab: your Hunter's training + the Hunter Guild ----

  /** The button a hold just went off on: its click (on release) is swallowed so it doesn't train again. */
  private heldFor: HTMLElement | null = null;

  /**
   * Holding a card's Train (or Empower) button for a moment trains to the max. Unless turned off, a popup asks
   * first: OK trains and asks again next time; Do not show again trains and stops asking. `offer` gives the
   * popup's line and the training, or null when not even one session is affordable.
   */
  /** Where each stack in the Equipment list sits: the uid it sorts by, kept while the stack stands (see the list). */
  private stackAnchors = new Map<string, number>();

  /** Until when loot goes to the pick-ups rather than a pop-up (see quietLoot). */
  private lootQuietUntil = 0;

  /**
   * Opening the game, or coming back to it, gives LOOT_OPEN_QUIET of grace before a loot pop-up: what drops straight
   * away (often a flood) joins the pick-ups instead.
   */
  quietLoot(): void {
    this.lootQuietUntil = performance.now() + LOOT_OPEN_QUIET;
  }

  /**
   * The bar for a held press (spending points, max training, quick travel): docked at the foot of the battlefield,
   * just above the menu buttons, filling over `ms` with what it's doing written on it. Returns what takes it down.
   */
  private holdBar(label: string, ms: number): () => void {
    document.querySelector('.hold-bar')?.remove();
    const bar = el('div', 'hold-bar');
    bar.innerHTML = `<i></i><span>${label}</span>`;
    bar.style.setProperty('--hold-ms', `${ms}ms`);
    // At the foot of the battlefield, in portrait and landscape alike.
    (document.querySelector('.battle-wrap') ?? document.body).appendChild(bar);
    void bar.offsetWidth; // start from empty, then fill
    bar.classList.add('filling');
    return () => bar.remove();
  }

  /**
   * A long press on `target` (held still for LONG_PRESS_MS) runs `run`; the click that follows the release is then
   * ignored (see heldFor). A drag (scrolling) cancels it.
   */
  private longPress(target: HTMLElement, run: () => void): void {
    let timer = 0;
    let x = 0;
    let y = 0;
    const stop = (): void => {
      clearTimeout(timer);
      timer = 0;
    };
    target.addEventListener('pointerdown', (ev) => {
      stop();
      if (this.heldFor === target) this.heldFor = null;
      x = ev.clientX;
      y = ev.clientY;
      timer = window.setTimeout(() => {
        timer = 0;
        this.heldFor = target;
        buzz();
        run();
      }, LONG_PRESS_MS);
    });
    target.addEventListener('pointermove', (ev) => {
      if (timer && Math.hypot(ev.clientX - x, ev.clientY - y) > 12) stop();
    });
    for (const t of ['pointerup', 'pointerleave', 'pointercancel']) target.addEventListener(t, stop);
    target.addEventListener('contextmenu', (ev) => ev.preventDefault());
  }

  private holdForMax(btn: HTMLElement, offer: () => { text: string; run: () => void } | null, kind: keyof typeof HOLD_POPUPS = 'train', progress?: string): void {
    // A short hold (MAX_HOLD_MS), on a button or a card.
    // The max runs after MAX_HOLD_MS either way. With a bar (max Train / Empower / skill points / evolutions), the bar
    // comes up after HOLD_BAR_DELAY_MS, so a tap never flashes it, and fills over the rest of the hold.
    const wait = progress ? HOLD_BAR_DELAY_MS : 0;
    const pop = HOLD_POPUPS[kind];
    let timer = 0;
    let showTimer = 0;
    let x = 0;
    let y = 0;
    // The bar above the menu buttons, filling until it goes.
    let bar: (() => void) | null = null;
    const dropBar = (): void => {
      bar?.();
      bar = null;
    };
    const stop = (): void => {
      clearTimeout(timer);
      clearTimeout(showTimer);
      timer = 0;
      showTimer = 0;
      dropBar();
    };
    btn.addEventListener('pointerdown', (ev) => {
      stop();
      if (this.heldFor === btn) this.heldFor = null;
      // A press on a button inside (a card's Train or Empower) is that button's, not the card's.
      const inner = (ev.target as Element | null)?.closest('button');
      if (inner && inner !== btn) return;
      x = ev.clientX;
      y = ev.clientY;
      if (progress)
        showTimer = window.setTimeout(() => {
          showTimer = 0;
          if (offer()) bar = this.holdBar(progress, MAX_HOLD_MS - wait);
        }, wait);
      timer = window.setTimeout(() => {
        timer = 0;
        dropBar();
        const o = offer();
        if (!o) return;
        this.heldFor = btn;
        buzz();
        const g = this.game;
        if (!g.state.settings[pop.setting]) {
          o.run();
          this.refresh();
          return;
        }
        this.showModal(`<h2>${tx(pop.title)}</h2>${o.text}${txp(pop.hint)}`, [
          {
            label: txt(pop.never),
            secondary: true,
            action: () => {
              g.state.settings[pop.setting] = false;
              o.run();
            },
          },
          { label: txt(pop.ok), action: o.run },
        ]);
        // In landscape, over the menu's column (the cards it came from), not the battlefield.
        this.modal.classList.add('over-menu');
        this.modal.classList.remove('over-field');
      }, MAX_HOLD_MS);
    });
    btn.addEventListener('pointermove', (ev) => {
      if (timer && Math.hypot(ev.clientX - x, ev.clientY - y) > 12) stop();
    });
    for (const t of ['pointerup', 'pointerleave', 'pointercancel']) btn.addEventListener(t, stop);
    // A long press opens the browser's menu on some phones.
    btn.addEventListener('contextmenu', (ev) => ev.preventDefault());
  }

  /**
   * The Train ×1 / ×10 / ×100 / MAX switch, or (Empower) the monster view's own ×1 / ×5 / ×10 / MAX one. Every
   * copy of a switch shows the same choice.
   */
  /** A section title with the gold you hold on its right, kept current (Training, Empower). */
  private goldTitle(text: string): HTMLElement {
    const t = sectionTitle(text);
    const gold = el('span', 'st-gold');
    t.appendChild(gold);
    let shown = '';
    this.refreshers.push(() => {
      const v = fmt(this.game.state.gold);
      if (v === shown) return;
      shown = v;
      setHtml(gold, `🪙 ${v}`);
    });
    return t;
  }

  private amountsBar(extra = '', label: 'Train' | 'Empower' = 'Train'): HTMLElement {
    const g = this.game;
    const empower = label === 'Empower';
    const amounts = el('div', `amounts ${extra}`);
    amounts.appendChild(el('span', 'amounts-label', empower ? txt('app.amountsBar.empower') : txt('app.amountsBar.train')));
    const opts = empower ? EMPOWER_AMOUNTS : TRAIN_AMOUNTS;
    const get = () => (empower ? g.state.empowerAmount : g.state.buyAmount);
    const buttons = opts.map((a) => {
      const b = el('button', '', a === 'max' ? txt('app.amountsBar.max') : `×${a}`);
      b.addEventListener('click', () => {
        if (empower) g.state.empowerAmount = a;
        else g.state.buyAmount = a;
        this.refresh();
      });
      amounts.appendChild(b);
      return b;
    });
    this.refreshers.push(() => buttons.forEach((x, i) => x.classList.toggle('active', opts[i] === get())));
    return amounts;
  }

  /**
   * Hunters tab: a 3-wide grid of Hunter icons (you, your recruits, then the next few to come). A border glows
   * when you can afford to train (or recruit) them, and unspent skill points show on the corner. Selecting one
   * pins their card to the bottom of the menu; tap the card for their full view.
   */
  private buildHunters(): void {
    const g = this.game;
    const recruited = HUNTERS.filter((h) => g.state.hunters[h.id].recruited);
    const upcoming = HUNTERS.filter((h) => !g.state.hunters[h.id].recruited).slice(0, NEXT_HUNTERS_SHOWN);
    const list: Wearer[] = ['main', ...recruited.map((h) => h.id), ...upcoming.map((h) => h.id)];
    if (!list.includes(this.selectedHunter)) this.selectedHunter = 'main';
    const grid = el('div', 'hunter-grid');
    const tiles = list.map((who) => {
      const def = who === 'main' ? null : hunterDef(who);
      const tile = el('button', 'hunter-tile') as HTMLButtonElement;
      tile.style.setProperty('--hc', def ? def.color : '#7c5cff');
      tile.innerHTML = `<i>${wearerIcon(who)}</i><span class="ht-name">${def ? def.name : esc(mainName())}</span><small class="ht-lv"></small><b class="sp-dot hidden" title="${esc(txt('tip.markers.skillPoints'))}"></b>`;
      tile.classList.toggle('selected', who === this.selectedHunter);
      tile.addEventListener('click', () => {
        if (this.selectedHunter === who) return;
        this.selectedHunter = who;
        this.setTab('hunters', true);
      });
      this.onOpenGesture(tile, `hunter:${who}`, () => this.openHunterCard(who));
      grid.appendChild(tile);
      return { who, def, tile, lv: $('.ht-lv', tile), dot: $('.sp-dot', tile) };
    });
    this.refreshers.push(() => {
      for (const { who, def, tile, lv, dot } of tiles) {
        const joined = !def || g.state.hunters[def.id].recruited;
        // The icon's frame: gold once ascended, iridescent for a Guild Hunter at Lv 100.
        const frame = joined ? heroFrame(who) : '';
        const icon = tile.firstElementChild as HTMLElement;
        icon.classList.toggle('hf-asc', frame === 'hf-asc');
        icon.classList.toggle('hf-max', frame === 'hf-max');
        const open = joined || g.hunterAvailable(def!.id);
        tile.classList.toggle('locked', !open);
        let ready = false;
        if (joined) {
          const p = g.trainPurchase(who, 1);
          ready = p.count > 0 && g.state.gold >= p.cost;
          setText(lv, `${txt('app.buildHunters.lv', { v: g.levelOf(who) })}`);
          const points = g.skillPoints(who);
          setText(dot, String(points));
          dot.classList.toggle('hidden', points <= 0);
          // Points that nothing can be bought with yet (every node in reach costs more): greyed out.
          dot.classList.toggle('stuck', points > 0 && !g.canSpendSkill(who));
        } else {
          ready = g.canRecruit(def!.id);
          setText(lv, open ? txt('app.buildHunters.recruit') : txt('app.buildHunters.locked'));
        }
        tile.classList.toggle('ready', ready);
      }
    });
    this.panel.appendChild(grid);
    // The selected Hunter's card, pinned to the bottom so it's in reach wherever the grid is scrolled.
    const dock = el('div', 'hunter-dock');
    dock.appendChild(this.hunterCard(this.selectedHunter));
    this.panel.appendChild(dock);
  }

  /** A Train button and a progress bar toward the next level, kept up to date. `compact` is the card's version, which always trains once. */
  private trainParts(who: Wearer, compact = false): { btn: HTMLButtonElement; bar: HTMLElement; label: HTMLElement } {
    const g = this.game;
    const btn = el('button', 'buy cost-btn') as HTMLButtonElement;
    // What the button does, beside the bar ("Training", or "Training ×100" in the full view): the button itself shows
    // just the price, so it's no taller than the bar.
    const label = el('span', 'row-label', txt('app.trainParts.training'));
    const bar = el('div', 'train-bar');
    bar.innerHTML = '<i></i><span></span>';
    // The card's button always trains once; the ×1/×10/×100/MAX switch is for the full view.
    const amount = (): BuyAmount => (compact ? 1 : g.state.buyAmount);
    const trainMax = (): void => {
      const level = g.levelOf(who);
      if (g.train(who, 'max')) {
        sfx(g.levelOf(who) > level ? 'levelUp' : 'train');
        bumpCard(btn);
        // The fifth time, a tip: holding a card spends its points the same way.
        const holds = (g.state.stats.maxTrainHolds ?? 0) + 1;
        g.state.stats.maxTrainHolds = holds;
        if (holds === HOLD_CARD_TIP_AFTER) setTimeout(() => this.showModal(`<h2>${tx('popup.holdCardTip.title')}</h2>${txp('popup.holdCardTip.body')}`, [{ label: txt('popup.holdCardTip.ok') }]), 350);
      }
    };
    if (compact)
      this.holdForMax(btn, () => {
        const p = g.trainPurchase(who, 'max');
        return p.count > 0 && g.state.gold >= p.cost ? { text: txp('popup.maxTrain.train', { name: who === 'main' && !mainHunterName ? 'your Hunter' : wearerName(who), count: fmt(p.count), cost: fmt(p.cost) }), run: trainMax } : null;
      }, 'train', txt('app.trainParts.maxTraining'));
    btn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      if (this.heldFor === btn) return void (this.heldFor = null);
      const level = g.levelOf(who);
      if (g.train(who, amount())) {
        sfx(g.levelOf(who) > level ? 'levelUp' : 'train');
        bumpCard(btn);
        this.refresh();
      }
    });
    this.refreshers.push(() => {
      const p = g.trainPurchase(who, amount());
      const { level, into, need } = g.levelInfo(who);
      setHtml(btn, p.count === 0 ? (g.ascended(who) ? txt('app.trainParts.maxLevel') : txt('app.trainParts.ascendInSkills')) : `🪙 ${fmt(p.cost)}`);
      setText(label, `${txt('app.trainParts.training2', { v: p.count > 1 ? ` ×${p.count}` : '' })}`);
      btn.disabled = p.count === 0 || g.state.gold < p.cost;
      // The card's bar is just the bar; the numbers are in the full view.
      const capped = p.count === 0;
      levelBar(bar, level, capped ? 100 : (into / need) * 100);
      setText($('span', bar), compact ? '' : capped ? (g.ascended(who) ? txt('app.trainParts.max') : txt('app.trainParts.ascend')) : `${into}/${need}`);
    });
    return { btn, bar, label };
  }

  /** Train button with its progress bar, for the full view: "Training ×N", the bar, then the price. */
  private trainButton(who: Wearer): HTMLElement {
    const wrap = el('div', 'train');
    const { btn, bar, label } = this.trainParts(who);
    wrap.append(btn, bar, label);
    return wrap;
  }

  /**
   * Compact Hunter card. Top row: art (level underneath, skill-point dot on its corner); name, ability,
   * location & DPS and training progress; a big Train (or Recruit) button. Below: equipped gear, full width.
   * Tap the card for the full view.
   */
  private hunterCard(who: Wearer): HTMLElement {
    const g = this.game;
    const def = who === 'main' ? null : hunterDef(who);
    const card = el('div', 'hunter-card');
    card.setAttribute('role', 'button');
    card.innerHTML = `
      <div class="hc-top">
        <div class="hc-art">${portraitHtml(who)}<b class="lv-tag hidden"></b></div>
        <div class="hc-info">
          <div class="card-corner"><span class="expand-tag">${txt('app.hunterCard.expand')}</span></div>
          <div class="hc-name">${def ? `${def.name} <small>${txt('app.hunterCard.the', { v: g.titleOf(def.id) })}</small>` : `${esc(mainName())} <small>${txt('app.hunterCard.the', { v: g.titleOf('main') })}</small>`}</div>
          <div class="hc-ability">${def ? def.short : MAIN_SHORT}</div>
          <div class="hc-status"></div>
        </div>
      </div>
      <div class="hc-train"><span class="hc-lv">${txt('app.hunterCard.training')}</span><div class="hc-mid"></div><div class="hc-action"></div></div>
      <div class="hc-gear"></div>`;
    // Only recruited Hunters open their full view (a locked card's story and Recruit button are all there is).
    const recruitedNow = () => !def || g.state.hunters[def.id].recruited;
    card.addEventListener('click', (ev) => {
      // The release of a long press (which spent skill points) doesn't also open the card.
      if (this.heldFor === card) return void (this.heldFor = null);
      // A tap on the gear tags opens straight to their Equipment.
      if (recruitedNow() && (ev.target as HTMLElement).closest('.hc-gear')) return this.openHunterDetail(who, 'equipment');
      this.openHunterCard(who);
    });
    this.refreshers.push(() => card.classList.toggle('no-expand', !recruitedNow()));
    if (def && !recruitedNow()) $('.expand-tag', card).textContent = txt('app.hunterCard.story');
    const mid = $('.hc-mid', card);
    const action = $('.hc-action', card);
    const lv = $('.lv-tag', card);
    const gearEl = $('.hc-gear', card);
    const status = $('.hc-status', card);
    // One chip per slot; a slot's partner (Wilhelm's Secondary, a second slot) is its icon alone, framed and joined to
    // the end of the chip.
    const gearHtml = (items: Array<GearItem | null>) => {
      const slots = g.slotsOf(who);
      const order = g.slotOrder(who);
      return order
        .filter((o) => !o.sub)
        .map(({ i }) => {
          const slot = slots[i];
          const it = items[i];
          const subs = g
            .slotGroup(who, i)
            .slice(1)
            .map((j) => {
              const d = items[j] ? pieceDef(items[j]!) : null;
              return `<span class="gear-sub${d ? ' rar' : ''}${d?.unboundOf ? ' ubg' : ''}" style="${d ? `--rc:${gearColor(d.id)}` : ''}" title="${d ? d.name : slots[j].label}">${d ? gearIcon(d) : ''}</span>`;
            })
            .join('');
          const chip = it
            ? `<span class="gear-chip rar${gearDef(it.base).unboundOf ? ' ubg' : ''}" style="--rc:${gearColor(it.base)}">${gearIcon(gearDef(it.base))} ${pieceDef(it).name}</span>`
            : `<span class="gear-chip empty">${GEAR_KINDS[slot.kind].icon} ${slot.label}</span>`;
          return subs ? `<span class="gear-pair">${chip}${subs}</span>` : chip;
        })
        .join('');
    };
    if (def && !g.state.hunters[def.id].recruited) {
      const recruitBtn = el('button', 'buy') as HTMLButtonElement;
      recruitBtn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        g.recruit(def.id);
      });
      action.appendChild(recruitBtn);
      gearEl.remove();
      this.refreshers.push(() => {
        const open = g.hunterAvailable(def.id);
        card.classList.toggle('locked', !open);
        // Locked: a short story of how to win them over replaces their ability and location.
        setText($('.hc-ability', card), def.short);
        setText(status, open ? txt('app.hunterCard.availableToRecruit') : '');
        status.classList.toggle('hidden', !open);
        setHtml(mid, open ? txt('app.hunterCard.recruitToStartTraining') : `🔒 ${unlockText(g, def)}`);
        setHtml(recruitBtn, open ? `${txt('app.hunterCard.recruit')}<small>🪙 ${fmt(g.recruitCost(def.id))}</small>` : `🔒<small>${txt('app.hunterCard.locked')}</small>`);
        recruitBtn.disabled = !g.canRecruit(def.id);
      });
      return card;
    }
    const { btn, bar } = this.trainParts(who, true);
    mid.appendChild(bar);
    action.appendChild(btn);
    // Holding the card spends their skill points, spread evenly across the tree.
    this.holdForMax(
      card,
      () => {
        const points = g.skillPoints(who);
        if (points <= 0 || !g.canAutoLearn(who)) return null;
        const run = (): void => {
          if (g.autoLearn(who) > 0) {
            sfx('learn');
            bumpCard(card);
          }
        };
        return { text: txp('popup.autoSkills.hunter', { name: who === 'main' && !mainHunterName ? 'your Hunter' : wearerName(who), points, s: points === 1 ? '' : 's' }), run };
      },
      'hunterSkills',
      txt('app.hunterCard.spendingSkillPoints'),
    );
    let gearKey = '';
    this.refreshers.push(() => {
      const points = g.skillPoints(who);
      setText(lv, `${txt('app.hunterCard.lv', { v: g.levelOf(who) })}`);
      lv.classList.remove('hidden');
      expandTag($('.expand-tag', card), points, points > 0 && !g.canSpendSkill(who));
      const station = def ? g.state.hunters[def.id].station : g.area;
      const down = def && station && station !== g.area ? (this.rates(station, g.stationedIn(station), g.stationEfficiency).stunned[def.id] ?? 0) : 0;
      setHtml(status, `${txt('app.hunterCard.dps', { station: station ? `📍 ${areaDef(station).name}` : txt('app.hunterCard.resting'), v: this.dpsText(who), v2: down >= 0.05 ? ` · <b class="warn">${txt('app.hunterCard.overwhelmed')}</b>` : '' })}`);
      const items = g.equipped(who);
      const k = items.map((it) => (it ? `${it.uid}:${it.stars}:${it.attuned ?? ''}` : '-')).join('|');
      if (k !== gearKey) {
        gearKey = k;
        gearEl.style.setProperty('--slots', String(g.slotOrder(who).filter((o) => !o.sub).length));
        gearEl.innerHTML = gearHtml(items);
      }
    });
    return card;
  }

  /**
   * Full-screen Hunter view with sub-tabs: Overview (training, abilities, stats), Equipment, Skills (the
   * branching skill tree) and, for your Hunter, Abilities (tap abilities unlocked in the tree, swapped here).
   * Closing returns to the battlefield.
   */
  /** A Hunter's expanded card: the full view once recruited; before that, their story and what they do. */
  private openHunterCard(who: Wearer): void {
    const g = this.game;
    const def = who === 'main' ? null : hunterDef(who);
    if (!def || g.state.hunters[def.id].recruited) this.openHunterDetail(who);
    else
      this.showSheet(`${txt('app.openHunterCard.the', { v: wearerIcon(def.id), name: def.name, title: def.title })}`, (body) => {
        body.innerHTML = `<p>${def.story}</p><p>${def.ability}</p><p class="hint">${g.hunterAvailable(def.id) ? `${txt('app.openHunterCard.recruitFor', { v: fmt(g.recruitCost(def.id)) })}` : `🔒 ${unlockText(g, def)}`}</p>`;
      });
  }

  /** The last tile tapped and when, for double taps (a tap rebuilds the grid, so it's kept by `key`, not element). */
  private lastTap = { key: '', at: 0 };

  /**
   * Opens something on a double tap or a long press of `tile` (a single tap keeps its own job, e.g. selecting).
   * The click that ends a long press is swallowed, so it doesn't land on whatever just opened.
   */
  private onOpenGesture(tile: HTMLElement, key: string, open: () => void): void {
    tile.addEventListener('click', () => {
      const now = performance.now();
      if (this.lastTap.key === key && now - this.lastTap.at < DOUBLE_TAP_MS) {
        this.lastTap = { key: '', at: 0 };
        open();
      } else this.lastTap = { key, at: now };
    });
    let timer = 0;
    let start: { x: number; y: number } | null = null;
    const cancel = () => {
      clearTimeout(timer);
      start = null;
    };
    tile.addEventListener('pointerdown', (e) => {
      start = { x: e.clientX, y: e.clientY };
      timer = window.setTimeout(() => {
        start = null;
        this.lastTap = { key: '', at: 0 };
        buzz();
        // Swallow the click the release would send.
        const swallow = (ev: Event) => {
          ev.stopPropagation();
          ev.preventDefault();
        };
        window.addEventListener('click', swallow, { capture: true, once: true });
        setTimeout(() => window.removeEventListener('click', swallow, { capture: true }), 600);
        open();
      }, MENU_HOLD_MS);
    });
    tile.addEventListener('pointermove', (e) => {
      if (start && Math.hypot(e.clientX - start.x, e.clientY - start.y) > 10) cancel();
    });
    for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) tile.addEventListener(ev, cancel);
    tile.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  private openHunterDetail(who: Wearer, sub: 'overview' | 'equipment' | 'skills' = 'overview'): void {
    if (this.detail) this.dropDetail();
    const g = this.game;
    const def = who === 'main' ? null : hunterDef(who);
    const view = el('div', 'hunter-detail floating-close');
    view.innerHTML = `
      <div class="hd-scroll">
        <div class="hd-hero hero-head">
          ${portraitHtml(who, 'big')}
          <div class="hd-title hero-plate">
            <h2>${def ? def.name : esc(mainName())}</h2>
            <div class="hd-sub"></div>
          </div>
        </div>
        <div class="subtabs hero-tabs">
          <button data-sub="overview">${txt('app.openHunterDetail.overview')}</button>
          <button data-sub="equipment">${txt('app.openHunterDetail.equipment')}</button>
          <button data-sub="skills">${txt('app.openHunterDetail.skills')} <b class="sp-count hidden"></b></button>
        </div>
        <div class="hd-body" data-sub="overview"></div>
        <div class="hd-body" data-sub="equipment"></div>
        <div class="hd-body" data-sub="skills"></div>
      </div>
      <button class="hd-close hd-float-close" aria-label="${txt('app.openHunterDetail.close')}">✕</button>`;
    document.body.appendChild(view);
    $('.hd-close', view).addEventListener('click', () => this.closeHunterDetail());
    this.detail = { el: view, refreshers: [] };
    const pane = (name: string) => $(`.hd-body[data-sub=${name}]`, view);
    const show = (name: string) => {
      view.querySelectorAll<HTMLElement>('.subtabs button[data-sub]').forEach((b) => b.classList.toggle('on', b.dataset.sub === name));
      view.querySelectorAll<HTMLElement>('.hd-body').forEach((b) => b.classList.toggle('hidden', b.dataset.sub !== name));
    };
    view.querySelectorAll<HTMLButtonElement>('.subtabs button[data-sub]').forEach((b) => b.addEventListener('click', () => show(b.dataset.sub!)));
    show(sub);

    const main = this.refreshers;
    this.refreshers = [];
    const recruited = !def || g.state.hunters[def.id].recruited;

    // Overview
    const overview = pane('overview');
    if (def && !recruited) {
      const btn = el('button', 'buy hd-recruit') as HTMLButtonElement;
      btn.addEventListener('click', () => {
        if (g.recruit(def.id)) this.openHunterDetail(who); // rebuild with the full view
      });
      overview.appendChild(btn);
      this.refreshers.push(() => {
        setHtml(btn, g.hunterAvailable(def.id) ? `${txt('app.openHunterDetail.recruit')}<small>🪙 ${fmt(g.recruitCost(def.id))}</small>` : `🔒 ${unlockText(g, def)}`);
        btn.disabled = !g.canRecruit(def.id);
      });
    } else {
      overview.appendChild(this.goldTitle(txt('app.openHunterDetail.training')));
      overview.appendChild(this.amountsBar());
      overview.appendChild(this.trainButton(who));
    }
    // Abilities: their passives and actives, then the weapons they can use.
    overview.appendChild(sectionTitle(txt('app.openHunterDetail.abilities')));
    overview.insertAdjacentHTML('beforeend', abilitiesHtml(def));
    // Your Hunter: their tap abilities, right under their abilities.
    if (!def) overview.appendChild(this.abilitiesList());
    // Equipment: tap a slot to pick from unequipped gear that fits.
    const equipment = pane('equipment');
    equipment.appendChild(sectionTitle(txt('app.openHunterDetail.equipment2')));
    if (recruited) equipment.appendChild(this.equipmentList(who));
    else equipment.appendChild(el('p', 'hd-note', `${txt('app.openHunterDetail.slotsRecruitThemTo', { v: g.slotsOf(who).map((sl) => `${GEAR_KINDS[sl.kind].icon} ${sl.label}`).join(' · ') })}`));
    overview.appendChild(sectionTitle(recruited ? txt('app.openHunterDetail.stats') : txt('app.openHunterDetail.statsWhenRecruited')));
    const headline = el('div', 'hd-stats hd-headline');
    overview.appendChild(headline);
    const stats = el('div', 'hd-stats');
    overview.appendChild(stats);

    // Abilities (your Hunter): tap abilities unlocked in the skill tree; one is equipped at a time.

    // Skills: once they've ascended, a switch at the top flips between the new tree and the first one.
    const skills = pane('skills');
    const firstTree = this.treeView(this.hunterTree(who));
    if (g.ascended(who)) {
      const newTree = this.treeView(this.hunterTree(who, 'ascended'));
      const sw = el('div', 'subtabs tree-switch');
      sw.innerHTML = `<button data-tree="ascended">${who === 'main' ? txt('app.openHunterDetail.slayerSTree') : txt('app.openHunterDetail.ascendedTree')}</button><button data-tree="base">${txt('app.openHunterDetail.firstTree')}</button>`;
      const pick = (which: TreeKind) => {
        this.treePick.set(who, which);
        sw.querySelectorAll<HTMLElement>('button').forEach((b) => b.classList.toggle('on', b.dataset.tree === which));
        newTree.classList.toggle('hidden', which !== 'ascended');
        firstTree.classList.toggle('hidden', which !== 'base');
      };
      sw.querySelectorAll<HTMLButtonElement>('button').forEach((b) => b.addEventListener('click', () => pick(b.dataset.tree as TreeKind)));
      skills.append(sw, newTree, firstTree);
      pick(this.treePick.get(who) ?? 'ascended');
    } else skills.appendChild(firstTree);

    const spCount = $('.sp-count', view);
    const subLine = $('.hd-sub', view);
    // The location opens the all-areas Hunter view (delegated: the line is redrawn as things change).
    subLine.addEventListener('click', (e) => {
      if ((e.target as HTMLElement).closest('.where-btn')) this.openWorld(def?.id ?? null);
    });
    let subHtml = '';
    this.refreshers.push(() => {
      const points = recruited ? g.skillPoints(who) : 0;
      setText(spCount, String(points));
      spCount.classList.toggle('hidden', points <= 0);
      const station = def ? g.state.hunters[def.id].station : g.area;
      const html = [
        `<span>${recruited ? txt('game.hunterName.titleLevel', { title: g.titleOf(who), lv: g.levelOf(who) }) : txt('game.hunterName.title', { title: g.titleOf(who) })}</span>`,
        recruited ? `<button class="where where-btn">${station ? `📍 ${areaDef(station).name}` : '💤 Resting'} <b>›</b></button>` : '',
      ].join('');
      // Only redrawn when it changes, so a tap on the location button isn't lost mid-press.
      if (html !== subHtml) subLine.innerHTML = subHtml = html;
      setHtml(headline, `<div><b>${this.dpsText(who)}</b>${txt('app.openHunterDetail.dps')}</div>${recruited ? `<div><b>${fmt(g.killsBy(who))}</b>${txt('app.openHunterDetail.enemiesSlain')}</div>` : ''}`);
      // Every stat the game counts for them (their weapon, gear, skills, and Upgrades all in).
      const pc = (v: number) => `${+(v * 100).toFixed(1)}%`;
      const mul = (v: number) => `×${+v.toFixed(2)}`;
      const guard = g.guardOf(who);
      const rally = g.rallyFor(who);
      const tree = g.tree(who);
      // The estimate from gear and skills alone (what the DPS above settles toward against a steady crowd).
      const cells: Array<[string, string]> = [[txt('app.openHunterDetail.damage'), fmt(g.shotDamage(who))], [txt('app.openHunterDetail.estimatedDps'), fmt(this.dpsOf(who))]];
      if (def?.bane) cells.push([`${txt('app.openHunterDetail.vs', { v: ARCHETYPES[def.bane.archetype].name })}`, fmt(g.shotDamage(who, def.bane.archetype))]);
      if (def?.backupGun) cells.push([txt('app.openHunterDetail.secondary'), fmt(g.shotDamage(who, undefined, 'short'))]);
      if (def && g.weaponItem(who, 'off')) cells.push([txt('app.openHunterDetail.offHand'), fmt(g.shotDamage(who, undefined, 'off'))]);
      cells.push(
        [txt('app.openHunterDetail.attackSpeed'), `${g.shooterRate(who).toFixed(2)}/s`],
        [txt('app.openHunterDetail.range'), fmt(g.shooterRange(who))],
        [txt('app.openHunterDetail.critChance'), pc(g.critChanceOf(who))],
        [txt('app.openHunterDetail.critDamage'), mul(g.critMultOf(who))],
        [txt('app.openHunterDetail.pierce'), String(g.pierceOf(who))],
        [txt('app.openHunterDetail.areaSize'), mul(g.radiusMult(who))],
        [txt('app.openHunterDetail.statusChance'), pc(g.procOf(who))],
        [txt('app.openHunterDetail.statusDuration'), mul(g.effectDurationMult(who))],
        [txt('app.openHunterDetail.cooldowns'), mul(g.cooldownMult(who))],
        [txt('app.openHunterDetail.abilityPower'), `+${pc(g.abilityPower(who))}`],
        [txt('app.openHunterDetail.stunTime'), `${g.stunTime(false, who).toFixed(2)}s`],
        [txt('app.openHunterDetail.shield'), guard ? `${txt('ui.openHunterDetail.hit', { guard, s: guard > 1 ? 's' : '' })}` : '—'],
        [txt('app.openHunterDetail.gold'), mul(g.shooterGold(who))],
        [txt('app.openHunterDetail.drops'), mul(g.shooterDrops(who))],
      );
      if (rally) cells.push([txt('app.openHunterDetail.shieldsForOthers'), String(rally)]);
      if (tree.multishot) cells.push([txt('app.openHunterDetail.extraShots'), `+${+tree.multishot.toFixed(2)}`]);
      if (tree.bounces) cells.push([txt('app.openHunterDetail.bounces'), `+${tree.bounces}`]);
      if (!def) cells.push([txt('app.openHunterDetail.tapDamage'), fmt(g.tapDamage)], [txt('app.openHunterDetail.tapSize'), fmt(g.tapRadius)]);
      const cd = g.specialCooldown(who);
      if (cd !== null) {
        const potion = def?.special?.kind === 'potion';
        const hit = fmt(g.shotDamage(who) * g.specialDamageMult(who));
        if (def?.special?.summon)
          cells.push(
            [`${txt('ui.openHunterDetail.strike', { v: { wolf: txt('app.openHunterDetail.wolf'), puppet: txt('app.openHunterDetail.puppet'), skeleton: txt('app.openHunterDetail.skeleton') }[def.special.summon.look] })}`, fmt(g.shotDamage(who) * g.specialDamageMult(who) * g.summonFerocity(who))],
            [`${txt('app.openHunterDetail.every', { name: def.special.name })}`, `${cd}s`],
          );
        else if (def?.special?.kind === 'rain') {
          const rain = g.rainOf(who);
          cells.push([txt('app.openHunterDetail.arrowDamage'), hit], [txt('app.openHunterDetail.rainSize'), fmt(rain.radius)], [txt('app.openHunterDetail.rainLasts'), `${rain.time.toFixed(2)}s`], [`${txt('app.openHunterDetail.every', { name: def.special.name })}`, `${cd}s`]);
        } else if (def?.special?.kind === 'laser')
          cells.push([txt('app.openHunterDetail.laserDamage'), hit], [txt('app.openHunterDetail.beamWidth'), fmt((def.special.width ?? 12) * (g.specialRadius(who) / def.special.radius))], [`${txt('app.openHunterDetail.every', { name: def.special.name })}`, `${cd}s`]);
        else if (potion) cells.push([txt('app.openHunterDetail.puddleDamage'), hit], [txt('app.openHunterDetail.puddleSize'), fmt(g.specialRadius(who))], [txt('app.openHunterDetail.potionEvery'), `${cd}s`]);
        else cells.push([`${txt('ui.openHunterDetail.damage', { name: def?.special?.name ?? txt('app.openHunterDetail.special') })}`, hit], [`${txt('ui.openHunterDetail.size', { name: def?.special?.name ?? txt('app.openHunterDetail.special') })}`, fmt(g.specialRadius(who))], [`${txt('app.openHunterDetail.every', { name: def?.special?.name ?? txt('app.openHunterDetail.special') })}`, `${cd}s`]);
      }
      setHtml(stats, cells.map(([k, v]) => `<div><b>${localNumber(v)}</b>${k}</div>`).join(''));
    });

    this.detail.refreshers = this.refreshers;
    this.refreshers = main;
    this.refresh();
  }

  /** A Hunter's skill tree as a generic tree for treeView. */
  private hunterTree(who: Wearer, which: TreeKind = 'base'): TreeAdapter {
    const g = this.game;
    return {
      nodes: g.skillTree(who, which),
      spriteTree: which === 'base' ? who : `${who}+`,
      rank: (id) => g.skill(who, id, which),
      points: () => g.skillPoints(who),
      active: () => who === 'main' || g.state.hunters[who].recruited,
      inactiveText: txt('app.hunterTree.recruitThemToStart'),
      waitText: () =>
        g.levelOf(who) >= g.maxLevel(who)
          ? txt('app.hunterTree_waitText.everySkillPointIs')
          : `${txt('app.hunterTree_waitText.nextSkillPointAt', { v: g.levelOf(who) + 1 })}`,
      pointName: txt('app.hunterTree.skillPoint'),
      pointNames: txt('ui.hunterTree.skillPoints'),
      reachable: (id) => g.nodeReachable(who, id, which),
      rowGate: (row) => {
        const need = g.rowGate(who, row, which);
        return need > 0 ? { have: g.pointsIn(who, which), need } : null;
      },
      canLearn: (id) => g.canLearn(who, id, which),
      learn: (id) => g.learn(who, id, which),
      verb: txt('app.hunterTree.acquire'),
      // What the node itself gives, at its rank now and the next (not the Hunter's totals).
      preview: (n) => {
        const rank = g.skill(who, n.id, which);
        if (!Object.keys(n.effect).length) return { current: [], next: null };
        return { current: rank > 0 ? nodeBonusLines(n, rank) : [txt('app.hunterTree_preview.noneYet')], next: rank < n.maxRank ? nodeBonusLines(n, rank + 1) : null };
      },
      // The gold Ascend node only shows once the first tree is complete.
      hidden: (id) => which === 'base' && id === ASCEND_NODE.id && !g.baseTreeComplete(who),
      after: (id) => {
        if (which !== 'base' || id !== ASCEND_NODE.id) return;
        if (who === 'main') {
          this.openHunterDetail(who, 'skills');
          this.showModal(`<h2>${tx('popup.slayer.title')}</h2>${txp('popup.slayer.body', { name: esc(mainName()), is: txt(mainHunterName ? 'popup.slayer.is' : 'popup.slayer.are'), max: MAIN_MAX_LEVEL, next: MAIN_ASCEND_LEVEL + 1 })}`, [{ label: txt('popup.slayer.ok') }]);
          return;
        }
        const def = hunterDef(who);
        this.openHunterDetail(who, 'skills');
        const asc = { name: def.name, title: def.ascendedTitle, max: MAX_LEVEL, next: ASCEND_LEVEL + 1 };
        this.showModal(`<h2>${tx('popup.ascended.title', asc)}</h2>${txp('popup.ascended.body', asc)}`, [{ label: txt('popup.ascended.ok') }]);
      },
    };
  }

  /** A monster's evolution tree as a generic tree for treeView. */
  private monsterTree(id: EnemyId): TreeAdapter {
    const g = this.game;
    return {
      nodes: g.evoTree(id),
      spriteTree: `evo:${id}`,
      rank: (n) => g.evoRank(id, n),
      points: () => g.evoPoints(id),
      active: () => g.isUnlocked(id),
      inactiveText: txt('app.monsterTree.unlockItToStart'),
      waitText: () => `${txt('app.monsterTree_waitText.nextEvolutionPointAt', { v: g.monsterLevelInfo(id).level + 1 })}`,
      pointName: txt('app.monsterTree.evolutionPoint'),
      pointNames: txt('ui.monsterTree.evolutionPoints'),
      reachable: (n) => g.evoReachable(id, n),
      rowGate: (row) => {
        const need = g.evoRowGate(row);
        return need > 0 ? { have: g.evoSpent(id), need } : null;
      },
      canLearn: (n) => g.canEvolve(id, n),
      learn: (n) => g.evolve(id, n),
      verb: txt('app.monsterTree.evolve'),
      preview: (n) => previewRanks(g.state.bestiary[id].evo, n, () => evoStatLines(g, id, n)),
    };
  }

  /** A branching tree (skills or evolutions): tap a node for details and to spend a point on it. */
  private treeView(t: TreeAdapter): HTMLElement {
    const nodes = t.nodes;
    const ROW = 112;
    const rows = Math.max(...nodes.map((n) => n.row)) + 1;
    const H = rows * ROW;
    const wrap = el('div', 'skills');
    const head = el('div', 'skills-head');
    wrap.appendChild(head);
    const tree = el('div', 'tree');
    tree.style.height = `${H}px`;
    // Three columns, or five for your Hunter's wider trees. Columns can be halves (1.5) to stagger a row,
    // e.g. four nodes across centred under five.
    // Laid out over the columns the tree uses (a three-wide tree may sit in columns 1 to 3 of a five-wide grid),
    // centred: otherwise the empty columns on one side push it off to the other.
    const minCol = Math.min(...nodes.map((n) => n.col));
    const span = Math.max(...nodes.map((n) => n.col)) - minCol + 1;
    const cols = Math.max(3, Math.ceil(span));
    const shift = (cols - span) / 2 - minCol;
    tree.classList.toggle('wide', cols > 3);
    const pos = (n: TreeNode) => ({ x: ((n.col + shift + 0.5) / cols) * 300, y: n.row * ROW + ROW / 2 - 8 });
    const lines = nodes.flatMap((n) =>
      n.requires.map((r) => {
        const a = pos(nodes.find((x) => x.id === r)!);
        const b = pos(n);
        return `<line data-from="${r}" data-to="${n.id}" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" vector-effect="non-scaling-stroke" />`;
      }),
    );
    tree.innerHTML = `<svg viewBox="0 0 300 ${H}" preserveAspectRatio="none">${lines.join('')}</svg>`;
    const buttons = nodes.map((n) => {
      const b = el('button', 'tnode') as HTMLButtonElement;
      const p = pos(n);
      b.style.left = `${(p.x / 300) * 100}%`;
      b.style.top = `${p.y}px`;
      b.innerHTML = `<span class="tn-icon">${nodeIcon(t, n, 'ni')}<em></em></span><span class="tn-name">${n.name}</span>${(n.cost ?? 1) > 1 ? `<span class="tn-cost">${txt('ui.treeView.pts', { cost: n.cost })}</span>` : ''}`;
      if (n.id === ASCEND_NODE.id) b.classList.add('ascend');
      b.addEventListener('click', () => this.openTreeNode(t, n));
      tree.appendChild(b);
      return { n, b };
    });
    // A locked row has a bar across its top: points spent in this tree out of what opens the row ("3/5").
    const gates = [...new Set(nodes.map((n) => n.row))].flatMap((row) => {
      if (!t.rowGate?.(row)) return [];
      const bar = el('div', 'tree-gate');
      bar.style.top = `${row * ROW - 20}px`;
      bar.innerHTML = '<canvas></canvas><span></span>';
      tree.appendChild(bar);
      return [{ row, bar, key: '', drawn: false }];
    });
    wrap.appendChild(tree);
    // The gate bars' width, from a ResizeObserver rather than measured each refresh (which made the page lay out
    // again every time); 0 while the tree is hidden (another tab), and redrawn once it shows or resizes.
    let gateWidth = 0;
    if (gates.length && typeof ResizeObserver !== 'undefined')
      new ResizeObserver(([entry]) => {
        gateWidth = entry.contentRect.width * 0.92;
        for (const gate of gates) gate.drawn = false;
        if (gateWidth > 0) drawGates();
      }).observe(tree);
    const drawGates = () => {
      for (const gate of gates) {
        const { row, bar } = gate;
        const gt = t.rowGate!(row)!;
        const open = gt.have >= gt.need;
        const hide = open || (t.hidden ? nodes.filter((n) => n.row === row).every((n) => t.hidden!(n.id)) : false);
        // Redrawn only when it changed (measuring its width every refresh made the whole page lay out again).
        const key = `${gt.have}/${gt.need}/${hide}/${wipes}`;
        if (key === gate.key && gate.drawn) continue;
        gate.key = key;
        bar.classList.toggle('hidden', hide);
        if (hide) continue;
        // The framed bar at 2× its pixels: 10 frame pixels tall, as wide as the row band.
        const cv = $<HTMLCanvasElement>('canvas', bar);
        const cw = gateWidth;
        if (cw <= 0) continue;
        gate.drawn = true;
        const w = Math.max(30, Math.round(cw / 2));
        if (cv.width !== w || cv.height !== 10) {
          cv.width = w;
          cv.height = 10;
        }
        const cg = cv.getContext('2d')!;
        cg.clearRect(0, 0, w, 10);
        // Drawn again next refresh until the frame image has loaded.
        gate.drawn = drawFramedBar(cg, 0, 0, 1, w, 10, gt.have / gt.need, TIMER_COLOR);
        $('span', bar).textContent = `🔒 ${Math.min(gt.have, gt.need)}/${gt.need}`;
      }
    };
    this.refreshers.push(() => {
      drawGates();
      const points = t.points();
      const active = t.active();
      // Points nothing in reach can be bought with yet (every node costs more): greyed out, and said so.
      const spendable = points > 0 && buttons.some(({ n }) => !t.hidden?.(n.id) && t.canLearn(n.id));
      if (!active) setHtml(head, esc(t.inactiveText));
      else if (points > 0 && spendable) setHtml(head, `<b>${points}</b> ${txt('app.treeView.toSpendTapA', { pointName: points > 1 ? t.pointNames : t.pointName })}`);
      else if (points > 0) setHtml(head, `<b>${points}</b> ${txt('app.treeView.notEnoughForAny', { pointName: points > 1 ? t.pointNames : t.pointName })}`);
      else setHtml(head, esc(t.waitText()));
      head.classList.toggle('has', active && spendable);
      head.classList.toggle('stuck', active && points > 0 && !spendable);
      for (const { n, b } of buttons) {
        const rank = t.rank(n.id);
        b.classList.toggle('learned', rank > 0);
        b.classList.toggle('maxed', rank >= n.maxRank);
        b.classList.toggle('available', t.canLearn(n.id));
        b.classList.toggle('locked', !t.reachable(n.id));
        b.classList.toggle('gated', !!t.gate?.(n.id));
        b.classList.toggle('hidden', !!t.hidden?.(n.id));
        setText($('em', b), `${rank}/${n.maxRank}`);
      }
      tree.querySelectorAll<SVGLineElement>('line').forEach((l) => {
        l.classList.toggle('on', t.rank(l.dataset.from!) > 0);
        l.classList.toggle('hidden', !!t.hidden?.(l.dataset.to!));
      });
    });
    return wrap;
  }

  /**
   * A tree node's details: under its name, the points it needs and the points you have; then what it does,
   * and a big button to spend the points ("Acquire" a skill, "Evolve" a monster).
   */
  private openTreeNode(t: TreeAdapter, n: TreeNode): void {
    this.showSheet(`${nodeIcon(t, n)} ${n.name}`, (body, close) => {
      const needs = n.requires.map((r) => t.nodes.find((x) => x.id === r)!.name);
      const cost = n.cost ?? 1;
      // Like the Train button: what it does, and underneath what it costs.
      const btn = el('button', 'buy node-buy') as HTMLButtonElement;
      // The details at its rank now (drawn again in place after each rank learned). Every number sits in its own span,
      // tagged by where it is, so the ones a rank changes can be revealed on their own.
      const draw = () => {
        const rank = t.rank(n.id);
        const have = Math.max(0, t.points());
        const maxed = rank >= n.maxRank;
        const p = t.preview?.(n);
        body.innerHTML = `<div class="node-points">${maxed
            ? `<div>${txt('app.draw.fullyLearned')}</div>`
            : `<div>${txt('app.draw.pointsRequired')} <b>${numSpans(String(cost), 'need')}</b></div><div class="${have >= cost ? 'ok' : 'short'}">${txt('app.draw.pointsAvailable')} <b>${numSpans(String(have), 'have')}</b></div>`}</div><p class="gear-now">${n.desc.replace(/\n/g, '<br>')}</p>${p && p.current.length
            ? `<div class="node-preview"><div><span>Current:</span> ${p.current.map((l, k) => numSpans(l, `cur${k}`)).join(' · ')}</div>${
                p.next ? `<div><span>${txt('app.draw.nextRank')}</span> ${p.next.map((l, k) => numSpans(l, `next${k}`)).join(' · ')}</div>` : `<div class="max"><span>${txt('app.draw.max')}</span></div>`
              }</div>`
            : ''}<p>${txt('app.draw.rank', { v: numSpans(String(rank), 'rank'), maxRank: n.maxRank })}</p>${t.rowGate?.(n.row) && t.rowGate(n.row)!.have < t.rowGate(n.row)!.need
            ? `<p>${txt('app.draw.spendPointsInThis', { v: t.rowGate(n.row)!.need, v2: t.rowGate(n.row)!.have })}</p>`
            : !t.reachable(n.id)
              ? `<p>${txt('app.draw.needsAPointIn', { v: needs.join(' or ') })}</p>`
              : ''}${t.gate?.(n.id) ? `<p>${txt('app.draw.toOpenThisEvolution', { v: t.gate(n.id) })}</p>` : ''}`;
        btn.innerHTML = maxed ? txt('app.draw.maxed') : `${n.id === ASCEND_NODE.id ? txt('app.draw.ascend') : t.verb}<small>${cost} ${cost === 1 ? t.pointName : t.pointNames}</small>`;
        btn.disabled = !t.canLearn(n.id);
        body.appendChild(btn);
      };
      draw();
      btn.addEventListener('click', () => {
        const before = new Map([...body.querySelectorAll<HTMLElement>('.nv')].map((e) => [e.dataset.k!, e.textContent]));
        if (!t.learn(n.id)) return;
        sfx('learn');
        // Ascending opens a new tree: that one closes the card.
        if (n.id === ASCEND_NODE.id) {
          close();
          t.after?.(n.id);
          return;
        }
        // Drawn again where it is; only the numbers that changed sparkle in (as an upgraded piece's do).
        draw();
        for (const e of body.querySelectorAll<HTMLElement>('.nv')) {
          if (before.get(e.dataset.k!) === e.textContent) continue;
          e.classList.add('upg-reveal');
          revealWithPixels(e, REVEAL_PIXELS.upgrade, 1, () => e.classList.remove('upg-reveal'), UPGRADE_REVEAL);
        }
        this.shakePopup();
        this.refresh();
        t.after?.(n.id);
      });
    });
  }

  /**
   * Your Hunter's tap ability: just the one equipped, with a Change button that opens the list of those unlocked
   * (the plain blast, then each elemental one learned in the tree).
   */
  private abilitiesList(): HTMLElement {
    const g = this.game;
    const wrap = el('div', 'abilities');
    wrap.appendChild(sectionTitle(txt('app.abilitiesList.tapAbilities')));
    const info = (id: TapAbilityId | null): { name: string; desc: string } => {
      const a = id && TAP_ABILITIES.find((t) => t.id === id);
      if (!a) return { name: txt('app.info.blast'), desc: txt('app.info.aPlainBlastIn') };
      const dt = DAMAGE_TYPES[a.damageType];
      return { name: a.name, desc: `${a.desc} <span style="color:${dt.color}">${dtIcon(a.damageType)} ${dt.name}</span>` };
    };
    // Each ability's icon in its damage type's colours (the plain Blast: your weapon's), as on its cooldown icon.
    const tint = (id: TapAbilityId | null): DamageType => (id ? tapAbilityDef(id).damageType : g.damageTypeOf('main'));
    const cardHtml = (id: TapAbilityId | null) => {
      const i = info(id);
      return `<div class="ab-icon"><img class="ei" alt=""></div><div class="ab-info"><div class="ab-name">${i.name}</div><p>${i.desc}</p></div>`;
    };
    const paint = (root: HTMLElement, id: TapAbilityId | null) => {
      const img = root.querySelector<HTMLImageElement>('.ab-icon img');
      if (img) void tintedIconUrl(TAP_ART[id ?? 'blast'], tint(id)).then((url) => (img.src = url));
    };
    const card = el('div', 'card ability-card');
    const face = el('div', 'ab-face');
    const change = el('button', 'buy ab-equip', txt('app.abilitiesList.change')) as HTMLButtonElement;
    card.append(face, change);
    wrap.appendChild(card);
    change.addEventListener('click', () =>
      this.showSheet(txt('app.abilitiesList.tapAbilities'), (body, close) => {
        for (const id of [null, ...TAP_ABILITIES.map((t) => t.id)] as Array<TapAbilityId | null>) {
          if (id !== null && !g.tapAbilityUnlocked(id)) continue;
          const row = el('div', `card ability-card${id === g.tapAbility ? ' equipped' : ''}`);
          row.innerHTML = cardHtml(id);
          paint(row, id);
          const btn = el('button', 'buy ab-equip', id === g.tapAbility ? txt('app.abilitiesList.equipped') : txt('app.abilitiesList.equip')) as HTMLButtonElement;
          btn.disabled = id === g.tapAbility;
          btn.addEventListener('click', () => {
            if (!g.setTapAbility(id)) return;
            this.hooks.save();
            this.refresh();
            close();
          });
          row.appendChild(btn);
          body.appendChild(row);
        }
        body.appendChild(el('p', 'hd-note', txt('app.abilitiesList.unlockMoreInThe')));
      }),
    );
    let shown: TapAbilityId | null | undefined;
    this.refreshers.push(() => {
      if (shown === g.tapAbility) return;
      shown = g.tapAbility;
      face.innerHTML = cardHtml(shown);
      paint(face, shown);
    });
    return wrap;
  }

  /** Removes the full-screen view without rebuilding the panel. */
  /** While observing another area: a bar over the battlefield naming it, with a button back to your own. */
  private observeBar(): void {
    const area = this.hooks.observing();
    let bar = document.querySelector<HTMLElement>('.observe-bar');
    if (!area) {
      bar?.remove();
      return;
    }
    if (!bar) {
      bar = el('div', 'observe-bar');
      bar.innerHTML = `<span></span><button class="buy secondary">${txt('app.observeBar.backToMyHunter')}</button>`;
      $('button', bar).addEventListener('click', () => {
        this.hooks.stopObserving();
        this.refresh();
      });
      $('.battle-wrap').appendChild(bar);
    }
    const a = areaDef(area);
    const names = this.game.stationedIn(area).map((h) => hunterDef(h).name).join(', ');
    const text = `${txt('app.observeBar.observing', { name: a.name, names })}`;
    const span = $('span', bar);
    if (span.dataset.text !== text) {
      span.dataset.text = text;
      setText(span, text);
    }
  }

  private dropDetail(): void {
    this.detail?.el.remove();
    this.detail = null;
  }

  /** Closes the full-screen Hunter view. Returns false if it wasn't open. */
  private closeHunterDetail(): boolean {
    if (!this.detail) return false;
    this.dropDetail();
    this.setTab(this.tab, true);
    return true;
  }


  // ---- Equipment ----

  /** A Hunter's equipment, one row per slot; tap a slot to choose from unequipped gear that fits. */
  private equipmentList(who: Wearer): HTMLElement {
    const g = this.game;
    const wrap = el('div', 'equip-list');
    const summary = el('div', 'gear-summary');
    // A row per slot, a second slot right under the one it pairs with (rebuilt when one opens).
    let rows: Array<{ slot: SlotDef; b: HTMLButtonElement; i: number }> = [];
    const build = () => {
      for (const r of rows) r.b.remove();
      const slots = g.slotsOf(who);
      rows = g.slotOrder(who).map(({ i, sub }) => {
        const b = el('button', `card eq-card${sub ? ' eq-sub' : ''}`) as HTMLButtonElement;
        b.addEventListener('click', () => this.openSlotPicker(who, i));
        wrap.insertBefore(b, summary);
        return { slot: slots[i], b, i };
      });
    };
    wrap.appendChild(summary);
    build();
    let key = '';
    this.refreshers.push(() => {
      const items = g.equipped(who);
      if (items.length !== rows.length) build();
      // Reginald the Artificer in their area: the gear works a star better (shown as +1★, and its stats at that).
      const tuned = g.tinkerFor(who);
      const k = `${tuned};${items.length};` + items.map((it) => (it ? `${it.uid}:${it.stars}:${it.attuned ?? ''}:${JSON.stringify(it.mods ?? [])}` : '-')).join('|');
      if (k === key) return;
      key = k;
      rows.forEach(({ slot, b, i }) => {
        const it = items[i];
        const gd = it ? pieceDef(it) : null;
        b.classList.toggle('empty', !it);
        b.classList.toggle('rar', !!it);
        b.style.setProperty('--rc', gd ? gearColor(gd.id) : '');
        b.classList.toggle('ubg', !!gd?.unboundOf);
        // Option A: the icon in a rarity-framed box; the slot, name, rarity and stars beside it, then its damage
        // types and stats as chips.
        const chips = gd && it ? gearSummary(gd, g.effStars(it, who)).split(', ').filter(Boolean).map((t) => `<span class="eq-chip">${t}</span>`) : [];
        // Its built-in effects on gold tiles, then its modifiers: Refines on grey tiles, Enchants on violet ones.
        if (gd) for (const bi of gd.builtIn ?? []) chips.push(`<span class="eq-chip mod-builtin${isUniqueEnchant(ENCHANTS[bi.id]) ? ' unique' : ''}">${ENCHANTS[bi.id].name}</span>`);
        if (gd && it)
          for (const m of it.mods ?? [])
            if (m) chips.push(m.kind === 'refine' ? `<span class="eq-chip mod-refine">${REFINES[m.stat].text(modValue(m, gd))}</span>` : m.id === 'divine' ? `<span class="eq-chip mod-enchant mod-divine">✨ ${divineOf(gd)?.name ?? txt('app.equipmentList.divine')}</span>` : `<span class="eq-chip mod-enchant">${ENCHANTS[m.id].name}</span>`);
        b.innerHTML = `<span class="eq-ic">${gd ? gearIcon(gd) : GEAR_KINDS[slot.kind].icon}</span><div class="eq-info"><small class="eq-slot">${slot.label}${slot.only ? ` · ${slot.only}` : ''}</small><b class="eq-name">${gd ? gd.name : txt('app.equipmentList.empty')}</b>${
          gd && it
            ? `<span class="eq-rar"><em>${RARITIES[gd.rarity].name}</em><span class="stars">${starsHtml(it.stars)}</span>${tuned ? `<span class="tuned" title="${esc(txt('tip.markers.tuned'))}">+${tuned}★</span>` : ''}</span><div class="eq-chips">${dtypeTag(gd)}${chips.join('')}</div>`
            : `<span class="eq-empty">${txt('app.equipmentList.tapToEquip')}</span>`
        }</div><span class="eq-chev">›</span>`;
      });
      // Tiles past two rows fold into a "…" tile (the rest are in the item's details).
      requestAnimationFrame(() => rows.forEach(({ b }) => foldChips(b.querySelector<HTMLElement>('.eq-chips'))));
      const stats = describeGear(g.gear(who));
      const short = g.slotsOf(who).some((sl) => sl.role === 'short') ? describeGear(g.gear(who, 'short')) : '';
      const off = g.weaponItem(who as Shooter, 'off') ? describeGear(g.gear(who as Shooter, 'off')) : '';
      setText(summary, stats || short || off ? `Total: ${stats || txt('app.equipmentList.nothingYet')}${short ? ` ${txt('app.equipmentList.pistols', { short })}` : ''}${off ? ` ${txt('app.equipmentList.offHand', { off })}` : ''}` : '');
    });
    return wrap;
  }

  /**
   * Full-screen gear picker for one slot: the equipped item's card on top, the item you're inspecting
   * below it (with what changes if you swap), and your whole inventory as a grid at the bottom.
   */
  private openSlotPicker(who: Wearer, slot: number, preselect?: number): void {
    this.closePicker();
    const g = this.game;
    const def = g.slotsOf(who)[slot];
    const view = el('div', 'hunter-detail picker floating-close');
    view.innerHTML = `
      <div class="hd-scroll">
        <h2 class="pk-title">${wearerName(who)} · ${def.label}</h2>
        <div class="section-title"><span>${txt('app.openSlotPicker.equipped')}</span></div>
        <div class="pk-equipped"></div>
        <div class="section-title pk-inspect-title"><span>${txt('app.openSlotPicker.inspecting')}</span></div>
        <div class="pk-inspect"></div>
        <div class="section-title"><span>${txt('app.openSlotPicker.inventory')}</span><span class="pk-count"></span></div>
        <div class="inventory pk-grid"></div>
      </div>
      <button class="hd-close hd-float-close" aria-label="${txt('app.openSlotPicker.close')}">✕</button>`;
    document.body.appendChild(view);
    this.picker = view;
    $('.hd-close', view).addEventListener('click', () => this.closePicker());
    const fits = (it: GearItem) => slotAccepts(def, gearDef(it.base));
    // Start on the best piece that fits and nobody is wearing.
    let selected: number | null =
      preselect ?? g.state.inventory.filter((it) => fits(it) && !g.wearerOf(it.uid)).sort((a, b) => b.stars - a.stars)[0]?.uid ?? null;

    // Tapping an item only redraws the cards up top and moves the highlight; the grid is rebuilt when what's
    // worn changes (it holds hundreds of tiles late in the game).
    const tiles = new Map<number, HTMLElement>();
    const select = (uid: number) => {
      tiles.get(selected ?? -1)?.classList.remove('selected');
      selected = uid;
      tiles.get(uid)?.classList.add('selected');
      render(false);
    };
    // Every slot that takes the same gear (Wilhelm's Primary and Secondary) shows here together, each with its own
    // Equip button on the piece being inspected.
    const group = g.slotGroup(who, slot);
    // A slot and its second slot: Primary and Secondary.
    const paired = group.some((i) => g.slotsOf(who)[i].bonus);
    const label = (i: number) => (paired ? (g.slotsOf(who)[i].bonus ? txt('app.label.secondary') : txt('app.label.primary')) : g.slotsOf(who)[i].label);
    const render = (grid = true) => {
      const worn = g.equipped(who);
      const current = worn[slot];
      // Equipped: a card per slot of the group (labelled when there's more than one).
      const eq = $('.pk-equipped', view);
      eq.innerHTML = '';
      for (const i of group) {
        const it = worn[i];
        const box = el('div', 'pk-slot');
        if (group.length > 1) box.appendChild(el('div', 'pk-slot-label', `${label(i)}${g.slotsOf(who)[i].only ? ` · ${g.slotsOf(who)[i].only}` : ''}`));
        if (it) {
          const off = () => {
            g.equip(who, i, null);
            render();
          };
          // (Its tile's stars follow an upgrade.)
          const starred = () => {
            const stars = tiles.get(it.uid)?.querySelector('.stars');
            if (stars) stars.innerHTML = starsHtml(it.stars);
          };
          box.appendChild(this.wornCard(it, off, () => render(false), starred));
        } else {
          const d = g.slotsOf(who)[i];
          box.insertAdjacentHTML('beforeend', `<div class="gear-card empty"><div class="gc-head"><i>${GEAR_KINDS[d.kind].icon}</i><div><b>${txt('app.render.empty')}</b><small>${d.label} slot</small></div></div></div>`);
        }
        eq.appendChild(box);
      }
      // Inspecting
      const insp = $('.pk-inspect', view);
      const item = selected !== null ? g.gearItem(selected) : undefined;
      $('.pk-inspect-title', view).classList.toggle('hidden', !item);
      insp.innerHTML = '';
      if (item) {
        // Compared with what's in the slot it'll most likely replace: the one opened, or the first that holds something else.
        const vs = current && current.uid !== item.uid ? current : (group.map((i) => worn[i]).find((it) => it && it.uid !== item.uid) ?? null);
        insp.innerHTML = gearCardHtml(item, vs);
        const owner = g.wearerOf(item.uid);
        // Primary or Secondary only when the piece fits both (a second slot takes only some kinds).
        const fitting = group.filter((i) => slotAccepts(g.slotsOf(who)[i], gearDef(item.base)));
        const choices = fitting.length ? fitting : [slot];
        const many = choices.length > 1;
        const row = el('div', many ? 'pk-equip-row' : 'pk-equip-one');
        for (const i of choices) {
          const btn = el('button', 'buy') as HTMLButtonElement;
          const named = many ? ` ${label(i)}` : '';
          if (worn[i]?.uid === item.uid) {
            btn.textContent = many ? `${txt('app.render.in', { v: label(i) })}` : txt('app.render.equipped');
            btn.disabled = true;
          } else if (!slotAccepts(g.slotsOf(who)[i], gearDef(item.base))) {
            btn.textContent = g.slotsOf(who)[i].only ? `${g.slotsOf(who)[i].only}` : `${txt('app.render.doesnTFitThe', { v: g.slotsOf(who)[i].label })}`;
            btn.disabled = true;
          } else if (owner && owner.who !== who) {
            // Equipping takes it off whoever has it on.
            btn.textContent = `${txt('app.render.takeFrom', { v: wearerName(owner.who), named: named ? ` (${label(i)})` : '' })}`;
          } else {
            btn.textContent = `${txt('app.render.equip', { named })}`;
          }
          btn.addEventListener('click', () => {
            const prev = worn[i];
            if (!g.equip(who, i, item.uid)) return;
            selected = prev?.uid ?? null; // keep the old piece in view for comparison
            render();
            const card = view.querySelectorAll('.pk-equipped > .pk-slot')[group.indexOf(i)]?.querySelector<HTMLElement>('.gear-card');
            if (card) landGear(card, prev ? view.querySelector<HTMLElement>('.pk-inspect .gear-card') : null, gearColor(item.base));
          });
          row.appendChild(btn);
        }
        insp.firstElementChild!.appendChild(row);
      }
      if (!grid) return;
      // Inventory grid: everything, with what fits this slot first.
      const gridEl = $('.pk-grid', view);
      gridEl.innerHTML = '';
      tiles.clear();
      // Who wears what, looked up once rather than per tile.
      const wornBy = new Map<number, Wearer>();
      for (const [w, uids] of Object.entries(g.state.equipment) as [Wearer, Array<number | null>][]) for (const u of uids.slice(0, g.slotsOf(w).length)) if (u !== null) wornBy.set(u, w);
      const rank = (it: GearItem) => RARITY_ORDER.indexOf(gearDef(it.base).rarity);
      const all = [...g.state.inventory].sort((a, b) => Number(fits(b)) - Number(fits(a)) || rank(b) - rank(a) || b.uid - a.uid);
      $('.pk-count', view).textContent = `${txt('ui.render.item', { v: all.length, s: all.length === 1 ? '' : 's' })}`;
      if (!all.length) gridEl.innerHTML = `<p class="empty-inv">${txt('app.render.emptyCraftGearIn')}</p>`;
      // Identical spare pieces share a tile with a count, as in the Equipment list (same gear and stars, unworn and
      // untouched), each stack in the spot it holds there.
      const stackOf = new Map<string, GearItem[]>();
      const groups: Array<{ st: GearItem[]; a: number }> = [];
      for (const it of all) {
        const key = !wornBy.has(it.uid) && !it.pending && !it.freeRoll && !(it.mods ?? []).some(Boolean) ? `${it.base}:${it.stars}` : null;
        const st = key ? stackOf.get(key) : undefined;
        if (st) st.push(it);
        else {
          const grp = { st: [it], a: (key && this.stackAnchors.get(key)) || it.uid };
          groups.push(grp);
          if (key) stackOf.set(key, grp.st);
        }
      }
      const inv = groups.sort((x, y) => Number(fits(y.st[0])) - Number(fits(x.st[0])) || rank(y.st[0]) - rank(x.st[0]) || y.a - x.a).map((x) => x.st);
      // A page of tiles now, the next as you scroll near the end (late games hold thousands of pieces).
      const makeTile = (stack: GearItem[]): HTMLElement => {
        const it = stack[0];
        const gd = pieceDef(it);
        const worn = wornBy.get(it.uid);
        const chosen = stack.some((x) => x.uid === selected);
        const tile = el('button', `inv-tile rar${fits(it) ? '' : ' misfit'}${chosen ? ' selected' : ''}${gd.unboundOf ? ' ubg' : ''}`) as HTMLButtonElement;
        tile.style.setProperty('--rc', gearColor(gd.id));
        tile.innerHTML = `<i>${gearIcon(gd)}</i><span>${gd.name}</span><small class="stars">${starsHtml(it.stars)}</small>${worn ? `<em>${wearerIcon(worn)}</em>` : ''}${stack.length > 1 ? `<b class="stack-n">×${stack.length}</b>` : ''}`;
        tile.addEventListener('click', () => {
          select(it.uid);
          $('.hd-scroll', view).scrollTo({ top: 0, behavior: 'smooth' });
        });
        for (const x of stack) tiles.set(x.uid, tile);
        return tile;
      };
      pager?.disconnect();
      let next = 0;
      const sentinel = el('div', 'inv-more');
      gridEl.appendChild(sentinel);
      const page = () => {
        const frag = document.createDocumentFragment();
        for (const end = Math.min(inv.length, next + INV_PAGE); next < end; next++) frag.appendChild(makeTile(inv[next]));
        gridEl.insertBefore(frag, sentinel);
        if (next >= inv.length) {
          pager?.disconnect();
          sentinel.remove();
        }
      };
      page();
      if (next < inv.length) {
        const pg = new IntersectionObserver(
          (es) => {
            if (!es.some((e) => e.isIntersecting)) return;
            page();
            if (next < inv.length) {
              pg.unobserve(sentinel);
              pg.observe(sentinel);
            }
          },
          { root: $('.hd-scroll', view), rootMargin: '600px 0px' },
        );
        pager = pg;
        pg.observe(sentinel);
      }
    };
    let pager: IntersectionObserver | null = null;
    this.pickerRedraw = () => render();
    render();
  }

  /** Closes the gear picker (back to the Hunter view). Returns false if it wasn't open. */
  private closePicker(): boolean {
    if (!this.picker) return false;
    this.picker.remove();
    this.picker = null;
    this.pickerRedraw = null;
    this.equipRefresh?.();
    this.refresh();
    return true;
  }

  /**
   * Equip screen for one piece: every Hunter (you and the Guild Hunters you've recruited) with the gear they're
   * wearing below their icon, each in a frame of its rarity. Tapping a Hunter opens their gear picker for the
   * slot the piece fits, with the piece already picked, ready to swap in.
   */
  private openEquipScreen(uid: number): void {
    this.closeEquipScreen();
    const g = this.game;
    const item = g.gearItem(uid);
    if (!item) return;
    const gd = pieceDef(item);
    const view = el('div', 'hunter-detail equip-screen floating-close');
    view.innerHTML = `
      <div class="hd-scroll">
        <h2 class="pk-title">${txt('app.openEquipScreen.equip', { name: gd.name })}</h2>
        <div class="es-item"></div>
        <div class="section-title"><span>${txt('app.openEquipScreen.chooseAHunter')}</span></div>
        <div class="es-grid"></div>
      </div>
      <button class="hd-close hd-float-close" aria-label="${txt('app.openEquipScreen.close')}">✕</button>`;
    document.body.appendChild(view);
    this.equipScreen = view;
    $('.hd-close', view).addEventListener('click', () => this.closeEquipScreen());
    const who: Wearer[] = ['main', ...HUNTERS.filter((h) => g.state.hunters[h.id].recruited).map((h) => h.id)];
    const render = () => {
      if (!g.gearItem(uid)) return this.closeEquipScreen();
      $('.es-item', view).innerHTML = gearCardHtml(g.gearItem(uid)!);
      const worn = g.wearerOf(uid);
      const grid = $('.es-grid', view);
      grid.innerHTML = '';
      for (const w of who) {
        const slots = g.slotsOf(w);
        const fit = slots.findIndex((sl) => slotAccepts(sl, gd));
        const b = el('button', `card es-hunter${fit < 0 ? ' misfit' : ''}${worn?.who === w ? ' wearing' : ''}`) as HTMLButtonElement;
        const items = g.equipped(w);
        const icon = (i: number, sub: boolean) => {
          const it = items[i];
          const d = it ? gearDef(it.base) : null;
          return `<span class="es-slot${d ? ' rar' : ''}${d?.unboundOf ? ' ubg' : ''}${sub ? ' stacked' : ''}${it?.uid === uid ? ' this' : ''}" style="${d ? `--rc:${gearColor(d.id)}` : ''}" title="${d ? d.name : slots[i].label}">${d ? gearIcon(d) : ''}</span>`;
        };
        // A slot's partner (Wilhelm's Secondary, a second slot) sits behind it, up to the left, so the row stays narrow.
        const gear = g
          .slotOrder(w)
          .filter((o) => !o.sub)
          .map(({ i }) => {
            const subs = g.slotGroup(w, i).slice(1);
            return subs.length ? `<span class="es-pair">${subs.map((j) => icon(j, true)).join('')}${icon(i, false)}</span>` : icon(i, false);
          })
          .join('');
        b.innerHTML = `${portraitHtml(w)}<b class="es-name">${wearerName(w)}</b><small class="es-note">${worn?.who === w ? txt('app.render.wearingIt') : fit < 0 ? txt('app.render.canTUseIt') : `${txt('app.render.lv', { v: g.levelOf(w) })}`}</small><div class="es-gear">${gear}</div>`;
        b.disabled = fit < 0;
        b.addEventListener('click', () => this.openSlotPicker(w, fit, uid));
        grid.appendChild(b);
      }
    };
    render();
    this.equipRefresh = render;
  }

  /** Closes the Equip screen. Returns false if it wasn't open. */
  private closeEquipScreen(): boolean {
    if (!this.equipScreen) return false;
    this.equipScreen.remove();
    this.equipScreen = null;
    this.equipRefresh = null;
    this.refresh();
    return true;
  }

  /**
   * After crafting a piece of gear: the "Crafted …!" message with an Equip button in it, staying a few seconds. The
   * button fades from right to left down to half opacity as the time to equip runs out; tapping it opens the Equip
   * screen for the new piece.
   */
  private toastEquip(text: string, uid: number): void {
    document.querySelector('.toast.with-equip')?.remove();
    const t = this.toast(text);
    t.classList.add('with-equip');
    t.style.setProperty('--toast-time', `${EQUIP_PROMPT_SECONDS}s`);
    const btn = el('button', 'buy toast-equip', txt('toast.gear.equip')) as HTMLButtonElement;
    t.appendChild(btn);
    btn.addEventListener('click', () => {
      if (swiped) return;
      t.remove();
      this.closeFieldCard();
      this.openEquipScreen(uid);
    });
    // Swiped left or right, it slides away early (for when you'd rather not equip it now).
    let x0: number | null = null;
    let dx = 0;
    let swiped = false;
    t.addEventListener('pointerdown', (e) => {
      x0 = e.clientX;
      dx = 0;
      swiped = false;
      t.style.transition = 'none';
    });
    t.addEventListener('pointermove', (e) => {
      if (x0 === null) return;
      dx = e.clientX - x0;
      if (Math.abs(dx) > 8 && !swiped) {
        swiped = true;
        // Held from here, so the swipe carries on past its edge (not before: a plain tap must still reach Equip).
        t.setPointerCapture(e.pointerId);
      }
      if (swiped) t.style.translate = `${dx}px 0`;
    });
    const end = () => {
      if (x0 === null) return;
      x0 = null;
      t.style.transition = 'translate 0.18s ease-out';
      if (Math.abs(dx) > 50) {
        t.style.translate = `${Math.sign(dx) * window.innerWidth}px 0`;
        setTimeout(() => t.remove(), 180);
      } else t.style.translate = '';
      // The tap that ends a swipe isn't a press of Equip.
      setTimeout(() => (swiped = false), 0);
    };
    t.addEventListener('pointerup', end);
    t.addEventListener('pointercancel', end);
  }

  /** Details for one inventory piece: upgrade or salvage. */
  /**
   * A piece's card (tapped in Inventory): built like the crafting card, with its ✕ just under the window (where a thumb
   * rests). Its name and one line of
   * rarity, kind, stars and who wears it; then, scrolling (the last line fades while there's more), its tags, its stats
   * (now and at the next star, with a weapon's attack speed a line below, apart from what upgrading raises) and its
   * modifiers (Modify beside their heading) and the next star's cost; and, always in view, Equip, Upgrade and Salvage.
   */
  private openGearDetail(uid: number): void {
    const g = this.game;
    const item = g.gearItem(uid);
    if (!item) return;
    const gd = pieceDef(item);
    this.showSheet(
      `${gearIcon(gd)} ${gd.unboundOf ? `<span class="ub-name">${gd.name}</span>` : gd.name}`,
      (body, close) => {
        const box = body.closest('.modal-box') as HTMLElement;
        box.classList.add('gear-sheet');
        const worn = g.wearerOf(uid);
        const x = el('button', 'gs-close');
        x.setAttribute('aria-label', 'Close');
        x.innerHTML = '<span class="close-x"></span>';
        x.addEventListener('click', close);
        box.appendChild(x);
        const sub = el('p', 'gs-sub');
        $('h2', box).after(sub);
        // The details at its stars now (drawn again in place when it's upgraded).
        const draw = () => {
          const cost = g.gearUpgradeCost(uid);
          sub.innerHTML = `<b class="rarity-tag" style="--rc:${gearColor(gd.id)}">${RARITIES[gd.rarity].name}</b> ${gearKindName(gd)} · <span class="stars">${starsHtml(item.stars)}</span>${gd.unboundOf ? ` · <span class="ub-tag">${txt('app.draw.unbound')}</span>` : ''}${worn ? ` · <span class="worn-by">${wearerIcon(worn.who)} ${wearerName(worn.who)}</span>` : ''}`;
          body.innerHTML = this.gearFullHtml(uid);
          // Prestige (its feat done): pays the cost, and draws the card again.
          body.querySelector<HTMLButtonElement>('.prest-go')?.addEventListener('click', () => {
            if (g.prestigeItem(gd.id)) {
              this.hooks.save();
              draw();
            }
          });
          return cost;
        };
        const cost = draw();
        // The details scroll; the last line fades while there's more below.
        const fade = () => body.classList.toggle('more', body.scrollTop + body.clientHeight < body.scrollHeight - 2);
        body.addEventListener('scroll', fade, { passive: true });
        requestAnimationFrame(fade);
        // Always in view: the buttons.
        const foot = $('.buttons', box);
        foot.classList.add('gs-foot');
        const actions = el('div', 'actions');
        const equip = el('button', 'buy', txt('app.openGearDetail.equip')) as HTMLButtonElement;
        equip.addEventListener('click', () => {
          close();
          this.openEquipScreen(uid);
        });
        actions.appendChild(equip);
        if (cost) {
          const up = el('button', 'buy', txt('app.openGearDetail.upgrade')) as HTMLButtonElement;
          up.disabled = !g.canUpgradeGear(uid);
          up.addEventListener('click', () => {
            const top = body.scrollTop;
            let more: Partial<Record<MaterialId, number>> | null = null;
            const done = this.upgradeInPlace(item, body, () => {
              more = draw();
              body.scrollTop = top;
              fade();
              return sub;
            });
            if (!done) return;
            if (more) up.disabled = !g.canUpgradeGear(uid);
            else up.remove();
            this.shakePopup();
            this.refresh();
          });
          actions.appendChild(up);
        }
        // Modify, from the Fey Grove on (attuning a weapon; Refine and Enchant once Kargesh and Marceline have joined).
        if (g.modifiable(uid)) {
          const mod = el('button', 'buy gs-mod', '🛠️') as HTMLButtonElement;
          mod.title = txt('app.draw.modify');
          mod.setAttribute('aria-label', txt('app.draw.modify'));
          mod.addEventListener('click', () => {
            close();
            this.openModify(uid);
          });
          actions.appendChild(mod);
        }
        // The saw, as on the Salvage menu's button.
        const salvage = el('button', 'buy danger-btn gs-salvage', worn ? '🔒' : '♻️') as HTMLButtonElement;
        salvage.title = worn ? txt('app.openGearDetail.wornUnequipToSalvage') : txt('app.openGearDetail.salvage');
        salvage.disabled = !!worn;
        salvage.addEventListener('click', () => {
          const refund = g.salvageValue(uid);
          const gold = g.salvageGold(uid);
          const back = `<div class="cost" style="justify-content:center">${costHtml(g, refund, false)}${gold ? `<span>🪙 ${fmt(gold)}</span>` : ''}</div>`;
          const go = () => {
            if (!g.salvageGear(uid)) return;
            sfx('craft');
            this.toast(txt('popup.salvage.done', { item: gd.name }));
            this.refresh();
          };
          close();
          // The first time: what salvaging does (then it salvages, if you choose to).
          if (!g.state.flags.salvageExplained) {
            g.state.flags.salvageExplained = true;
            this.showModal(`<h2>${tx('popup.salvageFirst.title')}</h2>${txp('popup.salvageFirst.body')}${back}`, [
              { label: txt('popup.salvageFirst.cancel'), secondary: true, action: () => this.openGearDetail(uid) },
              { label: txt('popup.salvageFirst.ok'), action: go },
            ]);
            return;
          }
          // A piece above 2★ or with modifiers asks first (unless that's turned off in Settings); others go straight away.
          const precious = item.stars > SALVAGE_ASK_STARS || !!item.mods?.some((m) => m);
          if (!precious || !g.state.settings.salvageConfirm) return go();
          this.showModal(`<h2>${tx('popup.salvage.title', { item: gd.name })}</h2>${txp(gold ? 'popup.salvage.bodyMods' : 'popup.salvage.body')}${back}`, [
            { label: txt('popup.salvage.cancel'), secondary: true, action: () => this.openGearDetail(uid) },
            { label: txt('popup.salvage.ok'), action: go },
          ]);
        });
        actions.appendChild(salvage);
        foot.appendChild(actions);
      },
      true,
    );
  }

  /**
   * Upgrades a piece and shows it: `redraw` draws it again (its table in `table`) and gives back what holds its stars. Only
   * what changed sparkles in (white and gold, as a Modify roll's choices do, but small): the star just earned fills in, the
   * star counts in the headings ("Now 3★" → "Now 4★") change just their number, and each stat value that rose.
   */
  private upgradeInPlace(item: GearItem, table: HTMLElement, redraw: () => HTMLElement): boolean {
    // Cells by row and column (the table drops to one column at max stars, so cells are matched by place).
    const grid = () => [...table.querySelectorAll<HTMLElement>('.stat-table .st-row:not(.st-head)')].map((r) => [...r.querySelectorAll<HTMLElement>('b')]);
    const counts = () => [...table.querySelectorAll<HTMLElement>('.stat-table .st-head .st-n')];
    const before = { values: grid().map((r) => r.map((c) => c.textContent)), counts: counts().map((c) => c.textContent) };
    if (!this.game.upgradeGear(item.uid)) return false;
    sfx('craft');
    const stars = redraw();
    const changed = [
      ...grid().flatMap((r, ri) => r.filter((c, ci) => c.textContent && before.values[ri] && c.textContent !== before.values[ri][ci])),
      ...counts().filter((c, i) => c.textContent !== before.counts[i]),
    ];
    for (const c of changed) {
      c.classList.add('upg-reveal');
      revealWithPixels(c, REVEAL_PIXELS.upgrade, 1, () => c.classList.remove('upg-reveal'), UPGRADE_REVEAL);
    }
    // The new star: the empty one stays while a gold one fills in over it, left to right.
    const star = stars.querySelectorAll<HTMLElement>('.stars .star')[item.stars - 1];
    if (star) {
      star.classList.remove('on');
      const gold = el('i', 'star on star-new');
      star.appendChild(gold);
      revealWithPixels(gold, REVEAL_PIXELS.upgrade, 1, () => {
        gold.remove();
        star.classList.add('on');
      }, UPGRADE_REVEAL);
    }
    return true;
  }

  /**
   * A piece in full, as on its own page and in the gear picker: its tags, its stats now and at the next star, its
   * modifiers, its Prestige, and what the next star takes.
   */
  private gearFullHtml(uid: number): string {
    const g = this.game;
    const item = g.gearItem(uid)!;
    const gd = pieceDef(item);
    const cost = g.gearUpgradeCost(uid);
    const cols = cost ? [{ label: `${txt('app.draw.now', { stars: item.stars })}`, stars: item.stars }, { label: `${txt('app.draw.next', { v: item.stars + 1 })}`, stars: item.stars + 1 }] : [{ label: `${item.stars}★`, stars: item.stars }];
    // Attack speed doesn't change with stars: only under the current ones, so it doesn't read as something upgrading raises.
    const speed = gd.weaponClass ? [{ label: txt('app.draw.attacksS'), values: cols.map((c, i) => (i ? '' : localNumber(Number(weaponSpeed(gd, c.stars).toFixed(2))))) }] : [];
    return `
          ${gd.unboundOf ? `<p class="hd-note">${txt('app.draw.unboundAnUnboundArea')}</p>` : ''}
          ${featureTags(gd, item.stars)}
          ${statTable(gd, cols, speed) || (gd.effect || gd.identity ? '' : `<p class="gear-now">${txt('app.draw.noBonusesPlainEveryday')}</p>`)}
          ${modSlotsHtml(g, uid)}
          ${prestigeHtml(g, gd)}
          ${cost ? `<div class="fc-label">${txt('app.draw.upgradeCost')}</div><div class="fc-cost">${recipeHtml(g, cost, g.gearUpgradeGold(uid) ?? 0)}</div>` : ''}`;
  }

  /**
   * The piece worn in a slot, in the gear picker: in full, its Upgrade right there, with the corner arrow to fold it to a
   * short card (and back; it's remembered).
   */
  private wornCard(it: GearItem, take: () => void, redraw: () => void, upgraded: () => void): HTMLElement {
    const g = this.game;
    const box = el('div');
    const draw = (): HTMLElement => {
      const full = g.state.settings.wornCardFull;
      box.innerHTML = gearCardHtml(it);
      const card = box.firstElementChild as HTMLElement;
      card.classList.add('worn-card');
      card.classList.toggle('full', full);
      const arrow = el('button', `pc-expand${full ? ' open' : ''}`, '›') as HTMLButtonElement;
      arrow.type = 'button';
      arrow.setAttribute('aria-expanded', String(full));
      arrow.setAttribute('aria-label', txt(full ? 'app.drawCard.fold' : 'app.drawCard.showEverything'));
      arrow.addEventListener('click', () => {
        g.state.settings.wornCardFull = !full;
        redraw();
      });
      card.prepend(arrow);
      if (full) {
        $('.gc-stats', card).outerHTML = `<div class="gc-full">${this.gearFullHtml(it.uid)}</div>`;
        card.querySelector<HTMLButtonElement>('.prest-go')?.addEventListener('click', () => {
          if (!g.prestigeItem(pieceDef(it).id)) return;
          this.hooks.save();
          redraw();
        });
      }
      const btns = el('div', 'pk-btns');
      if (g.gearUpgradeCost(it.uid)) {
        const up = el('button', 'buy', txt('app.openGearDetail.upgrade')) as HTMLButtonElement;
        up.disabled = !g.canUpgradeGear(it.uid);
        up.addEventListener('click', () => {
          if (!this.upgradeInPlace(it, box, draw)) return;
          upgraded();
          this.refresh();
        });
        btns.append(up);
      }
      if (g.modifiable(it.uid)) {
        const mod = el('button', 'buy secondary-btn pk-mod', '🛠️') as HTMLButtonElement;
        mod.title = txt('app.draw.modify');
        mod.setAttribute('aria-label', txt('app.draw.modify'));
        mod.addEventListener('click', () => this.openModify(it.uid));
        btns.append(mod);
      }
      const off = el('button', 'buy secondary-btn', txt('app.render.unequip')) as HTMLButtonElement;
      off.addEventListener('click', take);
      btns.append(off);
      card.appendChild(btns);
      return card;
    };
    draw();
    return box;
  }

  /**
   * Modify a piece. The slots come first, then the choices area, then the Refine and Enchant buttons.
   * Choosing one lights up the empty slots; picking a slot (confirming first if it already holds a modifier,
   * which will be replaced) brings up Roll, which draws `modChoices` random modifiers (2 to start). Their boxes
   * shake for a second, then fade in left to right shedding pixels (falling metal for Refine, rising magic for
   * Enchant), and a perfect roll gets its border. Pick one and it goes in the slot. A paid-for roll waits on
   * the piece until you pick, even if you close the window.
   */
  /**
   * The Modify window, in two screens so nothing needs scrolling. The first: "Modify" with the piece's name under it,
   * its modifier slots (framed), and Refine and Enchant, greyed out until a slot is picked. Refine or Enchant opens the
   * second: its name and the piece's at the top, the chosen slot, one empty box for each choice the roll will offer
   * (filled with the choices once rolled), what it does, any blessing on it, its cost, and the button that rolls.
   * Close there goes back to the first screen.
   */
  private openModify(uid: number): void {
    const g = this.game;
    const item = g.gearItem(uid);
    if (!item) return;
    // (As it's attuned now: attuning changes its name and type.)
    let gd = pieceDef(item);
    const waiting = g.pendingMod(uid);
    let action: 'refine' | 'enchant' | null = waiting?.kind ?? null;
    let slot: number | null = waiting?.slot ?? null;
    let last: number | null = null; // the slot just filled
    let anim: 'shake' | 'reveal' | null = null;
    // The Elemental Attunement screen: open or not.
    let attuning = false;
    const weapon = g.attuneOpen && attunable(gearDef(item.base));
    this.showSheet(txt('app.openModify.modify'), (body, closeSheet) => {
      const box = body.closest('.modal-box') as HTMLElement;
      box.classList.add('modify-sheet');
      const title = $('h2', box);
      const buttons = $('.buttons', box);
      const slotHtml = (i: number, cls = '') => {
        const m = g.modSlots(uid)[i];
        const perfect = !!m && modPerfect(m);
        return `<div class="mod-slot ${m ? 'full' : ''} ${perfect ? 'perfect' : ''} ${cls}">${m ? `${modText(m, gd)}${perfect ? ` <em class="perfect-tag">${txt('app.slotHtml.perfect')}</em>` : ''}` : `<i>${txt('app.slotHtml.emptySlot')}</i>`}</div>`;
      };
      const draw = (): void => {
        const slots = g.modSlots(uid);
        const pending = g.pendingMod(uid);
        const busy = !!pending || !!anim;
        const screen = action && slot !== null ? 'mod' : 'main';
        const name = `<p class="mod-item-name"><b style="color:${gearColor(gd.id)}">${gd.name}</b></p>`;
        buttons.innerHTML = '';
        const closeBtn = el('button', 'secondary', txt('app.draw.close'));
        buttons.appendChild(closeBtn);
        if (attuning) return void this.elementScreen({ uid, item, title, body, name, closeBtn, done: () => ((gd = pieceDef(item)), (attuning = false), draw(), this.sparkleName(body, gd)), back: () => ((attuning = false), draw()) });
        if (screen === 'main') {
          title.textContent = txt('app.draw.modify2');
          body.innerHTML = `
            ${name}
            <p class="mod-item-sub"><b class="rarity-tag" style="--rc:${gearColor(gd.id)}">${RARITIES[gd.rarity].name}</b> ${gearKindName(gd)} · <span class="stars">${starsHtml(item.stars)}</span></p>
            ${weapon ? `<div class="filter-label">${txt('app.attune.element')}</div>${elementCard('button', gearTypes(gd)[0], 'open', '<b class="el-go">›</b>', 'data-attune')}` : ''}
            <div class="mod-slots${slots.length ? '' : ' hidden'}"><div class="filter-label">${txt('app.draw.modifiers')}</div>${slots
              .map((m, i) => {
                const perfect = !!m && modPerfect(m);
                const cls = ['mod-slot', 'pick', m ? 'full' : '', i === slot ? 'on' : '', perfect ? 'perfect' : '', i === last ? 'fresh' : ''].filter(Boolean).join(' ');
                return `<button class="${cls}" data-slot="${i}"${busy ? ' disabled' : ''}>${m ? `${modText(m, gd)}${perfect ? ` <em class="perfect-tag">${txt('app.draw.perfect')}</em>` : ''}` : `<i>${txt('app.draw.emptySlot')}</i>`}</button>`;
              })
              .join('')}</div>
            <div class="mod-actions${slots.length ? '' : ' hidden'}">
              ${g.refineOpen ? `<button class="mod-action" data-action="refine"${slot === null ? ' disabled' : ''}><b>${txt('app.draw.refine')}</b></button>` : ''}
              ${g.enchantOpen ? `<button class="mod-action" data-action="enchant"${slot === null ? ' disabled' : ''}><b>${txt('app.draw.enchant', { v: enchantActionIcon() })}</b></button>` : ''}
            </div>
            ${slots.length && slot === null && (g.refineOpen || g.enchantOpen) ? `<p class="refine-note">${txt('app.draw.pickASlotTo')}</p>` : ''}
            ${slots.length && !g.refineOpen ? `<p class="refine-note">${txt('app.draw.recruitKargeshTheBlacksmith')}</p>` : ''}
            ${slots.length && !g.enchantOpen ? `<p class="refine-note">${txt('app.draw.recruitMarcelineTheEnchantress')}</p>` : ''}`;
          closeBtn.addEventListener('click', closeSheet);
          body.querySelector<HTMLButtonElement>('[data-attune]')?.addEventListener('click', () => {
            attuning = true;
            draw();
          });
          body.querySelectorAll<HTMLButtonElement>('.mod-action[data-action]').forEach((b) =>
            b.addEventListener('click', () => {
              if (slot === null) return;
              action = b.dataset.action as 'refine' | 'enchant';
              last = null;
              draw();
            }),
          );
          body.querySelectorAll<HTMLButtonElement>('.mod-slot.pick').forEach((b) =>
            b.addEventListener('click', () => {
              const i = Number(b.dataset.slot);
              const held = g.modSlots(uid)[i];
              const choose = () => {
                slot = i;
                last = null;
                draw();
              };
              if (!held || slot === i) return choose();
              // An occupied slot: confirm replacing what's there.
              const wrap = el('div', 'mod-confirm-wrap');
              wrap.innerHTML = `<div class="modal-box mod-confirm"><h2>${txt('app.draw.replaceModifier')}</h2><p>${txt('app.draw.usingThisSlotWill')}</p><p class="mod-confirm-cur">${modText(held, gd)}</p><div class="buttons"><button class="secondary mc-cancel">${txt('app.draw.cancel')}</button><button class="buy mc-ok">${txt('app.draw.confirm')}</button></div></div>`;
              $('.mc-cancel', wrap).addEventListener('click', () => wrap.remove());
              $('.mc-ok', wrap).addEventListener('click', () => {
                wrap.remove();
                choose();
              });
              this.modal.appendChild(wrap);
            }),
          );
          return;
        }
        // ---- Refine / Enchant ----
        const kind = action!;
        const at = slot!;
        title.textContent = kind === 'refine' ? txt('app.draw.refine2') : txt('app.draw.enchant2');
        const n = g.modChoices;
        const boxes = pending
          ? pending.options
              .map((m, i) => {
                const perfect = modPerfect(m) && !anim;
                const inner = anim === 'shake' ? `<span class="roll-dice">🎲</span>` : `${modText(m, gd)}${perfect ? ` <em class="perfect-tag">${txt('app.draw.perfect')}</em>` : ''}`;
                return `<button class="mod-choice ${pending.kind}${anim === 'shake' ? ' shaking' : ''}${perfect ? ' perfect' : ''}" data-choice="${i}"${anim ? ' disabled' : ''}>${inner}</button>`;
              })
              .join('')
          : Array.from({ length: n }, () => '<div class="mod-choice empty"></div>').join('');
        const charges = g.blessingCharges(kind);
        const blessed =
          charges > 0 && g.state.blessings[kind] > 0
            ? `<p class="mod-bless">${blessGlyph(kind)} <b>${kind === 'refine' ? txt('app.draw.forgeBlessing') : txt('app.draw.runeBlessing')}</b> ${txt('app.draw.chargeLeftIncreasedChance', { charges, s: charges === 1 ? '' : 's' })}</p>`
            : '';
        body.innerHTML = `
          ${name}
          ${slotHtml(at, 'chosen')}
          <div class="filter-label">${pending ? (anim ? (kind === 'refine' ? txt('app.draw.refining') : txt('app.draw.enchanting')) : txt('app.draw.chooseOne')) : `${txt('ui.draw.choices', { n })}`}</div>
          <div class="mod-choices">${boxes}</div>
          <p class="mod-what"><b>${kind === 'refine' ? txt('app.draw.refine') : `${txt('app.draw.enchant', { v: enchantActionIcon() })}`}</b><br>${kind === 'refine' ? txt('app.draw.enhanceEquipmentStatsAnd') : txt('app.draw.enchantEquipmentWithMagical')}</p>
          ${blessed}`;
        // The cost (a reroll costs the same), then the button.
        const cost = el('div', 'fc-cost mod-cost');
        cost.innerHTML = g.freeRollFor(uid) ? `<span class="mod-free">${txt('app.draw.freeRollEnhancedForging')}</span>` : recipeHtml(g, kind === 'refine' ? g.refineCostOf(uid) : g.enchantCostOf(uid), g.modGoldOf(uid, kind));
        body.appendChild(cost);
        const reveal = () => {
          this.hooks.save();
          last = null;
          anim = 'shake';
          draw();
          setTimeout(() => {
            if (!body.isConnected) return;
            anim = 'reveal';
            draw();
            const els = Array.from(body.querySelectorAll<HTMLElement>('.mod-choice'));
            let left = els.length;
            const done = () => {
              if (--left > 0 || !body.isConnected) return;
              anim = null;
              draw();
            };
            els.forEach((b, i) => setTimeout(() => revealWithPixels(b, REVEAL_PIXELS[kind], kind === 'refine' ? 1 : -1, done), i * 220));
            if (!els.length) done();
          }, 1000);
        };
        const go = el('button', 'buy refine-go') as HTMLButtonElement;
        if (pending) {
          go.innerHTML = `${txt('app.draw.reroll')}`;
          go.disabled = !!anim || !g.canReroll(uid);
          go.addEventListener('click', () => {
            if (anim || !g.rerollMod(uid)) return;
            reveal();
          });
        } else {
          go.innerHTML = kind === 'refine' ? txt('app.draw.refine') : `${txt('app.draw.enchant', { v: enchantActionIcon() })}`;
          go.disabled = !!anim || !(kind === 'refine' ? g.canRefine(uid, at) : g.canEnchant(uid, at));
          go.addEventListener('click', () => {
            if (anim || !g.rollMod(uid, at, kind)) return;
            reveal();
          });
        }
        body.appendChild(go);
        body.querySelectorAll<HTMLButtonElement>('.mod-choice[data-choice]').forEach((b) =>
          b.addEventListener('click', () => {
            if (anim) return;
            const m = g.chooseMod(uid, Number(b.dataset.choice));
            if (!m) return;
            this.hooks.save();
            this.toast(txt(modPerfect(m) ? 'toast.gear.perfect' : m.kind === 'refine' ? 'toast.gear.refine' : 'toast.gear.enchant', { item: gd.name, mod: modName(m, gd) }), true); // as HTML: an Infusion's icon is a picture (its element's tag icon)
            // Back to the first screen, the slot just filled lit.
            last = at;
            slot = null;
            action = null;
            draw();
          }),
        );
        // Close goes back to the first screen (with choices waiting, they stay waiting on the piece).
        closeBtn.addEventListener('click', () => {
          if (anim) return;
          if (g.pendingMod(uid)) return closeSheet();
          action = null;
          draw();
        });
      };
      draw();
    }, true);
  }

  /**
   * Modify's Elemental Attunement screen: the weapon's element with Attune beside it, and every element you can craft (and
   * the one it was made with) below. Attune lights up what can be done with each: an Attunement ready glows in its
   * element's colour (tap it, and it's used), one you have the materials for glows silver over a dark card (tap to craft
   * it), one crafted waits in its colour for a swarm (tap for which), and the rest stay dark (tap for what they take).
   * Before that, tapping one says how it does where the weapon is fighting.
   */
  private elementScreen(o: { uid: number; item: GearItem; title: HTMLElement; body: HTMLElement; name: string; closeBtn: HTMLElement; done: () => void; back: () => void }): void {
    const g = this.game;
    const { uid, item, body } = o;
    const made = gearTypes(gearDef(item.base))[0];
    const now = gearTypes(pieceDef(item))[0];
    const who = g.wearerOf(uid)?.who;
    const area = who && who !== 'main' ? (g.areaOfHunter(who as Shooter) ?? g.area) : g.area;
    o.title.textContent = txt('app.attune.title');
    o.closeBtn.addEventListener('click', o.back);
    let armed = false;
    let seen: DamageType = now;
    const finish = (said: 'toast.attune.done' | 'toast.attune.back') => {
      sfx('craft');
      this.hooks.save();
      o.done();
      this.toast(txt(said, { item: pieceDef(item).name }));
      this.refresh();
    };
    const draw = () => {
      const types = ATTUNEMENTS.map((a) => a.attunes).filter((t) => t !== now && (t === made || g.attunementKnown(t)));
      const best = g.bestAttunement(item, types, area);
      const state = (t: DamageType) => (t === made || g.attunementsHeld(t) ? 'ready' : g.unharnessed(t) ? 'wait' : g.canCraftAttunement(t) ? 'craft' : 'short');
      const note = { ready: '', wait: txt('app.attune.stateHarness'), craft: txt('app.attune.stateCraft'), short: txt('app.attune.stateShort') };
      const card = (t: DamageType) => {
        const st = state(t);
        const held = g.attunementsHeld(t);
        const word = t === made ? txt('app.attune.made') : armed ? note[st] : '';
        return elementCard('button', t, `${armed ? `armed ${st}` : ''}${!armed && t === seen ? ' seen' : ''}`, `${held ? `<b class="el-n">×${held}</b>` : ''}${t === best ? `<em>${txt('app.attune.best')}</em>` : ''}`, `data-t="${t}"`, word);
      };
      const m = g.matchup([seen], area);
      body.innerHTML = `
        ${o.name}
        <div class="el-now">${elementCard('div', now, 'chosen', '', '', txt(item.attuned ? 'app.attune.attuned' : 'app.attune.made'))}<button class="buy${armed ? ' secondary-btn' : ''} el-attune"${types.length ? '' : ' disabled'}>${txt(armed ? 'app.draw.cancel' : 'app.attune.action')}</button></div>
        <div class="filter-label">${txt(armed ? 'app.attune.pick' : 'app.attune.elements')}</div>
        <div class="el-grid">${types.map(card).join('')}</div>
        ${types.length ? '' : `<p class="refine-note">${txt('app.attune.noneYet')}</p>`}
        <p class="attune-line">${armed ? txt(item.attuned ? 'app.attune.armedLose' : 'app.attune.armed', { type: item.attuned ? DAMAGE_TYPES[item.attuned].name : '' }) : `${txt('app.attune.weakHere', { area: g.areaStats(area).name, n: m.strong, of: m.of, type: DAMAGE_TYPES[seen].name })}${m.resisted ? ` ${txt('app.attune.resistHere', { r: m.resisted })}` : ''}`}</p>`;
      $('.el-attune', body).addEventListener('click', () => {
        armed = !armed;
        draw();
      });
      body.querySelectorAll<HTMLButtonElement>('.el-grid .el-card').forEach((b) =>
        b.addEventListener('click', () => {
          const t = b.dataset.t as DamageType;
          if (!armed) {
            seen = t;
            return draw();
          }
          if (t === made) return void (g.clearAttunement(uid) && finish('toast.attune.back'));
          const st = state(t);
          if (st === 'ready') return void (g.attune(uid, t) && finish('toast.attune.done'));
          if (st === 'wait') return this.askHarness(t, draw);
          // To craft: what it takes, and the button.
          const wrap = el('div', 'mod-confirm-wrap');
          wrap.innerHTML = `<div class="modal-box mod-confirm"><h2>${upgradeIcon(attunementDef(t))} ${attunementDef(t).name}</h2><p>${txt('app.attune.cardText', { type: DAMAGE_TYPES[t].name })}</p><div class="fc-cost mod-cost">${recipeHtml(g, g.attunementCost(t))}</div><div class="buttons"><button class="secondary mc-cancel">${txt('app.draw.cancel')}</button><button class="buy mc-ok"${st === 'craft' ? '' : ' disabled'}>${txt('app.update.craft')}</button></div></div>`;
          $('.mc-cancel', wrap).addEventListener('click', () => wrap.remove());
          $('.mc-ok', wrap).addEventListener('click', () => {
            if (!g.craftAttunement(t)) return;
            sfx('craft');
            this.hooks.save();
            wrap.remove();
            draw();
            this.askHarness(t, draw);
          });
          this.modal.appendChild(wrap);
        }),
      );
    };
    draw();
  }

  /**
   * An Attunement crafted: its element has to be harnessed from a swarm. The swarms that hold it, to go to one, or Not now.
   * `over`: laid over the Modify window, which is redrawn (and stays) if you choose Not now.
   */
  private askHarness(type: DamageType, over?: () => void): void {
    const g = this.game;
    const a = attunementDef(type);
    const wrap = over ? el('div', 'mod-confirm-wrap') : this.modal;
    const swarms = g.swarmsFor(type);
    wrap.innerHTML = `<div class="modal-box harness-ask"><h2>${upgradeIcon(a)} ${a.name}</h2><p>${txt('app.harness.ask', { element: `<b style="color:${DAMAGE_TYPES[type].color}" class="el-word">${DAMAGE_TYPES[type].name}</b>` })}</p><div class="swarm-list"></div><div class="buttons"><button class="secondary">${txt('app.harness.notNow')}</button></div></div>`;
    const close = () => {
      if (over) {
        wrap.remove();
        return over();
      }
      this.modal.classList.add('hidden');
      this.modalClose = null;
      this.refresh();
    };
    const list = $('.swarm-list', wrap);
    for (const ev of swarms) {
      const b = el('button', 'swarm-opt') as HTMLButtonElement;
      const icon = this.eventIcon(ev, 'ec-icon');
      b.innerHTML = `${icon.html}<span><b>${ev.name}</b><small>${areaDef(ev.area).name}</small></span>${this.energyPips(ev)}<b class="el-go">›</b>`;
      icon.draw(b);
      elementFrame(b, [type]);
      b.addEventListener('click', () => {
        this.modalClose?.();
        this.modal.classList.add('hidden');
        this.modalClose = null;
        this.closeFieldCard();
        this.closePicker();
        if (this.detail) this.dropDetail();
        this.selectedEvent = ev.id;
        this.setTab('events', true);
      });
      list.appendChild(b);
    }
    $('.buttons button', wrap).addEventListener('click', close);
    if (over) return void this.modal.appendChild(wrap);
    this.placePopup();
    this.modalClose = close;
    this.modal.classList.remove('hidden');
  }

  /** A swarm survived: pick which of the Attunements you've crafted its element finishes. */
  private showHarness(id: string): void {
    const g = this.game;
    const types = g.harnessable(id);
    if (!types.length) return void (g.state.harnessing = g.state.harnessing.filter((x) => x !== id));
    this.showModal(
      `<h2>${txt('app.harness.title')}</h2><p>${txt(types.length > 1 ? 'app.harness.pick' : 'app.harness.one', { event: eventDef(id).name })}</p><div class="el-grid harness-grid">${types.map((t) => elementCard('button', t, 'armed ready', `<b class="el-n">×${g.unharnessed(t)}</b>`, `data-t="${t}"`)).join('')}</div>`,
      [],
    );
    this.modal.querySelectorAll<HTMLButtonElement>('.harness-grid .el-card').forEach((b) =>
      b.addEventListener('click', () => {
        const t = b.dataset.t as DamageType;
        if (!g.harness(id, t)) return;
        sfx('craft');
        this.hooks.save();
        const a = attunementDef(t);
        this.showModal(`<h2>${upgradeIcon(a)} ${txt('app.harness.done', { item: a.name })}</h2><div class="el-grid harness-grid one">${elementCard('div', t, 'armed ready', `<b class="el-n">×${g.attunementsHeld(t)}</b>`)}</div><p>${txt('app.harness.use')}</p>`, [
          { label: txt('app.harness.close'), secondary: true },
          {
            label: txt('app.harness.go'),
            action: () => {
              this.invSub = 'equipment';
              this.modifyMode = true;
              this.goTo('inventory');
            },
          },
        ]);
        const made = this.modal.querySelector<HTMLElement>('.harness-grid .el-card');
        if (made && !matchMedia('(prefers-reduced-motion: reduce)').matches) revealWithPixels(made, [DAMAGE_TYPES[t].color, '#ffffff', DAMAGE_TYPES[t].color], -1, () => undefined);
      }),
    );
  }

  /** A weapon just attuned: its new name writes itself in, shedding its new type's sparks. */
  private sparkleName(body: HTMLElement, gd: GearDef): void {
    const name = body.querySelector<HTMLElement>('.mod-item-name b');
    if (!name || !gd.damageType || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    name.style.display = 'inline-block';
    revealWithPixels(name, [DAMAGE_TYPES[gd.damageType].color, '#ffffff', DAMAGE_TYPES[gd.damageType].color], -1, () => undefined);
  }

  /** In landscape a pop-up opens over the menu's column or the battlefield (Settings → Pop-ups). */
  private placePopup(): void {
    const st = this.game.state.settings;
    this.modal.classList.toggle('over-menu', st.popupPos === 'menu');
    this.modal.classList.toggle('over-field', st.popupPos === 'battlefield');
  }

  /** A small, quick shake of the open pop-up: a skill point just spent, or a piece of gear just upgraded. */
  private shakePopup(): void {
    const box = this.modal.querySelector<HTMLElement>('.modal-box');
    if (!box || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // Tapped again mid-shake: it starts over.
    this.popupShake?.cancel();
    this.popupShake = box.animate(
      [0, -4, 4, -3, 3, -1.5, 0].map((x, i) => ({ transform: `translate(${x}px, ${i % 2 ? 1 : 0}px)` })),
      { duration: 280, easing: 'ease-out' },
    );
  }
  private popupShake: Animation | null = null;

  /** A modal with arbitrary content and a Close button. */
  /** `ownClose`: the sheet draws its own Close (Modify's goes back a screen first), so none is added here. */
  private showSheet(title: string, build: (body: HTMLElement, close: () => void) => void, ownClose = false): void {
    this.modal.innerHTML = `<div class="modal-box sheet"><h2>${title}</h2><div class="sheet-body"></div><div class="buttons"></div></div>`;
    // In landscape, over the menu's column (the default) or the battlefield: Settings → Pop-ups.
    this.placePopup();
    const close = () => {
      this.modal.classList.add('hidden');
      this.modalClose = null;
      this.pickerRedraw?.();
      this.refresh();
    };
    build($('.sheet-body', this.modal), close);
    if (!ownClose) {
      const btn = el('button', 'secondary', txt('app.showSheet.close'));
      btn.addEventListener('click', close);
      $('.buttons', this.modal).appendChild(btn);
    }
    this.modalClose = close;
    this.modal.classList.remove('hidden');
  }

  // ---- Areas tab ----

  /**
   * Areas tab: a 3-wide grid of area icons, each with slots for the Hunters stationed there. Selecting an
   * area shows its description and monsters below, with Details (the full area card) and Travel.
   */
  private buildAreas(): void {
    const g = this.game;
    if (!this.selectedArea || !g.isAreaUnlocked(this.selectedArea)) this.selectedArea = g.area;
    const grid = el('div', 'area-grid');
    this.panel.appendChild(grid);
    const tiles = AREAS.map((a) => {
      const cell = el('div', 'area-cell');
      const tile = el('button', 'area-tile') as HTMLButtonElement;
      tile.innerHTML = `<i>${a.icon}</i><span>${a.name}</span>`;
      tile.style.setProperty('--ac', a.palette[2]);
      this.areaGestures(tile, a.id);
      const slots = el('div', 'area-hunters');
      // The Hunters stationed there: tap them for the All Areas view, focused on this area.
      slots.addEventListener('click', () => g.isAreaUnlocked(a.id) && this.openWorld(null, a.id));
      cell.append(tile, slots);
      grid.appendChild(cell);
      return { a, tile, slots };
    });
    this.refreshers.push(() => {
      for (const { a, tile, slots } of tiles) {
        const open = g.isAreaUnlocked(a.id);
        tile.classList.toggle('locked', !open);
        tile.classList.toggle('here', g.area === a.id);
        tile.classList.toggle('raised', g.totemUp(a.id));
        tile.classList.toggle('selected', this.selectedArea === a.id);
        setHtml(tile, open ? `<i>${a.icon}</i><span>${a.name}</span>${g.area === a.id ? '<b class="you-here">📍</b>' : ''}${g.totemUp(a.id) ? `<b class="totem-up" title="${g.totemOf(a.id)!.name}">${upgradeIcon(g.totemOf(a.id)!)}</b>` : ''}${this.areaGpsBadge(a.id)}` : '<i>🔒</i><span>???</span>');
        const here = open ? g.stationedIn(a.id) : [];
        setHtml(slots, Array.from({ length: STATION_CAPACITY }, (_, i) => {
          const h = here[i];
          return h ? `<span class="mini-hunter" style="--hc:${hunterDef(h).color}" title="${hunterDef(h).name}">${wearerIcon(h)}</span>` : '<span class="mini-hunter empty"></span>';
        }).join(''));
      }
    });

    // The selected area
    const a = areaDef(this.selectedArea);
    const panel = el('div', 'card area-panel');
    panel.innerHTML = `<h3><span>${a.icon} ${a.name}</span></h3><p>${a.blurb}</p><p class="area-gps-line"></p><div class="monster-icons"></div><p class="area-hint">${txt('app.buildAreas.doubleTapAnArea')}</p>`;
    const gpsLine = $('.area-gps-line', panel);
    gpsLine.after(this.totemRow(a.id, false));
    this.refreshers.push(() => {
      const gps = this.areaGps(a.id);
      const who = g.area === a.id ? txt('app.buildAreas.youAndTheHunters') : `${txt('app.buildAreas.stationedHunter', { stationedIn: g.stationedIn(a.id).length, s: g.stationedIn(a.id).length === 1 ? '' : 's' })}`;
      const hunting = g.area === a.id || g.stationedIn(a.id).length > 0;
      setHtml(gpsLine, hunting ? `🪙 <b>${fmt(gps)}</b> ${txt('app.buildAreas.goldPerSecondFrom', { who, v: gps > 0 ? '' : txt('app.buildAreas.itsMonstersPayAlmost') })}` : g.isAreaUnlocked(a.id) ? txt('app.buildAreas.noGoldComingIn') : '');
    });
    // Full-screen menu: the selected area's name heads the tab, right under the tabs.
    if (this.menuFull) {
      const head = el('div', 'area-head');
      head.innerHTML = `<span>${a.icon} ${a.name}</span>`;
      this.panel.prepend(head);
    }
    this.panel.appendChild(panel);
    // Details and Travel sit in a bar pinned to the bottom of the menu, so they're in reach wherever you've scrolled.
    const bar = el('div', 'area-actions');
    bar.innerHTML = `${this.menuFull ? '' : `<span class="aa-name">${a.icon} ${a.name}</span>`}<div class="actions">${this.menuFull ? `<button class="buy secondary-btn hunters-btn">${txt('app.buildAreas.hunters')}</button>` : ''}<button class="buy secondary-btn details">${txt('app.buildAreas.details')}</button><button class="buy travel">${txt('app.buildAreas.travel')}</button></div>`;
    bar.querySelector('.hunters-btn')?.addEventListener('click', () => this.openWorld(null, a.id));
    const icons = $('.monster-icons', panel);
    for (const e of areaEnemies(a.id)) {
      const known = g.state.bestiary[e.id].unlocked;
      const m = el('div', `monster-icon${known ? '' : ' unknown'}`);
      m.innerHTML = `<canvas></canvas><small>${known ? e.name : '???'}</small>`;
      icons.appendChild(m);
      queuePortrait($<HTMLCanvasElement>('canvas', m), e.id);
    }
    $('.details', bar).addEventListener('click', () => this.openAreaDetail(a.id));
    const travel = $<HTMLButtonElement>('.travel', bar);
    travel.addEventListener('click', () => this.travelFrom(a.id, () => g.travel(a.id)));
    this.refreshers.push(() => {
      const here = g.area === a.id;
      travel.disabled = here || g.eventRunning;
      setText(travel, here ? txt('app.buildAreas.youAreHere') : txt('app.buildAreas.travel'));
    });

    const stats = el('div', 'card');
    stats.innerHTML = `<h3>${txt('app.buildAreas.records')}</h3><div class="stats"></div>`;
    this.panel.appendChild(stats);
    this.refreshers.push(() => {
      const s = g.state;
      const rows: Array<[string, string]> = [
        [txt('app.buildAreas.areasUnlocked'), `${g.unlockedAreas.length} / ${AREAS.length}`],
        [txt('app.buildAreas.guardiansSlain'), fmt(s.stats.guardians)],
        [txt('app.buildAreas.monstersSlain'), fmt(s.stats.totalKills)],
        [txt('app.buildAreas.monstersEscaped'), fmt(s.stats.escaped)],
        [txt('app.buildAreas.goldEarned'), fmt(s.stats.totalGold)],
        [txt('app.buildAreas.taps'), fmt(s.stats.taps)],
      ];
      setHtml($('.stats', stats), rows.map(([k, v]) => `<span>${k}</span><span>${v}</span>`).join(''));
    });
    this.panel.appendChild(bar);
  }

  /** Full-screen area card: stats, events, stationed Hunters and every monster with its drop. */
  private openAreaDetail(id: AreaId): void {
    if (this.detail) this.dropDetail();
    const g = this.game;
    const a = areaDef(id);
    const view = el('div', 'hunter-detail area-detail');
    view.innerHTML = `
      <div class="hd-top"><button class="hd-close" aria-label="${txt('app.openAreaDetail.close')}">✕</button><span>${txt('app.openAreaDetail.areas')}</span></div>
      <div class="hd-scroll">
        <div class="hd-hero">
          <div class="area-tile big" style="--ac:${a.palette[2]}"><i>${a.icon}</i></div>
          <div class="hd-title"><h2>${a.name}</h2><div class="hd-sub"><span>${a.blurb}</span></div></div>
        </div>
        <div class="area-top-actions">
          <button class="buy secondary-btn observe-btn">${txt('app.openAreaDetail.observe')}</button>
          <button class="buy travel-btn">${txt('app.openAreaDetail.travel')}</button>
        </div>
        <div class="subtabs hero-tabs">
          <button data-sub="stats">${txt('app.openAreaDetail.stats')}</button>
          <button data-sub="hunters"><img class="ei" src="${gearIconUrl('status5/015')}" alt="">${txt('app.openAreaDetail.hunters').replace(/^\p{Extended_Pictographic}\uFE0F?\s*/u, '')}</button>
        </div>
        <div class="hd-body" data-sub="stats"></div>
        <div class="hd-body" data-sub="hunters"></div>
      </div>`;
    document.body.appendChild(view);
    $('.hd-close', view).addEventListener('click', () => this.closeHunterDetail());
    this.detail = { el: view, refreshers: [] };
    const body = $('.hd-body[data-sub=stats]', view);
    const huntersPane = $('.hd-body[data-sub=hunters]', view);
    const show = (name: string) => {
      view.querySelectorAll<HTMLElement>('.subtabs button[data-sub]').forEach((b) => b.classList.toggle('on', b.dataset.sub === name));
      view.querySelectorAll<HTMLElement>('.hd-body').forEach((b) => b.classList.toggle('hidden', b.dataset.sub !== name));
    };
    view.querySelectorAll<HTMLButtonElement>('.subtabs button[data-sub]').forEach((b) => b.addEventListener('click', () => show(b.dataset.sub!)));
    show('stats');
    const main = this.refreshers;
    this.refreshers = [];

    // Observe (watch the Hunters stationed here fight on their own, without travelling) and Travel, up top.
    const observeBtn = $<HTMLButtonElement>('.observe-btn', view);
    observeBtn.addEventListener('click', () => {
      if (!this.hooks.observe(id)) return;
      this.closeHunterDetail();
      this.refresh();
    });
    const travelBtn = $<HTMLButtonElement>('.travel-btn', view);
    travelBtn.addEventListener('click', () => {
      if (g.area === id || g.eventRunning) return;
      this.travelFrom(id, () => {
        g.travel(id);
        this.toast(txt('toast.areas.traveled', { area: a.name }));
        this.closeHunterDetail();
        this.refresh();
      });
    });
    this.refreshers.push(() => {
      const here = g.area === id;
      observeBtn.disabled = here || !g.stationedIn(id).length;
      observeBtn.title = here ? txt('app.openAreaDetail.youAreHuntingHere') : g.stationedIn(id).length ? txt('app.openAreaDetail.watchTheHuntersHere') : txt('app.openAreaDetail.noHuntersAreStationed');
      travelBtn.disabled = here || g.eventRunning;
      setText(travelBtn, here ? txt('app.openAreaDetail.youAreHere') : txt('app.openAreaDetail.travel'));
    });

    body.appendChild(sectionTitle(txt('app.openAreaDetail.stats2')));
    const mastery = el('div', 'mastery-wrap');
    body.appendChild(mastery);
    const stats = el('div', 'hd-stats');
    body.appendChild(stats);

    body.appendChild(this.totemRow(id, true));

    const events = EVENTS.filter((e) => e.area === id && e.kind !== 'rush');
    if (events.length) {
      body.appendChild(sectionTitle(txt('app.openAreaDetail.events')));
      const list = el('div', 'area-events');
      body.appendChild(list);
      // Each event's icon as on the Events tab (its swarm's monster, the Guardian's crown, a minigame's own art).
      for (const e of events) {
        const icon = this.eventIcon(e, 'ae-icon');
        const row = el('div', 'row');
        row.innerHTML = `<div class="icon">${icon.html}</div><div class="info"><div class="name">${e.name}</div><div class="sub"></div></div>`;
        list.appendChild(row);
        icon.draw(row);
        const sub = $('.sub', row);
        let last = '';
        this.refreshers.push(() => {
          const st = g.state.events[e.id];
          const html = g.eventUnlocked(e.id)
            ? `${txt('app.openAreaDetail.runTimeCompleted', { v: fmt(st.runs), s: st.runs === 1 ? '' : 's', v2: fmt(st.completed) })}`
            : `${txt('app.openAreaDetail.unlocksAtSlainHere', { v: fmt(g.eventUnlockKills(e.id)), v2: unlockNoun(e) })}`;
          if (html !== last) sub.innerHTML = last = html;
        });
      }
    }

    // Hunters tab: who's stationed here.
    const activeTitle = sectionTitle(txt('app.openAreaDetail.activeHunters'));
    activeTitle.classList.add('center');
    huntersPane.appendChild(activeTitle);
    huntersPane.appendChild(this.activeHunters(id));

    body.appendChild(sectionTitle(txt('app.openAreaDetail.monsters')));
    const monsters = el('div', 'area-monsters');
    body.appendChild(monsters);
    for (const e of areaEnemies(id)) {
      const known = g.state.bestiary[e.id].unlocked;
      const row = el('div', `row${known ? '' : ' locked'}`);
      row.innerHTML = `<canvas class="portrait"></canvas><div class="info"><div class="name">${known ? e.name : '???'}${beastSub(e, '', known)}</div><div class="drop">${known ? dropsText(e, true, g.isUnbound(e.area)) : `${txt('app.openAreaDetail.drops', { v: gemHtml(e.material) })} <b>???</b>`}</div><div class="sub">${known ? e.blurb : txt('app.openAreaDetail.unlockItInThe')}</div>${known ? affinityHtml(e, true) : ''}</div>`;
      // A monster you've unlocked opens its full view.
      if (known) {
        row.classList.add('tappable');
        row.setAttribute('role', 'button');
        row.addEventListener('click', () => this.openMonsterDetail(e.id));
      }
      monsters.appendChild(row);
      queuePortrait($<HTMLCanvasElement>('canvas', row), e.id);
    }

    this.refreshers.push(() => {
      const st = g.state.areas[id];
      const next = nextAreaOf(id);
      // The last area is cleared by beating its Guardian (the Time Eater) at least once.
      const cleared = next ? g.isAreaUnlocked(next.id) : (g.state.events[`guardian-${id}`]?.completed ?? 0) > 0;
      setHtml(mastery, cleared
        ? `<div class="mastery done"><span>${next ? txt('app.openAreaDetail.guardianDefeated') : `${txt('app.openAreaDetail.defeated', { v: guardianName(id) })}`}</span></div>`
        : `<div class="mastery"><i style="width:${Math.min(1, st.kills / a.mastery) * 100}%"></i><span>${txt('app.openAreaDetail.mastery', { v: fmt(st.kills), v2: fmt(a.mastery) })}</span></div>`);
      const guardian = g.state.events[`guardian-${id}`];
      const runs = events.reduce((sum, e) => sum + g.state.events[e.id].runs, 0);
      const cells: Array<[string, string]> = [
        [txt('app.openAreaDetail.monstersSlain'), fmt(st.kills)],
        [txt('app.openAreaDetail.guardianSlain'), guardian ? fmt(guardian.completed) : '—'],
        [txt('app.openAreaDetail.eventsRun'), fmt(runs)],
        [txt('app.openAreaDetail.goldEarned'), `🪙 ${fmt(st.gold)}`],
        [txt('app.openAreaDetail.escaped'), fmt(st.escaped)],
        [txt('app.openAreaDetail.knockouts'), fmt(st.knockouts)],
      ];
      setHtml(stats, cells.map(([k, v]) => `<div><b>${localNumber(v)}</b>${k}</div>`).join(''));
    });

    this.detail.refreshers = this.refreshers;
    this.refreshers = main;
    this.refresh();
  }

  /** The Active Hunters row: one slot per space in the area; tap any slot to manage who's here. */
  private activeHunters(id: AreaId): HTMLElement {
    const g = this.game;
    const wrap = el('div', 'active-hunters');
    const you = el('div', 'you-here-line');
    const row = el('div', 'active-slots');
    const yieldEl = el('div', 'active-yield');
    wrap.append(you, row, yieldEl);
    let key = '';
    this.refreshers.push(() => {
      const here = g.stationedIn(id);
      setHtml(you, g.area === id ? `${portraitHtml('main', 'mini')}<span>${txt('app.activeHunters.huntingHere', { v: esc(mainName()), mainHunterName: mainHunterName ? 'is' : 'are' })}</span>` : '');
      you.classList.toggle('hidden', g.area !== id);
      const k = `${here.join(',')}|${g.area}`;
      if (k !== key) {
        key = k;
        row.innerHTML = '';
        for (let i = 0; i < STATION_CAPACITY; i++) {
          const h = here[i];
          const slot = el('button', `active-slot${h ? '' : ' empty'}`) as HTMLButtonElement;
          slot.innerHTML = h
            ? `${portraitHtml(h)}<b>${hunterDef(h).name}</b><small>${txt('app.activeHunters.lv', { v: g.levelOf(h) })}</small>`
            : `<span class="plus">+</span><small>${txt('app.activeHunters.assignAHunter')}</small>`;
          slot.addEventListener('click', () => this.openAssign(id, h ?? null));
          row.appendChild(slot);
        }
      }
      setHtml(yieldEl, here.length && g.area !== id ? yieldHtml(this.rates(id, here, g.stationEfficiency), txt('app.activeHunters.togetherTheyEarn')) : '');
    });
    return wrap;
  }

  /**
   * Full-screen Hunter assignment for an area: its slots on top, every recruited Hunter in a grid below.
   * Drag a Hunter onto a slot to assign them (bumping whoever was there if the area is full), or drag one out
   * of a slot to unassign them. Or tap a Hunter and use Assign / Unassign.
   */
  private openAssign(id: AreaId, preselect: HunterId | null): void {
    this.closePicker();
    const g = this.game;
    const a = areaDef(id);
    const view = el('div', 'hunter-detail picker assign');
    view.innerHTML = `
      <div class="hd-top"><button class="hd-close" aria-label="${txt('app.openAssign.close')}">✕</button><span>${txt('app.openAssign.activeHunters', { icon: a.icon, name: a.name })}</span></div>
      <div class="hd-scroll">
        <p class="hd-note assign-tip">${txt('app.openAssign.dragAHunterInto')}</p>
        <button class="buy secondary-btn all-areas">${txt('app.openAssign.allAreas')}</button>
        <div class="active-slots assign-slots"></div>
        <div class="section-title"><span>${txt('app.openAssign.yourHunters')}</span></div>
        <div class="assign-grid"></div>
      </div>`;
    document.body.appendChild(view);
    this.picker = view;
    $('.hd-close', view).addEventListener('click', () => this.closePicker());
    let selected: HunterId | null = preselect;
    $('.all-areas', view).addEventListener('click', () => this.openWorld(selected, id));
    const recruited = HUNTERS.filter((h) => g.state.hunters[h.id].recruited).map((h) => h.id);

    const assign = (h: HunterId, bump: HunterId | null = null) => {
      if (g.state.hunters[h].station === id) return;
      if (!g.canStation(h, id) && bump) g.station(bump, null);
      g.station(h, id);
    };
    const unassign = (h: HunterId) => {
      if (g.state.hunters[h].station === id) g.station(h, null);
    };

    const render = () => {
      const here = g.stationedIn(id);
      const slots = $('.assign-slots', view);
      slots.innerHTML = '';
      for (let i = 0; i < STATION_CAPACITY; i++) {
        const h = here[i];
        const slot = el('div', `active-slot${h ? '' : ' empty'}${h && h === selected ? ' selected' : ''}`);
        slot.dataset.slot = String(i);
        if (h) slot.dataset.hunter = h;
        slot.innerHTML = h ? `${portraitHtml(h)}<b>${hunterDef(h).name}</b><small>${txt('app.render.lv', { v: g.levelOf(h) })}</small>` : `<span class="plus">+</span><small>${txt('app.render.empty')}</small>`;
        slots.appendChild(slot);
      }
      const grid = $('.assign-grid', view);
      grid.innerHTML = '';
      grid.dataset.drop = 'grid';
      if (!recruited.length) grid.innerHTML = `<p class="hd-note">${txt('app.render.recruitHuntersFromThe')}</p>`;
      for (const h of recruited) {
        const st = g.state.hunters[h].station;
        const tile = el('div', `assign-tile${h === selected ? ' selected' : ''}${st === id ? ' here' : ''}`);
        tile.dataset.hunter = h;
        tile.innerHTML = `${portraitHtml(h)}<b>${hunterDef(h).name}</b><small>${st === id ? txt('app.render.here') : st ? `📍 ${areaDef(st).name.split(' ').pop()}` : txt('app.render.resting')}</small>`;
        grid.appendChild(tile);
      }
      // The selected Hunter gets its Assign / Unassign button right on its icon (in the slot and the grid).
      if (selected) {
        const h = selected;
        const isHere = g.state.hunters[h].station === id;
        const full = !g.canStation(h, id);
        view.querySelectorAll<HTMLElement>(`[data-hunter="${h}"]`).forEach((holder) => {
          const btn = el('button', `buy tile-action${isHere ? ' danger-btn' : ''}`, isHere ? txt('app.render.unassign') : full ? txt('app.render.full') : txt('app.render.assign')) as HTMLButtonElement;
          btn.disabled = !isHere && full;
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (isHere) unassign(h);
            else assign(h);
            render();
          });
          holder.appendChild(btn);
        });
      }
    };
    let lastTap = { h: null as HunterId | null, at: 0 };

    // Tap to select, drag to move (pointer events, so it works with touch).
    const scroll = $('.hd-scroll', view);
    scroll.addEventListener('pointerdown', (ev) => {
      if ((ev.target as HTMLElement).closest('.tile-action')) return; // its own click handler
      const src = (ev.target as HTMLElement).closest<HTMLElement>('[data-hunter]');
      if (!src) return;
      const h = src.dataset.hunter as HunterId;
      const fromSlot = src.classList.contains('active-slot');
      const start = { x: ev.clientX, y: ev.clientY };
      let ghost: HTMLElement | null = null;
      const move = (e: PointerEvent) => {
        if (!ghost && Math.hypot(e.clientX - start.x, e.clientY - start.y) > 8) {
          ghost = el('div', 'drag-ghost');
          ghost.innerHTML = portraitHtml(h);
          document.body.appendChild(ghost);
          src.classList.add('dragging');
        }
        if (ghost) {
          e.preventDefault();
          ghost.style.left = `${e.clientX}px`;
          ghost.style.top = `${e.clientY}px`;
          view.querySelectorAll('.drop-over').forEach((x) => x.classList.remove('drop-over'));
          (document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null)?.closest('.active-slot, .assign-grid')?.classList.add('drop-over');
        }
      };
      const up = (e: PointerEvent) => {
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', up);
        src.classList.remove('dragging');
        if (!ghost) {
          // A double tap assigns straight away when there's room; a single tap selects.
          const now = performance.now();
          if (lastTap.h === h && now - lastTap.at < 350 && g.state.hunters[h].station !== id && g.canStation(h, id)) {
            assign(h);
            lastTap = { h: null, at: 0 };
          } else {
            lastTap = { h, at: now };
            selected = h;
          }
          render();
          return;
        }
        ghost.remove();
        const target = (document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null)?.closest<HTMLElement>('.active-slot, .assign-grid');
        if (target?.classList.contains('active-slot') && !fromSlot) assign(h, (target.dataset.hunter as HunterId) ?? null);
        else if (target?.classList.contains('assign-grid') && fromSlot) unassign(h);
        selected = h;
        render();
      };
      window.addEventListener('pointermove', move, { passive: false });
      window.addEventListener('pointerup', up);
    });
    render();
  }

  /** Area tile gestures: tap selects it, double-tap opens its details, holding it travels there. */
  private areaGestures(tile: HTMLElement, id: AreaId): void {
    const g = this.game;
    tile.addEventListener('contextmenu', (e) => e.preventDefault());
    tile.addEventListener('pointerdown', (ev) => {
      if (!g.isAreaUnlocked(id)) return;
      const start = { x: ev.clientX, y: ev.clientY };
      let over = false;
      // Travelling: the bar above the menu buttons (not where you're already hunting). Like max Train, it only
      // comes up once the press has been held a quarter second, so a tap or the start of a scroll never flashes it.
      let dropBar: (() => void) | null = null;
      const barTimer = g.area === id ? 0 : window.setTimeout(() => (dropBar = this.holdBar(`${txt('app.areaGestures.travelingTo', { areaDef: areaDef(id).name })}`, AREA_HOLD_MS - HOLD_BAR_DELAY_MS)), HOLD_BAR_DELAY_MS);
      const end = () => {
        clearTimeout(timer);
        clearTimeout(barTimer);
        dropBar?.();
        dropBar = null;
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', up);
        window.removeEventListener('pointercancel', cancel);
        this.panel.removeEventListener('scroll', cancel, true);
      };
      const timer = setTimeout(() => {
        over = true;
        end();
        this.holdTravel(id);
      }, AREA_HOLD_MS);
      const move = (e: PointerEvent) => {
        if (Math.hypot(e.clientX - start.x, e.clientY - start.y) > 6) cancel(); // scrolling, not holding
      };
      const cancel = () => {
        over = true;
        end();
      };
      const up = () => {
        end();
        if (over) return;
        const now = performance.now();
        if (this.areaTap.id === id && now - this.areaTap.at < DOUBLE_TAP_MS) {
          this.areaTap = { id: null, at: 0 };
          this.openAreaDetail(id);
          return;
        }
        this.areaTap = { id, at: now };
        if (this.selectedArea !== id) {
          this.selectedArea = id;
          this.setTab('areas', true);
        }
      };
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', up);
      window.addEventListener('pointercancel', cancel);
      // Moving the list up and down is a scroll, never a hold: any scroll calls it off.
      this.panel.addEventListener('scroll', cancel, true);
    });
  }

  /** Holding an area tile: travel there. */
  private holdTravel(id: AreaId): void {
    const g = this.game;
    navigator.vibrate?.(25);
    this.selectedArea = id;
    if (g.area === id) this.toast(txt('toast.areas.here', { area: areaDef(id).name }));
    else if (g.eventRunning) this.toast(txt('toast.areas.busy'));
    else
      this.travelFrom(id, () => {
        g.travel(id);
        this.toast(txt('toast.areas.traveled', { area: areaDef(id).name }));
        this.setTab('areas', true);
      });
    this.setTab('areas', true);
  }

  /**
   * The all-areas Hunter view: every area with its stations, and every recruited Hunter as an icon along
   * the bottom. Drag a Hunter onto an area with room to station them there, onto a Hunter in a full area to
   * swap the two, or onto the tray to rest them. Tapping one shows its name with Details and Assign / Unassign.
   */
  private openWorld(preselect: HunterId | null = null, focus: AreaId | null = null): void {
    this.closePicker();
    const g = this.game;
    const view = el('div', 'hunter-detail picker world');
    view.innerHTML = `
      <div class="hd-top"><button class="hd-close" aria-label="${txt('app.openWorld.close')}">✕</button><span>${txt('app.openWorld.allAreasHunters')}</span></div>
      <div class="hd-scroll">
        <p class="hd-note">${txt('app.openWorld.dragAHunterOnto')}</p>
        <div class="world-grid"></div>
      </div>
      <div class="world-foot">
        <div class="world-bar hidden"></div>
        <div class="world-tray"><div class="wt-label">${txt('app.openWorld.yourHuntersDropOne')}</div><div class="wt-icons"></div></div>
      </div>`;
    document.body.appendChild(view);
    this.picker = view;
    $('.hd-close', view).addEventListener('click', () => this.closePicker());
    const recruited = HUNTERS.filter((h) => g.state.hunters[h.id].recruited).map((h) => h.id);
    let selected: HunterId | null = preselect && recruited.includes(preselect) ? preselect : null;
    /** Assign mode: waiting for a tap on the area to send the selected Hunter to. */
    let picking = false;

    /** Moves `h` into `area`; if it's full, swaps with `bump` (who takes `h`'s old place, or rests). */
    const moveTo = (h: HunterId, area: AreaId, bump: HunterId | null): boolean => {
      const from = g.state.hunters[h].station;
      if (from === area || !g.isAreaUnlocked(area)) return false;
      if (g.canStation(h, area)) g.station(h, area);
      else if (bump) {
        g.station(bump, null);
        g.station(h, area);
        g.station(bump, from);
      } else {
        this.toast(txt('toast.areas.full', { area: areaDef(area).name }));
        return false;
      }
      return true;
    };

    const render = () => {
      const grid = $('.world-grid', view);
      grid.innerHTML = '';
      for (const a of AREAS) {
        const open = g.isAreaUnlocked(a.id);
        const here = open ? g.stationedIn(a.id) : [];
        const cell = el('div', `world-cell${open ? '' : ' locked'}${a.id === focus ? ' focus' : ''}`);
        if (open) cell.dataset.area = a.id;
        if (picking && open && selected && g.state.hunters[selected].station !== a.id) cell.classList.add(g.canStation(selected, a.id) ? 'can-drop' : 'can-swap');
        cell.innerHTML = `<div class="area-tile world-tile" style="--ac:${a.palette[2]}">${
          open ? `<i>${a.icon}</i><span>${a.name}</span>${g.area === a.id ? '<b class="you-here">📍</b>' : ''}` : '<i>🔒</i><span>???</span>'
        }</div><div class="world-slots"></div>`;
        const slots = $('.world-slots', cell);
        for (let i = 0; i < STATION_CAPACITY; i++) {
          const h = here[i];
          const slot = el('div', `world-slot${h ? '' : ' empty'}${h && h === selected ? ' selected' : ''}`);
          if (h) {
            slot.dataset.hunter = h;
            slot.innerHTML = portraitHtml(h, 'wh');
          }
          slots.appendChild(slot);
        }
        grid.appendChild(cell);
      }
      const tray = $('.wt-icons', view);
      tray.innerHTML = recruited.length ? '' : `<p class="hd-note">${txt('app.render.recruitHuntersFromThe')}</p>`;
      for (const h of recruited) {
        const st = g.state.hunters[h].station;
        const icon = el('div', `wt-hunter${h === selected ? ' selected' : ''}${st ? ' away' : ''}`);
        icon.dataset.hunter = h;
        icon.innerHTML = `${portraitHtml(h, 'wh')}<i class="wt-where">${st ? areaDef(st).icon : '💤'}</i>`;
        tray.appendChild(icon);
      }
      const bar = $('.world-bar', view);
      bar.classList.toggle('hidden', !selected);
      if (selected) {
        const h = selected;
        const st = g.state.hunters[h].station;
        if (picking) {
          bar.innerHTML = `${portraitHtml(h, 'wh')}<div class="wb-name"><b>${hunterDef(h).name}</b><small>${txt('app.render.tapAnAreaTo')}</small></div><div class="wb-actions"><button class="buy secondary-btn wb-cancel">${txt('app.render.cancel')}</button></div>`;
          $('.wb-cancel', bar).addEventListener('click', () => {
            picking = false;
            render();
          });
        } else {
          bar.innerHTML = `${portraitHtml(h, 'wh')}<div class="wb-name"><b>${hunterDef(h).name}</b><small>${txt('app.render.lv2', { st: st ? `📍 ${areaDef(st).name}` : txt('app.render.resting'), v: g.levelOf(h) })}</small></div><div class="wb-actions"><button class="buy secondary-btn wb-details">${txt('app.render.details')}</button><button class="buy ${st ? 'danger-btn wb-unassign' : 'wb-assign'}">${st ? txt('app.render.unassign') : txt('app.render.assign')}</button></div>`;
          $('.wb-details', bar).addEventListener('click', () => {
            this.closePicker();
            this.openHunterDetail(h);
          });
          bar.querySelector('.wb-unassign')?.addEventListener('click', () => {
            g.station(h, null);
            this.refresh();
            render();
          });
          bar.querySelector('.wb-assign')?.addEventListener('click', () => {
            picking = true;
            render();
          });
        }
      }
    };

    // Assign mode: tapping an area sends the selected Hunter there (onto a Hunter in a full one: a swap).
    $('.world-grid', view).addEventListener('click', (e) => {
      if (!picking || !selected) return;
      const t = e.target as HTMLElement;
      const cell = t.closest<HTMLElement>('.world-cell[data-area]');
      if (!cell) return;
      const bump = (t.closest<HTMLElement>('.world-slot')?.dataset.hunter as HunterId | undefined) ?? null;
      const area = cell.dataset.area as AreaId;
      if (!g.canStation(selected, area) && !bump) {
        this.toast(txt('toast.areas.fullSwap', { area: areaDef(area).name }));
        return;
      }
      if (moveTo(selected, area, bump)) {
        picking = false;
        this.refresh();
        render();
      }
    });

    // Tap to select, drag to move (pointer events, so it works with touch).
    let preview: HTMLElement | null = null;
    const clearHover = () => {
      view.querySelectorAll('.drop-over, .drop-full, .drop-swap').forEach((x) => x.classList.remove('drop-over', 'drop-full', 'drop-swap'));
      preview?.remove();
      preview = null;
    };
    /** What's under the pointer for a Hunter being dragged. */
    const targetAt = (x: number, y: number) => {
      const hit = document.elementFromPoint(x, y) as HTMLElement | null;
      const cell = hit?.closest<HTMLElement>('.world-cell[data-area]') ?? null;
      const slot = hit?.closest<HTMLElement>('.world-slot') ?? null;
      const tray = hit?.closest<HTMLElement>('.world-tray') ?? null;
      return { cell, slot, tray, area: (cell?.dataset.area as AreaId | undefined) ?? null, occupant: (slot?.dataset.hunter as HunterId | undefined) ?? null };
    };
    view.addEventListener('pointerdown', (ev) => {
      if (picking || (ev.target as HTMLElement).closest('button')) return;
      const src = (ev.target as HTMLElement).closest<HTMLElement>('[data-hunter]');
      if (!src) return;
      const h = src.dataset.hunter as HunterId;
      const start = { x: ev.clientX, y: ev.clientY };
      let ghost: HTMLElement | null = null;
      const move = (e: PointerEvent) => {
        if (!ghost && Math.hypot(e.clientX - start.x, e.clientY - start.y) > 8) {
          ghost = el('div', 'drag-ghost');
          ghost.innerHTML = portraitHtml(h);
          document.body.appendChild(ghost);
          src.classList.add('dragging');
          if (selected !== h) {
            selected = h;
            render(); // shows their name in the bar (src stays in place until the drop)
          }
        }
        if (!ghost) return;
        e.preventDefault();
        ghost.style.left = `${e.clientX}px`;
        ghost.style.top = `${e.clientY}px`;
        clearHover();
        ghost.classList.remove('hidden');
        const t = targetAt(e.clientX, e.clientY);
        const from = g.state.hunters[h].station;
        if (t.tray && from) t.tray.classList.add('drop-over');
        if (!t.cell || !t.area || t.area === from) return;
        if (g.canStation(h, t.area)) t.cell.classList.add('drop-over');
        else if (t.occupant && t.slot) {
          // Full: hovering a Hunter shows the swap, above the slot so the finger doesn't hide it.
          t.cell.classList.add('drop-swap');
          preview = el('div', 'swap-preview');
          preview.innerHTML = `${portraitHtml(t.occupant, 'wh')}<b>↓</b>${portraitHtml(h, 'wh')}`;
          document.body.appendChild(preview);
          const r = t.slot.getBoundingClientRect();
          preview.style.left = `${r.left + r.width / 2}px`;
          preview.style.top = `${r.top - 6}px`;
          ghost.classList.add('hidden'); // the line-up already shows who's coming in
        } else t.cell.classList.add('drop-full');
      };
      const up = (e: PointerEvent) => {
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', up);
        src.classList.remove('dragging');
        if (!ghost) {
          selected = selected === h ? null : h;
          render();
          return;
        }
        ghost.remove();
        clearHover();
        const t = targetAt(e.clientX, e.clientY);
        if (t.tray && g.state.hunters[h].station) g.station(h, null);
        else if (t.area) moveTo(h, t.area, t.occupant);
        selected = h;
        this.refresh();
        render();
      };
      window.addEventListener('pointermove', move, { passive: false });
      window.addEventListener('pointerup', up);
    });
    render();
    if (focus) requestAnimationFrame(() => view.querySelector('.world-cell.focus')?.scrollIntoView({ block: 'center' }));
  }

  // ---- Full-screen menu ----

  /**
   * Long-pressing a tab, or swiping the tab bar up, raises the menu over the battlefield (under the top
   * bar); a red strip above the tabs, a swipe down, or another long press drops it back.
   */
  private menuGestures(): void {
    const tabs = $('.tabs');
    let suppress = false;
    tabs.addEventListener(
      'click',
      (e) => {
        if (!suppress) return;
        suppress = false;
        e.stopPropagation();
        e.preventDefault();
      },
      true,
    );
    tabs.addEventListener('contextmenu', (e) => e.preventDefault());
    tabs.addEventListener('pointerdown', (ev) => {
      suppress = false;
      const btn = (ev.target as HTMLElement).closest<HTMLButtonElement>('button[data-tab]');
      const startY = ev.clientY;
      const startX = ev.clientX;
      let done = false;
      const end = () => {
        clearTimeout(timer);
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', end);
        window.removeEventListener('pointercancel', end);
      };
      const timer = setTimeout(() => {
        done = suppress = true;
        end();
        navigator.vibrate?.(25);
        const tab = btn?.dataset.tab as Tab | undefined;
        if (tab && (tab !== 'events' || this.game.eventsOpen) && (tab !== 'areas' || this.areasOpen)) this.tab = tab;
        this.setMenuFull(!this.menuFull);
      }, MENU_HOLD_MS);
      const move = (e: PointerEvent) => {
        const dy = e.clientY - startY;
        if (Math.hypot(e.clientX - startX, dy) > 10) clearTimeout(timer);
        if (done || Math.abs(dy) < 36 || Math.abs(dy) < Math.abs(e.clientX - startX)) return;
        done = suppress = true;
        end();
        this.setMenuFull(dy < 0);
      };
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', end);
      window.addEventListener('pointercancel', end);
    });
    $('#menuDrop').addEventListener('click', () => this.setMenuFull(false));
  }

  /** Raises the menu to full screen (the battlefield keeps running underneath) or drops it back. */
  private setMenuFull(on: boolean): boolean {
    // In landscape the menu is always at full height beside the battlefield.
    if (on === this.menuFull || (on && this.landscape)) return false;
    const app = $('#app');
    const wrap = $('.battle-wrap');
    // The battlefield keeps its size while hidden, so the fight carries on as it was.
    wrap.style.height = on ? `${wrap.clientHeight}px` : '';
    this.menuFull = on;
    app.classList.toggle('menu-full', on);
    this.closeFieldCard();
    this.setTab(this.tab, true);
    return true;
  }

  // ---- Bestiary tab (enemy roster, per area) ----

  /**
   * Bestiary tab, like the Hunters tab: each area's monsters as a 4-wide grid of portraits (the current area
   * first), a border glowing when you can afford to Empower (or unlock) one and unspent evolution points on the
   * corner. Selecting one pins its card to the bottom of the menu; tap the card for its full view.
   */
  private buildBestiary(): void {
    const g = this.game;
    const order = [g.area, ...g.unlockedAreas.filter((a) => a !== g.area)];
    // Each area's monsters, then its Guardian once it has been challenged: an entry of its own, even when the Guardian
    // is a giant one of the area's monsters (that monster keeps its own entry too).
    const beastsOf = (a: AreaId): Array<{ def: EnemyDef; boss: boolean }> => [
      ...areaEnemies(a).map((def) => ({ def, boss: false })),
      ...(g.guardianMet(a) ? [{ def: enemyDef(GUARDIAN_ENEMY[a]), boss: true }] : []),
    ];
    const all = order.flatMap((a) => beastsOf(a));
    // The current area's first monster until you pick one.
    if (!all.some((d) => d.def.id === this.selectedBeast && d.boss === this.selectedBoss)) {
      this.selectedBeast = all[0].def.id;
      this.selectedBoss = false;
    }
    // The monster on the pinned card has been looked at.
    if (this.selectedBeast && !this.selectedBoss && this.newBeast(enemyDef(this.selectedBeast))) this.markSeen('beasts', this.selectedBeast);
    const tiles: Array<{ def: EnemyDef; boss: boolean; tile: HTMLElement; lv: HTMLElement; dot: HTMLElement; crown: HTMLElement }> = [];
    // An area's title wears the crown too once every one of its monsters is at its max level.
    const areaCrowns: Array<{ crown: HTMLElement; defs: EnemyDef[]; area: AreaId }> = [];
    for (const areaId of order) {
      // Each area's header opens and closes its monsters, like Settings' categories (open to begin with; one you
      // close stays closed until the game restarts).
      const title = el('button', 'section-title settings-cat beast-area') as HTMLButtonElement;
      title.type = 'button';
      title.innerHTML = `<span class="sc-name">${areaDef(areaId).name}${areaId === g.area ? txt('app.buildBestiary.here') : ''}${areaTagHtml(g, areaId)}</span><span class="sc-arrow">›</span>`;
      title.classList.toggle('ub', g.isUnbound(areaId));
      const crown = el('img', 'area-crown hidden') as HTMLImageElement;
      crown.src = gearIconUrl('armor7/068') ?? '';
      crown.alt = '';
      crown.title = txt('app.buildBestiary.everyMonsterHereIs');
      $('.sc-name', title).prepend(crown);
      areaCrowns.push({ crown, defs: areaEnemies(areaId), area: areaId });
      this.panel.appendChild(title);
      const grid = el('div', 'hunter-grid');
      const draw = () => {
        const open = !closedBeastAreas.has(areaId);
        title.classList.toggle('open', open);
        title.setAttribute('aria-expanded', String(open));
        grid.classList.toggle('hidden', !open);
      };
      title.addEventListener('click', () => {
        if (!closedBeastAreas.delete(areaId)) closedBeastAreas.add(areaId);
        saveClosedBeastAreas();
        draw();
      });
      draw();
      for (const { def, boss } of beastsOf(areaId)) {
        const tile = el('button', `hunter-tile beast-tile${boss ? ' guardian-tile' : ''}${g.isUnbound(areaId) ? ' ub' : ''}`) as HTMLButtonElement;
        tile.innerHTML = `<canvas class="bt-portrait"></canvas><span class="ht-name">${boss ? guardianName(areaId) : def.name}</span><small class="ht-lv"></small><b class="sp-dot hidden" title="${esc(txt('tip.markers.evoPoints'))}"></b><span class="alert-mark white tile-new hidden"></span>${MAX_CROWN}`;
        const picked = () => def.id === this.selectedBeast && boss === this.selectedBoss;
        tile.classList.toggle('selected', picked());
        const mark = $('.tile-new', tile);
        this.refreshers.push(() => mark.classList.toggle('hidden', boss || picked() || !this.newBeast(def)));
        tile.addEventListener('click', () => {
          if (picked()) return;
          this.selectedBeast = def.id;
          this.selectedBoss = boss;
          this.setTab('beasts', true);
        });
        // Only unlocked monsters have a full view (as their card); a Guardian once it's here at all.
        this.onOpenGesture(tile, `beast:${boss ? 'guardian:' : ''}${def.id}`, () => (boss || g.state.bestiary[def.id].unlocked) && this.openMonsterDetail(def.id, boss));
        grid.appendChild(tile);
        queuePortrait($<HTMLCanvasElement>('canvas', tile), def.id);
        tiles.push({ def, boss, tile, lv: $('.ht-lv', tile), dot: $('.sp-dot', tile), crown: $('.max-crown', tile) });
      }
      this.panel.appendChild(grid);
    }
    this.refreshers.push(() => {
      // Every entry crowned: each monster at max level, and the area's Guardian (if it has one) beaten.
      for (const { crown, defs, area } of areaCrowns)
        crown.classList.toggle('hidden', !defs.every((d) => g.state.bestiary[d.id].unlocked && g.monsterLevelInfo(d.id).level >= MAX_MONSTER_LEVEL) || (!!GUARDIAN_ENEMY[area] && !g.guardianBeaten(area)));
      for (const { def, boss, tile, lv, dot, crown } of tiles) {
        // A Guardian: no levels, nothing to empower or unlock.
        if (boss) {
          setText(lv, txt('app.buildBestiary.guardian'));
          crown.classList.toggle('hidden', !g.guardianBeaten(def.area));
          continue;
        }
        let ready: boolean;
        crown.classList.toggle('hidden', !g.state.bestiary[def.id].unlocked || g.monsterLevelInfo(def.id).level < MAX_MONSTER_LEVEL);
        if (g.state.bestiary[def.id].unlocked) {
          const level = g.monsterLevelInfo(def.id).level;
          setText(lv, `${txt('app.buildBestiary.lv', { level })}`);
          ready = g.empowerUnlocked && level < MAX_MONSTER_LEVEL && g.state.gold >= g.empowerPurchase(def.id, 1).cost;
          const points = g.evoPoints(def.id);
          setText(dot, String(points));
          dot.classList.toggle('hidden', points <= 0);
          dot.classList.toggle('stuck', points > 0 && !g.canSpendEvo(def.id));
        } else {
          setText(lv, txt('app.buildBestiary.locked'));
          ready = false;
        }
        // Still locked: a greyed-out square, with a silver (not gold) outline once you can afford to unlock it.
        const locked = !g.state.bestiary[def.id].unlocked;
        tile.classList.toggle('beast-locked', locked);
        tile.classList.toggle('unlockable', locked && g.canUnlockEnemy(def.id));
        tile.classList.toggle('ready', ready);
      }
    });
    const next = nextAreaOf(g.unlockedAreas[g.unlockedAreas.length - 1]);
    if (next) {
      const teaser = el('div', 'card');
      teaser.innerHTML = `<p style="margin:0">${txt('app.buildBestiary.moreMonstersAwaitIn')} <b>${next.name}</b>.</p>`;
      this.panel.appendChild(teaser);
    }
    // The selected monster's card, pinned to the bottom so it's in reach wherever the grid is scrolled.
    const dock = el('div', 'hunter-dock');
    this.buildBeast(enemyDef(this.selectedBeast!), dock, this.selectedBoss);
    this.panel.appendChild(dock);
  }

  private buildBeast(def: EnemyDef, parent: HTMLElement, boss = !!def.guardianOnly): void {
    const g = this.game;
    const card = el('div', 'beast');
    card.innerHTML = `
      <div class="beast-head">
        <span class="beast-portrait"><canvas class="portrait"></canvas>${MAX_CROWN}<b class="lv-tag hidden"></b></span>
        <div class="info"><div class="card-corner"></div><div class="name"></div><div class="blurb">${def.blurb}</div>${unboundLine(g, def)}</div>
      </div>
      ${dropHtml(def, false, g.isUnbound(def.area))}
      <div class="beast-actions"></div>`;
    parent.appendChild(card);
    queuePortrait($<HTMLCanvasElement>('canvas', card), def.id);
    if (boss) return this.guardianCard(def, card);

    const actions = $('.beast-actions', card);
    const unlockBtn = el('button', 'buy') as HTMLButtonElement;
    unlockBtn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      g.unlockEnemy(def.id);
    });
    const unlocked = g.state.bestiary[def.id].unlocked;
    // Unlocked: level, progress and an Empower button, like a Hunter's Train row. Tap the card to evolve.
    const row = el('div', 'hc-train');
    row.innerHTML = '<span class="hc-lv"></span><div class="hc-mid"></div><div class="hc-action"></div>';
    if (unlocked) {
      const { btn, bar } = this.empowerParts(def.id, false, true);
      $('.hc-lv', row).textContent = txt('app.buildBeast.power');
      $('.hc-mid', row).appendChild(bar);
      $('.hc-action', row).appendChild(btn);
      actions.appendChild(row);
      $('.card-corner', card).append(el('span', 'expand-tag', txt('app.buildBeast.expand')));
      card.setAttribute('role', 'button');
      card.addEventListener('click', () => {
        // The release of a long press (which spent evolution points) doesn't also open the card.
        if (this.heldFor === card) return void (this.heldFor = null);
        this.openMonsterDetail(def.id);
      });
      // Holding the card spends its evolution points, spread evenly across the tree.
      this.holdForMax(
        card,
        () => {
          const points = g.evoPoints(def.id);
          if (points <= 0 || !g.canAutoEvolve(def.id)) return null;
          const run = (): void => {
            if (g.autoEvolve(def.id) > 0) {
              sfx('learn');
              bumpCard(card);
            }
          };
          return { text: txp('popup.autoSkills.monster', { name: def.name, points, s: points === 1 ? '' : 's' }), run };
        },
        'monsterSkills',
        txt('app.buildBeast.spendingEvolutionPoints'),
      );
    } else {
      // Locked: laid out like an unlocked card's row: a lock where "Power" goes, a bar toward unlocking it where the
      // progress bar goes, and a small Unlock button where Empower goes.
      unlockBtn.classList.add('unlock-btn');
      $('.hc-lv', row).textContent = '🔒';
      $('.hc-mid', row).innerHTML = '<div class="train-bar unlock-bar"><i></i><span></span></div>';
      $('.hc-action', row).appendChild(unlockBtn);
      actions.appendChild(row);
    }

    this.refreshers.push(() => {
      const b = g.state.bestiary[def.id];
      card.classList.toggle('locked', !b.unlocked);
      $('.max-crown', card).classList.toggle('hidden', !b.unlocked || g.monsterLevelInfo(def.id).level < MAX_MONSTER_LEVEL);
      // The name on its own line; its type and Flying / Ranged tags on the row under it, the same on every card.
      setHtml($('.name', card), `${def.name}${b.unlocked ? '' : ' <small>locked</small>'}${beastSub(def)}`);
      if (!b.unlocked) {
        const cost = g.unlockCostOf(def.id);
        // The bar: kills made in its area toward the ones it asks for, or (one that asks for none) gold toward its price.
        const need = g.unlockKillsOf(def.id);
        const have = need > 0 ? g.state.areas[def.area].kills : g.state.gold;
        const goal = need > 0 ? need : cost;
        const bar = $('.unlock-bar', row);
        bar.classList.toggle('done', have >= goal);
        $('i', bar).style.width = `${Math.min(1, have / goal) * 100}%`;
        setHtml($('span', bar), `${need > 0 ? '⚔️' : '🪙'} ${fmt(Math.min(have, goal))} / ${fmt(goal)}`);
        setHtml(unlockBtn, `${txt('app.buildBeast.unlock')}<small>🪙 ${fmt(cost)}</small>`);
        unlockBtn.disabled = !g.canUnlockEnemy(def.id);
        return;
      }
      const tag = $('.lv-tag', card);
      setText(tag, `${txt('app.buildBeast.lv', { monsterLevelInfo: g.monsterLevelInfo(def.id).level })}`);
      tag.classList.remove('hidden');
      const points = g.evoPoints(def.id);
      expandTag($('.expand-tag', card), points, points > 0 && !g.canSpendEvo(def.id));
    });
  }

  /**
   * A Guardian's card in the Bestiary: no level, Empower or evolutions (it can't be made stronger), just how many
   * times it has been challenged and beaten. Tap it for its full view.
   */
  private guardianCard(def: EnemyDef, card: HTMLElement): void {
    const g = this.game;
    const row = el('div', 'hc-train guardian-row');
    row.innerHTML = '<span class="hc-lv">👑</span><div class="hc-mid guardian-record"></div>';
    $('.beast-actions', card).appendChild(row);
    $('.card-corner', card).append(el('span', 'expand-tag', txt('app.guardianCard.expand')));
    card.setAttribute('role', 'button');
    card.addEventListener('click', () => this.openMonsterDetail(def.id, true));
    this.refreshers.push(() => {
      const ev = g.state.events[`guardian-${def.area}`];
      setHtml($('.name', card), `${guardianName(def.area)}${beastSub(def, `<small>${txt('app.guardianCard.guardianOfThe', { areaDef: areaDef(def.area).name })}</small>`)}`);
      $('.max-crown', card).classList.toggle('hidden', !g.guardianBeaten(def.area));
      setHtml($('.guardian-record', row), `${txt('app.guardianCard.challenged')} <b>${fmt(ev?.runs ?? 0)}</b> ${txt('app.guardianCard.beaten')} <b>${fmt(ev?.completed ?? 0)}</b>`);
    });
  }

  /**
   * An Empower button and a progress bar toward the monster's next level. On the Bestiary tab's card (`card`, or
   * `compact` without the bar's numbers) the button always empowers once and holding it empowers to the max; the
   * ×1/×10/×100/MAX switch is for the full view.
   */
  private empowerParts(id: EnemyId, compact = false, card = false): { btn: HTMLButtonElement; bar: HTMLElement; label: HTMLElement } {
    const g = this.game;
    const amount = (): BuyAmount => (compact || card ? 1 : g.state.empowerAmount);
    const btn = el('button', 'buy cost-btn') as HTMLButtonElement;
    // "Power" (or "Power ×10" in the full view) beside the bar; the button shows just the price.
    const label = el('span', 'row-label', txt('app.empowerParts.power'));
    const bar = el('div', 'train-bar');
    bar.innerHTML = '<i></i><span></span>';
    if (card)
      this.holdForMax(btn, () => {
        const p = g.empowerPurchase(id, 'max');
        const run = (): void => {
          if (g.empower(id, 'max')) {
            sfx('empower');
            bumpCard(btn);
          }
        };
        return g.empowerUnlocked && g.isUnlocked(id) && p.count > 0 && g.state.gold >= p.cost ? { text: txp('popup.maxTrain.empower', { name: enemyDef(id).name, count: fmt(p.count), cost: fmt(p.cost) }), run } : null;
      }, 'train', txt('app.empowerParts.maxEmpowering'));
    btn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      if (this.heldFor === btn) return void (this.heldFor = null);
      if (g.empower(id, amount())) {
        sfx('empower');
        bumpCard(btn);
        this.refresh();
      }
    });
    this.refreshers.push(() => {
      const p = g.empowerPurchase(id, amount());
      const { level, into, need } = g.monsterLevelInfo(id);
      const maxed = level >= MAX_MONSTER_LEVEL;
      setHtml(
        btn,
        maxed ? txt('app.empowerParts.maxLevel') : g.empowerUnlocked ? `🪙 ${fmt(p.cost)}` : `${txt('app.empowerParts.slimes', { v: fmt(g.slimeKills), eMPOWER_UNLOCK_KILLS: EMPOWER_UNLOCK_KILLS })}`,
      );
      setText(label, `${txt('app.empowerParts.power2', { v: p.count > 1 && !maxed ? ` ×${p.count}` : '' })}`);
      btn.disabled = maxed || !g.empowerUnlocked || g.state.gold < p.cost || !g.isUnlocked(id);
      levelBar(bar, level, maxed ? 100 : (into / need) * 100);
      setText($('span', bar), compact ? '' : maxed ? txt('app.empowerParts.max') : `${into}/${need}`);
    });
    return { btn, bar, label };
  }

  /** Full-screen monster view: Empower, what it's worth now, and its evolution tree. */
  /** A monster's full view; `asGuardian` for its Guardian entry (always so for a Guardian-only monster). */
  private openMonsterDetail(id: EnemyId, asGuardian = false): void {
    if (this.detail) this.dropDetail();
    const g = this.game;
    const def = enemyDef(id);
    const arch = ARCHETYPES[def.archetype];
    const view = el('div', 'hunter-detail floating-close');
    view.innerHTML = `
      <div class="hd-scroll">
        <div class="hd-hero hero-head">
          <span class="beast-portrait big">${'<canvas class="portrait big-portrait"></canvas>'}${MAX_CROWN}</span>
          <div class="hd-title hero-plate">
            <h2>${asGuardian || def.guardianOnly ? guardianName(def.area) : def.name}</h2>
            <div class="hd-sub"></div>
            ${unboundLine(g, def)}
            ${beastTags(def) ? `<div class="beast-tags">${beastTags(def)}</div>` : ''}
          </div>
        </div>
      </div>
      <button class="hd-close hd-float-close" aria-label="${txt('app.openMonsterDetail.close')}">✕</button>`;
    document.body.appendChild(view);
    queuePortrait($<HTMLCanvasElement>('canvas', view), id, def.area);
    $('.hd-close', view).addEventListener('click', () => this.closeHunterDetail());
    this.detail = { el: view, refreshers: [] };
    const scroll = $('.hd-scroll', view);
    const main = this.refreshers;
    // A Guardian's entry is crowned once beaten; a monster's once at its max level.
    this.refreshers = [() => $('.max-crown', view).classList.toggle('hidden', asGuardian ? !g.guardianBeaten(def.area) : !g.state.bestiary[id].unlocked || g.monsterLevelInfo(id).level < MAX_MONSTER_LEVEL)];

    // Sub-tabs, like the Hunter view: Stats (Empower and what it's worth) and Evolution (its tree).
    const tabs = el('div', 'subtabs hero-tabs');
    tabs.innerHTML = `<button data-sub="stats">${txt('app.openMonsterDetail.stats')}</button><button data-sub="evolution">${txt('app.openMonsterDetail.evolution')} <b class="sp-count hidden"></b></button>`;
    scroll.appendChild(tabs);
    const body = el('div', 'hd-body');
    const evoPane = el('div', 'hd-body');
    scroll.append(body, evoPane);
    const show = (sub: 'stats' | 'evolution') => {
      this.monsterSub = sub;
      tabs.querySelectorAll<HTMLElement>('button').forEach((b) => b.classList.toggle('on', b.dataset.sub === sub));
      body.classList.toggle('hidden', sub !== 'stats');
      evoPane.classList.toggle('hidden', sub !== 'evolution');
    };
    tabs.querySelectorAll<HTMLButtonElement>('button').forEach((b) => b.addEventListener('click', () => show(b.dataset.sub as 'stats' | 'evolution')));
    // A Guardian can't be empowered or evolved: just its Stats page, without the tabs.
    const boss = asGuardian || !!def.guardianOnly;
    tabs.classList.toggle('hidden', boss);
    if (boss) {
      body.classList.remove('hidden');
      evoPane.classList.add('hidden');
    } else show(this.monsterSub);

    // Its description, drops and weaknesses open the Stats page (not above the tabs, where they'd push the
    // Evolution tree down the page).
    const lore = el('div', 'monster-lore');
    lore.innerHTML = `<div class="hero-lore">
          <p class="lore-text">${def.blurb}</p>
          <div class="lore-drops"><div class="lore-label">${txt('app.openMonsterDetail.drops')}</div>${dropListHtml(def)}</div>
        </div>
        ${affinityHtml(def)}`;
    body.appendChild(lore);

    if (boss) {
      body.appendChild(sectionTitle(txt('app.openMonsterDetail.guardian')));
      const gstats = el('div', 'hd-stats');
      body.appendChild(gstats);
      this.refreshers.push(() => {
        const ev = g.state.events[`guardian-${def.area}`];
        setHtml($('.hd-sub', view), `<span>${txt('app.openMonsterDetail.guardian2', { name: arch.name })}</span><span class="where">${areaDef(def.area).name}</span>`);
        const cells: Array<[string, string]> = [
          [txt('app.openMonsterDetail.health'), fmt(g.guardianHpIn(def.area))],
          [txt('app.openMonsterDetail.timeToBeatIt'), `${GUARDIAN_TIME}s`],
          [txt('app.openMonsterDetail.challenged'), fmt(ev?.runs ?? 0)],
          [txt('app.openMonsterDetail.beaten'), fmt(ev?.completed ?? 0)],
          [txt('app.openMonsterDetail.bounty'), `🪙 ${fmt(areaDef(def.area).gold * GUARDIAN_GOLD_MULT * g.regMult('gold'))}`],
        ];
        setHtml(gstats, cells.map(([k, v]) => `<div><b>${v}</b>${k}</div>`).join(''));
      });
      this.detail.refreshers = this.refreshers;
      this.refreshers = main;
      this.refresh();
      return;
    }

    body.appendChild(this.goldTitle(txt('app.openMonsterDetail.empower')));
    body.appendChild(
      el(
        'p',
        'hd-note',
        g.empowerUnlocked
          ? `${txt('app.openMonsterDetail.eachSessionHpGold', { v: Math.round(EMPOWER.hp * 1000) / 10, v2: Math.round(EMPOWER.gold * 1000) / 10, v3: Math.round(EMPOWER.drops * 1000) / 10, v4: Math.round(EMPOWER.spawn * 1000) / 10, v5: Math.round(EMPOWER.speed * 1000) / 10, eMPOWER_SESSIONS_PER_LEVEL: EMPOWER_SESSIONS_PER_LEVEL, mAX_MONSTER_LEVEL: MAX_MONSTER_LEVEL })}`
          : `${txt('app.openMonsterDetail.slaySlimesToUnlock', { eMPOWER_UNLOCK_KILLS: EMPOWER_UNLOCK_KILLS })}`,
      ),
    );
    // Levelled past what the area's monsters so far call for: its health waits for the next one.
    const held = el('p', 'hd-note hp-held');
    body.appendChild(held);
    this.refreshers.push(() => {
      const h = g.hpHeld(id);
      held.classList.toggle('hidden', !h);
      if (h) setHtml(held, txt('app.openMonsterDetail.hpHeld', { at: localNumber(String(h.at)), monster: enemyDef(h.next).name }));
    });
    body.appendChild(this.amountsBar('', 'Empower'));
    const wrap = el('div', 'train');
    const { btn, bar, label } = this.empowerParts(id);
    wrap.append(btn, bar, label);
    body.appendChild(wrap);

    body.appendChild(sectionTitle(txt('app.openMonsterDetail.stats2')));
    const stats = el('div', 'hd-stats');
    // (kills of this monster are shown here too)
    body.appendChild(stats);

    evoPane.appendChild(this.treeView(this.monsterTree(id)));
    const evoCount = $('.sp-count', tabs);
    this.refreshers.push(() => {
      const points = g.isUnlocked(id) ? g.evoPoints(id) : 0;
      setText(evoCount, String(points));
      evoCount.classList.toggle('hidden', points <= 0);
    });

    this.refreshers.push(() => {
      const st = g.enemyStats(id);
      const evo = g.evo(id);
      const [lo, hi] = g.packOf(id);
      setHtml($('.hd-sub', view), `<span>${txt('app.openMonsterDetail.lv', { name: arch.name, monsterLevelInfo: g.monsterLevelInfo(id).level })}</span><span class="where">${areaDef(def.area).name}</span>`);
      const cells: Array<[string, string]> = [
        [txt('app.openMonsterDetail.slain'), fmt(g.state.bestiary[id].kills)],
        [txt('app.openMonsterDetail.hp'), fmt(st.hp)],
        [txt('app.openMonsterDetail.gold'), fmt(st.gold)],
        [txt('app.openMonsterDetail.dropChance'), st.dropChance >= 1 ? `${(st.dropChance * 100).toFixed(0)}%<small>${txt('ui.openMonsterDetail.guaranteed', { v: Math.floor(st.dropChance), v2: st.dropChance % 1 ? ` + ${Math.round((st.dropChance % 1) * 100)}%` : '' })}</small>` : `${(st.dropChance * 100).toFixed(1)}%`],
        [txt('app.openMonsterDetail.spawns'), `${st.spawnRate.toFixed(2)}/s`],
        [txt('app.openMonsterDetail.packSize'), lo === hi ? String(lo) : `${lo}–${hi}`],
        [txt('app.openMonsterDetail.speed'), `${Math.round(st.speed)}${evo.speed ? ` (+${Math.round(evo.speed * 100)}%)` : ''}`],
      ];
      const legacies = g.legacyDrops(def.archetype);
      if (legacies.length) cells.push([txt('app.openMonsterDetail.legacyDrops'), legacies.map((d) => `${gemHtml(d.material)}<small>${materialDef(d.material).name}</small>`).join('')]);
      setHtml(stats, cells.map(([k, v]) => `<div><b>${localNumber(v)}</b>${k}</div>`).join(''));
    });

    this.detail.refreshers = this.refreshers;
    this.refreshers = main;
    this.refresh();
  }

  // ---- Inventory tab: sub-tabs for Equipment (crafted gear), Crafting (gear + Upgrades) and Materials ----

  private buildInventory(): void {
    const bar = el('div', 'subtabs inv-subtabs');
    bar.innerHTML = `<button data-sub="equipment"><img class="ei" src="${gearIconUrl('weapons/015')}" alt="">${txt('app.buildInventory.equipment')}<span class="alert-mark corner hidden gear-dot"></span></button><button data-sub="crafting">${txt('app.buildInventory.crafting')}<span class="alert-mark corner hidden craft-dot"></span></button><button data-sub="materials">${txt('app.buildInventory.materials')}</button>`;
    this.panel.appendChild(bar);
    // Only the open sub-tab is built (late games hold thousands of pieces and hundreds of recipes); switching
    // rebuilds the tab with the other one.
    const pane = el('div', 'inv-pane');
    this.panel.appendChild(pane);
    bar.querySelectorAll<HTMLElement>('button').forEach((b) => b.classList.toggle('on', b.dataset.sub === this.invSub));
    bar.querySelectorAll<HTMLButtonElement>('button').forEach((b) =>
      b.addEventListener('click', () => {
        if (b.dataset.sub === this.invSub) return;
        this.invSub = b.dataset.sub as InvSub;
        if (this.invSub !== 'crafting') this.closeFieldCard();
        this.setTab('inventory');
      }),
    );
    if (this.invSub === 'materials') this.buildMaterials(pane);
    else if (this.invSub === 'equipment') this.buildGearList(pane);
    else this.buildCrafting(pane);
  }

  /** Every material, with how many you hold (hidden until you've met a monster that drops it); tap one for details. */
  private buildMaterials(pane: HTMLElement): void {
    const g = this.game;
    const mats = el('div', 'mats');
    pane.appendChild(mats);
    pane.appendChild(el('p', 'hd-note', txt('app.buildMaterials.monstersDropMaterialsWhen')));
    // In the order you come across them: area by area, its monsters in the order they unlock, its Guardian's last.
    // Each Unbound copy, once found, right after its original (which it replaces once the original stops dropping).
    const ordered = [...MATERIALS].sort((a, b) => materialOrder(a.id) - materialOrder(b.id)).flatMap((m) => [m, materialDef(`u_${m.id}` as MaterialId)]);
    const tiles = ordered.map((m) => {
      const tile = el('button', `mat${m.unboundOf ? ' ub' : ''}`) as HTMLButtonElement;
      tile.addEventListener('click', () => this.openMaterialDetail(m.id));
      mats.appendChild(tile);
      return { m, tile };
    });
    let key = '';
    this.refreshers.push(() => {
      const k = tiles.map(({ m }) => `${this.materialKnown(m.id) ? 1 : 0}:${fmt(g.state.materials[m.id])}`).join('|');
      if (k === key) return;
      key = k;
      for (const { m, tile } of tiles) {
        const known = this.materialKnown(m.id);
        const source = ENEMIES.find((e) => enemyDrops(e).includes(unboundBase(m.id) as MaterialId))!;
        // An Unbound copy shows once found; an original whose area is Unbound (it no longer drops) only while held.
        tile.hidden = m.unboundOf ? !known : g.isUnbound(source.area) && g.state.materials[m.id] <= 0;
        const hint = g.isAreaUnlocked(source.area) ? (source.guardianOnly ? `${txt('app.buildMaterials.the', { name: source.name })}` : plural(source.name)) : '???';
        tile.classList.toggle('unknown', !known);
        tile.disabled = !known;
        // Only the count changes as they come in: the icon isn't made again for it.
        setHtml(tile, `${gemHtml(m.id)}<span>${known ? m.name : hint}</span><b></b>`);
        setText(tile.lastElementChild!, known ? fmt(g.state.materials[m.id]) : '');
      }
    });
  }

  /** You've met a material once you've unlocked a monster that drops it or held some. */
  private materialKnown(id: MaterialId): boolean {
    const g = this.game;
    // An Unbound copy only once a monster that drops it has been slain in its Unbound area.
    if (isUnboundId(id)) return g.unboundFound(id);
    return g.state.materials[id] > 0 || (g.state.stats.matGained[id] ?? 0) > 0 || ENEMIES.some((e) => enemyDrops(e).includes(id) && g.isUnlocked(e.id));
  }

  /** A material's details: icon, name, flavour, how many you hold and have ever gained, and who drops it. */
  private openMaterialDetail(id: MaterialId): void {
    const g = this.game;
    const m = materialDef(id);
    this.showSheet(`<span class="mat-title">${gemHtml(id, 'big')}${m.name}</span>`, (body, close) => {
      body.innerHTML = `${m.unboundOf ? `<p><span class="ub-tag">${txt('app.openMaterialDetail.unbound')}</span> ${txt('app.openMaterialDetail.droppedInUnboundAreas')}</p>` : ''}<p class="gear-now">${m.desc}</p>
        <div class="hd-stats mat-stats"><div><b>${fmt(g.state.materials[id])}</b>${txt('app.openMaterialDetail.youHave')}</div><div><b>${fmt(g.state.stats.matGained[id] ?? 0)}</b>${txt('app.openMaterialDetail.gainedInTotal')}</div></div>
        <p class="droppers-title">${txt('app.openMaterialDetail.droppedBy')}</p>
        <div class="droppers"></div>`;
      const list = $('.droppers', body);
      for (const e of ENEMIES.filter((x) => enemyDrops(x).includes(unboundBase(id) as MaterialId))) {
        const seen = g.isAreaUnlocked(e.area);
        const b = el('button', `dropper${seen ? '' : ' unknown'}`) as HTMLButtonElement;
        b.innerHTML = `<canvas class="portrait"></canvas><span><b>${seen ? e.name : '???'}</b><small>${seen ? `${areaDef(e.area).name}${g.isUnlocked(e.id) ? '' : txt('app.openMaterialDetail.locked')}` : txt('app.openMaterialDetail.somewhereFurtherOn')}</small></span>`;
        b.disabled = !seen;
        if (seen) {
          queuePortrait($<HTMLCanvasElement>('canvas', b), e.id);
          b.addEventListener('click', () => {
            close();
            this.openMonsterDetail(e.id);
          });
        }
        list.appendChild(b);
      }
    });
  }

  /** Every crafted piece and Upgrade, narrowed by the Filter sheet; tap one for details. */
  private buildGearList(pane: HTMLElement): void {
    const g = this.game;
    this.gearListOpen = true;
    const invTitle = sectionTitle(txt('app.buildGearList.equipment'));
    // Tapping the title switches between every piece and just what's worn (under a bar for each Hunter).
    invTitle.classList.add('inv-switch');
    invTitle.setAttribute('role', 'button');
    invTitle.addEventListener('click', () => {
      this.invEquipped = !this.invEquipped;
      this.refresh();
    });
    const titleRow = this.filterTitle(invTitle, 'equipment');
    pane.appendChild(titleRow);
    const bar = el('div', 'filter-bar');
    const modifyOpen = g.modifyOpen;
    bar.innerHTML = '<div class="filter-chips"></div>';
    // Modify (once Kargesh or Marceline joins) and Auto Salvage: small square buttons in the title's corner, beside Filter.
    const cornerBtn = (cls: string, icon: string, name: string) => {
      const b = el('button', `filter-btn filter-corner ${cls}`, icon) as HTMLButtonElement;
      b.title = name;
      b.setAttribute('aria-label', name);
      titleRow.insertBefore(b, invFilterBtn(titleRow));
      return b;
    };
    const modBtn = modifyOpen ? cornerBtn('mod-btn', '🛠️', txt('app.buildGearList.modify')) : null;
    modBtn?.addEventListener('click', () => {
      this.modifyMode = !this.modifyMode;
      this.refresh();
    });
    if (!modifyOpen) this.modifyMode = false;
    if (!g.autoSalvageOpen) this.leaveSalvage();
    // Salvage: tap for the menu (Mass Salvage and Auto Salvage), hold to go straight into Mass Salvage.
    const asBtn = g.autoSalvageOpen ? cornerBtn('as-btn', '♻️', txt('app.buildGearList.salvage')) : null;
    if (asBtn) {
      asBtn.addEventListener('click', () => {
        if (this.heldFor === asBtn) return void (this.heldFor = null);
        this.openSalvage();
      });
      this.longPress(asBtn, () => this.enterSalvage());
      // Lit while picking, or while any rarity is set to salvage.
      this.refreshers.push(() => asBtn.classList.toggle('on', this.salvageMode || g.state.settings.autoSalvage.length > 0));
    }
    pane.appendChild(bar);
    const inv = el('div', 'inventory');
    pane.appendChild(inv);
    // Mass Salvage's bar, held to the bottom of the list while picking: how many are picked, Cancel and Salvage.
    const svBar = el('div', 'sv-bar hidden');
    svBar.innerHTML = `<span class="sv-count"></span><button class="secondary sv-cancel">${txt('app.buildGearList.cancel')}</button><button class="buy danger-btn sv-go">${txt('app.buildGearList.salvage')}</button>`;
    pane.appendChild(svBar);
    const drawSvBar = () => {
      const n = this.salvagePick.size;
      $('.sv-count', svBar).textContent = n ? `${txt('app.drawSvBar.piecePicked', { n, s: n === 1 ? '' : 's' })}` : txt('app.drawSvBar.tapItemsToPick');
      $<HTMLButtonElement>('.sv-go', svBar).disabled = !n;
    };
    $('.sv-cancel', svBar).addEventListener('click', () => {
      this.leaveSalvage();
      this.refresh();
    });
    $('.sv-go', svBar).addEventListener('click', () => this.confirmMassSalvage());
    let invKey: string | null = null;
    let invPager: IntersectionObserver | null = null;
    // How many tiles the list has drawn (more as you scroll).
    let invDrawn = 0;
    // The newest piece the list was drawn with (loot after it waits while you're scrolled on).
    let invUpTo = 0;
    this.refreshers.push(() => {
      const f = this.invFilter;
      const lv = LEVEL_FILTERS.find((l) => l.id === f.level)!;
      const salvaging = this.salvageMode;
      const refining = !salvaging && this.modifyMode && modifyOpen;
      modBtn?.classList.toggle('on', refining);
      svBar.classList.toggle('hidden', !salvaging);
      const rank = (it: GearItem) => RARITY_ORDER.indexOf(gearDef(it.base).rarity);
      // Scrolled on past the first page? Then loot that has dropped since the list was drawn stays out of it (it's in
      // the inventory, and in the count above) until the list is next drawn afresh: a new filter or view, or opening
      // the tab again. Redrawing hundreds of tiles for every drop is what slowed a late game down.
      const view = [JSON.stringify(f), refining, this.invEquipped && !refining && !salvaging, salvaging].join('/');
      const scrolledOn = invKey !== null && invKey.startsWith(view + '/') && invDrawn > INV_FIRST;
      const upTo = scrolledOn ? invUpTo : Infinity;
      const gear = g.state.inventory
        .filter((it) => {
          if (it.uid > upTo) return false;
          if (refining && !g.modifiable(it.uid)) return false;
          return gearMatches(pieceDef(it), f) && it.stars >= lv.min && it.stars <= lv.max;
        })
        // Rarest first; within a rarity, newest first.
        .sort((a, b) => rank(b) - rank(a) || b.uid - a.uid);
      // Upgrades have no rarity, damage type or gear bonus, so those filters hide them.
      const upgrades =
        !refining && !salvaging && (f.type === 'all' || f.type === 'upgrades') && f.rarity === 'any' && f.dtype === 'any' && f.bonus === 'any'
          ? ITEMS.filter((it) => g.state.items[it.id] > 0 && g.state.items[it.id] >= lv.min && g.state.items[it.id] <= lv.max)
          : [];
      // Who wears what, looked up once rather than per piece (this runs every refresh).
      const wornBy = new Map<number, Wearer>();
      for (const [w, uids] of Object.entries(g.state.equipment) as [Wearer, Array<number | null>][]) for (const u of uids.slice(0, g.slotsOf(w).length)) if (u !== null) wornBy.set(u, w);
      const equippedView = this.invEquipped && !refining && !salvaging;
      // Picks that are gone (salvaged, or taken by Auto Salvage) or now worn drop out.
      if (salvaging) for (const uid of [...this.salvagePick]) if (!g.gearItem(uid) || wornBy.has(uid)) this.salvagePick.delete(uid);
      if (salvaging) drawSvBar();
      // Which pieces you could upgrade now (gold and materials both in hand), worked out once per kind and stars.
      const affordMemo = new Map<string, boolean>();
      const affordable = (it: GearItem) => {
        const key = `${it.base}:${it.stars}`;
        let v = affordMemo.get(key);
        if (v === undefined) affordMemo.set(key, (v = g.canUpgradeGear(it.uid)));
        return v;
      };
      const total = g.state.inventory.length + ITEMS.filter((it) => g.state.items[it.id] > 0).length;
      const shown = gear.length + upgrades.length;
      const on = filtering(f);
      // The Equipped view: everyone who can wear gear (you, then your recruits), each with what they wear, in slot
      // order (the filters still narrow it).
      const wearers: Wearer[] = ['main', ...HUNTERS.filter((h) => g.state.hunters[h.id].recruited).map((h) => h.id)];
      const byUid = new Map(gear.map((it) => [it.uid, it]));
      const worn = wearers.map((w) => ({ w, items: (g.state.equipment[w] ?? []).slice(0, g.slotsOf(w).length).flatMap((u) => (u !== null && byUid.has(u) ? [byUid.get(u)!] : [])) }));
      const wornCount = worn.reduce((a, x) => a + x.items.length, 0);
      // The title (with the count) follows every piece, drawn or not.
      invTitle.classList.toggle('on', equippedView);
      invTitle.innerHTML = salvaging
        ? `<span>${txt('app.buildGearList.massSalvage')}</span><span>${txt('app.buildGearList.tapToPick')}</span>`
        : refining
        ? `<span>${txt('app.buildGearList.itemWithModificationSlots', { shown, s: shown === 1 ? '' : 's' })}</span>`
        : equippedView
          ? `<span>${txt('app.buildGearList.equipped')}</span><span>${txt('ui.buildGearList.item', { wornCount, s: wornCount === 1 ? '' : 's' })}</span>`
          : `<span>${txt('app.buildGearList.equipment2')}</span><span>${txt('ui.buildGearList.item2', { on: on ? `${txt('app.buildGearList.of', { shown, total })}` : total, s: total === 1 ? '' : 's' })}</span>`;
      invFilterBtn(pane).classList.toggle('on', on);
      const gearTile = (it: GearItem, stack: GearItem[] = [it]): HTMLElement => {
        const gd = pieceDef(it);
        const worn = wornBy.has(it.uid) ? { who: wornBy.get(it.uid)! } : null;
        const tile = el('button', `inv-tile rar${gd.unboundOf ? ' ubg' : ''}`) as HTMLButtonElement;
        tile.style.setProperty('--rc', gearColor(gd.id));
        const slots = g.modSlots(it.uid);
        tile.innerHTML = `<i>${gearIcon(gd)}</i><span>${gd.name}</span><small class="stars">${starsHtml(it.stars)}</small>${worn ? `<em>${wearerIcon(worn.who)}</em>` : ''}${it.attuned ? `<b class="attuned-mark" title="${esc(txt('app.attune.tag', { type: DAMAGE_TYPES[it.attuned].name }))}">${dtIcon(it.attuned)}</b>` : ''}${slots.length ? `<b class="mod-pips" title="${txt('app.gearTile.modifiers')}">${slots.map((m) => `<i class="mp ${m ? (modPerfect(m) ? 'perfect' : 'full') : 'empty'}"><i></i></i>`).join('')}</b>` : ''}${stack.length > 1 ? `<b class="stack-n">×${stack.length}</b>` : ''}${affordable(it) ? `<b class="can-up" title="${txt('app.gearTile.canUpgrade')}"></b>` : ''}${stack.some((x) => this.newGear(x.uid)) ? '<span class="alert-mark white tile-new"></span>' : ''}`;
        if (salvaging) {
          // Worn gear can't be salvaged; a stack is picked (and salvaged) whole.
          tile.classList.toggle('sv-worn', !!worn);
          tile.classList.toggle('sv-on', stack.every((x) => this.salvagePick.has(x.uid)));
          tile.insertAdjacentHTML('beforeend', `<b class="sv-check"><img class="sv-tick" src="${pixelTick(getComputedStyle(this.panel).fontFamily)}" alt="✓"></b>`);
          tile.addEventListener('click', () => {
            if (worn) return void this.toast(txt('app.gearTile.wornUnequipItTo'));
            const on = !tile.classList.contains('sv-on');
            for (const x of stack) on ? this.salvagePick.add(x.uid) : this.salvagePick.delete(x.uid);
            tile.classList.toggle('sv-on', on);
            drawSvBar();
          });
          return tile;
        }
        tile.addEventListener('click', () => {
          if (this.heldFor === tile) return void (this.heldFor = null);
          // Opening a new piece's card is looking at it: its "!" (and the tab's, once none are left) goes now.
          const fresh = stack.filter((x) => this.newGear(x.uid)).map((x) => x.uid);
          if (fresh.length) {
            g.state.seen.gearOpened.push(...fresh);
            this.refresh();
          }
          if (refining) this.openModify(it.uid);
          else this.openGearDetail(it.uid);
        });
        // Holding a worn piece opens its wearer's slot picker: what they have on, and your gear to swap in.
        if (worn)
          this.longPress(tile, () => {
            const at = g.wearerOf(it.uid);
            if (at) this.openSlotPicker(at.who, at.slot);
          });
        return tile;
      };
      const tileKey = (it: GearItem, stack: GearItem[]) =>
        `${it.uid}:${stack.length}:${it.stars}:${it.attuned ?? ''}:${wornBy.get(it.uid) ?? ''}:${it.mods ? it.mods.filter(Boolean).length : 0}:${affordable(it) ? 1 : 0}:${stack.some((x) => this.newGear(x.uid)) ? 1 : 0}`;
      // Identical spare pieces share one tile with a count: the same gear at the same stars, unworn and untouched (no
      // modifiers, no roll waiting, no free roll). Equipping, upgrading or modifying one moves it out of its stack
      // (into the stack for its new stars, if it's still untouched). A stack keeps the spot it first took (where its
      // newest piece was then), so more of the same piece joining it doesn't send it jumping to the front.
      let stacks: GearItem[][] = [];
      const stackOf = new Map<string, GearItem[]>();
      const keyOf = new Map<GearItem[], string>();
      for (const it of gear) {
        const plain = !wornBy.has(it.uid) && !it.pending && !it.freeRoll && !it.attuned && !(it.mods ?? []).some(Boolean);
        const key = plain ? `${it.base}:${it.stars}` : null;
        const st = key ? stackOf.get(key) : undefined;
        if (st) st.push(it);
        else {
          stacks.push([it]);
          if (key) {
            stackOf.set(key, stacks[stacks.length - 1]);
            keyOf.set(stacks[stacks.length - 1], key);
          }
        }
      }
      const anchors = new Map<string, number>();
      const anchorOf = (st: GearItem[]): number => {
        const key = keyOf.get(st);
        if (!key) return st[0].uid;
        const a = this.stackAnchors.get(key) ?? st[0].uid;
        anchors.set(key, a);
        return a;
      };
      stacks = stacks.map((st) => ({ st, a: anchorOf(st) })).sort((x, y) => rank(y.st[0]) - rank(x.st[0]) || y.a - x.a).map((x) => x.st);
      // Only stacks still standing keep their spot (one that's gone starts afresh if it comes back); those just hidden
      // by a filter keep theirs too.
      for (const it of g.state.inventory) {
        const key = `${it.base}:${it.stars}`;
        const a = this.stackAnchors.get(key);
        if (a !== undefined && !anchors.has(key) && !wornBy.has(it.uid) && !it.pending && !it.freeRoll && !it.attuned && !(it.mods ?? []).some(Boolean)) anchors.set(key, a);
      }
      this.stackAnchors = anchors;
      const makers: Array<() => HTMLElement> = equippedView
        ? worn
            .filter((x) => x.items.length)
            .flatMap((x) => [
              () => {
                const head = sectionTitle(`${wearerName(x.w)}`);
                head.classList.add('inv-wearer');
                head.insertAdjacentHTML('beforeend', `<span>${txt('ui.buildGearList.item3', { v: x.items.length, s: x.items.length === 1 ? '' : 's' })}</span>`);
                return head;
              },
              ...x.items.map((it) => () => gearTile(it)),
            ])
        : [
            ...stacks.map((st) => () => gearTile(st[0], st)),
            ...upgrades.map((it) => () => {
              const tile = el('button', 'inv-tile upgrade rar') as HTMLButtonElement;
              tile.style.setProperty('--rc', RARITIES[it.rarity].color);
              tile.innerHTML = `<i>${upgradeIcon(it)}</i><span>${it.name}</span><small class="stars">${it.once ? txt('app.buildGearList.crafted') : starsHtml(g.state.items[it.id])}</small><em>⛺</em>`;
              tile.addEventListener('click', () => this.openUpgradeDetail(it));
              return tile;
            }),
          ];
      // What each tile shows, for the tiles that are drawn (or would be): the list is redrawn only when one of those
      // changes. Loot that lands further down (a late game holds thousands of pieces) only changes the count above.
      const keyed: Array<() => string> = equippedView
        ? worn.filter((x) => x.items.length).flatMap((x) => [() => `${x.w}:${x.items.length}`, ...x.items.map((it) => () => tileKey(it, [it]))])
        : [...stacks.map((st) => () => tileKey(st[0], st)), ...upgrades.map((it) => () => `${it.id}:${g.state.items[it.id]}`)];
      const keyFor = (n: number) => [view, total > 0, shown > 0, keyed.slice(0, n).map((kf) => kf()).join('|'), keyed.length > n].join('/');
      const sameView = invKey !== null && invKey.startsWith(view + '/');
      const limit = Math.max(INV_FIRST, sameView ? invDrawn : 0);
      const k = keyFor(limit);
      if (k === invKey) return;
      // The same list with a piece more or less (loot, salvage): keep the scroll and draw as far as before, so
      // the list doesn't jump back to the top. A new filter or view starts from the top.
      const keepTop = sameView ? this.panel.scrollTop : 0;
      invKey = k;
      invUpTo = scrolledOn ? invUpTo : g.state.nextGearUid - 1;
      filterChips($('.filter-chips', bar), f, () => {
        this.invFilter = { ...NO_FILTER, type: this.invFilter.type };
        this.refresh();
      });
      inv.innerHTML = '';
      if (equippedView && !wornCount) inv.innerHTML = `<p class="empty-inv">${on ? txt('app.buildGearList.noWornGearMatches') : txt('app.buildGearList.nothingEquippedYetEquip')}</p>`;
      else if (!total) inv.innerHTML = `<p class="empty-inv">${txt('app.buildGearList.emptyCraftEquipmentIn')}</p>`;
      else if (!shown)
        inv.innerHTML = refining
          ? `<p class="empty-inv">${txt('app.buildGearList.nothingToModifyYet')}</p>`
          : `<p class="empty-inv">${txt('app.buildGearList.nothingMatchesTheseFilters')}</p>`;
      // Late games hold thousands of pieces: draw a page of tiles now and the next page as you scroll near the
      // end, so opening the tab never builds them all at once.
      invPager?.disconnect();
      let next = 0;
      const sentinel = el('div', 'inv-more');
      const page = () => {
        const frag = document.createDocumentFragment();
        for (const end = Math.min(makers.length, next + INV_PAGE); next < end; next++) frag.appendChild(makers[next]());
        inv.insertBefore(frag, sentinel);
        invDrawn = next;
        if (next >= makers.length) {
          invPager?.disconnect();
          sentinel.remove();
        }
      };
      inv.appendChild(sentinel);
      while (next < makers.length && next < limit) page();
      if (keepTop) this.panel.scrollTop = keepTop;
      if (next < makers.length) {
        const pager = new IntersectionObserver(
          (es) => {
            if (!es.some((e) => e.isIntersecting)) return;
            page();
            // What's drawn now is what the next refresh compares against (so scrolling doesn't redraw the list).
            invKey = keyFor(invDrawn);
            // Still in range after a page (a short page, or scrolled right to the end)? Observing it afresh
            // reports it again, so the next page follows.
            if (next < makers.length) {
              pager.unobserve(sentinel);
              pager.observe(sentinel);
            }
          },
          { root: this.panel, rootMargin: '600px 0px' },
        );
        invPager = pager;
        pager.observe(sentinel);
      }
    });
  }

  /**
   * The Equipment (or Crafting) filters: a Type cycler, Rarity, Damage type, Bonuses (a stat the piece raises) and,
   * for crafted gear, Level. Changes apply as you tap.
   */
  /**
   * A pane's title with its Filter button in the corner. Tapping Filter swaps the title for the Type selector
   * (the one at the top of the Filter page: All, Melee, Ranged...) and back; holding it opens the full Filter page.
   */
  private filterTitle(title: HTMLElement, which: 'equipment' | 'crafting'): HTMLElement {
    const get = () => (which === 'crafting' ? this.craftFilter : this.invFilter);
    const put = (f: InvFilter) => {
      if (which === 'crafting') this.craftFilter = f;
      else this.invFilter = f;
    };
    const row = titleWithFilter(title, () => {});
    const btn = invFilterBtn(row);
    const cycler = el('div', 'type-cycler quick-type');
    cycler.innerHTML = `<button data-step="-1" aria-label="${txt('app.filterTitle.previousType')}">‹</button><button class="cyc-cur" data-step="1"></button><button data-step="1" aria-label="${txt('app.filterTitle.nextType')}">›</button>`;
    row.insertBefore(cycler, title);
    cycler.querySelectorAll<HTMLButtonElement>('button').forEach((b) =>
      b.addEventListener('click', () => {
        const i = INV_TYPES.findIndex((x) => x.id === get().type);
        put({ ...get(), type: INV_TYPES[(i + Number(b.dataset.step) + INV_TYPES.length) % INV_TYPES.length].id });
        this.refresh();
      }),
    );
    // Tap: the Type selector in and out. Hold: the full Filter page (its release isn't also a tap).
    let timer = 0;
    let held = false;
    const cancel = () => {
      clearTimeout(timer);
      timer = 0;
    };
    btn.addEventListener('pointerdown', () => {
      held = false;
      cancel();
      timer = window.setTimeout(() => {
        timer = 0;
        held = true;
        buzz();
        this.openInvFilter(which);
      }, MENU_HOLD_MS);
    });
    for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) btn.addEventListener(ev, cancel);
    btn.addEventListener('contextmenu', (e) => e.preventDefault());
    btn.addEventListener('click', () => {
      if (held) return void (held = false);
      this.quickType[which] = !this.quickType[which];
      // Closing the Type selector puts the type back to All (what it shows once it's tucked away).
      if (!this.quickType[which] && get().type !== 'all') put({ ...get(), type: 'all' });
      this.refresh();
    });
    this.refreshers.push(() => {
      const on = this.quickType[which];
      row.classList.toggle('quick-on', on);
      btn.classList.toggle('active', on);
      const t = INV_TYPES.find((x) => x.id === get().type)!;
      setHtml($('.cyc-cur', cycler), `${t.icon} ${t.name}`);
    });
    return row;
  }

  private openInvFilter(which: 'equipment' | 'crafting' = 'equipment'): void {
    const get = () => (which === 'crafting' ? this.craftFilter : this.invFilter);
    const put = (f: InvFilter) => {
      if (which === 'crafting') this.craftFilter = f;
      else this.invFilter = f;
    };
    this.showSheet(txt('app.openInvFilter.filter'), (body, close) => {
      const draw = () => {
        const f = get();
        const t = INV_TYPES.find((x) => x.id === f.type)!;
        body.innerHTML = `
          <div class="filter-label">${txt('app.draw.type')}</div>
          <div class="type-cycler"><button data-step="-1" aria-label="${txt('app.draw.previousType')}">‹</button><button class="cyc-cur" data-step="1">${t.icon} ${t.name}</button><button data-step="1" aria-label="${txt('app.draw.nextType')}">›</button></div>
          <div class="filter-label">${txt('app.draw.rarity')}</div>
          <div class="filter-options rarity-options">
            <button data-rarity="any" class="${f.rarity === 'any' ? 'on' : ''}">${txt('app.draw.any')}</button>
            ${(Object.keys(RARITIES) as Rarity[])
              .map((r) => `<button data-rarity="${r}" class="${f.rarity === r ? 'on' : ''}" style="--rc:${RARITIES[r].color}">${RARITIES[r].name}</button>`)
              .join('')}
          </div>
          <div class="filter-label">${txt('app.draw.damageType')}</div>
          <div class="filter-options">
            <button data-dtype="any" class="${f.dtype === 'any' ? 'on' : ''}">${txt('app.draw.any')}</button>
            ${(Object.keys(DAMAGE_TYPES) as DamageType[])
              .map((t) => `<button data-dtype="${t}" class="${f.dtype === t ? 'on' : ''}">${dtIcon(t)} ${DAMAGE_TYPES[t].name}</button>`)
              .join('')}
            <button data-dtype="special" class="${f.dtype === 'special' ? 'on' : ''}">${specialIcon()} ${SPECIAL_TYPE.name}</button>
          </div>
          <div class="filter-label">${txt('app.draw.bonuses')}</div>
          <div class="filter-options">
            <button data-bonus="any" class="${f.bonus === 'any' ? 'on' : ''}">${txt('app.draw.any')}</button>
            ${BONUS_FILTERS.map((b) => `<button data-bonus="${b.id}" class="${f.bonus === b.id ? 'on' : ''}">${tagIconHtml(BONUS_TAG_ICONS[b.id])} ${b.name}</button>`).join('')}
          </div>
          ${which === 'equipment'
              ? `<div class="filter-label">${txt('app.draw.stars')}</div>
          <div class="filter-options">
            ${LEVEL_FILTERS.map((l) => `<button data-level="${l.id}" class="${f.level === l.id ? 'on' : ''}">${starLabel(l.name)}</button>`).join('')}
          </div>`
              : ''}
          <button class="secondary filter-reset">${txt('app.draw.clearFilters')}</button>`;
        const set = (next: Partial<InvFilter>) => {
          put({ ...get(), ...next });
          this.refresh();
          draw();
        };
        body.querySelectorAll<HTMLButtonElement>('.type-cycler button').forEach((b) =>
          b.addEventListener('click', () => {
            const i = INV_TYPES.findIndex((x) => x.id === get().type);
            set({ type: INV_TYPES[(i + Number(b.dataset.step) + INV_TYPES.length) % INV_TYPES.length].id });
          }),
        );
        body.querySelectorAll<HTMLButtonElement>('[data-rarity]').forEach((b) => b.addEventListener('click', () => set({ rarity: b.dataset.rarity as Rarity | 'any' })));
        body.querySelectorAll<HTMLButtonElement>('[data-dtype]').forEach((b) => b.addEventListener('click', () => set({ dtype: b.dataset.dtype as DamageType | 'any' })));
        body.querySelectorAll<HTMLButtonElement>('[data-level]').forEach((b) => b.addEventListener('click', () => set({ level: b.dataset.level as LevelFilter })));
        body.querySelectorAll<HTMLButtonElement>('[data-bonus]').forEach((b) => b.addEventListener('click', () => set({ bonus: b.dataset.bonus as GearStat | 'any' })));
        $('.filter-reset', body).addEventListener('click', () => {
          set({ ...NO_FILTER });
          close();
        });
      };
      draw();
    });
  }

  // ---- Totems ----

  /** A Totem's button, by its state (see paintTotemButton): takes it down, raises it, or opens the Guardian Challenge that charges it. */
  private useTotem(area: AreaId): void {
    const g = this.game;
    const up = g.totemUp(area);
    if (!up && !g.totemCharge(area)) return this.openEventDetail(eventDef(`guardian-${area}`));
    if (!(up ? g.takeDownTotem() : g.raiseTotem(area))) return;
    sfx('craft');
    this.toast(txt(up ? 'toast.totem.down' : 'toast.totem.raised', { totem: g.totemOf(area)!.name }));
    this.hooks.save();
    this.refresh();
  }

  private paintTotemButton(btn: HTMLButtonElement, area: AreaId): void {
    const g = this.game;
    const up = g.totemUp(area);
    const charge = up || !g.totemCharge(area);
    setText(btn, txt(up ? 'app.totem.takeDown' : charge ? 'app.totem.charge' : 'app.totem.raise'));
    btn.disabled = up ? !g.canTakeDownTotem : !charge && !g.canRaiseTotem(area);
  }

  /** What an area's Totem is doing, or what raising it would do, and the charge it has left. */
  private totemLine(area: AreaId): string {
    const g = this.game;
    if (!g.ownsTotem(area)) return txt('app.totem.notCrafted');
    const up = g.totemUp(area);
    const left = g.totemCharge(area);
    const other = up ? undefined : g.state.totem?.area;
    const newest = `<b>${g.areaStats(g.totemTop(area)).name}</b>`;
    const say = !left
      ? txt('app.totem.empty', { guardian: guardianName(area), hours: TOTEM_WIN_SEC / 3600 })
      : area === g.totemTop(area)
        ? txt('app.totem.newest')
        : up
          ? txt('app.totem.standing', { area: newest })
          : !g.canRaiseTotem(area)
            ? txt('app.totem.busy')
            : `${txt('app.totem.ready', { area: newest })}${other ? ` ${txt('app.totem.swap', { totem: g.totemOf(other)!.name })}` : ''}`;
    // How much tougher and richer it makes them (a boost of a few percent isn't worth a number).
    const b = g.totemBoost(area);
    const boost = [b.hp >= 1.05 && txt('app.totem.health', { v: fmt(b.hp) }), b.gold >= 1.05 && txt('app.totem.gold', { v: fmt(b.gold) })].filter(Boolean).join(' · ');
    const bar = `<span class="totem-charge"><i style="width:${(left / TOTEM_MAX_SEC) * 100}%"></i><b>${txt('app.totem.chargeLeft', { time: left > 0 ? fmtTime(left) : '0' })}</b></span>`;
    return `${boost ? `<b class="totem-boost">${boost}</b><br>` : ''}${say}${bar}`;
  }

  /**
   * An area's Totem: its icon, what it does and its button. In the Areas tab only once it's crafted; in the area's
   * full view also from when its recipe shows (the button then opens the recipe).
   */
  private totemRow(area: AreaId, full: boolean): HTMLElement {
    const g = this.game;
    const it = g.totemOf(area);
    const row = el('div', 'row totem-row hidden');
    if (!it) return row; // the Void Rift has none
    row.innerHTML = `<div class="icon">${upgradeIcon(it)}</div><div class="info"><div class="name">${itemName(it)}</div><div class="sub"></div></div><div class="totem-btns"><button class="buy use"></button><button class="buy secondary-btn charge">${txt('app.totem.charge')}</button></div>`;
    const btn = $<HTMLButtonElement>('.use', row);
    btn.addEventListener('click', () => (g.ownsTotem(area) ? this.useTotem(area) : this.openUpgradeDetail(it)));
    const charge = $<HTMLButtonElement>('.charge', row);
    charge.addEventListener('click', () => this.openEventDetail(eventDef(`guardian-${area}`)));
    this.refreshers.push(() => {
      const owned = g.ownsTotem(area);
      const left = g.totemCharge(area);
      row.classList.toggle('hidden', !owned && !(full && g.itemOffered(it.id) && this.upgradeShown(it.id)));
      row.classList.toggle('up', g.totemUp(area));
      row.classList.toggle('uncrafted', !owned);
      // Topping it up, once the main button is busy with raising it or taking it down.
      charge.classList.toggle('hidden', !owned || !left || left > TOTEM_MAX_SEC - 60);
      setHtml($('.sub', row), this.totemLine(area));
      if (owned) return this.paintTotemButton(btn, area);
      setText(btn, txt('app.totem.recipe'));
      btn.disabled = false;
    });
    return row;
  }

  /** An Upgrade's current and next effect, with a button to upgrade it. */
  private openUpgradeDetail(it: ItemDef): void {
    const g = this.game;
    this.showSheet(`${upgradeIcon(it)} ${itemName(it)}`, (body, close) => {
      const lv = g.state.items[it.id];
      const maxed = lv >= itemMaxStars(it);
      const owned = it.once ? (lv ? txt('app.openUpgradeDetail.crafted') : txt('app.openUpgradeDetail.notCraftedYet')) : `<span class="stars">${starsHtml(lv)}</span>`;
      body.innerHTML = `<p class="gear-now"><b class="rarity-tag" style="--rc:${RARITIES[it.rarity].color}">${RARITIES[it.rarity].name}</b> ${txt('app.openUpgradeDetail.upgrade', { v: upgradeReach(it), owned })}</p>${it.flavor ? `<p class="fc-flavor">${it.flavor}</p>` : ''}<p><b>${it.describe(itemLevel(it, it.once ? 1 : lv))}</b>${maxed || it.once ? '' : ` → ${it.describe(itemLevel(it, lv + 1))}`}</p>${maxed ? '' : `<div class="fc-label">${lv ? txt('app.openUpgradeDetail.upgradeCost') : txt('app.openUpgradeDetail.recipe')}</div><div class="fc-cost">${recipeHtml(g, g.itemCostNow(it.id))}</div>`}${maxed && it.raises ? `<div class="totem-line">${this.totemLine(it.raises)}</div>` : ''}`;
      const btn = el('button', 'buy', maxed ? (it.once ? txt('app.openUpgradeDetail.crafted') : txt('app.openUpgradeDetail.max')) : it.once || !lv ? txt('app.openUpgradeDetail.craft') : txt('app.openUpgradeDetail.upgrade2')) as HTMLButtonElement;
      btn.style.width = '100%';
      btn.disabled = !g.canCraft(it.id);
      const totem = maxed ? it.raises : undefined;
      if (totem) this.paintTotemButton(btn, totem);
      btn.addEventListener('click', () => {
        if (totem) {
          close();
          return this.useTotem(totem);
        }
        if (!g.craft(it.id)) return;
        sfx('craft');
        close();
        this.openUpgradeDetail(it);
      });
      body.appendChild(btn);
    });
  }

  /**
   * Crafting: every known recipe (the newest area's first, narrowed by its own Filter), then the Upgrades split into Available (still to craft or upgrade) and Completed (5★), as
   * 5-wide grids of icons (greyed out when you can't afford them); tap one for its card over the Battle Field.
   */
  private buildCrafting(pane: HTMLElement): void {
    const g = this.game;
    let tiles: Array<{ tile: HTMLElement; ready: () => boolean; badge: () => string }> = [];
    const craftTitle = sectionTitle(txt('app.buildCrafting.craftEquipment'));
    pane.appendChild(this.filterTitle(craftTitle, 'crafting'));
    const bar = el('div', 'filter-bar');
    bar.innerHTML = '<div class="filter-chips"></div>';
    pane.appendChild(bar);
    const gearGrid = el('div', 'craft-grid');
    pane.appendChild(gearGrid);
    const note = el('p', 'hd-note');
    pane.appendChild(note);
    // The newest recipes first: by when their materials come within reach, latest at the top.
    let gearKey = '';
    let holdOrderUntil = 0;
    const gearTiles = new Map<string, { gd: GearDef; tile: HTMLElement; mark: HTMLElement; ready: () => boolean; badge: () => string }>();
    this.refreshers.push(() => {
      for (const t of gearTiles.values()) t.mark.classList.toggle('hidden', !this.newRecipe(t.gd));
    });
    // The Time Release: first in the list while it's still to craft (and nothing narrows the list to gear).
    const timeItem = itemDef('timeRelease');
    const featured = () => {
      const f = this.craftFilter;
      return (f.type === 'all' || f.type === 'upgrades') && f.rarity === 'any' && f.dtype === 'any' && f.bonus === 'any' && g.itemOffered(timeItem.id) && this.upgradeShown(timeItem.id) && g.state.items[timeItem.id] < itemMaxStars(timeItem);
    };
    const timeTile = (() => {
      const tile = el('button', 'craft-tile rar featured-recipe') as HTMLButtonElement;
      tile.style.setProperty('--rc', RARITIES[timeItem.rarity].color);
      tile.innerHTML = `<i>${upgradeIcon(timeItem)}</i><em></em>`;
      tile.title = timeItem.name;
      tile.dataset.item = timeItem.id;
      tile.addEventListener('click', () => this.openCraftCard({ item: timeItem }));
      return { tile, ready: () => g.canCraft(timeItem.id), badge: () => '' };
    })();
    const buildGear = () => {
      const f = this.craftFilter;
      // An Unbound area's recipes are its Unbound copies (its original materials no longer drop there).
      const g = this.game;
      const unboundArea = (gd: GearDef) => g.isUnbound(AREAS[Math.min(AREAS.length, gearArea(gd)) - 1]?.id ?? 'forest');
      const known = [...GEAR, ...UNBOUND_GEAR].filter((x) => !x.starter && this.gearKnown(x) && (x.unboundOf ? true : !unboundArea(x)));
      // New recipes (marked !) first until they're opened; then the rest newest first, by when their materials come
      // within reach (the last of them), rarest first among recipes unlocked together.
      const rank = (gd: GearDef) => RARITY_ORDER.indexOf(gd.rarity);
      const isNew = new Set(known.filter((gd) => this.newRecipe(gd)).map((gd) => gd.id));
      const list = known
        .filter((gd) => gearMatches(gd, f) && f.type !== 'upgrades')
        .sort((a, b) => Number(isNew.has(b.id)) - Number(isNew.has(a.id)) || Number(!!b.unboundOf) - Number(!!a.unboundOf) || recipeOrder(b) - recipeOrder(a) || rank(b) - rank(a));
      const key = JSON.stringify(f) + (featured() ? 'T' : '') + list.map((gd) => gd.id + (isNew.has(gd.id) ? '!' : '')).join(',');
      if (key === gearKey || performance.now() < holdOrderUntil) return;
      gearKey = key;
      const on = filtering(f);
      craftTitle.innerHTML = `<span>${txt('app.buildGear.craftEquipment')}</span><span>${txt('ui.buildGear.recipe', { on: on ? `${txt('app.buildGear.of', { v: list.length, v2: known.length })}` : known.length, s: known.length === 1 ? '' : 's' })}</span>`;
      invFilterBtn(pane).classList.toggle('on', on);
      filterChips($('.filter-chips', bar), f, () => {
        this.craftFilter = { ...NO_FILTER, type: this.craftFilter.type };
        this.refresh();
      });
      // The tiles are kept per recipe and only moved into the new order: rebuilding them all (as tapping a new
      // recipe reorders the list) stalled a frame while its card opened.
      tiles = [];
      const order: HTMLElement[] = [];
      // The Time Release, while it's still to craft, comes before everything (new recipes too).
      if (featured()) {
        order.push(timeTile.tile);
        tiles.push(timeTile);
      }
      for (const gd of list) {
        let t = gearTiles.get(gd.id);
        if (!t) {
          const tile = el('button', `craft-tile rar${gd.unboundOf ? ' ubg' : ''}`) as HTMLButtonElement;
          tile.style.setProperty('--rc', gearColor(gd.id));
          tile.innerHTML = `<i>${gearIcon(gd)}</i><em></em><span class="alert-mark white tile-new hidden"></span>`;
          tile.title = gd.name;
          tile.addEventListener('click', () => {
            this.markSeen('recipes', gd.id);
            // The list moves this recipe out of the new ones a moment later, once its card is open.
            holdOrderUntil = performance.now() + 450;
            this.openCraftCard({ gear: gd });
            this.refresh();
          });
          t = { gd, tile, mark: $('.tile-new', tile), ready: () => g.canCraftGear(gd.id), badge: () => String(g.state.inventory.filter((it) => it.base === gd.id).length || '') };
          gearTiles.set(gd.id, t);
        }
        order.push(t.tile);
        tiles.push(t);
      }
      const keep = new Set<Element>(order);
      for (const c of [...gearGrid.children]) if (!keep.has(c)) c.remove();
      order.forEach((tile, i) => {
        if (gearGrid.children[i] !== tile) gearGrid.insertBefore(tile, gearGrid.children[i] ?? null);
      });
      if (!list.length && known.length && !order.length) gearGrid.innerHTML = `<p class="empty-inv">${txt('app.buildGear.noRecipesMatchThese')}</p>`;
      const lockedGear = GEAR.filter((gd) => !gd.starter && !this.gearKnown(gd)).length;
      note.textContent = lockedGear ? `${txt('app.buildGear.moreRecipesShowUp', { lockedGear })}` : '';
      note.classList.toggle('hidden', !lockedGear);
    };

    // Upgrades move from Available to Completed at 5★, so this section is rebuilt when that changes.
    const upgrades = el('div');
    pane.appendChild(upgrades);
    let upTiles: typeof tiles = [];
    let crafted = '';
    const buildUpgrades = () => {
      upgrades.innerHTML = '';
      upTiles = [];
      const attune = ATTUNEMENTS.filter((a) => g.attunementKnown(a.attunes));
      // Upgrades have no rarity, damage type or gear bonus: those filters (or a gear type) hide them.
      const f = this.craftFilter;
      if (!((f.type === 'all' || f.type === 'upgrades') && f.rarity === 'any' && f.dtype === 'any' && f.bonus === 'any')) return;
      for (const [title, list] of [
        [txt('app.buildUpgrades.availableUpgrades'), ITEMS.filter((it) => g.state.items[it.id] < itemMaxStars(it) && g.itemOffered(it.id) && this.upgradeShown(it.id) && !(it.id === timeItem.id && featured()))],
        [txt('app.buildUpgrades.completedUpgrades'), ITEMS.filter((it) => g.state.items[it.id] >= itemMaxStars(it))],
      ] as const) {
        // (Attunements are always there to craft: as many as you like, each used up on a weapon.)
        const first = title === txt('app.buildUpgrades.availableUpgrades') ? attune : [];
        if (!list.length && !first.length) continue;
        upgrades.appendChild(sectionTitle(title));
        const grid = el('div', 'craft-grid');
        upgrades.appendChild(grid);
        for (const a of first) {
          const tile = el('button', 'craft-tile rar') as HTMLButtonElement;
          tile.style.setProperty('--rc', RARITIES[a.rarity].color);
          tile.innerHTML = `<i>${upgradeIcon(a)}</i><em></em>`;
          tile.title = a.name;
          tile.addEventListener('click', () => this.openCraftCard({ attune: a }));
          grid.appendChild(tile);
          upTiles.push({
            tile,
            ready: () => (elementFrame(tile, g.unharnessed(a.attunes) ? [a.attunes] : []), g.canCraftAttunement(a.attunes)),
            badge: () => (g.attunementsHeld(a.attunes) ? `×${g.attunementsHeld(a.attunes)}` : ''),
          });
        }
        for (const it of list) {
          const tile = el('button', `craft-tile rar${it.unboundOf ? ' ubg' : ''}`) as HTMLButtonElement;
          tile.style.setProperty('--rc', RARITIES[it.rarity].color);
          tile.innerHTML = `<i>${upgradeIcon(it)}</i><em></em>`;
          tile.title = it.name;
          tile.addEventListener('click', () => this.openCraftCard({ item: it }));
          grid.appendChild(tile);
          upTiles.push({
            tile,
            ready: () => g.canCraft(it.id) || g.state.items[it.id] >= itemMaxStars(it),
            badge: () => (g.state.items[it.id] ? (it.once ? '✓' : `${g.state.items[it.id]}★`) : ''),
          });
        }
      }
    };
    this.refreshers.push(() => {
      buildGear();
      const k = JSON.stringify(this.craftFilter) + ATTUNEMENTS.map((a) => (g.attunementKnown(a.attunes) ? 1 : 0)).join('') + ITEMS.map((it) => (g.state.items[it.id] >= itemMaxStars(it) ? 1 : g.itemOffered(it.id) && this.upgradeShown(it.id) ? 2 : 0)).join('');
      if (k !== crafted) {
        crafted = k;
        buildUpgrades();
      }
      for (const t of [...tiles, ...upTiles]) {
        t.tile.classList.toggle('short', !t.ready());
        const em = $('em', t.tile);
        const b = t.badge();
        if (em.dataset.b !== b) {
          em.dataset.b = b;
          em.innerHTML = starLabel(b);
        }
      }
    });
  }

  /**
   * A recipe's card over the Battle Field: the item's details, its recipe with what you hold, how many you
   * own, and a Craft (or Upgrade) button. It stays open so you can craft again.
   */
  private openCraftCard(what: { gear: GearDef } | { item: ItemDef } | { attune: AttunementDef }): void {
    const g = this.game;
    this.closeFieldCard();
    const gd = 'gear' in what ? what.gear : null;
    const it = 'item' in what ? what.item : null;
    const am = 'attune' in what ? what.attune : null;
    const def = (gd ?? it ?? am)!;
    const unbound = !am && !!(gd ?? it)!.unboundOf;
    // One with a line of story (the Time Release) runs it across the whole card, the recipe below.
    const card = el('div', `field-card${it?.flavor ? ' fc-story' : ''}`);
    const name = def.name;
    card.innerHTML = `
      <button class="fc-close" aria-label="${txt('app.openCraftCard.close')}"><span class="close-x"></span></button>
      <div class="fc-scroll"><div class="fc-head"><i class="fc-icon${unbound ? ' ubg' : ''}" style="--rc:${gd ? gearColor(gd.id) : RARITIES[def.rarity].color}">${gd ? gearIcon(gd) : upgradeIcon((it ?? am)!)}</i><div>
        <h3${unbound ? ' class="ub-name"' : ''}>${name}</h3>
        <small>${gd ? `<b class="fc-rarity" style="--rc:${gearColor(gd.id)}">${RARITIES[gd.rarity].name}</b> ${gearKindName(gd).toLowerCase()}${gd.unboundOf ? ` · <span class="ub-tag">${txt('app.openCraftCard.unbound')}</span>` : ''}` : `<b class="fc-rarity" style="--rc:${RARITIES[def.rarity].color}">${RARITIES[def.rarity].name}</b> ${txt('app.openCraftCard.upgrade', { v: am ? txt('app.upgradeReach.oneUse') : upgradeReach(it!) })}${unbound ? ` · <span class="ub-tag">${txt('app.openCraftCard.unbound')}</span>` : ''}`}</small>
      </div></div>
      ${gd ? featureTags(gd, 1, true) : ''}
      <p class="fc-effect"></p>
      <div class="fc-owned"></div>
      <div class="fc-cost" data-label="${esc(txt('app.openCraftCard.recipe'))}"></div></div>
      <button class="buy fc-craft"></button>
      <button class="fc-grow" aria-label="${txt('app.openCraftCard.expand')}"></button>`;
    $('.fc-close', card).addEventListener('click', () => this.closeFieldCard());
    // The details scroll between the pinned close button and Craft button; the last line fades while there's more.
    const scroller = $('.fc-scroll', card);
    const fade = () => scroller.classList.toggle('more', scroller.scrollTop + scroller.clientHeight < scroller.scrollHeight - 2);
    scroller.addEventListener('scroll', fade, { passive: true });
    requestAnimationFrame(fade);
    // Tapping anywhere off the card closes it (a recipe tile opens its own card instead; a crafted toast, tapped or
    // swiped away, leaves it open).
    const offTap = (e: Event) => {
      if (!card.isConnected) return document.removeEventListener('click', offTap, true);
      const t = e.target as HTMLElement;
      if (card.contains(t) || t.closest('.craft-tile, .toast')) return;
      this.closeFieldCard();
      document.removeEventListener('click', offTap, true);
    };
    setTimeout(() => document.addEventListener('click', offTap, true));
    const btn = $<HTMLButtonElement>('.fc-craft', card);
    btn.addEventListener('click', () => {
      // A Totem you've crafted is raised and taken down from here too.
      if (it?.raises && g.ownsTotem(it.raises)) return this.useTotem(it.raises);
      if (am) {
        if (!g.craftAttunement(am.attunes)) return;
        sfx('craft');
        this.hooks.save();
        bumpCard(btn);
        this.refresh();
        return this.askHarness(am.attunes);
      }
      const ok = gd ? g.craftGear(gd.id) : g.craft(it!.id);
      if (!ok) return;
      sfx('craft');
      // Gear can be equipped straight away from the message; Upgrades (idols, potions) can't.
      if (typeof ok === 'object' && gd) this.toastEquip(txt('toast.gear.crafted', { item: gd.name }), ok.uid);
      else this.toast(gd ? txt('toast.gear.crafted', { item: gd.name }) : g.state.items[it!.id] > 1 ? txt('toast.gear.upgraded', { item: it!.name, stars: g.state.items[it!.id] }) : txt('toast.gear.crafted', { item: it!.name }));
      bumpCard(btn);
      this.refresh();
    });
    const update = () => {
      if (gd) {
        const owned = g.state.inventory.filter((x) => x.base === gd.id).length;
        // A weapon's attack speed set a line apart, under the 1★ it's crafted at only (as in Equipment's details).
        const speed = gd.weaponClass ? [{ label: txt('app.update.attacksS'), values: [localNumber(Number(weaponSpeed(gd, 1).toFixed(2))), ''] }] : [];
        $('.fc-effect', card).innerHTML = `${statTable(
          gd,
          [
            { label: '1★', stars: 1 },
            { label: `${MAX_STARS}★`, stars: MAX_STARS },
          ],
          speed,
        )}`;
        $('.fc-owned', card).innerHTML = `${txt('app.update.inYourEquipment')} <b>${owned}</b>`;
        $('.fc-cost', card).innerHTML = recipeHtml(g, gearCost(gd, 0));
        btn.textContent = txt('app.update.craft');
        btn.disabled = !g.canCraftGear(gd.id);
      } else if (am) {
        const t = am.attunes;
        $('.fc-effect', card).innerHTML = `<b>${txt('app.attune.cardText', { type: DAMAGE_TYPES[t].name })}</b>`;
        $('.fc-owned', card).innerHTML = `${txt('app.attune.ready')} <b>${g.attunementsHeld(t)}</b> · ${txt('app.attune.toHarness')} <b>${g.unharnessed(t)}</b>`;
        $('.fc-cost', card).innerHTML = recipeHtml(g, g.attunementCost(t));
        btn.textContent = txt('app.update.craft');
        btn.disabled = !g.canCraftAttunement(t);
      } else {
        const item = it!;
        const lv = g.state.items[item.id];
        const maxed = lv >= itemMaxStars(item);
        const at = (stars: number) => item.describe(itemLevel(item, stars));
        const top = itemMaxStars(item);
        $('.fc-effect', card).innerHTML = item.once
          ? `${item.flavor ? `<span class="fc-flavor">${item.flavor}</span>` : ''}<b>${at(1)}</b>`
          : lineTable(
              lv
                ? [[`${txt('app.update.now', { lv })}`, at(lv)], ...(maxed ? [] : ([[`${txt('app.update.next', { v: lv + 1 })}`, at(lv + 1)]] as Array<[string, string]>)), ...(lv + 1 < top ? ([[`${txt('app.update.max', { top })}`, at(top)]] as Array<[string, string]>) : [])]
                : [
                    ['1★', at(1)],
                    [`${top}★`, at(top)],
                  ],
            );
        $('.fc-owned', card).innerHTML = `${txt('app.update.owned')} ${!lv ? `<b>${txt('app.update.notCraftedYet')}</b>` : item.once ? `<b>${txt('app.update.crafted')}</b>` : `<b class="stars">${starsHtml(lv)}</b>${maxed ? txt('app.update.max2') : ''}`}`;
        $('.fc-cost', card).innerHTML = maxed ? `<p class="fc-done">${item.raises ? this.totemLine(item.raises) : item.once ? txt('app.update.crafted') : txt('app.update.fullyUpgraded')}</p>` : recipeHtml(g, g.itemCostNow(item.id));
        if (maxed && item.raises) {
          $('.fc-cost', card).dataset.label = txt('app.totem.title');
          return this.paintTotemButton(btn, item.raises);
        }
        btn.textContent = maxed ? (item.once ? txt('app.update.crafted') : txt('app.update.max3')) : lv ? txt('app.update.upgrade') : txt('app.update.craft');
        btn.disabled = !g.canCraft(item.id);
      }
    };
    // Over the battlefield; with the menu raised to full screen, it floats under the top bar instead.
    // In landscape it can open over the menu's column instead (Settings → Crafting card).
    // Over the battlefield, its arrow opens the large version (as with the menu raised) and back; the choice is kept,
    // so the next recipe's card opens the same way.
    const grow = $<HTMLButtonElement>('.fc-grow', card);
    const place = () => {
      const big = g.state.settings.craftCardBig;
      card.classList.toggle('floating', big);
      card.classList.toggle('big', big);
      grow.setAttribute('aria-label', txt(big ? 'app.openCraftCard.shrink' : 'app.openCraftCard.expand'));
      (big ? document.body : $('.battle-wrap')).appendChild(card);
    };
    if (g.state.settings.popupPos === 'menu' && document.body.classList.contains('landscape')) {
      card.classList.add('over-menu');
      grow.remove();
      document.body.appendChild(card);
    } else if (this.menuFull) {
      card.classList.add('floating');
      grow.remove();
      document.body.appendChild(card);
    } else {
      grow.addEventListener('click', () => {
        g.state.settings.craftCardBig = !g.state.settings.craftCardBig;
        place();
      });
      place();
    }
    this.fieldCard = { el: card, update };
    update();
  }

  /** Closes the card over the Battle Field, if one is open. */
  private closeFieldCard(): void {
    this.fieldCard?.el.remove();
    this.fieldCard = null;
  }

  /** A short message that pops up over the Battle Field and fades away. */
  /**
   * Auto Salvage (Inventory → Equipment, from the Restless Graveyard), a menu like the Filter: pick rarities, and
   * looted gear of those rarities is salvaged the moment it drops. "Salvage now" clears out the unequipped
   * pieces of those rarities you already have.
   */
  /** The Salvage menu (the ♻️ button in Equipment's corner): Mass Salvage, then Auto Salvage. */
  private openSalvage(): void {
    this.showSheet(txt('app.openSalvage.salvage'), (body, close) => {
      const mass = el('div', 'mass-salvage');
      mass.innerHTML = `<h3 class="sv-head">${txt('app.openSalvage.massSalvage')}</h3><p class="as-head">${tx('ui.openSalvage.handSelect')}</p><button class="buy sv-start">${txt('app.openSalvage.selectItems')}</button>`;
      $('.sv-start', mass).addEventListener('click', () => {
        close();
        this.enterSalvage();
      });
      body.appendChild(mass);
      body.insertAdjacentHTML('beforeend', `<h3 class="sv-head">${txt('app.openSalvage.autoSalvage')}</h3>`);
      body.appendChild(this.autoSalvageCard());
    });
  }

  /** Starts Mass Salvage: the Equipment list (every piece, not the Equipped view) picks pieces when tapped. */
  private enterSalvage(): void {
    this.salvageMode = true;
    this.modifyMode = false;
    this.salvagePick.clear();
    this.refresh();
  }

  private leaveSalvage(): void {
    this.salvageMode = false;
    this.salvagePick.clear();
  }

  /** Mass Salvage's Salvage button: what the picked pieces give back, then salvage them. */
  private confirmMassSalvage(): void {
    const g = this.game;
    const picks = [...this.salvagePick];
    if (!picks.length) return;
    const { mats, gold } = g.salvageTotal(picks);
    const n = picks.length;
    this.showModal(
      `<h2>${txt('app.confirmMassSalvage.salvagePiece', { n, s: n === 1 ? '' : 's' })}</h2><p>${txt('app.confirmMassSalvage.theyReGoneFor', { gold: gold ? txt('app.confirmMassSalvage.andModifierGold') : '' })}</p><div class="cost" style="justify-content:center;flex-wrap:wrap">${costHtml(g, mats, false)}${gold ? `<span>🪙 ${fmt(gold)}</span>` : ''}</div>`,
      [
        { label: txt('app.confirmMassSalvage.cancel'), secondary: true },
        {
          label: txt('app.confirmMassSalvage.salvage'),
          action: () => {
            const done = g.salvageMany(picks);
            this.leaveSalvage();
            this.toast(txt('toast.gear.salvagedN', { n: done }));
            this.hooks.save();
            this.setTab('inventory', true);
          },
        },
      ],
    );
  }

  private autoSalvageCard(): HTMLElement {
    const g = this.game;
    const st = g.state.settings;
    const card = el('div', 'auto-salvage');
    const rarities = Object.keys(RARITIES) as Rarity[];
    card.innerHTML = `<p class="as-head">${txt('app.autoSalvageCard.tapTheRaritiesTo')}</p><div class="as-chips filter-options rarity-options">${rarities
      .map((r) => `<button class="as-chip" data-r="${r}" style="--rc:${RARITIES[r].color}">${RARITIES[r].name}</button>`)
      .join('')}</div><button class="buy as-now"></button>`;
    const now = $<HTMLButtonElement>('.as-now', card);
    const spare = () => g.state.inventory.filter((it) => st.autoSalvage.includes(gearDef(it.base).rarity) && !g.wearerOf(it.uid)).length;
    const draw = () => {
      card.querySelectorAll<HTMLButtonElement>('.as-chip').forEach((b) => b.classList.toggle('on', st.autoSalvage.includes(b.dataset.r as Rarity)));
      const n = spare();
      now.innerHTML = `<span class="as-confirm">${txt('app.draw.confirm')}</span><small>${n ? `${txt('app.draw.salvagesUnequippedPieceOf', { n, s: n === 1 ? '' : 's' })}` : txt('app.draw.nothingUnequippedOfThese')}</small>`;
      now.disabled = !n;
    };
    card.querySelectorAll<HTMLButtonElement>('.as-chip').forEach((b) =>
      b.addEventListener('click', () => {
        const r = b.dataset.r as Rarity;
        st.autoSalvage = st.autoSalvage.includes(r) ? st.autoSalvage.filter((x) => x !== r) : rarities.filter((x) => x === r || st.autoSalvage.includes(x));
        this.hooks.save();
        draw();
      }),
    );
    now.addEventListener('click', () => {
      const n = spare();
      const sv = { n, rarities: st.autoSalvage.map((r) => RARITIES[r].name).join(', ') };
      this.showModal(`<h2>${tx('popup.salvageAll.title', sv)}</h2>${txp('popup.salvageAll.body', sv)}`, [
        { label: txt('popup.salvageAll.cancel'), secondary: true },
        {
          label: txt('popup.salvageAll.ok'),
          action: () => {
            const done = g.salvageRarities(st.autoSalvage);
            this.toast(txt('toast.gear.salvagedN', { n: done }));
            this.hooks.save();
            this.setTab('inventory', true);
          },
        },
      ]);
    });
    draw();
    return card;
  }

  /** True while a full-screen menu or view covers the battlefield (boot.ts skips drawing it); an overlay doesn't. */
  battleHidden(): boolean {
    if (this.landscape) return false; // views open over the menu's side only
    return this.menuFull || !!this.picker || (!!this.detail && !this.detail.el.classList.contains('overlay'));
  }

  /** A short message above the tab bar (`html`: the text holds markup, such as a piece's icon). */
  /** A store purchase has just been delivered: says so and redraws. */
  purchaseDelivered(what: 'noAds' | 'gems', gems: number): void {
    if (what === 'noAds') this.toast(txt('toast.rewards.noAds'));
    else this.toast(`${gemIcon()} ${esc(txt('toast.rewards.gems', { n: gemsText(gems) }))}`, true);
    this.refresh();
  }

  toast(text: string, html = false): HTMLElement {
    const t = el('div', 'toast');
    const span = el('span');
    if (html) span.innerHTML = text;
    else span.textContent = text;
    t.appendChild(span);
    // Over the battlefield, or floating near the top while it's hidden (full-screen menu, open views).
    if ((this.menuFull || this.picker || this.detail) && !this.landscape) {
      t.classList.add('floating');
      document.body.appendChild(t);
    } else $('.battle-wrap').appendChild(t);
    // A crafting card raised over the screen (expanded, or with the menu full screen) would cover it: just under the card.
    // In landscape the card sits in the side panel, across the screen from the battlefield: under it there too.
    const card = this.fieldCard?.el;
    if (card?.isConnected && (card.classList.contains('floating') || this.landscape)) {
      const r = card.getBoundingClientRect();
      const below = r.bottom + 8;
      if (this.landscape || below + 56 < window.innerHeight) {
        if (!t.classList.contains('floating')) document.body.appendChild(t);
        t.classList.add('floating');
        t.style.top = `${Math.min(below, window.innerHeight - 64)}px`;
        if (this.landscape) {
          t.style.left = `${r.left + r.width / 2}px`;
          t.style.maxWidth = `${r.width}px`;
        }
      }
    }
    // More than one line of it takes longer to read.
    const lines = Math.round(span.offsetHeight / (parseFloat(getComputedStyle(span).lineHeight) || 20));
    if (lines > 1) t.style.setProperty('--toast-time', `${Math.min(4, 1.6 + 0.8 * (lines - 1))}s`);
    // Its own fade, not an Equip button's inside it.
    t.addEventListener('animationend', (e) => e.target === t && t.remove());
    return t;
  }

  /** Recipes are shown once every material in them comes from a monster you've unlocked (or you hold some). */
  /** A recipe shows once you've found at least one of every material it needs. */
  private gearKnown(gd: GearDef): boolean {
    const g = this.game;
    return (Object.keys(gd.recipe) as MaterialId[]).every((m) => g.gatheredThisRun(m));
  }

  // ---- Events tab: the energy bar, then each area's events as tiles; the selected one's card pinned below ----

  private buildEvents(): void {
    const g = this.game;
    // Looking at the Events tab: what's ready now has been seen (until it next runs).
    this.refreshers.push(() => {
      for (const e of EVENTS) if (this.newEvent(e.id)) this.markSeen('events', e.id);
    });
    this.panel.appendChild(this.energyBar());
    const order = [g.area, ...g.unlockedAreas.filter((a) => a !== g.area)];
    // Boss Rush has a section of its own, at the very bottom, once its node is owned.
    const rush = g.hasRegFlag('bossRush') ? EVENTS.filter((e) => e.kind === 'rush') : [];
    const shown = [...order.flatMap((a) => EVENTS.filter((e) => e.area === a && e.kind !== 'rush')), ...rush];
    // This area's first event that's ready (or its first) until you pick one.
    if (!shown.some((e) => e.id === this.selectedEvent)) this.selectedEvent = (shown.find((e) => e.area === g.area && g.eventReady(e.id)) ?? shown[0])?.id ?? null;
    for (const areaId of order) {
      const here = EVENTS.filter((e) => e.area === areaId && e.kind !== 'rush');
      if (!here.length) continue;
      const areaTitle = sectionTitle(`${areaDef(areaId).name}${areaId === g.area ? txt('app.buildEvents.here') : ''}${areaTagHtml(g, areaId)}`);
      areaTitle.classList.toggle('ub', g.isUnbound(areaId));
      this.panel.appendChild(areaTitle);
      const grid = el('div', 'hunter-grid event-grid');
      for (const ev of here) grid.appendChild(this.eventTile(ev));
      this.panel.appendChild(grid);
      // The Rift Echo borrows the other areas' games, so its buff is shown in theirs.
      const mini = here.find((e) => e.minigame && !e.echo);
      if (mini) this.panel.appendChild(this.buffBar(mini));
    }
    if (rush.length) {
      const title = sectionTitle(txt('app.buildEvents.bossRush'));
      title.classList.add('bound');
      this.panel.appendChild(title);
      const grid = el('div', 'hunter-grid event-grid');
      for (const ev of rush) grid.appendChild(this.eventTile(ev));
      this.panel.appendChild(grid);
    }
    if (!shown.length) this.panel.appendChild(el('p', 'hd-note', txt('app.buildEvents.noEventsHereYet')));
    if (this.selectedEvent) {
      const dock = el('div', 'hunter-dock');
      dock.appendChild(this.eventCard(eventDef(this.selectedEvent)));
      this.panel.appendChild(dock);
    }
  }

  /**
   * The energy bar: the battlefield's silver-framed timer bar split into segments (5, or 10 with ads removed), a
   * gold one per whole point of energy. Energy past the segments laps the bar again, outlining segments from the
   * left: gold for the second lap, red for the third (14 of 20 with ads removed: all 10 full, the first 4 framed
   * gold; 25: the first 5 red, the rest gold).
   */
  private energyBar(): HTMLElement {
    const g = this.game;
    const callToArms = REGRESSION_TREE.find((n) => n.flag === 'callToArms')!.name;
    const daydreams = REGRESSION_TREE.find((n) => n.flag === 'daydreams')!.name;
    const bar = el('div', 'energy-bar');
    bar.innerHTML = `<div class="en-head"><span><b>${txt('app.energyBar.energy')}</b><span class="en-rested hidden">💤 ${tx('event.wellRested.label')}</span><span class="en-rested en-swarm hidden">📯 ${callToArms}</span><span class="en-rested en-dream hidden">💭 ${daydreams}</span></span><span class="en-text"></span></div><div class="en-frame"><canvas></canvas></div>`;
    const cv = $<HTMLCanvasElement>('canvas', bar);
    const text = $('.en-text', bar);
    const rested = $('.en-rested', bar);
    const swarm = $('.en-swarm', bar);
    const dream = $('.en-dream', bar);
    // Tapping the bar explains what's free: the day's minigame play (Well Rested), a swarm (Call to Arms), a minigame (Daydreams).
    bar.addEventListener('click', () => {
      const lines: string[] = [];
      if (g.wellRested) lines.push(`<b>💤 ${tx('event.wellRested.tipTitle')}</b><p>${tx('event.wellRested.tipBody')}</p>`);
      if (g.state.freeSwarm) lines.push(`<b>📯 ${callToArms}</b><p>${tx('event.freeSwarm.tipBody')}</p>`);
      if (g.state.freeMinigame) lines.push(`<b>💭 ${daydreams}</b><p>${tx('event.freeMinigame.tipBody')}</p>`);
      if (!lines.length) return;
      const tip = el('div', 'feat-tip rested-tip');
      tip.innerHTML = lines.join('');
      document.body.appendChild(tip);
      const r = bar.getBoundingClientRect();
      const left = Math.max(8, Math.min(window.innerWidth - tip.offsetWidth - 8, r.left + r.width / 2 - tip.offsetWidth / 2));
      const top = r.bottom + 6 + tip.offsetHeight > window.innerHeight - 8 ? r.top - tip.offsetHeight - 6 : r.bottom + 6;
      Object.assign(tip.style, { left: `${left}px`, top: `${top}px` });
    });
    let drawn = '';
    const draw = () => {
      rested.classList.toggle('hidden', !g.wellRested);
      swarm.classList.toggle('hidden', !g.state.freeSwarm);
      dream.classList.toggle('hidden', !g.state.freeMinigame);
      bar.classList.toggle('rested', g.wellRested || g.state.freeSwarm || g.state.freeMinigame);
      const whole = Math.floor(g.energy + 1e-9);
      const max = g.energyMax;
      const over = whole > max;
      setHtml(text, esc(over ? `${txt('ui.draw.overcharged', { whole, max })}` : whole >= max ? `${txt('ui.draw.full', { max })}` : `${txt('app.draw.t1In', { whole, max, v: fmtTime(g.energyNextIn) })}`));
      // The frame at 2× its pixels, 12 tall, as wide as the bar (drawn once it's laid out).
      const bw = boxWidth(cv.parentElement!, draw);
      if (!bw) return;
      const w = Math.max(40, Math.round(bw / 2));
      const n = Math.min(max, ENERGY_BAR_SEGMENTS);
      const key = `${w}:${whole}:${n}:${wipes}`;
      if (key === drawn) return;
      if (cv.width !== w || cv.height !== 12) {
        cv.width = w;
        cv.height = 12;
      }
      const cg = cv.getContext('2d')!;
      cg.clearRect(0, 0, w, 12);
      const segs: Array<[number, number, string]> = [];
      for (let i = 0; i < Math.min(whole, n); i++) segs.push([i / n, (i + 1) / n, '#f2b200']);
      // A dark notch between segments.
      const px = 1 / Math.max(1, w - 12);
      for (let i = 1; i < n; i++) segs.push([i / n - px, i / n + px * 0.5, '#2e2a20']);
      // Each segment's outline: how many laps of the bar reach it (one: silver, two: gold, three or more: red).
      const frame: Array<[number, number, string]> = [];
      for (let i = 0; i < n; i++) {
        const laps = Math.floor((whole - 1 - i) / n);
        if (laps >= 1) frame.push([i / n, (i + 1) / n, laps >= 2 ? '#e0352b' : '#e8a800']);
      }
      if (drawFramedSegments(cg, 0, 0, 1, w, 12, segs, frame)) drawn = key;
    };
    this.refreshers.push(draw);
    return bar;
  }

  /** A buff's tank in words: time left, or charges. */
  private buffAmount(mg: MinigameId): string {
    const b = MINIGAME_BUFFS[mg];
    const left = this.game.buffLeft(mg);
    if (b.kind === 'timed') return left > 0 ? fmtTime(left) : txt('app.buffAmount.empty');
    const n = Math.floor(left);
    const cap = this.game.buffCap(mg);
    const imm = this.game.expertCharges(mg);
    return `${txt('ui.buffAmount.charge', { n, cap, s: cap === 1 ? '' : 's', v: imm > 0 ? ` ${txt('app.buffAmount.immaculate', { imm })}` : '' })}`;
  }

  /**
   * An area's minigame buff under its event tiles: its name, then the battlefield's framed bar showing the time left
   * (or the charges, one segment each). Tap it for the full story.
   */
  private buffBar(ev: EventDef): HTMLElement {
    const g = this.game;
    const mg = ev.minigame!;
    const b = MINIGAME_BUFFS[mg];
    const bar = el('button', 'buff-bar') as HTMLButtonElement;
    bar.innerHTML = `<div class="bb-head"><b>${eventGlyph(ev)} ${b.name}</b><span class="bb-hint">${txt('app.buffBar.tapForDetails')}</span></div><div class="bb-frame"><canvas></canvas><span class="bb-text"></span></div>`;
    bar.addEventListener('click', () => this.showBuff(ev));
    const cv = $<HTMLCanvasElement>('canvas', bar);
    const text = $('.bb-text', bar);
    let drawn = '';
    const draw = () => {
      const left = g.buffLeft(mg);
      setHtml(text, esc(!g.eventUnlocked(ev.id) && left <= 0 ? `${txt('app.draw.recruit', { hunterDef: hunterDef(ev.hunter!).name })}` : this.buffAmount(mg)));
      bar.classList.toggle('on', left > 0);
      const bw = boxWidth(cv.parentElement!, draw);
      if (!bw) return;
      const w = Math.max(40, Math.round(bw / 2));
      const cap = g.buffCap(mg);
      const frac = Math.min(1, left / cap);
      // Immaculate Blessings (an Expert Forge Strike or Rune Match): their charges framed in gold.
      const imm = g.expertCharges(mg);
      const key = `${w}:${Math.round(frac * w)}:${cap}:${imm}:${wipes}`;
      if (key === drawn) return;
      if (cv.width !== w || cv.height !== 12) {
        cv.width = w;
        cv.height = 12;
      }
      const cg = cv.getContext('2d')!;
      cg.clearRect(0, 0, w, 12);
      const segs: Array<[number, number, string]> = [];
      if (b.kind === 'timed') segs.push([0, frac, TIMER_COLOR]);
      else {
        // One segment a charge, with a dark notch between.
        for (let i = 0; i < Math.floor(left); i++) segs.push([i / cap, (i + 1) / cap, '#b07cff']);
        const px = 1 / Math.max(1, w - 12);
        for (let i = 1; i < cap; i++) segs.push([i / cap - px, i / cap + px * 0.5, '#2e2a20']);
      }
      if (drawFramedSegments(cg, 0, 0, 1, w, 12, segs, imm > 0 ? [[0, imm / cap, '#ffcf40']] : undefined)) drawn = key;
    };
    this.refreshers.push(draw);
    return bar;
  }

  /** A minigame buff's popup: what it does, what's left, and how to fill it. */
  private showBuff(ev: EventDef): void {
    const g = this.game;
    const mg = ev.minigame!;
    const b = MINIGAME_BUFFS[mg];
    const par = ev.rewards!.par;
    const h = hunterDef(ev.hunter!);
    const pm = g.premiumMult('buffTime');
    const fill =
      b.kind === 'timed'
        ? tx('popup.buff.timed', { per: span(b.per * pm), par, low: span((b.per / 2) * pm), high: span(b.per * 1.5 * pm), cap: span(g.buffCap(mg)) })
        : ev.blessing
          ? tx('popup.buff.blessing', { score: ev.blessing.tiers[0], n: b.per + g.premiumBonus('charges'), cap: g.buffCap(mg), what: ev.blessing.kind === 'refine' ? 'Refine' : 'Enchant' })
          : tx('popup.buff.charges', { n: b.per + g.premiumBonus('charges'), great: Math.round(b.per * 1.5) + g.premiumBonus('charges'), cap: g.buffCap(mg) });
    const tier = ev.blessing && g.blessingCharges(ev.blessing.kind) > 0 ? g.state.blessings[ev.blessing.kind] : 0;
    this.showModal(
      `<h2>${eventGlyph(ev)} ${b.name}</h2><p>${b.desc}</p><p class="buff-left">${txt(b.kind === 'timed' ? 'popup.buff.left' : 'popup.buff.chargesLeft')}: <b>${this.buffAmount(mg)}</b>${tier ? ` ${txt('app.showBuff.extraRollEach', { tier, s: tier > 1 ? 's' : '' })}` : ''}</p><p>${tx('popup.buff.from', { event: ev.name, hunter: txt('game.hunterName.titled', { name: h.name, title: h.title }) })} ${fill}</p>`,
      [{ label: txt('popup.buff.close') }],
    );
  }

  /** Not enough energy for an event: offer an ad for ENERGY_AD more (past the max if need be), 3 a day. */
  private showNoEnergy(ev: EventDef): void {
    const g = this.game;
    const have = Math.floor(g.energy + 1e-9);
    const need = txp('popup.noEnergy.need', { event: ev.name, cost: g.energyCost(ev.id), have });
    const wait = txp('popup.noEnergy.wait', { regen: fmtTime(g.energyRegen), wait: fmtTime(g.energyWait(ev.id)) });
    const title = `<h2>${tx('popup.noEnergy.title')}</h2>`;
    if (g.adsLeft <= 0) {
      this.showModal(`${title}${need}${wait}${g.state.noAds ? '' : txp('popup.noEnergy.adsUsed', { ads: ENERGY_ADS_PER_DAY })}`, [{ label: txt('popup.noEnergy.ok') }]);
      return;
    }
    this.showModal(
      `${title}${need}${txp('popup.noEnergy.ad', { ad: ENERGY_AD, left: g.adsLeft, ads: ENERGY_ADS_PER_DAY, max: g.energyMax })}`,
      [
        {
          label: txt('popup.noEnergy.watch'),
          stay: (btn) => {
            void this.watchAd(btn, 'energy', () => this.showNoEnergy(ev)).then((ok) => {
              if (!ok || !g.adEnergy()) return;
              this.modalClose?.();
              this.toast(txt('toast.rewards.energy', { n: ENERGY_AD }));
              this.hooks.save();
              this.refresh();
            });
          },
        },
        { label: txt('popup.noEnergy.notNow'), secondary: true },
      ],
    );
  }

  /**
   * An event's picture. On its Events tab tile (`cls` 'et-icon'): a swarm's monster in a crowd filling the tile, a
   * Guardian's silhouette huge behind it, a minigame's item. Smaller (the selected event's card, Area details): one
   * of the swarm's monster, the Guardian's silhouette, the minigame's item.
   */
  private eventIcon(ev: EventDef, cls: string): { html: string; draw: (root: HTMLElement) => void } {
    const swarmer = ev.kind === 'swarm' ? (ENEMIES.find((e) => e.area === ev.area && e.archetype === ev.archetype && e.unlock === 0) ?? ENEMIES.find((e) => e.area === ev.area && e.archetype === ev.archetype)) : undefined;
    const guardian = ev.kind === 'guardian' ? GUARDIAN_ENEMY[ev.area] : undefined;
    const tile = cls === 'et-icon';
    if (tile && (swarmer || guardian))
      return {
        html: `<canvas class="ev-backdrop${guardian ? ' guardian' : ''}"></canvas><i class="${cls} et-space"></i>`,
        draw: (root) => {
          root.classList.add('has-backdrop');
          const c = $<HTMLCanvasElement>('canvas.ev-backdrop', root);
          requestAnimationFrame(() => (swarmer ? drawEventBackdrop(c, swarmer.id, 'swarm') : drawEventBackdrop(c, guardian!, 'silhouette', 1.35)));
        },
      };
    if (swarmer) return { html: `<canvas class="${cls}"></canvas>`, draw: (root) => queuePortrait($<HTMLCanvasElement>(`canvas.${cls}`, root), swarmer.id) };
    if (guardian) return { html: `<canvas class="${cls} ev-silhouette"></canvas>`, draw: (root) => requestAnimationFrame(() => drawEventBackdrop($<HTMLCanvasElement>(`canvas.${cls}`, root), guardian, 'silhouette', 1)) };
    return { html: `<i class="${cls}">${eventGlyph(ev)}</i>`, draw: () => {} };
  }

  /** Energy cost as lightning bolts, the energy bar's own icon, one per point. */
  private energyPips(ev: EventDef): string {
    if (this.freePlay(ev)) return `<span class="ev-pips ev-free">${tx('event.wellRested.free')}</span>`;
    return `<span class="ev-pips" title="${esc(txt('tip.markers.energy'))}">${emojiImg('🗲', 'ei ev-bolt').repeat(this.game.energyCost(ev.id))}</span>`;
  }

  /**
   * What an event tile shows under its name: its cost in bolts, "Locked" until it opens, or "Unavailable" while
   * another event (a Guardian fight or a swarm) is on.
   */
  private tileCost(ev: EventDef): string {
    const g = this.game;
    if (!g.eventUnlocked(ev.id)) return `<span class="et-note">${tx('event.tile.locked')}</span>`;
    if (g.eventRunning && !this.eventLive(ev)) return `<span class="et-note">${tx('event.tile.unavailable')}</span>`;
    return this.energyPips(ev);
  }

  /** A minigame that the day's Well Rested play (or one Daydreams saved up) makes free, or a swarm that Call to Arms saved up. */
  private freePlay(ev: EventDef): boolean {
    return ev.kind === 'minigame' ? this.game.wellRested || this.game.state.freeMinigame : ev.kind === 'swarm' && this.game.state.freeSwarm;
  }

  /** An event's cost line: its energy, or Free (see freePlay). */
  private costLine(ev: EventDef): string {
    if (this.freePlay(ev)) return `${ev.kind === 'swarm' ? '📯' : this.game.wellRested ? '💤' : '💭'} <b>${tx('event.wellRested.free')}</b>`;
    return `${txt('app.costLine.cost', { v: this.energyPips(ev) })} <b>${this.game.energyCost(ev.id)}</b> ${txt('ui.costLine.energy')}`;
  }

  /**
   * The Events tab card's cost: the full line (pips and how much energy), except a minigame with its Expert switch
   * showing, which keeps to its pips so its three buttons still fit on one row (by then the pips need no words).
   */
  private cardCost(ev: EventDef): string {
    if (ev.kind === 'minigame' && this.game.expertUnlocked(ev.id) && !this.freePlay(ev)) return this.energyPips(ev);
    return this.costLine(ev);
  }

  /** Keeps an event's cost (its pips, or its cost line) current as a free play comes and goes. */
  private watchCost(node: HTMLElement, html: () => string, refreshers: Array<() => void> = this.refreshers): void {
    let last = node.innerHTML;
    refreshers.push(() => {
      const h = html();
      if (h !== last) node.innerHTML = last = h;
    });
  }

  private eventTile(ev: EventDef): HTMLElement {
    const g = this.game;
    const tile = el('button', 'hunter-tile event-tile') as HTMLButtonElement;
    const icon = this.eventIcon(ev, 'et-icon');
    // Minigames go by the game's own name on a tile ("Hunting Practice", not "Galladair's Hunting Practice").
    const short = ev.kind === 'guardian' ? txt('app.eventTile.guardian') : ev.kind === 'minigame' ? ev.name.replace(/^.*?'s /, '') : ev.name;
    tile.innerHTML = `${icon.html}<span class="ht-name">${short}</span><span class="et-cost">${this.tileCost(ev)}</span>`;
    icon.draw(tile);
    this.watchCost($('.et-cost', tile), () => this.tileCost(ev));
    tile.classList.toggle('selected', ev.id === this.selectedEvent);
    tile.addEventListener('click', () => {
      if (this.selectedEvent === ev.id) return;
      this.selectedEvent = ev.id;
      this.setTab('events', true);
    });
    this.refreshers.push(() => {
      const unlocked = g.eventUnlocked(ev.id);
      const running = this.eventLive(ev);
      tile.classList.toggle('locked', !unlocked);
      tile.classList.toggle('ready', g.eventReady(ev.id) && !running);
      tile.classList.toggle('live', running);
      tile.classList.toggle('unavailable', unlocked && g.eventRunning && !running);
      // A swarm you've crafted an Attunement for wears its element's colour.
      if (ev.holds) elementFrame(tile, unlocked ? g.harnessable(ev.id) : []);
    });
    return tile;
  }

  /** The event is on the battlefield right now. */
  private eventLive(ev: EventDef): boolean {
    const g = this.game;
    return (ev.kind === 'guardian' && g.guardianActive && g.area === ev.area) || g.activeEvent?.id === ev.id;
  }

  /**
   * The selected event's card: what it is in a line, its energy cost, and Start / Play. A minigame's card keeps to
   * what it gives and your best stars; Details opens the full breakdown.
   */
  private eventCard(ev: EventDef): HTMLElement {
    const card = el('div', 'beast event-card');
    const icon = this.eventIcon(ev, 'ec-icon');
    // The same description its Details page opens with (minigames included).
    card.innerHTML = `<div class="beast-head">${icon.html}<div class="info"><div class="name">${ev.name}</div><div class="blurb">${ev.blurb}</div></div></div><div class="ev-status"></div><div class="ev-foot"><span class="ev-cost">${this.cardCost(ev)}</span>${boardFor(ev.id) ? `<button class="buy ev-board" title="${esc(txt('leaderboard.title'))}" aria-label="${esc(txt('leaderboard.title'))}">🏆</button>` : ''}<button class="buy ev-details">${tx('event.card.details')}</button><button class="buy ev-go"></button></div>`;
    icon.draw(card);
    card.querySelector('.ev-board')?.addEventListener('click', () => this.openLeaderboards(this.boardOfEvent(ev)));
    this.watchCost($('.ev-cost', card), () => this.cardCost(ev));
    if (ev.holds?.length) $('.ev-foot', card).before(this.swarmElements(ev, this.refreshers));
    $('.ev-details', card).addEventListener('click', () => this.openEventDetail(ev));
    this.wireEventButton(ev, card, $<HTMLButtonElement>('.ev-go', card), $('.ev-status', card), this.refreshers, () => {
      if (ev.kind !== 'minigame') return this.eventRewards(ev).join(' · ');
      // The best score lives on the Details page; the card only says which game the Rift Echo is on.
      return ev.echo ? this.echoLine() : '';
    });
    return card;
  }

  /** The song a Pixie Serenade play (or the Rift Echo's, while that's its game) is on; undefined for the other games. */
  private songOf(ev: EventDef): SongId | undefined {
    return ev.minigame === 'pixieSerenade' ? this.game.songPick : undefined;
  }

  /** A song on a list of them: its name, how hard it is and your stars on it (or what opens it). */
  private songHtml(id: SongId, expert: boolean): string {
    const g = this.game;
    const song = songDef(id);
    if (!g.songOpen(id)) return `<span class="sg-name">🔒 ${song.name}</span><small>${txt('song.locked', { area: areaDef(song.area).name })}</small>`;
    const best = g.songBest(id, expert);
    return `<span class="sg-name">${song.name}</span><small>${txt(`song.${song.level}`)}</small>${rankStars(g.starsFor('pixieSerenade', best, expert, id), expert ? 5 : 3)}`;
  }

  /** A minigame's best score: the Rift Echo shows the hour's game's own best (its scores count there too). */
  private bestScore(ev: EventDef): number {
    const song = this.songOf(ev);
    if (song) return this.game.songBest(song);
    const id = ev.echo ? homeEvent(ev.minigame!).id : ev.id;
    return this.game.state.events[id]?.best ?? 0;
  }

  /** The Rift Echo's game this hour, and how long until the next. */
  private echoLine(): string {
    const home = homeEvent(echoGame());
    return tx('event.echo.now', { game: `${eventGlyph(home)} <b>${home.name}</b>`, time: fmtTime(echoChangesIn(Date.now()) / 1000) });
  }

  /** A swarm's elements, those you've crafted an Attunement for lit. */
  private swarmElements(ev: EventDef, refreshers: Array<() => void>): HTMLElement {
    const g = this.game;
    const row = el('div', 'swarm-els');
    const draw = () => {
      row.hidden = !g.eventUnlocked(ev.id);
      const ready = g.harnessable(ev.id);
      setHtml(row, `<b>${txt('app.eventRewards.elements')}</b>${ev.holds!.map((t) => `<span class="sw-el${ready.includes(t) ? ' on' : ''}" style="--dc:${DAMAGE_TYPES[t].color}">${dtIcon(t)} ${DAMAGE_TYPES[t].name}</span>`).join('')}`);
    };
    draw();
    refreshers.push(draw);
    return row;
  }

  /** What finishing an event gives, in short (a Guardian's unlock or bounty, the Hunters it brings). */
  private eventRewards(ev: EventDef): string[] {
    const g = this.game;
    const next = nextAreaOf(ev.area);
    const rewards: string[] = [];
    if (ev.kind === 'rush') {
      // Boss Rush: its best (the fastest time, or the most Guardians brought down), and what each Guardian pays.
      const best = g.state.events[ev.id]?.best;
      if (best) rewards.push(ev.rush === 'assault' ? `best: ${fmt(best)} Guardians` : `best: ${fmtTime(best)}`);
      rewards.push(`${txt('app.eventRewards.eachGuardianItsBounty', { rUSH_SPOILS: RUSH_SPOILS })}`);
      return rewards;
    }
    if (ev.kind === 'guardian') rewards.push(next && !g.isAreaUnlocked(next.id) ? `${txt('ui.eventRewards.unlocks', { name: next.name })}` : txt('app.eventRewards.aGuardianBountyOf'));
    if (ev.kind === 'swarm' && g.swarmAway) rewards.push(txt('app.eventRewards.offlineGains', { time: span(g.swarmAway) }));
    if (ev.kind === 'guardian' && g.ownsTotem(ev.area)) rewards.push(txt('app.eventRewards.chargesTotem', { totem: g.totemOf(ev.area)!.name, hours: TOTEM_WIN_SEC / 3600 }));
    for (const h of g.huntersUnlockedBy(ev.id)) rewards.push(`${txt('app.eventRewards.theJoins', { v: wearerIcon(h), hunterDef: hunterDef(h).name, hunterDef2: hunterDef(h).title })}`);
    return rewards;
  }

  /**
   * An event's Start / Play button and status line, kept up to date: locked (and why), running, short of energy
   * (tapping offers an ad), or ready. `extra` is the line shown under it while it's ready.
   */
  private wireEventButton(ev: EventDef, card: HTMLElement | null, btn: HTMLButtonElement, status: HTMLElement, refreshers: Array<() => void>, extra: () => string, before?: () => void): void {
    const g = this.game;
    // A minigame whose area is Unbound has an Expert version: this switch picks which one Play plays.
    let expertBtn: HTMLButtonElement | null = null;
    if (ev.kind === 'minigame') {
      expertBtn = document.createElement('button');
      expertBtn.className = 'buy ev-expert';
      expertBtn.textContent = txt('event.expert.toggle');
      expertBtn.title = txt('event.expert.tip', { mult: EXPERT_MULT });
      btn.before(expertBtn);
      expertBtn.addEventListener('click', () => {
        g.setExpert(ev.id, !g.playsExpert(ev.id));
        this.refresh();
      });
    }
    btn.addEventListener('click', () => {
      if (g.eventRunning) return;
      if (g.eventUnlocked(ev.id) && g.energyWait(ev.id) > 0) return this.showNoEnergy(ev);
      before?.();
      if (ev.kind === 'minigame') this.playMinigame(ev);
      else if (g.startEvent(ev.id)) this.refresh();
    });
    refreshers.push(() => {
      if (expertBtn) {
        const open = g.expertUnlocked(ev.id) && g.eventUnlocked(ev.id);
        expertBtn.hidden = !open;
        expertBtn.classList.toggle('on', g.playsExpert(ev.id));
      }
      const kills = g.eventProgress(ev.id);
      const unlocked = g.eventUnlocked(ev.id);
      const running = this.eventLive(ev);
      const wait = g.energyWait(ev.id);
      card?.classList.toggle('locked', !unlocked);
      card?.classList.toggle('running', running);
      card?.classList.toggle('ready', g.eventReady(ev.id));
      const line = extra();
      const note = line ? `<small>${ev.kind === 'minigame' ? line : tx('event.card.reward', { what: line })}</small>` : '';
      if (!unlocked && ev.kind === 'minigame' && !ev.echo) {
        const h = hunterDef(ev.hunter!);
        setHtml(status, `<small>${txt('app.wireEventButton.recruitTheToPlay', { v: wearerIcon(h.id), name: h.name, title: h.title })}</small>`);
        setHtml(btn, '🔒');
        btn.disabled = true;
      } else if (!unlocked && g.eventWaitingOn(ev.id) && kills >= g.eventUnlockKills(ev.id)) {
        const w = g.eventWaitingOn(ev.id)!;
        setHtml(status, `<small>${txt('app.wireEventButton.surviveTheFirst', { icon: w.icon, name: w.name })}</small>`);
        setHtml(btn, '🔒');
        btn.disabled = true;
      } else if (!unlocked) {
        setHtml(status, `<div class="mastery"><i style="width:${Math.min(1, kills / g.eventUnlockKills(ev.id)) * 100}%"></i><span>${txt('app.wireEventButton.slayIn', { v: fmt(kills), v2: fmt(g.eventUnlockKills(ev.id)), v3: unlockNoun(ev), areaDef: areaDef(ev.area).name })}</span></div>`);
        setHtml(btn, '🔒');
        btn.disabled = true;
      } else if (running) {
        const left = ev.kind === 'guardian' ? (g.bossAlive ? g.bossTimer : ev.duration) : (g.activeEvent?.left ?? 0);
        setHtml(status, `<b class="ev-live">${txt('app.wireEventButton.runningSLeft', { v: Math.ceil(left) })}</b>`);
        setHtml(btn, txt('app.wireEventButton.live'));
        btn.disabled = true;
      } else if (wait > 0 && !g.eventRunning) {
        setHtml(status, note);
        setHtml(btn, `${ev.kind === 'minigame' ? txt('app.wireEventButton.play') : txt('app.wireEventButton.start')}<small>${txt('app.wireEventButton.need', { v: g.energyCost(ev.id) })}</small>`);
        btn.disabled = false;
      } else {
        setHtml(status, note);
        setHtml(btn, g.eventRunning ? `${txt('app.wireEventButton.busy')}<small>${txt('app.wireEventButton.anotherEvent')}</small>` : ev.kind === 'minigame' ? txt('app.wireEventButton.play') : txt('app.wireEventButton.start'));
        btn.disabled = !g.eventReady(ev.id);
      }
    });
  }

  /**
   * An event's full page: how it works, what it takes to open, and what it pays. For a minigame, the score each star
   * rank needs and what a play at that score earns (its buff, gold and drops), your best, and the buff in full.
   */
  private openEventDetail(ev: EventDef): void {
    if (this.detail) this.dropDetail();
    const g = this.game;
    const view = el('div', 'hunter-detail settings event-detail');
    view.innerHTML = `
      <div class="hd-top"><button class="hd-close" aria-label="${txt('app.openEventDetail.close')}">✕</button><span>${ev.name}</span></div>
      <div class="hd-scroll"></div>`;
    document.body.appendChild(view);
    $('.hd-close', view).addEventListener('click', () => this.closeHunterDetail());
    const refreshers: Array<() => void> = [];
    this.detail = { el: view, refreshers };
    const body = $('.hd-scroll', view);
    const icon = this.eventIcon(ev, 'ec-icon');
    const head = el('div', 'card ed-head');
    const who = ev.hunter ? `<small>${wearerIcon(ev.hunter)} ${tx('event.detail.with', { hunter: txt('game.hunterName.titled', { name: hunterDef(ev.hunter).name, title: hunterDef(ev.hunter).title }), area: areaDef(ev.area).name })}</small>` : `<small>${areaDef(ev.area).name}</small>`;
    head.innerHTML = `<div class="beast-head">${icon.html}<div class="info"><div class="name">${ev.name}</div>${who}</div></div><p>${ev.blurb}</p>${ev.echo ? '<p class="ed-echo"></p>' : ''}`;
    icon.draw(head);
    body.appendChild(head);
    if (ev.echo) refreshers.push(() => (setHtml($('.ed-echo', head), this.echoLine())));

    if (ev.kind === 'minigame') this.buildMinigameDetail(ev, body, refreshers);
    else {
      body.appendChild(sectionTitle(txt('event.detail.rewards')));
      const box = el('div', 'card ed-text');
      const lines: string[] = [];
      if (ev.kind === 'guardian') {
        const boss = enemyDef(GUARDIAN_ENEMY[ev.area]);
        const next = nextAreaOf(ev.area);
        if (next) lines.push(tx(g.isAreaUnlocked(next.id) ? 'event.detail.opened' : 'event.detail.opens', { area: next.name }));
        lines.push(tx('event.detail.bounty', { gold: fmt(areaDef(ev.area).gold * GUARDIAN_GOLD_MULT), material: `${gemHtml(boss.material)} <b>${BOSS_MATERIAL_DROP}</b> ${materialDef(boss.material).name}` }));
        if (g.ownsTotem(ev.area)) lines.push(tx('event.detail.totem', { totem: g.totemOf(ev.area)!.name, hours: TOTEM_WIN_SEC / 3600, max: TOTEM_MAX_SEC / 3600 }));
        lines.push(tx('event.detail.time', { time: GUARDIAN_TIME }));
      } else {
        if (ev.holds?.length) lines.push(tx('event.detail.swarmHolds'));
        lines.push(tx('event.detail.swarm', { time: ev.duration }));
        if (g.swarmAway) lines.push(tx('event.detail.swarmAway', { time: span(g.swarmAway), area: areaDef(ev.area).name }));
      }
      for (const h of g.huntersUnlockedBy(ev.id)) lines.push(`${wearerIcon(h)} ${tx('event.detail.joins', { hunter: `<b>${txt('game.hunterName.titled', { name: hunterDef(h).name, title: hunterDef(h).title })}</b>`, how: unlockText(g, hunterDef(h)).replace(/^./, (c) => c.toLowerCase()) })}`);
      box.innerHTML = lines.map((l) => `<p>${l}</p>`).join('');
      if (ev.holds?.length) box.prepend(this.swarmElements(ev, refreshers));
      body.appendChild(box);
      const done = g.eventCompletions(ev.id);
      if (done > 0) body.appendChild(el('p', 'hd-note', txt('event.detail.completed', { n: fmt(done) })));
    }

    // Start / Play, with its cost, at the bottom.
    const foot = el('div', 'card ed-foot');
    foot.innerHTML = `<div class="ev-status"></div><div class="ev-foot"><span class="ev-cost">${this.costLine(ev)}</span><button class="buy"></button></div>`;
    body.appendChild(foot);
    this.watchCost($('.ev-cost', foot), () => this.costLine(ev), refreshers);
    this.wireEventButton(ev, null, $<HTMLButtonElement>('.buy', foot), $('.ev-status', foot), refreshers, () => '', () => this.dropDetail());
    this.refresh();
  }

  /** A minigame's details: your best, the star ranks and what each pays, and its buff. */
  private buildMinigameDetail(ev: EventDef, body: HTMLElement, refreshers: Array<() => void>): void {
    const g = this.game;
    const mg = ev.minigame!;
    const buff = MINIGAME_BUFFS[mg];
    // Ba'al's songs: tap one to play it next; the rest of the page is about it.
    if (this.songOf(ev)) {
      body.appendChild(sectionTitle(txt('song.title')));
      const songs = el('div', 'card ed-songs');
      body.appendChild(songs);
      const draw = () => {
        setHtml(songs, SONGS.map(({ id }) => `<button type="button" class="mg-choice${id === g.songPick ? ' on' : ''}" data-id="${id}" ${g.songOpen(id) ? '' : 'disabled'}>${this.songHtml(id, g.playsExpert(ev.id))}</button>`).join(''));
      };
      songs.addEventListener('click', (e) => {
        const b = (e.target as HTMLElement).closest<HTMLElement>('.mg-choice');
        if (!b || b.hasAttribute('disabled')) return;
        g.pickSong(b.dataset.id as SongId);
        this.hooks.save();
        for (const f of refreshers) f();
      });
      refreshers.push(draw);
    }
    const best = el('div', 'card ed-best');
    body.appendChild(best);
    refreshers.push(() => {
      const b = this.bestScore(ev);
      const song = this.songOf(ev);
      const be = song ? g.songBest(song, true) : (g.state.events[ev.echo ? homeEvent(ev.minigame!).id : ev.id]?.bestExpert ?? 0);
      // Best Score: just the score until Expert opens, then a Normal row and an Expert row.
      const row = (label: string, v: number, stars: number, of?: number) =>
        `<div class="ed-best-row">${label ? `<span>${label}</span>` : ''}<b>${v > 0 ? fmt(v) : tx('event.card.notPlayed')}</b>${rankStars(stars, of)}</div>`;
      const normal = row('', b, b > 0 ? g.starsFor(ev.id, b, false, song) : 0);
      setHtml(best, `<div class="ed-best-head">${tx('event.detail.best')}</div>${
        g.expertUnlocked(ev.id)
          ? row(tx('event.expert.normal'), b, b > 0 ? g.starsFor(ev.id, b, false, song) : 0) + row(tx('event.expert.best'), be, be > 0 ? g.starsFor(ev.id, be, true, song) : 0, 5)
          : normal
      }`);
    });

    body.appendChild(sectionTitle(txt('event.detail.ranks')));
    const ranksNote = el('div', 'card ed-text ed-ranks-note');
    ranksNote.innerHTML = `<p>${txt('event.detail.ranksNote')}</p>`;
    body.appendChild(ranksNote);
    // Once Expert is open, the normal ranks and the Expert ranks each sit under a header that folds them away.
    const expertOpen = g.expertUnlocked(ev.id);
    const fold = (key: string, title: string): HTMLElement => {
      if (!expertOpen) return body;
      const head = el('button', 'section-title settings-cat ed-fold') as HTMLButtonElement;
      head.type = 'button';
      head.innerHTML = `<span class="sc-name">${title}</span><span class="sc-arrow">›</span>`;
      const list = el('div', 'settings-cat-body');
      const draw = () => {
        const open = !closedRankFolds.has(key);
        head.classList.toggle('open', open);
        head.setAttribute('aria-expanded', String(open));
        list.hidden = !open;
      };
      head.addEventListener('click', () => {
        if (!closedRankFolds.delete(key)) closedRankFolds.add(key);
        draw();
      });
      draw();
      body.append(head, list);
      return list;
    };
    // Each version's ranks in one card: the score for each star, then the gold a play pays from the first star's
    // score to the top star's (it keeps growing with every point past that).
    const rankCard = (into: HTMLElement, expert: boolean) => {
      const of = expert ? 5 : 3;
      const card = el('div', 'card ed-text ed-ranks');
      into.appendChild(card);
      refreshers.push(() => {
        const song = this.songOf(ev);
        const scores = minigameStars(ev, expert, song);
        const lo = g.minigameReward(ev.id, scores[0], expert, song);
        const hi = g.minigameReward(ev.id, scores[scores.length - 1], expert, song);
        const html = `<ul>${scores.map((sc, i) => `<li>${rankStars(i + 1, of)} ${tx('event.detail.points', { score: fmt(sc) })}</li>`).join('')}</ul><p class="ed-gold">${tx('event.detail.goldRange', { low: `🪙 ${fmt(lo.gold)}`, high: `🪙 ${fmt(hi.gold)}`, top: `${of}★` })}</p>${lo.away ? `<p class="ed-gold">${tx('event.detail.awayRange', { low: span(lo.away), high: span(hi.away ?? 0), top: `${of}★` })}</p>` : ''}`;
        if (card.innerHTML !== html) card.innerHTML = html;
      });
    };
    rankCard(fold('normal', txt('event.detail.normal')), false);
    // Expert (once open): its five star ranks.
    if (expertOpen) {
      const expertRanks = fold('expert', txt('event.detail.expert'));
      expertRanks.appendChild(el('p', 'hd-note', txt('event.detail.expertNote')));
      rankCard(expertRanks, true);
    }

    body.appendChild(sectionTitle(`${eventGlyph(ev)} ${buff.name}`));
    const bb = el('div', 'card ed-text');
    body.appendChild(bb);
    refreshers.push(() => {
      const html = `<p>${buff.desc}</p><p>${txt(buff.kind === 'timed' ? 'popup.buff.left' : 'popup.buff.chargesLeft')}: <b>${this.buffAmount(mg)}</b> ${txt('app.buildMinigameDetail.holdsUpTo', { v: buff.kind === 'timed' ? span(g.buffCap(mg)) : g.buffCap(mg) })}</p>${buff.kind === 'timed' ? '' : `<p>${ev.blessing ? tx('event.detail.blessingNote', { what: ev.blessing.kind === 'refine' ? 'Refine' : 'Enchant' }) : tx(mg === 'meteorBounce' ? 'event.detail.stardustNote' : 'event.detail.slayerNote')}</p>`}`;
      if (bb.innerHTML !== html) bb.innerHTML = html;
    });
    // Expert (once open): its Expert buff (aimed at a monster or an area, for the ones that are).
    if (!expertOpen) return;
    const xb = EXPERT_BUFFS[mg];
    if (!xb) return;
    body.appendChild(sectionTitle(`${eventGlyph(ev)} ${xb.name}`));
    const xc = el('div', 'card ed-text');
    body.appendChild(xc);
    // An aimed timed buff: what it's aimed at, and a button to pick again (Wilhelm's Hunt picks after each play).
    if (xb.target && xb.kind === 'timed') {
      const row = el('div', 'card xb-aim');
      row.innerHTML = `<span class="xb-aim-name"></span><button class="buy secondary-btn">${txt('app.buildMinigameDetail.change')}</button>`;
      $('button', row).addEventListener('click', () => this.openTargetPicker(ev, () => this.openEventDetail(ev)));
      body.appendChild(row);
      refreshers.push(() => {
        const t = g.expertTarget(mg);
        const name = xb.target === 'monster' ? enemyDef(t as EnemyId).name : g.areaStats(t as AreaId).name;
        setHtml($('.xb-aim-name', row), `${xb.target === 'monster' ? txt('app.buildMinigameDetail.markedMonster') : txt('app.buildMinigameDetail.chosenArea')}: <b>${esc(name)}</b>`);
      });
    }
    refreshers.push(() => {
      const n = g.expertStars(mg);
      let html: string;
      if (xb.kind === 'timed') html = `<p>${xb.desc(n || 1)}${n ? '' : txt('app.buildMinigameDetail.at1MoreWith')}</p><p>${txt('app.buildMinigameDetail.timeLeft')} <b>${g.expertLeft(mg) > 0 ? `${txt('app.buildMinigameDetail.at', { v: fmtTime(g.expertLeft(mg)), n })}` : txt('app.buildMinigameDetail.empty')}</b> ${txt('app.buildMinigameDetail.eachExpertStarAdds', { v: span(EXPERT_BUFF_PER), v2: span(EXPERT_BUFF_CAP) })}</p>`;
      else if (xb.kind === 'instant') html = `<p>${xb.desc(1)}</p><p>${txt('app.buildMinigameDetail.everyExpertPlayOf')}</p>`;
      else {
        const earn = ev.blessing ? txt('app.buildMinigameDetail.asManyAsThe') : mg === 'highOrLow' ? `${txt('app.buildMinigameDetail.aStar', { eXPERT_LUCKY_CHARGES: EXPERT_LUCKY_CHARGES })}` : `${txt('app.buildMinigameDetail.at1To5', { v: EXPERT_CHARGES.slice(1).join(' / ') })}`;
        html = `<p>${xb.desc(1)}</p><p>Charges: <b>${g.expertCharges(mg)} / ${g.expertCap(mg)}</b> ${txt('app.buildMinigameDetail.anExpertPlayEarns', { earn })}</p>`;
      }
      if (xc.innerHTML !== html) xc.innerHTML = html;
    });
  }

  /** Tutorials → Modifying gear: slots, Refine and Enchant, rolling and Perfect rolls. */
  private showModifyGuide(): void {
    this.showModal(`<h2>${tx('tut.modify.title')}</h2>${txp('tut.modify.body', { choices: this.game.modChoices })}`, [{ label: txt('tut.modify.ok') }]);
  }

  /** Shown once, when the first minigame opens: what minigames are for. Play now opens Hunting Practice's page. */
  private showMinigameIntro(replay = false): void {
    if (!replay) this.game.state.flags.minigameIntro = true;
    const first = eventDef('huntingPractice');
    // A play's usual cost (not the 0 a Well Rested day shows): the text explains the free daily play itself.
    this.showModal(`<h2>${tx('popup.minigames.title')}</h2>${txp('popup.minigames.body', { game: first.name, cost: eventEnergyCost(first) })}`, [
      { label: txt('popup.minigames.later'), secondary: true },
      { label: txt('popup.minigames.go'), action: () => this.openEventDetail(first) },
    ]);
  }

  /** Starts a minigame on its own screen; at the end it pays out and shows what you earned. */
  private playMinigame(ev: EventDef): void {
    const g = this.game;
    const mg = ev.minigame && MINIGAMES[ev.minigame];
    const expert = g.playsExpert(ev.id);
    if (!mg || !g.startEvent(ev.id)) return;
    // A Rift Echo play keeps this hour's game to the end, even if the hour turns while it's on.
    if (ev.echo) pinEcho(ev.minigame!);
    this.refresh();
    const songs = !!this.songOf(ev);
    const best = expert ? (g.state.events[ev.echo ? homeEvent(ev.minigame!).id : ev.id]?.bestExpert ?? 0) : this.bestScore(ev);
    const bless = ev.blessing;
    let played: Played | null = null;
    let wantsBoard = false;
    this.minigameOpen = true;
    document.body.classList.add('mg-open');
    runMinigame({
      title: ev.echo ? `${eventGlyph(ev)} ${txt('event.echo.title', { game: mg.title.replace(/^[^\p{L}]+/u, '') })}` : mg.title,
      intro: (ev.echo ? `<p class="mg-bless">${tx('event.echo.intro')}</p>` : '') + (expert ? `<p class="mg-expert">${tx('event.expert.intro')}</p>` : '') + mg.intro + (bless ? `<p class="mg-bless">${blessingIntro(g, ev)}</p>` : ''),
      expert,
      // A Rift Echo plays its game on that game's own ground, not the Rift's.
      area: ev.echo ? homeEvent(ev.minigame!).area : ev.area,
      decor: mg.decor,
      room: mg.room,
      backdrop: mg.backdrop,
      lives: mg.lives,
      best,
      stars: minigameStars(ev, expert),
      choices: songs
        ? {
            label: txt('song.title'),
            pick: g.songPick,
            items: SONGS.map(({ id }) => ({ id, html: this.songHtml(id, expert), locked: !g.songOpen(id), best: g.songBest(id, expert), stars: minigameStars(ev, expert, id), music: SONG_MUSIC[id] })),
            onPick: (id) => {
              g.pickSong(id as SongId);
              this.hooks.save();
            },
          }
        : undefined,
      create: mg.create,
      landscape: mg.landscape,
      music: MINIGAME_MUSIC[ev.minigame!],
      onEnd: (score) => {
        this.beforeMinigamePays();
        const song = songs ? g.songPick : undefined;
        const was = song ? g.songBest(song, expert) : best;
        const before = g.buffLeft(ev.minigame!);
        const r = g.finishMinigame(ev.id, score, expert, true, song);
        const buff = MINIGAME_BUFFS[ev.minigame!];
        const gained = g.buffLeft(ev.minigame!) - before;
        const buffLine = gained > 0 ? `<p class="mg-bless">${txt('app.playMinigame_onEnd.now', { v: eventGlyph(ev), name: buff.name, v2: buff.kind === 'timed' ? fmtTime(gained) : `${Math.round(gained)} charge${Math.round(gained) > 1 ? 's' : ''}`, v3: this.buffAmount(ev.minigame!) })}</p>` : '';
        const xb = expert ? EXPERT_BUFFS[ev.minigame!] : undefined;
        const xs = g.starsFor(ev.id, score, expert, song);
        const xNow = !xb ? '' : xb.kind === 'timed' ? ` ${txt('app.playMinigame_onEnd.now2', { xs, v: fmtTime(g.expertLeft(ev.minigame!)) })}` : xb.kind === 'charges' ? `${txt('app.playMinigame_onEnd.charge', { v: g.expertCharges(ev.minigame!), s: g.expertCharges(ev.minigame!) === 1 ? '' : 's' })}` : '';
        const xLine = xb && xs > 0 ? `<p class="mg-bless">${eventGlyph(ev)} ${xb.name}${xNow}: ${xb.desc(xs)}</p>` : '';
        const record = `<p class="mg-stars">${rankStars(xs, expert ? 5 : 3)}</p>${score > was && was > 0 ? `<p class="mg-best">${tx('minigame.screen.newBest')}</p>` : ''}`;
        const tier = g.blessingFor(ev.id, score);
        const held = bless ? g.state.blessings[bless.kind] : 0;
        const blessed = bless && tier > 0 ? `<p class="mg-bless">${txt('app.playMinigame_onEnd.blessedYourRollExtra', { v: bless.kind === 'refine' ? txt('app.playMinigame_onEnd.refines') : txt('app.playMinigame_onEnd.enchants'), held, s: held > 1 ? 's' : '', v3: Math.round(g.perfectChance(held) * 100) })}</p>` : '';
        // Where this score places on the leaderboards (once it's gone up, when uploads are on).
        const home = ev.echo ? homeEvent(ev.minigame!).id : ev.id;
        played = { home, expert, score, ev, song, aim: !!xb?.target && xs > 0, hunt: !!r.hunt };
        let ranks = '';
        if (score > 0 && ACCOUNTS_READY) {
          const note = uploadsOn() && !signedIn() ? `<br><small>${tx('leaderboard.signInPlay')}</small>` : g.state.settings.lbUpload === false ? `<br><small>${tx('leaderboard.offPlay')}</small>` : '';
          ranks = `<p class="mg-bless mg-rank"><span></span>${note}</p>`;
          void scoreRanks(home, expert, score, song).then((rk) => {
            const line = document.querySelector('.mg-rank span');
            if (line && rk) line.innerHTML = this.rankLine(rk, true);
          });
        }
        return `${record}<p>${score > 0 ? rewardText(r) : tx('minigame.screen.none')}</p>${buffLine}${xLine}${blessed}${ranks}`;
      },
      board: ACCOUNTS_READY ? { label: txt('leaderboard.button'), pick: () => (wantsBoard = true) } : undefined,
      onCancel: () => {
        g.cancelMinigame(ev.id);
        this.hooks.save();
      },
      onClose: () => {
        pinEcho(null);
        this.beforeMinigamePays();
        this.minigameOpen = false;
        document.body.classList.remove('mg-open');
        this.hooks.save();
        this.refresh();
        this.afterMinigame(played, wantsBoard);
      },
    });
  }

  /**
   * A minigame closed (Collect or Leaderboard): the first time, whether to put scores on the leaderboards is asked
   * first; then the board opens, if that's what was picked.
   */
  private afterMinigame(played: Played | null, board: boolean): void {
    const go = () => {
      if (board && played) this.openLeaderboards(boardFor(played.home, played.expert, played.song)?.id);
    };
    const next = () => {
      if (ACCOUNTS_READY && played && played.score > 0 && this.game.state.settings.lbUpload === null) return this.askUploads(go);
      go();
    };
    // An Expert play that earned an aimed buff: its target is picked first (Wilhelm's Hunt goes once it is).
    if (played?.aim) {
      const p = played;
      return this.openTargetPicker(p.ev, (picked) => {
        if (p.hunt) this.wilhelmPicked(picked ?? this.game.expertTarget('shootingGallery'));
        next();
      });
    }
    next();
  }

  /** Wilhelm's Hunt, its Guardian picked: he slays it, and says so. */
  private wilhelmPicked(area: string): void {
    const g = this.game;
    if (!g.wilhelmHunt(area as AreaId)) return;
    this.toast(`${txt('app.wilhelmPicked.wilhelmSlewThe', { v: guardianName(area as AreaId) })}`);
    this.hooks.save();
    this.refresh();
  }

  /**
   * An aimed Expert buff's target, picked on a page of its own (after an Expert play that earns the buff, or from its
   * Details page), headed like the Item Prestige page: the minigame's icon, the buff's name and what the pick does.
   * Below, a monster buff lists the monsters of every unlocked area in the Bestiary's layout (each area folding, as
   * there), an area buff every unlocked area's card, Wilhelm's Hunt the areas whose Guardian you've beaten. Tapping
   * one picks it and closes the page; `then` runs once it's closed, with the pick (null if closed without one).
   */
  private openTargetPicker(ev: EventDef, then?: (picked: string | null) => void): void {
    const g = this.game;
    const mg = ev.minigame!;
    const xb = EXPERT_BUFFS[mg];
    if (!xb?.target) return then?.(null);
    if (this.detail) this.dropDetail();
    const stars = xb.kind === 'timed' ? (g.state.expertBuffs[mg]?.stars ?? 1) : 1;
    const view = el('div', 'hunter-detail settings prestige-page floating-close target-picker');
    view.innerHTML = `
      <div class="hd-scroll">
        <div class="hd-hero hero-head">
          <div class="hunter-art big" style="--hc:#ffb03a">${ev.sprite ? sprite(ev.sprite) : `<i>${ev.icon}</i>`}</div>
          <div class="hd-title hero-plate">
            <h2>${esc(xb.name)}</h2>
            <div class="hd-sub"><span>${esc(xb.pick?.(stars) ?? xb.desc(stars))}</span></div>
          </div>
        </div>
      </div>
      <button class="hd-close hd-float-close" aria-label="${txt('app.openTargetPicker.close')}">✕</button>`;
    document.body.appendChild(view);
    const body = $('.hd-scroll', view);
    let done = false;
    const close = (picked: string | null) => {
      if (done) return;
      done = true;
      if (picked) {
        g.setExpertTarget(mg, picked);
        this.hooks.save();
      }
      this.closeHunterDetail();
      then?.(picked);
    };
    $('.hd-close', view).addEventListener('click', () => close(null));
    this.detail = { el: view, refreshers: [] };
    const current = g.expertTarget(mg);
    const areas = AREAS.map((a) => a.id).filter((a) => g.isAreaUnlocked(a));
    if (xb.target === 'monster') {
      for (const areaId of areas) {
        const title = el('button', 'section-title settings-cat beast-area') as HTMLButtonElement;
        title.type = 'button';
        title.innerHTML = `<span class="sc-name">${areaDef(areaId).name}${areaTagHtml(g, areaId)}</span><span class="sc-arrow">›</span>`;
        title.classList.toggle('ub', g.isUnbound(areaId));
        const grid = el('div', 'hunter-grid');
        const draw = () => {
          const open = !closedBeastAreas.has(areaId);
          title.classList.toggle('open', open);
          title.setAttribute('aria-expanded', String(open));
          grid.classList.toggle('hidden', !open);
        };
        title.addEventListener('click', () => {
          if (!closedBeastAreas.delete(areaId)) closedBeastAreas.add(areaId);
          saveClosedBeastAreas();
          draw();
        });
        draw();
        for (const def of areaEnemies(areaId)) {
          const open = g.isUnlocked(def.id);
          const tile = el('button', `hunter-tile beast-tile${g.isUnbound(areaId) ? ' ub' : ''}${open ? '' : ' beast-locked'}${def.id === current ? ' selected' : ''}`) as HTMLButtonElement;
          tile.innerHTML = `<canvas class="bt-portrait"></canvas><span class="ht-name">${def.name}</span>`;
          tile.disabled = !open;
          tile.addEventListener('click', () => close(def.id));
          grid.appendChild(tile);
          queuePortrait($<HTMLCanvasElement>('canvas', tile), def.id);
        }
        body.append(title, grid);
      }
      return;
    }
    // Area cards: every unlocked area (Wilhelm's Hunt: those whose Guardian you've beaten).
    const pickable = xb.target === 'guardian' ? g.huntableGuardians : areas;
    const grid = el('div', 'area-grid tp-areas');
    for (const id of pickable) {
      const a = areaDef(id);
      const tile = el('button', `area-tile${id === current ? ' selected' : ''}`) as HTMLButtonElement;
      tile.style.setProperty('--ac', a.palette[2]);
      tile.innerHTML = `<i>${a.icon}</i><span>${xb.target === 'guardian' ? guardianName(id) : `${a.name}${areaTagHtml(g, id)}`}</span>`;
      tile.addEventListener('click', () => close(id));
      grid.appendChild(tile);
    }
    body.appendChild(grid);
  }

  /** Turn on leaderboard uploads? (Asked once, after a first minigame; Settings changes it after.) */
  private askUploads(then: () => void): void {
    const u = currentUser();
    const name = u && !u.uid.startsWith('dev-') ? boardName(u.uid, this.game.state.lbRoll) : boardName('example', 0);
    this.showModal(`<h2>${tx('leaderboard.askTitle')}</h2>${txp('leaderboard.askBody', { name: esc(name) })}`, [
      {
        label: txt('leaderboard.askNo'),
        secondary: true,
        action: () => {
          setUploads(false);
          then();
        },
      },
      {
        label: txt('leaderboard.askYes'),
        action: () => {
          setUploads(true);
          if (!signedIn()) this.toast(txt('leaderboard.askSignIn'));
          then();
        },
      },
    ]);
  }

  /**
   * The Time Eater persists: brought to half its health, it stopped time, shattered every shield and faded away. Shown
   * once it's gone from the field. Before Regression is open, it points to the Time Release its shards craft.
   */
  private showTimeEaterPersists(): void {
    this.lastPopup = performance.now();
    setTimeout(() => {
      this.lastPopup = performance.now();
      const g = this.game;
      const title = `<h2 class="persist-title">${tx('popup.timeEaterPersists.title')}</h2>`;
      if (!g.canRegress)
        this.showModal(`${title}${txp('popup.timeEaterPersists.first', { rift: areaDef('rift').name, shards: materialDef('timeShard').name, item: itemDef('timeRelease').name })}`, [
          { label: txt('popup.timeEaterPersists.ok'), secondary: true },
          {
            label: txt('popup.timeEaterPersists.craft'),
            action: () => {
              this.dropDetail();
              this.invSub = 'crafting';
              this.craftFilter = { ...NO_FILTER };
              this.setTab('inventory');
              // The Time Release (first in the list) lights up for a moment.
              const tile = this.panel.querySelector<HTMLElement>('[data-item="timeRelease"]');
              if (tile) {
                tile.scrollIntoView({ block: 'center' });
                tile.classList.add('tile-flash');
                setTimeout(() => tile.classList.remove('tile-flash'), 1400);
              }
            },
          },
        ]);
      else
        this.showModal(`${title}${txp('popup.timeEaterPersists.again', { n: String(g.state.regression.runs) })}`, [
          { label: txt('popup.timeEaterPersists.ok'), secondary: true },
          { label: txt('popup.timeEaterPersists.regress'), action: () => this.openRegression('regress') },
        ]);
    }, PERSISTS_POPUP_DELAY);
  }

  /** The Time Release is crafted: Regression is open, from the menu. */
  private showRegressionUnlocked(): void {
    this.lastPopup = performance.now();
    this.closeFieldCard();
    this.showModal(`<h2>${tx('popup.regressionUnlocked.title')}</h2>${txp('popup.regressionUnlocked.body', {})}`, [
      { label: txt('popup.regressionUnlocked.ok'), secondary: true },
      { label: txt('popup.regressionUnlocked.regress'), action: () => this.openRegression('regress') },
    ]);
    this.refresh();
  }

  private showTimeEaterSlain(): void {
    this.lastPopup = performance.now();
    this.showModal(`<h2>${tx('popup.timeEaterSlain.title')}</h2>${txp('popup.timeEaterSlain.body', {})}`, [{ label: txt('popup.timeEaterSlain.ok') }]);
  }

  /** The Areas tab opens with the second area (the Fey Grove). */
  private get areasOpen(): boolean {
    return this.game.unlockedAreas.length > 1;
  }

  /** Tapping the greyed-out Areas tab explains how to open it. */
  private showAreasLocked(): void {
    const v = { woods: areaDef('forest').name, grove: areaDef('glade').name, kills: fmt(areaDef('forest').mastery) };
    this.showModal(`<h2>${tx('popup.areasLocked.title')}</h2>${txp('popup.areasLocked.body', v)}`, [{ label: txt('popup.areasLocked.ok') }]);
  }

  /** Tapping the greyed-out Events tab explains how to open it. */
  private showEventsLocked(): void {
    const forest = areaDef('forest');
    const first = EVENTS.find((e) => e.area === 'forest')!; // listed in unlock order
    const kills = Math.min(this.game.eventProgress(first.id), first.unlockKills);
    const v = { count: fmt(first.unlockKills), noun: unlockNoun(first), area: forest.name, event: first.name, progress: `${fmt(kills)} / ${fmt(first.unlockKills)}` };
    this.showModal(`<h2>${tx('popup.eventsLocked.title')}</h2>${txp('popup.eventsLocked.body', v)}`, [{ label: txt('popup.eventsLocked.ok') }]);
  }

  /**
   * The one-time tips, in the order they're offered: when each is due, how it's marked as given (so it isn't
   * offered again) and how it's shown (`replay` shows it without marking it, as Tutorials and the envelope do).
   */
  private tips(): Array<{ id: TipId; title: string; ready: () => boolean; mark: () => void; show: (replay: boolean) => void }> {
    const g = this.game;
    const s = g.state;
    return [
      { id: 'events', title: txt('popup.events.title'), ready: () => g.eventsOpen && !s.flags.eventsIntro, mark: () => (s.flags.eventsIntro = true), show: (r) => this.showEventsIntro(r) },
      { id: 'train', title: txt('popup.train.title'), ready: () => !s.flags.trainIntro && s.gold >= g.trainPurchase('main', 1).cost, mark: () => (s.flags.trainIntro = true), show: (r) => this.showTrainIntro(r) },
      { id: 'wolf', title: txt('popup.wolf.title'), ready: () => !s.flags.wolfIntro && !s.bestiary.wolf.unlocked && s.gold >= enemyUnlockCost(enemyDef('wolf')), mark: () => (s.flags.wolfIntro = true), show: (r) => this.showWolfIntro(r) },
      { id: 'craft', title: txt('popup.craft.title'), ready: () => !s.flags.craftIntro && !!this.firstCraftable(), mark: () => (s.flags.craftIntro = true), show: (r) => this.showCraftIntro(r) },
      { id: 'empower', title: txt('popup.empower.title'), ready: () => !s.flags.empowerIntro && g.empowerUnlocked, mark: () => (s.flags.empowerIntro = true), show: (r) => this.showEmpowerIntro(r) },
      { id: 'minigames', title: txt('popup.minigames.title'), ready: () => !s.flags.minigameIntro && g.eventUnlocked('huntingPractice'), mark: () => (s.flags.minigameIntro = true), show: (r) => this.showMinigameIntro(r) },
      { id: 'quests', title: txt('popup.quests.title'), ready: () => !s.flags.questsIntro && g.questsOpen, mark: () => g.openQuestLog(), show: (r) => this.showQuestsIntro(r) },
      { id: 'quickTrain', title: txt('popup.quickTrain.title'), ready: () => !s.flags.quickTrainIntro && this.firstAtLevel(QUICK_TRAIN_TIP_LEVEL), mark: () => (s.flags.quickTrainIntro = true), show: (r) => this.showQuickTrainIntro(r) },
      { id: 'salvage', title: txt('popup.salvageTip.title'), ready: () => !s.flags.salvageIntro && g.autoSalvageOpen && s.inventory.length >= SALVAGE_TIP_ITEMS, mark: () => (s.flags.salvageIntro = true), show: (r) => this.showSalvageIntro(r) },
      { id: 'unbound', title: txt('popup.unbound.title'), ready: () => !s.flags.unboundIntro && s.regression.ubEntered.includes('forest'), mark: () => (s.flags.unboundIntro = true), show: (r) => this.showUnboundIntro(r) },
      // An announcement for everyone (a new player gets it once past their first training tip).
      { id: 'feedback', title: txt('popup.feedback.title'), ready: () => !s.flags.feedbackIntro && s.flags.trainIntro, mark: () => (s.flags.feedbackIntro = true), show: (r) => this.showFeedbackIntro(r) },
    ];
  }

  /** Back from time away: every tip that came due goes behind the envelope instead of popping up. */
  collectAwayTips(): void {
    const s = this.game.state;
    if (!s.flags.welcome) return;
    for (const t of this.tips()) {
      // An announcement (or the word on Unbound areas) pops up when you're back rather than waiting in the envelope.
      if (!t.ready() || t.id === 'feedback' || t.id === 'unbound') continue;
      t.mark();
      if (!s.mailbox.includes(t.id)) s.mailbox.push(t.id);
    }
    this.refresh();
  }

  /** The envelope's window: "While you were away…" and the tips waiting there, each opening its pop-up. */
  openMailbox(): void {
    const s = this.game.state;
    const tips = this.tips();
    s.mailbox = s.mailbox.filter((id) => tips.some((t) => t.id === id));
    if (!s.mailbox.length) return;
    const list = s.mailbox.map((id) => `<button class="mail-item" data-tip="${id}">${esc(tips.find((t) => t.id === id)!.title)}<span>›</span></button>`).join('');
    this.showModal(`<h2>${tx('popup.mailbox.title')}</h2>${txp('popup.mailbox.body')}<div class="mail-list">${list}</div>`, [{ label: txt('popup.mailbox.close'), secondary: true }]);
    this.modal.querySelectorAll<HTMLButtonElement>('.mail-item').forEach((b) =>
      b.addEventListener('click', () => {
        const t = tips.find((x) => x.id === b.dataset.tip);
        if (!t) return;
        // Its pop-up's buttons take it out of the envelope: one that goes somewhere closes everything, the other
        // comes back here while more are waiting.
        this.fromMail = t.id;
        t.show(true);
      }),
    );
  }

  /** The tip just opened from the envelope (see openMailbox), until its pop-up is up. */
  private fromMail: TipId | null = null;

  /** Shown once, the very first time the game opens. */
  showWelcome(replay = false): void {
    if (!replay) this.game.state.flags.welcome = true;
    this.showModal(`<h2>${tx('popup.welcome.title')}</h2>${txp('popup.welcome.body', { settings: sprite(MENU_SPRITES.settings) })}`, [
      { label: txt('popup.welcome.name'), secondary: true, action: () => this.openSettings('name') },
      { label: txt('popup.welcome.go') },
    ]);
  }

  /** An Unbound area's first arrival is playing (see unboundReveal). */
  private revealing = false;

  /**
   * The first time in an area since it became Unbound: the screen shakes gently under an iridescent glow, the area's
   * name comes up over the battlefield, and "Unbound" is etched under it, sparks flying off. The Unbound Woods, the
   * first of them, is followed by its pop-up.
   */
  private unboundReveal(): void {
    const g = this.game;
    const area = g.area;
    this.revealing = true;
    g.state.regression.ubEntered.push(area);
    this.hooks.save();
    this.closeFieldCard();
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const show = el('div', 'ub-reveal');
    show.innerHTML = `<div class="ubr-glow"></div><div class="ubr-name"><b>${esc(areaDef(area).name)}</b><span class="ubr-tag"><i class="ub-name">${esc(g.areaTag(area))}</i></span></div>`;
    // Over the middle of the battlefield, wherever the layout puts it.
    const at = $('.battle-wrap').getBoundingClientRect();
    Object.assign($('.ubr-name', show).style, { left: `${at.left}px`, width: `${at.width}px`, top: `${at.top + at.height * 0.3}px` });
    document.body.appendChild(show);
    if (!calm) document.body.classList.add('ub-shaking');
    sfx('unlock');
    for (const t of [0, 260, 520]) setTimeout(buzz, t);
    const tag = $('.ubr-tag', show);
    tag.style.visibility = 'hidden';
    setTimeout(() => {
      tag.style.visibility = '';
      buzz();
      revealWithPixels(tag, REVEAL_PIXELS.unbound, 1, () => {}, ETCH_REVEAL);
    }, UNBOUND_FX.etch);
    setTimeout(() => {
      show.remove();
      document.body.classList.remove('ub-shaking');
      this.revealing = false;
      this.lastPopup = performance.now();
      // (Anything opened meanwhile, like an area's page, comes first: the tips bring this up after it.)
      if (area === 'forest' && !g.state.flags.unboundIntro && !this.modalClose && !this.detail) this.showUnboundIntro();
    }, UNBOUND_FX.ms);
  }

  /** Shown once, after the first arrival in the Unbound Woods: where to spend your time from now on. */
  private showUnboundIntro(replay = false): void {
    if (!replay) this.game.state.flags.unboundIntro = true;
    // (Secondary: opened from the envelope, it goes back there while other tips wait.)
    this.showModal(`<h2>${tx('popup.unbound.title')}</h2>${txp('popup.unbound.body')}`, [{ label: txt('popup.unbound.ok'), secondary: true }]);
  }

  /** Travels (`go`), with a word first when that leaves an Unbound area for a normal one (until told not to show it). */
  private travelFrom(to: AreaId, go: () => void): void {
    const g = this.game;
    if (!g.state.settings.leaveUnboundPopup || !g.isAreaUnlocked(to) || !g.isUnbound(g.area) || g.isUnbound(to)) return go();
    // An event may have started since it was asked.
    const leave = () => (g.eventRunning ? undefined : go());
    this.showModal(`<h2>${tx('popup.leaveUnbound.title')}</h2>${txp('popup.leaveUnbound.body')}`, [
      {
        label: txt('popup.leaveUnbound.never'),
        secondary: true,
        action: () => {
          g.state.settings.leaveUnboundPopup = false;
          leave();
        },
      },
      { label: txt('popup.leaveUnbound.ok'), action: leave },
    ]);
  }

  /** The first recipe (gear or Upgrade) you have the materials for, if any. */
  private firstCraftable(): string | null {
    const g = this.game;
    const gear = GEAR.find((gd) => this.gearKnown(gd) && g.canCraftGear(gd.id));
    if (gear) return gear.name;
    return ITEMS.find((it) => g.canCraft(it.id))?.name ?? null;
  }

  /** Shown once, when you first have the materials to craft something. */
  private showCraftIntro(replay = false): void {
    if (!replay) this.game.state.flags.craftIntro = true;
    const first = this.firstCraftable();
    this.showModal(
      `<h2>${tx('popup.craft.title')}</h2>${first ? txp('popup.craft.ready', { item: first }) : txp('popup.craft.waiting')}${txp('popup.craft.body')}`,
      [
        { label: txt('popup.craft.later'), secondary: true },
        {
          label: txt('popup.craft.go'),
          action: () => {
            this.dropDetail();
            this.invSub = 'crafting';
            this.setTab('inventory');
          },
        },
      ],
    );
  }

  /** Shown once, when you can first afford to unlock the wolf: also how to raise the menu to full screen. */
  private showWolfIntro(replay = false): void {
    if (!replay) this.game.state.flags.wolfIntro = true;
    this.showModal(`<h2>${tx('popup.wolf.title')}</h2>${txp('popup.wolf.body')}`, [
      { label: txt('popup.wolf.later'), secondary: true },
      { label: txt('popup.wolf.go'), action: () => this.goTo('beasts') },
    ]);
  }

  /** Shown once, when the 100th slime falls: Empower opens in the Bestiary. */
  private showEmpowerIntro(replay = false): void {
    if (!replay) this.game.state.flags.empowerIntro = true;
    if (this.tab === 'beasts') this.setTab('beasts', true);
    this.showModal(`<h2>${tx('popup.empower.title')}</h2>${txp('popup.empower.body', { kills: EMPOWER_UNLOCK_KILLS })}`, [
      { label: txt('popup.empower.later'), secondary: true },
      { label: txt('popup.empower.go'), action: () => this.goTo('beasts') },
    ]);
  }

  /** Shown once, the first time you can afford to train your Hunter. */
  private showTrainIntro(replay = false): void {
    if (!replay) this.game.state.flags.trainIntro = true;
    this.showModal(`<h2>${tx('popup.train.title')}</h2>${txp('popup.train.body')}`, [
      { label: txt('popup.train.later'), secondary: true },
      { label: txt('popup.train.go'), action: () => this.goTo('hunters') },
    ]);
  }

  /** Shown once, when you first arrive in the Restless Graveyard: the quest log opens. */
  private showQuestsIntro(replay = false): void {
    if (!replay) this.game.openQuestLog();
    const v = { area: areaDef('graveyard').name, daily: DAILY_QUEST_COUNT, gemsDaily: GEMS_DAILY, weekly: WEEKLY_QUEST_COUNT, gemsWeekly: GEMS_WEEKLY, checkin: GEMS_CHECKIN };
    this.showModal(`<h2>${tx('popup.quests.title')}</h2>${txp('popup.quests.body', v)}`, [
      { label: txt('popup.quests.later'), secondary: true },
      { label: txt('popup.quests.go'), action: () => this.openQuests() },
    ]);
  }

  /** Has any Hunter (yours or a recruit) or unlocked monster reached `level`? */
  private firstAtLevel(level: number): boolean {
    const g = this.game;
    if (g.levelOf('main') >= level || HUNTERS.some((h) => g.state.hunters[h.id].recruited && g.levelOf(h.id) >= level)) return true;
    return ENEMIES.some((e) => g.state.bestiary[e.id]?.unlocked && g.monsterLevelInfo(e.id).level >= level);
  }

  /** Shown once, when a Hunter or a monster first reaches Lv 5: holding Train or Empower, and holding a card's Expand. */
  private showQuickTrainIntro(replay = false): void {
    if (!replay) this.game.state.flags.quickTrainIntro = true;
    // (Secondary: opened from the envelope, it goes back there while other tips wait.)
    this.showModal(`<h2>${tx('popup.quickTrain.title')}</h2>${txp('popup.quickTrain.body')}`, [{ label: txt('popup.quickTrain.ok'), secondary: true }]);
  }

  /** Shown once, when the inventory reaches SALVAGE_TIP_ITEMS pieces: how to salvage (Mass and Auto Salvage). */
  private showSalvageIntro(replay = false): void {
    if (!replay) this.game.state.flags.salvageIntro = true;
    this.showModal(`<h2>${tx('popup.salvageTip.title')}</h2>${txp('popup.salvageTip.body')}`, [
      { label: txt('popup.salvageTip.later'), secondary: true },
      {
        label: txt('popup.salvageTip.go'),
        action: () => {
          this.invSub = 'equipment';
          this.goTo('inventory');
        },
      },
    ]);
  }

  /** Shown once: Submit Feedback is in Settings. */
  private showFeedbackIntro(replay = false): void {
    if (!replay) this.game.state.flags.feedbackIntro = true;
    this.showModal(`<h2>${tx('popup.feedback.title')}</h2>${txp('popup.feedback.body', { settings: sprite(MENU_SPRITES.settings) })}`, [
      { label: txt('popup.feedback.later'), secondary: true },
      { label: txt('popup.feedback.go'), action: () => this.openSettings('feedback') },
    ]);
  }

  /** Shown once, when the first Guardian Challenge unlocks. */
  private showEventsIntro(replay = false): void {
    if (!replay) this.game.state.flags.eventsIntro = true;
    const ready = this.game.eventUnlocked('guardian-forest') ? eventDef('guardian-forest').name : eventDef('slimeSwarm').name;
    const v = { event: ready, area: areaDef('forest').name, cap: ENERGY_MAX, capNoAds: ENERGY_MAX_NO_ADS, regen: span(ENERGY_REGEN), ad: ENERGY_AD, ads: ENERGY_ADS_PER_DAY };
    this.showModal(`<h2>${tx('popup.events.title')}</h2>${txp('popup.events.ready', v)}${txp('popup.events.body', v)}`, [
      { label: txt('popup.events.later'), secondary: true },
      { label: txt('popup.events.go'), action: () => (this.game.eventsOpen ? this.goTo('events') : this.showEventsLocked()) },
    ]);
  }

  // ---- "New" marks: what the player hasn't looked at yet ----

  private seenCache = new Map<string, { arr: string[]; len: number; set: Set<string> }>();

  private seenSet(kind: 'recipes' | 'beasts' | 'events'): Set<string> {
    const arr = this.game.state.seen[kind];
    let c = this.seenCache.get(kind);
    if (!c || c.arr !== arr || c.len !== arr.length) this.seenCache.set(kind, (c = { arr, len: arr.length, set: new Set(arr) }));
    return c.set;
  }

  private markSeen(kind: 'recipes' | 'beasts' | 'events', id: string): void {
    // Tabs built behind the loading screen (preload) haven't been looked at.
    if (this.preloading || this.seenSet(kind).has(id)) return;
    this.game.state.seen[kind].push(id);
  }

  /**
   * Whether an Upgrade's recipe shows in Crafting: unlike gear (shown once any of its materials turns up), only once
   * you've had every material it needs, enough to craft it. After that it stays (remembered in the save), as it
   * does once crafted. A Totem's shows as gear's does, once you've found each of its materials (it takes going back
   * for its Guardian, so you have to know it's there).
   */
  private upgradeShown(id: (typeof ITEMS)[number]['id']): boolean {
    const key = `upgrade:${id}`;
    if (this.game.state.items[id] > 0 || this.seenSet('recipes').has(key)) return true;
    if (itemDef(id).raises) return (Object.keys(this.game.itemCostNow(id)) as MaterialId[]).every((m) => this.game.gatheredThisRun(m));
    if (!this.game.canCraft(id)) return false;
    this.markSeen('recipes', key);
    return true;
  }

  /** A recipe you can now see but haven't opened. */
  private newRecipe(gd: GearDef): boolean {
    return !gd.starter && !this.seenSet('recipes').has(gd.id) && this.gearKnown(gd);
  }

  /** A monster you can now afford to unlock and haven't looked at yet (ones already unlocked, like each area's first, don't count). */
  private newBeast(def: EnemyDef): boolean {
    const g = this.game;
    if (this.seenSet('beasts').has(def.id) || g.state.bestiary[def.id].unlocked) return false;
    return g.canUnlockEnemy(def.id);
  }

  /** An event that's ready to start and hasn't been seen in the Events tab since it became ready. */
  private newEvent(id: string): boolean {
    return this.game.eventReady(id) && !this.seenSet('events').has(id);
  }

  /**
   * Keeps the seen lists in step: a save from before them counts everything it already had as seen, and an event
   * that's running or cooling down drops out so it's new again when it's next ready.
   */
  private syncSeen(): void {
    const g = this.game;
    const seen = g.state.seen;
    if (!seen.init) {
      seen.init = true;
      seen.recipes = GEAR.filter((gd) => !gd.starter && this.gearKnown(gd)).map((gd) => gd.id);
      seen.beasts = ENEMIES.filter((e) => g.state.bestiary[e.id].unlocked).map((e) => e.id);
      seen.gearUid = g.state.nextGearUid - 1;
    }
    if (seen.events.some((id) => !g.eventReady(id))) seen.events = seen.events.filter((id) => g.eventReady(id));
  }

  /** Switches tab from anywhere, closing a full-screen view (e.g. Tutorials) on the way. */
  private goTo(tab: Tab): void {
    this.dropDetail();
    this.setTab(tab);
  }

  // ---- Menu (top right): Tutorials, Journal, Settings, Quit ----

  private openMenu(): void {
    const unread = this.game.unreadJournal().length;
    const item = (id: string, icon: string, name: string, extra = '') => `<button type="button" class="menu-item" data-menu="${id}"><span class="mi-icon">${icon}</span><span class="mi-name">${name}</span>${extra}</button>`;
    this.showModal(
      `<h2>${tx('menu.main.title')}</h2><div class="menu-list">
        ${item('account', sprite(MENU_SPRITES.account), tx('menu.main.account'))}
        ${item('tutorials', sprite(MENU_SPRITES.tutorials), tx('menu.main.tutorials'))}
        ${item('journal', sprite(MENU_SPRITES.journal), tx('menu.main.journal'), unread ? `<span class="alert-mark" title="${esc(txt('tip.markers.journalNew', { n: unread }))}"></span>` : '')}
        ${item('leaderboards', sprite(MENU_SPRITES.leaderboards), tx('menu.main.leaderboards'))}
        ${item('shop', sprite(MENU_SPRITES.shop), tx('menu.main.shop')).replace('class="menu-item"', 'class="menu-item mi-gold"')}
        ${this.game.canRegress ? item('regression', sprite(SHARD_ICON), tx('menu.main.regression')).replace('class="menu-item"', 'class="menu-item mi-shard"') : ''}
        ${this.game.prestigeOpen ? item('prestige', sprite(PRESTIGE_MENU_SPRITE), tx('menu.main.prestige'), this.prestigeWaiting() ? `<span class="alert-mark" title="A piece is ready to Prestige"></span>` : '').replace('class="menu-item"', 'class="menu-item mi-prestige"') : ''}
        ${item('settings', sprite(MENU_SPRITES.settings), tx('menu.main.settings'))}
        ${item('quit', sprite(MENU_SPRITES.quit), tx('menu.main.quit'))}
      </div>`,
      [{ label: txt('menu.main.close'), secondary: true }],
    );
    const open: Record<string, () => void> = {
      account: () => this.openAccount(),
      tutorials: () => this.openTutorials(),
      journal: () => this.openJournal(),
      settings: () => this.openSettings(),
      shop: () => this.openShop(),
      leaderboards: () => this.openLeaderboards(),
      regression: () => this.openRegression(),
      prestige: () => this.openPrestige(),
      quit: () => this.confirmQuit(),
    };
    this.modal.querySelectorAll<HTMLElement>('[data-menu]').forEach((b) =>
      b.addEventListener('click', () => {
        this.modalClose?.();
        open[b.dataset.menu!]();
      }),
    );
  }

  private confirmQuit(): void {
    this.showModal(`<h2>${tx('popup.quit.title')}</h2>${txp('popup.quit.body')}`, [
      { label: txt('popup.quit.no'), secondary: true },
      {
        label: txt('popup.quit.yes'),
        action: () => {
          this.hooks.save();
          void CapApp.exitApp().catch(() => window.close());
        },
      },
    ]);
  }

  // ---- Feedback (top of Settings) ----

  /** Submit Feedback: pick what it's about, type it out, Send. It goes with the game's version, device and progress. */
  private feedbackCard(): HTMLElement {
    const g = this.game;
    const card = el('div', 'card feedback-card');
    const kinds: Record<FeedbackKind, string> = { bug: txt('settings.feedback.bug'), qol: txt('settings.feedback.qol'), request: txt('settings.feedback.request'), other: txt('settings.feedback.other') };
    card.innerHTML = `<div class="setting-name">${tx('settings.feedback.title')}</div><p>${tx('settings.feedback.blurb')}</p>
      <div class="segmented two-rows fb-kinds">${FEEDBACK_KINDS.map((k) => `<button type="button" data-v="${k}">${kinds[k]}</button>`).join('')}</div>
      <textarea class="fb-text" rows="5" maxlength="${FEEDBACK_MAX}" placeholder="${esc(txt('settings.feedback.placeholder'))}"></textarea>
      <div class="fb-foot"><small class="fb-count"></small><button type="button" class="buy fb-send">${tx('settings.feedback.send')}</button></div>
      <small class="fb-note">${tx('settings.feedback.note')}</small>
      <label class="fb-save"><input type="checkbox" checked><span><b>${tx('settings.feedback.withSave')}</b><small>${tx('settings.feedback.withSaveNote')}</small></span></label>`;
    let kind: FeedbackKind = 'bug';
    const area = $('.fb-text', card) as HTMLTextAreaElement;
    const send = $('.fb-send', card) as HTMLButtonElement;
    const count = $('.fb-count', card);
    const sync = () => {
      card.querySelectorAll<HTMLElement>('.fb-kinds button').forEach((b) => b.classList.toggle('on', b.dataset.v === kind));
      const n = area.value.trim().length;
      count.textContent = `${area.value.length} / ${FEEDBACK_MAX}`;
      send.disabled = n < 3;
    };
    card.querySelectorAll<HTMLElement>('.fb-kinds button').forEach((b) =>
      b.addEventListener('click', () => {
        kind = b.dataset.v as FeedbackKind;
        sync();
      }),
    );
    area.addEventListener('input', sync);
    send.addEventListener('click', () => {
      if (!feedbackReady()) return this.toast(txt('settings.feedback.notReady'));
      const wait = feedbackWait();
      if (wait > 0) return this.toast(txt('settings.feedback.wait', { s: wait }));
      const s = g.state;
      const details = [
        `Build ${__BUILD__}`,
        `Save v${s.version}`,
        `Platform ${Capacitor.getPlatform()}`,
        `Area ${areaDef(s.area).name}`,
        `Hunter Lv ${g.levelOf('main')}`,
        `Areas ${g.unlockedAreas.length}`,
        `Regressions ${s.regression.runs}`,
        `Played ${fmtSpan(s.stats.played)}`,
        `Screen ${window.innerWidth}x${window.innerHeight}`,
        audioStatus(),
        navigator.userAgent,
      ].join(' | ');
      send.disabled = true;
      const withSave = $<HTMLInputElement>('.fb-save input', card).checked;
      void sendFeedback(kind, area.value.trim(), details, withSave ? s : undefined).then(
        () => {
          area.value = '';
          sync();
          this.toast(txt('settings.feedback.sent'));
        },
        (e: Error) => {
          sync();
          this.toast(e.message === 'wait' ? txt('settings.feedback.wait', { s: feedbackWait() }) : txt(e.message === 'unavailable' ? 'settings.feedback.notReady' : 'settings.feedback.failed'));
        },
      );
    });
    sync();
    return card;
  }

  // ---- Leaderboards: each minigame's (normal and Expert) and each Boss Rush event's, today, this week and all-time ----

  /** The board an event's 🏆 opens: the Expert one when Expert is what Play plays; the Rift Echo, the hour's game's. */
  private boardOfEvent(ev: EventDef): string | undefined {
    const home = ev.echo ? homeEvent(echoGame()) : ev;
    return boardFor(home.id, ev.kind === 'minigame' && this.game.playsExpert(ev.id), this.songOf(home))?.id;
  }

  /**
   * The Leaderboards page's list of games, over it: each game (minigame or Boss Rush event) a card, its icon on the
   * left, its name across and an arrow; tapping one picks it (and goes back to its board). ‹ goes back as it was.
   */
  private lbGamePicker(bases: Board[], current: string, pick: (id: string) => void): void {
    const view = el('div', 'hunter-detail settings leaderboards lb-games');
    view.innerHTML = `
      <div class="hd-top"><button class="hd-close" aria-label="${txt('app.lbGamePicker.back')}">‹</button><span>${tx('leaderboard.pickGame')}</span></div>
      <div class="hd-scroll"></div>`;
    document.body.appendChild(view);
    $('.hd-close', view).addEventListener('click', () => view.remove());
    const body = $('.hd-scroll', view);
    for (const b of bases) {
      const ev = eventDef(b.event);
      const icon = this.eventIcon(ev, 'ec-icon');
      const card = el('button', `card lb-game lb-game-card${b.id === current ? ' on' : ''}`) as HTMLButtonElement;
      card.type = 'button';
      card.innerHTML = `${icon.html}<b class="lb-game-name">${esc(ev.name)}</b><span class="lb-arrow">›</span>`;
      icon.draw(card);
      card.addEventListener('click', () => {
        view.remove();
        pick(b.id);
      });
      body.appendChild(card);
    }
  }

  /** "🏆 Today #3 · This week #12 · All-time #140": where a score places. */
  private rankLine(rk: Record<Period, number>, thisScore = false): string {
    const key = { day: 'leaderboard.rankDay', week: 'leaderboard.rankWeek', all: 'leaderboard.rankAll' } as const;
    const parts = (['day', 'week', 'all'] as Period[]).map((p) => txt(key[p], { rank: fmt(rk[p]) })).join(' · ');
    return tx(thisScore ? 'leaderboard.thisScore' : 'leaderboard.ranks', { ranks: parts });
  }

  /**
   * Menu → Leaderboards: pick a game (or Boss Rush event), Normal or Expert, and today's, this week's or the all-time
   * board; the top places, and yours. Signed in, your generated name (and a new one); signed out, a way to sign in.
   */
  openLeaderboards(boardId?: string, period: Period = 'day'): void {
    if (this.detail) this.dropDetail();
    const g = this.game;
    const view = el('div', 'hunter-detail settings leaderboards');
    view.innerHTML = `
      <div class="hd-top"><button class="hd-close" aria-label="${txt('app.openLeaderboards.close')}">✕</button><span>${tx('leaderboard.title')}</span></div>
      <div class="hd-scroll"></div>`;
    document.body.appendChild(view);
    $('.hd-close', view).addEventListener('click', () => this.closeHunterDetail());
    const refreshers: Array<() => void> = [];
    this.detail = { el: view, refreshers };
    const body = $('.hd-scroll', view);
    // The games on offer: each minigame played at least once, ever (one entry for its two boards; never-played games
    // stay hidden, and a Regression doesn't hide them again), then Boss Rush once it's open.
    const rushOpen = g.hasRegFlag('bossRush') || BOARDS.some((b) => b.low && g.state.events[b.event]?.best);
    const bases = BOARDS.filter((b) => !b.expert && !b.song && (eventDef(b.event).kind === 'rush' ? rushOpen : !!g.state.events[b.event]?.played));
    // Expert boards only once that game's Expert version is open.
    const expertOk = (b: Board) => !b.expert || g.expertUnlocked(b.event);
    const asked = boardDef(boardId ?? '');
    if (!bases.length && !asked) {
      body.appendChild(el('p', 'empty', tx('leaderboard.noneYet')));
      return;
    }
    let cur = asked && expertOk(asked) ? asked : asked ? boardDef(asked.id.slice(0, -2))! : boardDef(bases[0].id)!;
    let per = period;

    const who = el('div', 'card lb-who');
    const pick = el('div', 'card lb-pick');
    const list = el('div', 'card lb-list');
    body.append(who, pick, list);
    body.appendChild(el('p', 'hd-note', txt('leaderboard.note')));

    const drawWho = () => {
      if (!ACCOUNTS_READY) return void (who.innerHTML = `<p>${tx('leaderboard.notReady')}</p>`);
      const name = myBoardName();
      if (name && !uploadsOn()) {
        who.innerHTML = `<p>${tx('leaderboard.uploadsOff')}</p><button type="button" class="buy lb-on">${tx('leaderboard.turnOn')}</button>`;
        $('.lb-on', who).addEventListener('click', () => {
          setUploads(true);
          drawWho();
          void drawList();
        });
      } else if (name) {
        who.innerHTML = `<p>${tx('leaderboard.you', { name: esc(name) })}</p><button type="button" class="buy lb-reroll">${tx('leaderboard.reroll')}</button>`;
        const btn = $<HTMLButtonElement>('.lb-reroll', who);
        btn.addEventListener('click', () => {
          btn.disabled = true;
          void rerollName().then((n) => {
            drawWho();
            if (n) this.toast(txt('leaderboard.rerolled', { name: n }));
            void drawList();
          });
        });
      } else {
        who.innerHTML = `<p>${tx('leaderboard.signedOut')}</p><button type="button" class="buy lb-signin">${tx('leaderboard.signIn')}</button>`;
        $('.lb-signin', who).addEventListener('click', () => this.openAccount());
      }
    };

    const drawPick = () => {
      const base = cur.expert ? cur.id.slice(0, -2) : cur.id;
      // Ba'al's songs each have boards of their own (those open to you, or played).
      const songs = eventDef(cur.event).minigame === 'pixieSerenade' ? SONGS.filter((s) => g.songOpen(s.id)) : [];
      const song = cur.song ?? 'magicTemple';
      const mg = !!eventDef(cur.event).minigame && g.expertUnlocked(cur.event);
      // The game: its icon and name, an arrow to the list of games (lbGamePicker).
      const icon = this.eventIcon(eventDef(cur.event), 'ec-icon');
      pick.innerHTML = `<button type="button" class="lb-game">${icon.html}<b class="lb-game-name">${esc(eventDef(cur.event).name)}</b><span class="lb-arrow">›</span></button>
        ${songs.length > 1 ? `<div class="segmented lb-songs">${songs.map((s) => `<button type="button" data-s="${s.id}" class="${s.id === song ? 'on' : ''}">${s.name}</button>`).join('')}</div>` : ''}
        ${mg ? `<div class="segmented lb-mode"><button type="button" data-x="0" class="${cur.expert ? '' : 'on'}">${tx('leaderboard.normal')}</button><button type="button" data-x="1" class="${cur.expert ? 'on' : ''}">${tx('leaderboard.expert')}</button></div>` : ''}
        <div class="subtabs lb-periods">${(['day', 'week', 'all'] as Period[]).map((p) => `<button type="button" data-p="${p}" class="${p === per ? 'on' : ''}">${tx(`leaderboard.${p}`)}</button>`).join('')}</div>
        <small class="lb-resets"></small>`;
      icon.draw($('.lb-game', pick));
      $('.lb-game', pick).addEventListener('click', () =>
        this.lbGamePicker(bases, cur.song ? boardFor(cur.event)!.id : base, (id) => {
          const x = boardDef(`${id}-x`);
          cur = boardDef(cur.expert && x && expertOk(x) ? `${id}-x` : id)!;
          drawPick();
          void drawList();
        }),
      );
      pick.querySelectorAll<HTMLElement>('.lb-songs button').forEach((b) =>
        b.addEventListener('click', () => {
          cur = boardFor(cur.event, cur.expert, b.dataset.s as SongId)!;
          drawPick();
          void drawList();
        }),
      );
      pick.querySelectorAll<HTMLElement>('.lb-mode button').forEach((b) =>
        b.addEventListener('click', () => {
          cur = boardDef(b.dataset.x === '1' ? `${base}-x` : base)!;
          drawPick();
          void drawList();
        }),
      );
      pick.querySelectorAll<HTMLElement>('.lb-periods button').forEach((b) =>
        b.addEventListener('click', () => {
          per = b.dataset.p as Period;
          drawPick();
          void drawList();
        }),
      );
    };
    refreshers.push(() => {
      const r = pick.querySelector('.lb-resets');
      if (r) setText(r, per === 'all' ? '' : txt('leaderboard.resets', { time: fmtTime(Math.max(0, (periodEnds(per, Date.now()) - Date.now()) / 1000)) }));
    });

    const score = (v: number) => (cur.low ? fmtTime(v) : fmt(v));
    let ask = 0;
    const drawList = async () => {
      if (!ACCOUNTS_READY) return void (list.innerHTML = '');
      const n = ++ask;
      list.innerHTML = `<p class="lb-wait">${tx('leaderboard.loading')}</p>`;
      let v: BoardView;
      try {
        v = await loadBoard(cur.id, per);
      } catch {
        if (n === ask) list.innerHTML = `<p class="lb-wait">${tx('leaderboard.offline')}</p>`;
        return;
      }
      if (n !== ask || !list.isConnected) return;
      const mine = myBoardName();
      const row = (rank: number, name: string, sc: number, me: boolean) => `<div class="lb-row${me ? ' me' : ''}${rank <= 3 ? ` top${rank}` : ''}"><span class="lb-rank">${rank}</span><span class="lb-name">${esc(name)}</span><span class="lb-score">${score(sc)}</span></div>`;
      const rows = v.top.map((e) => row(e.rank, e.name, e.score, e.name === mine && v.me?.rank === e.rank));
      const inTop = v.me && v.top.some((e) => e.rank === v.me!.rank && e.name === mine);
      if (v.me && !inTop && mine) rows.push('<div class="lb-gap">⋮</div>', row(v.me.rank, mine, v.me.score, true));
      const foot = !signedIn() || !uploadsOn() ? '' : v.me ? `<p class="lb-mine">${tx('leaderboard.mine', { rank: fmt(v.me.rank), total: fmt(v.total) })}</p>` : `<p class="lb-mine">${tx('leaderboard.notOn')}</p>`;
      list.innerHTML = v.top.length ? `${rows.join('')}${foot}` : `<p class="lb-wait">${tx('leaderboard.empty')}</p>${foot}`;
    };

    drawWho();
    drawPick();
    void drawList();
  }

  /** Account → Earnings: what the last hour, 8 hours or day brought in, playing and away, and the latest times away. */
  private earningsCard(refreshers: Array<() => void>): HTMLElement {
    const g = this.game;
    const card = el('div', 'card earnings-card');
    const periods: Array<[number, string]> = [[3600, tx('menu.earnings.hour')], [8 * 3600, tx('menu.earnings.hours8')], [24 * 3600, tx('menu.earnings.hours24')]];
    card.innerHTML = `<h3>${tx('menu.earnings.title')}</h3><p>${tx('menu.earnings.blurb')}</p>
      <div class="segmented">${periods.map(([s, name]) => `<button type="button" data-v="${s}">${name}</button>`).join('')}</div><div class="earn-body"></div>`;
    let period = 3600;
    const out = $('.earn-body', card);
    const draw = () => {
      card.querySelectorAll<HTMLElement>('.segmented button').forEach((b) => b.classList.toggle('on', Number(b.dataset.v) === period));
      const now = g.clock();
      const log = g.state.earnings;
      const { play, away } = earningsOver(log, period, now);
      const shards = g.state.regression.unlocked;
      const length = (sec: number) => (sec > 0 && sec < 60 ? `${Math.floor(sec)}s` : fmtSpan(sec));
      const row = (name: string, a: string, b: string) => `<div class="st-row"><span>${name}</span><b>${a}</b><b>${b}</b></div>`;
      const trips = log.filter((e) => e.k === 'a').slice(-8).reverse();
      const html = `<div class="stat-table" style="--cols:2"><div class="st-row st-head"><span></span><b>${tx('menu.earnings.playing')}</b><b>${tx('menu.earnings.away')}</b></div>
        ${row(tx('menu.earnings.time'), length(play.sec), length(away.sec))}
        ${row(tx('menu.earnings.gold'), fmt(play.gold), fmt(away.gold))}
        ${row(tx('menu.earnings.materials'), fmt(Math.round(play.mats)), fmt(Math.round(away.mats)))}
        ${shards ? row(tx('menu.earnings.shards'), `+${fmt(Math.round(play.shards))}`, `+${fmt(Math.round(away.shards))}`) : ''}</div>
        ${shards ? `<small>${tx('menu.earnings.shardsNote')}</small>` : ''}
        <h4>${tx('menu.earnings.recent')}</h4>${trips.length
          ? trips.map((e) => `<div class="earn-trip"><span><b>${tx('menu.earnings.awayFor', { away: length(e.sec) })}</b><small>${new Date(e.t).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })} · ${tx('menu.earnings.counted', { paid: length(e.paid ?? e.sec) })}</small></span><span><b>🪙 ${fmt(e.gold)}</b>${shards ? `<small>+${fmt(Math.max(0, e.s1 - e.s0))} ${tx('menu.earnings.shards')}</small>` : ''}</span></div>`).join('')
          : `<p>${tx('menu.earnings.none')}</p>`}`;
      setHtml(out, html);
    };
    card.querySelectorAll<HTMLElement>('.segmented button').forEach((b) =>
      b.addEventListener('click', () => {
        period = Number(b.dataset.v);
        draw();
      }),
    );
    refreshers.push(draw);
    return card;
  }

  /** Everything bought with gems, added up by kind, a row each ('' for nothing yet): the Shop's Total bonuses, and Account. */
  private gemBonusRows(): string {
    const g = this.game;
    // A boost running counts too, multiplied on top of the items (and named with its time left).
    const boostOf = (k: (typeof PREMIUM_IDS)[number]) => ((BOOST_IDS as string[]).includes(k) ? g.boostBonus(k as BoostId) : 0);
    return PREMIUM_IDS.filter((k) => g.premiumBonus(k) > 0 || boostOf(k) > 0)
      .map((k) => {
        const d = PREMIUM_UPGRADES[k];
        const owned = PREMIUM_ITEMS.filter((it) => it.kind === k && g.ownsPremium(it.id)).map((it) => `<span style="color:${RARITIES[it.rarity].color}">${premiumName(it)}</span>`);
        const boost = boostOf(k);
        if (boost > 0) owned.push(`<span class="so-boost">${BOOSTS[k as BoostId].name} +${Math.round(boost * 100)}% (${fmtTime(g.boostLeft(k as BoostId))})</span>`);
        const total = (1 + g.premiumBonus(k)) * (1 + boost) - 1;
        return `<div class="so-row${boost > 0 ? ' boosted' : ''}">${sprite(d.icon)}<span><b>${d.text(total)}</b><small>${owned.join(' · ')}</small></span></div>`;
      })
      .join('');
  }

  /** Account → Gem Bonuses: the permanent upgrades owned and the boosts running. */
  private gemBonusCard(refreshers: Array<() => void>): HTMLElement {
    const card = el('div', 'card gem-bonus-card');
    card.innerHTML = `<h3>${tx('menu.account.gemBonuses')}</h3><p></p><div class="shop-owned"></div>`;
    refreshers.push(() => {
      const rows = this.gemBonusRows();
      setHtml($('p', card), tx(rows ? 'menu.account.gemBonusesNote' : 'menu.account.gemBonusesNone'));
      setHtml($('.shop-owned', card), rows);
    });
    return card;
  }

  // ---- Account: signing in, lifetime stats, deleting the account ----

  /**
   * Menu → Account: who you're signed in as (or a Sign in button, which opens the Google / Apple / email choices),
   * then everything you've done in the game (Regression's numbers once it's open), and Delete Account at the bottom.
   */
  private openAccount(): void {
    if (this.detail) this.dropDetail();
    const g = this.game;
    const view = el('div', 'hunter-detail settings account-view');
    view.innerHTML = `
      <div class="hd-top"><button class="hd-close" aria-label="${txt('app.openAccount.close')}">✕</button><span>${tx('menu.account.title')}</span></div>
      <div class="hd-scroll"></div>`;
    document.body.appendChild(view);
    $('.hd-close', view).addEventListener('click', () => this.closeHunterDetail());
    const refreshers: Array<() => void> = [];
    this.detail = { el: view, refreshers };
    const body = $('.hd-scroll', view);

    // Who you are: signed out, a Sign in button; signed in, how and as whom, and Sign out.
    const head = el('div', 'card account-card');
    body.appendChild(head);
    refreshers.push(() => {
      const u = currentUser();
      const key = u ? `${u.uid}:${u.email}` : '-';
      if (head.dataset.k === key) return;
      head.dataset.k = key;
      if (!u) {
        head.innerHTML = `<button class="buy account-signin">${tx('menu.account.signIn')}</button><div class="account-who"><b>${tx('menu.account.signedOut')}</b><small>${tx('menu.account.signedOutNote')}</small></div>`;
        $('.account-signin', head).addEventListener('click', () => this.openSignIn());
      } else {
        head.innerHTML = `<div class="account-who signed-in"><span class="account-badge ${u.provider}">${PROVIDER_ICONS[u.provider]}</span><span><small>${tx('menu.account.signedIn', { provider: PROVIDER_NAMES[u.provider] })}</small><b>${esc(u.email)}</b>${u.name ? `<small>${esc(u.name)}</small>` : ''}</span></div><div class="account-cloud"><small class="ac-status"></small><button class="buy secondary-btn ac-save">${tx('menu.account.cloudSaveNow')}</button></div><button class="buy secondary-btn account-signout">${tx('menu.account.signOut')}</button>`;
        $('.account-signout', head).addEventListener('click', () => void signOut().catch((e) => this.accountError(e)));
        $('.ac-save', head).addEventListener('click', () => {
          this.hooks.save();
          void cloudSaveNow();
        });
      }
    });
    // The cloud save: when it last went up (or that it's checking, or couldn't).
    refreshers.push(() => {
      const line = head.querySelector<HTMLElement>('.ac-status');
      if (!line) return;
      const st = cloudStatus();
      const text =
        st.state === 'saved'
          ? txt('menu.account.cloudSaved', { when: new Date(st.at).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) })
          : st.state === 'syncing'
            ? txt('menu.account.cloudSyncing')
            : st.state === 'error'
              ? txt('menu.account.cloudError')
              : txt('menu.account.cloudOff');
      if (line.textContent !== text) setText(line, text);
    });

    body.appendChild(this.earningsCard(refreshers));
    body.appendChild(this.gemBonusCard(refreshers));

    // The stats, a card per kind of thing done (all of them kept through Regression).
    const stats = el('div', 'account-stats');
    body.appendChild(stats);
    refreshers.push(() => {
      const st = g.state.stats;
      const reg = g.state.regression;
      const sum = (o: Partial<Record<string, number>>) => Object.values(o).reduce<number>((a, n) => a + (n ?? 0), 0);
      const groups: Array<[string, Array<[string, string]>]> = [
        [txt('app.openAccount.time'), [
          [txt('app.openAccount.playingSince'), new Date(st.started).toLocaleDateString()],
          [txt('app.openAccount.timePlayed'), fmtSpan(st.played)],
          [txt('app.openAccount.timeAwayPaidOut'), fmtSpan(st.away)],
        ]],
        [txt('app.openAccount.hunting'), [
          [txt('app.openAccount.monstersSlain'), fmt(st.totalKills)],
          [txt('app.openAccount.slainByYourHunter'), fmt(st.hunterKills.main ?? 0)],
          [txt('app.openAccount.guardiansSlain'), fmt(st.guardians)],
          [txt('app.openAccount.swarmsSurvived'), fmt(st.swarms)],
          [txt('app.openAccount.monstersEscaped'), fmt(st.escaped)],
          [txt('app.openAccount.taps'), fmt(st.taps)],
        ]],
        [txt('app.openAccount.wealth'), [
          [txt('app.openAccount.goldEarned'), fmt(st.totalGold)],
          [txt('app.openAccount.materialsGathered'), fmt(sum(st.matGained))],
        ]],
        [txt('app.openAccount.gear'), [
          [txt('app.openAccount.equipmentCrafted'), fmt(st.gearCrafted)],
          [txt('app.openAccount.equipmentLooted'), fmt(st.looted ?? 0)],
          [txt('app.openAccount.starsAdded'), fmt(st.starsAdded)],
          [txt('app.openAccount.equipmentSalvaged'), fmt(st.salvaged)],
          [txt('app.openAccount.modifications'), fmt(st.refines + st.enchants)],
          [txt('app.openAccount.refines'), fmt(st.refines)],
          [txt('app.openAccount.enchantments'), fmt(st.enchants)],
          [txt('app.openAccount.rerolls'), fmt(st.rerolls)],
          [txt('app.openAccount.upgradesCrafted'), fmt(st.upgrades)],
        ]],
        [txt('app.openAccount.guildEvents'), [
          [txt('app.openAccount.huntersRecruited'), fmt(st.recruits)],
          [txt('app.openAccount.hunterTrainings'), fmt(g.totalTrains())],
          [txt('app.openAccount.empowerSessions'), fmt(st.empowers)],
          [txt('app.openAccount.evolutions'), fmt(st.evolves)],
          [txt('app.openAccount.minigamesPlayed'), fmt(st.minigames)],
          [txt('app.openAccount.dailyQuestsCompleted'), fmt(st.dailies)],
          [txt('app.openAccount.weeklyQuestsCompleted'), fmt(st.weeklies)],
        ]],
        [txt('app.openAccount.records'), [
          [txt('app.openAccount.highestDamagePerSecond'), fmtDps(st.bestDps)],
          [txt('app.openAccount.highestGoldPerSecond'), `${fmt(st.bestGps)}/s`],
        ]],
      ];
      if (reg.unlocked)
        groups.push([txt('menu.account.regressionTitle'), [
          [txt('app.openAccount.regressions'), fmt(reg.runs)],
          [txt('app.openAccount.memoryShardsEarned'), fmt(reg.totalShards)],
          [txt('app.openAccount.memoryShardsHeld'), fmt(reg.shards)],
          [txt('app.openAccount.mostShardsFromOne'), st.mostShards > 0 ? fmt(st.mostShards) : '—'],
          [txt('app.openAccount.thisRunSoFar'), fmtSpan((g.clock() - reg.runStart) / 1000)],
          [txt('app.openAccount.fastestRun'), st.fastestRun > 0 ? fmtSpan(st.fastestRun) : '—'],
        ]]);
      const html = `<div class="section-title">${tx('menu.account.statsTitle')}</div>` + groups.map(([title, rows]) => `<div class="card"><h3>${title}</h3><div class="stats">${rows.map(([k, v]) => `<span${k.startsWith('·') ? ' class="sub"' : ''}>${k.replace(/^· /, '')}</span><span>${v}</span>`).join('')}</div></div>`).join('');
      if (stats.dataset.k !== html) {
        stats.dataset.k = html;
        stats.innerHTML = html;
      }
    });

    // Delete Account, last (both stores ask for it): only while signed in.
    const del = el('div', 'card account-delete');
    body.appendChild(del);
    refreshers.push(() => {
      const u = currentUser();
      const key = u ? u.uid : '-';
      if (del.dataset.k === key) return;
      del.dataset.k = key;
      del.innerHTML = `<h3>${tx('menu.account.deleteTitle')}</h3><p>${tx(u ? 'menu.account.deleteNote' : 'menu.account.deleteSignedOut')}</p><button class="buy danger-btn"${u ? '' : ' disabled'}>${tx('menu.account.delete')}</button>`;
      $('button', del).addEventListener('click', () =>
        this.showModal(`<h2>${tx('menu.account.deleteTitle')}</h2><p>${tx('menu.account.deleteConfirm')}</p>`, [
          { label: txt('menu.account.cancel'), secondary: true },
          { label: txt('menu.account.deleteYes'), action: () => void deleteAccount().then(() => this.toast(txt('menu.account.deleted')), (e) => this.accountError(e)) },
        ]),
      );
    });
    this.refresh();
  }

  /** The sign-in choices: Google, Apple, or an email address. */
  private openSignIn(): void {
    const btn = (p: AuthProvider) => `<button type="button" class="signin-btn ${p}" data-p="${p}"><span class="sb-icon">${PROVIDER_ICONS[p]}</span><span>${tx(`menu.account.${p}`)}</span></button>`;
    this.showModal(
      `<h2>${tx('menu.account.chooseTitle')}</h2><p>${tx('menu.account.chooseNote')}</p><div class="signin-list">${btn('google')}${btn('apple')}${btn('email')}</div>${ACCOUNTS_READY ? '' : `<p class="signin-soon">${tx('menu.account.comingSoon')}</p>`}`,
      [{ label: txt('menu.account.cancel'), secondary: true }],
    );
    this.modal.querySelectorAll<HTMLElement>('.signin-btn').forEach((b) =>
      b.addEventListener('click', () => {
        const p = b.dataset.p as AuthProvider;
        if (p === 'email') return this.openEmailSignIn();
        this.modalClose?.();
        void signIn(p).then(() => this.refresh(), (e) => this.accountError(e, p));
      }),
    );
  }

  /** Signing in (or making an account) with an email address and password; Forgot password sends a reset link. */
  private openEmailSignIn(): void {
    this.showModal(
      `<h2>${tx('menu.account.emailTitle')}</h2>
      <form class="signin-form" novalidate>
        <label><small>${tx('menu.account.emailAddress')}</small><input class="name-input" type="email" name="email" autocomplete="email" inputmode="email" required></label>
        <label><small>${tx('menu.account.password')}</small><input class="name-input" type="password" name="password" autocomplete="current-password" minlength="6" required></label>
        <div class="signin-actions"><button type="submit" class="buy" data-act="in">${tx('menu.account.emailSignIn')}</button><button type="button" class="buy secondary-btn" data-act="create">${tx('menu.account.emailCreate')}</button></div>
        <button type="button" class="danger-link signin-forgot">${tx('menu.account.forgot')}</button>
      </form>`,
      [{ label: txt('menu.account.cancel'), secondary: true }],
    );
    const form = $('form', this.modal) as HTMLFormElement;
    const field = (n: string) => (form.elements.namedItem(n) as HTMLInputElement).value.trim();
    const go = (create: boolean) => {
      if (!form.reportValidity()) return;
      void signInEmail(field('email'), (form.elements.namedItem('password') as HTMLInputElement).value, create).then(
        () => {
          this.modalClose?.();
          this.refresh();
        },
        (e) => this.accountError(e, 'email'),
      );
    };
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      go(false);
    });
    $('[data-act=create]', form).addEventListener('click', () => go(true));
    $('.signin-forgot', form).addEventListener('click', () => {
      const email = form.elements.namedItem('email') as HTMLInputElement;
      if (!email.reportValidity()) return;
      void resetPassword(email.value.trim()).then(() => this.toast(txt('menu.account.resetSent', { email: email.value.trim() })), (e) => this.accountError(e));
    });
  }

  /**
   * Signing in where both this device and the cloud have a save, and they differ: which one to keep. Shows what's in
   * each (level, area, Regressions, time played, when it was saved); nothing is overwritten until you pick.
   */
  askCloudChoice(device: SaveSummary, cloud: SaveSummary): Promise<'device' | 'cloud'> {
    const card = (title: string, s: SaveSummary) =>
      `<div class="cloud-pick"><b>${title}</b>${lineTable([
        [txt('popup.cloudChoice.level'), `${txt('app.card.lv', { level: s.level })}`],
        [txt('popup.cloudChoice.area'), s.area],
        [txt('popup.cloudChoice.regressions'), String(s.regressions)],
        [txt('popup.cloudChoice.started'), new Date(s.started).toLocaleDateString([], { dateStyle: 'medium' })],
        [txt('popup.cloudChoice.played'), fmtSpan(s.played)],
        [txt('popup.cloudChoice.saved'), new Date(s.savedAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })],
      ])}</div>`;
    return new Promise((resolve) => {
      this.lastPopup = performance.now();
      this.showModal(`<h2>${tx('popup.cloudChoice.title')}</h2>${txp('popup.cloudChoice.body')}<div class="cloud-picks">${card(txt('popup.cloudChoice.device'), device)}${card(txt('popup.cloudChoice.cloud'), cloud)}</div>`, [
        { label: txt('popup.cloudChoice.keepDevice'), secondary: true, action: () => resolve('device') },
        { label: txt('popup.cloudChoice.useCloud'), action: () => resolve('cloud') },
      ]);
    });
  }

  /**
   * Tells you why an account action didn't go through (nothing when you cancelled it). A sign-in turned away for no
   * reason you could put right yourself gets a pop-up whose small print says what the service answered.
   */
  private accountError(e: unknown, signingIn?: AuthProvider): void {
    const code = e instanceof AccountError ? e.code : 'failed';
    // On Android, Google turning away a copy whose certificate Firebase doesn't know can come back as backing out.
    if (code === 'cancelled') {
      if (signingIn === 'google' && e instanceof AccountError) void copyTurnedAway().then((yes) => yes && this.signInFailed(signingIn, txt('menu.account.errProvider'), e.detail));
      return;
    }
    const key: Record<string, string> = {
      unavailable: 'menu.account.comingSoon',
      wrongPassword: 'menu.account.errWrongPassword',
      providerFailed: 'menu.account.errProvider',
      noAccount: 'menu.account.errNoAccount',
      emailInUse: 'menu.account.errEmailInUse',
      weakPassword: 'menu.account.errWeakPassword',
      badEmail: 'menu.account.errBadEmail',
      network: 'menu.account.errNetwork',
      recentLogin: 'menu.account.errRecentLogin',
      tooMany: 'menu.account.errTooMany',
    };
    const text = txt(key[code] ?? (signingIn ? 'menu.account.errProvider' : 'menu.account.failed'));
    if (signingIn && e instanceof AccountError && ['failed', 'providerFailed', 'unavailable'].includes(code)) this.signInFailed(signingIn, text, e.detail);
    else this.toast(text);
  }

  /** The sign-in error pop-up: what to do about it, and in the small print what the service answered. */
  private signInFailed(provider: AuthProvider, text: string, detail: string): void {
    void signInReport({ google: 'Google', apple: 'Apple', email: 'Email' }[provider], detail).then((lines) =>
      this.showModal(`<h2>${tx('menu.account.chooseTitle')}</h2><p>${esc(text)}</p><p class="signin-report">${lines.map(esc).join('<br>')}</p>`, [{ label: txt('menu.main.close') }]),
    );
  }

  // ---- Journal ----

  /** The Journal: entries unlocked so far (new ones flagged until opened), and how many are still hidden. */
  // ---- Quest log (daily and weekly quests, the daily check-in) and the Shop ----

  /** The quest log: an open book whose left page is today's quests and right page the week's; tap a page to read it. */
  private openQuests(page: 'daily' | 'weekly' = 'daily'): void {
    if (this.detail) this.dropDetail();
    const g = this.game;
    // Over the game like the menu: the battlefield shows through a dark veil.
    const view = el('div', 'hunter-detail settings quests overlay');
    view.innerHTML = `
      <div class="hd-top"><button class="hd-close" aria-label="${txt('app.openQuests.close')}">✕</button><span>${txt('app.openQuests.questLog')}</span><b class="gem-count"></b></div>
      <div class="hd-scroll"></div>`;
    document.body.appendChild(view);
    $('.hd-close', view).addEventListener('click', () => this.closeHunterDetail());
    const refreshers: Array<() => void> = [];
    this.detail = { el: view, refreshers };
    const body = $('.hd-scroll', view);
    const count = $('.gem-count', view);
    refreshers.push(() => (setHtml(count, `${gemIcon()} ${gemsText(g.state.gems)}`)));

    // The book: each page a tab, with its title, how much is done and when it resets.
    const book = el('div', 'qbook');
    book.innerHTML = `<button class="qb-page left" data-page="daily"><b>${txt('app.openQuests.dailyQuests')}</b><small class="qb-done"></small><small class="qb-reset"></small></button><button class="qb-page right" data-page="weekly"><b>${txt('app.openQuests.weeklyQuests')}</b><small class="qb-done"></small><small class="qb-reset"></small></button>`;
    body.appendChild(book);
    book.querySelectorAll<HTMLElement>('.qb-page').forEach((b) => {
      b.classList.toggle('on', b.dataset.page === page);
      b.addEventListener('click', () => b.dataset.page !== page && this.openQuests(b.dataset.page as 'daily' | 'weekly'));
    });
    refreshers.push(() => {
      const now = g.clock();
      const pages: Array<[string, Quest[], number]> = [
        ['daily', g.dailyQuests, nextMidnight(now) - now],
        ['weekly', g.weeklyQuests, nextMonday(now) - now],
      ];
      for (const [id, list, left] of pages) {
        const pg = $(`.qb-page[data-page=${id}]`, book);
        setText($('.qb-done', pg), `${txt('ui.openQuests.done', { filter: list.filter((q) => q.have >= q.need).length, v: list.length })}`);
        setText($('.qb-reset', pg), `${txt('app.openQuests.newIn', { v: fmtWait(left) })}`);
      }
    });

    const sheet = el('div', 'qpage');
    body.appendChild(sheet);
    const list = page === 'daily' ? () => g.dailyQuests : () => g.weeklyQuests;
    const rows = el('div', 'q-list');
    sheet.appendChild(rows);
    const claim = el('div', 'q-claim');
    sheet.appendChild(claim);
    const reward = page === 'daily' ? GEMS_DAILY : GEMS_WEEKLY;
    let shown = '';
    refreshers.push(() => {
      const quests = list();
      const key = JSON.stringify(quests);
      if (key !== shown) {
        shown = key;
        rows.innerHTML = quests
          .map((q) => {
            const done = q.have >= q.need;
            return `<div class="q-row${done ? ' done' : ''}"><img class="q-orb" src="${UI_URL}${done ? 'orb-done' : 'orb-empty'}.png" alt=""><div class="q-text"><span>${questText(q)}</span><div class="q-bar"><i style="width:${Math.min(1, q.have / q.need) * 100}%"></i></div></div><b class="q-count">${fmt(Math.min(q.have, q.need))} / ${fmt(q.need)}</b></div>`;
          })
          .join('');
      }
      const all = quests.length > 0 && quests.every((q) => q.have >= q.need);
      const claimed = page === 'daily' ? g.state.quests.dailyClaimed : g.state.quests.weeklyClaimed;
      const ck = `${all}:${claimed}`;
      if (claim.dataset.k === ck) return;
      claim.dataset.k = ck;
      claim.innerHTML = `<img class="q-orb" src="${UI_URL}orb-gem.png" alt=""><span>${tx(page === 'daily' ? 'menu.quests.allDaily' : 'menu.quests.allWeekly')}: ${gemIcon()} <b>${reward}</b> ${txt('app.openQuests.exaltedGems')}</span><button class="buy"${!all || claimed ? ' disabled' : ''}>${claimed ? txt('app.openQuests.collected') : all ? txt('app.openQuests.collect') : txt('app.openQuests.notYet')}</button>`;
      $('button', claim).addEventListener('click', () => {
        if (!(page === 'daily' ? g.claimDaily() : g.claimWeekly())) return;
        this.toast(`${gemIcon()} ${esc(txt('toast.rewards.gems', { n: reward }))}`, true);
        this.hooks.save();
        this.refresh();
      });
    });

    // The daily check-in bonus: an ad for 5 gems, or simply collected once ads are removed.
    if (page === 'daily') {
      const check = el('div', 'qpage q-checkin');
      body.appendChild(check);
      refreshers.push(() => {
        const done = g.state.quests.checkIn;
        const noAds = g.state.noAds;
        const ck = `${done}:${noAds}`;
        if (check.dataset.k === ck) return;
        check.dataset.k = ck;
        check.innerHTML = `<img class="q-orb" src="${UI_URL}orb-gem.png" alt=""><span><b>${tx('menu.quests.checkIn')}</b><small>${tx(noAds ? 'menu.quests.checkInNoAds' : 'menu.quests.checkInAd')}</small> ${gemIcon()} <b>${GEMS_CHECKIN}</b></span><button class="buy"${done ? ' disabled' : ''}>${done ? txt('app.openQuests.collected') : noAds ? txt('app.openQuests.collect') : txt('app.openQuests.watchAd')}</button>`;
        const btn = $<HTMLButtonElement>('button', check);
        btn.addEventListener('click', () => {
          const give = () => {
            if (!g.claimCheckIn()) return;
            this.toast(`${gemIcon()} ${esc(txt('toast.rewards.gems', { n: GEMS_CHECKIN }))}`, true);
            this.hooks.save();
            this.refresh();
          };
          if (noAds) give();
          else void this.watchAd(btn, 'checkIn').then((ok) => ok && give());
        });
      });
    }
    const note = el('p', 'hd-note', txt(page === 'daily' ? 'menu.quests.dailyNote' : 'menu.quests.weeklyNote'));
    body.appendChild(note);
    for (const r of refreshers) r();
  }

  /** Buying one of today's upgrades: a confirmation, or a nudge to the gem packs if there aren't enough gems. */
  private confirmPremium(id: string): void {
    const g = this.game;
    const it = premiumItem(id)!;
    const d = PREMIUM_UPGRADES[it.kind];
    const name = premiumName(it);
    if (g.ownsPremium(id)) return;
    if (g.state.gems < it.cost) {
      const v = { gem: gemIcon(), item: name, cost: gemsText(it.cost), have: gemsText(g.state.gems) };
      this.showModal(`<h2>${tx('popup.noGems.title', v)}</h2>${txp('popup.noGems.body', v)}`, [
        { label: txt('popup.noGems.go'), action: () => this.openShop('gems') },
        { label: txt('popup.noGems.notNow'), secondary: true },
      ]);
      return;
    }
    const now = g.premiumBonus(it.kind);
    this.showModal(
      `<h2>${sprite(it.icon)} ${name}</h2><p class="pm-rarity" style="color:${RARITIES[it.rarity].color}">${RARITIES[it.rarity].name}</p><p><b>${d.text(it.value)}</b>.</p>${now ? txp('popup.buyPremium.owned', { total: d.text(now + it.value), now: d.text(now) }) : ''}${txp('popup.buyPremium.body', { gem: gemIcon(), cost: gemsText(it.cost), have: gemsText(g.state.gems) })}`,
      [
        {
          label: txt('popup.buyPremium.buy'),
          action: () => {
            if (!g.buyPremium(id)) return;
            this.toast(txt('toast.rewards.bought', { item: name }));
            this.hooks.save();
            this.refresh();
          },
        },
        { label: txt('popup.buyPremium.notNow'), secondary: true },
      ],
    );
  }

  /** A boost's icon on the battlefield, tapped: each boost running, how much it gives and how long is left. */
  private openBoosts(): void {
    const g = this.game;
    const kinds = BOOST_IDS.filter((k) => g.boostLeft(k) > 0);
    if (!kinds.length || this.modalClose) return;
    this.showModal(`<h2>${gemIcon()} ${tx('popup.boosts.title')}</h2><div class="boost-list"></div>`, [
      { label: txt('popup.boosts.close') },
      { label: txt('popup.boosts.shop'), secondary: true, action: () => this.openShop('shop', true) },
    ]);
    const list = $('.boost-list', this.modal);
    const rows = kinds.map((k) => {
      const row = el('div', 'bl-row');
      row.innerHTML = `<span class="bl-icon">${sprite(BOOSTS[k].icon)}</span><div class="bl-what"><b></b><div class="bl-bar"><i></i></div><small></small></div>`;
      list.appendChild(row);
      return { k, row, what: $('b', row), fill: $('i', row), time: $('small', row), value: g.boostBonus(k) };
    });
    // The clocks run while it's open; one that ends stays, saying so.
    const draw = () => {
      if (!list.isConnected || !this.modalClose) {
        this.modalRefresh = null;
        return;
      }
      for (const r of rows) {
        const left = g.boostLeft(r.k);
        r.row.classList.toggle('ended', left <= 0);
        setText(r.what, BOOSTS[r.k].text(r.value));
        r.fill.style.width = `${g.boostShare(r.k) * 100}%`;
        setText(r.time, left > 0 ? txt('popup.boosts.left', { time: clockText(left) }) : txt('menu.shop.boostIdle'));
      }
    };
    draw();
    this.modalRefresh = draw;
  }

  /** Buying a boost tier: what it gives and costs, or that gems are short. */
  private confirmBoost(kind: BoostId, tier: number): void {
    const g = this.game;
    const d = BOOSTS[kind];
    const t = BOOST_TIERS[tier];
    if (g.state.gems < t.gems) {
      const v = { gem: gemIcon(), item: d.name, cost: gemsText(t.gems), have: gemsText(g.state.gems) };
      this.showModal(`<h2>${tx('popup.noGems.title', v)}</h2>${txp('popup.noGems.body', v)}`, [
        { label: txt('popup.noGems.go'), action: () => this.openShop('gems') },
        { label: txt('popup.noGems.notNow'), secondary: true },
      ]);
      return;
    }
    if (!g.canBoost(kind, tier)) return;
    const left = g.boostLeft(kind);
    const v = { what: d.text(t.gems / 100), time: boostDur(t.minutes), left: fmtTime(left + t.minutes * 60), gem: gemIcon(), cost: gemsText(t.gems), have: gemsText(g.state.gems) };
    this.showModal(`<h2>${sprite(d.icon)} ${d.name}</h2>${txp(left > 0 ? 'popup.buyBoost.more' : 'popup.buyBoost.body', v)}`, [
      {
        label: txt('popup.buyBoost.buy'),
        action: () => {
          if (!g.buyBoost(kind, tier)) return;
          this.toast(txt('popup.buyBoost.bought', { name: d.name, what: d.text(t.gems / 100), time: boostDur(t.minutes) }));
          this.hooks.save();
          this.refresh();
        },
      },
      { label: txt('popup.buyBoost.notNow'), secondary: true },
    ]);
  }

  /** The Shop: a market stall, then Remove Ads and permanent upgrades, or packs of Exalted Gems. */
  private openShop(page: 'shop' | 'gems' = 'shop', atBoosts = false): void {
    if (this.detail) this.dropDetail();
    const g = this.game;
    const view = el('div', 'hunter-detail settings shop');
    view.innerHTML = `
      <canvas class="shop-market"></canvas>
      <div class="hd-top"><button class="hd-close" aria-label="${txt('app.openShop.close')}">✕</button><span>${txt('app.openShop.shop')}</span><b class="gem-count"></b></div>
      <div class="hd-scroll"></div>`;
    document.body.appendChild(view);
    // A busy market square behind it all (it stops by itself once the shop closes).
    startMarket($<HTMLCanvasElement>('.shop-market', view));
    $('.hd-close', view).addEventListener('click', () => this.closeHunterDetail());
    const refreshers: Array<() => void> = [];
    this.detail = { el: view, refreshers };
    const scroll = $('.hd-scroll', view);
    /** Where the page being built goes (the Shop's pane, then the Gems'). */
    let body = scroll;
    const count = $('.gem-count', view);
    refreshers.push(() => (setHtml(count, `${gemIcon()} ${gemsText(g.state.gems)}`)));
    const tabs = el('div', 'subtabs shop-tabs');
    tabs.innerHTML = `<button data-page="shop" class="${page === 'shop' ? 'on' : ''}">${txt('app.openShop.shop')}</button><button data-page="gems" class="${page === 'gems' ? 'on' : ''}">${txt('app.openShop.exaltedGems', { v: gemIcon() })}</button>`;
    body.appendChild(tabs);
    if (STORE_TEST_MODE) body.appendChild(el('p', 'shop-test', txt('menu.shop.test')));
    // Both pages are built once; the tabs just switch which shows (no rebuilding, the market carries on).
    const panes = { shop: el('div', 'shop-pane'), gems: el('div', 'shop-pane') };
    scroll.append(panes.shop, panes.gems);
    const show = (p: 'shop' | 'gems') => {
      tabs.querySelectorAll<HTMLElement>('button').forEach((b) => b.classList.toggle('on', b.dataset.page === p));
      panes.shop.classList.toggle('hidden', p !== 'shop');
      panes.gems.classList.toggle('hidden', p !== 'gems');
      scroll.scrollTop = 0;
    };
    tabs.querySelectorAll<HTMLElement>('button').forEach((b) => b.addEventListener('click', () => show(b.dataset.page as 'shop' | 'gems')));
    // The goods arrive through the store's delivery (boot.ts), which toasts and saves; here only what went wrong.
    let buying = false;
    const buy = (p: Product) => {
      if (buying) return;
      buying = true;
      void purchase(p.id).then((r) => {
        buying = false;
        if (r === 'pending') this.toast(txt('menu.shop.pending'));
        else if (r === 'unavailable') this.toast(txt('menu.shop.unavailable'));
        else if (r === 'failed') this.toast(txt('menu.shop.failed'));
      });
    };
    // The store's own local prices, once they're in.
    void loadPrices().then(() => {
      if (this.detail?.el === view) for (const r of refreshers) r();
    });
    /** A section heading with the time to the next stock in a clock pill on its right. */
    const stockTitle = (text: string) => {
      const t = sectionTitle(text);
      const pill = el('small', 'stock-clock');
      t.appendChild(pill);
      refreshers.push(() => setHtml(pill, `🕒 ${tx('menu.shop.restock', { time: fmtWait(nextMidnight(g.clock()) - g.clock()) })}`));
      return t;
    };
    body = panes.shop;
    {
      // Remove Ads: a featured banner, what it gives as a short checklist.
      const btn = el('button', 'buy') as HTMLButtonElement;
      btn.addEventListener('click', () => buy(REMOVE_ADS));
      const ads = el('div', 'card shop-feature');
      const points = tx('menu.shop.removeAdsPoints', { cap: ENERGY_MAX_NO_ADS })
        .split('|')
        .map((p) => `<li>${p.trim()}</li>`)
        .join('');
      ads.innerHTML = `<div class="sf-head"><div class="si-icon">${sprite('status2/013')}</div><div class="sf-title"><b>${REMOVE_ADS.name}</b><small>${tx('menu.shop.removeAds')}</small></div></div><ul class="sf-points">${points}</ul>`;
      ads.appendChild(btn);
      // Restore Purchases: Remove Ads back on a new device or after a reinstall (gem packs are used up when bought).
      const restore = el('button', 'secondary shop-restore') as HTMLButtonElement;
      restore.textContent = txt('menu.shop.restore');
      restore.addEventListener('click', () => {
        restore.disabled = true;
        void restorePurchases().then((owned) => {
          restore.disabled = false;
          if (owned === null) this.toast(txt('menu.shop.unavailable'));
          else if (!owned) this.toast(txt('menu.shop.restoreNone'));
          else if (g.state.noAds) this.refresh();
        });
      });
      ads.appendChild(restore);
      body.appendChild(ads);
      refreshers.push(() => {
        btn.disabled = g.state.noAds;
        ads.classList.toggle('owned', g.state.noAds);
        setHtml(btn, g.state.noAds ? txt('app.openShop.owned') : REMOVE_ADS.price);
      });
      body.appendChild(stockTitle(txt('menu.shop.today')));
      body.appendChild(el('p', 'hd-note', txt('menu.shop.stock')));
      const grid = el('div', 'shop-grid');
      body.appendChild(grid);
      for (const it of g.shopItems) {
        const d = PREMIUM_UPGRADES[it.kind];
        const r = RARITIES[it.rarity];
        // Each ware framed and lit in its rarity's colour, its price on a buy button.
        const cell = el('div', 'shop-cell ware');
        cell.style.setProperty('--rc', r.color);
        cell.innerHTML = `<button class="shop-tile"><i>${sprite(it.icon)}</i><b class="st-owned">✓</b></button><span class="st-name">${premiumName(it)}</span><small class="st-rarity">${r.name}</small><small class="st-what">${d.text(it.value)}</small><button class="buy st-buy"></button>`;
        const tile = $<HTMLButtonElement>('.shop-tile', cell);
        const price = $<HTMLButtonElement>('.st-buy', cell);
        tile.addEventListener('click', () => this.confirmPremium(it.id));
        price.addEventListener('click', () => this.confirmPremium(it.id));
        refreshers.push(() => {
          const owned = g.ownsPremium(it.id);
          const short = !owned && g.state.gems < it.cost;
          cell.classList.toggle('sold', owned);
          price.classList.toggle('short', short);
          price.disabled = owned;
          setHtml(price, owned ? txt('app.openShop.owned2') : `${gemIcon()} ${gemsText(it.cost)}`);
        });
        grid.appendChild(cell);
      }
      if (!g.shopItems.length) grid.appendChild(el('p', 'hd-note', txt('app.openShop.youOwnEveryUpgrade')));
      // Boosts: a card a kind, its four tiers on buttons, the one running (and its time) on top.
      const boostsTitle = sectionTitle(txt('menu.shop.boosts'));
      body.appendChild(boostsTitle);
      if (atBoosts) requestAnimationFrame(() => boostsTitle.scrollIntoView());
      body.appendChild(el('p', 'hd-note', txt('menu.shop.boostsNote')));
      for (const kind of BOOST_IDS) {
        const d = BOOSTS[kind];
        const card = el('div', 'card boost-card');
        card.innerHTML = `<div class="bc-head"><div class="si-icon">${sprite(d.icon)}</div><div class="bc-title"><b>${d.name}</b><small class="bc-state"></small></div></div><div class="bc-tiers">${BOOST_TIERS.map((t, i) => `<button type="button" class="bc-tier" data-i="${i}"><b>+${t.gems}%</b><small>${boostDur(t.minutes)}</small><span class="bc-cost">${gemIcon()} ${t.gems}</span></button>`).join('')}</div>`;
        const state = $('.bc-state', card);
        const tiers = [...card.querySelectorAll<HTMLButtonElement>('.bc-tier')];
        tiers.forEach((b) => b.addEventListener('click', () => this.confirmBoost(kind, Number(b.dataset.i))));
        refreshers.push(() => {
          const left = g.boostLeft(kind);
          const on = g.boostBonus(kind);
          card.classList.toggle('running', left > 0);
          setHtml(state, left > 0 ? tx('menu.shop.boostActive', { what: d.text(on), time: fmtTime(left) }) : tx('menu.shop.boostIdle'));
          tiers.forEach((b, i) => {
            const t = BOOST_TIERS[i];
            const mine = left > 0 && on === t.gems / 100;
            b.classList.toggle('on', mine);
            b.classList.toggle('short', g.state.gems < t.gems);
            b.disabled = left > 0 && !mine;
          });
        });
        body.appendChild(card);
      }
      // Everything you own, combined by kind: two offline items of +25% and +50% show as +75% offline gains.
      body.appendChild(sectionTitle(txt('app.openShop.totalBonuses')));
      const mine = el('div', 'card shop-owned');
      body.appendChild(mine);
      refreshers.push(() => {
        const html = this.gemBonusRows() || `<p class="hd-note">${txt('app.openShop.noneYetBuyAn')}</p>`;
        if (mine.innerHTML !== html) mine.innerHTML = html;
      });
    }
    body = panes.gems;
    {
      // The Monster Merchant: today's materials, a huge pile of one for a few gems.
      body.appendChild(stockTitle(txt('menu.shop.merchant')));
      const note = el('p', 'hd-note', txt('menu.shop.merchantNote', { amount: fmt(g.merchantAmount), gems: MERCHANT_GEMS }));
      body.appendChild(note);
      refreshers.push(() => setHtml(note, esc(txt('menu.shop.merchantNote', { amount: fmt(g.merchantAmount), gems: MERCHANT_GEMS }))));
      const grid = el('div', 'shop-grid merchant-grid');
      body.appendChild(grid);
      for (const m of g.merchantOffers) {
        // As the Shop's wares: the material framed and lit in its own colour, the trade on a button below. (Its Unbound
        // copy, once its area is Unbound.)
        const mat = g.merchantMaterial(m);
        const cell = el('div', `shop-cell ware merchant-ware${isUnboundId(mat) ? ' ub' : ''}`);
        cell.style.setProperty('--rc', materialDef(mat).color);
        cell.innerHTML = `<div class="shop-tile"><i class="mc-icon">${gemHtml(mat, 'big')}</i><b class="st-owned">✓</b></div><span class="st-name">${materialDef(mat).name}</span><small class="st-what mc-have"></small><div class="mc-bar"><i></i></div><button class="buy st-buy mc-trade"></button>`;
        const have = $('.mc-have', cell);
        const fill = $('.mc-bar i', cell);
        const trade = $<HTMLButtonElement>('.mc-trade', cell);
        trade.addEventListener('click', () => {
          if (!g.tradeMaterial(m)) return;
          this.toast(`${gemIcon()} ${esc(txt('toast.rewards.gems', { n: gemsText(MERCHANT_GEMS) }))}`, true);
          this.hooks.save();
          this.refresh();
        });
        refreshers.push(() => {
          const done = g.state.merchant.traded.includes(m);
          const n = g.state.materials[mat];
          const ask = g.merchantAmount;
          setHtml(have, `<b class="${n >= ask ? 'mc-ok' : 'mc-short'}">${fmt(n)}</b> / ${fmt(ask)}`);
          fill.style.width = `${Math.min(1, n / ask) * 100}%`;
          cell.classList.toggle('mc-ready', !done && g.canTrade(m));
          cell.classList.toggle('mc-done', done);
          cell.classList.toggle('sold', done);
          trade.disabled = done || !g.canTrade(m);
          setHtml(trade, done ? txt('app.openShop.traded') : `${gemIcon()} ${gemsText(MERCHANT_GEMS)}`);
        });
        grid.appendChild(cell);
      }
      body.appendChild(sectionTitle(txt('app.openShop.gemPacks')));
      // As the Shop's wares too: each pack framed and lit by its size, its total large, the price on its button.
      const packs = el('div', 'shop-grid pack-grid');
      body.appendChild(packs);
      const PACK_COLORS = ['#a8b3c2', '#4fc36b', '#3f8cff', '#b45cff', '#ffb020', '#ff4d3d'];
      GEM_PACKS.forEach((p, i) => {
        const total = (p.gems ?? 0) + (p.bonus ?? 0);
        const badge = p.id === 'gems_275' ? txt('menu.shop.popular') : i === GEM_PACKS.length - 1 ? txt('menu.shop.bestValue') : '';
        const cell = el('div', 'shop-cell ware gem-pack');
        cell.style.setProperty('--rc', PACK_COLORS[Math.min(i, PACK_COLORS.length - 1)]);
        cell.style.setProperty('--tier', String(i));
        cell.innerHTML = `${badge ? `<span class="gp-badge${i === GEM_PACKS.length - 1 ? ' best' : ''}">${badge}</span>` : ''}<div class="shop-tile"><i>${sprite(p.icon!)}</i><span class="si-gem">${gemIcon()}</span></div><span class="st-name">${p.name}</span><span class="gp-total">${gemIcon()} ${gemsText(total)}</span>${p.bonus ? `<em class="gp-ribbon">${tx('menu.shop.bonus', { n: gemsText(p.bonus) })}</em>` : '<em class="gp-ribbon gp-none"></em>'}<button class="buy st-buy">${p.price}</button>`;
        const priceBtn = $<HTMLButtonElement>('.st-buy', cell);
        priceBtn.addEventListener('click', () => buy(p));
        refreshers.push(() => setHtml(priceBtn, esc(p.price)));
        packs.appendChild(cell);
      });
    }
    show(page);
    for (const r of refreshers) r();
  }

  /** Memory Shards with their icon. */
  private shardsHtml(n: number): string {
    return `${sprite(SHARD_ICON)} ${fmt(n)}`;
  }

  /** Memory Shards counted out in full (1,209 rather than 1.21K), up to the millions. */
  private shardsExact(n: number): string {
    return n < 1e7 ? grouped(Math.floor(n)) : fmt(n);
  }

  /**
   * The Regression view (menu → Regression): the Regression Tree, a web of nodes bought with Memory Shards, and
   * the Regress page with what this run is worth and the shards a Regression pays now.
   */
  private openRegression(page: 'tree' | 'regress' = 'tree'): void {
    if (this.detail) this.dropDetail();
    const g = this.game;
    const view = el('div', 'hunter-detail settings regression');
    view.innerHTML = `
      <canvas class="reg-space"></canvas>
      <div class="hd-top"><button class="hd-close" aria-label="${txt('app.openRegression.close')}">✕</button><span>${tx('menu.regression.title')}</span><b class="shard-count"></b></div>
      <div class="hd-scroll"></div>`;
    document.body.appendChild(view);
    // Motes of white, pink and blue drifting through the void behind it all (they stop once the view closes).
    startStardust($<HTMLCanvasElement>('.reg-space', view));
    $('.hd-close', view).addEventListener('click', () => this.closeHunterDetail());
    const refreshers: Array<() => void> = [];
    this.detail = { el: view, refreshers };
    const body = $('.hd-scroll', view);
    const count = $('.shard-count', view);
    refreshers.push(() => setHtml(count, `${sprite(SHARD_ICON)} ${this.shardsExact(g.state.regression.shards)}`));
    const tabs = el('div', 'subtabs');
    tabs.innerHTML = `<button data-page="tree" class="${page === 'tree' ? 'on' : ''}">${tx('menu.regression.tree')}</button><button data-page="regress" class="${page === 'regress' ? 'on' : ''}">${tx('menu.regression.regress')}</button>`;
    body.appendChild(tabs);
    // Both pages are built once; the tabs just switch which one shows (no rebuilding the page).
    const treePane = el('div', 'reg-pane');
    const regressPane = el('div', 'reg-pane');
    body.append(treePane, regressPane);
    let centre: (() => void) | null = null;
    const show = (p: 'tree' | 'regress') => {
      tabs.querySelectorAll<HTMLElement>('button').forEach((b) => b.classList.toggle('on', b.dataset.page === p));
      treePane.classList.toggle('hidden', p !== 'tree');
      regressPane.classList.toggle('hidden', p !== 'regress');
      // The web starts centred on Stabilize, the first time it shows.
      if (p === 'tree' && centre) {
        requestAnimationFrame(centre);
        centre = null;
      }
    };
    tabs.querySelectorAll<HTMLElement>('button').forEach((b) => b.addEventListener('click', () => show(b.dataset.page as 'tree' | 'regress')));
    {
      const body = treePane;
      // The shards you have, big; tapping it explains the tree (and what regressing now would pay).
      const bar = el('button', 'card reg-bar') as HTMLButtonElement;
      bar.type = 'button';
      bar.innerHTML = `<span class="rb-label">${tx('menu.regression.shardsTitle')}<small>ⓘ</small></span><b class="rb-have"></b>`;
      bar.addEventListener('click', () => this.showShardsInfo());
      refreshers.push(() => setHtml($('.rb-have', bar), `${sprite(SHARD_ICON)}${this.shardsExact(g.state.regression.shards)}`));
      body.appendChild(bar);
      // The web: only what you own and the nodes joined to it, so it grows outward as you buy. Rings and threads are
      // drawn in an SVG with the nodes laid over it; it scrolls once it's wider or taller than the screen.
      const R = 58;
      const shown = REGRESSION_TREE.filter((n) => g.regVisible(n.id));
      // The threads between the spokes (Inheritance, Old Friends…) sit a little further out than the spokes' second
      // ring, so their square frames clear their neighbours' corners while the web still fits a phone's width.
      const drawRing = (n: RegNode) => (n.ring === 2 && n.angle % 60 === 0 ? 2.25 : n.ring);
      const at = (n: RegNode) => ({ x: drawRing(n) * R * Math.cos((n.angle * Math.PI) / 180), y: drawRing(n) * R * Math.sin((n.angle * Math.PI) / 180) });
      const padX = 28;
      const pad = 40;
      const xs = shown.map((n) => at(n).x);
      const ys = shown.map((n) => at(n).y);
      // Laid out around Stabilize (the middle of the web is always Stabilize), as big as the whole finished web from the
      // start (its outer ring and a little room round it), so there's always room to slide it around, and sliding
      // stops at that edge.
      const outer = Math.max(...REGRESSION_TREE.map((n) => drawRing(n))) * R;
      const edge = outer + 44;
      const reachX = Math.max(edge, ...xs.map((x) => Math.abs(x) + padX));
      const reachY = Math.max(edge, ...ys.map((y) => Math.abs(y) + pad));
      const x0 = -reachX;
      const y0 = -reachY;
      const W = 2 * reachX;
      const H = 2 * reachY;
      const pos = (n: RegNode) => ({ x: at(n).x - x0, y: at(n).y - y0 });
      const pan = el('div', 'reg-pan');
      const web = el('div', 'reg-web');
      web.style.width = `${W}px`;
      web.style.height = `${H}px`;
      const maxRing = Math.max(...shown.map((n) => n.ring));
      const rings = REGRESSION_RINGS
        .filter((r) => r <= maxRing)
        .map((r) => `<circle cx="${-x0}" cy="${-y0}" r="${r * R}" class="rw-ring"/>`)
        .join('');
      const links = REGRESSION_LINKS.filter(([a, b]) => g.regVisible(a) && g.regVisible(b))
        .map(([a, b]) => {
          const p = pos(regNode(a)!);
          const q = pos(regNode(b)!);
          return `<line x1="${p.x}" y1="${p.y}" x2="${q.x}" y2="${q.y}" data-a="${a}" data-b="${b}" class="rw-link"/>`;
        })
        .join('');
      // Radial threads from each Unbound area in to the inner web, so the big ring reads as one spider web (drawn
      // only: they don't join nodes).
      const threads = shown
        .filter((n) => n.area)
        .map((n) => {
          const a = (n.angle * Math.PI) / 180;
          return `<line x1="${-x0 + 3.3 * R * Math.cos(a)}" y1="${-y0 + 3.3 * R * Math.sin(a)}" x2="${pos(n).x - 26 * Math.cos(a)}" y2="${pos(n).y - 26 * Math.sin(a)}" class="rw-thread"/>`;
        })
        .join('');
      web.innerHTML = `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${rings}${threads}${links}</svg>`;
      for (const n of shown) {
        const p = pos(n);
        const b = el('button', 'reg-node') as HTMLButtonElement;
        b.style.left = `${p.x}px`;
        b.style.top = `${p.y}px`;
        if (n.ring === 0) b.classList.add('center');
        if (n.area) b.classList.add('unbound');
        // An Unbound area shows its area's own material.
        const icon = n.area ? MATERIAL_SPRITES[areaEnemies(n.area)[0].material] ?? n.icon : n.icon;
        b.innerHTML = `<i>${sprite(icon)}</i><small class="rn-rank"></small>`;
        b.setAttribute('aria-label', n.name);
        b.addEventListener('click', () => this.showRegNode(n.id));
        refreshers.push(() => {
          const owned = g.ownsReg(n.id);
          b.classList.toggle('owned', owned);
          b.classList.toggle('open', g.regReachable(n.id) && !owned && !n.soon);
          b.classList.toggle('ready', g.canBuyReg(n.id));
          b.classList.toggle('locked', !owned && (!g.regReachable(n.id) || !!n.soon));
          // Owned: a tick; for sale: its price.
          setHtml($('.rn-rank', b), owned ? '✓' : n.soon ? '' : fmt(n.cost));
        });
        web.appendChild(b);
      }
      refreshers.push(() =>
        web.querySelectorAll<SVGLineElement>('.rw-link').forEach((l) => l.classList.toggle('lit', g.ownsReg(l.dataset.a!) && g.ownsReg(l.dataset.b!))),
      );
      pan.appendChild(web);
      // Slide the web around by dragging it (finger or mouse, in any direction); a drag never taps the node under it.
      // Two fingers pinch it bigger or smaller (so does ctrl + the wheel, i.e. a trackpad pinch), round the point
      // between them; the zoom is kept while the view is rebuilt (e.g. after buying a node).
      let draggedAt = -Infinity;
      let zoom = this.regZoom;
      const minZoom = () => Math.min(1, Math.max(0.35, Math.min(pan.clientWidth / W, pan.clientHeight / H)));
      const setZoom = (z: number, mx: number, my: number) => {
        // Keep the web point under (mx, my) where it is.
        const r = web.getBoundingClientRect();
        const cx = (mx - r.left) / zoom;
        const cy = (my - r.top) / zoom;
        zoom = Math.min(REG_ZOOM_MAX, Math.max(minZoom(), z));
        this.regZoom = zoom;
        web.style.zoom = `${zoom}`;
        const r2 = web.getBoundingClientRect();
        pan.scrollLeft += r2.left + cx * zoom - mx;
        pan.scrollTop += r2.top + cy * zoom - my;
      };
      if (zoom !== 1) web.style.zoom = `${zoom}`;
      const fingers = new Map<number, { x: number; y: number }>();
      let pinch: { d: number; z: number } | null = null;
      const spread = () => {
        const [a, b] = [...fingers.values()];
        return { d: Math.hypot(a.x - b.x, a.y - b.y), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      };
      pan.addEventListener('pointerdown', (ev) => {
        if (ev.button > 0) return;
        fingers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
        if (fingers.size === 2) {
          // A second finger: from here on it's a pinch (and never a tap).
          pinch = { d: Math.max(1, spread().d), z: zoom };
          pan.classList.add('dragging');
          draggedAt = performance.now();
          return;
        }
        if (fingers.size > 2) return;
        let sx = ev.clientX;
        let sy = ev.clientY;
        let left = pan.scrollLeft;
        let top = pan.scrollTop;
        let moved = false;
        let mid: { x: number; y: number } | null = null;
        const move = (e: PointerEvent) => {
          if (!fingers.has(e.pointerId)) return;
          fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
          if (pinch && fingers.size >= 2) {
            e.preventDefault();
            const s = spread();
            if (mid) {
              // The pair moving together slides the web too.
              pan.scrollLeft -= s.x - mid.x;
              pan.scrollTop -= s.y - mid.y;
            }
            mid = { x: s.x, y: s.y };
            setZoom((pinch.z * s.d) / pinch.d, s.x, s.y);
            draggedAt = performance.now();
            return;
          }
          if (pinch) {
            // Back to one finger after a pinch: carry on sliding from here.
            pinch = null;
            mid = null;
            sx = e.clientX;
            sy = e.clientY;
            left = pan.scrollLeft;
            top = pan.scrollTop;
            moved = true;
          }
          const dx = e.clientX - sx;
          const dy = e.clientY - sy;
          if (!moved && Math.hypot(dx, dy) > 6) {
            moved = true;
            pan.classList.add('dragging');
          }
          if (!moved) return;
          e.preventDefault();
          pan.scrollLeft = left - dx;
          pan.scrollTop = top - dy;
        };
        const up = (e: PointerEvent) => {
          fingers.delete(e.pointerId);
          if (fingers.size > 0) return;
          window.removeEventListener('pointermove', move);
          window.removeEventListener('pointerup', up);
          window.removeEventListener('pointercancel', up);
          pan.classList.remove('dragging');
          if (moved || pinch) draggedAt = performance.now();
          pinch = null;
        };
        window.addEventListener('pointermove', move, { passive: false });
        window.addEventListener('pointerup', up);
        window.addEventListener('pointercancel', up);
      });
      pan.addEventListener(
        'wheel',
        (e) => {
          if (!e.ctrlKey) return;
          e.preventDefault();
          setZoom(zoom * Math.exp(-e.deltaY / 200), e.clientX, e.clientY);
        },
        { passive: false },
      );
      // Safari's own page pinch stays out of it.
      pan.addEventListener('gesturestart', (e) => e.preventDefault());
      pan.addEventListener(
        'click',
        (e) => {
          if (performance.now() - draggedAt < 250) {
            e.stopPropagation();
            e.preventDefault();
          }
        },
        true,
      );
      body.appendChild(pan);
      // The web fills the open space below the shards bar, Stabilize in the middle of it (scrolled there once the web
      // is bigger than the space).
      const fill = () => {
        if (!pan.isConnected || treePane.classList.contains('hidden')) return;
        const scroller = $('.hd-scroll', view);
        const top = pan.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop;
        pan.style.height = `${Math.max(220, scroller.clientHeight - top - 12)}px`;
      };
      const onResize = () => (pan.isConnected ? fill() : window.removeEventListener('resize', onResize));
      window.addEventListener('resize', onResize);
      centre = () => {
        fill();
        // Stabilize a ring's width above the middle of the space (where the node above it would otherwise sit).
        const c = pos(REGRESSION_TREE[0]);
        pan.scrollLeft = c.x * zoom - pan.clientWidth / 2;
        pan.scrollTop = (c.y + R) * zoom - pan.clientHeight / 2;
      };
    }
    {
      const body = regressPane;
      const note = el('div', 'hd-note reg-note');
      body.appendChild(note);
      // Everything the tree gives a run, once it gives anything: its abilities first, then each bonus in all.
      // Folded like the worth below: just its title until opened.
      const bonuses = el('div', 'card reg-bonuses reg-fold');
      bonuses.innerHTML = `<button type="button" class="rw-toggle"><span class="rw-sum-label">${tx('menu.regression.bonusesTitle')}</span><i class="rw-arrow">›</i></button><div class="rw-more"></div>`;
      body.appendChild(bonuses);
      // The run's worth: just the shards it would pay, until opened for the breakdown.
      const card = el('div', 'card reg-worth reg-fold');
      card.innerHTML = `<button type="button" class="rw-toggle"><span class="rw-sum-label"></span><b class="rw-sum"></b><i class="rw-arrow">›</i></button><div class="rw-more"></div>`;
      body.appendChild(card);
      // Each folded card opens and closes on its title, and stays as it was left while the game runs.
      const fold = (box: HTMLElement, key: 'bonuses' | 'worth') => {
        const toggle = $('.rw-toggle', box);
        const draw = () => {
          box.classList.toggle('open', this.regOpen[key]);
          toggle.setAttribute('aria-expanded', String(this.regOpen[key]));
        };
        toggle.addEventListener('click', () => {
          this.regOpen[key] = !this.regOpen[key];
          draw();
        });
        draw();
      };
      fold(bonuses, 'bonuses');
      fold(card, 'worth');
      const btn = el('button', 'buy reg-go') as HTMLButtonElement;
      body.appendChild(btn);
      btn.addEventListener('click', () => this.confirmRegress());
      refreshers.push(() => {
        const w = g.runWorth;
        const shards = g.shardsNow;
        setHtml(note, txp('menu.regression.regressNote', { shards: fmt(shards) }));
        const bonusHtml = this.regBonusesHtml();
        bonuses.classList.toggle('hidden', !bonusHtml);
        if (bonusHtml) setHtml($('.rw-more', bonuses), bonusHtml);
        const row = (label: string, v: string) => `<div class="rw-row"><span>${label}</span><b>${v}</b></div>`;
        setHtml($('.rw-sum-label', card), tx('menu.regression.worthSummary'));
        setHtml($('.rw-sum', card), this.shardsHtml(shards));
        setHtml(
          $('.rw-more', card),
          `<h3>${tx('menu.regression.worth')}</h3>` +
            row(txt('menu.regression.gold'), `🪙 ${fmt(w.gold)}`) +
            row(txt('menu.regression.materials'), `🪙 ${fmt(w.materials)}`) +
            row(txt('menu.regression.gear', { weight: GEAR_WORTH_WEIGHT }), `🪙 ${fmt(w.gear)}`) +
            row(txt('menu.regression.total'), `🪙 ${fmt(w.total)}`) +
            row(txt('menu.regression.runs'), fmt(g.state.regression.runs)) +
            row(txt('menu.regression.runTime'), fmtWait(g.clock() - g.state.regression.runStart)),
        );
        btn.disabled = !g.canRegress;
        setHtml(btn, `${sprite(SHARD_ICON)} ${tx('menu.regression.button', { shards: fmt(shards) })}`);
      });
    }
    show(page);
    for (const r of refreshers) r();
  }

  /** A Regression Tree node: what it does, whether it's owned, and Buy (Perpetual Growth also picks its share of gold). */
  /**
   * The Regress page's Total bonuses: the abilities owned nodes give (each with its node's icon, name and a short
   * line; one a later node outdoes is left out), then every bonus the tree gives in all, as a percentage. '' while
   * the tree gives nothing yet.
   */
  private regBonusesHtml(): string {
    const g = this.game;
    const owned = REGRESSION_TREE.filter((n) => g.ownsReg(n.id));
    const OUTDONE: Partial<Record<string, string>> = { keepEmpower: 'keepEmpowerMore', moreChoices1: 'moreChoices2', divine1: 'divine2', divine2: 'divine3', goldenOdds1: 'goldenOdds2', enhancedMods: 'ultimateMods' };
    const flags = new Set(owned.map((n) => n.flag).filter(Boolean) as string[]);
    const perks = owned
      .filter((n) => n.flag && !(OUTDONE[n.flag] && flags.has(OUTDONE[n.flag]!)))
      .map((n) => `<div class="rb-perk">${sprite(n.icon)}<span><b>${esc(n.name)}</b><small>${txt(`menu.regression.perk.${n.flag}`)}</small></span></div>`)
      .join('');
    // Bonuses that make things cheaper (or monsters tougher) read as a cut (or a rise) in that thing.
    const KINDS: RegKind[] = ['gold', 'damage', 'shards', 'spawn', 'drops', 'offline', 'energy', 'station', 'trainCost', 'recruitCost', 'empowerCost', 'enemyHp'];
    const pct = (m: number): string => {
      const p = Math.abs(m - 1) * 100;
      // A cut near 100% never rounds up to it (the ÷ beside it says how deep it goes).
      const n = p >= 1000 ? fmt(p) : m < 1 && p >= 99.5 ? (Math.floor(p * 100) / 100).toFixed(2) : `${+p.toFixed(p < 10 ? 1 : 0)}`;
      return `${m >= 1 ? '+' : '−'}${n}%`;
    };
    const times = (m: number): string => (m >= 1 ? `×${fmt(m)}` : `÷${fmt(1 / m)}`);
    const rows = KINDS.map((k) => [k, g.regMult(k)] as const)
      .filter(([, m]) => Math.abs(m - 1) > 1e-9)
      .map(([k, m]) => `<div class="rw-row"><span>${txt(`menu.regression.bonus.${k}`)}</span><b>${pct(m)} <small>${times(m)}</small></b></div>`);
    const start = startGold(g.state);
    if (start > 0) rows.push(`<div class="rw-row"><span>${txt('menu.regression.bonus.startGold')}</span><b>🪙 ${fmt(start)}</b></div>`);
    if (!perks && !rows.length) return '';
    return `${perks ? `<div class="rb-perks">${perks}</div>` : ''}${rows.join('')}`;
  }

  /** What Memory Shards and the Regression Tree are, from the shards bar on the tree page. */
  private showShardsInfo(): void {
    const g = this.game;
    this.showModal(
      `<div class="rn-head">${sprite(SHARD_ICON)}<h2>${tx('menu.regression.shardsTitle')}</h2></div><p>${tx('menu.regression.treeNote')}</p><p class="hint">${txp('menu.regression.shardsInfo', { shards: this.shardsExact(g.shardsNow) })}</p>`,
      [{ label: txt('menu.main.close'), secondary: true }],
    );
  }

  private showRegNode(id: string): void {
    const g = this.game;
    const n = regNode(id)!;
    const owned = g.ownsReg(id);
    const cost = g.regCostOf(id);
    const status = n.soon ? txt('menu.regression.soon') : owned ? txt('menu.regression.maxed') : !g.regReachable(id) ? txt('menu.regression.locked') : '';
    const shares =
      n.flag === 'autoEmpower' && owned
        ? `<p class="rn-share-label">${tx('menu.regression.share')}</p><div class="chips rn-shares">${AUTO_EMPOWER_SHARES.map((v) => `<button type="button" class="chip${g.state.regression.autoShare === v ? ' on' : ''}" data-share="${v}">${txt('app.showRegNode.ofGold', { v: Math.round(v * 100) })}</button>`).join('')}</div>`
        : '';
    this.showModal(
      `<div class="rn-head">${sprite(n.icon)}<h2>${esc(n.name)}</h2></div><p>${esc(n.desc)}</p><p class="hint">${status ? esc(status) : `${tx('menu.regression.cost')} ${this.shardsHtml(cost)}${g.canBuyReg(id) ? '' : ` ${txt('app.showRegNode.youHave', { v: this.shardsExact(g.state.regression.shards) })}`}`}</p>${!status && cost < Infinity && !g.canBuyReg(id) && g.state.regression.shards + g.shardsNow >= cost ? `<p class="hint">${tx('menu.regression.regressFor')}</p>` : ''}${shares}`,
      [
        { label: g.canBuyReg(id) ? txt('menu.regression.confirmNo') : txt('menu.main.close'), secondary: true },
        ...(g.canBuyReg(id)
          ? [
              {
                label: txt('menu.regression.buy', { cost: `${fmt(cost)} shards` }),
                action: () => {
                  if (!g.buyReg(id)) return;
                  this.hooks.save();
                  this.refresh();
                  // The web grows: the nodes joined to this one appear.
                  const pan = document.querySelector<HTMLElement>('.reg-pan');
                  const keep = pan ? [pan.scrollLeft, pan.scrollTop] : null;
                  this.openRegression('tree');
                  const next = document.querySelector<HTMLElement>('.reg-pan');
                  if (next && keep) requestAnimationFrame(() => ([next.scrollLeft, next.scrollTop] = keep));
                },
              },
            ]
          : []),
      ],
    );
    this.modal.querySelectorAll<HTMLElement>('[data-share]').forEach((b) =>
      b.addEventListener('click', () => {
        g.setAutoShare(Number(b.dataset.share));
        this.hooks.save();
        this.modal.querySelectorAll<HTMLElement>('[data-share]').forEach((c) => c.classList.toggle('on', c === b));
      }),
    );
  }

  private confirmRegress(): void {
    const g = this.game;
    if (!g.canRegress) return;
    const shards = g.shardsNow;
    this.showModal(`<h2>${tx('menu.regression.confirmTitle')}</h2>${txp('menu.regression.confirmBody', { shards: fmt(shards) })}`, [
      { label: txt('menu.regression.confirmNo'), secondary: true },
      {
        label: txt('menu.regression.confirmYes'),
        action: () => {
          const next = regress(g.state, g.clock()).state;
          void this.regressFx().then(() => this.hooks.regress(next));
        },
      },
    ]);
  }

  /**
   * Regressing: the whole screen (the battlefield, the menu, any page over it) shakes harder and harder as it
   * fades into a bright glowing white, which holds a moment before the new run loads.
   */
  private regressFx(): Promise<void> {
    const flash = el('div', 'regress-flash');
    document.body.appendChild(flash);
    document.body.classList.add('regressing');
    try {
      sessionStorage.setItem('ph-regress', '1');
    } catch {
      // Without it the loading screen just starts dark.
    }
    const pulses = [0, 450, 900, 1250, 1500, 1700];
    for (const t of pulses) setTimeout(buzz, t);
    return new Promise((done) => setTimeout(done, REGRESS_FX_MS));
  }

  private openJournal(entry?: JournalEntry): void {
    if (this.detail) this.dropDetail();
    const g = this.game;
    const view = el('div', 'hunter-detail settings journal');
    view.innerHTML = `
      <div class="hd-top"><button class="hd-close" aria-label="${entry ? txt('app.openJournal.back') : txt('app.openJournal.close')}">${entry ? '‹' : '✕'}</button><span>${entry ? esc(entry.title) : txt('app.openJournal.journal')}</span></div>
      <div class="hd-scroll"></div>`;
    document.body.appendChild(view);
    $('.hd-close', view).addEventListener('click', () => (entry ? this.openJournal() : this.closeHunterDetail()));
    this.detail = { el: view, refreshers: [] };
    const body = $('.hd-scroll', view);
    if (entry) {
      if (!g.state.seen.journal.includes(entry.id)) {
        g.state.seen.journal.push(entry.id);
        this.hooks.save();
        this.refresh();
      }
      const page = el('div', 'card journal-page');
      page.innerHTML = `<div class="jp-icon">${journalIcon(entry)}</div>${entry.body
        .split(/\n\s*\n/)
        .map((p) => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`)
        .join('')}`;
      body.appendChild(page);
      return;
    }
    const open = JOURNAL.filter((e) => g.journalUnlocked(e));
    if (!open.length) body.appendChild(el('p', 'empty', txt('app.openJournal.noEntriesYet')));
    for (const e of open) {
      const b = el('button', 'card tut-row');
      const isNew = !g.state.seen.journal.includes(e.id);
      b.innerHTML = `<span class="tut-icon">${journalIcon(e)}</span><span class="tut-text"><b>${esc(e.title)}</b><small>${esc(e.body.split('\n')[0].slice(0, 80))}${e.body.length > 80 ? '…' : ''}</small></span>${isNew ? '<span class="alert-mark white"></span>' : ''}<span class="tut-go">›</span>`;
      b.addEventListener('click', () => this.openJournal(e));
      body.appendChild(b);
    }
    const hidden = JOURNAL.length - open.length;
    if (hidden) body.appendChild(el('p', 'journal-more', `${txt('app.openJournal.moreStillToFind', { hidden, v: txt(hidden === 1 ? 'app.openJournal.entry' : 'app.openJournal.entries') })}`));
  }

  // ---- Item Prestige (menu, under Regression, once its node is owned) ----

  /** A piece is ready to Prestige: every part of its feat done, and its cost in hand. */
  private prestigeWaiting(): boolean {
    const g = this.game;
    return g.prestigeOpen && PRESTIGE_PIECES.some((gd) => g.canPrestige(gd.id));
  }

  /**
   * The Item Prestige page: every piece, by the area its recipe opens in (its latest material's; the starting kit in
   * the Wandering Woods), in drop-downs like the Bestiary's. Each piece's card runs across the screen: its icon, its
   * name, each part of its feat with a bar (a check once it's done), then what the Prestige costs and its button (gold
   * once every part is done and the materials are in hand). Prestiged, the card wears the Unbound iridescent frame and
   * says what it gives.
   */
  private openPrestige(): void {
    if (this.detail) this.dropDetail();
    const g = this.game;
    // Headed like a Hunter's full view: the sword from the game's icon in the portrait frame, and the title on its plate.
    const view = el('div', 'hunter-detail settings prestige-page floating-close');
    view.innerHTML = `
      <div class="hd-scroll">
        <div class="hd-hero hero-head">
          <div class="hunter-art big" style="--hc:#ff2fd0">${sprite(PRESTIGE_MENU_SPRITE)}</div>
          <div class="hd-title hero-plate">
            <h2>${tx('menu.main.prestige')}</h2>
            <div class="hd-sub"><span>${txt('app.openPrestige.achieveIncredibleGoalsTo')}</span></div>
          </div>
        </div>
      </div>
      <button class="hd-close hd-float-close" aria-label="${txt('app.openPrestige.close')}">✕</button>`;
    document.body.appendChild(view);
    $('.hd-close', view).addEventListener('click', () => this.closeHunterDetail());
    const refreshers: Array<() => void> = [];
    this.detail = { el: view, refreshers };
    const body = $('.hd-scroll', view);
    for (const areaId of AREAS.map((a) => a.id)) {
      if (!g.isAreaUnlocked(areaId)) continue;
      const pieces = PRESTIGE_PIECES.filter((gd) => prestigeAreaOf(gd) === areaId);
      if (!pieces.length) continue;
      const title = el('button', 'section-title settings-cat beast-area prest-area') as HTMLButtonElement;
      title.type = 'button';
      const list = el('div', 'prest-list');
      body.append(title, list);
      // A card is drawn again only when what it shows has changed.
      const cards = new Map<GearId, { card: HTMLElement; key: string }>();
      const drawCard = (gd: GearDef, c: { card: HTMLElement; key: string }) => {
        const parts = g.prestigeParts(gd.id);
        const isDone = g.prestigeDone(gd.id);
        const ready = g.prestigeReady(gd.id);
        const can = g.canPrestige(gd.id);
        const open = expandedPrestige.has(gd.id);
        const key = `${isDone}|${can}|${open}|${parts.map((p) => Math.floor((p.have / p.need) * 400)).join(',')}`;
        if (key === c.key) return;
        c.key = key;
        c.card.classList.toggle('ub', isDone);
        c.card.classList.toggle('ready', ready);
        const def = PRESTIGE[gd.id];
        // Laid out as a Hunter card: the icon framed on the left, the name and what it gives beside it. Folded, it shows
        // what's left to do: the feat's parts while any remain (a done part turns gold and loses its bar), then only the
        // cost and the button; the arrow in its corner unfolds both.
        const showFeats = !isDone && (!ready || open);
        const showCost = !isDone && !!def.cost && (ready || open);
        const feats = !showFeats
          ? ''
          : parts
              .map(({ feat, have, need }, i) => {
                const met = have >= need;
                const amount = feat.kind === 'handDown' ? `${bigText(Math.floor(have))} / ${bigText(need)} (${feat.hunters} × ${bigText(feat.count)})` : `${bigText(Math.floor(have))} / ${bigText(need)}`;
                return `<div class="pc-feat${met ? ' met' : ''}"><div class="hc-train"><span class="hc-lv">${parts.length > 1 ? `${i + 1}.` : '•'}</span><div class="hc-mid"><p>${prestigeFeatText(feat, gd.name)}.</p>${met ? '' : `<div class="train-bar"><i style="width:${Math.min(100, (have / need) * 100).toFixed(1)}%"></i><span>${amount}</span></div>`}</div></div></div>`;
              })
              .join('');
        const cost = !showCost ? '' : `<div class="hc-train pc-cost"><span class="hc-lv">${txt('app.drawCard.cost')}</span><div class="hc-mid"><div class="fc-cost">${recipeHtml(g, def.cost!, 0, (m) => g.prestigeHave(m))}</div><small class="pc-either">${tx('prestige.costEither')}</small></div><div class="hc-action"><button type="button" class="buy pc-go${can ? ' gold' : ''}"${can ? '' : ' disabled'}>${txt('app.drawCard.prestige')}</button></div></div>`;
        const arrow = isDone ? '' : `<button type="button" class="pc-expand${open ? ' open' : ''}" aria-label="${open ? txt('app.drawCard.fold') : txt('app.drawCard.showEverything')}" aria-expanded="${open}">›</button>`;
        c.card.innerHTML = `<div class="hc-top"><div class="hc-art"><div class="hunter-art" style="--hc:${gearColor(gd.id)}">${gearIcon(gd)}</div></div><div class="hc-info">${arrow}<div class="hc-name">${gd.name} <small>${RARITIES[gd.rarity].name}</small></div><div class="hc-ability">${isDone ? `Prestiged: <b>${prestigeBonusText(def.bonus)}</b>` : `${txt('app.drawCard.prestigeBonus', { v: prestigeBonusText(def.bonus) })}`}</div></div></div>${feats}${cost}`;
        c.card.querySelector<HTMLButtonElement>('.pc-expand')?.addEventListener('click', () => {
          if (!expandedPrestige.delete(gd.id)) expandedPrestige.add(gd.id);
          drawCard(gd, c);
        });
        c.card.querySelector<HTMLButtonElement>('.pc-go')?.addEventListener('click', () => {
          if (!g.prestigeItem(gd.id)) return;
          sfx('eventWon');
          this.hooks.save();
          drawAll();
          setHead();
        });
      };
      const setHead = () => {
        const n = pieces.filter((gd) => g.prestigeDone(gd.id)).length;
        const ready = pieces.some((gd) => g.canPrestige(gd.id));
        // A piece ready to Prestige: the mark sits on the bar's top-right corner (beside the name it made the bar taller).
        setHtml(title, `<span class="sc-name">${areaDef(areaId).name}${areaTagHtml(g, areaId)}</span><small class="pc-count">${n} / ${pieces.length}</small><span class="sc-arrow">›</span>${ready ? '<span class="alert-mark pc-alert"></span>' : ''}`);
      };
      // An area's cards are made the first time it's opened (there are hundreds in all).
      const drawAll = () => {
        if (closedPrestigeAreas.has(areaId)) return;
        for (const gd of pieces) {
          let c = cards.get(gd.id);
          if (!c) {
            c = { card: el('div', 'hunter-card prest-card'), key: '' };
            cards.set(gd.id, c);
            list.appendChild(c.card);
          }
          drawCard(gd, c);
        }
      };
      const toggle = () => {
        const open = !closedPrestigeAreas.has(areaId);
        title.classList.toggle('open', open);
        title.setAttribute('aria-expanded', String(open));
        list.classList.toggle('hidden', !open);
        drawAll();
      };
      title.addEventListener('click', () => {
        if (!closedPrestigeAreas.delete(areaId)) closedPrestigeAreas.add(areaId);
        savePrestigeAreas();
        toggle();
      });
      setHead();
      toggle();
      // Progress moves as you play: the open areas' cards (and every header's count) keep up, a few times a second.
      let last = 0;
      refreshers.push(() => {
        const now = performance.now();
        if (now - last < 400) return;
        last = now;
        setHead();
        drawAll();
      });
    }
  }

  // ---- Tutorials ----

  /** Full-screen Tutorials menu (opened from the main menu): replay the tips, and pages on weapon types and damage types. */
  private openTutorials(page: 'menu' | 'weapons' | 'damage' = 'menu'): void {
    if (this.detail) this.dropDetail();
    const title = txt(page === 'menu' ? 'tut.menu.title' : page === 'weapons' ? 'tut.weapons.title' : 'tut.damage.title');
    const view = el('div', 'hunter-detail settings tutorials');
    view.innerHTML = `
      <div class="hd-top"><button class="hd-close" aria-label="${page === 'menu' ? txt('app.openTutorials.close') : txt('app.openTutorials.back')}">${page === 'menu' ? '✕' : '‹'}</button><span>${title}</span></div>
      <div class="hd-scroll"></div>`;
    document.body.appendChild(view);
    // Back goes up a level: a guide to the Tutorials menu; the menu itself closes.
    $('.hd-close', view).addEventListener('click', () => (page === 'menu' ? this.closeHunterDetail() : this.openTutorials()));
    this.detail = { el: view, refreshers: [] };
    const body = $('.hd-scroll', view);
    // Advanced Info: plain words, or the exact numbers (the same switch as Settings → Advanced tooltips).
    const adv = el('div', 'card setting tut-adv');
    adv.innerHTML = `<div class="setting-name">${txt('app.openTutorials.advancedInfo')}</div><div class="segmented"><button data-v="basic">${txt('app.openTutorials.basic')}</button><button data-v="advanced">${txt('app.openTutorials.advanced')}</button></div>`;
    adv.querySelectorAll<HTMLButtonElement>('button').forEach((b) => {
      b.classList.toggle('on', (b.dataset.v === 'advanced') === advancedTips);
      b.addEventListener('click', () => {
        const on = b.dataset.v === 'advanced';
        if (on === advancedTips) return;
        const top = body.scrollTop;
        this.game.state.settings.advancedTips = on;
        this.applySettings();
        this.openTutorials(page);
        $('.hd-scroll', this.detail!.el).scrollTop = top;
      });
    });
    body.appendChild(adv);
    if (page === 'weapons') this.buildWeaponGuide(body);
    else if (page === 'damage') this.buildDamageGuide(body);
    else this.buildTutorialMenu(body);
  }

  private buildTutorialMenu(body: HTMLElement): void {
    const row = (icon: string, name: string, text: string, open: () => void) => {
      const b = el('button', 'card tut-row');
      b.innerHTML = `<span class="tut-icon">${icon}</span><span class="tut-text"><b>${name}</b><small>${text}</small></span><span class="tut-go">›</span>`;
      b.addEventListener('click', open);
      body.appendChild(b);
    };
    // Each row's name and line from the text table (tut.menu.<key> and <key>Desc).
    const tut = (icon: string, key: string, open: () => void) => row(icon, tx(`tut.menu.${key}`), tx(`tut.menu.${key}Desc`, { empower: EMPOWER_UNLOCK_KILLS }), open);
    body.appendChild(sectionTitle(txt('tut.menu.guides')));
    tut(sprite(MENU_SPRITES.weapons), 'weapons', () => this.openTutorials('weapons'));
    tut(sprite(MENU_SPRITES.damage), 'damage', () => this.openTutorials('damage'));
    tut(sprite(MENU_SPRITES.modify), 'modify', () => this.showModifyGuide());
    body.appendChild(sectionTitle(txt('tut.menu.tips')));
    tut(sprite(MENU_SPRITES.welcome), 'welcome', () => this.showWelcome(true));
    tut(sprite(MENU_SPRITES.training), 'training', () => this.showTrainIntro(true));
    tut(sprite(MENU_SPRITES.crafting), 'crafting', () => this.showCraftIntro(true));
    tut(sprite(MENU_SPRITES.wolf), 'wolf', () => this.showWolfIntro(true));
    tut(sprite(MENU_SPRITES.empower), 'empower', () => this.showEmpowerIntro(true));
    tut(sprite(MENU_SPRITES.training), 'quickTrain', () => this.showQuickTrainIntro(true));
    if (this.game.autoSalvageOpen) tut(sprite(MENU_SPRITES.salvage), 'salvage', () => this.showSalvageIntro(true));
    tut(sprite(MENU_SPRITES.eventsLocked), 'eventsLocked', () => this.showEventsLocked());
    tut(sprite(MENU_SPRITES.events), 'events', () => this.showEventsIntro(true));
    tut(sprite(MENU_SPRITES.minigames), 'minigames', () => this.showMinigameIntro(true));
    if (this.game.questsOpen) tut(sprite(MENU_SPRITES.quests), 'quests', () => this.showQuestsIntro(true));
    // The story so far, once you've seen it.
    if ((this.game.state.events['guardian-rift']?.completed ?? 0) > 0) tut(sprite(MENU_SPRITES.timeEater), 'timeEater', () => playCutscene(TIME_EATER_CUTSCENE));
  }

  private buildWeaponGuide(body: HTMLElement): void {
    const intro = el('div', 'card setting');
    intro.innerHTML = txp('tut.weapons.body');
    body.appendChild(intro);
    const groups: Array<[string, WeaponClass[]]> = [
      [txt('app.buildWeaponGuide.ranged'), ['shortbow', 'longbow', 'crossbow', 'pistol', 'rifle', 'repeater']],
      [txt('app.buildWeaponGuide.melee'), ['dagger', 'sword', 'glaive', 'spear', 'hammer']],
      [txt('app.buildWeaponGuide.magic'), ['wand', 'scepter', 'staff', 'focus', 'tome']],
    ];
    for (const [name, classes] of groups) {
      body.appendChild(sectionTitle(name));
      for (const id of classes) {
        const c = WEAPON_CLASSES[id];
        const known = GEAR.filter((gd) => gd.weaponClass === id && this.gearKnown(gd));
        const card = el('div', 'card setting tut-card');
        const [, a1, a2] = WEAPON_ARCHETYPES[id];
        const lower = (t: string) => `${t.charAt(0).toLowerCase()}${t.slice(1, -1)}`;
        const archetypes = advancedTips
          ? `<div class="tut-archetypes"><p>${txt('app.buildWeaponGuide.alsoComesAs')}</p>${[a1, a2]
              .map((a) => `<p><b>${a.name}</b>: ${a.desc}</p><div class="tut-traits">${archetypeMods(a).map((t) => `<span class="tut-trait">${t}</span>`).join('')}</div>`)
              .join('')}</div>`
          : `<p class="tut-archetypes">${txt('app.buildWeaponGuide.alsoComesAsA')} <b>${a1.name}</b> ${txt('app.buildWeaponGuide.orA', { v: lower(archetypeText(a1, false)) })} <b>${a2.name}</b> (${lower(archetypeText(a2, false))}).</p>`;
        card.innerHTML = `<div class="setting-name">${classIcon(id)} ${c.name}</div><p>${advancedTips ? c.describe : c.simple}</p><div class="tut-traits">${weaponTraits(c, advancedTips)
          .map((t) => `<span class="tut-trait">${t}</span>`)
          .join('')}</div>${archetypes}${id === 'tome' ? txp('tut.weapons.tome.tomeSummons', { types: (Object.keys(SUMMON_TYPES) as SummonType[]).map((t) => SUMMON_TYPES[t].name).join(', ') }) : ''}${known.length ? `<p class="tut-examples">${known.map((gd) => `${gearIcon(gd)} ${gd.name}`).join(' · ')}</p>` : ''}`;
        body.appendChild(card);
      }
    }
  }

  private buildDamageGuide(body: HTMLElement): void {
    const intro = el('div', 'card setting');
    intro.innerHTML = txp('tut.damage.body', { weak: WEAK_MULT, resist: RESIST_MULT });
    body.appendChild(intro);
    body.appendChild(sectionTitle(txt('tut.damage.heading')));
    for (const t of Object.keys(DAMAGE_TYPES) as DamageType[]) {
      const d = DAMAGE_TYPES[t];
      const card = el('div', 'card setting tut-card');
      card.innerHTML = `<div class="setting-name">${damageTypeHtml(t)}${STATUS_NAMES[t] ? ` <span class="tut-status">${STATUS_NAMES[t]}</span>` : ''}</div><p>${d.effect ? (advancedTips ? `${d.effect}.` : d.simple) : tx('tut.damage.none')}</p>`;
      body.appendChild(card);
    }
  }

  // ---- Settings ----

  /** Settings → Notifications: shown while the phone isn't letting them through, with a button when it can still be asked. */
  private notifyAllowCard(): HTMLElement {
    const card = el('div', 'card setting notify-allow');
    card.hidden = true;
    const draw = async () => {
      const allowed = await notificationsAllowed();
      card.hidden = allowed === 'yes';
      card.innerHTML = `<div class="setting-name">${txt(allowed === 'ask' ? 'notify.allowTitle' : 'notify.blockedTitle')}</div><p>${txt(allowed === 'ask' ? 'notify.allowBody' : 'notify.blockedBody')}</p>${allowed === 'ask' ? `<button class="buy">${txt('notify.allow')}</button>` : ''}`;
      card.querySelector('button')?.addEventListener('click', () => void askNotifications().then(draw));
    };
    void draw();
    // Back from the phone's own settings, it may have changed.
    const back = () => {
      if (!card.isConnected) document.removeEventListener('visibilitychange', back);
      else if (!document.hidden) void draw();
    };
    document.addEventListener('visibilitychange', back);
    return card;
  }

  /**
   * Settings' Audio card: a switch and a volume slider for all audio, and under it the same for music and for sound
   * effects (greyed out while all audio is off). Sliders apply as they move and save when let go.
   */
  private audioSettings(): HTMLElement {
    const a = this.game.state.settings.audio;
    const card = el('div', 'card setting audio-setting');
    const row = (label: string, sw: 'on' | 'musicOn' | 'sfxOn', vol: 'master' | 'music' | 'sfx', sub: boolean) =>
      `<div class="audio-row${sub ? ' sub-row' : ''}"><span class="ar-name">${label}</span><div class="segmented" data-sw="${sw}"><button data-v="on">${txt('app.row.on')}</button><button data-v="off">${txt('app.row.off')}</button></div><div class="ar-vol"><input type="range" min="0" max="100" step="5" data-vol="${vol}" aria-label="${txt('ui.row.volume', { label })}"><b></b></div></div>`;
    card.innerHTML = `<div class="setting-name">${txt('app.audioSettings.musicAmpSoundEffects')}</div><p>${txt('app.audioSettings.switchAllAudioOff')}</p>${row(txt('app.audioSettings.allAudio'), 'on', 'master', false)}<div class="fx-list sub-list audio-subs">${row(txt('app.audioSettings.music'), 'musicOn', 'music', true)}${row(txt('app.audioSettings.soundEffects'), 'sfxOn', 'sfx', true)}</div>`;
    const draw = () => {
      $('.audio-subs', card).classList.toggle('disabled', !a.on);
      card.querySelectorAll<HTMLElement>('[data-sw]').forEach((seg) => {
        const key = seg.dataset.sw as 'on' | 'musicOn' | 'sfxOn';
        seg.querySelectorAll<HTMLButtonElement>('button').forEach((b) => {
          b.classList.toggle('on', (b.dataset.v === 'on') === a[key]);
          b.disabled = key !== 'on' && !a.on;
        });
      });
      card.querySelectorAll<HTMLInputElement>('[data-vol]').forEach((inp) => {
        const key = inp.dataset.vol as 'master' | 'music' | 'sfx';
        inp.value = String(a[key]);
        inp.style.setProperty('--p', `${a[key]}%`);
        inp.disabled = !a.on || (key === 'music' && !a.musicOn) || (key === 'sfx' && !a.sfxOn);
        inp.nextElementSibling!.textContent = `${a[key]}%`;
      });
    };
    card.querySelectorAll<HTMLElement>('[data-sw]').forEach((seg) =>
      seg.querySelectorAll<HTMLButtonElement>('button').forEach((b) =>
        b.addEventListener('click', () => {
          a[seg.dataset.sw as 'on' | 'musicOn' | 'sfxOn'] = b.dataset.v === 'on';
          applyAudio(a);
          this.hooks.save();
          draw();
        }),
      ),
    );
    card.querySelectorAll<HTMLInputElement>('[data-vol]').forEach((inp) => {
      const key = inp.dataset.vol as 'master' | 'music' | 'sfx';
      inp.addEventListener('input', () => {
        a[key] = Number(inp.value);
        applyAudio(a);
        draw();
      });
      // Let go: save, and play a sample of the sound effects at their new volume.
      inp.addEventListener('change', () => {
        this.hooks.save();
        if (key !== 'music') sfx('train');
      });
    });
    draw();
    return card;
  }

  /** Puts per-player preferences into effect (e.g. which side Train buttons sit on). */
  private applySettings(): void {
    document.body.classList.toggle('left-handed', this.game.state.settings.leftHanded);
    mainHunterName = this.game.state.settings.name.trim();
    void applyMainLook(this.game.state.settings.look);
    setHaptics(this.game.state.settings.haptics);
    applyOrientation(this.game.state.settings.orientation);
    applyAudio(this.game.state.settings.audio);
    applyFont(this.game.state.settings.font, this.game.state.settings.textSize);
    applyUiStyle(this.game.state.settings.uiStyle);
    advancedTips = this.game.state.settings.advancedTips;
    requestAnimationFrame(refitAffinities);
    void document.fonts?.ready.then(refitAffinities);
    const nav = $('.tabs');
    for (const t of this.game.state.settings.tabOrder) {
      const btn = $(`.tabs button[data-tab=${t}]`);
      // The label is the text after the icon (before the "!" mark).
      btn.childNodes[1].textContent = `${txt(`menu.tabs.${t}`)} `;
      nav.appendChild(btn);
    }
    // The page's own labels (index.html is written in English).
    $('#areaLabel').textContent = txt('ui.shell.currentArea');
    $('#dpsMeter small').textContent = txt('ui.shell.dps');
  }

  /**
   * Full-screen Settings page. `focus: 'name'` opens it at your Hunter's name (Gameplay opened, the Name setting
   * scrolled to and lit up for a moment); `focus: 'feedback'` with Feedback opened.
   */
  private openSettings(focus?: 'name' | 'feedback'): void {
    if (this.detail) this.dropDetail();
    const g = this.game;
    const view = el('div', 'hunter-detail settings');
    view.innerHTML = `
      <div class="hd-top"><button class="hd-close" aria-label="${txt('app.openSettings.close')}">✕</button><span>${txt('app.openSettings.settings')}</span></div>
      <div class="hd-scroll"></div>`;
    document.body.appendChild(view);
    $('.hd-close', view).addEventListener('click', () => this.closeHunterDetail());
    this.detail = { el: view, refreshers: [] };
    const scroll = $('.hd-scroll', view);
    // Settings come in categories; each one's header opens and closes it (they start closed, and stay as you
    // left them until the game restarts). Every setting below goes into the category opened last.
    let body: HTMLElement = scroll;
    const section = (key: string, title: string, extra = '') => {
      const head = el('button', 'section-title settings-cat') as HTMLButtonElement;
      head.type = 'button';
      head.innerHTML = `<span class="sc-name">${title}</span>${extra ? `<span class="sc-extra">${extra}</span>` : ''}<span class="sc-arrow">›</span>`;
      const list = el('div', 'settings-cat-body');
      const draw = () => {
        const open = openSettingsCats.has(key);
        head.classList.toggle('open', open);
        head.setAttribute('aria-expanded', String(open));
        list.hidden = !open;
      };
      head.addEventListener('click', () => {
        if (!openSettingsCats.delete(key)) openSettingsCats.add(key);
        draw();
      });
      draw();
      scroll.append(head, list);
      body = list;
    };

    // A setting with a row of choices; `get`/`set` read and write it. `enabled` greys it out (and locks it)
    // while the setting it belongs to is off.
    const syncs: Array<() => void> = [];
    const choices = <T extends string>(title: string, blurb: string, opts: Array<[T, string]>, get: () => T, set: (v: T) => void, enabled: () => boolean = () => true) => {
      const card = el('div', 'card setting');
      card.innerHTML = `<div class="setting-name">${title}</div><p>${blurb}</p><div class="segmented${opts.length >= 4 && opts.some(([, l]) => l.length > 9) ? ' two-rows' : ''}">${opts.map(([v, label]) => `<button data-v="${v}">${label}</button>`).join('')}</div>`;
      const btns = card.querySelectorAll<HTMLButtonElement>('.segmented button');
      const draw = () => {
        const on = enabled();
        card.classList.toggle('disabled', !on);
        btns.forEach((b) => {
          b.classList.toggle('on', b.dataset.v === get());
          b.disabled = !on;
        });
      };
      btns.forEach((b) =>
        b.addEventListener('click', () => {
          if (!enabled()) return;
          set(b.dataset.v as T);
          this.hooks.save();
          syncs.forEach((f) => f());
        }),
      );
      syncs.push(draw);
      draw();
      body.appendChild(card);
    };
    const st = g.state.settings;
    const styles: Array<[IndicatorStyle, string]> = [['fancy', txt('app.openSettings.fancy')], ['basic', txt('app.openSettings.basic')]];
    if (focus === 'feedback') openSettingsCats.add('feedback');
    section('feedback', txt('app.openSettings.section.feedback'));
    body.appendChild(this.feedbackCard());

    // Language: its own category, the header naming the language in use. Inside, every language in its own words
    // (and, under it, its name in the language in use); choosing one saves and restarts the game in it.
    section('language', txt('ui.settings.language'), language().name);
    const langCard = el('div', 'card setting');
    langCard.innerHTML = `<div class="setting-name">${txt('ui.settings.current', { name: language().name })}</div><p>${txt('ui.settings.languageNote')}</p><div class="font-options lang-options"></div>`;
    const langList = $('.lang-options', langCard);
    for (const l of LANGUAGES) {
      const b = el('button', 'font-option lang-option') as HTMLButtonElement;
      b.type = 'button';
      b.lang = l.locale;
      b.classList.toggle('on', l.id === language().id);
      b.innerHTML = `<b>${l.name}</b><small>${txt(`ui.settings.lang.${l.id}`)}</small>`;
      b.addEventListener('click', () => {
        if (l.id === language().id) return;
        chooseLanguage(l.id);
        this.hooks.save();
        location.reload();
      });
      langList.appendChild(b);
    }
    body.appendChild(langCard);

    if (focus === 'name') openSettingsCats.add('gameplay');
    section('gameplay', txt('app.openSettings.section.gameplay'));
    const nameCard = el('div', 'card setting name-setting');
    nameCard.innerHTML = `<div class="setting-name">${txt('app.openSettings.name')}</div><p>${txt('app.openSettings.whatYourHunterIs')}</p><input class="name-input" type="text" maxlength="${MAX_NAME_LENGTH}" placeholder="${txt('app.openSettings.you')}" autocomplete="off" spellcheck="false" />`;
    const input = $<HTMLInputElement>('.name-input', nameCard);
    input.value = g.state.settings.name;
    input.addEventListener('input', () => {
      g.state.settings.name = input.value.slice(0, MAX_NAME_LENGTH);
      this.applySettings();
    });
    input.addEventListener('change', () => this.hooks.save());
    input.addEventListener('keydown', (e) => e.key === 'Enter' && input.blur());
    // The iPhone app can leave a tapped field without its keyboard: focusing it from the tap itself brings it up.
    input.addEventListener('touchend', () => {
      if (document.activeElement !== input) input.focus();
    });
    body.appendChild(nameCard);
    const lookCard = el('div', 'card setting look-setting');
    lookCard.innerHTML = `<div class="setting-name">${txt('app.openSettings.hunterSprite')}</div><p>${txt('app.openSettings.yourHunterSLook')}</p><button class="buy look-open"><canvas class="look-thumb" width="34" height="40"></canvas><span>${txt('app.openSettings.changeLook')}</span></button>`;
    const thumb = $<HTMLCanvasElement>('.look-thumb', lookCard);
    const drawThumb = () => void drawLook(thumb, g.state.settings.look, [0], 0);
    drawThumb();
    $('.look-open', lookCard).addEventListener('click', () => this.openLookEditor(drawThumb));
    body.appendChild(lookCard);
    if (focus === 'name')
      requestAnimationFrame(() => {
        nameCard.scrollIntoView({ block: 'center' });
        nameCard.classList.add('setting-flash');
        setTimeout(() => nameCard.classList.remove('setting-flash'), 1200);
      });

    if (ACCOUNTS_READY)
      choices(
        tx('leaderboard.setting'),
        tx('leaderboard.settingBody'),
        [
          ['on', txt('app.openSettings.on')],
          ['off', txt('app.openSettings.off')],
        ],
        () => (st.lbUpload ? 'on' : 'off'),
        (v) => setUploads(v === 'on'),
      );

    choices(
      tx('popup.salvage.setting'),
      tx('popup.salvage.settingBody'),
      [
        ['ask', txt('app.openSettings.askFirst')],
        ['go', txt('app.openSettings.justSalvage')],
      ],
      () => (st.salvageConfirm ? 'ask' : 'go'),
      (v) => {
        st.salvageConfirm = v === 'ask';
      },
    );

    choices(
      tx('popup.maxTrain.setting'),
      tx('popup.maxTrain.settingBody'),
      [
        ['ask', txt('app.openSettings.askFirst')],
        ['go', txt('app.openSettings.justTrain')],
      ],
      () => (st.maxTrainPopup ? 'ask' : 'go'),
      (v) => {
        st.maxTrainPopup = v === 'ask';
      },
    );

    // Not a word of Unbound areas before the first one.
    if (AREAS.some((a) => g.isUnbound(a.id)))
      choices(
        tx('popup.leaveUnbound.setting'),
        tx('popup.leaveUnbound.settingBody'),
        [
          ['ask', txt('app.openSettings.askFirst')],
          ['go', txt('popup.leaveUnbound.justTravel')],
        ],
        () => (st.leaveUnboundPopup ? 'ask' : 'go'),
        (v) => {
          st.leaveUnboundPopup = v === 'ask';
        },
      );

    choices(
      tx('popup.autoSkills.hunterSetting'),
      tx('popup.autoSkills.hunterSettingBody'),
      [
        ['ask', txt('app.openSettings.askFirst')],
        ['go', txt('app.openSettings.justSpend')],
      ],
      () => (st.autoSkillPopup ? 'ask' : 'go'),
      (v) => {
        st.autoSkillPopup = v === 'ask';
      },
    );

    choices(
      tx('popup.autoSkills.monsterSetting'),
      tx('popup.autoSkills.monsterSettingBody'),
      [
        ['ask', txt('app.openSettings.askFirst')],
        ['go', txt('app.openSettings.justSpend')],
      ],
      () => (st.autoEvoPopup ? 'ask' : 'go'),
      (v) => {
        st.autoEvoPopup = v === 'ask';
      },
    );
    choices(
      tx('tip.settings.title'),
      tx('tip.settings.body'),
      [
        ['simple', tx('tip.settings.simple')],
        ['advanced', tx('tip.settings.advanced')],
      ],
      () => (st.advancedTips ? 'advanced' : 'simple'),
      (v) => {
        st.advancedTips = v === 'advanced';
        this.applySettings();
      },
    );
    if (notificationsAvailable()) {
      section('notify', txt('app.openSettings.section.notify'));
      body.appendChild(this.notifyAllowCard());
      for (const [k, title, blurb] of [
        ['notifyOffline', txt('notify.offlineSetting'), txt('notify.offlineSettingBody')],
        ['notifyEnergy', txt('notify.energySetting'), txt('notify.energySettingBody')],
      ] as const) {
        choices(
          title,
          blurb,
          [
            ['on', txt('app.openSettings.on')],
            ['off', txt('app.openSettings.off')],
          ],
          () => (st[k] ? 'on' : 'off'),
          (v) => {
            st[k] = v === 'on';
          },
        );
      }
    }
    section('audio', txt('app.openSettings.section.audio'));
    body.appendChild(this.audioSettings());

    section('controls', txt('app.openSettings.section.controls'));
    const hand = el('div', 'card setting');
    hand.innerHTML = `<div class="setting-name">${txt('app.openSettings.handedness')}</div><p>${txt('app.openSettings.whichSideOfThe')}</p><div class="segmented"><button data-v="left">${txt('app.openSettings.leftHanded')}</button><button data-v="right">${txt('app.openSettings.rightHanded')}</button></div>`;
    const buttons = hand.querySelectorAll<HTMLButtonElement>('.segmented button');
    const sync = () => buttons.forEach((b) => b.classList.toggle('on', (b.dataset.v === 'left') === g.state.settings.leftHanded));
    buttons.forEach((b) =>
      b.addEventListener('click', () => {
        g.state.settings.leftHanded = b.dataset.v === 'left';
        this.applySettings();
        this.hooks.save();
        sync();
      }),
    );
    sync();
    body.appendChild(hand);

    choices(txt('app.openSettings.haptics'), txt('app.openSettings.aShortVibrationWhen'), [['off', txt('app.openSettings.off')], ['light', txt('app.openSettings.light')], ['medium', txt('app.openSettings.medium')], ['strong', txt('app.openSettings.strong')]], () => st.haptics, (v) => {
      st.haptics = v;
      setHaptics(v);
      buzz();
    });
    choices(
      txt('app.openSettings.orientation'),
      txt('app.openSettings.rotateTurnsTheScreen'),
      [
        ['rotate', txt('app.openSettings.rotate')],
        ['portrait', txt('app.openSettings.portrait')],
        ['landscapeLeft', txt('app.openSettings.landscapeLeft')],
        ['landscapeRight', txt('app.openSettings.landscapeRight')],
      ],
      () => st.orientation,
      (v) => {
        st.orientation = v;
        applyOrientation(v);
      },
    );
    section('text', txt('app.openSettings.section.text'));
    const fontCard = el('div', 'card setting');
    fontCard.innerHTML = `<div class="setting-name">${txt('app.openSettings.font')}</div><p>${txt('app.openSettings.theLetteringUsedIn')}</p><div class="font-options"></div>`;
    const fontList = $('.font-options', fontCard);
    const fontButtons = FONTS.map((f) => {
      const b = el('button', 'font-option') as HTMLButtonElement;
      b.style.fontFamily = f.family;
      b.innerHTML = `<b>${f.name}</b><small>${txt('app.openSettings.slayTheHorde123')}</small>`;
      b.addEventListener('click', () => {
        g.state.settings.font = f.id;
        this.applySettings();
        this.hooks.save();
        syncFont();
      });
      fontList.appendChild(b);
      return { f, b };
    });
    const syncFont = () => fontButtons.forEach(({ f, b }) => b.classList.toggle('on', fontDef(g.state.settings.font).id === f.id));
    syncFont();
    body.appendChild(fontCard);
    choices(
      txt('app.openSettings.textSize'),
      txt('app.openSettings.howBigTheLettering'),
      [['small', txt('app.openSettings.small')], ['medium', txt('app.openSettings.medium')], ['large', txt('app.openSettings.large')]],
      () => st.textSize,
      (v) => {
        st.textSize = v;
        this.applySettings();
      },
    );
    section('interface', txt('app.openSettings.section.interface'));
    choices(
      txt('app.openSettings.menuStyle'),
      txt('app.openSettings.parchmentFramesMenusIn'),
      [['parchment', txt('app.openSettings.parchment')], ['classic', txt('app.openSettings.classic')]],
      () => st.uiStyle,
      (v) => {
        st.uiStyle = v;
        this.applySettings();
      },
    );
    const tabsCard = el('div', 'card setting');
    tabsCard.innerHTML = `<div class="setting-name">${txt('app.openSettings.tabOrder')}</div><p>${txt('app.openSettings.theOrderOfThe')}</p><div class="tab-order"></div><button class="secondary tab-order-reset">${txt('app.openSettings.resetToDefault')}</button>`;
    const list = $('.tab-order', tabsCard);
    const reset = $<HTMLButtonElement>('.tab-order-reset', tabsCard);
    const setOrder = (order: TabId[]) => {
      g.state.settings.tabOrder = order;
      this.applySettings();
      this.hooks.save();
      drawOrder();
    };
    const drawOrder = () => {
      const order = g.state.settings.tabOrder;
      list.innerHTML = '';
      order.forEach((t, i) => {
        const tabBtn = $(`.tabs button[data-tab=${t}]`);
        const row = el('div', 'tab-order-row');
        row.dataset.tab = t;
        row.innerHTML = `<span class="tor-grip" aria-hidden="true">⠿</span><span class="tor-num">${i + 1}</span><i>${$('i', tabBtn).textContent}</i><b>${tabBtn.childNodes[1].textContent!.trim()}</b><button class="tor-up" aria-label="${txt('app.drawOrder.moveLeft')}">▲</button><button class="tor-down" aria-label="${txt('app.drawOrder.moveRight')}">▼</button>`;
        const move = (d: number) => {
          const next = [...order];
          [next[i], next[i + d]] = [next[i + d], next[i]];
          setOrder(next);
        };
        const up = $<HTMLButtonElement>('.tor-up', row);
        const down = $<HTMLButtonElement>('.tor-down', row);
        up.disabled = i === 0;
        down.disabled = i === order.length - 1;
        up.addEventListener('click', () => move(-1));
        down.addEventListener('click', () => move(1));
        row.addEventListener('pointerdown', (e) => dragRow(e, row));
        list.appendChild(row);
      });
      reset.disabled = order.every((t, i) => t === TAB_IDS[i]);
    };
    /** Drag a row (anywhere but its arrow buttons) up or down; the others make room as it passes them. */
    const dragRow = (e: PointerEvent, row: HTMLElement) => {
      if ((e.target as HTMLElement).closest('button') || (e.pointerType === 'mouse' && e.button !== 0)) return;
      e.preventDefault();
      row.setPointerCapture(e.pointerId);
      row.classList.add('lifted');
      list.classList.add('sorting');
      const startY = e.clientY;
      const startTop = row.offsetTop;
      const follow = (y: number) => (row.style.transform = `translateY(${y - startY - (row.offsetTop - startTop)}px)`);
      const onMove = (ev: PointerEvent) => {
        const others = ([...list.children] as HTMLElement[]).filter((r) => r !== row);
        // The dragged row goes before the first row whose middle is below the pointer.
        const before = others.find((r) => {
          const rect = r.getBoundingClientRect();
          return ev.clientY < rect.top + rect.height / 2;
        });
        if (row.nextElementSibling !== (before ?? null)) list.insertBefore(row, before ?? null);
        follow(ev.clientY);
      };
      const onUp = () => {
        row.removeEventListener('pointermove', onMove);
        row.removeEventListener('pointerup', onUp);
        row.removeEventListener('pointercancel', onUp);
        row.classList.remove('lifted');
        list.classList.remove('sorting');
        row.style.transform = '';
        const next = ([...list.children] as HTMLElement[]).map((r) => r.dataset.tab as TabId);
        if (next.some((t, i) => t !== g.state.settings.tabOrder[i])) setOrder(next);
        else drawOrder();
      };
      row.addEventListener('pointermove', onMove);
      row.addEventListener('pointerup', onUp);
      row.addEventListener('pointercancel', onUp);
    };
    reset.addEventListener('click', () => setOrder([...TAB_IDS]));
    drawOrder();
    body.appendChild(tabsCard);

    choices(
      txt('app.openSettings.popUpsLandscape'),
      txt('app.openSettings.whileTheScreenIs'),
      [['menu', txt('app.openSettings.menu')], ['battlefield', txt('app.openSettings.battlefield')]],
      () => st.popupPos,
      (v) => {
        st.popupPos = v;
        this.closeFieldCard();
      },
    );
    section('battlefield', txt('app.openSettings.section.battlefield'));
    choices(
      txt('app.openSettings.eventTimerGuardianBar'),
      txt('app.openSettings.whereAnEventS'),
      [['bottom', txt('app.openSettings.bottom')], ['top', txt('app.openSettings.top')]],
      () => st.hudPos,
      (v) => (st.hudPos = v),
    );
    /**
     * A setting with a Show / Hide switch and its options underneath in the same card (smaller), greyed out
     * and locked while it's hidden, like the Effects groups.
     */
    const group = (title: string, blurb: string, get: () => boolean, set: (on: boolean) => void, subs: Array<{ label: string; opts: Array<[string, string]>; get: () => string; set: (v: string) => void }>) => {
      const card = el('div', 'card setting');
      card.innerHTML = `<div class="setting-name">${title}</div><p>${blurb}</p><div class="segmented fx-master"><button data-v="on">${txt('app.group.show')}</button><button data-v="off">${txt('app.group.hide')}</button></div><div class="fx-list sub-list">${subs
        .map((sb, i) => `<div class="sub-row" data-i="${i}"><span>${sb.label}</span><div class="segmented">${sb.opts.map(([v, l]) => `<button data-v="${v}">${l}</button>`).join('')}</div></div>`)
        .join('')}</div>`;
      const draw = () => {
        const on = get();
        card.querySelectorAll<HTMLButtonElement>('.fx-master button').forEach((b) => b.classList.toggle('on', (b.dataset.v === 'on') === on));
        $('.sub-list', card).classList.toggle('disabled', !on);
        card.querySelectorAll<HTMLElement>('.sub-row').forEach((row) => {
          const sb = subs[Number(row.dataset.i)];
          row.querySelectorAll<HTMLButtonElement>('button').forEach((b) => {
            b.classList.toggle('on', b.dataset.v === sb.get());
            b.disabled = !on;
          });
        });
      };
      card.querySelectorAll<HTMLButtonElement>('.fx-master button').forEach((b) =>
        b.addEventListener('click', () => {
          set(b.dataset.v === 'on');
          this.hooks.save();
          draw();
        }),
      );
      card.querySelectorAll<HTMLElement>('.sub-row').forEach((row) =>
        row.querySelectorAll<HTMLButtonElement>('button').forEach((b) =>
          b.addEventListener('click', () => {
            if (!get()) return;
            subs[Number(row.dataset.i)].set(b.dataset.v!);
            this.hooks.save();
            draw();
          }),
        ),
      );
      draw();
      body.appendChild(card);
    };
    group(
      txt('app.openSettings.dpsMeter'),
      txt('app.openSettings.yourTotalDamagePer'),
      () => st.dps,
      (on) => {
        st.dps = on;
        this.refresh();
      },
      [
        {
          label: txt('app.openSettings.corner'),
          opts: [['tl', txt('app.openSettings.topLeft')], ['tr', txt('app.openSettings.topRight')], ['bl', txt('app.openSettings.bottomLeft')], ['br', txt('app.openSettings.bottomRight')]],
          get: () => st.dpsCorner,
          set: (v) => {
            st.dpsCorner = v as DpsCorner;
            this.refresh();
          },
        },
      ],
    );
    group(
      txt('app.openSettings.pickUpPopUps'),
      txt('app.openSettings.materialsYouVeJust'),
      () => st.pickups,
      (on) => {
        st.pickups = on;
        this.refresh();
      },
      [
        {
          label: txt('app.openSettings.corner'),
          opts: [['tl', txt('app.openSettings.topLeft')], ['tr', txt('app.openSettings.topRight')], ['bl', txt('app.openSettings.bottomLeft')], ['br', txt('app.openSettings.bottomRight')]],
          get: () => st.pickupCorner,
          set: (v) => {
            st.pickupCorner = v as DpsCorner;
            this.refresh();
          },
        },
      ],
    );
    group(
      txt('app.openSettings.lootPopUps'),
      txt('app.openSettings.aPopUpAlong'),
      () => st.lootPopups,
      (on) => (st.lootPopups = on),
      [],
    );
    group(
      txt('app.openSettings.cooldownIcons'),
      txt('app.openSettings.iconsForAbilitiesThat'),
      () => st.cooldowns,
      (on) => (st.cooldowns = on),
      [
        { label: txt('app.openSettings.position'), opts: COOLDOWN_POSITIONS.map((p) => [p, txt(`ui.cooldownPos.${p}`)]), get: () => st.cooldownPos, set: (v) => (st.cooldownPos = v as CooldownPos) },
        { label: txt('app.openSettings.style'), opts: styles, get: () => st.cooldownStyle, set: (v) => (st.cooldownStyle = v as IndicatorStyle) },
      ],
    );
    group(
      txt('app.openSettings.reloadIndicator'),
      txt('app.openSettings.textOverAHunter'),
      () => st.reloads,
      (on) => (st.reloads = on),
      [
        { label: txt('app.openSettings.position'), opts: [['above', txt('app.openSettings.above')], ['below', txt('app.openSettings.below')]], get: () => st.reloadPos, set: (v) => (st.reloadPos = v as 'above' | 'below') },
        { label: txt('app.openSettings.style'), opts: styles, get: () => st.reloadStyle, set: (v) => (st.reloadStyle = v as IndicatorStyle) },
        { label: txt('app.openSettings.summoning'), opts: [['off', txt('app.openSettings.off')], ['on', txt('app.openSettings.on')]], get: () => (st.summonText ? 'on' : 'off'), set: (v) => (st.summonText = v === 'on') },
      ],
    );

    section('effects', txt('app.openSettings.section.effects'));
    // A group of effects with a master switch and a switch for each kind (greyed out while the group is off).
    const fxGroup = (title: string, blurb: string, master: FxKey, kinds: Array<[FxKey, string]>) => {
      const fx = st.fx;
      const card = el('div', 'card setting');
      card.innerHTML = `<div class="setting-name">${title}</div><p>${blurb}</p><div class="segmented fx-master"><button data-v="on">${txt('app.fxGroup.show')}</button><button data-v="off">${txt('app.fxGroup.hide')}</button></div><div class="fx-list">${kinds
        .map(([k, label]) => `<div class="fx-row" data-k="${k}"><span>${label}</span><div class="segmented"><button data-v="on">${txt('app.fxGroup.on')}</button><button data-v="off">${txt('app.fxGroup.off')}</button></div></div>`)
        .join('')}</div>`;
      const draw = () => {
        card.querySelectorAll<HTMLButtonElement>('.fx-master button').forEach((b) => b.classList.toggle('on', (b.dataset.v === 'on') === fx[master]));
        $('.fx-list', card).classList.toggle('disabled', !fx[master]);
        card.querySelectorAll<HTMLElement>('.fx-row').forEach((row) => {
          const k = row.dataset.k as FxKey;
          row.querySelectorAll<HTMLButtonElement>('button').forEach((b) => {
            b.classList.toggle('on', (b.dataset.v === 'on') === fx[k]);
            b.disabled = !fx[master];
          });
        });
      };
      card.querySelectorAll<HTMLButtonElement>('.fx-master button').forEach((b) =>
        b.addEventListener('click', () => {
          fx[master] = b.dataset.v === 'on';
          this.hooks.save();
          draw();
        }),
      );
      card.querySelectorAll<HTMLElement>('.fx-row').forEach((row) =>
        row.querySelectorAll<HTMLButtonElement>('button').forEach((b) =>
          b.addEventListener('click', () => {
            if (!fx[master]) return;
            fx[row.dataset.k as FxKey] = b.dataset.v === 'on';
            this.hooks.save();
            draw();
          }),
        ),
      );
      draw();
      body.appendChild(card);
    };
    fxGroup(txt('app.openSettings.damageNumbers'), txt('app.openSettings.numbersThatPopUp'), 'damage', [
      ['dmgNormal', txt('app.openSettings.normalHits')],
      ['dmgCrit', txt('app.openSettings.criticalHits')],
      ['dmgResist', txt('app.openSettings.resistedHits')],
      ['dmgWeak', txt('app.openSettings.weakSpotHits')],
    ]);
    fxGroup(txt('app.openSettings.statusEffectParticles'), txt('app.openSettings.whatMonstersShowWhile'), 'status', [
      ['burn', `${txt('app.openSettings.burningEmbers', { v: fxIcon('fire') })}`],
      ['poison', `${txt('app.openSettings.poisonBubbles', { v: fxIcon('poison') })}`],
      ['bleed', `${txt('app.openSettings.bleedingDrips', { v: fxIcon('physical') })}`],
      ['chill', `${txt('app.openSettings.frostTint', { v: fxIcon('frost') })}`],
      ['acid', `${txt('app.openSettings.acidPuddles', { v: fxIcon('acid') })}`],
      ['radiant', `${txt('app.openSettings.radiantBursts', { v: fxIcon('radiant') })}`],
      ['decay', `${txt('app.openSettings.decayAura', { v: fxIcon('decay') })}`],
      ['arcane', `${txt('app.openSettings.arcaneSparks', { v: fxIcon('arcane') })}`],
      ['void', `${txt('app.openSettings.voidGravityWells', { v: fxIcon('void') })}`],
    ]);
    choices(txt('app.openSettings.areaEffectStyle'), txt('app.openSettings.fancyDrawsSpellsAs'), styles, () => st.aoeStyle, (v) => (st.aoeStyle = v));
    choices(txt('app.openSettings.clarityBorder'), txt('app.openSettings.aWhiteOutlineRound'), [['off', txt('app.openSettings.off')], ['low', txt('app.openSettings.low')], ['moderate', txt('app.openSettings.moderate')], ['strong', txt('app.openSettings.strong')]], () => st.clarity, (v) => (st.clarity = v));

    section('performance', txt('app.openSettings.section.performance'));
    choices(txt('app.openSettings.frameRate'), txt('app.openSettings.theMostTimesA'), [['auto', txt('app.openSettings.autoRate')], ['30', '30'], ['60', '60'], ['max', txt('app.openSettings.max')]], () => st.fps, (v) => (st.fps = v));
    section('save', txt('app.openSettings.section.save'));
    const wipe = el('div', 'card setting');
    wipe.innerHTML = `<div class="setting-name">${txt('app.openSettings.resetAllProgress')}</div><p>${txt('app.openSettings.deletesYourSaveAreas')}</p><button class="buy danger-btn">${txt('app.openSettings.reset')}</button>`;
    $('.danger-btn', wipe).addEventListener('click', () =>
      this.showModal(`<h2>${tx('popup.reset.title')}</h2>${txp('popup.reset.body')}`, [
        { label: txt('popup.reset.cancel'), secondary: true },
        { label: txt('popup.reset.ok'), action: () => void this.hooks.wipe() },
      ]),
    );
    body.appendChild(wipe);

    section('privacy', tx('settings.privacy.section'));
    const privacy = el('div', 'card setting privacy-setting');
    privacy.innerHTML = `<div class="setting-name">${tx('settings.privacy.title')}</div><p>${tx('settings.privacy.blurb')}</p>
      <small class="privacy-note">${tx('settings.privacy.note')}</small>
      <div class="privacy-links">
        <a class="buy privacy-link" href="${PRIVACY_URL}" target="_blank" rel="noopener">${tx('settings.privacy.open')}</a>
        <a class="buy privacy-link" href="${TERMS_URL}" target="_blank" rel="noopener">${tx('settings.privacy.terms')}</a>
      </div>`;
    body.appendChild(privacy);
    // The app's version, under Privacy and Terms, folded or not (to tell which version a phone is running).
    scroll.append(el('p', 'app-version', txt('settings.privacy.version', { v: __VERSION__ })));

    // Dev, at the bottom. In release builds only for a developer's account (asked about as Settings opens).
    const dev = () => {
      section('dev', txt('app.openSettings.section.dev'));
      this.devSettings(body);
    };
    if (devAccess()) dev();
    else
      void checkDevAccount().then((opened) => {
        if (!opened || !scroll.isConnected) return;
        dev();
        this.toast(txt('app.openSettings.devSettingsUnlocked'));
      });
  }

  /** Settings → Dev: jump to any point of the game, save codes, and switches for testing. */
  private devSettings(body: HTMLElement): void {
    const g = this.game;
    body.appendChild(this.saveCodeCard());
    const perf = el('div', 'card setting');
    perf.innerHTML = `<div class="setting-name">${txt('app.openSettings.frameTimes')}</div><p>${txt('app.openSettings.aReadoutOverThe')}</p><button class="secondary perf-toggle"></button>`;
    const perfBtn = $('.perf-toggle', perf);
    const perfLabel = () => (perfBtn.textContent = perfOn() ? txt('app.perfLabel.hideFrameTimes') : txt('app.perfLabel.showFrameTimes'));
    perfLabel();
    perfBtn.addEventListener('click', () => {
      setPerfOn(!perfOn());
      perfLabel();
    });
    body.appendChild(perf);
    // Ads: why none loaded, in AdMob's own words (TestFlight and store builds included, for a developer's account).
    const ads = el('div', 'card setting');
    ads.innerHTML = `<div class="setting-name">Ads</div><p class="ads-status"></p><button class="secondary ads-try">Try an ad</button>`;
    const adsLine = () => ($('.ads-status', ads).textContent = adStatus());
    adsLine();
    const adsTry = $<HTMLButtonElement>('.ads-try', ads);
    adsTry.addEventListener('click', () => void this.watchAd(adsTry, 'checkIn').then(adsLine));
    body.appendChild(ads);
    // Sound: whether the phone has stopped it, when and how.
    const sound = el('div', 'card setting');
    sound.innerHTML = `<div class="setting-name">Sound</div><p></p>`;
    $('p', sound).textContent = audioStatus();
    body.appendChild(sound);
    const dev = el('div', 'card setting dev-progress');
    dev.innerHTML = `<div class="setting-name">${txt('app.openSettings.progress')}</div><p>${txt('app.openSettings.loadASavedPoint')}</p><button class="buy dev-load">${txt('app.openSettings.loadAPhase')}</button><button class="secondary dev-mats">${txt('app.openSettings.materialsForEveryPiece')}</button><button class="secondary dev-restore hidden">${txt('app.openSettings.restoreMySave')}</button>`;
    $('.dev-load', dev).addEventListener('click', () => void this.openDevPhases());
    $('.dev-mats', dev).addEventListener('click', () => {
      const reach = Math.max(...g.unlockedAreas.map((a) => AREAS.findIndex((x) => x.id === a) + 1));
      for (const gd of GEAR) if (gearArea(gd) <= reach) for (const [m, n] of Object.entries(gd.recipe) as [MaterialId, number][]) g.state.materials[m] += n;
      this.hooks.save();
      this.toast(`${txt('app.openSettings.addedTheMaterialsTo', { slice: AREAS.slice(0, reach).length, s: reach === 1 ? '' : 's' })}`);
    });
    const restore = $<HTMLButtonElement>('.dev-restore', dev);
    restore.addEventListener('click', () =>
      this.showModal(`<h2>${txt('app.openSettings.restoreYourSave')}</h2><p>${txt('app.openSettings.thePhaseYouAre')}</p>`, [
        { label: txt('app.openSettings.cancel'), secondary: true },
        { label: txt('app.openSettings.restore'), action: () => void this.hooks.devRestore() },
      ]),
    );
    void this.hooks.hasDevBackup().then((has) => restore.classList.toggle('hidden', !has));
    body.appendChild(dev);

    // Start over: a brand-new game with nothing bought (ads back, no Exalted Gems), keeping this device's settings
    // (your name too); your current save is kept for Restore, as with a phase.
    const fresh = el('div', 'card setting dev-fresh');
    fresh.innerHTML = `<div class="setting-name">${txt('app.openSettings.purchases')}</div><p>${txt('app.openSettings.clearEveryPurchaseRemove')}</p><button class="buy dev-restart">${txt('app.openSettings.clearPurchasesAmpStart')}</button><button class="secondary dev-unbuy">${txt('app.openSettings.clearPurchasesOnly')}</button>`;
    $('.dev-restart', fresh).addEventListener('click', () =>
      this.showModal(`<h2>${txt('app.openSettings.startOver')}</h2><p>${txt('app.openSettings.everyPurchaseIsCleared')}</p>`, [
        { label: txt('app.openSettings.cancel'), secondary: true },
        {
          label: txt('app.openSettings.startOver2'),
          action: () => {
            const st = newGame();
            st.settings = structuredClone(g.state.settings);
            void this.hooks.devPhase(st);
          },
        },
      ]),
    );
    $('.dev-unbuy', fresh).addEventListener('click', () => {
      g.state.noAds = false;
      g.state.gems = 0;
      g.state.energy = Math.min(g.state.energy, g.energyMax);
      this.hooks.save();
      this.toast(txt('app.openSettings.purchasesClearedAdsAre'));
      this.refresh();
    });
    body.appendChild(fresh);

    // Guardian moves: a preview switch while they were off for players (gone now they're on for everyone).
    if (!GUARDIAN_MOVES_ON) {
    const gm = el('div', 'card setting dev-guardians');
    gm.innerHTML = `<div class="setting-name">${txt('app.openSettings.guardianMoves')}</div><p>${txt('app.openSettings.previewTheGuardiansNew')}</p><button class="secondary gm-toggle"></button>`;
    const gmBtn = $('.gm-toggle', gm);
    const gmLabel = () => (gmBtn.textContent = this.hooks.guardianMoves() ? txt('app.gmLabel.switchGuardianMovesOff') : txt('app.gmLabel.switchGuardianMovesOn'));
    gmLabel();
    gmBtn.addEventListener('click', () => {
      this.hooks.setGuardianMoves(!this.hooks.guardianMoves());
      gmLabel();
    });
    body.appendChild(gm);
    }

    // Minigames: every Expert version open, and events costing no energy, whatever the save says (this device only).
    const mgDev = el('div', 'card setting dev-minigames');
    mgDev.innerHTML = `<div class="setting-name">${txt('app.openSettings.expertEnergy')}</div><p>${txt('app.openSettings.openEveryMinigameS')}</p><button class="secondary dev-expert"></button><button class="secondary dev-energy"></button>`;
    const exBtn = $('.dev-expert', mgDev);
    const enBtn = $('.dev-energy', mgDev);
    const devLabels = () => {
      exBtn.textContent = DEV_FLAGS.expert ? 'Switch Expert minigames off' : 'Switch Expert minigames on';
      enBtn.textContent = DEV_FLAGS.energy ? 'Switch infinite energy off' : 'Switch infinite energy on';
    };
    devLabels();
    exBtn.addEventListener('click', () => {
      setDevFlag('expert', !DEV_FLAGS.expert);
      devLabels();
      this.refresh();
    });
    enBtn.addEventListener('click', () => {
      setDevFlag('energy', !DEV_FLAGS.energy);
      devLabels();
      this.refresh();
    });
    body.appendChild(mgDev);
  }

  /**
   * Settings → Dev → Save codes: copy this exact game as a code, or load one (your own save is kept, as with a
   * progress phase, until Restore). A loaded code keeps this device's settings (your name too) and
   * starts from the moment it was copied (no offline gains for the time between).
   */
  private saveCodeCard(): HTMLElement {
    const g = this.game;
    const card = el('div', 'card setting dev-codes');
    card.innerHTML = `<div class="setting-name">${txt('app.saveCodeCard.saveCodes')}</div><p>${txt('app.saveCodeCard.copyYourExactGame')}</p><button class="buy dev-copy">${txt('app.saveCodeCard.copySaveCode')}</button><button class="secondary dev-paste">${txt('app.saveCodeCard.loadASaveCode')}</button>`;
    $('.dev-copy', card).addEventListener('click', () => {
      void encodeSaveCode(g.state).then((code) => {
        const area = areaDef(g.area).name;
        const info = `${txt('app.saveCodeCard.lvRunBuild', { v: g.levelOf('main'), area, v2: g.state.regression.runs + 1, __BUILD__ })}`;
        this.showModal(`<h2>${txt('app.saveCodeCard.saveCode')}</h2><p>${esc(info)}</p><textarea class="code-box" readonly rows="6">${code}</textarea><p class="code-note">${txt('app.saveCodeCard.copiedToTheClipboard')}</p>`, [{ label: txt('app.saveCodeCard.close'), secondary: true }]);
        const box = $<HTMLTextAreaElement>('.code-box', this.modal);
        box.addEventListener('focus', () => box.select());
        navigator.clipboard?.writeText(code).catch(() => ($('.code-note', this.modal).textContent = txt('app.saveCodeCard.couldnTCopyIt')));
      });
    });
    $('.dev-paste', card).addEventListener('click', () => {
      this.showModal(`<h2>${txt('app.saveCodeCard.loadASaveCode2')}</h2><p>${txt('app.saveCodeCard.pasteACodeBelow')}</p><textarea class="code-box" rows="6" placeholder="${txt('app.saveCodeCard.ph1')}" autocomplete="off" spellcheck="false"></textarea>`, [
        { label: txt('app.saveCodeCard.cancel'), secondary: true },
        {
          label: txt('app.saveCodeCard.load'),
          action: () => {
            const code = $<HTMLTextAreaElement>('.code-box', this.modal).value;
            void decodeSaveCode(code).then((st) => {
              if (!st) return this.toast(txt('app.saveCodeCard_action.thatIsnTA'));
              st.settings = structuredClone(g.state.settings);
              st.lastSeen = Date.now();
              void this.hooks.devPhase(st);
            });
          },
        },
      ]);
    });
    return card;
  }

  /** Settings → Dev → Progress: every area's start and end, recorded from a typical player's run (public/dev-presets.json). */
  private async openDevPhases(): Promise<void> {
    let presets: Record<string, unknown>;
    try {
      presets = (await (await fetch('./dev-presets.json')).json()) as Record<string, unknown>;
    } catch {
      this.toast('Could not load the progress phases');
      return;
    }
    const phase = (key: string): GameState | null => {
      const st = presets[key] ? deserialize(JSON.stringify(presets[key])) : null;
      if (!st) return null;
      // Keep your settings, skip the tutorial tips, and start fresh (no offline gains).
      st.settings = structuredClone(this.game.state.settings);
      for (const k of Object.keys(st.flags) as Array<keyof GameState['flags']>) st.flags[k] = true;
      st.lastSeen = Date.now();
      return st;
    };
    const summary = (key: string) => {
      const st = phase(key);
      if (!st) return '';
      const gm = new Game(st);
      const hunters = HUNTERS.filter((h) => st.hunters[h.id].recruited).length;
      return `${txt('app.summary.lv', { v: gm.levelOf('main'), hunters: hunters ? ` ${txt('app.summary.hunter', { hunters, s: hunters === 1 ? '' : 's' })}` : '' })}`;
    };
    const rows = AREAS.map((a) => {
      const btn = (key: string, label: string) =>
        presets[key] ? `<button class="secondary dev-phase" data-key="${key}"><b>${label}</b><small>${summary(key)}</small></button>` : `<button class="secondary" disabled><b>${label}</b><small>${txt('app.btn.notRecorded')}</small></button>`;
      // An Unbound phase (just Unbound, after a Regression), where one is recorded.
      const ub = presets[`${a.id}-unbound`] ? `<div class="dev-row"><div class="dev-area">${a.icon} Unbound ${a.name}</div>${btn(`${a.id}-unbound`, 'Just Unbound')}</div>` : '';
      return `<div class="dev-row"><div class="dev-area">${a.icon} ${a.name}</div>${btn(`${a.id}-start`, 'Start')}${btn(`${a.id}-end`, 'Before Guardian')}</div>${ub}`;
    }).join('');
    // The Divine showcase: the Unbound Woods with every Divine node owned and a Divine roll on your Hunter's weapon.
    // Long-press the battlefield for the panel; in dev builds it lists every Divine animation to play.
    const showcaseKey = ['forest-unbound', 'rift-end'].find((k) => presets[k]);
    const showcase = showcaseKey
      ? `<div class="dev-row"><div class="dev-area">✨ Divine showcase</div><button class="secondary dev-showcase" style="grid-column: span 2"><b>Every Divine animation</b><small>Then long-press the battlefield</small></button></div>`
      : '';
    this.showModal(`<h2>🛠️ Progress phases</h2><p>Loading one replaces the game you're playing; your own save is kept until you Restore it.</p><div class="dev-phases">${showcase}${rows}</div>`, [{ label: 'Close', secondary: true }]);
    this.modal.querySelector('.dev-showcase')?.addEventListener('click', () => {
      const st = phase(showcaseKey!);
      if (!st) return;
      for (const n of REGRESSION_TREE) if (n.flag === 'divine1' || n.flag === 'divine2' || n.flag === 'divine3') st.regression.tree[n.id] = 1;
      // Your Hunter wields a Very Rare piece of their weapon's class (the first rarity with a modifier slot), with a
      // Divine roll in it.
      const worn = st.inventory.find((it) => it.uid === st.equipment.main?.[0]);
      const cls = worn ? gearDef(worn.base).weaponClass : undefined;
      const fits = (d: (typeof GEAR)[number]) => !d.unboundOf && !d.starter && d.weaponClass === cls && modSlotCount(d) > 0;
      const base = GEAR.find((d) => fits(d) && d.rarity === 'veryRare') ?? GEAR.find(fits);
      if (base && st.equipment.main) {
        const uid = st.nextGearUid++;
        st.inventory.push({ uid, base: base.id, stars: 1, mods: [{ kind: 'enchant', id: 'divine', q: 10 }] } as (typeof st.inventory)[number]);
        st.equipment.main[0] = uid;
      }
      void this.hooks.devPhase(st);
    });
    this.modal.querySelectorAll<HTMLButtonElement>('.dev-phase').forEach((b) =>
      b.addEventListener('click', () => {
        const st = phase(b.dataset.key!);
        if (st) void this.hooks.devPhase(st);
      }),
    );
  }

  // ---- Modals ----

  /**
   * The Hunter Sprite pop-up: your Hunter at the top (all four facings, idling), then head, body, skin tone and eye
   * colour, each cycled with arrows. Outfits above your Hunter's level show what level opens them, and can't be
   * confirmed until then.
   */
  private openLookEditor(onSaved: () => void): void {
    const g = this.game;
    const level = g.levelOf('main');
    const draft: MainLook = { ...g.state.settings.look };
    const rows: Array<{ key: keyof MainLook; label: string; options: string[] }> = [
      { key: 'head', label: txt('app.openLookEditor.head'), options: LOOK_HEADS },
      { key: 'body', label: txt('app.openLookEditor.body'), options: LOOK_BODIES },
      { key: 'skin', label: txt('app.openLookEditor.skin'), options: SKIN_TONES.map((t) => t.id) },
      { key: 'hair', label: txt('app.openLookEditor.hair'), options: HAIR_COLORS.map((t) => t.id) },
      { key: 'eyes', label: txt('app.openLookEditor.eyes'), options: EYE_COLORS.map((t) => t.id) },
    ];
    const rowHtml = rows
      .map((r) => `<div class="look-row" data-key="${r.key}"><span class="look-label">${r.label}</span><button class="buy look-arrow" data-d="-1" aria-label="${txt('app.openLookEditor.previous')}">◀</button><div class="look-value"></div><button class="buy look-arrow" data-d="1" aria-label="${txt('app.openLookEditor.next')}">▶</button></div>`)
      .join('');
    let open = true;
    this.showModal(`<h2>${txt('app.openLookEditor.hunterSprite')}</h2><canvas class="look-preview" width="${4 * LOOK_CELL.w * 3}" height="${LOOK_CELL.h * 3}"></canvas><div class="look-rows">${rowHtml}</div><p class="look-lock hidden"></p>`, [
      {
        label: txt('app.openLookEditor.confirm'),
        action: () => {
          open = false;
          g.state.settings.look = { ...draft };
          this.applySettings();
          this.hooks.save();
          onSaved();
        },
      },
      { label: txt('app.openLookEditor.cancel'), secondary: true, action: () => (open = false) },
    ]);
    const box = $('.modal-box', this.modal);
    box.classList.add('look-box');
    const preview = $<HTMLCanvasElement>('.look-preview', box);
    const confirm = $<HTMLButtonElement>('.buttons button', box);
    // The menu style's own buttons (the parchment frames, or the classic ones).
    box.querySelectorAll('.buttons button').forEach((b) => b.classList.add('buy'));
    const lockNote = $('.look-lock', box);
    const locked = (p: string) => partLevel(p as LookPart) > level;
    const sync = () => {
      for (const r of rows) {
        const v = $('.look-row[data-key=' + r.key + '] .look-value', box);
        const id = draft[r.key];
        if (r.key === 'hair' && id === 'natural') {
          v.innerHTML = txt('app.sync.natural');
        } else if (r.key === 'skin' || r.key === 'eyes' || r.key === 'hair') {
          const t = (r.key === 'skin' ? SKIN_TONES : r.key === 'hair' ? HAIR_COLORS : EYE_COLORS).find((x) => x.id === id)!;
          // Hair's ramp runs dark to light; skin's and eyes' run light to dark.
          const [c1, c0] = r.key === 'hair' ? [t.ramp[2], t.ramp[1]] : [t.ramp[0], t.ramp[1] ?? t.ramp[0]];
          v.innerHTML = `<i class="look-swatch" style="background:rgb(${c1.join(',')});box-shadow:inset 0 -6px rgb(${c0.join(',')})"></i>${t.name}`;
        } else v.innerHTML = `${(r.key === 'head' ? headName : partName)(id as LookPart)}${locked(id) ? ` <small>${txt('app.sync.lv', { v: partLevel(id as LookPart) })}</small>` : ''}`;
        v.classList.toggle('locked', (r.key === 'head' || r.key === 'body') && locked(id));
      }
      const need = Math.max(locked(draft.head) ? partLevel(draft.head) : 0, locked(draft.body) ? partLevel(draft.body) : 0);
      confirm.disabled = need > 0;
      lockNote.classList.toggle('hidden', !need);
      lockNote.textContent = need ? `${txt('app.sync.yourHunterNeedsLv', { need })}` : '';
      void buildMainSheet(draft).then((sheet) => (previewSheet = sheet));
    };
    let previewSheet: HTMLCanvasElement | null = null;
    box.querySelectorAll<HTMLElement>('.look-row').forEach((rowEl) => {
      const r = rows.find((x) => x.key === rowEl.dataset.key)!;
      rowEl.querySelectorAll<HTMLButtonElement>('.look-arrow').forEach((b) =>
        b.addEventListener('click', () => {
          const n = r.options.length;
          const i = r.options.indexOf(draft[r.key]);
          (draft as unknown as Record<string, string>)[r.key] = r.options[(i + Number(b.dataset.d) + n) % n];
          sync();
        }),
      );
    });
    sync();
    const pg = preview.getContext('2d')!;
    const tick = (t: number) => {
      if (!open || this.modal.classList.contains('hidden')) return;
      if (previewSheet) paintLook(pg, previewSheet, [0, 1, 2, 3], Math.floor(t / 125));
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  /** `stay`: the button leaves the pop-up open and does this instead (it's handed the button). */
  showModal(html: string, buttons: Array<{ label: string; secondary?: boolean; action?: () => void; stay?: (btn: HTMLButtonElement) => void }>): void {
    // A tip opened from the envelope: either button takes it out; the one that goes nowhere ("Later") brings the
    // envelope's window back while other tips wait there.
    const mail = this.fromMail;
    this.fromMail = null;
    this.modalRefresh = null;
    this.modal.innerHTML = `<div class="modal-box">${html}<div class="buttons"></div></div>`;
    // In landscape, over the menu's column (the default) or the battlefield: Settings → Pop-ups.
    this.placePopup();
    const wrap = $('.buttons', this.modal);
    this.lastPopup = performance.now();
    const close = () => {
      this.modal.classList.add('hidden');
      this.modalClose = null;
      this.lastPopup = performance.now(); // the gap before the next tip counts from when this one closes
    };
    for (const b of buttons) {
      const btn = el('button', b.secondary ? 'secondary' : '', b.label);
      btn.addEventListener('click', () => {
        if (b.stay) return b.stay(btn as HTMLButtonElement);
        close();
        if (mail) this.game.state.mailbox = this.game.state.mailbox.filter((id) => id !== mail);
        b.action?.();
        this.refresh();
        if (mail && b.secondary && this.game.state.mailbox.length && !this.modalClose) this.openMailbox();
      });
      wrap.appendChild(btn);
    }
    this.modalClose = close;
    this.modal.classList.remove('hidden');
  }

  /**
   * A Watch Ad button, tapped: it spins until the ad opens (one can take a while to load) or can't, and then a pop-up
   * says so (`again`: brings back the pop-up the button was on, which that one took the place of). True once the
   * reward is earned. Leaving the button behind while it spins calls the ad off.
   */
  private async watchAd(btn: HTMLButtonElement, spot: AdSpot, again: () => void = () => {}): Promise<boolean> {
    if (btn.classList.contains('ad-loading')) return false;
    // Its label stays in place, unseen, so the button keeps its size.
    const size = btn.getBoundingClientRect();
    const label = el('span', 'ad-label');
    label.append(...btn.childNodes);
    btn.append(label);
    Object.assign(btn.style, { minWidth: `${size.width}px`, maxWidth: `${size.width}px`, height: `${size.height}px` });
    btn.classList.add('ad-loading');
    btn.setAttribute('aria-busy', 'true');
    const wanted = () => btn.isConnected && btn.offsetParent !== null && !document.hidden;
    const r = await showRewardedAd(spot, wanted);
    label.replaceWith(...label.childNodes);
    Object.assign(btn.style, { minWidth: '', maxWidth: '', height: '' });
    btn.classList.remove('ad-loading');
    btn.removeAttribute('aria-busy');
    if (r === 'none' && wanted()) {
      this.showModal(`<h2>${tx('popup.noAd.title')}</h2>${txp('popup.noAd.body')}`, [{ label: txt('popup.noAd.ok'), action: again }]);
      // Android's back button answers it like OK.
      const close = this.modalClose;
      this.modalClose = () => (close?.(), again());
    }
    return r === 'earned';
  }

  /** Closes the open modal, else the Hunter view (Android back button). Returns false if neither was open. */
  closeModal(): boolean {
    if (!this.modalClose) return this.closePicker() || this.closeEquipScreen() || this.closeHunterDetail() || this.setMenuFull(false);
    this.modalClose();
    return true;
  }

  /**
   * Welcome back: the gold gained while away and the materials from the furthest area hunted (up to six, with
   * dots when there's more). "Details" opens a full page with everything: all the materials and, area by
   * area, who hunted there, the monsters they slew and what it paid out.
   */
  showOffline(r: OfflineResult): void {
    this.collectAwayTips();
    const gained = (m: Partial<Record<MaterialId, number>>) => (Object.entries(m) as [MaterialId, number][]).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]);
    const all = gained(r.materials);
    // The furthest area that brought anything back (its materials are the newest and rarest).
    const order = (id: AreaId) => AREAS.findIndex((a) => a.id === id);
    const furthest = [...r.areas].filter((a) => gained(a.materials).length).sort((a, b) => order(b.area) - order(a.area))[0];
    const shown = (furthest ? gained(furthest.materials) : all).slice(0, 6);
    const matsHtml = shown.length
      ? `<div class="offline-mats">${shown
          .map(([m, n]) => `<div class="offline-mat" title="${materialDef(m).name}">${gemHtml(m)}<span>${materialDef(m).name}</span><b>+${fmt(n)}</b></div>`)
          .join('')}</div>${all.length > shown.length ? `<div class="offline-more" aria-label="${txt('app.showOffline.moreMaterialsInDetails')}">• • •</div>` : ''}`
      : '';
    this.showModal(
      `<h2>${tx('popup.offline.title')}</h2>
       <p class="offline-times">${tx('popup.offline.away', { away: fmtTime(r.away) })}<br>${this.game.offlineLimitless ? tx('popup.offline.capLimitless', { cap: fmtTime(this.game.offlineCapSec()), double: fmtTime(2 * this.game.offlineCapSec()), floor: LIMITLESS_FLOOR * 100 }) : tx('popup.offline.cap', { cap: fmtTime(this.game.offlineCapSec()) })}</p>
       <div class="reward">+🪙 ${fmt(r.gold)}</div>
       ${matsHtml}
       ${r.loot.length ? `<p class="offline-loot">${tx('popup.offline.loot', { n: r.loot.length })}${r.loot.some((l) => l.salvaged) ? ` ${tx('popup.offline.lootSalvaged', { n: r.loot.filter((l) => l.salvaged).length })}` : ''}</p>` : ''}
       ${r.freeSwarm ? `<p class="offline-loot">${tx('popup.offline.freeSwarm')}</p>` : ''}
       ${r.freeMinigame ? `<p class="offline-loot">${tx('popup.offline.freeMinigame')}</p>` : ''}
       ${r.totem ? `<p class="offline-loot">${txt('toast.totem.spent', { totem: this.game.totemOf(r.totem)!.name })}</p>` : ''}
       ${r.knockouts > 0 ? `<p class="ko-tip">${tx('popup.offline.knockouts')}</p>` : ''}
       ${r.doubled ? `<p class="offline-doubled">${tx(this.game.state.noAds ? 'popup.offline.doubledNoAds' : 'popup.offline.doubled')}</p>` : ''}
       <div class="offline-actions"><button class="buy offline-details-btn">${tx('popup.offline.details')}</button>${!r.doubled && r.gold > 0 ? `<button class="buy offline-double-btn">${sprite('things/004')} ${tx('popup.offline.double')}</button>` : ''}</div>`,
      [{ label: txt('popup.offline.collect') }],
    );
    this.modal.querySelector('.modal-box')?.classList.add('offline-summary');
    $('.offline-details-btn', this.modal).addEventListener('click', () => this.showOfflineDetails(r));
    const double = this.modal.querySelector<HTMLButtonElement>('.offline-double-btn');
    double?.addEventListener('click', () => {
      void this.watchAd(double, 'offline', () => this.showOffline(r)).then((ok) => {
        if (!ok || !this.game.doubleOffline(r)) return;
        this.hooks.save();
        this.showOffline(r);
        this.refresh();
      });
    });
  }

  /** The full away report, on its own scrolling page: every material gained, then each area's breakdown. */
  private showOfflineDetails(r: OfflineResult): void {
    const lootLine = (loot: OfflineResult['loot']): string => {
      const salvaged = loot.filter((l) => l.salvaged).length;
      return `${tx('popup.offlineDetails.lootCount', { n: fmt(loot.length), s: loot.length === 1 ? '' : 's' })}${salvaged ? ` (${tx('popup.offlineDetails.lootSalvaged', { n: fmt(salvaged) })})` : ''}`;
    };
    const gained = (m: Partial<Record<MaterialId, number>>) => (Object.entries(m) as [MaterialId, number][]).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]);
    const rows = r.areas
      .map((a) => {
        const name = (h: (typeof a.hunters)[number]) => (h === 'main' ? esc(mainName()) : `${wearerIcon(h)} ${hunterDef(h).name}`);
        const who = a.hunters.map(name).join(' + ');
        // Only Hunters that were actually knocked out get a count.
        const kos = a.hunters
          .filter((h) => (a.knockouts[h] ?? 0) > 0)
          .map((h) => `${name(h)} ×${fmt(a.knockouts[h]!)}`)
          .join(', ');
        const am = gained(a.materials)
          .map(([m, n]) => `<span class="am">${gemHtml(m)}${fmt(n)}</span>`)
          .join(' ');
        // Loot as a count (with how much of it Auto Salvage took), not a piece-by-piece wall of icons.
        const loot = a.loot.length ? `<div>${lootLine(a.loot)}</div>` : '';
        return `<div class="offline-area"><div><b>${areaDef(a.area).icon} ${areaDef(a.area).name}</b> <small>${who}</small></div><div>${tx('popup.offlineDetails.area', { kills: fmt(a.kills), gold: fmt(a.gold) })}</div>${am ? `<div class="offline-area-mats">${am}</div>` : ''}${loot}${
          kos ? `<div class="knockouts">${tx('popup.offlineDetails.knockedOut', { who: kos })}</div>` : ''
        }</div>`;
      })
      .join('');
    const mats = gained(r.materials)
      .map(([m, n]) => `<div class="offline-mat" title="${materialDef(m).name}">${gemHtml(m)}<span>${materialDef(m).name}</span><b>+${fmt(n)}</b></div>`)
      .join('');
    const D = 'popup.offlineDetails';
    this.modal.innerHTML = `<div class="modal-box fullpage offline-summary"><h2>${tx(`${D}.title`)}</h2><div class="sheet-body">
      <p class="offline-total">${tx(`${D}.total`, { away: fmtTime(r.away), gold: fmt(r.gold), kills: fmt(r.kills) })}</p>
      ${mats ? `<h3>${tx(`${D}.materials`)}</h3><div class="offline-mats all">${mats}</div>` : ''}
      ${r.loot.length ? `<h3>${tx(`${D}.loot`)}</h3><p class="offline-loot">${lootLine(r.loot)}</p>` : ''}
      <h3>${tx(`${D}.areas`)}</h3><div class="offline-areas">${rows}</div>
      ${r.knockouts > 0 ? `<p class="ko-tip">${tx(`${D}.knockouts`)}</p>` : ''}
    </div><div class="buttons"></div></div>`;
    const close = () => {
      this.modal.classList.add('hidden');
      this.modalClose = null;
      this.lastPopup = performance.now();
      this.refresh();
    };
    const back = el('button', 'secondary', txt('popup.offlineDetails.back'));
    back.addEventListener('click', () => this.showOffline(r));
    const collect = el('button', '', txt('popup.offlineDetails.collect'));
    collect.addEventListener('click', close);
    $('.buttons', this.modal).append(back, collect);
    this.modalClose = close;
    this.modal.classList.remove('hidden');
  }
}

/** Equipment tiles drawn at a time (more follow as you scroll). */
/** While the Inventory is open, loot refreshes it at most this often (a burst of drops refreshes it once). */
const LOOT_REFRESH_MS = 300;
const INV_PAGE = 48;
/** The Equipment list draws this many tiles at first (four pages, and redraws only these when loot arrives); more as you scroll. */
const INV_FIRST = 4 * INV_PAGE;

/** "≈ 🪙 1.2K/min · <gem>3 /min" for a stationed Hunter. */
function yieldHtml(r: FarmRates, where: string): string {
  const mats = (Object.entries(r.materials) as [MaterialId, number][])
    .filter(([, n]) => n * 60 >= 0.05)
    .map(([m, n]) => `${gemHtml(m)}${fmt(n * 60)}`)
    .join(' ');
  const down = Math.max(0, ...Object.values(r.stunned).map((x) => x ?? 0));
  const warn = down >= 0.05 ? `<div class="knockouts">${txt('app.yieldHtml.stunnedOfTheTime', { v: Math.round(down * 100) })}</div>` : '';
  return `<div class="yield">${txt('app.yieldHtml.min', { where: where ? `${where}: ` : '', v: fmt(r.gold * 60), mats: mats ? ` ${txt('app.yieldHtml.min2', { mats })}` : '' })}</div>${warn}`;
}

const STAT_LABELS: Record<GearStat, string> = {
  damage: txt('ui.STAT_LABELS.damage'),
  rate: txt('app.STAT_LABELS.attackSpeed'),
  range: txt('ui.STAT_LABELS.range'),
  crit: txt('ui.STAT_LABELS.crit'),
  stun: txt('app.STAT_LABELS.stunTime'),
  guard: txt('ui.STAT_LABELS.guard'),
  gold: txt('ui.STAT_LABELS.gold'),
  drops: txt('ui.STAT_LABELS.drops'),
  radius: txt('app.STAT_LABELS.areaSize'),
  pierce: txt('ui.STAT_LABELS.pierce'),
  cooldown: txt('app.STAT_LABELS.abilityCooldowns'),
  critDamage: txt('app.STAT_LABELS.critDamage'),
  duration: txt('app.STAT_LABELS.statusPower'),
  abilityPower: txt('app.STAT_LABELS.abilityPower'),
  statusChance: txt('app.STAT_LABELS.statusChance'),
  bowDamage: txt('app.STAT_LABELS.damageWithBows'),
  gunDamage: txt('app.STAT_LABELS.damageWithGuns'),
  meleeDamage: txt('app.STAT_LABELS.damageWithMeleeWeapons'),
  magicDamage: txt('app.STAT_LABELS.damageWithMagicWeapons'),
  knockback: txt('ui.STAT_LABELS.knockback'),
  flurry: txt('app.STAT_LABELS.flurry'),
  rally: txt('app.STAT_LABELS.rallyDamage'),
};

/** A difference in one stat, e.g. "+20% damage" or "−3 range". */
function statDelta(k: GearStat, d: number): string {
  const flat = k === 'range' || k === 'guard' || k === 'pierce';
  const v = flat ? Math.round(Math.abs(d)) : `${Math.round(Math.abs(d) * 100)}%`;
  const sign = k === 'stun' ? (d > 0 ? '−' : '+') : d > 0 ? '+' : '−';
  return `${sign}${v} ${STAT_LABELS[k]}`;
}

/** A piece of gear's full card; with `vs`, each stat shows how it compares to that piece. */
/** A weapon's attacks a second for your Hunter before training and skills (0 for anything else). */
function weaponSpeed(gd: GearDef, stars: number): number {
  if (!gd.weaponClass) return 0;
  const cls = withArchetype(WEAPON_CLASSES[gd.weaponClass], weaponArchetype(gd));
  return BASE_FIRE_RATE * cls.rate * (1 + (gearTotals(gd, stars).rate ?? 0));
}

/** A built-in effect's text, at the piece's fixed rolls. */
function builtInText(m: GearMod & { kind: 'enchant' }, gd: GearDef): string {
  return ENCHANTS[m.id].text(modValue(m, gd), modPower(m, gd), enchantTierHit(gd));
}

function gearCardHtml(it: GearItem, vs: GearItem | null = null): string {
  const gd = pieceDef(it);
  const st = gearTotals(gd, it.stars);
  const other = vs ? gearTotals(gearDef(vs.base), vs.stars) : {};
  const keys = [...new Set([...Object.keys(st), ...(vs ? Object.keys(other) : [])])] as GearStat[];
  const lines = keys
    .map((k) => {
      const a = st[k] ?? 0;
      const b = other[k] ?? 0;
      const d = a - b;
      const shown = a !== 0 && describeGear({ [k]: a }) ? `<span class="${a < 0 ? 'penalty' : ''}">${describeGear({ [k]: a })}</span>` : `<s>${txt('ui.gearCardHtml.no', { v: STAT_LABELS[k] })}</s>`;
      const cmp = vs && Math.abs(d) > 1e-9 ? `<span class="${d > 0 ? 'up' : 'down'}">${d > 0 ? '▲' : '▼'} ${statDelta(k, d)}</span>` : '';
      return `<li>${shown}${cmp}</li>`;
    })
    .join('');
  // Its chance to evade (Boots, light armor), as a stat line, compared like the rest.
  const ev = evadeChance(gd, it.stars);
  const otherEv = vs ? evadeChance(gearDef(vs.base), vs.stars) : 0;
  const evLine =
    ev || otherEv
      ? `<li>${ev ? `<span>+${evadePct(ev)} ${EFFECT_TAG.evade}</span>` : `<s>${txt('ui.gearCardHtml.no', { v: EFFECT_TAG.evade })}</s>`}${vs && Math.abs(ev - otherEv) > 1e-9 ? `<span class="${ev > otherEv ? 'up' : 'down'}">${ev > otherEv ? '▲' : '▼'} ${evadePct(Math.abs(ev - otherEv))}</span>` : ''}</li>`
      : '';
  // A weapon's base damage per hit comes first (compared with the weapon it would replace).
  const hit = weaponHit(gd, it.stars);
  const otherHit = vs ? weaponHit(gearDef(vs.base), vs.stars) : 0;
  // It sits beside the damage-type tags in the card's head.
  const hitHtml = hit
    ? `<b class="gc-dmg">${hitText(hit)}</b>${vs && otherHit && Math.abs(hit - otherHit) > 1e-9 ? `<span class="${hit > otherHit ? 'up' : 'down'}">${hit > otherHit ? '▲' : '▼'} ${Number(Math.abs(hit - otherHit).toFixed(2))}</span>` : ''}`
    : '';
  // Its attack speed under the damage: attacks a second for your Hunter untrained (its class, archetype and its own
  // attack-speed stat; Guild Hunters swing at HELPER_FIRE_RATE / BASE_FIRE_RATE of it).
  const speed = weaponSpeed(gd, it.stars);
  const otherSpeed = vs ? weaponSpeed(gearDef(vs.base), vs.stars) : 0;
  const speedHtml = speed
    ? `<div class="gc-speed" title="${txt('app.gearCardHtml.attacksASecondFor')}">${txt('ui.gearCardHtml.attacksS', { v: Number(speed.toFixed(2)), vs: vs && otherSpeed && Math.abs(speed - otherSpeed) > 0.005 ? ` <span class="${speed > otherSpeed ? 'up' : 'down'}">${speed > otherSpeed ? '▲' : '▼'} ${Number(Math.abs(speed - otherSpeed).toFixed(2))}</span>` : '' })}</div>`
    : '';
  const all =
    lines +
    evLine +
    (gd.special
      ? `<li class="gc-effect">${specialText(gd)}</li>`
      : '') +
    (!gd.special && gearTypes(gd).length > 1
      ? `<li class="gc-effect">${gd.perShot ? `${txt('app.gearCardHtml.eachProjectileDealsOne')}` : `${txt('app.gearCardHtml.eachHitIsSplit', { gearTypes: gearTypes(gd).length })}`}</li>`
      : '') +
    (gd.typeBonus ? `<li class="gc-effect">${txt('app.gearCardHtml.damage', { v: dtIcon(gd.typeBonus.type), v2: Math.round(gd.typeBonus.bonus * gearStarPower(gd, it.stars) * 100), v3: DAMAGE_TYPES[gd.typeBonus.type].name })}</li>` : '') +
    // Built-in effects (always there), then the modifier slots: filled ones, then the empty ones.
    (gd.builtIn ?? [])
      .map((bi) => {
        const en = ENCHANTS[bi.id];
        const m: GearMod = { kind: 'enchant', id: bi.id, q: bi.q, p: bi.p };
        return `<li class="gc-builtin${isUniqueEnchant(en) ? ' unique' : ''}">${enchantIcon(en)} ${en.name}: ${builtInText(m, gd)}</li>`;
      })
      .join('') +
    (it.mods ?? []).filter(Boolean).map((m) => `<li class="gc-mod ${m!.kind}${modPerfect(m!) ? ' perfect' : ''}">${modText(m!, gd)}</li>`).join('') +
    `<li class="gc-mod gc-slot">${txt('app.gearCardHtml.emptyModifierSlot')}</li>`.repeat(Math.max(0, modSlotCount(gd) - (it.mods ?? []).filter(Boolean).length)) +
    (gd.identity ? `<li class="gc-effect"><span>✨ ${advancedTips ? describeEffect(gd.identity, it.stars, gd) : simpleEffect(gd.identity)}</span></li>` : '') +
    (gd.effect ? `<li class="gc-effect"><span>✨ ${advancedTips ? describeEffect(gd.effect, it.stars, gd) : simpleEffect(gd.effect)}</span></li>` : '') +
    (gd.bane ? `<li class="gc-effect">${txt('app.gearCardHtml.damageVsS', { v: tagIconHtml(ARCHETYPE_TAG_ICONS[gd.bane.archetype]), v2: Math.round(gd.bane.bonus * gearStarPower(gd, it.stars) * 100), v3: ARCHETYPES[gd.bane.archetype].name })}</li>` : '') +
    (gd.findDrop ? `<li class="gc-effect">${txt('app.gearCardHtml.chanceForFromKills', { v: it.stars >= gd.findDrop.stars ? '' : `${txt('app.gearCardHtml.at', { stars: gd.findDrop.stars })} `, v2: gd.findDrop.chance * 100, materialDef: materialDef(gd.findDrop.material).name, v3: ARCHETYPES[gd.findDrop.archetype].name.toLowerCase() })}</li>` : '');
  return `<div class="gear-card rar${gd.unboundOf ? ' ubg' : ''}" style="--rc:${gearColor(gd.id)}"><div class="gc-head"><i>${gearIcon(gd)}</i><div><b>${gd.name}</b><small>${RARITIES[gd.rarity].name} ${gearKindName(gd).toLowerCase()} · <span class="stars">${starsHtml(it.stars)}</span>${gd.unboundOf ? ` · <span class="ub-tag">${txt('app.gearCardHtml.unbound')}</span>` : ''}</small><div class="gc-typeline">${procTypeTags(gd)}</div>${hitHtml ? `<div class="gc-dmgline">${hitHtml}</div>` : ''}${speedHtml}</div></div><ul class="gc-stats">${all}</ul></div>`;
}

/**
 * The menu screens' icons (Menu, Tutorials): free-standing item sprites only, never the framed ability-style icons,
 * so each screen keeps one look.
 */
/** A long span of time: days and hours, hours and minutes, or minutes. */
function fmtSpan(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  if (d > 0) return `${d}d ${h}h`;
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

/** The sign-in providers' names and marks (Google's "G", Apple's logo, an envelope for email). */
const PROVIDER_NAMES: Record<AuthProvider, string> = { google: txt('app.PROVIDER_NAMES.google'), apple: txt('app.PROVIDER_NAMES.apple'), email: 'email' };
const PROVIDER_ICONS: Record<AuthProvider, string> = {
  google:
    '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>',
  apple:
    '<svg viewBox="0 0 814 1000" aria-hidden="true"><path fill="currentColor" d="M788.1 340.9c-5.8 4.5-108.2 62.2-108.2 190.5 0 148.4 130.3 200.9 134.2 202.2-.6 3.2-20.7 71.9-68.7 141.9-42.8 61.6-87.5 123.1-155.5 123.1s-85.5-39.5-164-39.5c-76.5 0-103.7 40.8-165.9 40.8s-105.6-57-155.5-127C46.7 790.7 0 663 0 541.8c0-194.4 126.4-297.5 250.8-297.5 66.1 0 121.2 43.4 162.7 43.4 39.5 0 101.1-46 176.3-46 28.5 0 130.9 2.6 198.3 99.2zm-234-181.5c31.1-36.9 53.1-88.1 53.1-139.3 0-7.1-.6-14.3-1.9-20.1-50.6 1.9-110.8 33.7-147.1 75.8-28.5 32.4-55.1 83.6-55.1 135.5 0 7.8 1.3 15.6 1.9 18.1 3.2.6 8.4 1.3 13.6 1.3 45.4 0 102.5-30.4 135.5-71.3z"/></svg>',
  email:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="4.5" width="20" height="15" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 6l9 7 9-7" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
};

/**
 * The pop-ups a long press asks with (see holdForMax), each with its own Do not show again: training or empowering
 * to the max, and spending a Hunter's skill points or a monster's evolution points.
 */
/** Holding Train to the max this many times brings the tip about holding cards to spend points. */
const HOLD_CARD_TIP_AFTER = 5;
/** The tip on holding Train / Empower and a card's Expand comes up when the first Hunter or monster reaches this level. */
const QUICK_TRAIN_TIP_LEVEL = 5;

const HOLD_POPUPS = {
  train: { setting: 'maxTrainPopup', title: 'popup.maxTrain.title', hint: 'popup.maxTrain.hint', never: 'popup.maxTrain.never', ok: 'popup.maxTrain.ok' },
  hunterSkills: { setting: 'autoSkillPopup', title: 'popup.autoSkills.hunterTitle', hint: 'popup.autoSkills.hunterHint', never: 'popup.autoSkills.never', ok: 'popup.autoSkills.ok' },
  monsterSkills: { setting: 'autoEvoPopup', title: 'popup.autoSkills.monsterTitle', hint: 'popup.autoSkills.monsterHint', never: 'popup.autoSkills.never', ok: 'popup.autoSkills.ok' },
} as const;

/** A monster at its max level wears a crown in its card's top-left corner. */
const MAX_CROWN = `<img class="max-crown hidden" src="${gearIconUrl('armor7/068')}" alt="" title="${txt('app.MAX_CROWN.maxLevel')}" draggable="false">`;

/** The menu's Prestige entry: the sword on Pocket Hunter's own icon. */
const PRESTIGE_MENU_SPRITE = 'weapons/015';
const MENU_SPRITES = {
  account: 'armor-rpg/058',
  leaderboards: 'rpg-items/262',
  tutorials: 'wands-books/062',
  quests: 'wands-books/087',
  shop: 'custom/004',
  journal: 'rpg-items/289',
  settings: 'custom/002',
  quit: 'things/024',
  weapons: 'weapons-free/001',
  damage: 'rpg-items/297',
  modify: 'resources3/010',
  welcome: 'rpg-items/300',
  training: 'rpg-items/001',
  salvage: 'resources3/004',
  crafting: 'resources3/003',
  wolf: 'resources1/032',
  empower: 'custom/001',
  eventsLocked: 'resources3/029',
  events: 'instruments/033',
  minigames: 'instruments/014',
  timeEater: 'jewelry/042',
};

/** Sets the sound effect and music volumes from Settings' Audio card (a switched-off one plays at 0). */
function applyAudio(a: AudioSettings): void {
  const all = a.on ? a.master / 100 : 0;
  setSfxVolume(a.sfxOn ? all * (a.sfx / 100) : 0);
  setMusicVolume(a.musicOn ? all * (a.music / 100) : 0);
}

/** Your Hunter's name (Settings), shown on their card and wherever they're named. */
let mainHunterName = '';
/** Past this many pieces of loot in LOOT_SOUND_WINDOW ms, their drop sound is muted until the pace slows. */
const LOOT_SOUND_MAX = 5;
const LOOT_SOUND_WINDOW = 10_000;

const mainName = () => mainHunterName || txt('app.mainName.you');
/**
 * A card's corner tag: "Expand ›", or, while there are skill or evolution points to spend, "N points available ›" in
 * gold (greyed out when nothing in reach can be bought with them yet). Holding the card spends them.
 */
function expandTag(tag: HTMLElement, points: number, stuck: boolean): void {
  const text = points > 0 ? `${txt('app.expandTag.pointAvailable', { v: fmt(points), s: points === 1 ? '' : 's' })}` : txt('app.expandTag.expand');
  if (tag.textContent !== text) tag.textContent = text;
  tag.classList.toggle('pts', points > 0);
  tag.classList.toggle('stuck', stuck);
}

/** Each facing's window in the look previews: the part of the 64px frame around the character (helmets and plumes included). */
const LOOK_CELL = { x: 15, y: 6, w: 34, h: 40 };

/** Draws facings (0 down, 1 left, 2 right, 3 up) of a look sheet side by side, at frame `f` (wrapping per row). */
function paintLook(g: CanvasRenderingContext2D, sheet: CanvasImageSource, facings: number[], f: number): void {
  const { x, y, w, h } = LOOK_CELL;
  const k = Math.min(g.canvas.width / (facings.length * w), g.canvas.height / h);
  const x0 = (g.canvas.width - facings.length * w * k) / 2;
  g.clearRect(0, 0, g.canvas.width, g.canvas.height);
  g.imageSmoothingEnabled = false;
  facings.forEach((row, i) => {
    const col = f % HUNTER_SHEETS.main!.frames[row];
    g.drawImage(sheet, col * 64 + x, row * 64 + y, w, h, x0 + i * w * k, 0, w * k, h * k);
  });
}

async function drawLook(c: HTMLCanvasElement, look: MainLook, facings: number[], f: number): Promise<void> {
  const sheet = await buildMainSheet(look).catch(() => null);
  if (sheet) paintLook(c.getContext('2d')!, sheet, facings, f);
}

export const MAX_NAME_LENGTH = 16;

/** A damage type's symbol: the same pixel icon as its tag everywhere (filters, stats, tooltips, gear cards). */
function dtIcon(t: DamageType): string {
  return tagIconHtml(DAMAGE_TAG_ICONS[t]);
}

/** An Enchantment's icon; an Infusion shows its element's symbol, as everywhere else. */
function enchantIcon(e: { icon: string; infuse?: DamageType }): string {
  return e.infuse ? dtIcon(e.infuse) : e.icon;
}

/** The Special weapons' symbol, as on their tag. */
const specialIcon = (): string => tagIconHtml(SPECIAL_TAG_ICON);

/** Escapes text typed by the player before it goes into HTML. */
/** A pixel sprite from public/icons ("<pack>/<NNN>"), drawn like an emoji's icon (the menu screens use these directly). */
/** Where the UI art lives (public/ui). */
const UI_URL = `${import.meta.env.BASE_URL}ui/`;

/** The Exalted Gem, the premium currency's icon. */
function gemIcon(): string {
  return `<img class="ei gem-ic exalted" src="${gearIconUrl('custom/003')}" alt="${txt('app.gemIcon.exaltedGems')}" draggable="false">`;
}

/** Local midnight after `t`, and midnight going into the next Monday (when dailies and weeklies reset). */
/** A wait in days and hours (or hours and minutes under a day). */
function fmtWait(ms: number): string {
  const h = Math.floor(ms / 3600000);
  return h >= 24 ? `${Math.floor(h / 24)}d ${h % 24}h` : fmtTime(ms / 1000);
}

/** How far the Regression web pinches in (it pinches out until the whole web fits). */
const REG_ZOOM_MAX = 2;
/**
 * How long the Regression's shake and white-out lasts before the new run loads (see .regress-flash): the shake builds
 * for 2.1 s, then shakes much harder for the last 1.5 s as the white closes in.
 */
const REGRESS_FX_MS = 3900;

/** A countdown as a clock: "4:05", "1:29:58". */
function clockText(seconds: number): string {
  const t = Math.max(0, Math.ceil(seconds));
  const h = Math.floor(t / 3600);
  const m = Math.floor((t % 3600) / 60);
  const ss = String(t % 60).padStart(2, '0');
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`;
}

/** A boost tier's time: "15 min", "1 hr", "1.5 hr". */
function boostDur(minutes: number): string {
  return minutes < 60 ? `${txt('app.boostDur.min', { minutes })}` : txt('app.boostDur.hr', { hours: fmt(minutes / 60) });
}

/** A whole number with thousands separators (gem counts). */
const gemsText = (n: number): string => grouped(Math.floor(n));

function nextMidnight(t: number): number {
  const d = new Date(t);
  d.setHours(24, 0, 0, 0);
  return d.getTime();
}
function nextMonday(t: number): number {
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + (((8 - d.getDay()) % 7) || 7));
  return d.getTime();
}

/** An event's icon in a line of text: a minigame's item sprite, else its emoji. */
/** A blessing's icon: the buff icon of the event that gives it (Kargesh's for Refine, Marceline's for Enchant), as on the Events page. */
function blessGlyph(kind: 'refine' | 'enchant'): string {
  const ev = EVENTS.find((e) => e.blessing?.kind === kind && !e.echo);
  return ev ? eventGlyph(ev) : '✨';
}

/** Enchant's icon in the Modify window: an item (a jewelled wand), like Refine's hammer and the materials beside it. */
function enchantActionIcon(): string {
  return sprite('wands-books/015');
}

function eventGlyph(ev: EventDef): string {
  return ev.sprite ? sprite(ev.sprite) : ev.icon;
}

function sprite(key: string): string {
  return `<img class="ei" src="${gearIconUrl(key)}" alt="" draggable="false">`;
}

/** A Journal entry's icon: a pixel icon ("<pack>/<NNN>") or an emoji. */
/** A journal entry's icon, framed like a Hunter tile's: the Hunter's own icon for one joining, else the entry's. */
function journalIcon(e: JournalEntry): string {
  if (e.unlock.kind === 'hunter') return hunterIconHtml(e.unlock.hunter, 'px-icon jicon');
  const url = /^[\w-]+\/\d+$/.test(e.icon) ? gearIconUrl(e.icon) : null;
  return url ? `<img class="px-icon jicon" src="${url}" alt="">` : esc(e.icon);
}

/**
 * A Hunter's abilities (the Abilities section of their Overview): a framed box with each one on its own line (its name, whether it's
 * Active or Passive, and what it does), then the weapons they can use.
 */
function abilitiesHtml(def: HunterDef | null): string {
  const list = def ? hunterAbilities(def) : MAIN_ABILITIES;
  const uses = def ? hunterWeaponsNote(def) : '';
  return `<div class="hero-abilities">${list
    .map((a) => `<div class="ha-row"><span class="ha-kind ${a.kind}">${a.kind === 'active' ? txt('app.abilitiesHtml.active') : txt('app.abilitiesHtml.passive')}</span><p><b class="ha-name">${a.name}:</b> ${a.text}</p></div>`)
    .join('')}${uses ? `<div class="ha-uses">${uses}</div>` : ''}</div>`;
}

function esc(text: string): string {
  return text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}


/** A piece's kind for display: its weapon class ("Longbow") or its gear kind ("Armor"). */
/** A piece's kind for its card's line under the name (the name alone, beside the rarity: no icon). */
const gearKindName = (gd: GearDef): string =>
  gd.weaponClass ? WEAPON_CLASSES[gd.weaponClass].name : gd.armorType ? ARMOR_TYPES[gd.armorType].name : gd.accType ? ACC_TYPES[gd.accType].name : gd.trinket ? TRINKET_TYPES[gd.trinket].name : GEAR_KINDS[gd.kind].name;

/** How a weapon attacks (for your Hunter), what an armor kind is good at, and any special effect (at `stars`). */
/** How a weapon differs from the rest of its class (its stabs, a staff's bolts, a focus's wave). */
function tweakText(gd: GearDef): string {
  const t = gd.tweak!;
  const parts: string[] = [];
  if (t.thrusts) parts.push(`${txt('app.tweakText.stabsPerAttackOr', { thrusts: t.thrusts, rate: t.rate && t.rate < 1 ? txt('app.tweakText.butSlower') : t.rate && t.rate > 1 ? txt('app.tweakText.andFaster') : '' })}`);
  else if (t.rate) parts.push(`${txt('ui.tweakText.attacks', { v: t.rate < 1 ? txt('app.tweakText.slower') : txt('app.tweakText.faster') })}`);
  if (t.bolts) parts.push(`${txt('app.tweakText.boltsBeforeItsBig', { bolts: t.bolts })}`);
  if (t.wave) parts.push(txt('app.tweakText.sendsOutAWave'));
  return parts.join('; ');
}

/** Short names for gear effects, for their tags (the full text is in the tag's popup). */
const EFFECT_TAG: Record<NonNullable<GearDef['effect']>['kind'], string> = { thorns: txt('app.EFFECT_TAG.thorns'), block: txt('app.EFFECT_TAG.shieldBurst'), evade: txt('app.EFFECT_TAG.evasion'), pulse: txt('app.EFFECT_TAG.pulse'), summon: txt('app.EFFECT_TAG.summoner'), wave: txt('app.EFFECT_TAG.wave'), strike: txt('app.EFFECT_TAG.lightningStrike'), chill: txt('app.EFFECT_TAG.chillAura'), spell: txt('app.EFFECT_TAG.spell'), unique: txt('app.EFFECT_TAG.unique'), potion: txt('app.EFFECT_TAG.potion') };

/** Keeps a row of tiles to two lines: the tiles past them are hidden and the last one shown becomes "...". */
function foldChips(box: HTMLElement | null): void {
  if (!box) return;
  const tiles = Array.from(box.children) as HTMLElement[];
  tiles.forEach((t) => t.classList.remove('folded'));
  box.querySelector('.eq-more')?.remove();
  // Which line a tile sits on, by its middle (tiles on one line differ in height, so their tops differ too).
  const mid = (t: HTMLElement) => t.offsetTop + t.offsetHeight / 2;
  const lines: number[] = [];
  for (const m of tiles.map(mid).sort((a, b) => a - b)) if (!lines.length || m - lines[lines.length - 1] > 8) lines.push(m);
  if (lines.length <= 2) return;
  const limit = lines[1] + 8;
  const shown = tiles.filter((t) => mid(t) <= limit);
  tiles.filter((t) => mid(t) > limit).forEach((t) => t.classList.add('folded'));
  const more = el('span', 'eq-chip eq-more', '...');
  box.appendChild(more);
  // Make room for it on the second line.
  for (let i = shown.length - 1; i > 0 && mid(more) > limit; i--) shown[i].classList.add('folded');
}

/** Settings → Advanced tooltips: tags explain themselves with the numbers (chances, damage, durations). */
let advancedTips = false;
/** Settings categories left open this session. */
/** Bestiary areas closed with their header (the rest are open), remembered on this device. */
const BEAST_AREAS_KEY = 'monster-horde-closed-beast-areas';
const closedBeastAreas = new Set<AreaId>(
  (() => {
    try {
      const v = JSON.parse(localStorage.getItem(BEAST_AREAS_KEY) ?? '[]');
      return Array.isArray(v) ? (v.filter((a) => typeof a === 'string') as AreaId[]) : [];
    } catch {
      return [];
    }
  })(),
);
function saveClosedBeastAreas(): void {
  try {
    localStorage.setItem(BEAST_AREAS_KEY, JSON.stringify([...closedBeastAreas]));
  } catch {
    // Storage blocked: it's remembered until the game restarts.
  }
}
/** Item Prestige page areas closed with their header (the rest are open), remembered on this device. */
const PRESTIGE_AREAS_KEY = 'monster-horde-closed-prestige-areas';
const closedPrestigeAreas = new Set<AreaId>(
  (() => {
    try {
      const v = JSON.parse(localStorage.getItem(PRESTIGE_AREAS_KEY) ?? '[]');
      return Array.isArray(v) ? (v.filter((a) => typeof a === 'string') as AreaId[]) : [];
    } catch {
      return [];
    }
  })(),
);
function savePrestigeAreas(): void {
  try {
    localStorage.setItem(PRESTIGE_AREAS_KEY, JSON.stringify([...closedPrestigeAreas]));
  } catch {
    // Storage blocked: it's remembered until the game restarts.
  }
}
/** Prestige page cards unfolded (feat and cost both shown), until the game restarts. */
const expandedPrestige = new Set<GearId>();
/** Every piece with a Prestige feat (Unbound copies share their original's). */
const PRESTIGE_PIECES = GEAR.filter((gd) => !gd.unboundOf && PRESTIGE[gd.id]);
/**
 * The area a piece's recipe opens in, for the Item Prestige page: where its latest material first drops (the
 * starting kit, and anything without materials, in the Wandering Woods).
 */
function prestigeAreaOf(gd: GearDef): AreaId {
  if (gd.starter) return AREAS[0].id;
  const depth = Math.max(0, ...(Object.keys(gd.recipe) as MaterialId[]).map((m) => materialDepth(m)));
  return AREAS[Math.min(AREAS.length - 1, Math.floor(depth))].id;
}
/** Pocket Hunter's privacy policy, on the Variette Studios site (opened in the system browser from the app). */
const PRIVACY_URL = 'https://variette-studios.github.io/pocket-hunter/privacy.html';
/** Its terms of service, beside the policy. */
const TERMS_URL = 'https://variette-studios.github.io/pocket-hunter/terms.html';
const openSettingsCats = new Set<string>();
/** A minigame's Details page: the star-rank lists (Normal, Expert) folded away (for this session). */
const closedRankFolds = new Set<string>();

/**
 * A weapon's status effect for one of its damage types, for its tag's popup: in plain words, or (advanced) the
 * chance per hit and what it deals (poison's share of max HP at this weapon's rarity).
 */
function statusTip(gd: GearDef, t: DamageType): string {
  const d = DAMAGE_TYPES[t];
  if (!advancedTips) return d.simple ?? '';
  // The effect's own label ("Poisons: ...") would repeat the status name the line already gives.
  let effect = (d.effect ?? '').replace(/^[^:]+:\s*/, '');
  effect = effect.charAt(0).toUpperCase() + effect.slice(1);
  if (t === 'poison') {
    const hp = STATUS.poison.maxHp[gd.rarity];
    effect = effect.replace(/plus a share of its max HP.*$/, tx('tip.gear.poisonHp', { pct: +(hp * 100).toFixed(2), guardian: +(hp * STATUS.poison.guardian * 100).toFixed(2) }));
  }
  return tx('tip.gear.proc', { pct: Math.round((gd.proc ?? 0) * 100), status: STATUS_NAMES[t] ?? d.name, effect });
}

/** A gear ability in plain words, without its numbers (advanced tooltips use describeEffect). */
function simpleEffect(e: GearEffect): string {
  switch (e.kind) {
    case 'summon':
      return tx('tip.effect.summon', { name: plural(e.name) });
    case 'spell':
      return tx('tip.effect.spell', { spell: SPELLS[e.spell].name, desc: SPELLS[e.spell].desc });
    case 'unique':
      return tx('tip.effect.unique', { name: UNIQUE_EFFECTS[e.id].name, desc: UNIQUE_EFFECTS[e.id].desc });
    case 'potion':
      return tx('tip.effect.potion', { stat: STAT_LABELS[e.stat] });
    default:
      return tx(`tip.effect.${e.kind}`);
  }
}

/**
 * A tome's summon as a tag: the creature it calls and how often ("Spirit · 5s"); its popup says how long the creature
 * hunts and its summon type, and (advanced) a Guild Hunter's pace, the creature's bite and speed, and any lunge.
 */
function tomeTag(gd: GearDef): string {
  const cls = withArchetype(WEAPON_CLASSES.tome, weaponArchetype(gd));
  const rate = cls.rate * (gd.tweak?.rate ?? 1);
  const sm = cls.summon!;
  const type = tomeSummonType(gd);
  // A plain spirit takes its kind's name when it isn't a Spirit summon ("undead spirit" from a Necronomicon).
  const creature = gd.summon?.name ?? (type === 'spirit' ? sm.name : `${SUMMON_TYPES[type].name.toLowerCase()} ${sm.name}`);
  const every = (fireRate: number) => Math.round(1 / (fireRate * rate));
  const v = { creature, a: /^[aeiou]/i.test(creature) ? 'an' : 'a', every: every(BASE_FIRE_RATE), guild: every(HELPER_FIRE_RATE), duration: +sm.duration.toFixed(1), type: SUMMON_TYPES[type].name, verb: SUMMON_TYPES[type].verb, bites: +(sm.hit ?? 1).toFixed(2) };
  let tip = tx('tip.gear.tome', v);
  const kind = SUMMON_ARCHETYPE[type];
  tip += `<br>${kind ? tx('tip.gear.tomeBane', { kind: ARCHETYPES[kind].name }) : tx('tip.gear.tomeSpirit')}`;
  if (advancedTips) {
    tip += `<br>${tx('tip.gear.tomeAdvanced', v)}`;
    const d = gd.summon?.dash;
    if (d) tip += `<br>${tx('tip.gear.tomeLunge', { cooldown: d.cooldown, damage: d.damage })}`;
  }
  const label = `${creature.replace(/\b\w/g, (c) => c.toUpperCase())} · ${v.every}s`;
  return featTag(SUMMON_TAG_ICONS[type], label, tip);
}

/** A tag naming one of a piece's features (`icon`: a tag icon key); tapping it opens a popup with `tip` (HTML) in full. */
function featTag(icon: string, name: string, tip: string, color = 'var(--gold)', cls = ''): string {
  return `<button type="button" class="dtype-tag feat-tag${cls}" style="--dc:${color}" data-tip="${esc(tip)}"><span class="ic">${tagIconHtml(icon)}</span>${name}</button>`;
}

/** The short name for how a weapon differs from the rest of its class. */
function tweakName(gd: GearDef): string {
  const t = gd.tweak!;
  return t.thrusts ? txt('app.tweakName.flurry') : t.bolts ? txt('app.tweakName.bolts') : t.wave ? txt('app.tweakName.waveFocus') : t.rate && t.rate < 1 ? txt('app.tweakName.slow') : txt('app.tweakName.quick');
}

/**
 * Everything a piece does beyond its stats, as tappable tags (like a monster's elements): its damage types (how it
 * splits them, their status effects), its weapon class and tweaks, armor kind, own abilities, bane and finds (at
 * `stars`). Each tag's popup has the full description.
 */
/** Modifier slot tags on a recipe: one look per count (1, 2 or 3 slots), each with a diamond per slot. */
const MOD_SLOT_TAG_COLORS = ['#7fd8e0', '#8fb4ff', '#c08cff'];
function modSlotTag(n: number): string {
  const color = MOD_SLOT_TAG_COLORS[Math.min(n, MOD_SLOT_TAG_COLORS.length) - 1];
  return `<button type="button" class="dtype-tag feat-tag mod-slot-tag mod-slots-${n}" style="--dc:${color}" data-tip="${esc(tx('tip.gear.modSlots', { n, s: n === 1 ? '' : 's' }))}"><span class="ic mod-pips">${'<i></i>'.repeat(n)}</span>${txt('app.modSlotTag.modSlot', { n, s: n === 1 ? '' : 's' })}</button>`;
}

/** A piece's tags; `modSlots` puts its modifier slots first (the crafting card: Inventory shows the slots themselves). */
function featureTags(gd: GearDef, stars = 1, modSlots = false): string {
  const tags: string[] = [];
  if (modSlots && modSlotCount(gd)) tags.push(modSlotTag(modSlotCount(gd)));
  const types = gearTypes(gd);
  if (gd.special) tags.push(featTag(SPECIAL_TAG_ICON, SPECIAL_TYPE.name, specialText(gd), SPECIAL_TYPE.color, ' special-type'));
  else
    for (const t of types) {
      const d = DAMAGE_TYPES[t];
      const names = types.map((x) => DAMAGE_TYPES[x].name).join(', ');
      const how = types.length === 1 ? tx('tip.gear.dmgOne', { type: d.name }) : tx(gd.perShot ? 'tip.gear.dmgPerShot' : 'tip.gear.dmgSplit', { n: types.length, types: names });
      tags.push(featTag(DAMAGE_TAG_ICONS[t], d.name, `${how}${gd.proc && d.effect ? `<br>${statusTip(gd, t)}` : ''}`, d.color));
    }
  if (gd.typeBonus) {
    const d = DAMAGE_TYPES[gd.typeBonus.type];
    const pct = Math.round(gd.typeBonus.bonus * gearStarPower(gd, stars) * 100);
    tags.push(featTag(DAMAGE_TAG_ICONS[gd.typeBonus.type], `+${pct}% ${d.name}`, tx(advancedTips ? 'tip.gear.typeBonus' : 'tip.gear.typeBonusSimple', { pct, type: d.name }), d.color));
  }
  // Its archetype, always (the standard one too, with its own name): what this take on its class is, then the class's
  // own description. (The class itself is beside its rarity.)
  // (Chekhov's Gun is a take of its own, told by its Ability.)
  if (gd.weaponClass && !gd.tweak?.creep) {
    const a = weaponArchetype(gd)!;
    const cls = WEAPON_CLASSES[gd.weaponClass];
    tags.push(featTag(FEATURE_TAG_ICONS.archetype, a.name, `${tx('tip.gear.archetype', { name: a.name, weapon: cls.name.toLowerCase(), desc: archetypeText(a, advancedTips) })}<br>${advancedTips ? cls.describe : cls.simple}`));
  }
  // Built-in effects: always on the piece, at fixed rolls (a unique one on Artifact and Exalted gear).
  for (const bi of gd.builtIn ?? []) {
    const en = ENCHANTS[bi.id];
    const m = { kind: 'enchant' as const, id: bi.id, q: bi.q, p: bi.p };
    const text = builtInText(m, gd);
    tags.push(featTag(isUniqueEnchant(en) ? EFFECT_TAG_ICONS.unique : FEATURE_TAG_ICONS.builtIn, en.name, tx(isUniqueEnchant(en) ? 'tip.gear.unique' : 'tip.gear.builtIn', { text: `${text.charAt(0).toUpperCase()}${text.slice(1)}` }), isUniqueEnchant(en) ? '#ff8ad0' : 'var(--gold)'));
  }
  if (gd.tweak) tags.push(featTag(FEATURE_TAG_ICONS.tweak, tweakName(gd), tweakText(gd)));
  const spell = staffSpell(gd);
  if (spell) tags.push(featTag(FEATURE_TAG_ICONS.spell, SPELLS[spell].name, tx('tip.gear.spell', { spell: SPELLS[spell].name, desc: SPELLS[spell].desc })));
  if (gd.weaponClass === 'tome') tags.push(tomeTag(gd));
  // What its creatures can do (SUMMON_ABILITIES); the Wolf Spirit's lunge is already its Ability.
  const summonAb = gearSummonAbility(gd);
  if (summonAb && !gd.summon?.dash) tags.push(featTag(FEATURE_TAG_ICONS.ability, summonAb.name, summonAb.desc));
  if (gd.armorType) tags.push(featTag(ARMOR_TAG_ICONS[gd.armorType], ARMOR_TYPES[gd.armorType].name, ARMOR_TYPES[gd.armorType].desc));
  // Stats that need explaining (Flurry on light armor, Rally on robes, Knockback on heavy armor) get a tag of their own,
  // like any feature; their names in the stat table are plain text.
  const totals = gearTotals(gd, stars);
  for (const k of ['flurry', 'rally', 'knockback'] as const)
    if ((totals[k] ?? 0) > 0) tags.push(featTag(FEATURE_TAG_ICONS.ability, BONUS_FILTERS.find((b) => b.id === k)!.name, tx(`tip.stat.${k}`)));
  if (gd.accType) tags.push(featTag(ACC_TAG_ICONS[gd.accType], ACC_TYPES[gd.accType].name, ACC_TYPES[gd.accType].desc));
  if (gd.trinket) tags.push(featTag(TRINKET_TAG_ICONS[gd.trinket], TRINKET_TYPES[gd.trinket].name, TRINKET_TYPES[gd.trinket].desc));
  if (gd.ability) tags.push(featTag(FEATURE_TAG_ICONS.ability, txt('app.featureTags.ability'), gd.ability));
  for (const ef of [gd.identity, gd.effect])
    if (ef) tags.push(featTag(ef.kind === 'summon' ? SUMMON_TAG_ICONS[ef.type] : EFFECT_TAG_ICONS[ef.kind], ef.kind === 'summon' ? plural(ef.name) : EFFECT_TAG[ef.kind], advancedTips ? `${describeEffect(ef, stars, gd)}${'base' in ef ? `<br><small>${tx('tip.gear.ownDamage')}</small>` : ''}` : simpleEffect(ef)));
  if (gd.bane) {
    const a = ARCHETYPES[gd.bane.archetype];
    tags.push(featTag(ARCHETYPE_TAG_ICONS[gd.bane.archetype], `${txt('app.featureTags.bane', { name: a.name })}`, tx(advancedTips ? 'tip.gear.bane' : 'tip.gear.baneSimple', { pct: Math.round(gd.bane.bonus * gearStarPower(gd, stars) * 100), kind: a.name })));
  }
  if (gd.golden) tags.push(featTag(FEATURE_TAG_ICONS.ability, txt('app.featureTags.goldFinder'), `${txt('app.featureTags.goldMonstersAppearMore', { v: Math.round(gd.golden * gearStarPower(gd, stars) * 100) })}`));
  if (gd.findDrop) {
    const f = gd.findDrop;
    const fv = { stars: f.stars, kind: ARCHETYPES[f.archetype].name.toLowerCase(), pct: f.chance * 100, material: materialDef(f.material).name };
    tags.push(featTag(FEATURE_TAG_ICONS.finder, txt('app.featureTags.finder'), `${tx(advancedTips ? 'tip.gear.finder' : 'tip.gear.finderSimple', fv)}${stars >= f.stars ? '' : ` ${txt('app.featureTags.now', { stars })}`}`));
  }
  return tags.length ? `<div class="feat-tags">${tags.join('')}</div>` : '';
}

/** Tapping a feature tag opens its popup just under it; the next tap anywhere closes it. */
if (typeof document !== 'undefined')
  document.addEventListener(
    'click',
    (e) => {
      const old = document.querySelector<HTMLElement>('.feat-tip');
      const tag = (e.target as HTMLElement).closest?.<HTMLElement>('.feat-tag');
      if (old) {
        old.remove();
        if (!tag || old.dataset.for === tag.dataset.tip) {
          e.stopPropagation();
          e.preventDefault();
          return;
        }
      }
      if (!tag) return;
      e.stopPropagation();
      e.preventDefault();
      const tip = document.createElement('div');
      tip.className = 'feat-tip';
      tip.dataset.for = tag.dataset.tip ?? '';
      tip.style.setProperty('--dc', tag.style.getPropertyValue('--dc'));
      tip.innerHTML = `<b>${tag.innerHTML}</b><p>${tag.dataset.tip ?? ''}</p>`;
      document.body.appendChild(tip);
      const r = tag.getBoundingClientRect();
      const w = tip.offsetWidth;
      const h = tip.offsetHeight;
      const left = Math.max(8, Math.min(window.innerWidth - w - 8, r.left + r.width / 2 - w / 2));
      const top = r.bottom + 6 + h > window.innerHeight - 8 ? r.top - h - 6 : r.bottom + 6;
      Object.assign(tip.style, { left: `${left}px`, top: `${top}px` });
    },
    true,
  );

/** What counts toward unlocking an event: its archetype ("slimes") or any monster. */
/** The intro line for a minigame that blesses Refine or Enchant: its score tiers and what they do. */
function blessingIntro(g: Game, ev: EventDef): string {
  const b = ev.blessing!;
  const what = b.kind === 'refine' ? txt('app.blessingIntro.refine') : txt('app.blessingIntro.enchant');
  return `${txt('app.blessingIntro.scoreForChargesOf', { v: b.tiers.join(' / '), v2: MINIGAME_BUFFS[ev.minigame!].per, what, v3: b.tiers.map((_, i) => `${Math.round(g.perfectChance(i + 1) * 100)}%`).join(' / '), v4: Math.round(g.perfectChance(0) * 100) })}`;
}

/** A length of time in round words: "45 min", "2 h", "1 h 30 min". */
function span(seconds: number): string {
  const m = Math.round(seconds / 60);
  const h = Math.floor(m / 60);
  return h ? `${txt('app.span.hours', { h })}${m % 60 ? ` ${txt('app.span.min', { v: m % 60 })}` : ''}` : `${txt('app.span.min2', { m })}`;
}

/** Three stars, the first `n` lit. */
function rankStars(n: number, of = 3): string {
  return `<span class="stars rank-stars">${'★'.repeat(n)}<span class="off">${'★'.repeat(Math.max(0, of - n))}</span></span>`;
}


/** A finished minigame play, for what follows it closing (its target pick, the leaderboard question, its board). */
type Played = { home: string; expert: boolean; score: number; song?: SongId; ev: EventDef; aim: boolean; hunt: boolean };

/** A minigame's pay: its gold, and paid in offline gains, how long of them and the most of what they brought. */
function rewardText(r: MinigamePay): string {
  const mats = (Object.entries(r.materials ?? {}) as [MaterialId, number][]).sort((a, b) => b[1] - a[1]);
  const shown = mats.slice(0, 4).map(([m, n]) => `<span title="${materialDef(m).name}">${gemHtml(m)} ${fmt(n)}</span>`);
  return `🪙 ${fmt(r.gold)}${r.away ? `<small class="mg-away">${txt('app.rewardText.offlineGains', { time: span(r.away) })}</small>` : ''}${shown.length ? `<span class="mg-mats">${shown.join('')}${mats.length > shown.length ? '<span>…</span>' : ''}</span>` : ''}`;
}

const unlockNoun = (ev: EventDef): string => (ev.unlockArchetype ? plural(ARCHETYPES[ev.unlockArchetype].name).toLowerCase() : txt('prestigeText.words.monsters'));

/** How many not-yet-recruited Hunters the Hunters tab shows. */
const NEXT_HUNTERS_SHOWN = 3;

/**
 * What a Hunter needs before they can be recruited, with how far along you are: "Beat the Restless Graveyard Guardian
 * (1/2)", "Slay 15K Toadstools (4.2K/15K)", "Train your Hunters 1.4K times in all (980/1.4K)", "Have 20.0Sp gold at once".
 */
function unlockText(g: Game, def: HunterDef): string {
  const u = def.unlock;
  if (g.state.regression.runs > 0) return `${txt('app.unlockText.reachThe', { areaDef: areaDef(def.area).name })}`;
  const { have, need } = g.unlockProgress(def.id);
  const of = ` (${fmt(Math.min(have, need))}/${fmt(need)})`;
  if ('event' in u) {
    const ev = eventDef(u.event);
    const count = u.times > 1 ? ` ${txt('app.unlockText.times', { times: u.times, v: Math.min(have, need) })}` : '';
    const what = ev.kind === 'guardian' ? `${txt('app.unlockText.beatTheGuardian', { areaDef: areaDef(ev.area).name })}` : ev.kind === 'minigame' ? `${txt('app.unlockText.play', { name: ev.name })}` : `${txt('app.unlockText.surviveAInThe', { name: ev.name, areaDef: areaDef(ev.area).name })}`;
    return `${what}${count}`;
  }
  if ('enemy' in u) return `${txt('app.unlockText.slay', { v: fmt(need), plural: plural(enemyDef(u.enemy).name), of })}`;
  if ('archetype' in u) return `${txt('app.unlockText.slayInThe', { v: fmt(need), v2: ARCHETYPES[u.archetype].name.toLowerCase(), areaDef: areaDef(u.area).name, of })}`;
  if ('trains' in u) return `${txt('app.unlockText.trainYourHuntersTimes', { v: fmt(need), of })}`;
  return `${txt('app.unlockText.haveAtOnce', { v: fmt(need), of })}`;
}

/** A monster's name in the plural: Toadstools, Gazing Eyes, Ice Wolves. */

/** A Hunter's icon frame: 'hf-asc' (gold) once ascended, 'hf-max' (iridescent) for a Guild Hunter at Lv 100. */
let heroFrame: (who: Wearer) => string = () => '';

/** A Hunter's art: their sprite if one was added, otherwise their icon on their colour. */
function portraitHtml(who: Wearer, size = ''): string {
  const url = spriteUrl(who === 'main' ? 'hunter' : `hunters/${who}`);
  const color = who === 'main' ? '#7c5cff' : hunterDef(who).color;
  return `<div class="hunter-art ${size} ${heroFrame(who)}" style="--hc:${color}">${url ? `<img src="${url}" alt="">` : `<span>${wearerIcon(who)}</span>`}</div>`;
}

/** Rarities from commonest to rarest. */
const RARITY_ORDER = Object.keys(RARITIES) as Rarity[];

/** How long the "Equip?" button stays up after crafting a piece. */
const EQUIP_PROMPT_SECONDS = 6;

function wearerName(who: Wearer): string {
  return who === 'main' ? esc(mainName()) : hunterDef(who).name;
}

function wearerIcon(who: Wearer): string {
  return hunterIconHtml(who);
}

/** How long a level bar shows full when its level goes up (glowing), before that full bar fades away. */
const LEVEL_BAR_HOLD = 450;
/** How long the full bar takes to fade off the new level's progress. */
const LEVEL_BAR_FADE = 500;

/**
 * Sets a level progress bar's fill. When the level has gone up since last time, the bar fills all the way and
 * glows, then that full bar fades away (still glowing) over the new level's progress, so a level-up reads as a
 * full bar rather than the bar just emptying.
 */
function levelBar(bar: HTMLElement, level: number, pct: number): void {
  const fill = $('i', bar);
  const prev = Number(bar.dataset.level ?? level);
  bar.dataset.level = String(level);
  bar.dataset.pct = String(pct);
  if (level > prev) {
    bar.dataset.holding = '1';
    bar.querySelector('.lvl-ghost')?.remove();
    fill.style.width = '100%';
    bar.classList.remove('lvl-glow');
    void bar.offsetWidth; // restart the glow on a quick second level-up
    bar.classList.add('lvl-glow');
    window.setTimeout(() => {
      delete bar.dataset.holding;
      // A full copy of the bar on top fades out while the real fill drops straight to the new progress beneath.
      const ghost = el('b', 'lvl-ghost');
      fill.after(ghost);
      fill.classList.add('lvl-reset');
      fill.style.width = `${bar.dataset.pct}%`;
      void fill.offsetWidth;
      fill.classList.remove('lvl-reset');
      window.setTimeout(() => {
        ghost.remove();
        bar.classList.remove('lvl-glow');
      }, LEVEL_BAR_FADE);
    }, LEVEL_BAR_HOLD);
    return;
  }
  // Still showing the full bar of a level-up: it comes back at the latest progress when that ends.
  if (!bar.dataset.holding) fill.style.width = `${pct}%`;
}

/** Material cost list; with `check`, amounts you can't afford are highlighted. */
/** Swells the Hunter or monster card holding `from` for a moment (restarting if it's already mid-bump). */
function bumpCard(from: HTMLElement): void {
  const card = from.closest<HTMLElement>('.hunter-card, .beast');
  if (!card) return;
  card.classList.remove('bump');
  void card.offsetWidth; // restart the animation on rapid taps
  card.classList.add('bump');
  card.addEventListener('animationend', () => card.classList.remove('bump'), { once: true });
}

/** What a monster drops (both materials when it has two), and whether it can carry gear. */
function dropsText(e: EnemyDef, rarity = true, unbound = false): string {
  // In an Unbound area, the Unbound copies of its materials.
  const mat = (m: MaterialId): MaterialId => (unbound ? (`u_${unboundBase(m)}` as MaterialId) : m);
  // Rarer drops are tagged with how rare they are (a golem's Obsidian, Iron Ore...), unless asked not to.
  const extra = enemyExtraDrops(e).map((d) => {
    const r = dropRarity(d.share);
    return `${gemHtml(mat(d.material))} <b>${materialDef(d.material).name}</b>${r === 'common' || !rarity ? '' : ` <small style="color:${RARITIES[r].color}">(${RARITIES[r].name})</small>`}`;
  });
  const all = [`${gemHtml(mat(e.material))} <b>${materialDef(e.material).name}</b>`, ...extra];
  const mats = all.length > 2 ? `${txt('app.dropsText.and', { v: all.slice(0, -1).join(', '), v2: all[all.length - 1] })}` : all.join(` ${txt('ui.dropsText.and')} `);
  return `${txt('app.dropsText.drops', { mats, v: lootChance(e.id) > 0 ? txt('app.dropsText.canCarryGear') : '' })}`;
}

/** A monster's tags: Flying (passes over the scenery) and Ranged (shoots from afar). */
/** The row under a monster's name: its type (icon and name), then its Flying / Ranged tags, what it's weak to and resists (`affinity`), and anything `extra`. */
function beastSub(def: EnemyDef, extra = '', affinity = true): string {
  return `<div class="beast-sub fit"><span class="archetype">${tagIconHtml(ARCHETYPE_TAG_ICONS[def.archetype])} ${ARCHETYPES[def.archetype].name}</span>${beastTags(def)}${affinity ? affinityTags(def) : ''}</div>${extra ? `<div class="beast-sub">${extra}</div>` : ''}`;
}

/** What a monster is weak to and what it resists, as icons to go beside its type. */
function affinityTags(def: EnemyDef): string {
  const group = (label: string, cls: string, types: DamageType[]) => (types.length ? `<span class="aff-in ${cls}" title="${esc(`${label}: ${types.map((t) => DAMAGE_TYPES[t].name).join(', ')}`)}"><b><span>${label}</span><i>${cls === 'weak' ? '▲' : '▼'}</i></b>${types.map(damageTypeChip).join('')}</span>` : '');
  return group(txt('app.affinityHtml.weak'), 'weak', def.weak) + group(txt('app.affinityHtml.resists'), 'resist', def.resist);
}

function beastTags(def: EnemyDef): string {
  const tags = [
    FLYING.has(def.id) ? `<span class="beast-tag flying" title="${esc(txt('tip.markers.flying'))}">${txt('app.beastTags.flying')}</span>` : '',
    def.ranged ? `<span class="beast-tag ranged" title="${esc(txt('tip.markers.ranged'))}">${txt('app.beastTags.ranged')}</span>` : '',
    def.summoner ? `<span class="beast-tag summoner" title="${esc(txt('tip.markers.summoner'))}">${txt('app.beastTags.summoner')}</span>` : '',
  ];
  return tags.join('');
}

/** A monster's drops, one per line (rarer ones tagged with how rare), and whether it can carry gear. */
function dropListHtml(e: EnemyDef): string {
  const rows = [`<div class="lore-drop">${gemHtml(e.material)}<b>${materialDef(e.material).name}</b></div>`];
  for (const d of enemyExtraDrops(e)) {
    const r = dropRarity(d.share);
    rows.push(`<div class="lore-drop">${gemHtml(d.material)}<b>${materialDef(d.material).name}</b>${r === 'common' ? '' : `<small style="color:${RARITIES[r].color}">${RARITIES[r].name}</small>`}</div>`);
  }
  if (lootChance(e.id) > 0) rows.push(`<div class="lore-drop lore-gear">${txt('app.dropListHtml.canAlsoCarryGear')}</div>`);
  return rows.join('');
}

/** An enemy's drops line (`rarity`: tag the rarer drops with how rare they are; the full lists always do). */
function dropHtml(e: EnemyDef, rarity = true, unbound = false): string {
  return `<div class="drop-line">${dropsText(e, rarity, unbound)}</div>`;
}

/**
 * An enemy's weaknesses and resistances as damage-type tags: a row each, or (`compact`, for cards) both on a
 * single row of icon chips.
 */
function affinityHtml(e: EnemyDef, compact = false): string {
  const tag = compact ? damageTypeChip : damageTypeHtml;
  const row = (label: string, cls: string, types: DamageType[]) =>
    types.length ? `<div class="aff ${cls}"><span class="aff-label">${label}</span>${types.map(tag).join('')}</div>` : '';
  return compact
    ? `<div class="affinities compact">${row(txt('app.affinityHtml.weak'), 'weak', e.weak)}${row(txt('app.affinityHtml.resists'), 'resist', e.resist)}</div>`
    : `<div class="affinities">${row(`${txt('app.affinityHtml.weak2', { wEAK_MULT: WEAK_MULT })}`, 'weak', e.weak)}${row(`${txt('app.affinityHtml.resists2', { rESIST_MULT: RESIST_MULT })}`, 'resist', e.resist)}</div>`;
}

/**
 * An element's width (its clientWidth), from a ResizeObserver rather than measured on each refresh: measuring right
 * after the page changed made the browser lay it all out again, once per bar (slow with a late game's big tabs).
 * 0 until it has been laid out (or while it's hidden); `redraw` runs whenever the width changes.
 */
const boxWidths = new WeakMap<Element, number>();
const boxRedraws = new WeakMap<Element, () => void>();
const boxResize =
  typeof ResizeObserver !== 'undefined'
    ? new ResizeObserver((entries) => {
        for (const e of entries) {
          boxWidths.set(e.target, (e.target as HTMLElement).clientWidth);
          boxRedraws.get(e.target)?.();
        }
      })
    : null;
function boxWidth(e: HTMLElement, redraw: () => void): number {
  if (!boxResize) return e.clientWidth;
  if (!boxWidths.has(e)) {
    boxWidths.set(e, 0);
    boxRedraws.set(e, redraw);
    boxResize.observe(e);
  }
  return boxWidths.get(e)!;
}

/** A damage type tag whose name can be hidden (icon only) when its row runs out of room. */
function damageTypeChip(t: DamageType): string {
  const d = DAMAGE_TYPES[t];
  return `<span class="dtype-tag" style="--dc:${d.color}" title="${d.name}"><span class="ic">${tagIconHtml(DAMAGE_TAG_ICONS[t])}</span><span class="dt-name">${d.name}</span></span>`;
}

/** Shows a compact affinity row (or a monster card's tags) with its words if it fits on one line, else icons only. */
function fitAffinities(rows: HTMLElement[]): void {
  // All the writes, then all the reads, then the writes again: one layout for the lot, not one per row.
  for (const row of rows) row.classList.remove('icons');
  const over = rows.map((row) => row.clientWidth > 0 && row.scrollWidth > row.clientWidth + 1);
  rows.forEach((row, i) => over[i] && row.classList.add('icons'));
}

/**
 * Keeps every compact affinity row fitted: when it appears and whenever its width changes (the observer reports
 * new rows once laid out, all in one batch), and when the font changes.
 */
const affinityResize = typeof ResizeObserver !== 'undefined' ? new ResizeObserver((entries) => fitAffinities(entries.map((e) => e.target as HTMLElement))) : null;
function refitAffinities(): void {
  fitAffinities(Array.from(document.querySelectorAll<HTMLElement>('.affinities.compact, .beast-sub.fit')));
}
/**
 * The square of an icon that holds its visible pixels (icons carry transparent margins), as fractions of its size,
 * found once per image.
 */
const iconCrops = new Map<string, Promise<{ x: number; y: number; side: number; solid: number } | null>>();
function iconCrop(img: HTMLImageElement): Promise<{ x: number; y: number; side: number; solid: number } | null> {
  let crop = iconCrops.get(img.src);
  if (!crop) {
    crop = (img.complete ? Promise.resolve() : new Promise<void>((done) => img.addEventListener('load', () => done(), { once: true })))
      .then(() => {
        const w = img.naturalWidth;
        const h = img.naturalHeight;
        if (!w || !h) return null;
        const cv = document.createElement('canvas');
        cv.width = w;
        cv.height = h;
        const cx = cv.getContext('2d', { willReadFrequently: true })!;
        cx.drawImage(img, 0, 0);
        const px = cx.getImageData(0, 0, w, h).data;
        let x0 = w, y0 = h, x1 = -1, y1 = -1, filled = 0;
        for (let y = 0; y < h; y++)
          for (let x = 0; x < w; x++)
            if (px[(y * w + x) * 4 + 3] > 16) {
              filled++;
              if (x < x0) x0 = x;
              if (x > x1) x1 = x;
              if (y < y0) y0 = y;
              if (y > y1) y1 = y;
            }
        if (x1 < 0) return null;
        const side = Math.max(x1 - x0 + 1, y1 - y0 + 1);
        // `solid`: how much of its visible box is painted (a framed icon fills it; a sprite has gaps).
        return { x: ((x0 + x1 + 1) / 2 - side / 2) / w, y: ((y0 + y1 + 1) / 2 - side / 2) / h, side: side / Math.max(w, h), solid: filled / ((x1 - x0 + 1) * (y1 - y0 + 1)) };
      })
      .catch(() => null);
    iconCrops.set(img.src, crop);
  }
  return crop;
}

/**
 * Icon buttons (sub-tabs, Filter, Tap Ability and Modify buttons): their leading icon goes in a well of its own,
 * which it fills edge to edge (cropped like a tag's), with the button art's outline lying over it and rounding its
 * corners. The well is added as the icon appears, whichever code drew the button.
 */
const ICON_BUTTONS = '.subtabs button, .filter-btn, .ab-equip, .mod-action > b';
function wellIcon(img: HTMLImageElement): void {
  const host = img.parentElement;
  if (!host || !host.matches(ICON_BUTTONS) || host.firstElementChild !== img || (img.previousSibling && img.previousSibling.textContent?.trim())) return;
  const well = document.createElement('span');
  well.className = 'ic btn-ic';
  host.insertBefore(well, img);
  well.appendChild(img);
  // A sprite with empty margins is cropped to fill the well; an icon painted edge to edge (its own square, like
  // the Filter gears) sits just inside the frame instead, so the frame doesn't cover its edges.
  void iconCrop(img).then((c) => {
    if (!c) return;
    if (c.solid < 0.9) fillTagIcon(img);
    else well.classList.add('full');
  });
}
if (typeof MutationObserver !== 'undefined' && typeof document !== 'undefined')
  new MutationObserver((muts) => {
    for (const m of muts)
      m.addedNodes.forEach((n) => {
        if (!(n instanceof HTMLElement)) return;
        if (n.matches('img.ei')) wellIcon(n as HTMLImageElement);
        else n.querySelectorAll<HTMLImageElement>('img.ei').forEach(wellIcon);
      });
  }).observe(document.body, { childList: true, subtree: true });

/** Fills a tag's icon box with the icon's visible pixels, edge to edge. */
function fillTagIcon(img: HTMLImageElement): void {
  void iconCrop(img).then((c) => {
    if (!c) return;
    const scale = 100 / c.side;
    Object.assign(img.style, { position: 'absolute', width: `${scale}%`, height: `${scale}%`, left: `${-c.x * scale}%`, top: `${-c.y * scale}%`, maxWidth: 'none' });
  });
}
if (typeof MutationObserver !== 'undefined' && typeof document !== 'undefined')
  new MutationObserver((muts) => {
    for (const m of muts)
      m.addedNodes.forEach((n) => {
        if (!(n instanceof HTMLElement)) return;
        // Tags only: icon buttons' wells decide for themselves (see wellIcon).
        if (n.matches('.ic:not(.btn-ic) > img.ei')) fillTagIcon(n as HTMLImageElement);
        else n.querySelectorAll<HTMLImageElement>('.ic:not(.btn-ic) > img.ei').forEach(fillTagIcon);
      });
  }).observe(document.body, { childList: true, subtree: true });

if (typeof MutationObserver !== 'undefined' && typeof document !== 'undefined')
  new MutationObserver((muts) => {
    for (const m of muts)
      m.addedNodes.forEach((n) => {
        if (!(n instanceof HTMLElement)) return;
        const rows = n.matches('.affinities.compact, .beast-sub.fit') ? [n] : Array.from(n.querySelectorAll<HTMLElement>('.affinities.compact, .beast-sub.fit'));
        if (affinityResize) rows.forEach((row) => affinityResize.observe(row));
        else fitAffinities(rows);
      });
  }).observe(document.body, { childList: true, subtree: true });

/** A piece's modifier slots (Very Rare and up): what each holds, or that it's empty. */
/** A piece's Prestige on its card (once Item Prestige is open): its feat, how far along, and its bonus. */
function prestigeHtml(g: Game, gd: GearDef): string {
  if (!g.prestigeOpen) return '';
  const def = PRESTIGE[g.prestigeKey(gd.id)];
  if (!def) return '';
  const done = g.prestigeDone(gd.id);
  const name = gearDef(gd.unboundOf ?? gd.id).name;
  // Each part of the feat with its own bar (a two- or three-part feat needs every one).
  const parts = done
    ? ''
    : g
        .prestigeParts(gd.id)
        .map(({ feat, have, need }, i, all) => {
          const pct = need ? Math.min(100, (have / need) * 100) : 0;
          const shown = feat.kind === 'handDown' ? `${bigText(Math.floor(have))} / ${bigText(need)} (${feat.hunters} Hunters × ${bigText(feat.count)})` : `${bigText(Math.floor(have))} / ${bigText(need)}`;
          return `<div class="prest-part${have >= need ? ' met' : ''}"><p>${all.length > 1 ? `<b>${i + 1}.</b> ` : ''}${prestigeFeatText(feat, name)}.${have >= need ? ' ✓' : ''}</p><div class="prest-bar"><i style="width:${pct.toFixed(1)}%"></i></div><small>${shown}</small></div>`;
        })
        .join('');
  // Once every part is done, the Prestige itself costs days of the area's materials.
  const cost = def.cost && !done ? `<div class="prest-cost"><small>${txt('app.prestigeHtml.prestigeCostOnceDone', { v: def.feats.length > 1 ? txt('app.prestigeHtml.everyPartIs') : txt('app.prestigeHtml.theFeatIs') })}</small><div class="fc-cost">${recipeHtml(g, def.cost, 0, (m) => g.prestigeHave(m))}</div><small class="pc-either">${tx('prestige.costEither')}</small>${g.prestigeReady(gd.id) ? `<button class="buy prest-go" data-prestige="${gd.id}"${g.canPrestige(gd.id) ? '' : ' disabled'}>${txt('app.prestigeHtml.prestige')}</button>` : ''}</div>` : '';
  return `<div class="fc-label">${txt('app.prestigeHtml.prestige2', { done: done ? ' ✓' : '' })}</div><div class="prestige-box${done ? ' done' : ''}">
    ${done ? `<p>${txt('app.prestigeHtml.prestiged')}</p>` : parts}
    ${cost}
    <p class="prest-bonus">${done ? 'Bonus: ' : txt('app.prestigeHtml.prestigeBonus')}${prestigeBonusText(def.bonus)}${gd.unboundOf ? txt('app.prestigeHtml.sharedWithItsOriginal') : ''}</p>
  </div>`;
}

function modSlotsHtml(g: Game, uid: number): string {
  const item = g.gearItem(uid);
  const slots = g.modSlots(uid);
  if (!item || !slots.length) return '';
  const gd = gearDef(item.base);
  return `<div class="mod-slots"><div class="filter-label">${txt('app.modSlotsHtml.modifiers')}</div>${slots
    .map((m) => `<div class="mod-slot${m ? ' full' : ''}${m && modPerfect(m) ? ' perfect' : ''}">${m ? `${modText(m, gd)}${modPerfect(m) ? ` <em class="perfect-tag">${txt('app.modSlotsHtml.perfect')}</em>` : ''}` : `<i>${txt('app.modSlotsHtml.emptySlot')}</i>`}</div>`)
    .join('')}${g.refineOpen || g.enchantOpen ? '' : `<p class="refine-note">${txt('app.modSlotsHtml.recruitKargeshTheBlacksmith')}</p>`}</div>`;
}

/**
 * A roll's reveal, like the battlefield's RELOADING! / RECHARGING! text in reverse: a choice box appears from left
 * to right over 0.8s, and its edge sheds pixels (metal and sparks falling for Refine, magic rising for Enchant).
 */
const REVEAL_PIXELS = {
  unbound: ['#ff7ad9', '#7af0ff', '#b4ff7a', '#ffd27a', '#ffffff'],
  refine: ['#8a8f96', '#c4c8cc', '#5a5f66', '#ff3a2a', '#ff7a3a'],
  enchant: ['#ffffff', '#ffd34d', '#e8a800', '#5ab0ff', '#9fd8ff'],
  /** An upgrade's new numbers and stars: light sparks, white and gold. */
  upgrade: ['#ffffff', '#fff6d6', '#ffe58a', '#ffd34d', '#f2b822'],
};
/** How big a reveal is: its length, pixels shed a frame, their size and how far they fly (a Modify roll's by default). */
interface RevealSize {
  ms: number;
  perFrame: number;
  size: [number, number];
  fly: number;
  /** Pixels drawn over the page (not inside the box's container), so ones flying out of a scrolling list never stretch it. */
  overPage?: boolean;
}
/** Unbound etched under an area's name: slow, with plenty of sparks. */
const ETCH_REVEAL: RevealSize = { ms: 1300, perFrame: 5, size: [1.5, 4], fly: 1.1, overPage: true };
/** The first arrival in an Unbound area (unboundReveal; the .ub-reveal styles share its length): how long, and when the etching starts (ms). */
const UNBOUND_FX = { ms: 4200, etch: 1100 };
const ROLL_REVEAL: RevealSize = { ms: 800, perFrame: 4, size: [2, 5], fly: 1 };
/** An upgrade's: a quick, small sparkle on just the number or star that changes. */
const UPGRADE_REVEAL: RevealSize = { ms: 450, perFrame: 2, size: [1, 2.5], fly: 0.45, overPage: true };
function revealWithPixels(box: HTMLElement, palette: string[], fall: 1 | -1, done: () => void, sz: RevealSize = ROLL_REVEAL): void {
  const host = sz.overPage ? document.body : (box.parentElement ?? box);
  const start = performance.now();
  const ms = sz.ms;
  const step = (now: number) => {
    if (!box.isConnected) return;
    const p = Math.min(1, (now - start) / ms);
    box.style.clipPath = `inset(-6px ${(1 - p) * 100}% -6px -6px)`;
    // Pixels break off the moving edge, all the way down the box.
    const hb = sz.overPage ? new DOMRect(0, 0, 0, 0) : host.getBoundingClientRect();
    const bb = box.getBoundingClientRect();
    const edge = bb.left - hb.left + bb.width * p;
    for (let i = 0; i < sz.perFrame && p < 1; i++) {
      const px = document.createElement('i');
      px.className = sz.overPage ? 'roll-px over-page' : 'roll-px';
      const size = sz.size[0] + Math.random() * (sz.size[1] - sz.size[0]);
      Object.assign(px.style, { left: `${edge - Math.random() * 6}px`, top: `${bb.top - hb.top + Math.random() * bb.height}px`, width: `${size}px`, height: `${size}px`, background: palette[(Math.random() * palette.length) | 0] });
      host.appendChild(px);
      const dx = (Math.random() - 0.5) * 30 * sz.fly;
      const dy = fall * (14 + Math.random() * 30) * sz.fly;
      px.animate([{ transform: 'translate(0,0)', opacity: 1 }, { transform: `translate(${dx}px, ${dy}px)`, opacity: 0 }], { duration: 450 + Math.random() * 300, easing: fall > 0 ? 'cubic-bezier(.4,0,1,1)' : 'ease-out' }).onfinish = () => px.remove();
    }
    if (p < 1) requestAnimationFrame(step);
    else {
      box.style.clipPath = '';
      setTimeout(done, 200);
    }
  };
  box.style.clipPath = 'inset(-6px 100% -6px -6px)';
  requestAnimationFrame(step);
}

/** An element on a card the size of a modifier slot: its icon and name (a word `under` it), then whatever goes at its end. */
function elementCard(tag: 'button' | 'div', t: DamageType, cls: string, end = '', attrs = '', under = ''): string {
  return `<${tag}${tag === 'button' ? ' type="button"' : ''} class="el-card ${cls}" style="--dc:${DAMAGE_TYPES[t].color}" ${attrs}>${dtIcon(t)}<span>${DAMAGE_TYPES[t].name}${under ? `<small>${under}</small>` : ''}</span>${end}</${tag}>`;
}

/** Frames a tile in the colours of these elements, drifting through them like the Unbound frame through its own (none: no frame). */
function elementFrame(tile: HTMLElement, types: readonly DamageType[]): void {
  const key = types.join();
  if ((tile.dataset.els ?? '') === key) return;
  tile.dataset.els = key;
  tile.classList.toggle('el-frame', types.length > 0);
  const c = types.map((t) => DAMAGE_TYPES[t].color);
  // (One alone shimmers between its own light and dark.)
  const stops = c.length > 1 ? [...c, c[0]] : c.length ? [c[0], `color-mix(in srgb, ${c[0]} 45%, #fff)`, c[0], `color-mix(in srgb, ${c[0]} 60%, #000)`, c[0]] : [];
  tile.style.setProperty('--elc', c[0] ?? '');
  tile.style.setProperty('--elg', stops.length ? `linear-gradient(135deg, ${stops.join(', ')})` : '');
}

/**
 * A piece of gear swapped for another lands on its card: its icon squashes and springs back with a flash and a few sparks
 * in its rarity's colour, and the card's text slides in. What it took the place of lands the same way, flash and sparks
 * aside. (Two pieces of one rarity look much alike, so without it a swap is easy to miss.)
 */
function landGear(worn: HTMLElement, off: HTMLElement | null, color: string): void {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const land = (card: HTMLElement, delay: number) => {
    const icon = card.querySelector<HTMLElement>('.gc-head i');
    icon?.animate([{ transform: 'scale(1.35, 0.7)' }, { transform: 'scale(0.85, 1.2)', offset: 0.4 }, { transform: 'none' }], { duration: 240 });
    const rows = card.querySelectorAll<HTMLElement>('.gc-head > div, .gc-full > *:not(:has(.st-row)), .gc-full .st-row, .gc-stats > *');
    rows.forEach((e, i) =>
      e.animate([{ transform: 'translateX(22px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 190, delay: delay + Math.min(i, 12) * 26, easing: 'cubic-bezier(0.2, 0.9, 0.3, 1)', fill: 'backwards' }),
    );
    return icon;
  };
  const icon = land(worn, 0);
  if (off) land(off, 40);
  worn.animate([{ boxShadow: `0 0 0 0 #fff, 0 0 0 0 ${color}` }, { boxShadow: `0 0 0 4px #fff, 0 0 26px 8px ${color}`, offset: 0.25 }, { boxShadow: `0 0 0 8px #fff0, 0 0 30px 12px transparent` }], { duration: 460 });
  if (!icon) return;
  const at = icon.getBoundingClientRect();
  for (let i = 0; i < 16; i++) {
    const px = el('i', 'roll-px over-page');
    Object.assign(px.style, { left: `${at.left + at.width / 2}px`, top: `${at.top + at.height / 2}px`, width: '6px', height: '6px', background: i % 3 ? color : '#ffffff' });
    document.body.appendChild(px);
    const a = Math.random() * Math.PI * 2;
    const far = 60 * (0.35 + Math.random() * 0.65);
    px.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${Math.cos(a) * far}px, ${Math.sin(a) * far * 0.6 + 18}px)`, opacity: 0 }], { duration: 420 + Math.random() * 260, easing: 'cubic-bezier(0.1, 0.7, 0.4, 1)' }).onfinish = () => px.remove();
  }
}

/** A modifier in words, with its icon (its rolled value on this piece). */
/** A modifier in a few words, for a toast: an enchantment's name, or a refine's one-line stat. */
function modName(m: GearMod, gd: GearDef): string {
  if (m.kind === 'enchant' && m.id === 'divine') return `✨ ${divineOf(gd)?.name ?? txt('app.modName.divine')}`;
  return m.kind === 'refine' ? modText(m, gd) : `${enchantIcon(ENCHANTS[m.id])} ${ENCHANTS[m.id].name}`;
}

function modText(m: GearMod, gd: GearDef): string {
  if (m.kind === 'enchant' && m.id === 'divine') {
    const dv = divineOf(gd);
    return `✨ <b class="divine-name">Divine: ${dv?.name ?? txt('app.modText.divine')}</b>${txt('app.modText.everyMinutesOnGear', { desc: dv?.desc ?? '', v: divineCooldownOf(gd) / 60, v2: RARITIES[gd.rarity].name })}`;
  }
  const v = modValue(m, gd);
  return m.kind === 'refine' ? `${REFINES[m.stat].icon} ${REFINES[m.stat].text(v)}` : `${enchantIcon(ENCHANTS[m.id])} ${ENCHANTS[m.id].name}: ${ENCHANTS[m.id].text(v, modPower(m, gd), enchantTierHit(gd))}`;
}

/**
 * A weapon's damage types as tags with the chance each sets off its status effect ("Decay 21%"); tapping one
 * explains the effect. The Elemental Cataclysm's Special tag stays as it is.
 */
function procTypeTags(gd: GearDef): string {
  if (gd.special) return specialTypeHtml();
  return gearTypes(gd)
    .map((t) => {
      const d = DAMAGE_TYPES[t];
      const pct = gd.proc && d.effect ? Math.round(gd.proc * 100) : 0;
      const tip = `${tx('tip.gear.dmgOne', { type: d.name })}${d.effect ? `<br>${pct ? statusTip(gd, t) : advancedTips ? tx('tip.gear.noProc') : ''}` : ''}`;
      // The chance on the tag itself only with advanced tooltips.
      return `<button type="button" class="dtype-tag feat-tag" style="--dc:${d.color}" data-tip="${esc(tip)}"><span class="ic">${tagIconHtml(DAMAGE_TAG_ICONS[t])}</span>${d.name}${pct && advancedTips ? `<span class="pct">${pct}%</span>` : ''}</button>`;
    })
    .join('');
}

/** A weapon's damage type as a small coloured tag ('' for gear without one). */
function dtypeTag(gd: GearDef): string {
  return gd.special ? specialTypeHtml() : gearTypes(gd).map(damageTypeHtml).join('');
}

/** What a Special weapon does with its many elements, in words. */
function specialText(gd: GearDef): string {
  const types = gearTypes(gd);
  const how = `${gd.perShot ? txt('app.specialText.eachProjectileDealsThe') : txt('app.specialText.itsHitsSplitBetween')} (${types.map((t) => dtIcon(t)).join('')})`;
  const proc = gd.proc ? ` ${tx(advancedTips ? 'tip.gear.specialProcAdvanced' : 'tip.gear.specialProc', { pct: Math.round(gd.proc * 100) })}` : '';
  return `${specialIcon()} ${tx('tip.gear.special', { how, first: DAMAGE_TYPES[types[0]].name })}${proc}`;
}

/** The Special damage type's tag (weapons that change elements, or deal too many to list). */
function specialTypeHtml(): string {
  return `<span class="dtype-tag special-type" style="--dc:${SPECIAL_TYPE.color}"><span class="ic">${tagIconHtml(SPECIAL_TAG_ICON)}</span>${SPECIAL_TYPE.name}</span>`;
}

/** A damage type's tag icon on its own, in its colour's frame (the status effect rows in Settings). */
function fxIcon(t: DamageType): string {
  return `<span class="fx-ic" style="--dc:${DAMAGE_TYPES[t].color}">${tagIconHtml(DAMAGE_TAG_ICONS[t])}</span>`;
}

function damageTypeHtml(t: DamageType): string {
  const d = DAMAGE_TYPES[t];
  return `<span class="dtype-tag" style="--dc:${d.color}"><span class="ic">${tagIconHtml(DAMAGE_TAG_ICONS[t])}</span>${d.name}</span>`;
}

/** A recipe as one line per material: its gem and name, and how many you hold of how many it takes; gold last. */
function recipeHtml(g: Game, cost: Partial<Record<MaterialId, number>>, gold = 0, have: (m: MaterialId) => number = (m) => g.state.materials[m]): string {
  return (
    (Object.entries(cost) as [MaterialId, number][])
      .map(([m, n]) => `<div class="fc-mat${have(m) < n ? ' short' : ''}">${gemHtml(m)}<span>${materialDef(m).name}</span><b>${fmt(have(m))} / ${fmt(n)}</b></div>`)
      .join('') + (gold > 0 ? `<div class="fc-mat${g.state.gold < gold ? ' short' : ''}"><span class="gem">🪙</span><span>${txt('app.recipeHtml.gold')}</span><b>${fmt(g.state.gold)} / ${fmt(gold)}</b></div>` : '')
  );
}

/** One gear stat's value on its own (the stat's name goes in its row's label): "+20%", "−9%", "+2". */
function statValue(k: GearStat, v: number): string {
  const sign = (x: number) => (x < 0 ? '−' : '+');
  switch (k) {
    case 'range':
      return `${sign(v)}${Math.round(Math.abs(v))}`;
    case 'guard':
    case 'pierce':
      return `${sign(v)}${Math.floor(Math.abs(v))}`;
    case 'stun':
      return `${v > 0 ? '−' : '+'}${Math.round(Math.abs(v) * 100)}%`;
    default:
      return `${sign(v)}${Math.round(Math.abs(v) * 100)}%`;
  }
}

/**
 * A piece's stats as a table, one stat per row and one column per star count (e.g. 1★ and 5★, or Now and Next),
 * its ability's own damage last. Empty when the piece raises nothing.
 */
/** A piece's own chance to evade (Boots, light armor and the like), at `stars`: 0 if it has none. */
function evadeChance(gd: GearDef, stars: number): number {
  const ef = [gd.identity, gd.effect].find((e) => e?.kind === 'evade');
  return ef ? effectChance(ef, stars, gd) : 0;
}
const evadePct = (c: number): string => `${Number((c * 100).toFixed(1))}%`;

function statTable(gd: GearDef, cols: Array<{ label: string; stars: number }>, apart: Array<{ label: string; values: string[] }> = []): string {
  const totals = cols.map((c) => gearTotals(gd, c.stars));
  const keys = BONUS_FILTERS.map((b) => b.id).filter((k) => totals.some((t) => (t[k] ?? 0) !== 0));
  const statName = (k: GearStat): string => BONUS_FILTERS.find((b) => b.id === k)!.name;
  const rows = keys.map((k) => `<div class="st-row"><span>${statName(k)}</span>${totals.map((t) => `<b>${statValue(k, t[k] ?? 0)}</b>`).join('')}</div>`);
  // A weapon's own hit damage grows with its stars too.
  if (gd.weaponClass) rows.unshift(`<div class="st-row"><span>${txt('app.statTable.hitDamage')}</span>${cols.map((c) => `<b>${fmt(weaponHit(gd, c.stars))}</b>`).join('')}</div>`);
  // A bane's bonus damage grows with the stars like any stat (the tag says who it's against).
  if (gd.bane) {
    const bane = gd.bane;
    rows.push(`<div class="st-row"><span>${txt('app.statTable.bane', { v: ARCHETYPES[bane.archetype].name })}</span>${cols.map((c) => `<b>+${Math.round(bane.bonus * gearStarPower(gd, c.stars) * 100)}%</b>`).join('')}</div>`);
  }
  for (const ef of [gd.identity, gd.effect])
    if (ef && 'base' in ef) rows.push(`<div class="st-row"><span>${txt('ui.statTable.damage', { v: ef.kind === 'summon' ? txt('app.statTable.summon') : ef.kind === 'pulse' ? txt('app.statTable.pulse') : ef.kind === 'thorns' ? txt('app.statTable.thorns') : txt('app.statTable.ability') })}</span>${cols.map((c) => `<b>${fmt(effectBase(ef, c.stars, gd))}</b>`).join('')}</div>`);
  // Its chance to evade a monster entirely, which grows with the stars like a stat.
  if (evadeChance(gd, 1)) rows.push(`<div class="st-row"><span>${EFFECT_TAG.evade}</span>${cols.map((c) => `<b>${evadePct(evadeChance(gd, c.stars))}</b>`).join('')}</div>`);
  // Rows set a line apart below (a weapon's attack speed): shown at the same stars, but not what upgrading is about.
  const below = apart.map((a, i) => `<div class="st-row${i ? '' : ' st-apart'}"><span>${a.label}</span>${a.values.map((v) => `<b>${v}</b>`).join('')}</div>`);
  if (!rows.length && !below.length) return '';
  return `<div class="stat-table" style="--cols:${cols.length}"><div class="st-row st-head"><span></span>${cols.map((c) => `<b>${starLabel(c.label)}</b>`).join('')}</div>${rows.join('')}${below.join('')}</div>`;
}

/** Lines that read top to bottom: a label on the left, its text on the right. */
function lineTable(rows: Array<[string, string]>): string {
  return `<div class="stat-table" style="--cols:1">${rows.map(([k, v]) => `<div class="st-row"><span>${starLabel(k)}</span><b>${v}</b></div>`).join('')}</div>`;
}

function costHtml(g: Game, cost: Partial<Record<MaterialId, number>>, check = true): string {
  return (Object.entries(cost) as [MaterialId, number][])
    .map(([m, n]) =>
      check ? `<span class="${g.state.materials[m] < n ? 'short' : ''}">${gemHtml(m)}${fmt(g.state.materials[m])}/${fmt(n)}</span>` : `<span>${gemHtml(m)}${fmt(n)}</span>`,
    )
    .join('');
}

/**
 * A weapon type's icon in the guide: the sprite of its basic weapon (the first of its kind in the catalogue, the
 * plainest look at the type), so every type has its own, drawn like the weapons themselves.
 */
function classIcon(id: WeaponClass): string {
  const gd = GEAR.find((g) => g.weaponClass === id && !g.special);
  return gd ? gearIcon(gd).replace('class="gi"', 'class="ei"') : CLASS_ICONS[id];
}

const CLASS_ICONS: Record<WeaponClass, string> = {
  dagger: '🗡️',
  sword: '⚔️',
  glaive: '🪓',
  spear: '🔱',
  hammer: '🔨',
  shortbow: '🏹',
  longbow: '🏹',
  crossbow: '🎯',
  pistol: '🔫',
  rifle: '🔫',
  repeater: '💥',
  wand: '🪄',
  scepter: '🪬',
  staff: '🪵',
  focus: '💎',
  tome: '📖',
};

/** The status effect each damage type inflicts. */
const STATUS_NAMES: Partial<Record<DamageType, string>> = {
  physical: txt('app.STATUS_NAMES.bleeding'),
  fire: txt('app.STATUS_NAMES.burning'),
  acid: txt('app.STATUS_NAMES.acidPuddle'),
  frost: txt('app.STATUS_NAMES.chilled'),
  radiant: txt('app.STATUS_NAMES.radiantBurst'),
  poison: txt('app.STATUS_NAMES.poisoned'),
  arcane: txt('app.STATUS_NAMES.exposed'),
  decay: txt('app.STATUS_NAMES.decayAura'),
  lightning: txt('app.STATUS_NAMES.arcing'),
  void: txt('app.STATUS_NAMES.gravityWell'),
};

/** Short, player-facing traits of a weapon type for the Tutorials page: in words, or (Advanced Info) with its exact numbers. */
function weaponTraits(c: WeaponClassDef, advanced: boolean): string[] {
  const speed = (r: number) => (r >= 1.3 ? txt('app.speed.veryFast') : r >= 1 ? txt('app.speed.fast') : r >= 0.75 ? txt('app.speed.steady') : r >= 0.55 ? txt('app.speed.slow') : txt('app.speed.verySlow'));
  const knock = (k: number) => (k >= 300 ? txt('app.knock.extreme') : k >= 180 ? txt('app.knock.strong') : txt('app.knock.light'));
  const reach = (r: number) => (r >= 1.3 ? txt('app.reach.veryLong') : r >= 1.05 ? txt('app.reach.long') : r >= 0.8 ? txt('app.reach.medium') : txt('app.reach.short'));
  const deg = (rad: number) => `${Math.round((rad * 180) / Math.PI)}\u00b0`;
  const num = (n: number) => `${+n.toFixed(2)}`;
  const out: string[] = [];
  if (advanced) {
    out.push(`${txt('app.weaponTraits.attackSpeed', { v: num(c.rate) })}`);
    out.push(`${txt('app.weaponTraits.damage', { v: num(c.damage) })}`);
    if (c.attack === 'shot') out.push(`${txt('app.weaponTraits.range', { v: Math.round(c.range * 100) })}`);
    else if (c.attack === 'dagger') out.push(`${txt('app.weaponTraits.reachThrownOutTo', { reach: c.reach, v: Math.round(c.range * 100) })}`);
    else if (c.attack === 'stab') out.push(`${txt('app.weaponTraits.longWide', { reach: c.reach, width: c.width })}`);
    else if (c.attack === 'sweep') out.push(`${txt('app.weaponTraits.reachArc', { reach: c.reach, v: deg(c.arc ?? 0) })}`);
    else if (c.attack === 'slam' || c.attack === 'nova') out.push(`${txt('app.weaponTraits.radius', { reach: c.reach, wave: c.wave ? txt('app.weaponTraits.asAWave') : '' })}`);
    else out.push(txt('app.weaponTraits.wholeField'));
    if (c.thrusts) out.push(`${txt('app.weaponTraits.stabs', { thrusts: c.thrusts })}`);
    if (c.volley) out.push(`${txt('app.weaponTraits.boltVolleysFan', { volley: c.volley, v: deg(c.fan ?? 0) })}`);
    if (c.stack) out.push(`${txt('app.weaponTraits.perExtraBoltOn', { v: Math.round(c.stack * 100) })}`);
    if (c.pierce) out.push(`${txt('app.weaponTraits.pierces', { pierce: c.pierce })}`);
    if (c.followThrough) out.push(`${txt('app.weaponTraits.carriesOnPastIts', { followThrough: c.followThrough })}`);
    if (c.bounces) out.push(`${txt('app.weaponTraits.bounces', { bounces: c.bounces })}`);
    if (c.spell) out.push(`${txt('app.weaponTraits.spellEveryDamageWide', { v: c.spell.every + 1, v2: num(c.spell.damage), radius: c.spell.radius })}`);
    if (c.summon) out.push(`${txt('app.weaponTraits.chargesThroughTheCrowd', { v: num(c.summon.hit ?? 1) })}`);
    if (c.mag) out.push(`${txt('app.weaponTraits.thenAShotReload', { mag: c.mag, spell: c.spell ? 'casts' : 'shots', reload: c.reload })}`);
    if (c.knock) out.push(`${txt('app.weaponTraits.knockback', { knock: c.knock })}`);
    return out;
  }
  out.push(`⏱️ ${speed(c.rate)}`);
  out.push(`${txt('app.weaponTraits.hits', { v: c.damage >= 1.5 ? txt('app.weaponTraits.heavy') : c.damage <= 0.6 ? txt('app.weaponTraits.light') : txt('app.weaponTraits.medium') })}`);
  if (c.attack === 'shot') out.push(`${txt('app.weaponTraits.range2', { v: reach(c.range) })}`);
  else if (c.attack === 'dagger') out.push(txt('app.weaponTraits.closeOrThrown'));
  else if (c.attack === 'stab') out.push(txt('app.weaponTraits.longThrust'));
  else if (c.attack === 'sweep') out.push(txt('app.weaponTraits.closeSweep'));
  else if (c.attack === 'slam') out.push(txt('app.weaponTraits.slamsAllAround'));
  else if (c.attack === 'nova') out.push(c.wave ? txt('app.weaponTraits.aWaveOutward') : txt('app.weaponTraits.aroundTheHunter'));
  else out.push(txt('app.weaponTraits.wholeField'));
  if (c.thrusts) out.push(txt('app.weaponTraits.burstsOfStabs'));
  if (c.volley) out.push(txt('app.weaponTraits.volleys'));
  if (c.pierce) out.push(txt('app.weaponTraits.pierces2'));
  if (c.followThrough) out.push(txt('app.weaponTraits.followThrough'));
  if (c.bounces) out.push(txt('app.weaponTraits.bounces2'));
  if (c.spell) out.push(txt('app.weaponTraits.bigSpells'));
  if (c.summon) out.push(txt('app.weaponTraits.summons'));
  if (c.mag) out.push(c.spell ? txt('app.weaponTraits.rechargesAfterItsSpell') : txt('app.weaponTraits.reloads'));
  if (c.knock) out.push(`${txt('app.weaponTraits.knockback2', { v: knock(c.knock) })}`);
  return out;
}

/** An archetype's changes to its class, as exact modifiers (Advanced Info). */
function archetypeMods(a: WeaponArchetype): string[] {
  const num = (n: number) => `${+n.toFixed(2)}`;
  const out: string[] = [];
  const mul = (v: number | undefined, label: string) => v !== undefined && v !== 1 && out.push(`×${num(v)} ${label}`);
  mul(a.rate, txt('app.archetypeMods.attackSpeed'));
  mul(a.damage, 'damage');
  mul(a.range, 'range');
  mul(a.reach, 'reach');
  mul(a.arc, 'arc');
  mul(a.width, 'width');
  mul(a.knock, 'knockback');
  mul(a.fan, 'fan');
  mul(a.followThrough, 'follow-through');
  mul(a.reload, 'reload');
  if (a.crit) out.push(`${txt('app.archetypeMods.critChance', { v: Math.round(a.crit * 100) })}`);
  if (a.pierce) out.push(`${txt('app.archetypeMods.pierce', { pierce: a.pierce })}`);
  if (a.thrusts !== undefined) out.push(`${txt('ui.archetypeMods.stabs', { thrusts: a.thrusts })}`);
  if (a.volley !== undefined) out.push(`${txt('app.archetypeMods.boltVolleys', { volley: a.volley })}`);
  if (a.mag !== undefined) out.push(`${txt('app.archetypeMods.shotsBeforeReloading', { mag: a.mag })}`);
  if (a.bounces !== undefined) out.push(a.bounces ? `${txt('ui.archetypeMods.bounces', { bounces: a.bounces })}` : txt('app.archetypeMods.noBounces'));
  if (a.orb) out.push(txt('app.archetypeMods.leavesAnOrb'));
  if (a.spellEvery !== undefined) out.push(`${txt('app.archetypeMods.spellEvery', { v: a.spellEvery + 1 })}`);
  mul(a.spellDamage, txt('app.archetypeMods.spellDamage'));
  mul(a.spellRadius, txt('app.archetypeMods.spellSize'));
  mul(a.summonDuration, txt('app.archetypeMods.summonTime'));
  mul(a.summonBites, txt('app.archetypeMods.strikeDamage'));
  mul(a.summonSpeed, txt('app.archetypeMods.summonMoveSpeed'));
  return out;
}

/** A section title with the Filter button, a small square, in its corner. */
function titleWithFilter(title: HTMLElement, open: () => void): HTMLElement {
  const row = el('div', 'title-row');
  const btn = el('button', 'filter-btn filter-corner', '⚙️');
  btn.title = txt('app.titleWithFilter.filter');
  btn.setAttribute('aria-label', 'Filter');
  btn.addEventListener('click', open);
  row.append(title, btn);
  return row;
}
/** The Filter button in a pane's title row (the last of the corner buttons). */
const invFilterBtn = (pane: HTMLElement): HTMLElement => $('.filter-corner:last-child', pane.matches('.title-row') ? pane : $('.title-row', pane));

/** "Unbound" under an area's name, once it is. */
function areaTagHtml(g: Game, id: AreaId): string {
  const tag = g.areaTag(id);
  return tag ? `<small class="ub-under ub-name">${tag}</small>` : '';
}

function sectionTitle(text: string): HTMLElement {
  const t = el('div', 'section-title');
  t.innerHTML = `<span>${text}</span>`;
  return t;
}

function el(tag: string, cls = '', text = ''): HTMLElement {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
}

/**
 * A tree node's stats now and with one more rank: `lines` reads the real values, and the rank is bumped for a
 * moment to read the next ones (then put back). At max rank there's no next.
 */
function previewRanks(ranks: Record<string, number>, n: TreeNode, lines: () => string[]): { current: string[]; next: string[] | null } {
  const had = ranks[n.id];
  const rank = had ?? 0;
  const current = lines();
  if (rank >= n.maxRank) return { current, next: null };
  ranks[n.id] = rank + 1;
  try {
    return { current, next: lines() };
  } finally {
    if (had === undefined) delete ranks[n.id];
    else ranks[n.id] = had;
  }
}

/** "Current:" and "Next Rank:" (or "Max") under a node's description. */
/**
 * A line of text with each number in it ("+40%", "12", "1.5s") in its own span tagged `key:index`, so a card drawn
 * again can tell which numbers changed (and reveal just those). Leaves any HTML tags in it alone.
 */
function numSpans(text: string, key: string): string {
  let i = 0;
  return text.replace(/(<[^>]*>)|([+\-−]?\d[\d.,]*%?)/g, (m, tag: string | undefined) => (tag ? tag : `<span class="nv" data-k="${key}:${i++}">${m}</span>`));
}

const pctText = (v: number): string => `${+(v * 100).toFixed(1)}%`;

/** What a skill node gives at `rank` ranks, stat by stat ("+40% damage", "+2 shield charges"). */
function nodeBonusLines(n: TreeNode, rank: number): string[] {
  const out: string[] = [];
  const pct = (v: number) => `+${pctText(v)}`;
  for (const [stat, per] of Object.entries(n.effect) as Array<[TreeStat, number]>) {
    const v = per * rank;
    switch (stat) {
      case 'damage': out.push(`${txt('ui.nodeBonusLines.damage', { v: pct(v) })}`); break;
      case 'rate': out.push(`${txt('app.nodeBonusLines.attackSpeed', { v: pct(v) })}`); break;
      case 'recovery': out.push(`${txt('app.nodeBonusLines.stunTime', { v: pctText(1 - SKILL_RECOVERY ** v) })}`); break;
      case 'crit': out.push(`${txt('app.nodeBonusLines.critChance', { v: pct(v) })}`); break;
      case 'critDamage': out.push(`${txt('app.nodeBonusLines.critDamage', { v: pct(v) })}`); break;
      case 'range': out.push(`${txt('app.nodeBonusLines.range', { v: +v.toFixed(1) })}`); break;
      case 'pierce': out.push(`${txt('app.nodeBonusLines.pierce', { v })}`); break;
      case 'radius': out.push(`${txt('app.nodeBonusLines.areaSize', { v: pct(v) })}`); break;
      case 'bane': out.push(`${txt('app.nodeBonusLines.bonusDamage', { v: pct(v) })}`); break;
      case 'bolts': out.push(`${txt('app.nodeBonusLines.bloodBolts', { v: +v.toFixed(2) })}`); break;
      case 'guard': out.push(`${txt('app.nodeBonusLines.shieldCharge', { v, s: v === 1 ? '' : 's' })}`); break;
      case 'rally': out.push(`${txt('app.nodeBonusLines.shieldChargeForEvery', { v, s: v === 1 ? '' : 's' })}`); break;
      case 'gold': out.push(`${pct(v)} gold`); break;
      case 'drops': out.push(`${txt('app.nodeBonusLines.materialDrops', { v: pct(v) })}`); break;
      case 'tapPower': out.push(`${txt('app.nodeBonusLines.tapDamage', { v: pct(v) })}`); break;
      case 'tapSize': out.push(`${txt('app.nodeBonusLines.tapArea', { v: pct(v) })}`); break;
      case 'cooldown': out.push(`${txt('app.nodeBonusLines.cooldowns', { v: pctText(v) })}`); break;
      case 'duration': out.push(`${txt('app.nodeBonusLines.statusDuration', { v: pct(v) })}`); break;
      case 'multishot': out.push(`${txt('app.nodeBonusLines.extraShot', { v: +v.toFixed(2), s: v === 1 ? '' : 's' })}`); break;
      case 'bounces': out.push(`${txt('app.nodeBonusLines.bounce', { v, s: v === 1 ? '' : 's' })}`); break;
      case 'ghosts': out.push(`${txt('app.nodeBonusLines.ghostChance', { v: pct(v) })}`); break;
      default: {
        // A Guild Hunter's own skills (Pack Leader, Reverberate...).
        const line = perkLine(stat, v);
        if (line) out.push(line);
      }
    }
  }
  return out;
}

/** A monster's real stats behind an evolution node's effects. */
function evoStatLines(g: Game, id: EnemyId, n: TreeNode): string[] {
  const st = g.enemyStats(id);
  const evo = g.evo(id);
  const out: string[] = [];
  for (const stat of Object.keys(n.effect) as EvoStat[]) {
    switch (stat) {
      case 'hp': out.push(`${txt('app.evoStatLines.hp', { v: fmt(st.hp) })}`); break;
      case 'gold': out.push(`${txt('app.evoStatLines.gold', { v: fmt(st.gold) })}`); break;
      case 'drops': out.push(`${txt('app.evoStatLines.dropChance', { v: pctText(st.dropChance) })}`); break;
      case 'spawn': out.push(`${txt('app.evoStatLines.spawnsS', { v: +st.spawnRate.toFixed(2) })}`); break;
      case 'pack': {
        const [lo, hi] = g.packOf(id);
        out.push(`${txt('app.evoStatLines.hordeSize', { v: lo === hi ? lo : `${lo}–${hi}` })}`);
        break;
      }
      case 'speed': out.push(`${txt('app.evoStatLines.speed', { v: Math.round(st.speed) })}`); break;
      case 'split': out.push(`${txt('app.evoStatLines.splitChance', { v: pctText(st.split) })}`); break;
      case 'fireTrail': out.push(`${txt('app.evoStatLines.burningSticks', { v: pctText(st.fireTrail) })}`); break;
      case 'lunge': out.push(st.lunge ? txt('app.evoStatLines.lungesAtHunters') : txt('app.evoStatLines.noLunge')); break;
      case 'loot': out.push(`${txt('app.evoStatLines.lootChance', { v: pctText(evo.loot) })}`); break;
      case 'rise': out.push(`${txt('app.evoStatLines.riseChance', { v: pctText(st.rise) })}`); break;
      case 'burst': out.push(`${txt('app.evoStatLines.burstChance', { v: pctText(st.burst) })}`); break;
    }
  }
  return out;
}

/**
 * Mass Salvage's pick mark: the ✓ drawn to fill a 16×16 box (the font has no tick, so it's the system one, at the
 * size whose ink fits 16×16), its soft edges snapped to solid pixels and a 1px black edge added (18×18 in all), then
 * shown at 2× (CSS, pixelated) so it keeps the chunky pixel look of the rest of the art.
 */
let tickUrl: { font: string; url: string } | null = null;
function pixelTick(font: string): string {
  if (tickUrl?.font === font) return tickUrl.url;
  const N = 18;
  const c = document.createElement('canvas');
  c.width = c.height = N;
  const g = c.getContext('2d')!;
  g.font = `bold 34px ${font}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = '#fff';
  g.fillText('✓', N / 2, N / 2 + 1);
  const img = g.getImageData(0, 0, N, N);
  const d = img.data;
  const on = (x: number, y: number) => x >= 0 && y >= 0 && x < N && y < N && d[(y * N + x) * 4 + 3] >= 110;
  const ink = new Uint8Array(N * N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) ink[y * N + x] = on(x, y) ? 1 : 0;
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const i = (y * N + x) * 4;
      const edge = !ink[y * N + x] && [-1, 0, 1].some((dy) => [-1, 0, 1].some((dx) => ink[(y + dy) * N + x + dx] && x + dx >= 0 && x + dx < N && y + dy >= 0 && y + dy < N));
      const v = ink[y * N + x] ? 255 : 0;
      d[i] = d[i + 1] = d[i + 2] = v;
      d[i + 3] = ink[y * N + x] || edge ? 255 : 0;
    }
  g.putImageData(img, 0, 0);
  tickUrl = { font, url: c.toDataURL() };
  return tickUrl.url;
}
