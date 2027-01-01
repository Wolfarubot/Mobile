import { language } from '../core/lang';
import { plural, txt } from '../core/textRegistry';
import '../ui/texts';
import { buzz } from '../ui/haptics';
import { pixelShadow } from './pixelShadow';
import { battleSfx as sfx } from '../ui/sound';
import { MAGIC_SFX, SFX } from '../ui/sfxConfig';
import { detail, detailStep } from './detail';
import { drawFrame, mirrored } from './frameBounds';
import { ENEMIES, TOTEM_MAX_SEC, areaDef, BOOST_IDS, BOOSTS, DIVINE_FREEZE_SEC, gearTypeKey, tomeSummonType, unboundBase, DAMAGE_TYPES, FIELD_ZOOM, FLYING, gearDef, WEAPON_CLASSES, STATUS, enemyDef, eventDef, GUARDIAN_TIME, guardianName, hunterDef, materialDef, SIZE_SCALE, type AreaId, type DamageType, type EnemyId, type EnemyShape, type SummonType } from '../core/balance';
import { hyp, SHIELD_RUSH, newestOfKind, puddleKind, zoneKind, SIEGE_FIRE, SIEGE_ROWS, DICE_FLIGHT, DICE_REST, PLAYER_RADIUS, SHOT_RADIUS, SUMMON_RADIUS, TOME_LIFE, TOME_OPEN, type EnemyShot, type Summon, type SpellZone, type CooldownView, type FieldEvent, type Bullet, type BulletKind, type Enemy, type Field, type Helper, type Puddle, type Hazard, type Projection } from '../core/field';
import { MATERIAL_SPRITES } from '../core/materialSprites';
import { fmt } from '../core/format';
import type { Game, Shooter } from '../core/game';
import type { ClarityLevel, FxKey } from '../core/state';
import { filtered } from './canvasFilter';
import { canvasFont, CJK, fitCanvas, Fx, wrapCanvasText } from './fx';
import { effectImage, gearIconUrl, gearImage, hunterSheetImage, monsterSheetImage, sprite, spriteUrl } from './sprites';
import { HUNTER_SHEETS } from './hunterSheets';
import { EFFECTS, type EffectKey } from './effectSheets';
import { areaBackground, areaScene, drawVignette, RIFT_WINGS, type SceneProp } from './backgrounds';
import { GUARDIAN_ANIMS, GUARDIAN_DEATHS, GUARDIAN_HEADS, MONSTER_SHEETS, SHEETS, sheetRow, sideFlip, type MonsterSheet } from './monsterSheets';
import { GEAR_SPRITES } from '../core/gearSprites';
import { emojiIconKey } from '../ui/emojiIcons';
import { tintedIconUrl } from './cdIcons';
import { HUNTER_ICONS } from '../ui/hunterIcons';
import { drawFramedBar, TIMER_COLOR } from './hudBars';
import { outlineOf } from './outline';
import { DivinePanel } from './divinePanel';
import { KeptMap, KeptWeakMap, watchPicture, whenWiped, wipes } from './kept';

/** Frame heights (in its pixels) of an event's timer, a Guardian's health bar and the Guardian's timer. */
/**
 * Phantom weapons' look: how long one shows, and the sprite each uses, a Rare weapon of its kind (Lurker Spear, Bone
 * Knight Glaive, Dusk Blade, Sarcophagus Hammer), so a phantom never looks like starter gear.
 */
type PhantomWeapon = 'spear' | 'glaive' | 'sword' | 'hammer';
const PHANTOM_LIFE = 0.42;
const PHANTOM_SPRITES: Record<PhantomWeapon, string> = { spear: 'weapons-medieval/088', glaive: 'weapons4/016', sword: 'weapons-free/063', hammer: 'weapons/053' };

const EVENT_BAR_H = 9;
const HP_BAR_H = 15;
const TIME_BAR_H = 9;
/** About how wide the pick-up pop-ups get, for keeping them clear of the rest of the HUD. */
const GAIN_POPS_W = 90;

interface Pickup {
  x: number;
  y: number;
  vx: number;
  vy: number;
  t: number;
  color: string;
  size: number;
  gem: boolean;
}

interface Ring {
  x: number;
  y: number;
  t: number;
  /** Radius the ring grows to, color, and how long it lasts. */
  r: number;
  color: string;
  max: number;
  fill?: boolean;
  /** Grows from the centre (a focus's wave) instead of from 40% of its size. */
  grow?: boolean;
  /** Drawn as a circle of square pixels, with a fainter ring inside and a scatter of pixels across it. */
  pixel?: boolean;
  scatter?: Cell[];
}

interface Beam {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  width: number;
  t: number;
  /** Lightning: a jagged bolt (its kinks, as offsets across the line, fixed when it appears). */
  kinks?: number[];
}

/** The battlefield's zoom: set each frame from the area you're in (later areas are bigger, so zoomed out more). */
let Z = 0.6;

const OUTLINE = '#120c1c';
const SPRITE_SCALE = 2.4;
/** Pixels from head to toe of a top-down Hunter sprite (your Hunter's), drawn at the Hunter's size. */
const TOPDOWN_HEIGHT = 25;
/**
 * Hunters, monsters and their summons are drawn this much bigger than their world size: the Woods' Hunters at
 * a zoom of 1 (later areas still zoom out from there) while the view, ranges and hit areas stay as they are.
 */
const CHAR_SCALE = 1 / FIELD_ZOOM;
/** Animated walk sheets: the character's longer side, × the monster's radius (detailed art needs room). */
const SHEET_SCALE = 3.3;
/**
 * With more than CROWD_ON monsters on the field they're drawn without the Clarity Border (an extra image each; about
 * a tenth of the frame time in a crowd of a hundred), until fewer than CROWD_OFF are left.
 */
const CROWD_ON = 60;
const CROWD_OFF = 50;
/** A big summon is drawn this many times the size. */
const BIG_SUMMON_DRAW = 1.8;


/** Draws the survivor-style battlefield: the Hunter in the middle, the horde closing in. */
/** An image's negative (its colours inverted, its transparency kept). */
const negative = (img: HTMLImageElement | HTMLCanvasElement): HTMLCanvasElement | HTMLImageElement => filtered(img, 'invert(1)');
/** What turns a Hunter's sheet into their dark copy (Divine abilities' clones). */
const DARK_COPY = 'brightness(0.2) saturate(0)';

/** How long the field is held for the Divine abilities panel. */
const DIVINE_PRESS_MS = 500;

export class BattleView {
  private g: CanvasRenderingContext2D;
  private fx = new Fx();
  private pickups: Pickup[] = [];
  private rings: Ring[] = [];
  /** The Time Eater's strikes on the ground as it persists: a flash, a ring rolling out and cracks, at (x, y). */
  private quakes: Array<{ x: number; y: number; r: number; t: number; max: number; color: string; cracks: number[] }> = [];
  /** Ba'al's sound waves: a ring of music notes swelling out to its reach, then fading. */
  private noteRings: Array<{ x: number; y: number; max: number; time: number; t: number; color: string }> = [];
  /** Lasting ground on its way out of (or back into) what's drawn: how see-through it is, 0 to 1 (see groundShown). */
  private groundFade = new WeakMap<object, number>();
  /** The lasting ground drawn last frame. */
  private groundLast: { puddles: object[]; zones: object[] } = { puddles: [], zones: [] };
  private groundAt = 0;
  /** When each puddle first appeared (for its bubbles' animation). */
  private puddleBorn = new WeakMap<object, { at: number; look: number }>();
  /** Explosions (fireballs, staff spells): a burst of fiery squares that spreads and fades. */
  private blasts: Array<{ x: number; y: number; r: number; t: number; cells: Cell[]; colors: string[] }> = [];
  private beams: Beam[] = [];
  /** Animated magic effects playing once (explosions, strikes, puffs): see effectSheets.ts. */
  private anims: Anim[] = [];
  /** Spear thrusts: a streak turned along the stab. */
  private strikes: Strike[] = [];
  /** Phantom weapons (Phantom Spear, Glaive, Sword, Hammer) thrusting, sweeping or slamming, with their age. */
  private phantoms: Array<{ weapon: PhantomWeapon; x: number; y: number; a: number; r: number; arc: number; color: string; t: number }> = [];
  /** Ability cooldown icons, overlaid on the battlefield. */
  private cooldownBar: CooldownBar;
  /** The Divine abilities panel (a long press on the field), and the press being held. */
  private divinePanel: DivinePanel;
  private pressTimer = 0;
  private pressAt: { x: number; y: number; id: number } | null = null;
  /** Melee sweeps and swipes: a fading arc in front of the attacker. */
  /** Each Hunter's last weapon attack (seconds since, and the angle), for the held-weapon animation. */
  private swings = new Map<Shooter, { t: number; a: number }>();
  /** The current scene's big objects (null until its pictures load), and the obstacles made from them. */
  private sceneProps: SceneProp[] | null = null;
  /** Seconds into the Time Eater's entrance (-1 when it isn't playing). */
  private reveal = -1;
  /** The Rift's wings are gone for good once the Time Eater has come down to fight (its first challenge on). */
  private get revealed(): boolean {
    return (this.game.state.events['guardian-rift']?.runs ?? 0) > 0 && this.reveal < 0;
  }
  /** Fallen Guardians playing their death where they fell (a copy of the Guardian as it was, and when it fell). */
  private falls: Array<{ e: Enemy; at: number; /** Fading into particles (the Time Eater persisting) rather than its death. */ dissolve?: boolean }> = [];
  private sweeps: Array<{ x: number; y: number; a: number; arc: number; r: number; color: string; t: number; blade?: boolean }> = [];
  private time = 0;
  private shake = 0;
  private stunTextCooldown = 0;
  private banner: { text: string; color: string; life: number; sub: string; wrapped?: { w: number; lines: string[]; px: number } } | null = null;
  private w = 0;
  private h = 0;
  private specks: Array<{ x: number; y: number; r: number }> = [];

  private cssSize: [number, number] | null = null;
  /** The painted ground drawn last, looked at now and then to see it's still there (kept.ts). */
  private sceneGround: HTMLCanvasElement | null = null;
  private resize: ResizeObserver;
  /** Drawn and tapped: false for your own view while another area is observed, and for a closed observer. */
  active = true;

  constructor(
    private canvas: HTMLCanvasElement,
    private game: Game,
    private field: Field,
  ) {
    this.g = canvas.getContext('2d')!;
    // The canvas's CSS size, kept up to date here: measuring it every frame forced the page to lay out again
    // whenever the menus had changed.
    watchPicture(() => this.sceneGround);
    this.resize = new ResizeObserver(() => (this.cssSize = [canvas.clientWidth, canvas.clientHeight]));
    this.resize.observe(canvas);
    this.cooldownBar = new CooldownBar(canvas.parentElement!, game, field);
    this.divinePanel = new DivinePanel(canvas.parentElement!, game, field);
    this.fx.textScale = CHAR_SCALE;
    // Static ground detail in normalized coords, so it scales with the view.
    for (let i = 0; i < 70; i++) this.specks.push({ x: Math.random(), y: Math.random(), r: 1 + Math.random() * 3 });

    canvas.addEventListener('pointerdown', (e) => {
      // Only the view being drawn takes taps (not yours while another area's field is observed).
      if (!this.active) return;
      e.preventDefault();
      const r = canvas.getBoundingClientRect();
      // Screen -> world (the field is drawn zoomed out around the center).
      this.field.tap((e.clientX - r.left - this.w / 2) / Z, (e.clientY - r.top - this.h / 2) / Z);
      buzz();
      // Held still: the Divine abilities panel.
      clearTimeout(this.pressTimer);
      this.pressAt = { x: e.clientX, y: e.clientY, id: e.pointerId };
      this.pressTimer = window.setTimeout(() => {
        this.pressAt = null;
        if (this.active && this.divinePanel.show()) buzz();
      }, DIVINE_PRESS_MS);
    });
    const unpress = () => {
      clearTimeout(this.pressTimer);
      this.pressAt = null;
    };
    for (const t of ['pointerup', 'pointercancel', 'pointerleave'] as const) canvas.addEventListener(t, unpress);
    canvas.addEventListener('pointermove', (e) => {
      if (this.pressAt && e.pointerId === this.pressAt.id && hyp(e.clientX - this.pressAt.x, e.clientY - this.pressAt.y) > 12) unpress();
    });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());

    game.on((e) => {
      if (e.type === 'guardianFail') this.showBanner(txt('battle.constructor.theGuardianRetreats'), '#ffb04d');
      if (e.type === 'areaUnlocked') this.showBanner(txt('battle.constructor.areaUnlocked', { area: areaDef(e.area).name }), '#9fe0ff');
      else if (e.type === 'finalGuardian') this.showBanner(e.slain ? txt('battle.constructor.theTimeEaterIs') : txt('battle.constructor.theTimeEaterPersists'), e.slain ? '#ffe36e' : '#ff3a3a');
      if (e.type === 'unlock') this.showBanner(`${txt('battle.constructor.sNowRoam', { names: plural(enemyDef(e.enemy).name) })}`, enemyDef(e.enemy).color);
      // The Time Eater's first challenge: the Rift shakes, the great wings looming over it lift away, and it walks
      // in from where they were (it had been watching all along).
      if (e.type === 'guardianChallenge' && game.area === 'rift' && (game.state.events['guardian-rift']?.runs ?? 0) === 1) {
        this.reveal = 0;
        this.field.bossHold = REVEAL.spawn;
        this.field.bossFrom = { x: 0, y: this.field.top - 20 };
      }
      if (e.type === 'travel') {
        this.pickups = [];
        this.falls = [];
        // (The first time in an area since it became Unbound has a show of its own: AppUI.unboundReveal.)
        if (!game.newlyUnbound) this.showBanner(areaDef(game.area).name, '#ffffff', game.areaTag(game.area));
      }
      if (e.type === 'eventStart' && eventDef(e.event).kind !== 'guardian') this.showBanner(`${eventDef(e.event).name}!`, '#7be07b');
      if (e.type === 'eventEnd') this.showBanner(`${txt('battle.constructor.isOver', { eventDef: eventDef(e.event).name })}`, '#c9c2dc');
    });
  }

  /** Shows or hides this view (its cooldown icons with it) while another one is drawn on the same canvas. */
  setActive(on: boolean): void {
    this.active = on;
    this.cooldownBar.el.style.visibility = on ? '' : 'hidden';
    if (!on) this.divinePanel.close();
  }

  /** An observer's view is closed: its overlay and listeners go. */
  dispose(): void {
    this.active = false;
    this.resize.disconnect();
    this.cooldownBar.el.remove();
    this.divinePanel.el.remove();
  }

  /** `sub`: a smaller line under it (an Unbound area's tag). */
  showBanner(text: string, color: string, sub = ''): void {
    this.banner = { text, color, life: 0, sub };
  }

  /** Seconds an announcement stays: longer when it takes more than one line. */
  private bannerTime(b: { wrapped?: { lines: string[] } }): number {
    return 2 + 0.6 * ((b.wrapped?.lines.length ?? 1) - 1);
  }

  update(dt: number): void {
    this.time += dt;
    this.shake = Math.max(0, this.shake - dt);
    if (this.reveal >= 0) {
      this.reveal += dt;
      // the ground rumbling while the wings lift away
      if (this.reveal < REVEAL.shake) this.shake = Math.max(this.shake, 0.35 + 0.25 * Math.sin(this.reveal * 9));
      if (this.reveal >= REVEAL.spawn) this.reveal = -1;
    }
    this.stunTextCooldown = Math.max(0, this.stunTextCooldown - dt);
    if (this.banner) {
      this.banner.life += dt;
      if (this.banner.life > this.bannerTime(this.banner)) this.banner = null;
    }

    this.fx.busy = this.field.enemies.length > BUSY_ENEMIES;
    for (const e of this.field.drainEvents()) {
      switch (e.type) {
        case 'hit':
          // Weak spots get bigger numbers (and show more often); resisted hits smaller ones. Each kind can be
          // switched off in Settings.
          if (!this.fxOn(e.crit ? 'dmgCrit' : e.affinity === 'weak' ? 'dmgWeak' : e.affinity === 'resist' ? 'dmgResist' : 'dmgNormal')) break;
          if (e.crit) this.fx.text(e.x, e.y, fmt(e.dmg), '#ff5a5a', e.affinity === 'weak' ? 14 : 12, 0.6);
          else if (e.affinity === 'weak') {
            if (Math.random() < 0.5) this.fx.text(e.x, e.y, `${fmt(e.dmg)}!`, DAMAGE_TYPES[e.dtype].color, 10.5, 0.55);
          } else if (Math.random() < 0.25) this.fx.text(e.x, e.y, fmt(e.dmg), DAMAGE_TYPES[e.dtype].color, e.affinity === 'resist' ? 7 : 8.5, 0.5);
          break;
        case 'say':
          this.fx.text(e.x, e.y, e.text, e.color, e.size, 0.8);
          break;
        case 'kill': {
          const color = e.boss ? '#ffd34d' : enemyDef(e.enemy).color;
          sfx(e.boss ? 'guardianKill' : 'kill');
          // A crowded field (a strong team mowing down a weak area) kills hundreds a second: then a fallen monster
          // just vanishes, with no puff, a few sparks and only some of its gold flying over (the gold is yours
          // either way). Guardians always get the full show.
          const busy = !e.boss && (this.field.enemies.length > BUSY_ENEMIES || this.anims.length > BUSY_ANIMS);
          // A Guardian with a death in its pack plays it where it fell (no puff hiding it).
          const deathSheet = e.foe && guardianDeath(e.foe);
          // The Time Eater persisting fades away into red motes instead.
          if (e.foe?.persist) this.falls.push({ e: { ...e.foe, flash: 0, gm: undefined, phased: false }, at: this.time, dissolve: true });
          else if (deathSheet) this.falls.push({ e: { ...e.foe!, flash: 0, anim: undefined, gm: undefined, phased: false }, at: this.time });
          else if (this.fancy && !busy && (detail.puffs || e.boss)) this.playEffect('puff', e.x, e.y, e.boss ? 90 : 26, 'center', 22);
          this.fx.burst(e.x, e.y, color, e.boss ? 40 : busy ? 2 : 8, e.boss ? 260 : 140, e.boss ? 5 : 3, 0);
          if (e.reward.gold > 0 && (e.boss || this.coinBudget(busy))) this.dropPickup(e.x, e.y, '#ffd34d', false, e.boss ? 12 : 1);
          // Its material flies over too (a few gems for a big drop; one, or none past the cap, on a busy field).
          if (e.reward.material && this.pickups.length < Math.min(MAX_PICKUPS, detail.pickups)) this.dropPickup(e.x, e.y, materialDef(e.reward.material).color, true, busy ? 1 : Math.min(8, e.reward.amount));
          if (e.boss) this.shake = 0.4;
          break;
        }
        case 'blast':
          sfx('tap');
          // An elemental tap ability also sounds like its element.
          if (e.color && e.color !== '#f4f4f4') sfx(MAGIC_SFX[elementOf(e.color)]);
          // An elemental tap ability gets its spell on the tap that sets it off (when it's ready): Flame Burst's
          // explosion, Thunderclap's lightning strike, Frost Nova's falling ice shard. Otherwise just the
          // tap's ring, in its element's colour.
          if (this.fancy && e.spell && e.color === DAMAGE_TYPES.fire.color) this.playEffect('explosion', e.x, e.y, this.game.tapRadius * 2);
          else if (this.fancy && e.spell && e.color === DAMAGE_TYPES.lightning.color) this.playEffect('lightning', e.x, e.y + 6, this.game.tapRadius * 2.4, 'bottom', 22);
          else if (this.fancy && e.spell && e.color === DAMAGE_TYPES.frost.color) this.playEffect('icespikes', e.x, e.y + this.game.tapRadius * 0.5, this.game.tapRadius * 1.8, 'bottom', 24);
          this.rings.push({ x: e.x, y: e.y, t: 0, r: this.game.tapRadius, color: e.color ? hexRgb(e.color) : '255,255,255', max: 0.25 });
          if (e.color) this.fx.burst(e.x, e.y, e.color, 10, 160, 3, 0);
          break;
        case 'explode': {
          const radiant = e.color === DAMAGE_TYPES.radiant.color;
          // A spell's blast sounds like its element (if that has a sound); other blasts, a plain explosion.
          if (e.magic && SFX[MAGIC_SFX[e.magic]].clip) sfx(MAGIC_SFX[e.magic]);
          else sfx('explosion');
          if (radiant && !this.fxOn('radiant')) break;
          if (this.game.state.settings.aoeStyle === 'basic') {
            this.rings.push({ x: e.x, y: e.y, t: 0, r: e.r, color: radiant ? '255,227,110' : '255,138,61', max: 0.3, fill: true });
            this.fx.burst(e.x, e.y, '#ffb04d', 8, 160, 3, 0);
          } else if (radiant) this.playEffect('sunstrike', e.x, e.y + e.r * 0.3, e.r * 2.2, 'bottom', 22);
          // Id's void bolts burst in their own colour.
          else if (e.tint) this.playEffect('explosion', e.x, e.y, e.r * 2.3, 'center', 22, 0, 1, e.tint);
          else this.playEffect('explosion', e.x, e.y, e.r * 2.3);
          break;
        }
        case 'nova':
          // A gear pulse: lightning's crackling sphere, fire's flaming one, or the flaming one in any other element's colour,
          // see-through and fading in and out (robes pulse often, so it shouldn't cover the fight).
          if (e.pulse && this.fancy) {
            if (e.pulse === 'lightning') this.playEffect('lightsphere', e.x, e.y, e.r * 2, 'center', 24, 0, PULSE_ALPHA, undefined, undefined, true);
            else if (e.pulse === 'fire') this.playEffect('flamesphere', e.x, e.y, e.r * 2, 'center', 24, 0, PULSE_ALPHA, undefined, undefined, true);
            else this.playEffect('flamesphere-grey', e.x, e.y, e.r * 2, 'center', 24, 0, PULSE_ALPHA, e.color, undefined, true);
            break;
          }
          // A Focus's burst: a shockwave ring in its element's colour (Fancy).
          if (e.burst && this.fancy) {
            this.playEffect('shockwave', e.x, e.y, e.r * 2.2, 'center', 22, 2, 0.5, e.color);
            break;
          }
          if (this.game.state.settings.aoeStyle === 'basic') this.rings.push({ x: e.x, y: e.y, t: 0, r: e.r, color: hexRgb(e.color ?? '#fff0be'), max: 0.35 });
          else this.rings.push({ x: e.x, y: e.y, t: 0, r: e.r, color: hexRgb(e.color ?? '#fff0be'), max: 0.4, pixel: true });
          break;
        case 'gstrike':
          this.guardianStrikeFx(e.hz);
          break;
        case 'impact':
          // A magic shot or spell bolt landing: a fireball's burst, a lightning crackle, a rock's crash, an icicle shattering.
          if (!this.fancy) break;
          if (e.art === 'fire' && e.kind !== 'rock') this.playEffect('fireboom', e.x, e.y, 30, 'center', 22, 0, 1, undefined, e.a);
          else if (e.art === 'lightning' && e.kind !== 'rock') this.playEffect('lightningburst', e.x, e.y, 30, 'center', 26, 2);
          else if (e.art === 'frost' && e.kind !== 'rock') this.playEffect('iceburst', e.x, e.y, 24, 'center', 20);
          else if (e.kind === 'rock') this.playEffect('rockfist', e.x, e.y + 6, 34, 'center', 24, 6);
          break;
        case 'beam':
          // A spear's thrust: a white streak shooting out along the stab.
          if (this.fancy && e.thrust) {
            const len = hyp(e.x2 - e.x1, e.y2 - e.y1);
            this.strikes.push({ key: 'thrust', x: e.x1, y: e.y1, a: Math.atan2(e.y2 - e.y1, e.x2 - e.x1), len, thick: Math.max(10, e.width * 1.5), t: 0, color: e.color });
            break;
          }
          // Lightning called down from the sky (Thunder Amulet, Thunder Call) strikes as a bolt.
          if (e.zigzag && e.y2 - e.y1 > 150) sfx('magicLightning');
          if (this.fancy && e.zigzag && e.y2 - e.y1 > 150) {
            this.playEffect('lightning', e.x2, e.y2 + 4, 70, 'bottom', 22);
            break;
          }
          this.beams.push({ ...e, t: 0, kinks: e.zigzag ? Array.from({ length: 6 }, () => (Math.random() - 0.5) * 16) : undefined });
          break;
        case 'wave':
          if (e.notes) this.noteRings.push({ x: e.x, y: e.y, max: e.r, time: e.time, t: 0, color: e.color });
          else this.rings.push({ x: e.x, y: e.y, t: 0, r: e.r, color: hexRgb(e.color), max: e.time + 0.1, grow: true });
          break;
        case 'breakFree':
          // Your Hunter's shockwave breaking the Bound Time Eater's stopped time: a gold blast bursting out from them,
          // rings racing to the field's edges, sparks and a jolt.
          this.shake = Math.max(this.shake, 0.6);
          sfx('guardianKill');
          this.playEffect('shockwave', e.x, e.y, 560, 'center', 14, 0, 1, '#ffe36e');
          this.playEffect('shockwave', e.x, e.y, 300, 'center', 18, 0, 1, '#ffffff');
          this.rings.push({ x: e.x, y: e.y, t: 0, r: 900, color: '255,227,110', max: 0.7, grow: true });
          this.rings.push({ x: e.x, y: e.y, t: 0, r: 700, color: '255,255,255', max: 0.5, grow: true });
          this.fx.burst(e.x, e.y, '#ffe36e', 30, 420, 4, 600, true);
          break;
        case 'quake': {
          // The Time Eater strikes the ground: a jolt, rubble thrown up, and the ground flashing and cracking.
          this.shake = Math.max(this.shake, e.big ? 0.9 : 0.35);
          sfx(e.big ? 'guardianKill' : 'explosion');
          const n = e.big ? 10 : 6;
          // At its feet, as big as it's drawn.
          const size = e.foe.r * SIZE_SCALE[enemyDef(e.foe.type).size ?? 'medium'] * (e.foe.scale ?? 1) * SHEET_SCALE * CHAR_SCALE;
          const y = e.y + size * QUAKE_FEET;
          this.quakes.push({ x: e.x, y, r: e.r * size, t: 0, max: e.big ? 0.9 : 0.45, color: hexRgb(e.color), cracks: Array.from({ length: n }, (_, i) => ((i + Math.random() * 0.6) / n) * Math.PI * 2) });
          this.fx.burst(e.x, y, '#6a5a72', e.big ? 30 : 12, e.big ? 420 : 240, 5, 700, true);
          this.fx.burst(e.x, y, e.big ? '#ff5a4a' : '#c8b8ff', e.big ? 20 : 6, e.big ? 360 : 200, 3, 500, true);
          break;
        }
        case 'slam':
          // A hammer's ground slam: an impact that bursts into a shockwave ring (a plain ring in Basic), dust
          // kicked up all around, and a jolt.
          // The sheet's first frames gather energy before it bursts: a hammer just bursts, so start there.
          if (this.fancy) this.playEffect('smash', e.x, e.y, e.r * 2.1, 'center', 26, SMASH_START, 0.55, e.color);
          else this.rings.push({ x: e.x, y: e.y, t: 0, r: e.r, color: e.color === PHYSICAL_COLOR ? '232,216,176' : hexRgb(e.color), max: 0.35 });
          for (let i = 0; i < 10; i++) {
            const a = (i / 10) * Math.PI * 2;
            this.fx.burst(e.x + Math.cos(a) * e.r * 0.6, e.y + Math.sin(a) * e.r * 0.6, i % 2 ? '#c8b48a' : '#8a7a5a', 2, 90, 4, 300, true);
          }
          this.shake = Math.max(this.shake, 0.16);
          break;
        case 'phantom':
          this.phantoms.push({ ...e, t: 0 });
          if (e.weapon === 'hammer') this.shake = Math.max(this.shake, 0.14);
          break;
        case 'punch':
          // A golden fist shoots out of a portal on Sciirj toward the monster.
          if (this.fancy) this.strikes.push({ key: 'fist', x: e.x, y: e.y, a: e.a, len: e.r * 0.75, thick: 0, t: 0 });
          this.shake = Math.max(this.shake, 0.14);
          break;
        case 'sweep':
          this.sweeps.push({ ...e, t: 0 });
          if (e.heavy) this.shake = Math.max(this.shake, 0.12); // a hammer's smash
          break;
        case 'attack': {
          this.swings.set(e.who, { t: 0, a: e.a });
          // A bow, a gun or a bare-handed bolt is a shot; a blade, spear or hammer a swing (a nova or a summon, neither).
          const how = this.game.weaponClassOf(e.who)?.attack ?? 'shot';
          if (how === 'shot') sfx('rangedShot');
          else if (how !== 'nova' && how !== 'summon') sfx('meleeSwing');
          break;
        }
        case 'reload':
          break; // drawn each frame as "RELOADING!" (drawReloads)
        case 'bless':
          this.blessFx(e);
          break;
        case 'rally':
          // A Robe's Rally: a golden flare round the Hunter, and a few motes rising off them.
          this.rings.push({ x: e.x, y: e.y, t: 0, r: 26, color: '255,206,84', max: 0.35, fill: true });
          if (this.fancy) this.fx.burst(e.x, e.y, Math.random() < 0.5 ? '#ffd970' : '#fff1b8', 6, 70, 2.5, -90, true);
          break;
        case 'dodge':
          this.fx.text(e.x, e.y - 30, 'DODGE', '#c8f0ff', 12, 0.6);
          break;
        case 'enemyShot':
          this.fx.burst(e.x, e.y, '#b07ce0', 4, 50, 2, 0);
          break;
        case 'swallow':
          // Pulled into a gravity well: it collapses inward in a puff of violet.
          this.fx.burst(e.x, e.y, '#ff5fd7', 7, -80, 2, 0, true);
          this.fx.burst(e.x, e.y, '#3a1a5a', 5, 50, 3, 0, true);
          break;
        case 'parry':
          // Smashed out of the air: a spray of sparks and shards.
          this.fx.burst(e.x, e.y, '#fff4d0', 8, 150, 2, 0, true);
          this.fx.burst(e.x, e.y, '#b07ce0', 6, 90, 3, 0, true);
          this.fx.text(e.x, e.y - 14, 'BREAK', '#fff4d0', 10, 0.5);
          break;
        case 'deflect': {
          // Glances off the shield: a flash of the shield and the bolt's sparks thrown off to the side.
          const h = e.who === this.field.lead ? { x: 0, y: 0 } : (this.field.helpers.find((x) => x.id === e.who) ?? { x: 0, y: 0 });
          if (this.fancy) this.playEffect('shield', h.x, h.y, (PLAYER_RADIUS * CHAR_SCALE + 12) * 2, 'center', 24);
          else this.rings.push({ x: h.x, y: h.y, t: 0, r: PLAYER_RADIUS * CHAR_SCALE + 10, color: '200,220,255', max: 0.3 });
          for (let i = 0; i < 6; i++) this.fx.burst(e.x + Math.cos(e.a) * i * 5, e.y + Math.sin(e.a) * i * 5, i % 2 ? '#d8e8ff' : '#b07ce0', 1, 60, 2.5, 0, true);
          this.fx.text(h.x, h.y - PLAYER_RADIUS * CHAR_SCALE - 22, 'DEFLECT', '#d8e8ff', 12, 0.6);
          break;
        }
        case 'deathBurst':
          // A monster bursting as it dies: its colour flung out every way, reaching about as far as the burst hurts.
          this.fx.burst(e.x, e.y, e.color, this.fancy ? 26 : 12, e.r * 4, 4, 0, true);
          this.fx.burst(e.x, e.y, shade(e.color, 0.35), this.fancy ? 10 : 4, e.r * 2.5, 3, 0, true);
          break;
        case 'thorns':
          // Thorny vines lashing up round whoever reached the wearer.
          if (this.fancy) this.playEffect('vines', e.x, e.y + e.r * 0.6, Math.max(40, e.r * 3.2), 'bottom', 24);
          break;
        case 'guard':
          sfx('block');
          if (this.fancy) this.playEffect('shield', e.x, e.y, (PLAYER_RADIUS * CHAR_SCALE + 12) * 2, 'center', 24);
          else this.rings.push({ x: e.x, y: e.y, t: 0, r: PLAYER_RADIUS * CHAR_SCALE + 10, color: '255,232,163', max: 0.3 });
          this.fx.text(e.x, e.y - 30, 'BLOCK', '#ffe8a3', 12, 0.6);
          break;
        case 'boss':
          sfx('guardianAppears');
          this.shake = 0.3;
          this.showBanner(txt('battle.update.theGuardianAppears'), '#ff5a6a');
          break;
        case 'stun':
          sfx(e.who === 'main' ? 'stunned' : 'allyStunned');
          this.shake = Math.max(this.shake, e.boss ? 0.35 : 0.15);
          this.fx.burst(e.x, e.y, '#ffe066', 6, 120, 2, 0);
          if (e.who === this.field.lead && this.stunTextCooldown <= 0) {
            this.fx.text(0, -PLAYER_RADIUS * CHAR_SCALE - 26, txt('battle.update.stunned'), '#ffe066', 16, 0.8);
            this.stunTextCooldown = 1;
          } else if (e.who !== this.field.lead) {
            const h = this.field.helpers.find((x) => x.id === e.who);
            if (h) this.fx.text(h.x, h.y - PLAYER_RADIUS * CHAR_SCALE - 22, txt('battle.update.stunned'), '#ffe066', 14, 0.8);
          }
          break;
        case 'spell':
          sfx(MAGIC_SFX[elementOf(e.color)]);
          this.spellEvent(e);
          break;
        case 'escape': {
          // A puff at the screen edge where the loot got away.
          const hw = this.w / 2 / Z;
          const hh = this.h / 2 / Z;
          const x = Math.max(-hw + 10, Math.min(hw - 10, e.x));
          const y = Math.max(-hh + 10, Math.min(hh - 10, e.y));
          this.fx.burst(x, y, 'rgba(200,200,220,0.8)', 5, 60, 3, 0);
          break;
        }
      }
    }

    for (const p of this.pickups) {
      p.t += dt;
      if (p.t < 0.35) {
        const drag = 0.01 ** dt;
        p.vx *= drag;
        p.vy *= drag;
      } else {
        // Vacuum toward the Hunter, accelerating.
        const d = hyp(p.x, p.y) || 1;
        const speed = 200 + (p.t - 0.35) * 900;
        p.vx = (-p.x / d) * speed;
        p.vy = (-p.y / d) * speed;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
    this.pickups = this.pickups.filter((p) => p.t < 0.35 || hyp(p.x, p.y) > PLAYER_RADIUS);
    // At most so many at once: the oldest, nearly faded, go first.
    const trim = (list: unknown[], most: number): void => {
      if (list.length > most) list.splice(0, list.length - most);
    };
    trim(this.rings, detail.rings);
    trim(this.beams, detail.beams);
    trim(this.sweeps, detail.beams);
    trim(this.strikes, detail.beams);
    trim(this.phantoms, detail.beams);
    for (const r of this.rings) r.t += dt;
    for (const q of this.quakes) q.t += dt;
    this.quakes = this.quakes.filter((q) => q.t < q.max);
    for (const b of this.blasts) b.t += dt;
    this.blasts = this.blasts.filter((b) => b.t < BLAST_TIME);
    for (const a of this.anims) {
      a.t += dt;
      if (a.t < 0) continue;
      if (a.vx) a.x += a.vx * dt;
      if (a.vy) a.y += a.vy * dt;
    }
    this.anims = this.anims.filter((a) => a.start + a.t * a.fps < EFFECTS[a.key].frames);
    this.emitTrails(dt);
    for (const st of this.strikes) st.t += dt;
    for (const p of this.phantoms) p.t += dt;
    this.phantoms = this.phantoms.filter((p) => p.t < PHANTOM_LIFE);
    for (const n of this.noteRings) n.t += dt;
    this.noteRings = this.noteRings.filter((n) => n.t < n.time + NOTE_RING_FADE);
    this.strikes = this.strikes.filter((st) => st.t * STRIKE_FPS[st.key] < EFFECTS[st.key].frames);
    this.rings = this.rings.filter((r) => r.t < r.max);
    for (const b of this.beams) b.t += dt;
    this.beams = this.beams.filter((b) => b.t < 0.25);
    for (const sw of this.swings.values()) sw.t += dt;
    for (const w of this.sweeps) w.t += dt;
    this.sweeps = this.sweeps.filter((w) => w.t < 0.2);
    this.fx.update(dt);
  }

  /**
   * Guardian moves' telegraphs: where a strike is about to land, a red patch filling in as it comes (a circle, a
   * lane, a cone, or the whole field's edges glowing for one that reaches every Hunter).
   */
  private drawHazards(g: CanvasRenderingContext2D): void {
    for (const hz of this.field.hazards) {
      const k = 1 - Math.max(0, hz.t) / Math.max(0.01, hz.max); // 0 → 1 as it comes
      const pulse = 0.5 + 0.5 * Math.sin(this.time * 18);
      g.save();
      g.fillStyle = `rgba(230,40,40,${0.12 + 0.22 * k})`;
      g.strokeStyle = `rgba(255,90,70,${0.5 + 0.4 * pulse})`;
      g.lineWidth = 2;
      if (hz.kind === 'circle') {
        g.beginPath();
        g.arc(hz.x, hz.y, hz.r, 0, Math.PI * 2);
        g.fill();
        g.stroke();
        g.beginPath();
        g.arc(hz.x, hz.y, hz.r * k, 0, Math.PI * 2);
        g.fillStyle = `rgba(255,70,60,${0.18 + 0.2 * k})`;
        g.fill();
      } else if (hz.kind === 'line') {
        g.translate(hz.x, hz.y);
        g.rotate(hz.a);
        g.fillRect(0, -hz.w / 2, hz.len, hz.w);
        g.strokeRect(0, -hz.w / 2, hz.len, hz.w);
        g.fillStyle = `rgba(255,70,60,${0.2 * k})`;
        g.fillRect(0, (-hz.w / 2) * k, hz.len, hz.w * k);
      } else if (hz.kind === 'cone') {
        g.beginPath();
        g.moveTo(hz.x, hz.y);
        g.arc(hz.x, hz.y, hz.r, hz.a - hz.arc / 2, hz.a + hz.arc / 2);
        g.closePath();
        g.fill();
        g.stroke();
      } else {
        // Every Hunter: the field's edges glow red, stronger as it comes.
        const W = this.w / Z;
        const H = this.h / Z;
        const grad = g.createRadialGradient(0, 0, Math.min(W, H) * 0.25, 0, 0, hyp(W, H) * 0.6);
        grad.addColorStop(0, 'rgba(230,40,40,0)');
        grad.addColorStop(1, `rgba(230,40,40,${0.25 + 0.35 * k * (0.6 + 0.4 * pulse)})`);
        g.fillStyle = grad;
        g.fillRect(-W / 2, -H / 2, W, H);
      }
      g.restore();
    }
  }

  /** Fallen Guardians: their death played through, the last frame held a moment, then fading away. */
  private drawFalls(g: CanvasRenderingContext2D): void {
    this.falls = this.falls.filter((f) => {
      if (f.dissolve) return this.time - f.at < DISSOLVE.time;
      const n = GUARDIAN_DEATHS[guardianDeath(f.e)!];
      return this.time - f.at < n / DEATH_FPS + DEATH_HOLD + DEATH_FADE;
    });
    for (const f of this.falls) {
      const t = this.time - f.at;
      if (f.dissolve) {
        // Glowing red, it comes apart: motes drift up off it as it fades, thinning out as it goes.
        const k = t / DISSOLVE.time;
        // Its body as drawn (the box its sheet is sized by), with the wings out past it.
        const size = f.e.r * SIZE_SCALE[enemyDef(f.e.type).size ?? 'medium'] * (f.e.scale ?? 1) * SHEET_SCALE * CHAR_SCALE;
        const n = Math.round(DISSOLVE.motes * (1 - k));
        for (let i = 0; i < n; i++) {
          const x = f.e.x + (Math.random() - 0.5) * size * 2.2;
          const y = f.e.y + (Math.random() - 0.5) * size * 1.4;
          this.fx.burst(x, y, Math.random() < 0.6 ? '#ff3a3a' : Math.random() < 0.5 ? '#ff9a7a' : '#7a0c14', 1, 50, 3.5, -120, true);
        }
        g.save();
        g.globalAlpha = Math.max(0, 1 - k) ** 1.5;
        this.scaledAt(g, f.e.x, f.e.y, () => this.drawEnemy(g, f.e));
        g.restore();
        continue;
      }
      const end = GUARDIAN_DEATHS[guardianDeath(f.e)!] / DEATH_FPS + DEATH_HOLD + DEATH_FADE;
      g.save();
      g.globalAlpha = Math.max(0, Math.min(1, (end - t) / DEATH_FADE));
      this.scaledAt(g, f.e.x, f.e.y, () => this.drawEnemy(g, f.e, t));
      g.restore();
    }
  }

  /** The Time Eater's echoes: a ghost of another Guardian, pale and translucent, fading in and out. */
  private drawEchoes(g: CanvasRenderingContext2D): void {
    for (const x of this.field.echoes) {
      const def = enemyDef(x.type);
      // A red border (its glow) marks it as one of the Time Eater's.
      const ghost: Enemy = { id: -1, type: x.type, x: x.x, y: x.y, hp: 1, maxHp: 1, r: def.radius * 2.6, speed: 0, boss: true, fleeing: false, flash: 0, kx: 0, ky: 0, phase: x.t, glow: '#ff2a2a' };
      g.save();
      g.globalAlpha = 0.6 * Math.min(1, x.t / 0.3, (x.max - x.t) / 0.4);
      this.scaledAt(g, x.x, x.y, () => this.drawEnemy(g, ghost));
      g.restore();
    }
  }

  /** A Guardian's telegraphed strike landing: its own burst (a sweep, a beam, an explosion, a bomb, a crash...). */
  private guardianStrikeFx(hz: Hazard): void {
    const fancy = this.fancy;
    switch (hz.fx) {
      case 'reap':
        this.sweeps.push({ x: hz.x, y: hz.y, a: hz.a, arc: hz.arc, r: hz.r, color: '#b89cff', t: 0, blade: true });
        break;
      case 'frost':
        if (hz.kind === 'cone') {
          if (fancy) for (let i = 0; i < 5; i++) {
            const a = hz.a + ((i - 2) / 4) * hz.arc;
            this.playEffect('frost', hz.x + Math.cos(a) * hz.r * 0.6, hz.y + Math.sin(a) * hz.r * 0.6, hz.r * 0.5, 'bottom', 20);
          }
        } else if (fancy) this.playEffect('iceburst', hz.x, hz.y, hz.r * 2, 'center', 18);
        this.rings.push({ x: hz.x, y: hz.y, t: 0, r: hz.r, color: '143,214,255', max: 0.4, fill: true });
        break;
      case 'beam':
        this.beams.push({ x1: hz.x, y1: hz.y, x2: hz.x + Math.cos(hz.a) * hz.len, y2: hz.y + Math.sin(hz.a) * hz.len, color: '#ffe066', width: hz.w, t: 0 });
        this.beams.push({ x1: hz.x, y1: hz.y, x2: hz.x + Math.cos(hz.a) * hz.len, y2: hz.y + Math.sin(hz.a) * hz.len, color: '#ffffff', width: hz.w * 0.35, t: 0 });
        break;
      case 'explode':
      case 'slam': {
        // Every Hunter: a blast at each of them, and the field shakes.
        this.shake = Math.max(this.shake, 0.5);
        const spots = [{ x: 0, y: 0 }, ...this.field.helpers.map((h) => ({ x: h.x, y: h.y }))];
        for (const p of spots) {
          if (fancy) this.playEffect(hz.fx === 'slam' ? 'shockwave' : 'explosion', p.x, p.y, 70, 'center', 22, 0, 1, hz.fx === 'slam' ? '#c8b8ff' : undefined);
          else this.rings.push({ x: p.x, y: p.y, t: 0, r: 35, color: '255,138,61', max: 0.35, fill: true });
        }
        break;
      }
      case 'bomb':
        if (fancy) this.playEffect('explosion', hz.x, hz.y, hz.r * 2.2);
        else this.rings.push({ x: hz.x, y: hz.y, t: 0, r: hz.r, color: '255,138,61', max: 0.35, fill: true });
        break;
      case 'dive':
        this.shake = Math.max(this.shake, 0.3);
        if (fancy) this.playEffect('iceburst', hz.x, hz.y, hz.r * 2.2, 'center', 18);
        this.rings.push({ x: hz.x, y: hz.y, t: 0, r: hz.r, color: '200,230,255', max: 0.4, grow: true });
        break;
      case 'lightning':
        if (fancy) this.playEffect('lightning', hz.x, hz.y + 6, hz.r * 2.6, 'bottom', 22);
        else this.beams.push({ x1: hz.x, y1: hz.y - 200, x2: hz.x, y2: hz.y, color: DAMAGE_TYPES.lightning.color, width: 3, t: 0 });
        break;
      case 'shock':
        if (fancy) this.playEffect('lightsphere', hz.x, hz.y, hz.r * 2, 'center', 24);
        this.rings.push({ x: hz.x, y: hz.y, t: 0, r: hz.r, color: '255,232,102', max: 0.4, grow: true });
        break;
      case 'meteor':
        this.shake = Math.max(this.shake, 0.2);
        if (fancy) this.playEffect('meteor', hz.x, hz.y + hz.r * 0.5, hz.r * 2.4, 'bottom', 24);
        else this.rings.push({ x: hz.x, y: hz.y, t: 0, r: hz.r, color: '255,154,74', max: 0.35, fill: true });
        break;
    }
  }

  /** Fire Starter's burning sticks: the Twigs icon smouldering, embers rising off it, fading as it burns out. */
  private drawSticks(g: CanvasRenderingContext2D, p: Puddle): void {
    const fade = Math.min(1, p.life / 0.8);
    const img = gearImage(MATERIAL_SPRITES[p.look ?? 'twig']);
    const s = p.r * 1.1;
    const poison = p.dtype === 'poison';
    g.save();
    g.globalAlpha = fade;
    // A glow on the ground as far as it burns (green for a poisonous drop).
    g.fillStyle = poison ? 'rgba(110,220,80,0.2)' : 'rgba(255,120,30,0.18)';
    g.beginPath();
    g.ellipse(p.x, p.y, p.r, p.r * 0.6, 0, 0, Math.PI * 2);
    g.fill();
    if (img) {
      g.imageSmoothingEnabled = false;
      g.drawImage(img, p.x - s / 2, p.y - s / 2, s, s);
    }
    if (this.fxOn(poison ? 'poison' : 'burn')) {
      const colors = poison ? ['#c8ff7a', '#7bd84a', '#3f9a2a'] : ['#ffd23a', '#ff8a2a', '#e8321e'];
      for (let i = 0; i < 5; i++) {
        const t = (this.time * 1.6 + i / 5) % 1;
        const sx = p.x + Math.sin(i * 2.1 + this.time * 3) * p.r * 0.45;
        g.fillStyle = colors[i % 3];
        g.globalAlpha = fade * (1 - t);
        g.fillRect(sx - 1, p.y - t * p.r * 0.9 - 1, 2, 2);
      }
    }
    g.restore();
  }

  /** Gold coins let fly in the last second, for coinBudget. */
  private coinTimes: number[] = [];

  /**
   * Whether a kill's gold coin flies over: at most MAX_COINS in the air at once, and on a busy field at most
   * BUSY_COINS_PER_SEC a second.
   */
  private coinBudget(busy: boolean): boolean {
    let flying = 0;
    for (const p of this.pickups) if (!p.gem) flying++;
    if (flying >= Math.min(MAX_COINS, detail.pickups)) return false;
    const now = this.time;
    while (this.coinTimes.length && now - this.coinTimes[0] > 1) this.coinTimes.shift();
    if (busy && this.coinTimes.length >= BUSY_COINS_PER_SEC) return false;
    this.coinTimes.push(now);
    return true;
  }

  private dropPickup(x: number, y: number, color: string, gem: boolean, count: number): void {
    if (this.pickups.length > 200) return;
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = 60 + Math.random() * 90;
      this.pickups.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, color, size: gem ? 5 : 3, gem });
    }
  }

  render(): void {
    // One canvas pixel per CSS pixel (not per device pixel): drawn chunky, then scaled up crisply.
    this.cssSize ??= [this.canvas.clientWidth, this.canvas.clientHeight];
    const { w, h } = fitCanvas(this.canvas, this.g, 1, this.cssSize);
    this.w = w;
    this.h = h;
    // The area's zoom, times the screen's (bigger screens zoom in a little: see screenZoom).
    this.field.setView(w, h);
    Z = this.field.zoom;
    // Floating text scales with the characters (CHAR_SCALE in world units, so smaller as areas zoom out).
    this.fx.textScale = CHAR_SCALE;
    this.fx.zoom = Z;
    const g = this.g;
    const scene = areaScene(this.game.area, w, h);
    // The scene's big objects stand on the field: monsters walk around their bases (in world units).
    if ((scene?.props ?? null) !== this.sceneProps) {
      this.sceneProps = scene?.props ?? null;
      this.field.obstacles = (this.sceneProps ?? []).flatMap((p) => (p.base ? [{ x: (p.base.x - w / 2) / Z, y: (p.base.y - h / 2) / Z, r: p.base.r / Z }] : []));
    }
    // The Bound Void Rift (and Boss Rush there): the area's own art with its colours turned inside out.
    const neg = this.game.boundHere;
    // Taking it down a step or two (render/detail.ts), the big objects and the dark edges are painted onto the ground
    // once, rather than among and over the monsters every frame.
    const flat = scene && detail.flatScene ? this.flatScene(scene, neg, w, h) : null;
    // A plain floor first, always: the scene's painted ground covers it, but a phone that runs short of memory can blank
    // that (see kept.ts), and then nothing would cover the last frame.
    const [floor, speck] = areaDef(this.game.area).ground;
    g.fillStyle = floor;
    g.fillRect(0, 0, w, h);
    this.sceneGround = scene?.ground ?? null;
    if (flat) g.drawImage(flat, 0, 0);
    else if (scene) g.drawImage(neg ? negative(scene.ground) : scene.ground, 0, 0);
    else {
      g.fillStyle = speck;
      for (const s of this.specks) g.fillRect(Math.round(s.x * w), Math.round(s.y * h), Math.ceil(s.r), Math.ceil(s.r));
    }

    g.save();
    g.translate(w / 2, h / 2);
    if (this.shake > 0) g.translate((Math.random() - 0.5) * 24 * this.shake, (Math.random() - 0.5) * 24 * this.shake);
    g.scale(Z, Z);

    // Potion and acid puddles: bubbling pools (acid's are simply smaller and yellower).
    const basic = this.game.state.settings.aoeStyle === 'basic';
    const groundStep = Math.max(0, this.time - this.groundAt) / 0.5;
    this.groundAt = this.time;
    for (const [p, shown] of this.groundShown(this.field.puddles, puddleKind, groundStep, 'puddles')) {
      g.globalAlpha = shown;
      if (p.sticks) {
        this.drawSticks(g, p);
        continue;
      }
      if (p.haunt) {
        this.drawHauntGround(g, p, basic);
        continue;
      }
      if (p.dtype === 'acid' && !this.fxOn('acid')) continue;
      // Several joined into one (EFFECT_CAP) lie bigger and longer: see-through, so the ground and the fight show.
      if (p.joined) g.globalAlpha = shown * 0.55;
      if (basic) {
        const rgb = p.dtype === 'acid' ? '198,240,58' : '123,224,123';
        g.fillStyle = `rgba(${rgb},${0.25 * Math.min(1, p.life)})`;
        g.strokeStyle = `rgba(${rgb},${0.6 * Math.min(1, p.life)})`;
        g.lineWidth = 2;
        g.beginPath();
        g.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        g.fill();
        g.stroke();
        continue;
      }
      // A bubbling pool: it spills out where the flask breaks, its edge rippling, with bubbles rising and popping
      // across it, then shrinks and fades as it dries up.
      let born = this.puddleBorn.get(p);
      if (!born) this.puddleBorn.set(p, (born = { at: this.time, look: Math.floor(Math.random() * POOL_LOOKS) }));
      if (!drawSharedPool(g, p, this.time - born.at, born.look, p.dtype === 'acid')) drawPixelPool(g, p, this.time - born.at, p.dtype === 'acid', detail.pools);
    }
    g.globalAlpha = 1;

    this.drawHazards(g);

    // Orb Scepter orbs: a glowing ball of the bolt's element where it landed, pulsing, fading as it runs out.
    for (const o of this.field.orbs) {
      const color = DAMAGE_TYPES[o.dtype ?? this.game.damageTypeOf(o.who, o.mode)].color;
      const fade = Math.min(1, o.life / 0.4, (o.max - o.life) / 0.12 + 0.2);
      const pulse = 1 + Math.sin(this.time * 9 + o.x) * 0.08;
      const r = o.r * pulse;
      g.globalAlpha = 0.28 * fade;
      g.fillStyle = color;
      g.beginPath();
      g.arc(o.x, o.y, r, 0, Math.PI * 2);
      g.fill();
      g.globalAlpha = 0.9 * fade;
      g.beginPath();
      g.arc(o.x, o.y, r * 0.45, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#ffffff';
      g.globalAlpha = 0.8 * fade;
      g.fillRect(Math.round(o.x - r * 0.2), Math.round(o.y - r * 0.25), Math.max(2, Math.round(r * 0.18)), Math.max(2, Math.round(r * 0.18)));
      g.globalAlpha = fade;
      g.strokeStyle = color;
      g.lineWidth = 2;
      g.beginPath();
      g.arc(o.x, o.y, r, 0, Math.PI * 2);
      g.stroke();
      g.globalAlpha = 1;
    }

    // Pickups under everything else
    for (const p of this.pickups) {
      // A coin is one stamped image; a gem, its material's colour, a little diamond.
      if (!p.gem) {
        g.drawImage(coin(), p.x - p.size, p.y - p.size, p.size * 2, p.size * 2);
        continue;
      }
      g.fillStyle = p.color;
      g.beginPath();
      {
        g.moveTo(p.x, p.y - p.size);
        g.lineTo(p.x + p.size * 0.75, p.y);
        g.lineTo(p.x, p.y + p.size);
        g.lineTo(p.x - p.size * 0.75, p.y);
        g.closePath();
      }
      g.fill();
    }

    // Everything that stands on the ground, farthest first, so whatever is nearer the bottom of the view is drawn
    // over what's behind it: walking monsters, the scene's big objects (a monster behind a tree or a coffin is hidden
    // by it), walking summons, the Hunters beside you and your own Hunter. Fliers (monsters and wisps) pass over it all.
    // Crowded past CROWD_ON monsters, clear again under CROWD_OFF (a gap, so the borders don't flicker at the line).
    const crowd = this.field.enemies.length;
    this.crowded = this.crowded ? crowd >= CROWD_OFF : crowd > CROWD_ON;
    const props = (this.sceneProps ?? []).filter((p) => !flat || p.file === RIFT_WINGS);
    this.markShare = this.marked > detail.marks ? detail.marks / this.marked : 1;
    this.marked = 0;
    type Layer = { y: number; e?: Enemy; p?: SceneProp; s?: Summon; h?: Helper; lead?: true; behind?: true };
    const layered: Layer[] = [];
    for (const e of this.field.enemies) if (!FLYING.has(e.type)) layered.push({ y: e.y + e.r * CHAR_SCALE, e });
    for (const p of props) layered.push({ y: (p.foot - h / 2) / Z, p });
    for (const sm of this.field.summons) if (!this.summonFlies(sm)) layered.push({ y: sm.y + SUMMON_RADIUS * CHAR_SCALE * (sm.big ? BIG_SUMMON_DRAW : 1), s: sm });
    const feet = PLAYER_RADIUS * CHAR_SCALE;
    for (const hp of this.field.helpers) layered.push({ y: hp.y + feet, h: hp });
    layered.push({ y: feet, lead: true });
    // Swings and thrusts aimed up the field go off behind the Hunters (just before the farthest of them is drawn).
    layered.push({ y: Math.min(feet, ...this.field.helpers.map((hp) => hp.y + feet)) - 0.001, behind: true });
    layered.sort((a, b) => a.y - b.y);
    g.imageSmoothingEnabled = false;
    for (const it of layered) {
      if (it.e) {
        if (!this.drawPlain(g, it.e)) this.scaledAt(g, it.e.x, it.e.y, () => this.drawEnemy(g, it.e!));
      }
      else if (it.s) this.drawSummonAt(g, it.s);
      else if (it.h) this.scaledAt(g, it.h.x, it.h.y, () => this.drawHelper(g, it.h!));
      else if (it.lead) {
        this.drawProjections(g);
        this.scaledAt(g, 0, 0, () => this.drawHunter(g));
      } else if (it.behind) {
        this.drawSweeps(g, true);
        this.drawStrikes(g, true);
        this.drawHeld(g);
      } else {
        const p = it.p!;
        let dy = 0;
        if (p.file === RIFT_WINGS) {
          if (this.revealed) continue;
          // lifting away: slowly at first, then up and out of the top of the view
          if (this.reveal >= 0) { const k = Math.min(1, Math.max(0, (this.reveal - REVEAL.lift) / REVEAL.slide)); dy = -(k * k) * (p.y + p.img.naturalHeight + 10); }
        }
        g.drawImage(neg ? negative(p.img) : p.img, (p.x - w / 2) / Z, (p.y + dy - h / 2) / Z, p.img.naturalWidth / Z, p.img.naturalHeight / Z);
      }
    }
    for (const e of this.field.enemies) if (FLYING.has(e.type) && !this.drawPlain(g, e)) this.scaledAt(g, e.x, e.y, () => this.drawEnemy(g, e));
    this.drawBoneWall(g);

    for (const [z, shown] of this.groundShown(this.field.zones, zoneKind, groundStep, 'zones')) this.drawZone(g, z, shown);
    this.drawRifts(g);
    this.drawGhosts(g);
    for (const f of this.field.fissures) {
      // Earthshatter: a jagged crack glowing with the hammer's element, fading as it closes.
      const fade = Math.min(1, f.life / 0.5);
      const n = 8;
      const dx = (f.x2 - f.x1) / n;
      const dy = (f.y2 - f.y1) / n;
      const len = hyp(dx, dy) || 1;
      const px = -dy / len;
      const py = dx / len;
      const path = () => {
        g.beginPath();
        for (let i = 0; i <= n; i++) {
          const j = i === 0 || i === n ? 0 : ((i * 7) % 5) - 2;
          const x = f.x1 + dx * i + px * j * 3;
          const y = f.y1 + dy * i + py * j * 3;
          if (i) g.lineTo(x, y);
          else g.moveTo(x, y);
        }
      };
      g.save();
      g.lineCap = 'round';
      g.lineJoin = 'round';
      g.globalAlpha = 0.35 * fade;
      g.strokeStyle = f.color === DAMAGE_TYPES.physical.color ? '#c8a878' : f.color;
      g.lineWidth = f.width;
      path();
      g.stroke();
      g.globalAlpha = 0.9 * fade;
      g.strokeStyle = '#2a2018';
      g.lineWidth = 4;
      path();
      g.stroke();
      g.restore();
    }
    for (const b of this.field.bullets) drawBullet(g, b, this.time, this.game.state.settings.aoeStyle === 'basic', b.kind === 'dagger' ? this.daggerArt(b.shooter) : null);
    this.drawTomes(g);
    this.drawDice(g);
    for (const s of this.field.shots) drawEnemyShot(g, s, this.time, CHAR_SCALE, this.clarity);

    // Tome spirits and other flying summons: over everything on the ground (the walking ones are drawn with it).
    for (const sm of this.field.summons) if (this.summonFlies(sm)) this.drawSummonAt(g, sm);

    for (const b of this.beams) {
      const fade = 1 - b.t / 0.25;
      const dx = b.x2 - b.x1;
      const dy = b.y2 - b.y1;
      const len = hyp(dx, dy) || 1;
      // Lightning arcs (Fancy): the pack's arc, stretched from end to end in its element's colour, fading out at
      // the far end (baked into the sheet).
      const arc = b.kinks && this.fancy ? effectImage('arc') : null;
      if (arc) {
        const sh = EFFECTS.arc;
        const [bx, by, bw, bh] = sh.box;
        const frame = ARC_FIRST + Math.min(sh.frames - 1 - ARC_FIRST, Math.floor((b.t / 0.25) * (sh.frames - ARC_FIRST)));
        const thick = Math.max(16, b.width * 7);
        g.save();
        g.globalAlpha = Math.min(1, fade * 1.6);
        g.translate(b.x1, b.y1);
        g.rotate(Math.atan2(dy, dx));
        g.imageSmoothingEnabled = false;
        g.drawImage(tinted(arc, b.color), frame * sh.frame + bx, by, bw, bh, 0, -thick / 2, len, thick);
        g.restore();
        continue;
      }
      // Otherwise a line that thins and fades toward its far end, so it never stops on a hard edge.
      const pts: Array<[number, number]> = [[b.x1, b.y1]];
      if (b.kinks) {
        // A jagged bolt: points along the line, each pushed sideways by its kink.
        const n = b.kinks.length;
        for (let i = 0; i < n; i++) {
          const k = (i + 1) / (n + 1);
          pts.push([b.x1 + dx * k - (dy / len) * b.kinks[i], b.y1 + dy * k + (dx / len) * b.kinks[i]]);
        }
      }
      if (!b.kinks) for (let i = 1; i < 6; i++) pts.push([b.x1 + (dx * i) / 6, b.y1 + (dy * i) / 6]);
      pts.push([b.x2, b.y2]);
      g.strokeStyle = b.color;
      g.lineCap = 'round';
      const segs = pts.length - 1;
      for (let i = 0; i < segs; i++) {
        const t = (i + 0.5) / segs;
        const taper = t < 0.5 ? 1 : 1 - (t - 0.5) / 0.5;
        g.globalAlpha = fade * Math.max(0.05, taper);
        g.lineWidth = Math.max(0.5, b.width * (0.35 + 0.65 * taper));
        g.beginPath();
        g.moveTo(pts[i][0], pts[i][1]);
        g.lineTo(pts[i + 1][0], pts[i + 1][1]);
        g.stroke();
      }
      g.globalAlpha = 1;
    }

    // A Divine ability playing out: the frozen field dims, and its effects (drawn next) stand out over it.
    if (this.field.divineAct) {
      g.save();
      g.globalAlpha = 0.45 * Math.min(1, this.field.divineAct.t / 0.25);
      g.fillStyle = '#0a0614';
      g.fillRect(-w / Z, -h / Z, (2 * w) / Z, (2 * h) / Z);
      g.restore();
    }
    this.drawSweeps(g, false);

    for (const b of this.blasts) {
      // Squares fly outward from the centre as the blast spreads, flickering through fire colours.
      const k = b.t / BLAST_TIME;
      const spread = 0.35 + 0.65 * Math.min(1, k * 1.6);
      g.globalAlpha = 1 - k * k;
      for (const c of b.cells) {
        g.fillStyle = b.colors[(c.color + Math.floor(b.t * 20)) % b.colors.length];
        g.fillRect(b.x + c.x * spread - c.s / 2, b.y + c.y * spread - c.s / 2, c.s, c.s);
      }
      g.globalAlpha = 1;
    }

    for (const a of this.anims) this.drawAnim(g, a);
    this.drawStrikes(g, false);
    this.drawPhantoms(g);
    this.drawQuakes(g);

    // Ba'al's sound waves: the staff of notes in his colour over a dark copy (so it reads on light ground), turning
    // as it swells out to its reach, then fading.
    const ink = effectImage('music-orbit-ink');
    const light = effectImage('music-orbit');
    for (const n of this.noteRings) {
      if (!ink || !light) break;
      const rad = n.max * Math.min(1, 0.15 + (0.85 * n.t) / Math.max(0.01, n.time));
      const fade = n.t <= n.time ? 1 : Math.max(0, 1 - (n.t - n.time) / NOTE_RING_FADE);
      g.save();
      g.translate(n.x, n.y);
      g.rotate(n.t * 1.6);
      g.imageSmoothingEnabled = false;
      g.globalAlpha = 0.55 * fade;
      g.drawImage(ink, -rad + 1, -rad + 1, rad * 2, rad * 2);
      g.globalAlpha = fade;
      g.drawImage(tinted(light, n.color), -rad, -rad, rad * 2, rad * 2);
      g.restore();
    }

    // (Only the newest few as squares, which take hundreds of them: the rest as plain circles.)
    let square = this.rings.reduce((n, r) => n + (r.pixel ? 1 : 0), 0) - detail.pixelRings;
    for (const r of this.rings) {
      const k = r.t / r.max;
      const rad = r.r * (r.grow ? k : 0.4 + k * 0.6);
      if (r.pixel && square-- <= 0) {
        r.scatter ??= sparseCells(r.r, Math.random() * 1e6);
        // A burst: a solid ring of square pixels in its colour, a fainter ring trailing inside it, and a
        // scatter of pixels across the area it hit.
        const a = k < 0.5 ? 1 : 1 - (k - 0.5) * 2; // full strength for the first half, then fades
        g.fillStyle = `rgba(${r.color},${0.3 * a})`;
        for (const c of r.scatter) if (hyp(c.x, c.y) <= rad) g.fillRect(r.x + c.x - c.s / 2, r.y + c.y - c.s / 2, c.s, c.s);
        g.fillStyle = `rgba(${r.color},${0.45 * a})`;
        pixelCircle(g, r.x, r.y, Math.max(0, rad - PIXEL * 2), PIXEL);
        g.fillStyle = `rgba(0,0,0,${0.35 * a})`;
        pixelCircle(g, r.x + 1, r.y + 1, rad, PIXEL, 2);
        g.fillStyle = `rgba(${r.color},${a})`;
        pixelCircle(g, r.x, r.y, rad, PIXEL, 2);
        continue;
      }
      g.beginPath();
      g.arc(r.x, r.y, rad, 0, Math.PI * 2);
      if (r.fill) {
        g.fillStyle = `rgba(${r.color},${0.35 * (1 - k)})`;
        g.fill();
      }
      g.strokeStyle = `rgba(${r.color},${1 - k})`;
      g.lineWidth = 3;
      g.stroke();
    }

    this.drawFalls(g);
    this.drawEchoes(g);
    this.drawReloads(g);
    this.fx.draw(g);
    g.restore();
    // The Time Eater's frozen time: the whole field drained of colour but the Time Eater itself.
    if (this.field.freeze > 0) {
      const boss = this.field.enemies.find((e) => e.boss && e.hp > 0);
      g.save();
      g.globalCompositeOperation = 'saturation';
      g.fillStyle = 'hsl(0, 0%, 50%)';
      g.fillRect(0, 0, w, h);
      g.restore();
      g.save();
      g.translate(w / 2, h / 2);
      g.scale(Z, Z);
      // The Time Eater persisting: its strikes on the ground keep their colour too (under it).
      if (this.field.persisting) this.drawQuakes(g);
      if (boss) this.scaledAt(g, boss.x, boss.y, () => this.drawEnemy(g, boss));
      g.restore();
    }
    if (this.field.divineAct) this.drawDivine(g, w, h);
    if (scene?.vignette && !flat) drawVignette(g, w, h, scene.vignette);
    this.drawHud(g);
    const boss = this.field.enemies.find((e) => e.boss && e.hp > 0);
    this.cooldownBar.update(boss ? this.bossOnScreen(boss) : null);
    this.divinePanel.update();
  }

  /**
   * A Divine ability playing out (time frozen). Its animation is the game's own attack effects, which the field sets
   * off on cue (Field.divineScript); drawn here are only the Hunter's own sprite where the ability calls for copies of
   * them (a Sword's afterimages, a Hood's shadows), and its name. (The frozen field dims under the effects: render.)
   */
  private drawDivine(g: CanvasRenderingContext2D, w: number, h: number): void {
    const act = this.field.divineAct!;
    const p = Math.min(1, act.t / DIVINE_FREEZE_SEC);
    const rnd = (i: number) => {
      const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453;
      return v - Math.floor(v);
    };
    const copy = (who: Shooter, x: number, y: number, alpha: number, dark: boolean) => {
      g.save();
      g.globalAlpha = alpha;
      g.translate(x, y);
      g.scale(CHAR_SCALE, CHAR_SCALE);
      this.drawHunterSheet(g, who, rnd(x) * 6.28, PLAYER_RADIUS, 0, dark);
      g.restore();
    };
    if (act.dv.fx === 'afterimages' || act.dv.fx === 'clones') {
      g.save();
      g.translate(w / 2, h / 2);
      g.scale(Z, Z);
      const hw = w / 2 / Z;
      const hh = h / 2 / Z;
      if (act.dv.fx === 'afterimages')
        // One after another, quickly, all over the field (where the field's sweeps come from: Field.divineScript).
        for (let i = 0; i < 14; i++) {
          const t = 0.04 + i * 0.035;
          if (p >= t) copy(act.who, (rnd(i) * 2 - 1) * hw * 0.85, (rnd(i + 50) * 2 - 1) * hh * 0.85, Math.min(0.85, (p - t) * 6), false);
        }
      else for (const m of [{ who: this.field.lead, x: 0, y: 0 }, ...this.field.helpers.map((x) => ({ who: x.id as Shooter, x: x.x, y: x.y }))]) copy(m.who, m.x + 26, m.y + 6, Math.min(0.9, p * 3), true);
      g.restore();
    }
    this.drawDivinePiece(g, w, h, p);
    g.save();
    g.globalAlpha = Math.min(1, act.t / 0.2) * (1 - Math.max(0, (p - 0.75) / 0.25));
    // Pixelify Sans has no Vietnamese accents: VT323 does.
    const font = (px: number) => `bold ${px}px ${language().id === 'vi' ? "'VT323'" : '"Pixelify Sans"'}, ${CJK}, monospace`;
    const { lines, px } = wrapCanvasText(g, act.dv.name, w - 28, 22, font);
    g.font = font(px);
    g.textAlign = 'center';
    g.fillStyle = act.dv.color;
    g.strokeStyle = '#000';
    g.lineWidth = 4;
    lines.forEach((l, i) => g.strokeText(l, w / 2, h * 0.18 + i * px * 1.1));
    lines.forEach((l, i) => g.fillText(l, w / 2, h * 0.18 + i * px * 1.1));
    g.restore();
  }

  /**
   * The piece behind a Divine ability, drawn in it (its own icon): a weapon is used (the dagger thrown from monster to
   * monster, a ranged weapon held out and aimed or swung round, a staff or focus raised, a hammer or gauntlet
   * slammed into the ground); Siege Line's crossbows line the side of the field; a tome's creatures burst outward; a
   * shield is carried across the field at twice its size; boots teleport the Hunter from monster to monster; any
   * other piece (armour, trinkets, accessories) shines above the Hunter's head while its ability goes off.
   */
  private drawDivinePiece(g: CanvasRenderingContext2D, w: number, h: number, p: number): void {
    const act = this.field.divineAct!;
    const def = act.def;
    const key = GEAR_SPRITES[def.id as keyof typeof GEAR_SPRITES] ?? GEAR_SPRITES[unboundBase(def.id) as keyof typeof GEAR_SPRITES];
    const img = gearImage(key);
    const col = act.dv.color;
    const hw = w / 2 / Z;
    const hh = h / 2 / Z;
    const X = act.x;
    const Y = act.y;
    const fx = act.dv.fx;
    const type = gearTypeKey(def);
    const fade = Math.min(1, act.t / 0.15) * (1 - Math.max(0, (p - 0.88) / 0.12));
    /** The piece's icon at (x, y), `size` across, turned by `a` (its art points up-right: +π/4 points it along `a`). */
    const piece = (x: number, y: number, size: number, a = 0, alpha = fade, glow = 10) => {
      if (!img || !img.complete || !img.naturalWidth) return;
      g.save();
      g.globalAlpha = Math.max(0, Math.min(1, alpha));
      g.translate(x, y);
      g.rotate(a);
      g.imageSmoothingEnabled = false;
      g.shadowColor = col;
      g.shadowBlur = glow;
      g.drawImage(img, -size / 2, -size / 2, size, size);
      g.restore();
    };
    /** Where along its path it is: the stop it's heading for, and how far from the last one. */
    const along = () => {
      const path = act.path;
      let i = path.findIndex((q) => q.at > p);
      if (i < 0) i = path.length;
      const from = i === 0 ? { x: X, y: Y, at: 0.05 } : path[i - 1];
      const to = path[Math.min(i, path.length - 1)] ?? from;
      const k = i >= path.length ? 1 : Math.max(0, Math.min(1, (p - from.at) / Math.max(0.001, to.at - from.at)));
      return { from, to, k, done: i >= path.length };
    };
    const aimOf = (tx: number, ty: number) => Math.atan2(ty - Y, tx - X);
    g.save();
    g.translate(w / 2, h / 2);
    g.scale(Z, Z);
    const ICON = 40;
    if (fx === 'blinks') {
      // The dagger, thrown from monster to monster (spinning), back to the Hunter's hand at the end.
      const { from, to, k, done } = along();
      if (done) piece(X + (to.x - X) * (1 - Math.min(1, (p - to.at) * 6)), Y + (to.y - Y) * (1 - Math.min(1, (p - to.at) * 6)), ICON, p * 40);
      else piece(from.x + (to.x - from.x) * k, from.y + (to.y - from.y) * k, ICON, p * 40);
    } else if (fx === 'dash' && type === 'boots') {
      // The Hunter, boots glowing, flickers from monster to monster: there for a moment, then gone.
      const { from, to, k, done } = along();
      const at = done || k > 0.5 ? to : from;
      this.copyHunter(g, act.who, at.x, at.y, 0.9 * fade, false);
      piece(at.x, at.y + 14, ICON * 0.8, 0, fade * (0.6 + 0.4 * Math.sin(p * 60)), 14);
    } else if (fx === 'siege') {
      // A line of crossbows drops down the field's left side, top to bottom; the Hunter holds theirs out.
      for (let r = 0; r < SIEGE_ROWS; r++) {
        const land = 0.08 + (r * (SIEGE_FIRE - 0.12)) / SIEGE_ROWS;
        if (p < land - 0.05) break;
        const k = Math.min(1, (p - (land - 0.05)) / 0.05);
        const y = -hh + ((r + 0.5) / SIEGE_ROWS) * 2 * hh;
        const kick = p > SIEGE_FIRE + r * 0.05 && p < SIEGE_FIRE + r * 0.05 + 0.04 ? -4 : 0;
        piece(-hw + 44 + kick, y - (1 - k) * 60, ICON * 1.1, Math.PI / 4, fade * k, 14);
      }
      piece(X + 26, Y - 4, ICON, Math.PI / 4);
    } else if (fx === 'quake') {
      // Raised over the head, then slammed down: the ground cracks open from where it hit.
      const up = Math.min(1, p / 0.25);
      const slam = Math.max(0, Math.min(1, (p - 0.25) / 0.05));
      const y = Y - 24 - 40 * up + 52 * slam;
      piece(X, y, ICON * 1.4, (type === 'gauntlet' ? 0 : -Math.PI / 4) + (1 - slam) * -0.6 + slam * 0.9);
      this.drawFissures(g, X, Y + 20, hw, hh, p, fade);
    } else if (fx === 'nova' && type === 'focus') {
      // The orb held high: its light bursts out, rushes back in, then out again.
      piece(X, Y - 40, ICON * 1.2, 0, fade, 18 + 10 * Math.sin(p * 30));
      if (p > 0.38 && p < 0.6) {
        const k = (p - 0.38) / 0.22;
        const r = hyp(hw, hh) * 0.6 * (1 - k);
        g.save();
        g.globalAlpha = 0.8 * Math.sin(k * Math.PI) + 0.2;
        g.strokeStyle = col;
        g.lineWidth = 6;
        g.shadowColor = col;
        g.shadowBlur = 16;
        g.beginPath();
        g.arc(X, Y - 40, Math.max(4, r), 0, Math.PI * 2);
        g.stroke();
        g.restore();
      }
    } else if (fx === 'pages') {
      // The tome held open; its creatures burst outward from the Hunter in every direction.
      piece(X, Y - 36, ICON * 1.2, 0, fade, 16);
      const look = def.summon?.look ?? 'wisp';
      const type2 = tomeSummonType(def);
      const k = Math.max(0, Math.min(1, (p - 0.15) / 0.7));
      if (k > 0) {
        const reach = hyp(hw, hh);
        for (let i = 0; i < 16; i++) {
          const a = (i / 16) * Math.PI * 2 + 0.2;
          const d = 20 + reach * k * (0.8 + 0.2 * ((i * 7) % 5) / 5);
          const sm = { who: act.who, x: X + Math.cos(a) * d, y: Y + Math.sin(a) * d, life: 1.2 * (1 - Math.max(0, (k - 0.8) / 0.2)) + 0.01, maxLife: 2, bite: 0, look, art: def.summon?.art, type: type2, dash: 0, dashHit: false, vx: Math.cos(a), vy: Math.sin(a) } as Summon;
          this.drawSummon(g, sm);
        }
      }
    } else if (fx === 'shieldRush') {
      // The Hunter charges across the field behind the shield, twice its size.
      const k = Math.max(0, Math.min(1, (p - SHIELD_RUSH[0]) / (SHIELD_RUSH[1] - SHIELD_RUSH[0])));
      const x = p < SHIELD_RUSH[0] ? X : -hw - 30 + (2 * hw + 60) * k;
      this.copyHunter(g, act.who, x, Y, fade, false);
      piece(x + 22, Y - 2, ICON * 2, 0, fade, 18);
    } else if (def.weaponClass) {
      // A weapon in hand: held out toward what it's hitting (up for a rain from the sky, spun round for a ring of
      // bolts, raised for a spell); a melee weapon's own phantom does the rest.
      const melee = ['sword', 'glaive', 'spear', 'dagger', 'hammer'].includes(def.weaponClass);
      if (!melee) {
        let a = -Math.PI / 2;
        if (fx === 'turret') a = -Math.PI / 2 + p * Math.PI * 4;
        else if (act.path.length) {
          const { to } = along();
          a = aimOf(to.x, to.y);
        }
        const raise = fx === 'elements' || fx === 'cataclysm' || fx === 'nova';
        if (raise) piece(X, Y - 40, ICON * 1.2, 0, fade, 16);
        else piece(X + Math.cos(a) * 28, Y + Math.sin(a) * 28, ICON, a + Math.PI / 4);
      }
    } else {
      // Armour, accessories and trinkets: the piece rises over the Hunter's head and shines while it goes off.
      const rise = Math.min(1, p / 0.12);
      piece(X, Y - 30 - 18 * rise + Math.sin(p * 18) * 2, ICON * 1.3, 0, fade, 14 + 8 * Math.sin(p * 20));
    }
    g.restore();
  }

  /** A copy of a Hunter (their own sprite) at (x, y) in field coordinates. */
  private copyHunter(g: CanvasRenderingContext2D, who: Shooter, x: number, y: number, alpha: number, dark: boolean): void {
    g.save();
    g.globalAlpha = alpha;
    g.translate(x, y);
    g.scale(CHAR_SCALE, CHAR_SCALE);
    this.drawHunterSheet(g, who, 0, PLAYER_RADIUS, 0, dark);
    g.restore();
  }

  /** Cracks in the ground running out from (x, y) to `r`: dark jagged lines with a glow of the ability's colour. */
  /**
   * Worldbreaker's and Titan's Grip's split ground: from where the hammer or gauntlet hit, fissures (public/effects/fissure.png, the Lightning Ball's
   * burst in earth browns) open one after another along rays out to the field's edges, rock spikes bursting up out of
   * each as it opens, and spikes erupt under every monster as the split reaches it (the act's path).
   */
  private drawFissures(g: CanvasRenderingContext2D, x: number, y: number, hw: number, hh: number, p: number, fade: number): void {
    const crack = effectImage('fissure');
    const spikes = effectImage('spikes');
    if (!crack || !spikes || p < 0.3) return;
    const rnd = (i: number) => {
      const v = Math.sin(i * 78.233 + 1.7) * 43758.5453;
      return v - Math.floor(v);
    };
    const reach = hyp(hw, hh);
    const OPEN = 0.3; // how long (a share of the act) a fissure takes to open and fade
    const SPIKE = 0.24;
    // The burst's first frames are a dot gathering: start at the crack.
    const crackAt = (cx: number, cy: number, size: number, from: number, angle: number) => {
      const k = (p - from) / OPEN;
      if (k < 0 || k >= 1) return;
      g.save();
      g.globalAlpha = fade * Math.min(1, (1 - k) * 4);
      g.translate(cx, cy);
      g.rotate(angle);
      g.scale(1, 0.6); // flattened to lie on the ground
      // Twice over, a pixel apart: the thin cracks gape wider.
      const f = 3 + Math.floor(k * 5);
      drawEffectFrame(g, crack, 'fissure', f, 0, 0, size, 'center');
      drawEffectFrame(g, crack, 'fissure', f, 1.5, 1.5, size, 'center');
      g.restore();
    };
    // Spikes go up after every crack is drawn, so they stand on top of the split ground.
    const rising: Array<[number, number, number, number]> = [];
    const spikesAt = (sx: number, sy: number, size: number, from: number) => {
      // Not crowded together where monsters bunch up.
      if (rising.some(([ox, oy]) => Math.abs(ox - sx) < 34 && Math.abs(oy - sy) < 26)) return;
      rising.push([sx, sy, size, from]);
    };
    crackAt(x, y, 340, 0.3, 0);
    spikesAt(x, y + 6, 70, 0.3);
    const RAYS = 7;
    const STEPS = 5;
    for (let r = 0; r < RAYS; r++) {
      let a = (r / RAYS) * Math.PI * 2 + rnd(r) * 0.5;
      let cx = x;
      let cy = y;
      for (let s = 1; s <= STEPS; s++) {
        a += (rnd(r * 13 + s) - 0.5) * 0.6;
        const d = (reach / STEPS) * (0.8 + rnd(r * 7 + s) * 0.3);
        cx += Math.cos(a) * d;
        cy += Math.sin(a) * d * 0.75;
        if (Math.abs(cx) > hw + 40 || Math.abs(cy) > hh + 40) break;
        const from = 0.32 + (s / STEPS) * 0.4;
        crackAt(cx, cy, 240, from, a);
        spikesAt(cx + (rnd(r * 5 + s) - 0.5) * 24, cy + 6, 46 + rnd(r + s * 3) * 14, from + 0.02);
      }
    }
    for (const m of this.field.divineAct?.path ?? []) spikesAt(m.x, m.y + 14, 60, m.at);
    g.save();
    g.globalAlpha = fade;
    for (const [sx, sy, size, from] of rising) {
      const k = (p - from) / SPIKE;
      if (k >= 0 && k < 1) drawEffectFrame(g, spikes, 'spikes', Math.floor(k * EFFECTS.spikes.frames), sx, sy, size, 'bottom');
    }
    g.restore();
  }

  /**
   * Id's rifts: the effect pack's black hole, swirling in his violet, swelling open and shrinking shut (Basic: a
   * violet ring with a dark middle).
   */
  /** A ghost's haunt on the ground: rotting earth, a dim scatter of dark violet pixels inside a pulsing ring. */
  private drawHauntGround(g: CanvasRenderingContext2D, p: Puddle, basic: boolean): void {
    const fade = Math.min(1, p.life / 0.5);
    const pulse = 0.5 + 0.5 * Math.sin(this.time * 5 + p.x);
    g.save();
    g.globalAlpha = fade;
    if (basic) {
      g.fillStyle = 'rgba(90,60,130,0.18)';
      g.strokeStyle = `rgba(150,110,220,${0.45 + 0.25 * pulse})`;
      g.lineWidth = 2;
      g.beginPath();
      g.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      g.restore();
      return;
    }
    const glow = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
    glow.addColorStop(0, `rgba(110,60,170,${0.42 + 0.12 * pulse})`);
    glow.addColorStop(0.75, 'rgba(70,30,110,0.32)');
    glow.addColorStop(1, 'rgba(40,20,60,0)');
    g.fillStyle = glow;
    g.beginPath();
    g.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    g.fill();
    // Specks of rot drifting slowly round, and a ring of pixels at the haunt's edge.
    g.fillStyle = 'rgba(60,24,70,0.7)';
    for (let i = 0; i < 14; i++) {
      const a = i * 2.39996 + this.time * 0.4;
      const d = p.r * (0.25 + ((i * 37) % 70) / 100);
      g.fillRect(Math.round(p.x + Math.cos(a) * d) - 1.5, Math.round(p.y + Math.sin(a) * d * 0.8) - 1.5, 3, 3);
    }
    g.fillStyle = `rgba(170,130,240,${0.5 + 0.35 * pulse})`;
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2 + this.time * 0.6;
      g.fillRect(Math.round(p.x + Math.cos(a) * p.r) - 1.5, Math.round(p.y + Math.sin(a) * p.r * 0.8) - 1.5, 3, 3);
    }
    g.restore();
  }

  /** Lilith's ghosts: the pale wisp flying to its spot, then hovering over its haunt, bobbing, fading as it ends. */
  private drawGhosts(g: CanvasRenderingContext2D): void {
    const flying = this.field.ghosts;
    let any = flying.length > 0;
    if (!any) for (const p of this.field.puddles) if (p.haunt) any = true;
    if (!any) return;
    const sh = SHEETS['ghost-pale'];
    const img = monsterSheetImage('ghost-pale');
    if (!img.complete || !img.naturalWidth) return;
    const size = 34;
    const frame = Math.floor(this.time * 8) % sh.cols;
    const ring = outlineOf(img, '#2a1440', 1);
    // A violet glow behind the wisp and a dark edge, so it shows on snow and sand as well as dark ground.
    const ghost = (x: number, y: number, dir: 'D' | 'L' | 'R' | 'U', alpha: number) => {
      g.globalAlpha = 0.35 * alpha;
      g.fillStyle = '#8a5cff';
      g.beginPath();
      g.arc(x, y, size * 0.5, 0, Math.PI * 2);
      g.fill();
      g.globalAlpha = alpha;
      g.save();
      g.translate(x, y);
      drawSheetFrame(g, ring, sh, sheetRow(sh, dir), frame, size);
      drawSheetFrame(g, img, sh, sheetRow(sh, dir), frame, size);
      g.restore();
    };
    g.save();
    g.imageSmoothingEnabled = false;
    for (const gh of flying) {
      const dx = gh.tx - gh.x;
      const dy = gh.ty - gh.y;
      ghost(gh.x, gh.y - 10, Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'L' : 'R') : dy < 0 ? 'U' : 'D', 0.9);
    }
    for (const p of this.field.puddles) if (p.haunt) ghost(p.x, p.y - 14 + Math.sin(this.time * 3 + p.x) * 3, 'D', 0.9 * Math.min(1, p.life / 0.5));
    g.restore();
  }

  private drawRifts(g: CanvasRenderingContext2D): void {
    if (!this.field.rifts.length) return;
    const hole = this.fancy ? effectImage('blackhole') : null;
    for (const r of this.field.rifts) {
      const open = Math.min(1, r.t / 0.2, Math.max(0, r.max - r.t) / 0.25 + (r.left > 0 ? 1 : 0));
      const size = 92 * open;
      if (size < 2) continue;
      // A violet glow behind it, so it shows on the Rift's dark ground.
      g.fillStyle = 'rgba(164,107,255,0.28)';
      g.beginPath();
      g.ellipse(r.x, r.y, size * 0.5, size * 0.42, 0, 0, Math.PI * 2);
      g.fill();
      if (hole) {
        g.save();
        g.globalAlpha = 0.95;
        drawEffectFrame(g, tinted(hole, '#a46bff'), 'blackhole', Math.floor(r.t * 16), r.x, r.y, size, 'center', true);
        g.restore();
        continue;
      }
      g.fillStyle = 'rgba(20,6,40,0.85)';
      g.beginPath();
      g.ellipse(r.x, r.y, size / 2, size / 2.6, 0, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = '#a46bff';
      g.lineWidth = 3;
      g.stroke();
    }
  }

  /** Blade sweeps: those aimed up the field (`behind`, drawn before the Hunters) or the rest. */
  private drawSweeps(g: CanvasRenderingContext2D, behind: boolean): void {
    const hole = this.fancy ? effectImage('blackhole') : null;
    for (const w of this.sweeps) {
      if (aimsAway(w.a) !== behind) continue;
      // The blade's arc sweeps across (a trailing crescent), fading out.
      const k = w.t / 0.2;
      const from = w.a - w.arc / 2;
      const to = from + w.arc * Math.min(1, k * 2.5);
      if (w.blade && hole) {
        // A sword or glaive: wedges of the black hole's swirling rim, silver-white, revealed across the swing
        // (an outer ring at the blade's reach and a fainter inner one), fading in and out at both ends.
        const size = w.r * 2.6;
        const k2 = sweepCanvas(g, size);
        const x = k2.getContext('2d')!;
        const px = k2.width / size; // canvas pixels per world unit
        x.setTransform(px, 0, 0, px, k2.width / 2, k2.height / 2);
        x.clearRect(-size / 2, -size / 2, size, size);
        x.imageSmoothingEnabled = false;
        const ring = tinted(bladeRingOf(hole), w.color);
        const sh = EFFECTS.blackhole;
        const [bx, by, bw] = sh.box;
        const f = Math.floor(w.t * 40) % sh.frames;
        for (const [rad, alpha, spin] of [[w.r, 1, 0], [w.r * 0.6, 0.7, 3]] as const) {
          const sc = (rad * 2) / bw;
          x.save();
          x.globalAlpha = alpha;
          x.rotate(to + spin);
          x.drawImage(ring, ((f + spin) % sh.frames) * sh.frame, 0, sh.frame, sh.frame, -(bx + bw / 2) * sc, -(by + bw / 2) * sc, sh.frame * sc, sh.frame * sc);
          x.restore();
        }
        // Keep only the swept wedge, fading to nothing at its trailing and leading edges.
        const span = Math.max(0.001, to - from);
        const fade = Math.min(0.45, span / 2.5) / (Math.PI * 2);
        const cone = x.createConicGradient(from, 0, 0);
        const end = span / (Math.PI * 2);
        cone.addColorStop(0, 'rgba(0,0,0,0)');
        cone.addColorStop(Math.min(fade, end / 2), 'rgba(0,0,0,1)');
        cone.addColorStop(Math.max(end - fade, end / 2), 'rgba(0,0,0,1)');
        cone.addColorStop(end, 'rgba(0,0,0,0)');
        cone.addColorStop(1, 'rgba(0,0,0,0)');
        x.globalCompositeOperation = 'destination-in';
        x.fillStyle = cone;
        x.fillRect(-size / 2, -size / 2, size, size);
        x.globalCompositeOperation = 'source-over';
        g.globalAlpha = 1 - k * k;
        g.drawImage(k2, w.x - size / 2, w.y - size / 2, size, size);
        g.globalAlpha = 1;
        continue;
      }
      g.globalAlpha = 0.85 * (1 - k);
      g.strokeStyle = w.color;
      g.lineCap = 'round';
      g.lineWidth = 5;
      g.beginPath();
      g.arc(w.x, w.y, w.r * 0.85, from, to);
      g.stroke();
      g.lineWidth = 2;
      g.beginPath();
      g.arc(w.x, w.y, w.r * 0.55, from, to);
      g.stroke();
      g.globalAlpha = 1;
    }

  }

  /** Spear thrusts and fists: those aimed up the field (`behind`, drawn before the Hunters) or the rest. */
  /** The Time Eater's strikes on the ground (see `quakes`), flattened to lie on it. */
  private drawQuakes(g: CanvasRenderingContext2D): void {
    for (const q of this.quakes) {
      const k = q.t / q.max;
      const out = 1 - (1 - k) * (1 - k);
      g.save();
      g.translate(q.x, q.y);
      // Cracks first, running out from where it struck.
      g.strokeStyle = `rgba(20,8,16,${0.8 * (1 - k)})`;
      g.lineWidth = 3;
      for (const a of q.cracks) {
        const len = q.r * 0.9 * Math.min(1, k * 4);
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(Math.cos(a) * len * 0.5 + Math.sin(a * 3) * 6, Math.sin(a) * len * 0.25);
        g.lineTo(Math.cos(a) * len, Math.sin(a) * len * 0.45);
        g.stroke();
      }
      g.scale(1, 0.45);
      // The ground flashes where it struck...
      g.fillStyle = `rgba(${q.color},${0.55 * (1 - k)})`;
      g.beginPath();
      g.arc(0, 0, q.r * (0.25 + 0.35 * out), 0, Math.PI * 2);
      g.fill();
      // ...and a ring rolls out across it.
      g.strokeStyle = `rgba(${q.color},${1 - k})`;
      g.lineWidth = 2 + 10 * (1 - k);
      g.beginPath();
      g.arc(0, 0, q.r * (0.2 + 0.8 * out), 0, Math.PI * 2);
      g.stroke();
      g.restore();
    }
  }

  private drawStrikes(g: CanvasRenderingContext2D, behind: boolean): void {
    for (const st of this.strikes) {
      if (aimsAway(st.a) !== behind) continue;
      const img = effectImage(st.key);
      if (img) drawStrike(g, img, st);
    }
  }

  /** Is this effect switched on in Settings (its group and itself)? */
  private fxOn(k: FxKey): boolean {
    const fx = this.game.state.settings.fx;
    if (k.startsWith('dmg')) return fx.damage && fx[k];
    return fx.status && fx[k];
  }

  /** A wolf spirit: a pale blue-grey wolf head with ears, streaking when it lunges. */
  /** A Puppeteer's Doll puppet: a little wooden marionette, jerking along on strings that fade upward. */
  /** A bone spike: a pale fang pointing along `a`, `h` tall, from (x, y). */
  private boneSpike(g: CanvasRenderingContext2D, x: number, y: number, a: number, h: number, w: number): void {
    const px = -Math.sin(a) * w;
    const py = Math.cos(a) * w;
    g.beginPath();
    g.moveTo(x + px, y + py);
    g.lineTo(x + Math.cos(a) * h, y + Math.sin(a) * h);
    g.lineTo(x - px, y - py);
    g.closePath();
    g.fill();
    g.stroke();
  }

  /** Monsters pinned by Gideon's bone spikes: the spike field up around their feet (Fancy), or a few drawn spikes. */
  private drawHeld(g: CanvasRenderingContext2D): void {
    const spikes = this.fancy ? effectImage('bonespikes') : null;
    if (spikes) {
      const img = spikes;
      for (const e of this.field.enemies) {
        if (!e.held) continue;
        // Fully up while it holds; sinking back (the sheet's last frames) in its last quarter second.
        const f = e.held > 0.25 ? 3 : 3 + Math.min(2, Math.floor((0.25 - e.held) * 12));
        drawEffectFrame(g, img, 'bonespikes', f, e.x, e.y + e.r * 0.7, e.r * 2.2, 'bottom');
      }
      return;
    }
    g.save();
    g.fillStyle = '#efe4c8';
    g.strokeStyle = '#4a3a2a';
    g.lineWidth = 1.5;
    for (const e of this.field.enemies) {
      if (!e.held) continue;
      const k = Math.min(1, e.held * 4); // sink back into the ground as it ends
      for (let i = 0; i < 4; i++) {
        const side = (i - 1.5) / 1.5;
        this.boneSpike(g, e.x + side * e.r * 0.9, e.y + e.r * 0.6, -Math.PI / 2 + side * 0.35, e.r * 1.1 * k, 3);
      }
    }
    g.restore();
  }

  /** Gideon's Bone Wall: a ring of bone spikes around every Hunter while it stands. */
  private drawBoneWall(g: CanvasRenderingContext2D): void {
    const f = this.field;
    if (f.boneWall <= 0) return;
    const R = f.boneWallR;
    const k = Math.min(1, f.boneWall * 3); // sinks back into the ground in its last moments
    g.save();
    g.fillStyle = '#efe4c8';
    g.strokeStyle = '#4a3a2a';
    g.lineWidth = 2;
    const spots = [{ x: 0, y: 0 }, ...f.helpers.map((h) => ({ x: h.x, y: h.y }))];
    const n = 18;
    for (const p of spots)
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        const h = (i % 2 ? 18 : 26) * k;
        this.boneSpike(g, p.x + Math.cos(a) * (R - 6), p.y + Math.sin(a) * (R - 6), a, h, 6);
      }
    g.restore();
  }

  private drawPuppet(g: CanvasRenderingContext2D, sm: Summon): void {
    const fade = Math.min(1, sm.life / 1.2);
    const r = SUMMON_RADIUS;
    const jerk = Math.sin(this.time * 12 + sm.maxLife * 3) * 2;
    g.globalAlpha = 0.5 * fade;
    g.strokeStyle = '#f0e0c0';
    g.lineWidth = 1;
    for (const side of [-1, 1]) {
      g.beginPath();
      g.moveTo(sm.x + side * r * 0.6, sm.y - r * 0.4 + jerk);
      g.lineTo(sm.x + side * r * 0.3, sm.y - r * 3);
      g.stroke();
    }
    g.globalAlpha = fade;
    g.fillStyle = '#c8956a';
    g.strokeStyle = OUTLINE;
    g.lineWidth = 2;
    // Body, then head
    g.fillRect(sm.x - r * 0.45, sm.y - r * 0.1 + jerk, r * 0.9, r * 1.1);
    g.strokeRect(sm.x - r * 0.45, sm.y - r * 0.1 + jerk, r * 0.9, r * 1.1);
    g.beginPath();
    g.arc(sm.x, sm.y - r * 0.5 + jerk, r * 0.55, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.fillStyle = '#ff4060';
    g.fillRect(sm.x - 3, sm.y - r * 0.6 + jerk, 2, 2);
    g.fillRect(sm.x + 1, sm.y - r * 0.6 + jerk, 2, 2);
    g.globalAlpha = 1;
  }

  private drawWolf(g: CanvasRenderingContext2D, sm: Summon): void {
    const fade = Math.min(1, sm.life / 1.2);
    const r = SUMMON_RADIUS + 1;
    if (sm.dash > 0) {
      g.globalAlpha = 0.35 * fade;
      g.fillStyle = '#9fd8ff';
      g.beginPath();
      g.arc(sm.x, sm.y, r + 7, 0, Math.PI * 2);
      g.fill();
    }
    g.globalAlpha = 0.85 * fade;
    g.fillStyle = '#cfe0ee';
    g.strokeStyle = '#3a4a5a';
    g.lineWidth = 2;
    // Ears
    for (const side of [-1, 1]) {
      g.beginPath();
      g.moveTo(sm.x + side * r * 0.9, sm.y - r * 0.2);
      g.lineTo(sm.x + side * r * 0.55, sm.y - r * 1.35);
      g.lineTo(sm.x + side * r * 0.1, sm.y - r * 0.7);
      g.closePath();
      g.fill();
      g.stroke();
    }
    g.beginPath();
    g.arc(sm.x, sm.y, r, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.fillStyle = '#1e2a36';
    g.fillRect(sm.x - 4, sm.y - 2, 2, 3);
    g.fillRect(sm.x + 2, sm.y - 2, 2, 3);
    g.fillRect(sm.x - 1, sm.y + 3, 2, 2);
    g.globalAlpha = 1;
  }

  /**
   * "RELOADING!" (guns), "RECHARGING!" (staffs) or "SUMMONING!" (tomes) over or under each Hunter waiting on
   * their weapon, fading away from right to left as the wait runs out.
   */
  private drawReloads(g: CanvasRenderingContext2D): void {
    const st = this.game.state.settings;
    if (!st.reloads) return;
    const spots: Array<{ who: Shooter; x: number; y: number }> = [{ who: this.field.lead, x: 0, y: 0 }, ...this.field.helpers.map((h) => ({ who: h.id as Shooter, x: h.x, y: h.y }))];
    const m = g.getTransform().a;
    for (const s of spots) {
      const status = this.field.weaponStatus(s.who);
      if (!status) continue;
      const { text, progress: p } = status;
      // A tome's "SUMMONING!" has its own switch (off by default).
      if (text === 'SUMMONING!' && !st.summonText) continue;
      const label = reloadLabel(text, m);
      const w = label.w;
      const x = s.x - w / 2;
      const y = s.y + (st.reloadPos === 'below' ? 1 : -1) * (PLAYER_RADIUS * CHAR_SCALE + 14 / Z);
      // What's left of the wait: the text from the left edge, shrinking toward it as the wait runs (the label's
      // picture, drawn once, cut off at that edge).
      const edge = x - 4 + (w + 8) * (1 - p);
      const show = Math.max(0, Math.min(label.cw, (edge - (x - label.pad)) * m));
      if (show > 0) g.drawImage(label.c, 0, 0, show, label.c.height, x - label.pad, y - label.h / 2, show / m, label.h);
      // The fading edge breaks up into pixels: sparks and metal for guns, magic for staffs, a haze for tomes.
      const palette = EDGE_PIXELS[text] ?? EDGE_PIXELS['RELOADING!'];
      const px = 2 / Z;
      const half = 7 / Z;
      if (st.reloadStyle === 'fancy' && p > 0 && p < 1) {
        for (let i = 0; i < 9; i++) {
          g.fillStyle = palette[(Math.random() * palette.length) | 0];
          g.globalAlpha = 0.6 + Math.random() * 0.4;
          g.fillRect(edge - Math.random() * 6 / Z, y - half + Math.random() * half * 2, px, px);
        }
        g.globalAlpha = 1;
        if (Math.random() < 0.35) this.fx.burst(edge, y - half + Math.random() * half * 2, palette[(Math.random() * palette.length) | 0], 1, 40 / Z, 2.5 / Z, text === 'RELOADING!' ? 300 : -60, true);
      }
    }
  }

  /** Ranged weapons' projectiles shed particles of the damage they deal (see TRAILS). */
  private emitTrails(dt: number): void {
    if (!detail.trails) return;
    const types = new Map<string, DamageType>();
    for (const b of this.field.bullets) {
      if (!TRAIL_KINDS.has(b.kind)) continue;
      const key = `${b.shooter}:${b.mode ?? 'long'}`;
      let type = b.dtype ?? types.get(key);
      if (!type) types.set(key, (type = this.game.damageTypeOf(b.shooter, b.mode ?? 'long')));
      const st = TRAILS[type];
      if (!st) continue;
      for (let n = st.rate * dt * TRAIL_DENSITY; n > 0; n--) {
        if (n < 1 && Math.random() >= n) break;
        const j = () => (Math.random() - 0.5) * st.drift;
        // Anywhere along the stretch it just flew, so fast shots leave an unbroken streak.
        const back = Math.random() * dt;
        this.fx.trail(b.x - b.vx * back + (Math.random() - 0.5) * 4, b.y - b.vy * back + (Math.random() - 0.5) * 4, j(), j() - st.rise, st.colors[Math.floor(Math.random() * st.colors.length)], st.size * TRAIL_SIZE * (0.7 + Math.random() * 0.6), st.life * (0.7 + Math.random() * 0.6), st.gravity, st.square);
      }
    }
  }

  /** Draws a character (`draw` works in world units) CHAR_SCALE times bigger around its spot (x, y). */
  private scaledAt(g: CanvasRenderingContext2D, x: number, y: number, draw: () => void): void {
    g.save();
    g.translate(x, y);
    g.scale(CHAR_SCALE, CHAR_SCALE);
    g.translate(-x, -y);
    draw();
    g.restore();
  }

  /** Effect art is the Fancy area effect style (Settings); Basic keeps plain shapes. */
  /** The Clarity Border's opacity (0 when it's off). */
  private get clarity(): number {
    return CLARITY_ALPHA[this.game.state.settings.clarity] ?? 0;
  }

  /** The battlefield is crowded (see CROWD_ON): monsters drop their Clarity Border, to keep the frame rate up. */
  private crowded = false;

  /** A monster's Clarity Border: none while the field is crowded (a Guardian keeps its own). */
  private monsterClarity(e: Enemy): number {
    return (this.crowded || !detail.borders) && !e.boss ? 0 : this.clarity;
  }

  private get fancy(): boolean {
    return this.game.state.settings.aoeStyle !== 'basic';
  }

  /** Plays a magic effect once: `size` is its longer side; 'bottom' anchors strikes that come down from above. */
  /** A spell's moment on the field (see FieldEvent 'spell'). */
  private spellEvent(e: Extract<FieldEvent, { type: 'spell' }>): void {
    const rgb = hexRgb(e.color);
    switch (e.fx) {
      case 'spike':
        // An ice spike bursting up out of the ground.
        if (this.fancy) this.playEffect('icespikes', e.x, e.y + e.r * 0.6, e.r * 2.4, 'bottom', 24);
        else this.rings.push({ x: e.x, y: e.y, t: 0, r: e.r, color: rgb, max: 0.25, fill: true });
        this.fx.burst(e.x, e.y, '#e8f8ff', 4, 90, 2.5, 0, true);
        break;
      case 'cone':
        // Fire Breath (an Imp's): a spray of fire aimed down the cone, embers flying out.
        if (e.color === DAMAGE_TYPES.fire.color) {
          if (this.fancy) this.playEffect('firebreath', e.x + Math.cos(e.a!) * e.r * 0.5, e.y + Math.sin(e.a!) * e.r * 0.5, e.r * 1.05, 'center', 22, 0, 1, undefined, e.a);
          else this.sweeps.push({ x: e.x, y: e.y, a: e.a!, arc: e.arc!, r: e.r, color: e.color, t: 0 });
          for (let i = 0; i < 8; i++) {
            const a = e.a! + (Math.random() - 0.5) * e.arc!;
            const d = e.r * (0.3 + Math.random() * 0.7);
            this.fx.burst(e.x + Math.cos(a) * d, e.y + Math.sin(a) * d, i % 2 ? '#ffd23a' : e.color, 1, 70, 3, -60, true);
          }
          break;
        }
        // A fan of frost: frost sprays bursting across the cone (Fancy) or a pale sweep, and shards flying out.
        if (this.fancy)
          for (let i = 0; i < 5; i++) {
            const a = e.a! + ((i - 2) / 4) * e.arc!;
            const d = e.r * (0.45 + 0.4 * (i % 2));
            this.playEffect('frost', e.x + Math.cos(a) * d, e.y + Math.sin(a) * d, e.r * 0.55, 'bottom', 20, 0, 1, e.color);
          }
        else this.sweeps.push({ x: e.x, y: e.y, a: e.a!, arc: e.arc!, r: e.r, color: e.color, t: 0 });
        for (let i = 0; i < 14; i++) {
          const a = e.a! + (Math.random() - 0.5) * e.arc!;
          const d = e.r * (0.3 + Math.random() * 0.7);
          this.fx.burst(e.x + Math.cos(a) * d, e.y + Math.sin(a) * d, i % 2 ? '#e8f8ff' : e.color, 1, 70, 3, 0, true);
        }
        break;
      case 'rune':
        // A pulse of Marceline's Rune Circle: the circle flares in its enchantment's colour, runes sparking round it.
        this.rings.push({ x: e.x, y: e.y, t: 0, r: e.r, color: rgb, max: 0.45, fill: true });
        this.rings.push({ x: e.x, y: e.y, t: 0, r: e.r, color: rgb, max: 0.45, grow: true });
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          this.fx.burst(e.x + Math.cos(a) * e.r * 0.85, e.y + Math.sin(a) * e.r * 0.85, i % 2 ? '#f4e8ff' : e.color, 2, 60, 3, -120, true);
        }
        break;
      case 'sun':
        if (this.fancy) this.playEffect('sunstrike', e.x, e.y + e.r * 0.3, e.r * 2.4, 'bottom', 16);
        this.rings.push({ x: e.x, y: e.y, t: 0, r: e.r, color: rgb, max: 0.8, fill: true });
        break;
      case 'drop':
        // An acid drop splashing down: the pack's bubbling splash (Fancy), or a streak and a ring.
        if (this.fancy) this.playEffect('acid', e.x, e.y + e.r * 0.4, e.r * 2, 'bottom', 22, 2, 0.9, e.color);
        else {
          this.beams.push({ x1: e.x + 6, y1: e.y - 70, x2: e.x, y2: e.y, color: e.color, width: 2, t: 0 });
          this.rings.push({ x: e.x, y: e.y, t: 0, r: e.r, color: rgb, max: 0.3 });
        }
        this.fx.burst(e.x, e.y, e.color, 3, 70, 2, 0, true);
        break;
      case 'anchor':
        if (this.fancy) this.playEffect('blackhole', e.x, e.y, e.r * 1.6, 'center', 16, 0, 0.4, e.color); // faint: a vast well shouldn't hide the fight
        else this.rings.push({ x: e.x, y: e.y, t: 0, r: e.r, color: rgb, max: 0.4 });
        this.fx.burst(e.x, e.y, e.color, 10, 120, 3, 0, true);
        break;
      case 'rock':
        // A rock crashing down out of the sky: an impact in stone (Fancy) or a streak and a ring, then dust and chips.
        if (this.fancy) this.playEffect('stones', e.x, e.y + e.r * 0.6, e.r * 2.4, 'bottom', 24);
        else {
          this.beams.push({ x1: e.x + 14, y1: e.y - 110, x2: e.x, y2: e.y, color: '#8a8478', width: 6, t: 0 });
          this.rings.push({ x: e.x, y: e.y, t: 0, r: e.r, color: '200,190,170', max: 0.3, fill: true });
        }
        this.fx.burst(e.x, e.y, '#9a9488', 6, 110, 3, 300, true);
        this.shake = Math.max(this.shake, 0.06);
        break;
      case 'arrows':
        // Volley of Rain: arrows dropping out of the sky (the pack's volley in Fancy, a streak in Basic).
        // Bigger than a plain hit's art, with a pale streak where it fell and a puff of dust where it lands.
        if (this.fancy) this.playEffect('arrows', e.x, e.y + 10, 110, 'bottom', 18);
        this.beams.push({ x1: e.x - 12, y1: e.y - 160, x2: e.x, y2: e.y, color: '#f4e2b0', width: 3, t: 0 });
        this.rings.push({ x: e.x, y: e.y, t: 0, r: 12, color: '232,210,168', max: 0.25 });
        this.fx.burst(e.x, e.y, '#c8b48a', 4, 70, 2.5, 300, true);
        break;
      case 'shock':
        // A hammer's Aftershock: a second impact in its element.
        if (this.fancy) this.playEffect('smash', e.x, e.y, e.r * 2.1, 'center', 26, SMASH_START, 0.55, e.color);
        else this.rings.push({ x: e.x, y: e.y, t: 0, r: e.r, color: hexRgb(e.color), max: 0.35 });
        this.shake = Math.max(this.shake, 0.12);
        break;
      case 'break':
        // The boulder breaks apart: shards and dust (Fancy) or a ring, and chunks of rock flying everywhere.
        if (this.fancy) {
          this.playEffect('shards', e.x, e.y, e.r * 1.6, 'center', 12, 0, 1, STONE_COLOR);
          this.playEffect('puff', e.x, e.y, e.r * 2, 'center', 20, 0, 0.7, STONE_COLOR);
        } else this.rings.push({ x: e.x, y: e.y, t: 0, r: e.r, color: '200,190,170', max: 0.35 });
        this.fx.burst(e.x, e.y, '#9a9488', 10, 160, 4, 300, true);
        this.fx.burst(e.x, e.y, '#6a6458', 8, 120, 3, 300, true);
        this.shake = Math.max(this.shake, 0.1);
        break;
      case 'meteor':
        // Starfall: flaming meteors raining down where a Meteor Golem lands.
        sfx('explosion');
        if (this.fancy) this.playEffect('meteor', e.x, e.y + e.r * 0.5, e.r * 2.2, 'bottom', 20);
        else this.rings.push({ x: e.x, y: e.y, t: 0, r: e.r, color: rgb, max: 0.35, fill: true });
        this.fx.burst(e.x, e.y, '#ffb04a', 10, 140, 3, 200, true);
        this.shake = Math.max(this.shake, 0.12);
        break;
      case 'wings':
        // A Valkyrie's Guardian Wings spreading round the Hunter she shields.
        if (this.fancy) this.playEffect('wings', e.x, e.y - 6, e.r * 3, 'center', 16);
        break;
      case 'iceburst':
        // A burst of ice shards (a Frost Sprite's bolt, an Ice Wolf's freezing bite).
        if (this.fancy) this.playEffect('iceburst', e.x, e.y, e.r * 2, 'center', 18);
        else this.rings.push({ x: e.x, y: e.y, t: 0, r: e.r, color: rgb, max: 0.25 });
        break;
      case 'rise':
        // The dead getting back up: a puff of grave dust and violet motes.
        if (this.fancy) this.playEffect('puff', e.x, e.y, e.r * 2.4, 'center', 20, 0, 0.8, e.color);
        this.fx.burst(e.x, e.y, '#c8a0ff', 8, 80, 2.5, 0, true);
        break;
      case 'spray':
        // Poison Spray: the pack's splash flung down the cone (Fancy), or a sweep, and droplets flying out.
        if (this.fancy) this.playEffect('acidsplash', e.x + Math.cos(e.a!) * e.r * 0.5, e.y + Math.sin(e.a!) * e.r * 0.5, e.r * 1.1, 'center', 20, 0, 1, undefined, e.a);
        else this.sweeps.push({ x: e.x, y: e.y, a: e.a!, arc: e.arc!, r: e.r, color: e.color, t: 0 });
        for (let i = 0; i < 10; i++) {
          const a = e.a! + (Math.random() - 0.5) * e.arc!;
          const d = e.r * (0.3 + Math.random() * 0.7);
          this.fx.burst(e.x + Math.cos(a) * d, e.y + Math.sin(a) * d, i % 2 ? '#c8ff7a' : e.color, 1, 60, 3, 0, true);
        }
        break;
      case 'lburst':
        // A Lightning Ball bursting.
        if (this.fancy) this.playEffect('lightningburst', e.x, e.y, e.r * 2.2, 'center', 22);
        else this.rings.push({ x: e.x, y: e.y, t: 0, r: e.r, color: rgb, max: 0.3 });
        this.fx.burst(e.x, e.y, '#ffffff', 6, 120, 2.5, 0, true);
        break;
      case 'bones': {
        // Gideon's Bone Spikes: the traps pack's spike field bursting up across the spot (Fancy), or a pale ring.
        if (!this.fancy) {
          this.rings.push({ x: e.x, y: e.y, t: 0, r: e.r, color: rgb, max: 0.4, pixel: true });
          break;
        }
        this.playEffect('bonespikes', e.x, e.y, e.r * 2, 'center', 12);
        break;
      }
      case 'eye':
        // The Eye of Flame opening: flames flaring up from a ring on the ground, then its beam (a moment later).
        if (this.fancy) this.playEffect('eyefire', e.x, e.y + e.r * 0.5, e.r * 2.6, 'bottom', 16);
        else this.rings.push({ x: e.x, y: e.y, t: 0, r: e.r, color: rgb, max: 0.6, fill: true });
        this.fx.burst(e.x, e.y, '#ffd23a', 6, 50, 2.5, -60, true);
        break;
    }
  }

  /** A spell lingering on the field: an acid cloud, a poison mist, cursed ground, a gravity anchor. */
  /**
   * The puddles or zones to draw, each with how see-through it is: late in the game they pile up by the dozen, many as
   * big as the field, so only the newest layers show (newestOfKind), and one that's covered fades out in a moment.
   */
  private groundShown<T extends { r: number; life: number }>(list: T[], kind: (x: T) => string, step: number, sort: 'puddles' | 'zones'): Array<[T, number]> {
    const show = new Set(newestOfKind(list, kind, (this.w * this.h) / (Z * Z), detail.layers));
    const out: Array<[T, number]> = [];
    // What has just joined another (EFFECT_CAP) fades from where it lay.
    const all = new Set(list);
    if (list.length) for (const x of this.groundLast[sort] as T[]) if (x.life > 0 && !all.has(x)) all.add(x);
    for (const x of all) {
      const was = this.groundFade.get(x);
      const now = show.has(x) ? Math.min(1, (was ?? 1) + step) : Math.max(0, (was ?? 0) - step);
      if (now !== was && (was !== undefined || now > 0)) this.groundFade.set(x, now);
      if (now > 0) out.push([x, now]);
    }
    this.groundLast[sort] = out.map(([x]) => x);
    return out;
  }

  private drawZone(g: CanvasRenderingContext2D, z: SpellZone, shown = 1): void {
    const fade = Math.min(1, z.life / 0.5, (z.max - z.life) / 0.25 + 0.2) * shown;
    const t = this.time;
    g.save();
    switch (z.kind) {
      case 'lightningBall': {
        // The pack's crackling ball of lightning (Fancy), or a flickering white orb.
        const ball = this.fancy ? effectImage('lightningball') : null;
        if (ball) drawEffectFrame(g, ball, 'lightningball', Math.floor(t * 16), z.x, z.y, z.r * 0.5, 'center', true);
        else {
          g.globalAlpha = 0.5 + 0.3 * Math.sin(t * 30);
          g.fillStyle = DAMAGE_TYPES.lightning.color;
          g.beginPath();
          g.arc(z.x, z.y, 12, 0, Math.PI * 2);
          g.fill();
          g.globalAlpha = 1;
          g.fillStyle = '#ffffff';
          g.beginPath();
          g.arc(z.x, z.y, 6, 0, Math.PI * 2);
          g.fill();
        }
        break;
      }
      case 'acidRain': {
        // Fancy: a few rings of the pack's wispy clouds over the spot (four circling together in each, like the
        // Poison Mist's), each ring turning at its own pace.
        const wisp = this.fancy ? effectImage('poison') : null;
        if (wisp) {
          g.globalAlpha = 0.75 * fade;
          const rings: Array<[number, number, number]> = [
            [-0.5, -0.08, 0.55],
            [0.48, -0.2, -0.45],
            [0.04, 0.38, 0.65],
          ];
          rings.forEach(([ox, oy, spin], j) => {
            for (let i = 0; i < 4; i++) {
              const a = (i / 4) * Math.PI * 2 + t * spin + j;
              drawEffectFrame(g, wisp, 'poison', Math.floor(t * 10 + i * 2 + j * 3), z.x + ox * z.r + Math.cos(a) * z.r * 0.28, z.y + oy * z.r + Math.sin(a) * z.r * 0.2, z.r * 0.52, 'center', true);
            }
          });
          break;
        }
        // A dark cloud hanging over the spot, rain streaking down out of it.
        g.globalAlpha = 0.18 * fade;
        g.fillStyle = '#c6f03a';
        g.beginPath();
        g.ellipse(z.x, z.y, z.r, z.r * 0.6, 0, 0, Math.PI * 2);
        g.fill();
        g.globalAlpha = 0.75 * fade;
        g.fillStyle = '#3a4a20';
        for (let i = 0; i < 7; i++) {
          const a = (i / 7) * Math.PI * 2 + t * 0.4;
          g.beginPath();
          g.arc(z.x + Math.cos(a) * z.r * 0.55, z.y - 70 + Math.sin(a) * 10, z.r * 0.32, 0, Math.PI * 2);
          g.fill();
        }
        g.strokeStyle = '#c6f03a';
        g.lineWidth = 1.5;
        g.globalAlpha = 0.6 * fade;
        for (let i = 0; i < 12; i++) {
          const px = z.x + (((i * 37) % 100) / 100 - 0.5) * z.r * 1.6;
          const py = z.y - 60 + ((t * 260 + i * 23) % 70);
          g.beginPath();
          g.moveTo(px, py);
          g.lineTo(px - 2, py + 8);
          g.stroke();
        }
        break;
      }
      case 'poisonMist': {
        // Fancy: the pack's poison clouds rolling round the spot.
        const mist = this.fancy ? effectImage('poison') : null;
        if (mist) {
          g.globalAlpha = 0.7 * fade;
          for (let i = 0; i < 4; i++) {
            const a = (i / 4) * Math.PI * 2 + t * 0.5;
            drawEffectFrame(g, mist, 'poison', Math.floor(t * 10 + i * 2), z.x + Math.cos(a) * z.r * 0.4, z.y + Math.sin(a) * z.r * 0.3, z.r * 1.1, 'center', true);
          }
          break;
        }
        // Rolling green fog: soft blobs drifting around its centre.
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2 + t * 0.7 + i;
          const d = z.r * (0.25 + 0.35 * Math.abs(Math.sin(t + i)));
          g.globalAlpha = 0.22 * fade;
          g.fillStyle = i % 2 ? '#6fdc5a' : '#3a8a3a';
          g.beginPath();
          g.arc(z.x + Math.cos(a) * d, z.y + Math.sin(a) * d * 0.7, z.r * 0.55, 0, Math.PI * 2);
          g.fill();
        }
        break;
      }
      case 'raiseDead': {
        if (z.r > 600) {
          // Eternal Legion: the whole field is cursed: a faint violet haze, motes rising everywhere.
          g.globalAlpha = 0.12 * fade;
          g.fillStyle = '#3a1a4a';
          g.fillRect(-this.w, -this.h, this.w * 2, this.h * 2);
          g.fillStyle = '#c8a0ff';
          for (let i = 0; i < 30; i++) {
            const p = (t * 0.5 + i / 30) % 1;
            g.globalAlpha = (1 - p) * fade * 0.8;
            g.fillRect(((i * 73) % 100) * 6 - 300, ((i * 37) % 100) * 6 - 300 - p * 50, 3, 3);
          }
          break;
        }
        // Cursed ground: a dark violet circle, its rim pulsing, motes rising off it.
        g.globalAlpha = 0.3 * fade;
        g.fillStyle = '#3a1a4a';
        g.beginPath();
        g.ellipse(z.x, z.y, z.r, z.r * 0.75, 0, 0, Math.PI * 2);
        g.fill();
        g.globalAlpha = (0.5 + 0.3 * Math.sin(t * 5)) * fade;
        g.strokeStyle = '#b09a60';
        g.setLineDash([6, 5]);
        g.lineWidth = 2;
        g.stroke();
        g.setLineDash([]);
        g.fillStyle = '#c8a0ff';
        for (let i = 0; i < 8; i++) {
          const p = (t * 0.6 + i / 8) % 1;
          const a = i * 2.4;
          g.globalAlpha = (1 - p) * fade;
          g.fillRect(z.x + Math.cos(a) * z.r * 0.7 * ((i % 3) / 3 + 0.3) - 1.5, z.y + Math.sin(a) * z.r * 0.5 - p * 40, 3, 3);
        }
        break;
      }
      case 'boulder': {
        // A big rolling boulder: its shadow, then the rock turning the way it rolls.
        const v = hyp(z.vx, z.vy);
        pixelShadow(g, z.x, z.y + z.r * 0.8, z.r * 0.95, z.r * 0.3, 0.25);
        g.translate(z.x, z.y);
        g.rotate(((z.max - z.life) * v) / z.r * (z.vx < 0 ? -1 : 1) * 0.6);
        // The pack's grey rock (shapes until it loads).
        const rock = gearImage(ROCK_ICON);
        if (rock) {
          g.imageSmoothingEnabled = false;
          g.drawImage(rock, -z.r * 1.15, -z.r * 1.15, z.r * 2.3, z.r * 2.3);
        } else drawRock(g, z.r, '#8a8478');
        break;
      }
      case 'gravityAnchor': {
        // A black hole at the anchor, pulling a ring of pixels in from its reach.
        const img = effectImage('blackhole');
        g.globalAlpha = 0.45 * fade;
        if (img) drawEffectFrame(g, img, 'blackhole', Math.floor(t * 12), z.x, z.y, z.r * 0.7, 'center', true);
        g.strokeStyle = '#ff5fd7';
        g.lineWidth = 2;
        g.globalAlpha = 0.3 * fade;
        g.beginPath();
        g.arc(z.x, z.y, z.r * (1 - ((t * 1.5) % 1)), 0, Math.PI * 2);
        g.stroke();
        break;
      }
    }
    g.restore();
  }

  /** A Divine buff reaching a Hunter: a phoenix rising in golden light, stone armor closing round them, a runner's flash. */
  private blessFx(e: Extract<FieldEvent, { type: 'bless' }>): void {
    const feet = PLAYER_RADIUS * CHAR_SCALE;
    if (!this.fancy) {
      this.rings.push({ x: e.x, y: e.y, t: 0, r: 26, color: '255,206,84', max: 0.35, fill: true });
      this.rings.push({ x: e.x, y: e.y, t: 0, r: 60, color: hexRgb(e.color), max: 0.4 });
      return;
    }
    if (e.art === 'phoenix') {
      this.anims.push({ key: 'phoenixglow', x: e.x, y: e.y - 18, size: 118, anchor: 'center', fps: 15, t: 0, start: 0, alpha: 0.55, vy: -10 });
      this.anims.push({ key: 'phoenix', x: e.x, y: e.y + feet, size: 112, anchor: 'bottom', fps: 9, t: -0.12, start: 0, alpha: 1, vy: -26 });
      this.fx.burst(e.x, e.y, '#ffe48a', 14, 90, 3, -140, true);
    } else if (e.art === 'stonearmor') {
      this.anims.push({ key: 'stonearmor', x: e.x, y: e.y - 2, size: 112, anchor: 'center', fps: 9, t: 0, start: 0, alpha: 1 });
      this.fx.burst(e.x, e.y + feet, '#b98a4a', 12, 110, 4, 300, true);
    } else {
      this.anims.push({ key: 'speedbuff', x: e.x, y: e.y - 40, size: 150, anchor: 'center', fps: 10, t: 0, start: 0, alpha: 1, color: e.color });
      // Wind kicked back past their feet, both ways, as if they'd shot off.
      for (const side of [0, Math.PI]) this.anims.push({ key: 'windburst', x: e.x + Math.cos(side) * 22, y: e.y + feet - 4, size: 58, anchor: 'center', fps: 14, t: -0.25, start: 2, alpha: 0.9, color: e.color, angle: side || 1e-6, vx: Math.cos(side) * 70 });
      this.fx.burst(e.x, e.y + feet, e.color, 10, 120, 3, 0, true);
    }
  }

  /** A monster raised by Raise Dead: its own art, ghostly violet, fading as its time runs out. */
  /** The monster whose art a summon wears, by its look (and, for wisps, its kind). */
  private summonArt(sm: Summon): EnemyId {
    if (sm.art) return sm.art;
    if (sm.look === 'wolf') return 'wolf';
    if (sm.look === 'puppet') return 'puppet';
    if (sm.look === 'skeleton') return 'skeleton';
    if (sm.look === 'rock') return 'stoneGolem';
    if (sm.look === 'mushroom') return 'toadstool';
    return SUMMON_ART[sm.type] ?? 'wraith';
  }

  /** A summon's damage type: its gear ability's, else its Hunter's weapon's. */
  private summonType(sm: Summon): DamageType {
    return sm.gear?.damageType ?? this.game.damageTypesOf(sm.who)[0] ?? 'physical';
  }

  /** Draws a summon as its monster's art. False if the art isn't loaded yet (the old shapes stand in). */
  private drawSummonSprite(g: CanvasRenderingContext2D, sm: Summon): boolean {
    const id = this.summonArt(sm);
    const def = enemyDef(id);
    const img = sprite(`enemies/${id}`);
    const sheetKey = MONSTER_SHEETS[id];
    const sheet = sheetKey ? monsterSheetImage(sheetKey) : null;
    const hasSheet = !!(sheetKey && sheet && sheet.complete && sheet.naturalWidth > 0);
    if (!hasSheet && !img) return false;
    const type = this.summonType(sm);
    const color = DAMAGE_TYPES[type].color;
    const physical = type === 'physical';
    const ring = physical ? SUMMON_PHYSICAL_RING : color;
    // Summons are a little smaller than the monster they look like, whatever its size.
    const ra = SUMMON_RADIUS * 1.25 * (sm.look === 'rock' ? 1.3 : 1) * Math.min(1.25, SIZE_SCALE[def.size ?? 'medium']);
    const fade = Math.min(1, sm.life / 1.2);
    const bob = sm.look === 'wisp' ? Math.sin(this.time * 8 + sm.maxLife) * 2 : 0;
    // Facing the way it's running (toward the monsters if it hasn't moved yet): mirrored when that's left.
    const vx = sm.vx ?? -sm.x;
    const vy = sm.vy ?? 0;
    const left = vx < 0;
    const dir: 'D' | 'U' | 'L' | 'R' = Math.abs(vy) > Math.abs(vx) * 1.2 ? (vy < 0 ? 'U' : 'D') : left ? 'L' : 'R';
    g.save();
    g.translate(sm.x, sm.y + bob);
    g.scale(CHAR_SCALE, CHAR_SCALE);
    g.globalAlpha = 0.95 * fade;
    if (sm.look === 'wolf' && sm.dash > 0) {
      g.globalAlpha = 0.35 * fade;
      g.fillStyle = color;
      g.beginPath();
      g.arc(0, 0, ra + 6, 0, Math.PI * 2);
      g.fill();
      g.globalAlpha = 0.95 * fade;
    }
    g.imageSmoothingEnabled = false;
    if (hasSheet) {
      const sh = SHEETS[sheetKey!];
      const art = tinted(sheet!, physical ? undefined : color);
      const frame = Math.floor(this.time * 8 + sm.maxLife) % sh.cols;
      const row = sheetRow(sh, sh.order === 'SIDE' ? (left ? 'L' : 'R') : dir);
      if (sideFlip(sh, left ? -1 : 1)) g.scale(-1, 1);
      drawSheetFrame(g, outlineOf(art, ring, 1), sh, row, frame, ra * SHEET_SCALE);
      drawSheetFrame(g, art, sh, row, frame, ra * SHEET_SCALE);
    } else if (img) {
      const art = tinted(img, physical ? undefined : color);
      const size = ra * SPRITE_SCALE;
      if (left) g.scale(-1, 1);
      g.drawImage(outlineOf(art, ring, 1), -size / 2, -size / 2, size, size);
      g.drawImage(art, -size / 2, -size / 2, size, size);
    }
    g.restore();
    return true;
  }

  private drawRisen(g: CanvasRenderingContext2D, sm: Summon): void {
    const id = sm.risen!.enemy;
    const def = enemyDef(id);
    const ra = def.radius * SIZE_SCALE[def.size ?? 'medium'];
    const img = sprite(`enemies/${id}`);
    const sheetKey = MONSTER_SHEETS[id];
    const sheet = sheetKey ? monsterSheetImage(sheetKey) : null;
    g.save();
    g.translate(sm.x, sm.y + Math.sin(this.time * 6 + sm.maxLife) * 2);
    g.globalAlpha = 0.75 * Math.min(1, sm.life / 1);
    if (sheetKey && sheet && sheet.complete && sheet.naturalWidth > 0) {
      const sh = SHEETS[sheetKey];
      drawSheetFrame(g, tinted(sheet, '#b48cff'), sh, sheetRow(sh, 'D'), Math.floor(this.time * 8) % sh.cols, ra * SHEET_SCALE);
    } else if (img) {
      const size = ra * SPRITE_SCALE;
      g.drawImage(tinted(img, '#b48cff'), -size / 2, -size / 2, size, size);
    } else {
      g.fillStyle = '#b48cff';
      g.beginPath();
      g.arc(0, 0, SUMMON_RADIUS, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
  }

  /** One playing effect, at its frame. */
  private drawAnim(g: CanvasRenderingContext2D, a: Anim): void {
    const img = effectImage(a.key);
    if (!img || a.t < 0) return;
    // A fading one rises to its opacity and falls back over its frames (a half sine).
    const life = (a.t * a.fps) / Math.max(1, EFFECTS[a.key].frames - a.start);
    g.globalAlpha = a.fade ? a.alpha * Math.sin(Math.PI * Math.min(1, Math.max(0, life))) : a.alpha;
    // Toned down, one that covers most of the field is faint: it hides the fight (and little else shows by then).
    if (detailStep && a.size * Z > Math.min(this.w, this.h) * 0.6) g.globalAlpha *= 0.35;
    if (a.angle) {
      g.save();
      g.translate(a.x, a.y);
      g.rotate(a.angle);
      drawEffectFrame(g, tinted(img, a.color), a.key, a.start + Math.floor(a.t * a.fps), 0, 0, a.size, a.anchor);
      g.restore();
    } else drawEffectFrame(g, tinted(img, a.color), a.key, a.start + Math.floor(a.t * a.fps), a.x, a.y, a.size, a.anchor);
    g.globalAlpha = 1;
  }

  private playEffect(key: EffectKey, x: number, y: number, size: number, anchor: 'center' | 'bottom' = 'center', fps = 18, start = 0, alpha = 1, color?: string, angle?: number, fade = false): void {
    // The busiest moments stay cheap: only so much at once (Arrow Rain's many arrows apart, so they leave room for the rest).
    const most = key === 'arrows' ? detail.arrows : detail.art;
    let n = 0;
    for (const a of this.anims) if ((a.key === 'arrows') === (key === 'arrows') && ++n >= most) return;
    this.anims.push({ key, x, y, size, anchor, fps, t: 0, start, alpha, color, ...(angle ? { angle } : {}), ...(fade ? { fade } : {}) });
  }

  /** Where each gold monster has been lately (by enemy id): its sparkle trail. */
  private goldTrails = new Map<number, Array<{ x: number; y: number; t: number }>>();
  private goldTrailsSwept = 0;
  private drawGoldTrail(g: CanvasRenderingContext2D, e: Enemy): void {
    const now = this.time;
    let trail = this.goldTrails.get(e.id);
    if (!trail) this.goldTrails.set(e.id, (trail = []));
    const last = trail[trail.length - 1];
    if (!last || now - last.t > GOLD_TRAIL_EVERY || hyp(e.x - last.x, e.y - last.y) > 12) trail.push({ x: e.x, y: e.y, t: now });
    while (trail.length && now - trail[0].t > GOLD_TRAIL_LIFE) trail.shift();
    // Trails of gold monsters that are gone fade out with them (swept now and then).
    if (now - this.goldTrailsSwept > 2) {
      this.goldTrailsSwept = now;
      for (const [id, tr] of this.goldTrails) if (!tr.length || now - tr[tr.length - 1].t > GOLD_TRAIL_LIFE) this.goldTrails.delete(id);
    }
    g.save();
    for (let i = 0; i < trail.length; i++) {
      const p = trail[i];
      const k = 1 - (now - p.t) / GOLD_TRAIL_LIFE;
      if (k <= 0) continue;
      // Each point twinkles on its own beat, drifting up a little as it fades.
      const tw = 0.6 + 0.4 * Math.sin(now * 9 + i * 1.9);
      const sz = (2 + 3 * k) * tw;
      const x = p.x + Math.sin(i * 2.3) * 6;
      const y = p.y + Math.cos(i * 1.7) * 5 - (1 - k) * 10;
      g.globalAlpha = k;
      g.fillStyle = i % 3 ? '#ffe680' : '#fffbe0';
      g.fillRect(x - sz, y - 0.9, sz * 2, 1.8);
      g.fillRect(x - 0.9, y - sz, 1.8, sz * 2);
    }
    g.restore();
  }

  /** The scene with its big objects and dark edges painted onto the ground (kept until the scene or the view changes). */
  private flatKept: { ground: HTMLCanvasElement; neg: boolean; c: HTMLCanvasElement; wipes: number } | null = null;
  private flatScene(scene: { ground: HTMLCanvasElement; props: SceneProp[]; vignette?: string }, neg: boolean, w: number, h: number): HTMLCanvasElement {
    const kept = this.flatKept;
    if (kept && kept.ground === scene.ground && kept.neg === neg && kept.wipes === wipes) return kept.c;
    const c = document.createElement('canvas');
    c.width = scene.ground.width;
    c.height = scene.ground.height;
    const g = c.getContext('2d')!;
    g.imageSmoothingEnabled = false;
    g.drawImage(neg ? negative(scene.ground) : scene.ground, 0, 0);
    for (const p of [...scene.props].sort((a, b) => a.foot - b.foot)) if (p.file !== RIFT_WINGS) g.drawImage(neg ? negative(p.img) : p.img, p.x, p.y);
    if (scene.vignette) drawVignette(g, w, h, scene.vignette);
    this.flatKept = { ground: scene.ground, neg, c, wipes };
    return c;
  }

  /** Monsters with marks (burning, poisoned...) drawn this frame, and the share of them that show theirs (see detail.marks). */
  private marked = 0;
  private markShare = 1;
  private showsMarks(e: Enemy): boolean {
    this.marked++;
    // The same ones from frame to frame, by their ids.
    return this.markShare === 1 || (e.id * 0.618034) % 1 < this.markShare;
  }

  /**
   * Most of a crowd: a monster walking, with nothing special about it. Its shadow and its sprite straight onto the
   * field, without setting the canvas up around each of hundreds of them. False if it needs drawEnemy.
   */
  private drawPlain(g: CanvasRenderingContext2D, e: Enemy): boolean {
    if (e.boss || e.golden || e.glow || e.persist || e.phased || e.fleeing || e.charm || e.anim || e.gm) return false;
    if (e.flash > 0.5 && detail.flashes) return false;
    if (isMarked(e) && this.showsMarks(e)) {
      this.marked--; // (drawEnemy counts it)
      return false;
    }
    const sheetKey = e.art ?? MONSTER_SHEETS[e.type];
    const sheet = sheetKey ? monsterSheetImage(sheetKey) : null;
    if (!sheetKey || !sheet || !sheet.complete || !sheet.naturalWidth) return false;
    const sh = SHEETS[sheetKey];
    const ra = e.r * SIZE_SCALE[e.art ? 'medium' : (enemyDef(e.type).size ?? 'medium')] * (e.scale ?? 1) * CHAR_SCALE;
    const dir = Math.abs(e.x) > Math.abs(e.y) ? (e.x > 0 ? 'L' : 'R') : e.y < 0 ? 'D' : 'U';
    const row = sheetRow(sh, dir);
    const col = Math.floor(e.phase * 8) % sh.cols;
    const [bx, by, bw, bh] = sh.box;
    const F = sh.frame;
    const k = (ra * SHEET_SCALE) / Math.max(bw, bh);
    const flip = sideFlip(sh, -e.x);
    const x = e.x + (flip ? bx + bw / 2 - F : -(bx + bw / 2)) * k;
    const y = e.y - (by + bh / 2) * k;
    if (detail.shadows) pixelShadow(g, e.x, e.y + ra * 1.1, ra * 0.9, ra * 0.32, 0.25);
    const border = this.monsterClarity(e);
    if (border > 0) {
      g.globalAlpha = border;
      const line = outlineOf(sheet);
      drawFrame(g, flip ? mirrored(line, F) : line, F, col, row, x, y, k);
      g.globalAlpha = 1;
    }
    const src = e.slow && this.fxOn('chill') ? frostTint(sheet) : sheet;
    drawFrame(g, flip ? mirrored(src, F) : src, F, col, row, x, y, k);
    return true;
  }

  private drawEnemy(g: CanvasRenderingContext2D, e: Enemy, dying?: number): void {
    const def = enemyDef(e.type);
    const r = e.r;
    // Its art's size: the hit radius scaled by the monster's size class (dragons are drawn huge), and by its own
    // size roll (some of the same monster are smaller or bigger).
    // A minion in its own art (a Broodmother's spiders) is drawn at medium size, whatever its kind's.
    const ra = r * SIZE_SCALE[e.art ? 'medium' : (def.size ?? 'medium')] * (e.scale ?? 1);
    // Walking away from the Hunter while fleeing, toward them otherwise.
    const dirX = e.fleeing ? e.x : -e.x;
    let crownAt: { x: number; y: number } | null = null;
    // A gold monster: a trail of sparkles where it's been (drawn under it), so one can't slip by unseen.
    if (e.golden && dying === undefined) this.drawGoldTrail(g, e);
    g.save();
    g.translate(e.x, e.y);
    if (e.fleeing) g.globalAlpha = 0.8;
    // ...and a big pulsing golden glow with a bright ring round it.
    if (e.golden) drawGoldGlow(g, ra, this.time + e.phase);

    const sheetKey = e.art ?? MONSTER_SHEETS[e.type];
    const sheet = sheetKey ? monsterSheetImage(sheetKey) : null;
    const img = (e.boss && sprite(`bosses/${e.type}`)) || sprite(`enemies/${e.type}`);
    if (sheetKey && sheet && sheet.complete && sheet.naturalWidth > 0) {
      // Animated walk: the row that faces where it's heading, stepping through frames as it goes.
      const sh = SHEETS[sheetKey];
      const hy = e.fleeing ? e.y : -e.y;
      const dir = Math.abs(dirX) > Math.abs(hy) ? (dirX < 0 ? 'L' : 'R') : hy > 0 ? 'D' : 'U';
      const col = Math.floor(e.phase * (e.fleeing ? 12 : 8)) % sh.cols;
      // Charmed by Norm: pink; chilled by Frost: blue; a gold monster: gold.
      const src = e.charm ? charmTint(sheet) : e.slow && this.fxOn('chill') ? frostTint(sheet) : e.golden ? goldTint(sheet) : sheet;
      // Its shadow: one image stamped (cheaper than filling an ellipse for each of hundreds of monsters).
      if (detail.shadows || e.boss) pixelShadow(g, 0, ra * 1.1, ra * 0.9, ra * 0.32, 0.25);
      // Side-view art faces one way: mirror it when heading the other.
      const flip = sideFlip(sh, dirX);
      if (flip) g.scale(-1, 1);
      // A Guardian making a move plays that move's animation (its frames sized like its walk), holding the last frame
      // while the move lasts; out of reach (vanished, in the air) it's drawn faint.
      // A fallen Guardian: its death, frame by frame, the last one held, then fading.
      const deathN = e.boss ? GUARDIAN_DEATHS[sheetKey] : undefined;
      if (deathN) {
        const deathImg = monsterSheetImage(`${sheetKey}-death`); // asked for while it fights, so it's ready when it falls
        if (dying !== undefined && deathImg.complete && deathImg.naturalWidth > 0) {
          const f = Math.min(deathN - 1, Math.floor(dying * DEATH_FPS));
          drawSheetFrame(g, deathImg, { ...sh, cols: deathN }, sh.order === 'SIDE' ? 0 : sheetRow(sh, dir), f, ra * SHEET_SCALE, { of: deathImg, alpha: this.monsterClarity(e) });
          g.restore();
          return;
        }
      }
      if (dying !== undefined) {
        g.restore();
        return;
      }
      const atk = e.anim ? GUARDIAN_ANIMS[sheetKey]?.[e.anim.key] : undefined;
      const atkImg = atk ? monsterSheetImage(`${sheetKey}-${e.anim!.key}`) : null;
      if (e.phased) g.globalAlpha *= 0.25;
      if (atk && atkImg && atkImg.complete && atkImg.naturalWidth > 0) {
        const f = Math.floor((this.field.clock - e.anim!.at) * 12 * (e.anim!.rate ?? 1));
        if (f < atk || e.gm?.move) {
          drawSheetFrame(g, atkImg, { ...sh, cols: atk }, 0, Math.min(f, atk - 1), ra * SHEET_SCALE, { of: atkImg, alpha: this.monsterClarity(e) });
          if (e.persist) redGlow(g, atkImg, { ...sh, cols: atk }, 0, Math.min(f, atk - 1), ra * SHEET_SCALE, e.persist, this.time);
          if (flip) g.scale(-1, 1);
          g.globalAlpha = 1;
          g.restore();
          return;
        }
      }
      // A glowing minion (the Awoken Lich's skeletons): a bright border in its colour, haloed.
      if (e.glow) {
        g.save();
        g.shadowColor = e.glow;
        g.shadowBlur = 8;
        drawSheetFrame(g, outlineOf(src, e.glow, 1), sh, sheetRow(sh, dir), col, ra * SHEET_SCALE);
        g.restore();
      }
      drawSheetFrame(g, src, sh, sheetRow(sh, dir), col, ra * SHEET_SCALE, { of: sheet, alpha: this.monsterClarity(e) });
      // A Guardian's crown sits on its head (GUARDIAN_HEADS), mirrored with a side view.
      if (e.boss) {
        const at = headTop(sheetKey, sheet, sh, sheetRow(sh, dir), col);
        if (at) {
          const k = (ra * SHEET_SCALE) / Math.max(sh.box[2], sh.box[3]);
          crownAt = { x: (at.x - (sh.box[0] + sh.box[2] / 2)) * k * (flip ? -1 : 1), y: (at.y - (sh.box[1] + sh.box[3] / 2)) * k };
        }
      }
      if (e.persist) redGlow(g, sheet, sh, sheetRow(sh, dir), col, ra * SHEET_SCALE, e.persist, this.time);
      if (e.phased) g.globalAlpha = 1;
      if (e.flash > 0.5 && (detail.flashes || e.boss)) {
        g.globalAlpha = 0.5;
        g.globalCompositeOperation = 'lighter';
        drawSheetFrame(g, sheet, sh, sheetRow(sh, dir), col, ra * SHEET_SCALE);
        g.globalCompositeOperation = 'source-over';
        g.globalAlpha = e.fleeing ? 0.8 : 1;
      }
      if (flip) g.scale(-1, 1);
    } else if (img) {
      const size = ra * SPRITE_SCALE;
      const bob = Math.sin(e.phase * 10) * r * 0.06;
      g.scale(dirX < 0 ? -1 : 1, 1);
      // Chilled by Frost: drawn with a blue tint.
      g.drawImage(e.charm ? charmTint(img) : e.slow && this.fxOn('chill') ? frostTint(img) : e.golden ? goldTint(img) : img, -size / 2, -size / 2 + bob, size, size);
      if (e.flash > 0.5) {
        // Brief white flash on hit without needing a tinted copy of the sprite.
        g.globalAlpha = 0.5;
        g.globalCompositeOperation = 'lighter';
        g.drawImage(img, -size / 2, -size / 2 + bob, size, size);
        g.globalCompositeOperation = 'source-over';
      }
      g.scale(dirX < 0 ? -1 : 1, 1);
    } else {
      const wob = Math.sin(e.phase * 8) * 0.08;
      g.save();
      g.scale(1 + wob, 1 - wob);
      const body = e.boss ? shade(def.color, -0.15) : def.color;
      g.fillStyle = e.flash > 0.5 ? '#ffffff' : e.charm ? mixHex(body, '#ff8ad0', 0.55) : e.slow && this.fxOn('chill') ? mixHex(body, '#8fdcff', 0.55) : body;
      g.strokeStyle = OUTLINE;
      g.lineWidth = e.boss ? 4 : 2;
      shapePath(g, def.shape, r);
      g.fill();
      g.stroke();
      // Eyes look at the Hunter (or away, while fleeing).
      const d = hyp(e.x, e.y) || 1;
      const k = e.fleeing ? 1 : -1;
      const lx = ((k * e.x) / d) * r * 0.12;
      const ly = ((k * e.y) / d) * r * 0.12;
      const eyeR = Math.max(1.6, r * 0.2);
      for (const side of [-1, 1]) {
        const ex = side * r * 0.35;
        const ey = -r * 0.1;
        g.fillStyle = '#fff';
        g.beginPath();
        g.arc(ex, ey, eyeR, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = OUTLINE;
        g.beginPath();
        g.arc(ex + lx, ey + ly, eyeR * 0.55, 0, Math.PI * 2);
        g.fill();
      }
      g.restore();
    }

    if (e.boss) drawCrown(g, ra, crownAt);
    if (e.golden) drawGoldSparkle(g, ra, this.time + e.phase);
    if (e.fleeing) drawDizzy(g, ra, this.time + e.phase, 0.6);
    if (e.boss || (isMarked(e) && this.showsMarks(e))) drawStatus(g, e, this.time, (k) => this.fxOn(k), this.game.state.settings.aoeStyle === 'basic');
    g.restore();
  }

  private drawHunter(g: CanvasRenderingContext2D): void {
    const f = this.field;
    const R = PLAYER_RADIUS;
    // Whoever stands in the middle: your Hunter, or (observing another area) the Hunter leading the group there.
    const who = f.lead;

    // Post-stun immunity ring
    if (f.immune > 0) {
      g.strokeStyle = `rgba(159,224,255,${Math.min(1, f.immune * 2) * 0.6})`;
      g.lineWidth = 2;
      g.beginPath();
      g.arc(0, 0, R + 4, 0, Math.PI * 2);
      g.stroke();
    }

    pixelShadow(g, 0, R * 0.9, R, R * 0.35, 0.3);

    // Wobble while dazed
    const sway = f.stunned ? Math.sin(this.time * 14) * 0.18 : 0;
    // Facing away, the weapon is behind them; otherwise it's drawn over them.
    const behind = this.facesAway(who, f.aim);
    if (behind) this.drawHeldWeapon(g, who, 0, 0, f.aim, R, f.stunned, f.leadArms.close);
    g.save();
    g.rotate(sway);
    const img = sprite(who === 'main' ? 'hunter' : `hunters/${who}`);
    if (this.drawHunterSheet(g, who, f.aim, R)) {
      // Animated idle from the hunter sheet.
    } else if (img) {
      const size = R * SPRITE_SCALE * 1.2;
      g.save();
      g.scale(Math.cos(f.aim) < 0 ? -1 : 1, 1);
      g.drawImage(img, -size / 2, -size / 2, size, size);
      g.restore();
    } else {
      g.save();
      g.rotate(f.stunned ? Math.PI / 2 : f.aim); // gun droops while stunned
      if (this.weaponImage(who, f.leadArms.close)) g.globalAlpha = 0; // the weapon's own icon is drawn instead
      g.fillStyle = '#6b5a7a';
      g.strokeStyle = OUTLINE;
      g.lineWidth = 2;
      g.fillRect(R * 0.4, -3, R * 1.1, 6);
      g.strokeRect(R * 0.4, -3, R * 1.1, 6);
      g.restore();
      g.fillStyle = '#f4e7cf';
      g.strokeStyle = OUTLINE;
      g.lineWidth = 3;
      g.beginPath();
      g.arc(0, 0, R, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      g.fillStyle = '#7c5cff';
      g.beginPath();
      g.arc(0, 0, R - 1.5, Math.PI * 1.05, Math.PI * 1.95);
      g.closePath();
      g.fill();
      g.fillStyle = OUTLINE;
      if (f.stunned) {
        // X eyes
        g.strokeStyle = OUTLINE;
        g.lineWidth = 1.6;
        for (const side of [-1, 1]) {
          const cx = side * 4;
          g.beginPath();
          g.moveTo(cx - 2, -1);
          g.lineTo(cx + 2, 3);
          g.moveTo(cx + 2, -1);
          g.lineTo(cx - 2, 3);
          g.stroke();
        }
      } else {
        const ex = Math.cos(f.aim) * 3;
        const ey = Math.sin(f.aim) * 3;
        for (const side of [-1, 1]) {
          g.beginPath();
          g.arc(side * 4 + ex, 1 + ey, 1.8, 0, Math.PI * 2);
          g.fill();
        }
      }
    }
    g.restore();
    if (!behind) this.drawHeldWeapon(g, who, 0, 0, f.aim, R, f.stunned, f.leadArms.close);

    drawShieldPips(g, 0, R + (f.stunned ? 19 : 10), f.guard, this.game.rallyFor(who));
    if (f.stunned) drawStunBar(g, 0, R + 8, 34, f.stun / Math.max(0.01, f.stunTotal));
  }

  /**
   * A Hunter's animated idle from their sheet, facing where they aim (rows: down, left, right, up; side-view
   * sheets are mirrored), standing on their shadow. False if they have no sheet or it hasn't loaded.
   */
  private drawHunterSheet(g: CanvasRenderingContext2D, who: Shooter, aim: number, R: number, phase = 0, dark = false): boolean {
    const sh = HUNTER_SHEETS[who];
    const sheet = sh && hunterSheetImage(who);
    if (!sh || !sheet) return false;
    const img = dark ? filtered(sheet, DARK_COPY) : sheet;
    const c = Math.cos(aim);
    const s = Math.sin(aim);
    const row = sh.side ? 0 : Math.abs(c) >= Math.abs(s) ? (c < 0 ? 1 : 2) : s > 0 ? 0 : 3;
    const col = Math.floor((this.time + phase) * 8) % sh.frames[row];
    const [bx, by, bw, bh] = sh.box;
    // Top-down characters share one pixel scale (your Hunter's height sets it), so they keep the packs' relative
    // sizes: a plume or a cape adds to a Hunter rather than shrinking them. Side-view art is fitted to its box.
    const k = (R * 2.7) / (sh.side ? Math.max(bw, bh) : TOPDOWN_HEIGHT);
    const F = sh.frame;
    g.imageSmoothingEnabled = false;
    // Feet (the box's bottom) on the shadow.
    g.save();
    if (sh.side && c < 0) g.scale(-1, 1);
    if (this.clarity > 0) {
      const a = g.globalAlpha;
      g.globalAlpha = a * this.clarity;
      g.drawImage(outlineOf(img), col * F, row * F, F, F, -(bx + bw / 2) * k, R * 1.05 - (by + bh) * k, F * k, F * k);
      g.globalAlpha = a;
    }
    g.drawImage(img, col * F, row * F, F, F, -(bx + bw / 2) * k, R * 1.05 - (by + bh) * k, F * k, F * k);
    g.restore();
    return true;
  }

  /** Whether a Hunter is facing away (their sheet's up row), so the weapon in their hands is hidden behind them. */
  private facesAway(who: Shooter, aim: number): boolean {
    const sh = HUNTER_SHEETS[who];
    if (!sh || sh.side || !hunterSheetImage(who)) return false;
    return Math.abs(Math.sin(aim)) > Math.abs(Math.cos(aim)) && Math.sin(aim) < 0;
  }

  /** The weapon a Hunter is holding (Wilhelm's secondary while his primary reloads) and its icon, if it has one. */
  private heldWeapon(who: Shooter, close = false): { cls: string; img: HTMLImageElement } | null {
    const weapons = this.game.equipped(who).filter((it) => it && gearDef(it.base).weaponClass);
    const it = (close && weapons[1]) || weapons[0];
    if (!it) return null;
    const img = gearImage(GEAR_SPRITES[unboundBase(it.base) as keyof typeof GEAR_SPRITES]);
    return img ? { cls: gearDef(it.base).weaponClass!, img } : null;
  }

  /** A thrown dagger's art: the thrower's dagger, if they hold one (otherwise the plain blade is drawn). */
  private daggerArt(who: Shooter): HTMLImageElement | null {
    const it = this.game.equipped(who).find((x) => x && gearDef(x.base).weaponClass === 'dagger');
    // Not holding a dagger (Alias's Flurry of Knives with another weapon): a plain dagger from the pack.
    return gearImage(it ? GEAR_SPRITES[it.base] : GEAR_SPRITES.beastBlade);
  }

  private weaponImage(who: Shooter, close = false): HTMLImageElement | null {
    return this.heldWeapon(who, close)?.img ?? null;
  }

  /**
   * A Hunter's weapon in hand, drawn from its icon (which points up-right, grip at the bottom-left): swords and
   * glaives swing across their arc, hammers come down overhead, spears and daggers thrust, bows and guns aim
   * with a little recoil, and staffs, wands, focuses and tomes are held up and raised as they cast.
   */
  private drawHeldWeapon(g: CanvasRenderingContext2D, who: Shooter, x: number, y: number, aim: number, R: number, stunned: boolean, close = false): void {
    const held = this.heldWeapon(who, close);
    if (!held) return;
    const cls = WEAPON_CLASSES[held.cls as keyof typeof WEAPON_CLASSES];
    const sw = this.swings.get(who);
    const SWING = 0.22;
    const p = sw && sw.t < SWING ? sw.t / SWING : -1; // 0..1 during an attack
    const a = sw && p >= 0 ? sw.a : aim;
    const size = R * 2.6;
    let angle = a;
    let reach = R * 0.55;
    let lift = 0;
    let grip = 0.2; // where along the icon the hand holds it (0 = the very end)
    switch (cls.attack) {
      case 'sweep': {
        const arc = cls.arc ?? 2;
        angle = p >= 0 ? a - arc / 2 + arc * p : a - 0.9;
        break;
      }
      case 'slam':
        angle = p >= 0 ? a - 2.2 + 2.4 * Math.min(1, p * 1.4) : a - 1.2;
        break;
      case 'stab':
      case 'dagger':
        reach += p >= 0 ? Math.sin(Math.PI * p) * R * 0.9 : 0;
        angle = p >= 0 ? a : a - 0.5;
        break;
      case 'shot':
        grip = 0.5;
        reach = R * 1.1 - (p >= 0 ? Math.sin(Math.PI * p) * 3 : 0);
        if (cls.spell !== undefined || ['wand', 'scepter', 'staff'].includes(held.cls)) {
          // Magic: held upright on the aiming side, raised as the spell goes off.
          grip = 0.2;
          angle = -Math.PI / 2 + Math.cos(a) * 0.35;
          lift = p >= 0 ? Math.sin(Math.PI * p) * 5 : 0;
          reach = 0;
        }
        break;
      default:
        // Focuses, tomes and anything else: held up beside the Hunter, raised when it goes off.
        grip = 0.2;
        angle = -Math.PI / 2 + Math.cos(a) * 0.35;
        lift = p >= 0 ? Math.sin(Math.PI * p) * 5 : 0;
        reach = 0;
    }
    if (stunned) angle = Math.PI / 2 + 0.4; // droops while dazed
    const side = Math.cos(a) < 0 ? -1 : 1;
    g.save();
    // Dazed: it wobbles with the Hunter, about the same point.
    if (stunned) {
      g.translate(x, y);
      g.rotate(Math.sin(this.time * 14) * 0.18);
      g.translate(-x, -y);
    }
    // Held out to the side the Hunter faces (aimed weapons out in front), clear of their face.
    const upright = reach === 0;
    const aimed = cls.attack === 'shot' && !upright;
    g.translate(x + (aimed ? Math.cos(a) * reach : side * R * (upright ? 0.95 : 0.7) + Math.cos(a) * reach * 0.6), y + (aimed ? Math.sin(a) * reach : Math.sin(a) * reach * 0.6) - lift + (upright ? R * 0.2 : 0));
    g.rotate(angle + Math.PI / 4);
    g.imageSmoothingEnabled = false;
    g.drawImage(held.img, -size * grip, -size * (1 - grip), size, size);
    g.restore();
  }

  /**
   * Phantom weapons: a giant, see-through copy of the weapon's own sprite (placeholder art: the first weapon of its
   * kind), glowing in the attack's colour, whatever the Hunter holds. A spear thrusts out along the aim, a glaive or
   * sword sweeps across its arc, and a hammer swings up behind and slams down where its blast lands.
   */
  private drawPhantoms(g: CanvasRenderingContext2D): void {
    for (const p of this.phantoms) {
      const img = gearImage(PHANTOM_SPRITES[p.weapon]);
      if (!img) continue;
      const k = Math.min(1, p.t / PHANTOM_LIFE);
      const alpha = Math.min(1, p.t / 0.05) * (1 - k) * 0.8;
      const ease = (v: number) => 1 - (1 - Math.min(1, Math.max(0, v))) ** 3;
      let angle = p.a;
      let push = 0;
      let size = p.r * 0.72;
      if (p.weapon === 'spear') push = ease(k * 3) * p.r * 0.3;
      else if (p.weapon === 'hammer') {
        // Raised behind for the first part, then brought down hard onto the aim.
        angle = p.a - 1.7 * (1 - ease((k - 0.1) * 3));
        size = p.r * 1.15;
      } else angle = p.a - p.arc / 2 + p.arc * ease(k * 2.4);
      g.save();
      g.globalAlpha = alpha;
      g.shadowColor = p.color;
      g.shadowBlur = 14;
      g.translate(p.x + Math.cos(p.a) * push, p.y + Math.sin(p.a) * push);
      g.rotate(angle + Math.PI / 4);
      g.imageSmoothingEnabled = false;
      // The weapon's own art, glowing in the attack's colour, with that colour washed over it so it reads as a ghost.
      g.drawImage(img, -size * 0.1, -size * 0.9, size, size);
      g.shadowBlur = 0;
      g.globalCompositeOperation = 'lighter';
      g.globalAlpha = alpha * 0.45;
      g.drawImage(tinted(img, p.color), -size * 0.1, -size * 0.9, size, size);
      g.restore();
    }
  }

  /**
   * Reginald's clockwork turret: brass legs and a steel drum (public/effects/turret-base), its barrel turning to aim
   * (turret-barrel, pivoting on the drum), settling in as it lands and fading as it winds down.
   */
  private drawTurret(g: CanvasRenderingContext2D, p: Projection): void {
    const base = effectImage('turret-base');
    const barrel = effectImage('turret-barrel');
    if (!base || !barrel) return;
    const fade = Math.min(1, p.t * 5, (p.max - p.t) * 2);
    this.scaledAt(g, p.x, p.y, () => {
      g.save();
      g.globalAlpha = Math.max(0, fade);
      g.translate(p.x, p.y);
      g.imageSmoothingEnabled = false;
      g.scale(1.25, 1.25);
      g.drawImage(base, -16, -16);
      g.translate(0, -1);
      g.rotate(p.aim + Math.PI / 2);
      g.drawImage(barrel, -16, -15);
      g.restore();
    });
  }

  /** One summoned creature (tome spirits, wolves, puppets, golems...). */
  /** A summon that flies (a tome's wisp, or one wearing a flying monster's art) rather than walks. */
  private summonFlies(sm: Summon): boolean {
    return (sm.look === 'wisp' && !sm.risen) || FLYING.has(this.summonArt(sm));
  }

  /** A summon where it stands: a big one (a dire wolf, a Grand Marionette, a Death Knight) drawn BIG_SUMMON_DRAW times the size. */
  private drawSummonAt(g: CanvasRenderingContext2D, sm: Summon): void {
    if (!sm.big) return this.drawSummon(g, sm);
    g.save();
    g.translate(sm.x, sm.y);
    g.scale(BIG_SUMMON_DRAW, BIG_SUMMON_DRAW);
    g.translate(-sm.x, -sm.y);
    this.drawSummon(g, sm);
    g.restore();
  }

  private drawSummon(g: CanvasRenderingContext2D, sm: Summon): void {
    if (sm.risen) {
      this.drawRisen(g, sm);
      return;
    }
    // A creature with a monster's art: that monster, tinted toward the summon's element (Physical ones keep
    // their colours and get a purple outline instead), so it reads as yours.
    if (this.drawSummonSprite(g, sm)) return;
    if (sm.look === 'wolf') {
      this.scaledAt(g, sm.x, sm.y, () => this.drawWolf(g, sm));
      return;
    }
    if (sm.look === 'rock') {
      // A stone golem: a stack of boulders with glowing eyes, stomping along.
      const fade = Math.min(1, sm.life / 1.2);
      const step = Math.abs(Math.sin(this.time * 8 + sm.maxLife)) * 2;
      g.save();
      g.globalAlpha = fade;
      g.translate(sm.x, sm.y - step);
      g.scale(CHAR_SCALE * 1.3, CHAR_SCALE * 1.3);
      pixelShadow(g, 0, SUMMON_RADIUS + step, SUMMON_RADIUS, SUMMON_RADIUS * 0.35, 0.25);
      drawRock(g, SUMMON_RADIUS, '#8a8478');
      g.translate(0, -SUMMON_RADIUS * 0.9);
      drawRock(g, SUMMON_RADIUS * 0.6, '#9a9488');
      g.fillStyle = '#ffd34d';
      g.fillRect(-4, -2, 3, 3);
      g.fillRect(1, -2, 3, 3);
      g.restore();
      return;
    }
    if (sm.look === 'puppet') {
      this.scaledAt(g, sm.x, sm.y, () => this.drawPuppet(g, sm));
      return;
    }
    const fade = Math.min(1, sm.life / 1.2);
    const bob = Math.sin(this.time * 8 + sm.maxLife) * 2;
    g.globalAlpha = 0.35 * fade;
    g.fillStyle = '#b48cff';
    g.beginPath();
    g.arc(sm.x, sm.y + bob, SUMMON_RADIUS + 5, 0, Math.PI * 2);
    g.fill();
    g.globalAlpha = fade;
    g.fillStyle = '#e8dcff';
    g.strokeStyle = '#5a3a9a';
    g.lineWidth = 2;
    g.beginPath();
    g.arc(sm.x, sm.y + bob, SUMMON_RADIUS, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.fillStyle = '#3a2060';
    g.fillRect(sm.x - 4, sm.y + bob - 2, 2, 3);
    g.fillRect(sm.x + 2, sm.y + bob - 2, 2, 3);
    g.globalAlpha = 1;
  }

  /** A stationed Hunter: sprite if provided, otherwise a colored circle with their icon. */
  /**
   * Celeste's astral projections: a see-through, violet-haloed copy of her, flickering faster as it nears its blast.
   */
  private drawProjections(g: CanvasRenderingContext2D): void {
    for (const p of this.field.projections) {
      if (p.turret) {
        this.drawTurret(g, p);
        continue;
      }
      if (p.by === 'main') continue;
      const left = p.max - p.t;
      const fade = Math.min(1, p.t * 4);
      const flicker = left < 1.5 ? 0.6 + 0.4 * Math.sin(this.time * (10 + (1.5 - left) * 20)) : 0.85 + 0.15 * Math.sin(this.time * 4);
      const R = PLAYER_RADIUS * 0.9;
      const ghost = { id: p.by, x: p.x, y: p.y, aim: p.aim, stun: 0, stunTotal: 0, immune: 0, close: false, guard: 0 } as unknown as Helper;
      g.save();
      this.scaledAt(g, p.x, p.y, () => {
        // A soft violet aura behind her, and a glowing ring at her feet.
        const pulse = Math.sin(this.time * 5);
        g.globalAlpha = 0.22 * fade;
        g.fillStyle = '#b48cff';
        g.beginPath();
        g.arc(p.x, p.y, R * 1.25 + pulse, 0, Math.PI * 2);
        g.fill();
        g.globalAlpha = 0.5 * fade;
        g.beginPath();
        g.ellipse(p.x, p.y + R * 0.9, R * 1.2 + pulse, R * 0.42, 0, 0, Math.PI * 2);
        g.fill();
        g.globalAlpha = 0.95 * fade;
        g.strokeStyle = '#efe4ff';
        g.lineWidth = 1.5;
        g.stroke();
        g.globalAlpha = 0.65 * fade * flicker;
        this.drawHelper(g, ghost);
      });
      g.restore();
    }
  }

  private drawHelper(g: CanvasRenderingContext2D, h: Helper): void {
    const def = hunterDef(h.id);
    const R = PLAYER_RADIUS * 0.9;
    g.save();
    g.translate(h.x, h.y);
    pixelShadow(g, 0, R * 0.9, R, R * 0.35, 0.3);
    const img = sprite(`hunters/${h.id}`);
    const behind = this.facesAway(h.id, h.aim);
    if (behind) {
      g.save();
      g.translate(-h.x, -h.y);
      this.drawHeldWeapon(g, h.id, h.x, h.y, h.aim, R, h.stun > 0, h.close);
      g.restore();
    }
    g.save();
    // Wobble while dazed, like your Hunter.
    if (h.stun > 0) g.rotate(Math.sin(this.time * 14) * 0.18);
    if (this.drawHunterSheet(g, h.id, h.aim, R, h.id.length * 0.37)) {
      // Animated idle from the hunter sheet.
    } else if (img) {
      const size = R * SPRITE_SCALE * 1.2;
      g.scale(Math.cos(h.aim) < 0 ? -1 : 1, 1);
      g.drawImage(img, -size / 2, -size / 2, size, size);
    } else {
      g.save();
      g.rotate(h.aim);
      if (this.weaponImage(h.id, h.close)) g.globalAlpha = 0; // the weapon's own icon is drawn instead
      g.fillStyle = '#6b5a7a';
      g.strokeStyle = OUTLINE;
      g.lineWidth = 2;
      g.fillRect(R * 0.4, -2.5, R * 1.0, 5);
      g.strokeRect(R * 0.4, -2.5, R * 1.0, 5);
      g.restore();
      g.fillStyle = def.color;
      g.strokeStyle = OUTLINE;
      g.lineWidth = 3;
      g.beginPath();
      g.arc(0, 0, R, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      g.font = canvasFont(R * 1.1);
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      const ic = gearImage(HUNTER_ICONS[h.id]);
      if (ic) {
        g.imageSmoothingEnabled = false;
        g.drawImage(ic, -R * 0.7, -R * 0.7, R * 1.4, R * 1.4);
      } else g.fillText(def.icon, 0, 1);
    }
    g.restore();
    g.restore();
    if (!behind) this.drawHeldWeapon(g, h.id, h.x, h.y, h.aim, R, h.stun > 0, h.close);
    drawShieldPips(g, h.x, h.y + R + (h.stun > 0 ? 19 : 10), h.guard, this.game.rallyFor(h.id));
    g.save();
    g.translate(h.x, h.y);
    // Post-stun immunity ring
    if (h.immune > 0) {
      g.strokeStyle = `rgba(159,224,255,${Math.min(1, h.immune * 2) * 0.6})`;
      g.lineWidth = 2;
      g.beginPath();
      g.arc(0, 0, R + 4, 0, Math.PI * 2);
      g.stroke();
    }
    if (h.stun > 0) drawStunBar(g, 0, R + 8, 30, h.stun / Math.max(0.01, h.stunTotal));
    g.restore();
  }

  /**
   * Top of the event timer / Guardian bar (`height` tall, spanning x1..x2): at the battlefield's top or bottom
   * edge (Settings), moved clear of the cooldown icons and the DPS meter when they're on that edge.
   */
  private hudTop(x1: number, x2: number, height: number): number {
    const st = this.game.state.settings;
    const boxes: Array<{ top: number; bottom: number; left: number; right: number }> = [];
    const cd = this.cooldownBar.rect();
    if (cd) boxes.push(cd);
    const meter = this.cooldownBar.el.parentElement?.querySelector<HTMLElement>('#dpsMeter');
    if (meter && !meter.classList.contains('hidden'))
      boxes.push({ top: meter.offsetTop, bottom: meter.offsetTop + meter.offsetHeight, left: meter.offsetLeft, right: meter.offsetLeft + meter.offsetWidth });
    const inWay = boxes.filter((b) => b.right > x1 && b.left < x2);
    if (st.hudPos === 'top') return inWay.filter((b) => b.top < this.h / 2).reduce((y, b) => Math.max(y, b.bottom + 4), 4);
    return inWay.filter((b) => b.bottom > this.h / 2).reduce((y, b) => Math.min(y, b.top - 4), this.h - 4) - height;
  }

  /**
   * Keeps the pick-up pop-ups (in their corner, Settings) clear of the rest of the HUD: in from cooldown icons down
   * their side, and past the DPS meter and cooldown icons along their edge. During an event (a rush) with its bar on
   * their edge, they always sit past the bar, however wide the battlefield. (A Guardian fight hides them.)
   */
  /** When placeGainPops last ran, and for which event bar (see there). */
  private gainPopsAt = -1;
  private gainPopsBar = '';

  private placeGainPops(bar: { top: number; bottom: number; left: number; right: number } | null): void {
    // It measures the HUD around it (which makes the page work out its layout), so it runs a few times a second,
    // or at once when the event bar appears, goes or moves, rather than every frame.
    const barKey = bar ? `${bar.top},${bar.bottom},${bar.left},${bar.right}` : '';
    if (barKey === this.gainPopsBar && this.time - this.gainPopsAt < 0.25 && this.time >= this.gainPopsAt) return;
    this.gainPopsAt = this.time;
    this.gainPopsBar = barKey;
    const wrap = this.cooldownBar.el.parentElement;
    const pops = wrap?.querySelector<HTMLElement>('#gainPops');
    if (!pops || pops.classList.contains('hidden')) return;
    const st = this.game.state.settings;
    const top = st.pickupCorner[0] === 't';
    const onLeft = st.pickupCorner[1] === 'l';
    const boxes: Array<{ top: number; bottom: number; left: number; right: number }> = [];
    const cd = this.cooldownBar.rect();
    if (cd) boxes.push(cd);
    const meter = wrap?.querySelector<HTMLElement>('#dpsMeter');
    if (meter && !meter.classList.contains('hidden'))
      boxes.push({ top: meter.offsetTop, bottom: meter.offsetTop + meter.offsetHeight, left: meter.offsetLeft, right: meter.offsetLeft + meter.offsetWidth });
    // Cooldown icons down their side: start in from them.
    const side = cd && st.cooldownPos === (onLeft ? 'left' : 'right') ? (onLeft ? cd.right : this.w - cd.left) + 6 : 8;
    const x1 = onLeft ? side : this.w - side - GAIN_POPS_W;
    const x2 = x1 + GAIN_POPS_W;
    const near = (b: { top: number; bottom: number }) => (top ? b.top < this.h / 2 : b.bottom > this.h / 2);
    const inWay = boxes.filter((b) => b.right > x1 && b.left < x2 && near(b));
    if (bar && near(bar)) inWay.push(bar);
    // How far in from their edge (top or bottom) they start.
    const edge = top ? inWay.reduce((y, b) => Math.max(y, b.bottom + 4), 6) : this.h - inWay.reduce((y, b) => Math.min(y, b.top - 4), this.h - 6);
    const px = (n: number) => `${Math.round(n)}px`;
    const set = (k: 'left' | 'right' | 'top' | 'bottom', v: string) => {
      if (pops.style[k] !== v) pops.style[k] = v;
    };
    set(onLeft ? 'left' : 'right', px(side));
    set(onLeft ? 'right' : 'left', '');
    set(top ? 'top' : 'bottom', px(edge));
    set(top ? 'bottom' : 'top', '');
  }

  /**
   * Thomas's tomes: an open book glowing over the field, the icon of the Hunter whose special it recalls above it,
   * fading in as it opens and out once its copy is cast.
   */
  private drawTomes(g: CanvasRenderingContext2D): void {
    if (!this.field.tomes.length) return;
    const book = gearImage('wands-books/062');
    for (const t of this.field.tomes) {
      const a = Math.min(1, t.age / TOME_OPEN, (TOME_LIFE - t.age) / 0.35);
      if (a <= 0) continue;
      const bob = Math.sin(t.age * 6) * 2;
      this.scaledAt(g, t.x, t.y, () => {
        g.save();
        g.globalAlpha = a * 0.55;
        g.fillStyle = '#c9b8ff';
        g.beginPath();
        g.ellipse(t.x, t.y + 14, 34 + Math.sin(t.age * 8) * 3, 13, 0, 0, Math.PI * 2);
        g.fill();
        g.globalAlpha = a;
        g.imageSmoothingEnabled = false;
        if (book?.complete && book.naturalWidth) g.drawImage(book, t.x - 26, t.y - 32 + bob, 52, 52);
        else {
          g.fillStyle = '#f2e6c8';
          g.fillRect(t.x - 21, t.y - 22 + bob, 42, 28);
        }
        const ic = gearImage(HUNTER_ICONS[t.source]);
        if (ic?.complete && ic.naturalWidth) {
          g.strokeStyle = '#000';
          g.lineWidth = 2;
          g.strokeRect(t.x - 12, t.y - 60 + bob, 24, 24);
          g.drawImage(ic, t.x - 12, t.y - 60 + bob, 24, 24);
        }
        g.restore();
      });
    }
  }

  /**
   * Ted's dice (public/effects/dice.png: 4 turns × 6 top faces of 32px frames): they arc out tumbling (a new frame
   * every few hundredths of a second), bounce once, and settle on the faces rolled, then fade.
   */
  private drawDice(g: CanvasRenderingContext2D): void {
    if (!this.field.dice.length) return;
    const sheet = effectImage('dice');
    if (!sheet) return;
    const F = 32;
    const S = 28;
    for (const d of this.field.dice) {
      const p = Math.min(1, d.age / DICE_FLIGHT);
      const h = p < 0.75 ? Math.sin((Math.PI * p) / 0.75) * 46 : Math.sin((Math.PI * (p - 0.75)) / 0.25) * 10;
      const fade = Math.min(1, (DICE_FLIGHT + DICE_REST - d.age) / 0.3);
      const dx = d.x1 - d.x0;
      const dy = d.y1 - d.y0;
      const len = hyp(dx, dy) || 1;
      for (let i = 0; i < 2; i++) {
        // The two dice fly side by side, a little apart.
        const off = (i ? 1 : -1) * 14;
        const x = d.x0 + dx * p + (-dy / len) * off;
        const y = d.y0 + dy * p + (dx / len) * off;
        const settled = d.age >= DICE_FLIGHT;
        const frame = settled ? (d.faces[i] - 1) * 4 + d.turns[i] : (Math.floor(d.age * 18) * 7 + d.id * 5 + i * 11) % 24;
        this.scaledAt(g, x, y, () => {
          g.save();
          g.globalAlpha = Math.max(0, fade);
          pixelShadow(g, x, y + S / 2 - 1, S * 0.42 * (1 - h / 80), S * 0.18, 0.35);
          g.globalAlpha = Math.max(0, fade);
          g.imageSmoothingEnabled = false;
          g.drawImage(sheet, (frame % 4) * F, Math.floor(frame / 4) * F, F, F, x - S / 2, y - S / 2 - h, S, S);
          g.restore();
        });
      }
    }
  }

  /** How opaque the Guardian's bar is: it fades while the Guardian is underneath it. */
  private hudFade = 1;

  /** Where a Guardian is on the screen (in the battlefield's pixels), and how far round it counts as covering a HUD. */
  private bossOnScreen(boss: Enemy): { x: number; y: number; r: number } {
    // Its art's size as drawn (a sheet's body box, as drawEnemy sizes it), most of the way out, or its hit circle.
    const art = (boss.art ?? MONSTER_SHEETS[boss.type]) ? boss.r * SIZE_SCALE[enemyDef(boss.type).size ?? 'medium'] * (boss.scale ?? 1) * SHEET_SCALE * CHAR_SCALE * 0.4 : 0;
    return { x: this.w / 2 + boss.x * Z, y: this.h / 2 + boss.y * Z, r: Math.max(boss.r * 1.6, art) * Z };
  }

  private drawHud(g: CanvasRenderingContext2D): void {
    const w = this.w;
    const boss = this.field.enemies.find((e) => e.boss);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const ev = this.game.activeEvent;
    // Framed bars at 2× their pixels: an event's timer, or a Guardian's thick health bar over a thin timer.
    const S = 2;
    const nw = Math.floor(Math.min(w * 0.8, 360) / S);
    const bw = nw * S;
    const x = Math.round((w - bw) / 2);
    const hh = boss ? 20 + (HP_BAR_H + TIME_BAR_H) * S + 2 : 20 + EVENT_BAR_H * S;
    const y0 = ev || boss ? this.hudTop(x, x + bw, hh) : 0;
    this.placeGainPops(ev && !boss ? { top: y0, bottom: y0 + hh, left: x, right: x + bw } : null);
    /** A label with a black outline, so it reads over the battlefield (one line: smaller if it would run off it). */
    const label = (text: string, cx: number, color: string) => {
      const wide = g.measureText(text).width;
      if (wide > w - 40) g.font = canvasFont((13 * (w - 40)) / wide, 700);
      g.lineWidth = 4;
      g.lineJoin = 'round';
      g.strokeStyle = '#000';
      g.strokeText(text, cx, y0 + 10);
      g.fillStyle = color;
      g.fillText(text, cx, y0 + 10);
    };
    if (ev && !boss) {
      const def = eventDef(ev.id);
      g.font = canvasFont(13, 700);
      const text = `${def.name.toUpperCase()} · ${Math.ceil(ev.left)}s`;
      const ic = gearImage(emojiIconKey(def.icon));
      if (ic) {
        // The event's icon, then its name and time, centred together.
        const tw = g.measureText(text).width;
        const left = w / 2 - (tw + 18) / 2;
        g.imageSmoothingEnabled = false;
        g.drawImage(ic, left, y0 + 3, 14, 14);
        label(text, left + 18 + tw / 2, '#9ff0a8');
      } else label(`${def.icon} ${text}`, w / 2, '#9ff0a8');
      // The timer takes the colour of the monster the event is about (green for the Slime Swarm).
      const star = Object.keys(def.minSpawn ?? {})[0] as EnemyId | undefined;
      const frac = ev.left / def.duration;
      if (!drawFramedBar(g, x, y0 + 20, S, nw, EVENT_BAR_H, frac, star ? enemyDef(star).color : TIMER_COLOR)) {
        g.fillStyle = 'rgba(0,0,0,0.55)';
        g.fillRect(x, y0 + 20, bw, 6);
        g.fillStyle = '#3fcf6a';
        g.fillRect(x, y0 + 20, bw * Math.max(0, frac), 6);
      }
    }
    if (boss) {
      // The Guardian under its own bar (one coming in at the bottom edge): the bar fades to see-through, so you can
      // see it, aim your taps at it and watch them land (taps always pass through the bar to the battlefield).
      const { x: bx, y: by, r: br } = this.bossOnScreen(boss);
      const under = bx + br > x && bx - br < x + bw && by + br > y0 && by - br < y0 + hh;
      this.hudFade += ((under ? 0.3 : 1) - this.hudFade) * 0.2;
      g.save();
      g.globalAlpha = this.hudFade;
      g.font = canvasFont(13, 700);
      const bossDef = enemyDef(boss.type);
      label(`${guardianName(this.game.area).toUpperCase()} · ${fmt(Math.max(0, boss.hp))}`, w / 2, '#ff9aa6');
      const t = Math.max(0, this.game.bossTimer / GUARDIAN_TIME);
      const hp = Math.max(0, boss.hp / boss.maxHp);
      // Health in the Guardian's own colour, the time left in light orange under it.
      const hy = y0 + 20;
      const ty = hy + HP_BAR_H * S + 2;
      const framed = drawFramedBar(g, x, hy, S, nw, HP_BAR_H, hp, bossDef.color) && drawFramedBar(g, x, ty, S, nw, TIME_BAR_H, t, TIMER_COLOR);
      if (!framed) {
        g.fillStyle = 'rgba(0,0,0,0.55)';
        g.fillRect(x, hy, bw, HP_BAR_H * S);
        g.fillRect(x, ty, bw, TIME_BAR_H * S);
        g.fillStyle = bossDef.color;
        g.fillRect(x, hy, bw * hp, HP_BAR_H * S);
        g.fillStyle = TIMER_COLOR;
        g.fillRect(x, ty, bw * t, TIME_BAR_H * S);
      }
      g.restore();
    } else this.hudFade = 1;
    this.drawBanner(g);
  }

  private drawBanner(g: CanvasRenderingContext2D): void {
    const w = this.w;
    if (this.banner) {
      const k = this.banner.life;
      const out = this.bannerTime(this.banner) - 0.4;
      g.globalAlpha = k < 0.2 ? k / 0.2 : k > out ? Math.max(0, 1 - (k - out) / 0.4) : 1;
      // Broken into lines that fit the battlefield (again if it changes width), downward from where a single one goes.
      if (this.banner.wrapped?.w !== w) this.banner.wrapped = { w, ...wrapCanvasText(g, this.banner.text, w - 28, 26, (px) => canvasFont(px, 700)) };
      const { lines, px } = this.banner.wrapped;
      g.font = canvasFont(px, 700);
      g.lineWidth = 6;
      g.lineJoin = 'round';
      g.strokeStyle = '#000';
      const top = this.h * 0.24;
      const by = top + (lines.length - 1) * px * 1.1;
      // Every outline first, so none covers the line above.
      lines.forEach((l, i) => g.strokeText(l, w / 2, top + i * px * 1.1));
      g.fillStyle = this.banner.color;
      lines.forEach((l, i) => g.fillText(l, w / 2, top + i * px * 1.1));
      if (this.banner.sub) {
        g.font = canvasFont(15, 700);
        g.lineWidth = 5;
        const wide = g.measureText(this.banner.sub).width;
        const shine = g.createLinearGradient(w / 2 - wide / 2, 0, w / 2 + wide / 2, 0);
        ['#ff7ad9', '#7af0ff', '#b4ff7a', '#ffd27a'].forEach((c, i) => shine.addColorStop(i / 3, c));
        g.strokeText(this.banner.sub, w / 2, by + 27);
        g.fillStyle = shine;
        g.fillText(this.banner.sub, w / 2, by + 27);
      }
      g.globalAlpha = 1;
    }
  }
}

/** Little stars circling above a dazed head. */
function drawDizzy(g: CanvasRenderingContext2D, r: number, t: number, scale: number): void {
  g.fillStyle = '#ffe066';
  for (let i = 0; i < 3; i++) {
    const a = t * 6 + (i * Math.PI * 2) / 3;
    const x = Math.cos(a) * r * 0.8;
    const y = -r - 5 * scale + Math.sin(a) * r * 0.25;
    star(g, x, y, 3 * scale);
  }
}

function star(g: CanvasRenderingContext2D, x: number, y: number, s: number): void {
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const rr = i % 2 ? s * 0.45 : s;
    g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  g.closePath();
  g.fill();
}

/** Each Guardian frame's head top (see GUARDIAN_HEADS), found once per frame from its pixels. */
const HEAD_TOPS = new Map<string, { x: number; y: number } | null>();
let headCanvas: CanvasRenderingContext2D | null = null;
function headTop(key: string, img: HTMLImageElement, sh: MonsterSheet, row: number, col: number): { x: number; y: number } | null {
  const spot = GUARDIAN_HEADS[key];
  if (!spot) return null;
  const id = `${key}:${row}:${col}`;
  if (HEAD_TOPS.has(id)) return HEAD_TOPS.get(id)!;
  const F = sh.frame;
  const [ax, fromY, fixed] = spot;
  if (fixed) {
    HEAD_TOPS.set(id, { x: ax, y: fromY });
    return HEAD_TOPS.get(id)!;
  }
  headCanvas ??= document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  let found: { x: number; y: number } | null = { x: ax, y: fromY };
  if (headCanvas) {
    const w = 5;
    const h = F - fromY;
    const c = headCanvas.canvas;
    if (c.width < w || c.height < h) {
      c.width = Math.max(c.width, w);
      c.height = Math.max(c.height, h);
    }
    headCanvas.clearRect(0, 0, w, h);
    headCanvas.drawImage(img, col * F + ax - 2, row * F + fromY, w, h, 0, 0, w, h);
    const px = headCanvas.getImageData(0, 0, w, h).data;
    let top = -1;
    for (let y = 0; y < h && top < 0; y++) for (let x = 0; x < w; x++) if (px[(y * w + x) * 4 + 3] > 96) { top = y; break; }
    found = top < 0 ? null : { x: ax, y: fromY + top };
  }
  HEAD_TOPS.set(id, found);
  return found;
}

/** The Guardian's crown: the same pixel crown as the Events tab's icon (a drawn one until it has loaded). */
const CROWN_ICON = 'armor7/068';

/** `head`: where the top of its head is (a Guardian with a walk sheet); otherwise the crown sits over its radius. */
function drawCrown(g: CanvasRenderingContext2D, r: number, head: { x: number; y: number } | null = null): void {
  const img = gearImage(CROWN_ICON);
  if (img) {
    const size = Math.max(14, r * 0.95);
    g.imageSmoothingEnabled = false;
    if (head) g.drawImage(img, head.x - size / 2, head.y - size * 0.78, size, size);
    else g.drawImage(img, -size / 2, -r - size * 0.85, size, size);
    return;
  }
  g.fillStyle = '#ffd34d';
  g.strokeStyle = OUTLINE;
  g.lineWidth = 2;
  g.beginPath();
  const cy = -r - 2;
  g.moveTo(-r * 0.5, cy);
  g.lineTo(-r * 0.5, cy - r * 0.35);
  g.lineTo(-r * 0.2, cy - r * 0.15);
  g.lineTo(0, cy - r * 0.45);
  g.lineTo(r * 0.2, cy - r * 0.15);
  g.lineTo(r * 0.5, cy - r * 0.35);
  g.lineTo(r * 0.5, cy);
  g.closePath();
  g.fill();
  g.stroke();
}

function shapePath(g: CanvasRenderingContext2D, shape: EnemyShape, r: number): void {
  g.beginPath();
  switch (shape) {
    case 'circle':
      g.arc(0, 0, r, 0, Math.PI * 2);
      break;
    case 'square':
      g.rect(-r * 0.85, -r * 0.85, r * 1.7, r * 1.7);
      break;
    case 'triangle':
      g.moveTo(0, -r * 1.1);
      g.lineTo(r, r * 0.8);
      g.lineTo(-r, r * 0.8);
      g.closePath();
      break;
    case 'diamond':
      g.moveTo(0, -r * 1.15);
      g.lineTo(r, 0);
      g.lineTo(0, r * 1.15);
      g.lineTo(-r, 0);
      g.closePath();
      break;
    case 'ghost':
      g.arc(0, -r * 0.1, r, Math.PI, 0);
      g.lineTo(r, r * 0.9);
      g.lineTo(r * 0.5, r * 0.55);
      g.lineTo(0, r * 0.9);
      g.lineTo(-r * 0.5, r * 0.55);
      g.lineTo(-r, r * 0.9);
      g.closePath();
      break;
    case 'hexagon':
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
        g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      g.closePath();
      break;
  }
}

/** Lighten (amount > 0) or darken (amount < 0) a #rrggbb color. */
export function shade(hex: string, amount: number): string {
  const n = parseInt(hex.slice(1), 16);
  const f = (c: number) => Math.round(Math.min(255, Math.max(0, amount < 0 ? c * (1 + amount) : c + (255 - c) * amount)));
  const r = f((n >> 16) & 255);
  const gg = f((n >> 8) & 255);
  const b = f(n & 255);
  return `#${((r << 16) | (gg << 8) | b).toString(16).padStart(6, '0')}`;
}

export function roundRect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, fill: string): void {
  g.fillStyle = fill;
  g.beginPath();
  g.roundRect(x, y, Math.max(0, w), h, Math.min(r, w / 2, h / 2));
  g.fill();
}

/** Draws an enemy's portrait (sprite if available, placeholder shape otherwise) into a small canvas. */
const portraitQueue: Array<[HTMLCanvasElement, EnemyId, AreaId | undefined]> = [];

/**
 * Draws a monster's portrait on the next frame. Portraits queued together (a whole Bestiary of them) are all
 * measured first and then all drawn, so the page is laid out once rather than once per portrait.
 */
export function queuePortrait(canvas: HTMLCanvasElement, id: EnemyId, ground?: AreaId): void {
  redraws.set(canvas, () => queuePortrait(canvas, id, ground));
  portraitQueue.push([canvas, id, ground]);
  if (portraitQueue.length === 1) requestAnimationFrame(drawPortraitQueue);
}

/** How each portrait and event picture on the page was asked for, to draw it again if it's wiped (kept.ts). */
const redraws = new WeakMap<HTMLCanvasElement, () => void>();
whenWiped(() => {
  for (const c of document.querySelectorAll('canvas')) redraws.get(c)?.();
});

/**
 * Loads every monster's sprite sheet and decodes those of the areas in `open` (the loading screen's time:
 * AppUI.preload). The rest are only files until they're drawn: decoded, they'd take some 64 MB in all, for areas a
 * new player won't see for weeks.
 */
export function loadMonsterArt(open: AreaId[]): Promise<void> {
  for (const k of Object.values(MONSTER_SHEETS)) monsterSheetImage(k!);
  const keys = [...new Set(ENEMIES.filter((e) => open.includes(e.area) && MONSTER_SHEETS[e.id]).map((e) => MONSTER_SHEETS[e.id]!))];
  return Promise.all(
    keys.map((k) => {
      const img = monsterSheetImage(k);
      return img.complete && img.naturalWidth > 0 ? img.decode().catch(() => {}) : new Promise<void>((r) => img.addEventListener('load', () => void img.decode().catch(() => {}).then(() => r()), { once: true })).catch(() => {});
    }),
  ).then(() => {});
}

/** Resolves once every queued portrait has been drawn. */
export function portraitsDrawn(): Promise<void> {
  return new Promise((done) => {
    const check = () => (portraitQueue.length ? requestAnimationFrame(check) : done());
    check();
  });
}

/** Portrait drawing gets this many ms a frame; the rest wait for the next (a full Bestiary's first draw stalled a frame). */
const PORTRAIT_FRAME_MS = 6;
function drawPortraitQueue(): void {
  const t0 = performance.now();
  // Sizes read together (one layout), then drawn until the frame's share of time is used.
  const sizes = new Map(portraitQueue.map(([c]) => [c, [c.clientWidth, c.clientHeight] as [number, number]]));
  while (portraitQueue.length && performance.now() - t0 < PORTRAIT_FRAME_MS) {
    const [c, e, a] = portraitQueue.shift()!;
    if (!c.isConnected) continue;
    const size = sizes.get(c)!;
    // A finished portrait is kept, and the next canvas wanting the same one (reopening a tab) just copies it.
    const key = `${e}:${size[0]}x${size[1]}:${a ?? ''}`;
    const done = portraitCache.get(key);
    if (done) {
      c.width = done.width;
      c.height = done.height;
      c.getContext('2d')!.drawImage(done, 0, 0);
      continue;
    }
    if (drawEnemyPortrait(c, e, size, a) && c.width && c.height) {
      const keep = document.createElement('canvas');
      keep.width = c.width;
      keep.height = c.height;
      keep.getContext('2d')!.drawImage(c, 0, 0);
      portraitCache.set(key, keep);
    }
  }
  if (portraitQueue.length) requestAnimationFrame(drawPortraitQueue);
}

/** Finished portraits, by monster, size and ground (see drawPortraitQueue). */
const portraitCache = new KeptMap<string, HTMLCanvasElement>();
/** Each portrait's centring shift, by monster and canvas size (see drawEnemyPortrait). */
const portraitShifts = new Map<string, [number, number]>();

/**
 * A monster's portrait, centred on its visible pixels (sprites sit off-centre in their frames), optionally on a
 * patch of `ground`: the area's battlefield floor, from the middle of its painted background.
 */
export function drawEnemyPortrait(canvas: HTMLCanvasElement, id: EnemyId, size?: [number, number], ground?: AreaId): boolean {
  drawPortraitSprite(canvas, id, size, ground);
  const g = canvas.getContext('2d')!;
  const W = canvas.width;
  const H = canvas.height;
  if (!W || !H) return false;
  // Its art has loaded (until then a placeholder shape stands in, which mustn't be kept as its portrait).
  const sheetKey = MONSTER_SHEETS[id];
  const sheet = sheetKey ? monsterSheetImage(sheetKey) : null;
  const artReady = sheetKey ? !!(sheet && sheet.complete && sheet.naturalWidth > 0) : !spriteUrl(`enemies/${id}`) || !!sprite(`enemies/${id}`);
  // How far to shift it to centre its visible pixels: read back from the canvas once per monster and size (reading
  // pixels back is slow, and a tab of portraits did it for every one each time it opened).
  const ckey = `${id}:${W}x${H}`;
  let shift = portraitShifts.get(ckey);
  if (!shift) {
    const px = g.getImageData(0, 0, W, H).data;
    let x0 = W, y0 = H, x1 = -1, y1 = -1;
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++)
        if (px[(y * W + x) * 4 + 3] > 16) {
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
    shift = x1 < 0 ? [0, 0] : [Math.round(W / 2 - (x0 + x1 + 1) / 2), Math.round(H / 2 - (y0 + y1 + 1) / 2)];
    // Not kept while the sprite is still loading (nothing drawn yet, or its placeholder).
    if (x1 >= 0 && artReady) portraitShifts.set(ckey, shift);
  }
  const [dx, dy] = shift;
  let floor: HTMLCanvasElement | null = null;
  if (ground) {
    // A patch from the middle of a larger background, so it's the clearing's floor, not the trees round its edge.
    const w = size?.[0] || canvas.clientWidth || W;
    const h = size?.[1] || canvas.clientHeight || H;
    floor = areaBackground(ground, Math.round(w * 3), Math.round(h * 3));
    if (!floor) setTimeout(() => canvas.isConnected && drawEnemyPortrait(canvas, id, size, ground), 250);
  }
  // Finished: the sprite was drawn (its shift is known) and its ground too, if it wants one.
  const complete = artReady && portraitShifts.has(ckey) && (!ground || !!floor);
  if (!dx && !dy && !floor) return complete;
  const copy = document.createElement('canvas');
  copy.width = W;
  copy.height = H;
  copy.getContext('2d')!.drawImage(canvas, 0, 0);
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, W, H);
  if (floor) {
    g.imageSmoothingEnabled = false;
    const cw = floor.width / 3;
    const ch = floor.height / 3;
    g.drawImage(floor, cw, ch, cw, ch, 0, 0, W, H);
  }
  g.drawImage(copy, dx, dy);
  g.restore();
  return complete;
}

/**
 * A sheet's portrait frame (column 0 of `row`) copied into a sheet-sized canvas, with every pixel that touches no
 * other dropped: art sheets leave the odd stray speck that shows up on a big still portrait. Cached per sheet.
 */
const portraitFrames = new KeptMap<string, HTMLCanvasElement>();
function portraitFrame(key: string, img: HTMLImageElement, sh: MonsterSheet, row: number): HTMLCanvasElement {
  let c = portraitFrames.get(key);
  if (c) return c;
  const F = sh.frame;
  c = document.createElement('canvas');
  c.width = F;
  c.height = (row + 1) * F;
  const x = c.getContext('2d', { willReadFrequently: true })!;
  x.drawImage(img, 0, row * F, F, F, 0, row * F, F, F);
  const data = x.getImageData(0, row * F, F, F);
  const a = (px: number, py: number) => (px < 0 || py < 0 || px >= F || py >= F ? 0 : data.data[(py * F + px) * 4 + 3]);
  for (let py = 0; py < F; py++)
    for (let px = 0; px < F; px++) {
      if (a(px, py) <= 16) continue;
      let alone = true;
      for (let dy = -1; dy <= 1 && alone; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && a(px + dx, py + dy) > 16) alone = false;
      if (alone) data.data[(py * F + px) * 4 + 3] = 0;
    }
  x.putImageData(data, 0, row * F);
  portraitFrames.set(key, c);
  return c;
}

function drawPortraitSprite(canvas: HTMLCanvasElement, id: EnemyId, size?: [number, number], ground?: AreaId): void {
  const g = canvas.getContext('2d')!;
  const { w, h } = fitCanvas(canvas, g, undefined, size);
  g.clearRect(0, 0, w, h);
  const def = enemyDef(id);
  const r = Math.min(w, h) * 0.32;
  g.save();
  g.translate(w / 2, h / 2);
  const img = sprite(`enemies/${id}`);
  const sheetKey = MONSTER_SHEETS[id];
  const sheet = sheetKey ? monsterSheetImage(sheetKey) : null;
  if (sheetKey && sheet && !(sheet.complete && sheet.naturalWidth > 0)) sheet.addEventListener('load', () => drawEnemyPortrait(canvas, id, size, ground), { once: true });
  if (sheetKey && sheet && sheet.complete && sheet.naturalWidth > 0) {
    const sh = SHEETS[sheetKey];
    // The frame with stray single pixels cleared (the Green Slime's has one floating above it).
    const row = sheetRow(sh, 'D');
    drawSheetFrame(g, portraitFrame(sheetKey, sheet, sh, row), sh, row, 0, r * 2.8);
  } else if (img) g.drawImage(img, -r * 1.3, -r * 1.3, r * 2.6, r * 2.6);
  else {
    g.fillStyle = def.color;
    g.strokeStyle = OUTLINE;
    g.lineWidth = 2;
    shapePath(g, def.shape, r);
    g.fill();
    g.stroke();
    for (const side of [-1, 1]) {
      g.fillStyle = '#fff';
      g.beginPath();
      g.arc(side * r * 0.35, -r * 0.1, r * 0.2, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = OUTLINE;
      g.beginPath();
      g.arc(side * r * 0.35, -r * 0.05, r * 0.11, 0, Math.PI * 2);
      g.fill();
    }
  }
  g.restore();
}

/** Status effects on a monster: embers (burn), bubbles (poison), dripping blood (bleed), a dark aura (decay), violet sparks (arcane), a gravity well (void). Frost tints the body. */
/** Whether a monster suffers something drawStatus shows. */
function isMarked(e: Enemy): boolean {
  return !!(e.burn || e.poison || e.bleeds?.length || e.aura || e.well || e.mark || e.plague || e.exposed);
}

function drawStatus(g: CanvasRenderingContext2D, e: Enemy, t: number, on: (k: FxKey) => boolean, basic: boolean): void {
  const r = e.r;
  // (Frost's chill tints the monster itself blue; see drawEnemy.)
  const specks = (color: string | string[], n: number, rise: number, speed: number) => {
    for (let i = 0; i < n; i++) {
      g.fillStyle = typeof color === 'string' ? color : color[i % color.length];
      const p = (t * speed + i / n + e.phase) % 1;
      const x = Math.sin((i + 1) * 2.4 + e.phase * 3) * r * 0.7;
      const y = -r * 0.2 - p * rise;
      const s = 3 * (1 - p) + 1;
      g.globalAlpha = 1 - p;
      g.fillRect(x - s / 2, y - s / 2, s, s);
    }
    g.globalAlpha = 1;
  };
  if (e.burn && on('burn')) specks(['#ffd23a', '#ff8a2a', '#e8321e'], 6, r * 1.7, 1.8); // embers: yellow, orange and red
  const bubbles = !basic && e.poison && on('poison') ? effectImage('poison') : null;
  if (bubbles) {
    // Poisoned: a bubbling green blob over the monster.
    g.globalAlpha = 0.7;
    drawEffectFrame(g, bubbles, 'poison', Math.floor(t * 12 + e.phase * 10), 0, r * 0.4, r * 1.9, 'bottom', true);
    g.globalAlpha = 1;
  } else if (e.poison && on('poison')) specks('#6fdc5a', 3, r * 1.3, 0.9);
  if (e.bleeds?.length && on('bleed')) {
    // Bleeding: crimson and dark red pixels drip down off it, more with each stacked bleed.
    const n = Math.min(8, 1 + e.bleeds.length);
    for (let i = 0; i < n; i++) {
      const p = (t * 1.4 + i / n + e.phase * 1.7) % 1;
      const x = Math.sin((i + 1) * 3.1 + e.phase * 5) * r * 0.6;
      const y = r * 0.2 + p * p * r * 2; // falls, speeding up
      g.globalAlpha = 1 - p * 0.6;
      g.fillStyle = i % 2 ? '#6a0a14' : '#c0142e';
      g.fillRect(x - 2.5, y - 2.5, 5, i % 3 === 0 ? 7 : 5); // some drops stretch as they fall
    }
    g.globalAlpha = 1;
  }
  if (e.aura && on('decay')) {
    // Decay's aura: corrupted ground, a dim scatter of dark pixels across its reach inside a pulsing
    // purple-brown pixel ring (basic: a plain ring).
    const pulse = 0.5 + 0.5 * Math.sin(t * 6 + e.phase);
    if (basic) {
      g.strokeStyle = `rgba(90,60,40,${0.35 + 0.3 * pulse})`;
      g.fillStyle = 'rgba(60,40,30,0.12)';
      g.lineWidth = 2;
      g.beginPath();
      g.arc(0, 0, STATUS.aura.radius, 0, Math.PI * 2);
      g.fill();
      g.stroke();
    } else if (effectImage('rot')) {
      // A ring of rot-purple smoke puffing out round it, again and again (the sheet's expanding frames only).
      g.globalAlpha = 0.5;
      drawEffectFrame(g, effectImage('rot')!, 'rot', 2 + (Math.floor(t * 9 + e.phase * 6) % 6), 0, 0, STATUS.aura.radius * 2.1, 'center', true);
      g.globalAlpha = 1;
    } else {
      g.fillStyle = `rgba(60,24,52,${0.22 + 0.12 * pulse})`;
      for (const c of auraCells(e.phase)) g.fillRect(c.x - c.s / 2, c.y - c.s / 2, c.s, c.s);
      g.fillStyle = `rgba(88,34,70,${0.6 + 0.3 * pulse})`;
      pixelCircle(g, 0, 0, STATUS.aura.radius, PIXEL);
    }
  }
  if (e.well && on('void')) {
    // Void's gravity well: magenta and deep-violet pixels spiral in from its reach (basic: a shrinking ring).
    const R = STATUS.well.radius;
    const fade = Math.min(1, e.well * 3);
    if (basic) {
      g.strokeStyle = `rgba(255,95,215,${0.18 * fade})`;
      g.lineWidth = 2;
      g.beginPath();
      g.arc(0, 0, r + (R - r) * (1 - ((t * 1.5 + e.phase) % 1)), 0, Math.PI * 2);
      g.stroke();
    } else if (effectImage('blackhole')) {
      // A swirling black hole under the monster, as wide as the well's pull.
      g.globalAlpha = fade * 0.3;
      drawEffectFrame(g, effectImage('blackhole')!, 'blackhole', Math.floor(t * 12 + e.phase * 8), 0, 0, Math.max(r * 2.6, R * 0.9), 'center', true);
      g.globalAlpha = 1;
    } else {
      const n = 14;
      for (let i = 0; i < n; i++) {
        const p = (t * 1.2 + i / n + e.phase) % 1; // 0 at the rim, 1 at the centre
        const dist = r + (R - r) * (1 - p);
        const a = (i * Math.PI * 2) / n + p * 3 + t * 2;
        const s = 2 + 2 * (1 - p);
        g.globalAlpha = fade * 0.35 * (0.35 + 0.65 * p);
        g.fillStyle = i % 2 ? '#ff5fd7' : '#5a2a8a';
        g.fillRect(Math.cos(a) * dist - s / 2, Math.sin(a) * dist - s / 2, s, s);
      }
      g.globalAlpha = 1;
    }
  }
  if (e.mark) {
    // Hunter's Mark: a red reticle over it.
    g.strokeStyle = '#ff5a5a';
    g.lineWidth = 2;
    g.globalAlpha = 0.8;
    const m = r + 6;
    g.beginPath();
    g.arc(0, 0, m, 0, Math.PI * 2);
    g.moveTo(-m - 4, 0);
    g.lineTo(-m + 4, 0);
    g.moveTo(m - 4, 0);
    g.lineTo(m + 4, 0);
    g.moveTo(0, -m - 4);
    g.lineTo(0, -m + 4);
    g.moveTo(0, m - 4);
    g.lineTo(0, m + 4);
    g.stroke();
    g.globalAlpha = 1;
  }
  if (e.plague && on('poison')) {
    // Plague: sickly green bubbles rising off it.
    g.fillStyle = '#6fdc5a';
    for (let i = 0; i < 4; i++) {
      const p = (t * 0.8 + i / 4 + e.phase) % 1;
      g.globalAlpha = 1 - p;
      g.fillRect(Math.sin(i * 2.1 + t * 3) * r * 0.6 - 1.5, -r - p * 16, 3, 3);
    }
    g.globalAlpha = 1;
  }
  if (e.exposed && on('arcane')) {
    // Arcane: resistances stripped. Orbiting violet sparks.
    g.fillStyle = '#c08cff';
    for (let i = 0; i < 3; i++) {
      const a = t * 4 + (i * Math.PI * 2) / 3;
      g.fillRect(Math.cos(a) * (r + 5) - 1.5, Math.sin(a) * (r + 5) - 1.5, 3, 3);
    }
  }
}

/** Each attack style gets its own simple look. */
/** The Time Eater's entrance (seconds): the rumble, when the wings start to lift and how long they take, and when it comes on. */
const REVEAL = { shake: 1.7, lift: 0.35, slide: 1.2, spawn: 1.9 };

/** Where the Time Eater's feet are, below where it stands, in its size as drawn. */
const QUAKE_FEET = 0.62;

/** The Time Eater fading away as it persists: seconds it takes, and motes shed a frame at the start. */
const DISSOLVE = { time: 1.8, motes: 6 };

/** Guardian deaths: frames a second, then seconds the last frame is held and seconds it fades over. */
const DEATH_FPS = 10;
const DEATH_HOLD = 0.7;
const DEATH_FADE = 0.6;

/** The sheet whose death a fallen Guardian plays (its own art, if its pack had a death), or null. */
function guardianDeath(e: Enemy): string | null {
  const key = e.art ?? MONSTER_SHEETS[e.type];
  return key && GUARDIAN_DEATHS[key] ? key : null;
}

/** A ranged monster's bolt: a glowing orb of its colour with a fading tail, `k` times its size (like the characters). */
function drawEnemyShot(g: CanvasRenderingContext2D, s: EnemyShot, t: number, k: number, clarity = 0): void {
  // A Guardian's: the Executioner's shadow wisps (rising in place, then streaking in), the Watcher's energy balls.
  if (s.look) {
    const img = effectImage(s.look);
    if (img) {
      drawEffectFrame(g, img, s.look, Math.floor(t * 10), s.x, s.y, s.look === 'wisp' ? 22 * k : 9 * k, 'center', true);
      return;
    }
  }
  const color = enemyDef(s.from).color;
  const sp = hyp(s.vx, s.vy) || 1;
  const ux = s.vx / sp;
  const uy = s.vy / sp;
  const r = SHOT_RADIUS * k;
  g.save();
  for (let i = 4; i >= 1; i--) {
    g.globalAlpha = 0.14 * (5 - i);
    g.fillStyle = color;
    g.beginPath();
    g.arc(s.x - ux * i * r, s.y - uy * i * r, r * (1 - i * 0.14), 0, Math.PI * 2);
    g.fill();
  }
  const pulse = 1 + Math.sin(t * 18) * 0.12;
  g.globalAlpha = 0.35;
  g.fillStyle = '#c99cff';
  g.beginPath();
  g.arc(s.x, s.y, r * 1.9 * pulse, 0, Math.PI * 2);
  g.fill();
  g.globalAlpha = 1;
  g.fillStyle = color;
  g.strokeStyle = '#1a0f24';
  g.lineWidth = 1.5;
  g.beginPath();
  g.arc(s.x, s.y, r, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  if (clarity > 0) {
    // The Clarity Border: a white ring just outside the dark rim.
    g.globalAlpha = clarity;
    g.strokeStyle = '#ffffff';
    g.lineWidth = 1.2;
    g.beginPath();
    g.arc(s.x, s.y, r + 1.4, 0, Math.PI * 2);
    g.stroke();
    g.globalAlpha = 1;
  }
  g.fillStyle = '#f0e0ff';
  g.beginPath();
  g.arc(s.x - r * 0.25, s.y - r * 0.25, r * 0.4, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

/**
 * A magic shot by element, flying along `a` (already translated to it): Lightning's crackling bolt, Fire's fireball,
 * Frost's icicle, Radiant's ray of light. False for the elements without one (they keep the tinted orb).
 */
function drawMagicShot(g: CanvasRenderingContext2D, art: DamageType, a: number, t: number): boolean {
  const key: EffectKey | null = art === 'lightning' ? 'boltcast' : art === 'fire' ? 'firebolt' : art === 'frost' ? 'icicle' : art === 'radiant' ? 'rayburst' : null;
  const img = key ? effectImage(key) : null;
  if (!key || !img) return false;
  if (key === 'boltcast') {
    // The bolt is drawn upright: lay it along the flight, flickering between its two biggest frames.
    g.rotate(a - Math.PI / 2);
    drawEffectFrame(g, img, key, 1 + (Math.floor(t * 20) % 2), 0, 0, 30, 'center');
  } else if (key === 'rayburst') {
    // A shaft of light with its starburst leading (the sheet's ray points down).
    g.rotate(a - Math.PI / 2);
    drawEffectFrame(g, img, key, 1, 0, 0, 40, 'center');
  } else {
    g.rotate(a);
    drawEffectFrame(g, img, key, Math.floor(t * 16), 0, 0, key === 'firebolt' ? 32 : 26, 'center', true);
  }
  return true;
}

/** `blade`: a thrown dagger's own art (the thrower's dagger), drawn point first in place of the plain blade. */
function drawBullet(g: CanvasRenderingContext2D, b: Bullet, t: number, basic = false, blade: HTMLImageElement | null = null): void {
  const a = Math.atan2(b.vy, b.vx);
  g.save();
  g.translate(b.x, b.y);
  // Empowered by a Robe's Rally: a soft golden glow behind it.
  if (b.rally) {
    const r = 11 + Math.sin(t * 20) * 1.5;
    const glow = g.createRadialGradient(0, 0, 0, 0, 0, r);
    glow.addColorStop(0, 'rgba(255,226,120,0.85)');
    glow.addColorStop(0.5, 'rgba(255,196,60,0.4)');
    glow.addColorStop(1, 'rgba(255,180,40,0)');
    g.fillStyle = glow;
    g.beginPath();
    g.arc(0, 0, r, 0, Math.PI * 2);
    g.fill();
  }
  switch (b.kind) {
    case 'note': {
      // Ba'al's Reverberate: a music note, in his colour with a dark edge.
      g.font = 'bold 14px sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.lineWidth = 3;
      g.strokeStyle = '#2a1a3a';
      g.strokeText('♪', 0, 0);
      g.fillStyle = '#e0a0ff';
      g.fillText('♪', 0, 0);
      break;
    }
    case 'riftbolt': {
      // Id's void bolt: a violet spark with a pale core, trailing a wisp of the dark it came from.
      g.rotate(a);
      g.scale(1.6, 1.6);
      g.fillStyle = 'rgba(164,107,255,0.25)';
      g.fillRect(-8, -6, 16, 12);
      g.fillStyle = 'rgba(40,10,70,0.55)';
      g.fillRect(-13, -2.5, 10, 5);
      g.fillStyle = 'rgba(164,107,255,0.45)';
      g.fillRect(-6, -4, 10, 8);
      g.fillStyle = '#a46bff';
      g.fillRect(-3.5, -3.5, 7, 7);
      g.fillStyle = '#e8d8ff';
      g.fillRect(-1.5, -1.5, 3, 3);
      break;
    }
    case 'blood': {
      // A blood bolt: a dark-red drop with a short trail behind it.
      g.rotate(a);
      g.fillStyle = 'rgba(160,20,30,0.45)';
      g.fillRect(-12, -2, 10, 4);
      g.fillStyle = '#c0242c';
      g.beginPath();
      g.arc(0, 0, 4.5, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#ff6a6a';
      g.fillRect(0, -2, 2, 2);
      break;
    }
    case 'fireball': {
      if (basic) {
        g.fillStyle = 'rgba(255,120,40,0.35)';
        g.beginPath();
        g.arc(0, 0, 9, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = '#ffb04d';
        g.beginPath();
        g.arc(0, 0, 5.5, 0, Math.PI * 2);
        g.fill();
        break;
      }
      const fb = effectImage('fireball');
      if (fb) {
        // The fireball sprite, flying the way it's going (it's drawn heading right).
        g.rotate(a);
        drawEffectFrame(g, fb, 'fireball', Math.floor(t * 16), 0, 0, 26, 'center', true);
        break;
      }
      // A flickering ball of fire squares: a big one at the core, small ones around it.
      const f = Math.floor(t * 20);
      g.fillStyle = FIRE_COLORS[f % 3];
      g.fillRect(-4, -4, 8, 8);
      for (let i = 0; i < 5; i++) {
        const a = i * 1.26 + t * 6;
        g.fillStyle = FIRE_COLORS[(f + i) % 3];
        g.fillRect(Math.cos(a) * 6 - 2, Math.sin(a) * 6 - 2, 4, 4);
      }
      break;
    }
    case 'potion':
      // A tumbling round flask: green glass with a shine, a neck and a cork.
      g.rotate(t * 12);
      g.strokeStyle = OUTLINE;
      g.lineWidth = 1.5;
      g.fillStyle = '#d8e8e0';
      g.fillRect(-2, -8, 4, 5);
      g.strokeRect(-2, -8, 4, 5);
      g.fillStyle = '#9a6a3a';
      g.fillRect(-2.5, -10, 5, 3);
      g.fillStyle = '#5ccf5c';
      g.beginPath();
      g.arc(0, 2, 5.5, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      g.fillStyle = '#b8f5a8';
      g.fillRect(-3, -1, 2, 2);
      break;
    case 'arrow':
    case 'bolt': {
      // An arrow or bolt of an element (an Elemental Arrow, or an elemental weapon's) glows with it; an exploding
      // one glows orange.
      const elemental = !!b.dtype && b.dtype !== 'physical';
      if (elemental || b.blast) {
        g.fillStyle = elemental ? DAMAGE_TYPES[b.dtype!].color : '#ff8a3d';
        g.globalAlpha = 0.45;
        g.beginPath();
        g.arc(Math.cos(a) * 4, Math.sin(a) * 4, 6, 0, Math.PI * 2);
        g.fill();
        g.globalAlpha = 1;
      }
      // The pack's arrow (a bow's) or shorter bolt (a crossbow's or repeater's), flying point first.
      const img = gearImage(b.kind === 'arrow' ? ARROW_ICON : BOLT_ICON);
      if (img) {
        drawFlyingIcon(g, img, a, b.kind === 'arrow' ? 26 : 22);
        break;
      }
      g.rotate(a);
      g.strokeStyle = '#e8d2a8';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(-10, 0);
      g.lineTo(6, 0);
      g.stroke();
      g.fillStyle = '#c0c0c0';
      g.beginPath();
      g.moveTo(9, 0);
      g.lineTo(4, -3);
      g.lineTo(4, 3);
      g.closePath();
      g.fill();
      break;
    }
    case 'dagger':
      if (blade) {
        // The thrower's dagger itself, flying point first (its icon points up and to the right). Alias's flurry
        // daggers are drawn bigger, so a flurry reads clearly in a crowd.
        const size = b.flurry ? 32 : 22;
        g.rotate(a + Math.PI / 4);
        g.imageSmoothingEnabled = false;
        g.drawImage(blade, -size / 2, -size / 2, size, size);
        break;
      }
      g.rotate(t * 30);
      g.fillStyle = '#dfe6f0';
      g.beginPath();
      g.moveTo(7, 0);
      g.lineTo(-4, -2.5);
      g.lineTo(-4, 2.5);
      g.closePath();
      g.fill();
      break;
    case 'hammer':
      g.rotate(t * 16);
      g.fillStyle = '#8fdcff';
      g.strokeStyle = OUTLINE;
      g.lineWidth = 1.5;
      g.fillRect(-6, -4, 12, 8);
      g.strokeRect(-6, -4, 12, 8);
      break;
    case 'ricochet':
      g.fillStyle = '#a0a0a0';
      g.beginPath();
      g.arc(0, 0, 3.5, 0, Math.PI * 2);
      g.fill();
      break;
    case 'spark': {
      // A magic weapon's shot in its element's own look (a lightning bolt, a fireball, an icicle, a ray of light).
      if (!basic && b.art && drawMagicShot(g, b.art, a, t)) break;
      // Otherwise the effect pack's crackling orb, in the caster's colour (or its element's).
      const c = b.dtype && b.dtype !== 'physical' ? DAMAGE_TYPES[b.dtype].color : b.shooter === 'main' ? '#fff6c2' : hunterDef(b.shooter).color;
      const orb = effectImage('orb');
      if (orb) {
        drawEffectFrame(g, tinted(orb, c), 'orb', Math.floor(t * 14), 0, 0, 16, 'center', true);
        break;
      }
      g.rotate(t * 10);
      g.fillStyle = c;
      g.globalAlpha = 0.35;
      g.beginPath();
      g.arc(0, 0, 6, 0, Math.PI * 2);
      g.fill();
      g.globalAlpha = 1;
      g.fillRect(-2.5, -2.5, 5, 5);
      g.fillStyle = '#ffffff';
      g.fillRect(-1, -1, 2, 2);
      break;
    }
    case 'slash': {
      // A sword's Elemental Wave: the pack's wave in its element's colour (Fancy), or a drawn crescent, as wide as it
      // hits, flying edge-first.
      const c = DAMAGE_TYPES[b.dtype ?? 'physical'].color;
      const r = b.size ?? 30;
      const wave = basic ? null : effectImage('wave');
      if (wave) {
        g.rotate(a);
        drawEffectFrame(g, tinted(wave, c === PHYSICAL_COLOR ? '#e8eef8' : c), 'wave', 4 + (Math.floor(t * 14) % 4), 0, 0, r * 2.4, 'center');
        break;
      }
      g.rotate(a);
      g.globalAlpha = 0.35;
      g.fillStyle = c;
      g.beginPath();
      g.arc(-r * 0.55, 0, r, -1.1, 1.1);
      g.arc(-r * 0.85, 0, r * 0.95, 1.1, -1.1, true);
      g.closePath();
      g.fill();
      g.globalAlpha = 0.9;
      g.strokeStyle = c;
      g.lineWidth = 3;
      g.beginPath();
      g.arc(-r * 0.55, 0, r, -1, 1);
      g.stroke();
      g.strokeStyle = '#ffffff';
      g.lineWidth = 1.2;
      g.beginPath();
      g.arc(-r * 0.55, 0, r, -0.6, 0.6);
      g.stroke();
      g.globalAlpha = 1;
      break;
    }
    case 'bigDagger': {
      // A Spectral Dagger: a big glowing blade of its element.
      const c = DAMAGE_TYPES[b.dtype ?? 'physical'].color;
      g.rotate(a);
      g.fillStyle = c;
      g.globalAlpha = 0.35;
      g.fillRect(-26, -5, 18, 10);
      g.globalAlpha = 1;
      g.beginPath();
      g.moveTo(16, 0);
      g.lineTo(-6, -6);
      g.lineTo(-6, 6);
      g.closePath();
      g.fill();
      g.strokeStyle = OUTLINE;
      g.lineWidth = 1.5;
      g.stroke();
      g.fillStyle = '#ffffff';
      g.fillRect(-4, -1, 14, 2);
      g.fillStyle = '#6a5040';
      g.fillRect(-12, -2.5, 7, 5);
      break;
    }
    case 'rock': {
      // Stone magic: the pack's falling rock, streaking the way it flies (Fancy).
      const fist = basic ? null : effectImage('rockfist');
      if (fist) {
        g.rotate(a - Math.PI / 2);
        drawEffectFrame(g, fist, 'rockfist', 3 + (Math.floor(t * 12) % 3), 0, 0, 34, 'center');
        break;
      }
      // A tumbling chunk of rock with a little dust behind it.
      g.fillStyle = 'rgba(160,150,130,0.35)';
      g.fillRect(-Math.cos(a) * 10 - 2, -Math.sin(a) * 10 - 2, 4, 4);
      g.rotate(t * 14);
      // The pack's grey rock, tumbling (shapes in Basic, or until it loads).
      const rock = basic ? null : gearImage(ROCK_ICON);
      if (rock) {
        g.imageSmoothingEnabled = false;
        g.drawImage(rock, -7, -7, 14, 14);
      } else drawRock(g, 5, '#9a9488');
      break;
    }
    case 'spell': {
      // A spell's bolt: its element's own look where it has one (Fire Volley's fireballs), else the pack's crackling
      // orb in its element's colour (Fancy), or a glowing orb with a tail.
      if (!basic && b.art && b.art !== 'radiant' && drawMagicShot(g, b.art, a, t)) break;
      const c = b.dtype ? DAMAGE_TYPES[b.dtype].color : '#fff6c2';
      const orb = !basic ? effectImage('orb') : null;
      if (orb) {
        drawEffectFrame(g, tinted(orb, c), 'orb', Math.floor(performance.now() / 70), 0, 0, 18, 'center', true);
        break;
      }
      g.rotate(a);
      g.fillStyle = c;
      g.globalAlpha = 0.3;
      g.fillRect(-14, -2.5, 12, 5);
      g.beginPath();
      g.arc(0, 0, 8, 0, Math.PI * 2);
      g.fill();
      g.globalAlpha = 1;
      g.beginPath();
      g.arc(0, 0, 4.5, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#ffffff';
      g.fillRect(-1.5, -1.5, 3, 3);
      break;
    }
    case 'mass': {
      // Chekhov's Gun: the pack's lead ball, enormous, with a heavy shadow under it and a faint dark wake (CHEKHOV).
      const r = b.size ?? 30;
      g.fillStyle = 'rgba(20,16,30,0.28)';
      g.beginPath();
      g.ellipse(0, r * 0.75, r * 0.95, r * 0.32, 0, 0, Math.PI * 2);
      g.fill();
      g.save();
      g.rotate(a);
      for (let i = 1; i <= 3; i++) {
        g.fillStyle = `rgba(40,30,60,${0.16 / i})`;
        g.beginPath();
        g.arc(-r * 0.7 * i, 0, r * (1 - i * 0.18), 0, Math.PI * 2);
        g.fill();
      }
      g.restore();
      const shot = gearImage(SHOT_ICON);
      if (shot) {
        const [sx, sy, sw, sh] = SHOT_BOX;
        g.imageSmoothingEnabled = false;
        g.drawImage(shot, sx, sy, sw, sh, -r, -r * (sh / sw), r * 2, r * 2 * (sh / sw));
      } else {
        g.fillStyle = '#4a4a58';
        g.beginPath();
        g.arc(0, 0, r, 0, Math.PI * 2);
        g.fill();
      }
      break;
    }
    case 'pellet':
    case 'pistol':
      // An Opening or Closing Shot (a round that hits harder) is bigger, with a gold glow.
      if (b.dmg > 1.5) {
        g.fillStyle = 'rgba(255,211,77,0.4)';
        g.beginPath();
        g.arc(0, 0, 6, 0, Math.PI * 2);
        g.fill();
      }
      {
        // One lead ball from the pack (an exploding round glows orange behind it).
        const shot = gearImage(SHOT_ICON);
        const r = b.dmg > 1.5 ? 5 : 4;
        if (shot) {
          if (b.blast) {
            g.fillStyle = 'rgba(255,138,61,0.5)';
            g.beginPath();
            g.arc(0, 0, r + 2.5, 0, Math.PI * 2);
            g.fill();
          }
          const [sx, sy, sw, sh] = SHOT_BOX;
          g.imageSmoothingEnabled = false;
          g.drawImage(shot, sx, sy, sw, sh, -r, -r * (sh / sw), r * 2, r * 2 * (sh / sw));
          break;
        }
      }
      g.fillStyle = b.blast ? '#ff8a3d' : '#ffe9a0';
      g.beginPath();
      g.arc(0, 0, b.dmg > 1.5 ? 3.5 : 2.2, 0, Math.PI * 2);
      g.fill();
      break;
    default:
      // A bolt of one element (weapons that fire one type per bolt) takes its colour.
      g.fillStyle = b.crit ? '#ff6b6b' : b.dtype ? DAMAGE_TYPES[b.dtype].color : '#fff6c2';
      g.beginPath();
      g.arc(0, 0, b.crit ? 4 : 3, 0, Math.PI * 2);
      g.fill();
  }
  g.restore();
}

/** A chunky pixel rock of radius `r` around the origin: a dark outline, its colour, a lighter top and a crack. */
function drawRock(g: CanvasRenderingContext2D, r: number, color: string): void {
  const pts = [1, 0.85, 1, 0.9, 0.95, 0.8, 1, 0.9].map((k, i) => [Math.cos((i / 8) * Math.PI * 2) * r * k, Math.sin((i / 8) * Math.PI * 2) * r * k]);
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
  g.fillStyle = color;
  g.fill();
  g.lineWidth = Math.max(1.5, r * 0.12);
  g.strokeStyle = OUTLINE;
  g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.22)';
  g.fillRect(-r * 0.5, -r * 0.6, r * 0.6, r * 0.3);
  g.strokeStyle = 'rgba(40,36,30,0.6)';
  g.lineWidth = Math.max(1, r * 0.08);
  g.beginPath();
  g.moveTo(r * 0.1, -r * 0.2);
  g.lineTo(r * 0.35, r * 0.15);
  g.lineTo(r * 0.2, r * 0.45);
  g.stroke();
}

/** Shield charges under a Hunter: lit while charged, faint while recharging. */
/**
 * A Hunter's shield charges as little shields under them: the charges left, centred (one sits dead centre when
 * there's an odd number), spreading out from the middle as there are more.
 */
/**
 * A Hunter's shield charges as at most five little shields: up to 5 charges, one silver shield each; past that, the
 * charges are shared out over the five, higher ones first: a blue shield holds 2, a gold one 3 (then purple 4 and
 * red 5). So 6 charges show one blue and four silver, 11 one gold and four blue; as charges are spent the gold
 * turns blue, then the blues turn silver.
 */
/**
 * Charges from Lance's Zone of Protection (`rally`, the first to go) show apart from the Hunter's own: a see-through
 * golden shield each, glowing, at the end of the row.
 */
function drawShieldPips(g: CanvasRenderingContext2D, x: number, y: number, guard: number, rally = 0): void {
  const total = Math.ceil(guard);
  if (total <= 0) return;
  const oath = Math.min(Math.max(0, rally), total);
  const n = total - oath;
  const count = Math.min(n, MAX_SHIELD_PIPS);
  const base = count ? Math.floor(n / count) : 0;
  const extra = n - base * count;
  const gap = 9;
  const pips = count + oath;
  for (let i = 0; i < pips; i++) {
    const px = x + (i - (pips - 1) / 2) * gap;
    if (i < count) drawMiniShield(g, px, y, i < extra ? base + 1 : base);
    else drawOathShield(g, px, y);
  }
}

/** A Zone of Protection charge: Lance's shield, see-through gold with a holy glow and a white cross. */
function drawOathShield(g: CanvasRenderingContext2D, x: number, y: number): void {
  g.save();
  g.translate(Math.round(x), Math.round(y));
  g.beginPath();
  g.moveTo(-3.5, -4);
  g.lineTo(3.5, -4);
  g.lineTo(3.5, 0.5);
  g.quadraticCurveTo(3.2, 3.2, 0, 4.6);
  g.quadraticCurveTo(-3.2, 3.2, -3.5, 0.5);
  g.closePath();
  g.shadowColor = '#fff3a8';
  g.shadowBlur = 6;
  g.fillStyle = 'rgba(255, 232, 140, 0.45)';
  g.fill();
  g.shadowBlur = 0;
  g.lineWidth = 1.2;
  g.strokeStyle = 'rgba(255, 246, 200, 0.95)';
  g.stroke();
  g.fillStyle = 'rgba(255, 255, 255, 0.9)';
  g.fillRect(-0.6, -3, 1.2, 5.5);
  g.fillRect(-2.2, -1.5, 4.4, 1.2);
  g.restore();
}

const MAX_SHIELD_PIPS = 5;
/** A shield pip's colours by the charges it holds (1 silver, 2 blue, 3 gold, 4 purple, 5+ red): face, shade, boss. */
const SHIELD_TIERS: Array<[string, string, string]> = [
  ['#c9d4e0', '#8fa2b8', '#ffd34d'],
  ['#6ab4ff', '#3a78c8', '#ffd34d'],
  ['#ffd34d', '#c8901e', '#ffffff'],
  ['#c49aff', '#8a5ad8', '#ffd34d'],
  ['#ff6a6a', '#c02c3a', '#ffd34d'],
];

/** A tiny heater shield (about 7×8) with a black edge: silver for one charge, then blue, gold... for more. */
function drawMiniShield(g: CanvasRenderingContext2D, x: number, y: number, charges = 1): void {
  const [face, shade, boss] = SHIELD_TIERS[Math.min(SHIELD_TIERS.length, Math.max(1, charges)) - 1];
  g.save();
  g.translate(Math.round(x), Math.round(y));
  g.beginPath();
  g.moveTo(-3.5, -4);
  g.lineTo(3.5, -4);
  g.lineTo(3.5, 0.5);
  g.quadraticCurveTo(3.2, 3.2, 0, 4.6);
  g.quadraticCurveTo(-3.2, 3.2, -3.5, 0.5);
  g.closePath();
  g.fillStyle = face;
  g.fill();
  g.lineWidth = 1.4;
  g.strokeStyle = '#000';
  g.stroke();
  g.fillStyle = shade;
  g.fillRect(0, -3.3, 3, 3.3);
  g.fillStyle = boss;
  g.fillRect(-1, -1.2, 2, 2);
  g.restore();
}

/** The stun timer under a dazed Hunter: a framed bar that empties as they come round. */
function drawStunBar(g: CanvasRenderingContext2D, x: number, y: number, w: number, frac: number): void {
  const h = 5;
  const l = Math.round(x - w / 2);
  g.fillStyle = 'rgba(0,0,0,0.6)';
  g.fillRect(l, y, w, h);
  g.fillStyle = '#ffe066';
  g.fillRect(l, y, Math.round(w * Math.max(0, Math.min(1, frac))), h);
  g.fillStyle = 'rgba(255,255,255,0.45)';
  g.fillRect(l, y, Math.round(w * Math.max(0, Math.min(1, frac))), 1);
  g.lineWidth = 2;
  g.strokeStyle = '#000';
  g.strokeRect(l - 1, y - 1, w + 2, h + 2);
  g.lineWidth = 1;
  g.strokeStyle = '#d8d8d8';
  g.strokeRect(l - 2.5, y - 2.5, w + 5, h + 5);
}

/** Pixel colours where a weapon's waiting text breaks up: sparks and metal, magic, or a summoning haze. */
const EDGE_PIXELS: Record<string, string[]> = {
  'RELOADING!': ['#8a8f96', '#c4c8cc', '#5a5f66', '#ff3a2a', '#ff7a3a'],
  'RECHARGING!': ['#ffffff', '#ffd34d', '#e8a800', '#5ab0ff', '#9fd8ff'],
  'SUMMONING!': ['#ff8ad8', '#e040c0', '#b020a0', '#2a2a7a', '#3a3aa0'],
};

/** An icon on the cooldown bar: an ability recharging, or a gem boost (`boost`) running out. */
type BarIcon = Omit<CooldownView, 'tint'> & {
  tint?: CooldownView['tint'];
  /** One that runs down instead of recharging (a boost, a Totem): its picture. */
  drains?: string;
  cls?: string;
};

/** How many steps a cooldown icon fills in (it's some 26 px tall). */
const CD_STEPS = 40;

/**
 * Ability cooldowns as icons along one edge of the battlefield (Settings picks the edge). A recharging icon
 * is greyed out and refills with colour from the top down; when it's ready it gives a little pulse. Icons are
 * as tall as the DPS meter and share its row (leaving it room); when a row is full the rest go in a second
 * row, further in from the edge (below the icons and the meter, at the top).
 *
 * Boosts bought with gems come first, framed in gold: full when bought, their colour drains from the top down as the
 * time runs out. They show even with the ability icons off, and tapping one opens their pop-up (app.ts, openBoosts).
 */
class CooldownBar {
  readonly el: HTMLDivElement;
  private lines: HTMLDivElement[] = [];
  private icons = new Map<string, { el: HTMLDivElement; color: HTMLSpanElement; line: HTMLElement; ready: boolean; shown: number }>();

  constructor(
    parent: HTMLElement,
    private game: Game,
    private field: Field,
  ) {
    this.el = document.createElement('div');
    this.el.className = 'cd-bar';
    parent.appendChild(this.el);
  }

  private line(i: number): HTMLDivElement {
    while (this.lines.length <= i) {
      const l = document.createElement('div');
      l.className = 'cd-line-wrap';
      this.el.appendChild(l);
      this.lines.push(l);
    }
    return this.lines[i];
  }

  /** The meter's and the field's sizes, measured now and then (see update). */
  private measured: { key: string; at: number; size: number; meterLen: number; room: number } | null = null;

  /** When they were last brought up to date (see update). */
  private updated = 0;
  /** How opaque the icons are: like the Guardian's bar, they fade while a Guardian is under them. */
  private fade = 1;

  /** `boss`: a Guardian on the field, where it is on screen (see bossOnScreen). */
  update(boss: { x: number; y: number; r: number } | null = null): void {
    // Several times a second is as smooth to the eye, and each change has the browser lay out and paint the page again.
    const t = performance.now();
    if (t - this.updated < (detailStep ? 125 : 66) - 4) return;
    this.updated = t;
    const st = this.game.state.settings;
    const boosts = BOOST_IDS.filter((id) => this.game.boostLeft(id) > 0).map((id): BarIcon => ({ key: `boost:${id}`, icon: '', name: BOOSTS[id].name, progress: this.game.boostShare(id), drains: gearIconUrl(BOOSTS[id].icon) ?? '', cls: 'cd-boost' }));
    // The standing Totem, its charge running down.
    const raised = this.game.state.totem?.area;
    const totem = raised && this.game.totemOf(raised);
    if (totem) boosts.unshift({ key: `totem:${raised}`, icon: '', name: totem.name, progress: Math.min(1, this.game.totemCharge(raised) / TOTEM_MAX_SEC), drains: gearIconUrl(totem.sprite!) ?? '', cls: 'cd-totem' });
    const list: BarIcon[] = st.cooldowns ? [...boosts, ...this.field.cooldowns()] : boosts;
    const pos = st.cooldownPos;
    const cls = `cd-bar cd-${pos}${list.length ? '' : ' hidden'}`;
    if (this.el.className !== cls) this.el.className = cls;
    const wrap = this.el.parentElement!;
    // The area shown is raised by its Totem: the field glows red at its edges.
    wrap.classList.toggle('totem-raised', !!raised && raised === this.game.area);
    const meter = wrap.querySelector<HTMLElement>('#dpsMeter');
    const meterOn = !!meter && st.dps && !meter.classList.contains('hidden');
    const gap = 6;
    const vertical = pos === 'left' || pos === 'right';
    // The first line shares its edge with the DPS meter when the meter sits on that edge: leave it room.
    const corner = st.dpsCorner;
    const meterHere = meterOn && (pos === 'top' ? corner[0] === 't' : pos === 'bottom' ? corner[0] === 'b' : pos === 'left' ? corner[1] === 'l' : corner[1] === 'r');
    // Measuring the meter and the field makes the page work out its layout, so it's done twice a second (or when
    // a setting moves things), not every frame.
    const key = `${pos}${corner}${meterOn}`;
    const now = performance.now();
    if (!this.measured || this.measured.key !== key || now - this.measured.at > 500) {
      const size = meterOn ? meter!.offsetHeight || 26 : 26;
      const meterLen = meterHere ? (vertical ? meter!.offsetHeight : meter!.offsetWidth) + gap : 0;
      const room = (vertical ? wrap.clientHeight - 12 : wrap.clientWidth - 16) + gap;
      this.measured = { key, at: now, size, meterLen, room };
    }
    const { size, meterLen, room } = this.measured;
    const perLine = Math.max(1, Math.floor(room / (size + gap)));
    // Keep the first line clear of the meter, leaving the same room at both ends so the icons stay centred.
    const firstLine = Math.max(0, Math.floor((room - 2 * meterLen) / (size + gap)));
    const first = this.line(0);
    const pad = meterHere ? (vertical ? `${meterLen}px 0` : `0 ${meterLen}px`) : '0';
    if (first.style.padding !== pad && !(pad === '0' && first.style.padding === '0px')) first.style.padding = pad;
    if (this.el.style.getPropertyValue('--cd-size') !== `${size}px`) this.el.style.setProperty('--cd-size', `${size}px`);
    const seen = new Set<string>();
    list.forEach((c, i) => {
      seen.add(c.key);
      let ic = this.icons.get(c.key);
      if (!ic) {
        const el = document.createElement('div');
        el.className = 'cd-icon';
        el.title = c.name;
        // An ability-pack icon (a Hunter's special: that Hunter's own) in its damage type's colours, or the Hunter's.
        const art = c.art ?? HUNTER_ICONS[c.key as keyof typeof HUNTER_ICONS];
        const icon = c.drains ? `<img class="ei" alt="" src="${c.drains}">` : art ? '<img class="ei" alt="">' : c.icon;
        el.innerHTML = `<span class="cd-gray">${icon}</span><span class="cd-color">${icon}</span><i class="cd-line"></i>`;
        if (c.cls) el.classList.add(c.cls);
        else if (art && c.tint) void tintedIconUrl(art, c.tint).then((url) => el.querySelectorAll('img').forEach((im) => (im.src = url)));
        ic = { el, color: el.querySelector('.cd-color') as HTMLSpanElement, line: el.querySelector('.cd-line') as HTMLElement, ready: c.progress >= 1, shown: -1 };
        this.icons.set(c.key, ic);
        // A Divine ability: with auto use off, a tap once it's charged uses it (auto use is switched in the panel a
        // long press on the field opens).
        if (c.divine !== undefined) {
          const uid = c.divine;
          el.classList.add('cd-divine');
          el.addEventListener('click', (ev) => {
            ev.stopPropagation();
            if (this.game.divineHeld(uid) && this.game.divineCd(uid) <= 0) this.field.fireDivine(uid);
          });
        }
      }
      const li = i < firstLine ? 0 : 1 + Math.floor((i - firstLine) / perLine);
      const at = li === 0 ? i : (i - firstLine) % perLine;
      const target = this.line(li);
      if (target.children[at] !== ic.el) target.insertBefore(ic.el, target.children[at] ?? null);
      // The coloured copy shows from the top down as it recharges, in steps of about a pixel (moving it every frame
      // repainted every icon every frame, waiting ones and full ones included).
      // A boost (or a Totem) runs the other way: its colour sinks as its time goes, with a sliver left to the very end.
      const steps = Math.max(0, Math.min(1, c.progress)) * CD_STEPS;
      const at100 = (c.drains ? Math.ceil(steps) : Math.floor(steps)) * (100 / CD_STEPS);
      if (at100 !== ic.shown) {
        ic.shown = at100;
        ic.color.style.clipPath = c.drains ? `inset(${100 - at100}% 0 0 0)` : `inset(0 0 ${100 - at100}% 0)`;
        // Fancy: a glowing line where the colour meets the grey.
        ic.line.style.top = `${c.drains ? 100 - at100 : at100}%`;
      }
      ic.line.classList.toggle('hidden', st.cooldownStyle !== 'fancy' || c.progress >= 1);
      if (c.divine !== undefined) {
        ic.el.classList.toggle('held', !!c.held);
        // Charged and waiting for a tap: it glows gold.
        ic.el.classList.toggle('charged', !!c.held && c.progress >= 1);
        if (ic.el.title !== c.name) ic.el.title = c.name;
      }
      const ready = c.progress >= 1;
      if (ready && !ic.ready) {
        ic.el.classList.remove('pulse');
        void ic.el.offsetWidth;
        ic.el.classList.add('pulse');
      }
      ic.ready = ready;
    });
    for (const [key, ic] of this.icons)
      if (!seen.has(key)) {
        ic.el.remove();
        this.icons.delete(key);
      }
    // Empty lines take no room (the first stays: it holds the gap beside the meter).
    this.lines.forEach((l, i) => l.classList.toggle('hidden', i > 0 && !l.childElementCount));
    // A Guardian under the icons (coming in at the top edge, say): they fade to see-through so it can be seen and
    // tapped (taps always pass through them to the battlefield).
    const box = boss && this.rect();
    const under = !!box && boss!.x + boss!.r > box.left && boss!.x - boss!.r < box.right && boss!.y + boss!.r > box.top && boss!.y - boss!.r < box.bottom;
    this.fade += ((under ? 0.3 : 1) - this.fade) * (detailStep ? 0.7 : 0.5);
    if (Math.abs(this.fade - 1) < 0.01) this.fade = 1;
    const op = this.fade === 1 ? '' : this.fade.toFixed(2);
    if (this.el.style.opacity !== op) this.el.style.opacity = op;
  }

  /** The icons' box within the battlefield, when they're showing. */
  rect(): { top: number; bottom: number; left: number; right: number } | null {
    if (this.el.classList.contains('hidden')) return null;
    let top = Infinity;
    let bottom = -Infinity;
    let left = Infinity;
    let right = -Infinity;
    for (const ic of this.icons.values()) {
      const e = ic.el;
      const line = e.parentElement as HTMLElement;
      const x = this.el.offsetLeft + line.offsetLeft + e.offsetLeft;
      const y = this.el.offsetTop + line.offsetTop + e.offsetTop;
      top = Math.min(top, y);
      bottom = Math.max(bottom, y + e.offsetHeight);
      left = Math.min(left, x);
      right = Math.max(right, x + e.offsetWidth);
    }
    return Number.isFinite(top) ? { top, bottom, left, right } : null;
  }
}

/** A square in an effect made of squares: offset from its centre, size, and which colour of its palette. */
interface Cell {
  x: number;
  y: number;
  s: number;
  color: number;
}

/** Size of one "pixel" in pixel-circle effects, in world units. */
const PIXEL = 4;
const BLAST_TIME = 0.35;

/** A potion (or acid) pool's colours: [deep, body, rim, shine] as "r,g,b". */
const POOL_COLORS = { potion: ['26,78,34', '52,140,58', '140,232,120', '214,255,190'], acid: ['86,104,14', '150,186,30', '214,246,80', '248,255,190'] };

/**
 * A pool of Andrejz's potion (or an acid puddle): it spills out over the first moments, its edge rippling gently,
 * a darker middle under a bright rim and a glint of shine; bubbles swell up across it and pop in little rings; and
 * it shrinks a little and fades as it dries. Drawn from its age and remaining life alone, so nothing is stored.
 */
function drawPotionPool(g: CanvasRenderingContext2D, p: { x: number; y: number; r: number; life: number }, age: number, acid: boolean, seed = Math.abs(p.x * 0.37 + p.y * 0.61)): void {
  const [deep, body, rim, shine] = POOL_COLORS[acid ? 'acid' : 'potion'];
  const spill = 1 - Math.pow(1 - Math.min(1, age / 0.3), 3); // eases out as it spreads
  const dry = Math.min(1, p.life / 0.8);
  const fade = Math.min(1, age / 0.12) * dry;
  const r = p.r * spill * (0.85 + 0.15 * dry);
  if (r < 1) return;
  // The edge: a ring of points pushed in and out by two slow ripples.
  const edge = (k: number, wob: number) => {
    g.beginPath();
    const n = 18;
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2;
      const rr = r * k * (1 + wob * (Math.sin(a * 3 + seed + age * 2.2) * 0.6 + Math.sin(a * 5 - seed * 1.3 - age * 1.7) * 0.4));
      const x = p.x + Math.cos(a) * rr;
      const y = p.y + Math.sin(a) * rr * 0.72;
      if (i) g.lineTo(x, y);
      else g.moveTo(x, y);
    }
    g.closePath();
  };
  g.save();
  // Splash ring as it lands.
  if (age < 0.35) {
    const t = age / 0.35;
    g.strokeStyle = `rgba(${rim},${0.7 * (1 - t)})`;
    g.lineWidth = 2.5 * (1 - t) + 0.5;
    g.beginPath();
    g.ellipse(p.x, p.y, p.r * (0.4 + 0.8 * t), p.r * (0.4 + 0.8 * t) * 0.72, 0, 0, Math.PI * 2);
    g.stroke();
  }
  edge(1, 0.07);
  g.fillStyle = `rgba(${body},${0.55 * fade})`;
  g.fill();
  g.lineWidth = 2;
  g.strokeStyle = `rgba(${rim},${0.75 * fade})`;
  g.stroke();
  edge(0.62, 0.1);
  g.fillStyle = `rgba(${deep},${0.45 * fade})`;
  g.fill();
  // A glint of shine toward the top-left.
  g.fillStyle = `rgba(${shine},${0.35 * fade})`;
  g.beginPath();
  g.ellipse(p.x - r * 0.32, p.y - r * 0.26, r * 0.22, r * 0.08, -0.35, 0, Math.PI * 2);
  g.fill();
  // Bubbles: each swells over its cycle, then pops in a ring, at its own spot and phase.
  const n = Math.max(3, Math.min(9, Math.round(p.r / 9)));
  for (let i = 0; i < n; i++) {
    const cycle = 0.9 + ((i * 0.37) % 0.6);
    const t = ((((age + i * 0.29 + seed) % cycle) + cycle) % cycle) / cycle;
    const a = i * 2.4 + seed;
    const d = r * 0.7 * Math.sqrt((i + 0.5) / n);
    const bx = p.x + Math.cos(a + Math.floor((age + i * 0.29) / cycle) * 1.3) * d;
    const by = p.y + Math.sin(a + Math.floor((age + i * 0.29) / cycle) * 1.3) * d * 0.72;
    const big = Math.max(1.6, p.r * 0.07);
    if (t < 0.8) {
      const s = big * (0.3 + t);
      g.fillStyle = `rgba(${rim},${0.85 * fade})`;
      g.beginPath();
      g.arc(bx, by - s * 0.3, s, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = `rgba(${shine},${0.8 * fade})`;
      g.fillRect(bx - s * 0.45, by - s * 0.95, Math.max(1, s * 0.4), Math.max(1, s * 0.4));
    } else {
      const k = (t - 0.8) / 0.2;
      g.strokeStyle = `rgba(${shine},${0.7 * (1 - k) * fade})`;
      g.lineWidth = 1;
      g.beginPath();
      g.ellipse(bx, by, big * (1 + k * 1.4), big * (1 + k * 1.4) * 0.6, 0, 0, Math.PI * 2);
      g.stroke();
    }
  }
  g.restore();
}
/** A pool's art pixel, in battlefield units: about the size of a sprite's pixels, so it reads as pixel art too. */
const POOL_PX = 4;
const poolCanvas = document.createElement('canvas');

/**
 * drawPotionPool as pixel art: drawn small onto a scratch canvas, each colour snapped solid or clear, then scaled up
 * with hard edges (a smooth vector pool looked flat beside the sprites).
 */
/** Draws a pool's pixel art onto the scratch canvas (n×n, top left). */
function renderPixelPool(p: { x: number; y: number; r: number; life: number }, age: number, acid: boolean, half: number, n: number, seed?: number): void {
  if (poolCanvas.width < n || poolCanvas.height < n) {
    poolCanvas.width = Math.max(poolCanvas.width, n);
    poolCanvas.height = Math.max(poolCanvas.height, n);
  }
  const c = poolCanvas.getContext('2d', { willReadFrequently: true })!;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, n, n);
  c.setTransform(1 / POOL_PX, 0, 0, 1 / POOL_PX, half / POOL_PX - p.x / POOL_PX, half / POOL_PX - p.y / POOL_PX);
  drawPotionPool(c, p, age, acid, seed);
  // Hard pixels: a faint edge is cut away and the rest snapped to a few levels of see-through, so the pool has
  // crisp steps rather than smooth gradients; then a one-pixel dark rim round it, as the sprites have.
  const d = c.getImageData(0, 0, n, n);
  const px = d.data;
  for (let i = 3; i < px.length; i += 4) px[i] = px[i] < 40 ? 0 : px[i] < 110 ? 120 : px[i] < 180 ? 175 : 230;
  const [deep] = POOL_COLORS[acid ? 'acid' : 'potion'];
  const [dr, dg, db] = deep.split(',').map((v) => Math.round(Number(v) * 0.55));
  const inside = (x: number, y: number) => x >= 0 && y >= 0 && x < n && y < n && px[(y * n + x) * 4 + 3] > 0;
  const rim: number[] = [];
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) if (inside(x, y) && (!inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1))) rim.push((y * n + x) * 4);
  for (const i of rim) {
    px[i] = dr;
    px[i + 1] = dg;
    px[i + 2] = db;
    px[i + 3] = Math.max(px[i + 3], 200);
  }
  c.putImageData(d, 0, 0);
}

/** The reload labels ("RELOADING!" and the like), each drawn once at the screen's scale: outlined text as a picture. */
const reloadLabels = new KeptMap<string, { c: HTMLCanvasElement; w: number; h: number; pad: number; cw: number }>();
function reloadLabel(text: string, m: number): { c: HTMLCanvasElement; w: number; h: number; pad: number; cw: number } {
  const key = `${text}|${Math.round(m * 100)}`;
  const hit = reloadLabels.get(key);
  if (hit) return hit;
  const c = document.createElement('canvas');
  const x = c.getContext('2d')!;
  const font = canvasFont((11 / Z) * m, 700);
  x.font = font;
  const w = x.measureText(text).width / m;
  const pad = 4 / Z;
  const h = 22 / Z;
  c.width = Math.ceil((w + pad * 2) * m);
  c.height = Math.ceil(h * m);
  x.font = font;
  x.textAlign = 'left';
  x.textBaseline = 'middle';
  x.lineWidth = (4 / Z) * m;
  x.strokeStyle = '#000';
  x.strokeText(text, pad * m, (h / 2) * m);
  x.fillStyle = '#ffe066';
  x.fillText(text, pad * m, (h / 2) * m);
  const out = { c, w, h, pad, cw: c.width };
  if (reloadLabels.size > 40) reloadLabels.clear();
  reloadLabels.set(key, out);
  return out;
}

/**
 * Small pools share their pixel art: a late fight has hundreds of acid puddles down at once, all one size, and drawing
 * each its own several times a second took a third of the drawing time. Each size has POOL_LOOKS animations (which one a
 * pool plays is picked as it lands), every frame drawn once, the first time it's shown: the splash (20 a second), the
 * ripples and bubbles (10 a second, 8 seconds of them, then round again), and drying up in POOL_DRY steps.
 */
const POOL_LOOKS = 4;
const POOL_SPLASH_FRAMES = 8;
const POOL_WET_FRAMES = 80;
const POOL_DRY = 4;
const POOL_DRY_FRAMES = 20;
const POOL_COLS = 16;
/** Pools up to this many art pixels across share (bigger ones are few, and their sheets would be large), in up to this many sheets. */
const POOL_SHARED_MAX = 40;
const POOL_SHEETS = 32;
const poolSheets = new KeptMap<number, { c: HTMLCanvasElement; g: CanvasRenderingContext2D; drawn: Uint8Array }>();

/** Draws a pool from its size's shared sheet; false if it's too big for one. */
function drawSharedPool(g: CanvasRenderingContext2D, p: { x: number; y: number; r: number; life: number }, age: number, look: number, acid: boolean): boolean {
  const half = p.r * 1.3;
  const n = Math.ceil((half * 2) / POOL_PX);
  // (A potion pool has bubbles from the effect pack over it too: see drawPixelPool.)
  if (!acid || n < 2 || n > POOL_SHARED_MAX) return false;
  const key = Math.round(p.r * 10) * POOL_LOOKS + look;
  let sheet = poolSheets.get(key);
  if (!sheet) {
    if (poolSheets.size >= POOL_SHEETS) poolSheets.clear();
    const c = document.createElement('canvas');
    const frames = POOL_SPLASH_FRAMES + POOL_WET_FRAMES + POOL_DRY * POOL_DRY_FRAMES;
    c.width = n * POOL_COLS;
    c.height = n * Math.ceil(frames / POOL_COLS);
    sheet = { c, g: c.getContext('2d')!, drawn: new Uint8Array(frames) };
    poolSheets.set(key, sheet);
  }
  const dry = Math.min(1, p.life / 0.8);
  let f: number;
  let at: number;
  let life = 1;
  if (dry < 1) {
    const step = Math.min(POOL_DRY - 1, Math.max(0, Math.floor(dry * POOL_DRY)));
    const i = Math.floor(age * 5) % POOL_DRY_FRAMES;
    f = POOL_SPLASH_FRAMES + POOL_WET_FRAMES + step * POOL_DRY_FRAMES + i;
    at = Math.max(0.4, i / 5);
    life = ((step + 0.5) / POOL_DRY) * 0.8;
  } else if (age < 0.4) {
    f = Math.floor(age * 20);
    at = (f + 0.5) / 20;
  } else {
    f = Math.floor((age - 0.4) * 10) % POOL_WET_FRAMES;
    at = 0.4 + f / 10;
    f += POOL_SPLASH_FRAMES;
  }
  const sx = (f % POOL_COLS) * n;
  const sy = Math.floor(f / POOL_COLS) * n;
  if (!sheet.drawn[f]) {
    sheet.drawn[f] = 1;
    renderPixelPool({ x: 0, y: 0, r: p.r, life }, at, true, half, n, look * 13.7 + 5);
    sheet.g.drawImage(poolCanvas, 0, 0, n, n, sx, sy, n, n);
  }
  const smooth = g.imageSmoothingEnabled;
  g.imageSmoothingEnabled = false;
  g.drawImage(sheet.c, sx, sy, n, n, p.x - half, p.y - half, n * POOL_PX, n * POOL_PX);
  g.imageSmoothingEnabled = smooth;
  return true;
}

/** Each pool's pixel art, kept and redrawn POOL_REDRAW times a second (POOL_SPLASH_REDRAW while it splashes down). */
const poolArt = new KeptWeakMap<object, { c: HTMLCanvasElement; n: number; at: number }>();
const POOL_REDRAW = 10;
const POOL_SPLASH_REDRAW = 20;

function drawPixelPool(g: CanvasRenderingContext2D, p: { x: number; y: number; r: number; life: number }, age: number, acid: boolean, redraw: number): void {
  const half = p.r * 1.3;
  const n = Math.ceil((half * 2) / POOL_PX);
  if (n < 2) return;
  let art = poolArt.get(p);
  if (!art || art.n !== n || age - art.at >= 1 / (age < 0.4 && redraw >= POOL_REDRAW ? POOL_SPLASH_REDRAW : Math.min(POOL_REDRAW, redraw)) || age < art.at) {
    renderPixelPool(p, age, acid, half, n);
    if (!art || art.n !== n) {
      const c = document.createElement('canvas');
      c.width = n;
      c.height = n;
      art = { c, n, at: age };
      poolArt.set(p, art);
    }
    const x = art.c.getContext('2d')!;
    x.clearRect(0, 0, n, n);
    x.drawImage(poolCanvas, 0, 0, n, n, 0, 0, n, n);
    art.at = age;
  }
  g.save();
  g.imageSmoothingEnabled = false;
  g.drawImage(art.c, 0, 0, n, n, p.x - half, p.y - half, n * POOL_PX, n * POOL_PX);
  // The effect pack's poison bubbles rising off a potion pool (acid keeps its own bubbles).
  const bubbles = acid || !detail.bubbles ? null : effectImage('poison');
  if (bubbles) {
    const dry = Math.min(1, p.life / 0.8);
    g.globalAlpha *= 0.8 * Math.min(1, age / 0.3) * dry;
    const k = Math.max(2, Math.min(4, Math.round(p.r / 22)));
    const seed = Math.abs(p.x * 0.37 + p.y * 0.61);
    for (let i = 0; i < k; i++) {
      const a = i * 2.4 + seed;
      const dist = p.r * 0.45 * Math.sqrt((i + 0.5) / k);
      drawEffectFrame(g, bubbles, 'poison', Math.floor(age * 11 + i * 4), p.x + Math.cos(a) * dist, p.y + Math.sin(a) * dist * 0.72 + p.r * 0.15, p.r * 0.7, 'bottom', true);
    }
  }
  g.restore();
}

const FIRE_COLORS = ['#ffd23a', '#ff8a2a', '#e8321e'];

/**
 * A circle of radius `r` drawn as square pixels (like a circle in a block game), `thick` pixels wide, in the
 * current fill colour.
 */
function pixelCircle(g: CanvasRenderingContext2D, cx: number, cy: number, r: number, px: number, thick = 1): void {
  // Its squares worked out once per radius (to the unit): a burst swells through the same few dozen, three rings a frame.
  const rad = Math.round(r);
  const key = `${rad}:${px}:${thick}`;
  let cells = circleCells.get(key);
  if (!cells) {
    cells = [];
    const n = Math.ceil(rad / px) + 1;
    for (let j = -n; j <= n; j++)
      for (let i = -n; i <= n; i++) {
        const d = hyp(i * px, j * px);
        if (d <= rad + px / 2 && d > rad - px * (thick - 0.5)) cells.push(i * px - px / 2, j * px - px / 2);
      }
    if (circleCells.size > 500) circleCells.clear();
    circleCells.set(key, cells);
  }
  for (let i = 0; i < cells.length; i += 2) g.fillRect(cx + cells[i], cy + cells[i + 1], px, px);
}
const circleCells = new Map<string, number[]>();

/** Two hex colours mixed: `k` of the way from `a` to `b`. */
function mixHex(a: string, b: string, k: number): string {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return `#${x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join('')}`;
}

/** A blue-tinted copy of a sprite, for monsters chilled by Frost (made once per sprite). */
const frostCache = new KeptWeakMap<CanvasImageSource, HTMLCanvasElement>();

/** How opaque the Clarity Border (a white outline round characters and projectiles) is at each setting. */
const CLARITY_ALPHA: Record<ClarityLevel, number> = { off: 0, low: 0.3, moderate: 0.6, strong: 0.95 };

/** One frame of a monster walk sheet, centred on the origin, with the character's longer side `size` across. */
function drawSheetFrame(g: CanvasRenderingContext2D, img: CanvasImageSource, sh: MonsterSheet, row: number, col: number, size: number, outline?: { of: HTMLImageElement; alpha: number }): void {
  const [bx, by, bw, bh] = sh.box;
  const k = size / Math.max(bw, bh);
  const F = sh.frame;
  if (outline && outline.alpha > 0) {
    const a = g.globalAlpha;
    g.globalAlpha = a * outline.alpha;
    drawFrame(g, outlineOf(outline.of), F, col, row, -(bx + bw / 2) * k, -(by + bh / 2) * k, k);
    g.globalAlpha = a;
  }
  drawFrame(g, img, F, col, row, -(bx + bw / 2) * k, -(by + bh / 2) * k, k);
}

/** The rolling boulder: a grey rock from the resources pack. */
const ROCK_ICON = 'resources3/011';
/** A bow's arrow and a crossbow's (or repeater's) shorter bolt, from the weapon packs (both point up and to the right). */
const ARROW_ICON = 'weapons/043';
const BOLT_ICON = 'weapons/044';
/** A gun's round: one lead ball cut from the pack's pile of three ([x, y, w, h] in the icon). */
const SHOT_ICON = 'weapons5/053';
const SHOT_BOX: [number, number, number, number] = [12, 1, 14, 13];

/** A pack icon pointing up and to the right, drawn `size` across and turned to fly along angle `a`. */
function drawFlyingIcon(g: CanvasRenderingContext2D, img: HTMLImageElement, a: number, size: number): void {
  g.rotate(a + Math.PI / 4);
  g.imageSmoothingEnabled = false;
  g.drawImage(img, -size / 2, -size / 2, size, size);
}

/** Rock and boulder spells tint the pack's effects to stone. */
const STONE_COLOR = '#a89c86';

/** The arc sheet's first frame with the bolt itself (before it, it charges up). */
const ARC_FIRST = 4;

/** The smash sheet's first frame of its outward burst (before it, sparks gather). */
const SMASH_START = 4;


/** A gold coin, drawn once and stamped for each one flying to the Hunter. */
const coinArt = new KeptMap<'coin', HTMLCanvasElement>();
function coin(): HTMLCanvasElement {
  const kept = coinArt.get('coin');
  if (kept) return kept;
  const c = document.createElement('canvas');
  c.width = c.height = 16;
  const g = c.getContext('2d')!;
  g.fillStyle = '#ffd34d';
  g.beginPath();
  g.arc(8, 8, 8, 0, Math.PI * 2);
  g.fill();
  coinArt.set('coin', c);
  return c;
}

/** A field this crowded (monsters, or animated effects playing) skips the small touches on each kill. */
const BUSY_ENEMIES = 70;
const BUSY_ANIMS = 40;
/** Gold coins in the air at once, and let fly a second on a busy field. */
const MAX_COINS = 40;
const BUSY_COINS_PER_SEC = 12;
/** Gold and gems in the air at once, in all. */
const MAX_PICKUPS = 90;

/** Frames a second for strike effects: a quick thrust, a heavier punch. */
const STRIKE_FPS = { thrust: 36, fist: 24 };

/** The fist sheet tinted from purple to gold. */
const goldFist = (src: HTMLImageElement) => filtered(src, 'hue-rotate(125deg) saturate(0.9) brightness(1.4)');

/**
 * A strike effect turned to its attack, starting at (x, y) and running `len` along angle `a`: a spear's thrust
 * (its streak `thick` across) or Sciirj's fist (out of its portal, tinted gold).
 */
interface Strike {
  key: 'thrust' | 'fist';
  /** The thrust's damage-type colour. */
  color?: string;
  x: number;
  y: number;
  a: number;
  len: number;
  thick: number;
  t: number;
}

function drawStrike(g: CanvasRenderingContext2D, img: HTMLImageElement, st: Strike): void {
  const sh = EFFECTS[st.key];
  const f = Math.min(sh.frames - 1, Math.floor(st.t * STRIKE_FPS[st.key]));
  const [bx, by, bw, bh] = sh.box;
  g.save();
  g.translate(st.x, st.y);
  g.imageSmoothingEnabled = false;
  if (st.key === 'fist') {
    // The sheet's portal is at the top with the fist reaching down: turn "down" toward the monster, with the
    // portal on Sciirj.
    g.rotate(st.a - Math.PI / 2);
    g.globalAlpha = 0.6; // ethereal
    const k = st.len / bh;
    g.drawImage(goldFist(img), f * sh.frame, 0, sh.frame, sh.frame, -(bx + bw / 2) * k, -by * k, sh.frame * k, sh.frame * k);
    g.restore();
    return;
  }
  g.rotate(st.a);
  const kx = st.len / bw;
  const ky = st.thick / bh;
  g.drawImage(tinted(img, st.color), f * sh.frame, 0, sh.frame, sh.frame, -bx * kx, -(by + bh / 2) * ky, sh.frame * kx, sh.frame * ky);
  g.restore();
}

/** Overall trail density and particle size (on top of each type's own). */
const TRAIL_DENSITY = 2.5;
const TRAIL_SIZE = 1.7;

/** Ranged weapons' projectiles, which leave a trail (spells, fireballs, potions and blood bolts have their own looks). */
/** Is an attack aimed up the field, away from the viewer (so its effect goes behind whoever made it)? */
const aimsAway = (a: number): boolean => Math.sin(a) < -0.3;

/** How long Ba'al's sound wave lingers, fading, once it has reached its full size (seconds). */
const NOTE_RING_FADE = 0.25;

const TRAIL_KINDS = new Set<BulletKind>(['arrow', 'bolt', 'pellet', 'pistol', 'ricochet', 'dagger', 'hammer']);

/**
 * Each damage type's trail: particles a second, colours, size, how long they last, gravity (+ falls, − rises),
 * how much they scatter, how fast they rise, and square pixels or round dots. Physical leaves none.
 */
const TRAILS: Partial<Record<DamageType, { rate: number; colors: string[]; size: number; life: number; gravity: number; drift: number; rise: number; square: boolean }>> = {
  // Embers that flicker up.
  fire: { rate: 45, colors: ['#ffd34d', '#ff7a2a', '#ff4a1a'], size: 2.4, life: 0.35, gravity: -60, drift: 30, rise: 20, square: true },
  // Glittering ice crystals that hang in the air.
  frost: { rate: 35, colors: ['#ffffff', '#c8f0ff', '#8fdcff'], size: 1.8, life: 0.5, gravity: 0, drift: 14, rise: 0, square: true },
  // Drips that fall away.
  acid: { rate: 28, colors: ['#e2ff6a', '#c6f03a', '#8ab820'], size: 1.9, life: 0.45, gravity: 280, drift: 12, rise: 0, square: false },
  // Bubbles that rise.
  poison: { rate: 24, colors: ['#a8f08a', '#6fdc5a', '#3a9a3a'], size: 2.2, life: 0.55, gravity: -30, drift: 16, rise: 15, square: false },
  // Golden sparkles.
  radiant: { rate: 40, colors: ['#ffffff', '#fff4b0', '#ffe36e'], size: 1.7, life: 0.35, gravity: 0, drift: 40, rise: 0, square: true },
  // Violet motes scattering.
  arcane: { rate: 32, colors: ['#e6ccff', '#c08cff', '#8a5ad8'], size: 1.9, life: 0.45, gravity: 0, drift: 70, rise: 0, square: false },
  // Ash and dead leaves that drift down.
  decay: { rate: 26, colors: ['#8a7448', '#5a4a30', '#2e2418'], size: 2.4, life: 0.55, gravity: 110, drift: 22, rise: 0, square: true },
  // Crackling sparks that jump off it.
  lightning: { rate: 50, colors: ['#ffffff', '#d0e0ff', '#8fb4ff'], size: 1.5, life: 0.16, gravity: 0, drift: 220, rise: 0, square: true },
  // Dark-pink motes.
  void: { rate: 30, colors: ['#ff9ae8', '#ff5fd7', '#7a2a8a'], size: 2.1, life: 0.45, gravity: 0, drift: 26, rise: 0, square: false },
};

/** Physical damage's colour: its attacks keep the effects' own white. */
const PHYSICAL_COLOR = DAMAGE_TYPES.physical.color;
/** The outline round a Physical summon (an elemental one is outlined in its element's colour). */
const SUMMON_PHYSICAL_RING = '#a24dff';
/** The monster a wisp-type summon looks like, by its kind of creature. */
const SUMMON_ART: Partial<Record<SummonType, EnemyId>> = { spirit: 'wraith', undead: 'skeleton', elemental: 'frostSprite', beast: 'wolf', construct: 'puppet' };
const tints = new KeptWeakMap<object, Map<string, HTMLCanvasElement>>();

/**
 * A white effect sheet tinted toward a damage type's colour (light parts take the colour, keeping their shading
 * and transparency); Physical, or a colour it doesn't know, leaves the sheet as it is. Cached per sheet and colour.
 */
function tinted<T extends HTMLImageElement | HTMLCanvasElement>(src: T, color: string | undefined): T | HTMLCanvasElement {
  if (!color || color === PHYSICAL_COLOR || !/^#[0-9a-f]{6}$/i.test(color)) return src;
  let byColor = tints.get(src);
  if (!byColor) tints.set(src, (byColor = new Map()));
  const hit = byColor.get(color);
  if (hit) return hit;
  const w = src instanceof HTMLImageElement ? src.naturalWidth : src.width;
  const h = src instanceof HTMLImageElement ? src.naturalHeight : src.height;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const x = c.getContext('2d')!;
  x.drawImage(src, 0, 0);
  // Multiply by the colour lifted a little toward white (so it stays bright), then restore the sheet's alpha.
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16));
  x.globalCompositeOperation = 'multiply';
  x.fillStyle = `rgb(${Math.round(r + (255 - r) * 0.2)},${Math.round(g + (255 - g) * 0.2)},${Math.round(b + (255 - b) * 0.2)})`;
  x.fillRect(0, 0, w, h);
  x.globalCompositeOperation = 'destination-in';
  x.drawImage(src, 0, 0);
  byColor.set(color, c);
  return c;
}

/** A scratch canvas for drawing one sword swing at the battlefield's resolution (reused swing to swing). */
let sweepScratch: HTMLCanvasElement | null = null;
function sweepCanvas(g: CanvasRenderingContext2D, size: number): HTMLCanvasElement {
  const m = g.getTransform();
  const n = Math.max(8, Math.min(1024, Math.ceil(size * hyp(m.a, m.b))));
  if (!sweepScratch) sweepScratch = document.createElement('canvas');
  if (sweepScratch.width !== n) {
    sweepScratch.width = n;
    sweepScratch.height = n;
  }
  return sweepScratch;
}

/**
 * The swirling rim of the black hole, silver-white, without its dark core: a blade's swing is a wedge of it
 * (see the sweeps). Built once the black hole sheet has loaded.
 */
let bladeRing: HTMLCanvasElement | null = null;
whenWiped(() => (bladeRing = null));
function bladeRingOf(src: HTMLImageElement): HTMLCanvasElement {
  if (bladeRing) return bladeRing;
  const c = document.createElement('canvas');
  c.width = src.naturalWidth;
  c.height = src.naturalHeight;
  const x = c.getContext('2d')!;
  x.drawImage(src, 0, 0);
  const img = x.getImageData(0, 0, c.width, c.height);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const lum = 0.3 * d[i] + 0.55 * d[i + 1] + 0.15 * d[i + 2];
    // The dark core and its thin inner rings go; the white rim and pink swirls turn silver-white.
    if (lum < 120) d[i + 3] = 0;
    else {
      const v = Math.min(255, 150 + lum * 0.45);
      d[i] = v;
      d[i + 1] = v;
      d[i + 2] = Math.min(255, v + 12);
    }
  }
  x.putImageData(img, 0, 0);
  bladeRing = c;
  return c;
}

/** A gear pulse's opacity at its brightest (it fades in and out around that). */
const PULSE_ALPHA = 0.5;

interface Anim {
  key: EffectKey;
  x: number;
  y: number;
  size: number;
  anchor: 'center' | 'bottom';
  fps: number;
  t: number;
  /** Frame to start from (skipping a wind-up), and opacity. */
  start: number;
  alpha: number;
  /** A damage type's colour to tint it (a hammer's smash). */
  color?: string;
  /** Turned this far (radians) about its anchor point: a fire spray aimed at its target. */
  angle?: number;
  /** Moving as it plays (a phoenix rising, wind kicked back), in units a second. */
  vx?: number;
  vy?: number;
  /** Fades in and back out over its frames (a gear pulse), rather than showing at full opacity throughout. */
  fade?: boolean;
}

/**
 * One frame of a magic effect: its box's longer side `size` across, centred on (x, y), or with its bottom
 * edge there ('bottom'). `loop` wraps the frame number (projectiles, wells); otherwise it's clamped. `sizeBy`
 * sizes it by another sheet's box (the phases of one effect, so it doesn't jump between them).
 */
function drawEffectFrame(g: CanvasRenderingContext2D, img: HTMLImageElement | HTMLCanvasElement, key: EffectKey, frame: number, x: number, y: number, size: number, anchor: 'center' | 'bottom', loop = false, sizeBy: EffectKey = key): void {
  const sh = EFFECTS[key];
  const f = loop ? ((frame % sh.frames) + sh.frames) % sh.frames : Math.max(0, Math.min(sh.frames - 1, frame));
  const [bx, by, bw, bh] = EFFECTS[sizeBy].box;
  const k = size / Math.max(bw, bh);
  const dx = x - (bx + bw / 2) * k;
  const dy = anchor === 'bottom' ? y - (by + bh) * k : y - (by + bh / 2) * k;
  const smooth = g.imageSmoothingEnabled;
  g.imageSmoothingEnabled = false;
  drawFrame(g, img, sh.frame, f, 0, dx, dy, k);
  g.imageSmoothingEnabled = smooth;
}

/** A pink copy of a monster's art, for one charmed by Norm (cached per image). */
const charmCache = new KeptWeakMap<HTMLImageElement | HTMLCanvasElement, HTMLCanvasElement>();
function charmTint(img: HTMLImageElement | HTMLCanvasElement): HTMLCanvasElement {
  const hit = charmCache.get(img);
  if (hit) return hit;
  const c = document.createElement('canvas');
  c.width = img.width;
  c.height = img.height;
  const x = c.getContext('2d')!;
  x.drawImage(img, 0, 0);
  x.globalCompositeOperation = 'source-atop';
  x.fillStyle = 'rgba(255,110,200,0.55)';
  x.fillRect(0, 0, c.width, c.height);
  charmCache.set(img, c);
  return c;
}

/** A gold copy of a monster's art, for a gold monster (cached per image). */
const goldCache = new KeptWeakMap<HTMLImageElement | HTMLCanvasElement, HTMLCanvasElement>();
/** The Time Eater glowing bright red as it persists (`k` 0 to 1): a red-hot copy over it, haloed, pulsing. */
function redGlow(g: CanvasRenderingContext2D, img: HTMLImageElement, sh: MonsterSheet, row: number, col: number, size: number, k: number, time: number): void {
  const pulse = 0.85 + 0.15 * Math.sin(time * 14);
  g.save();
  g.shadowColor = '#ff2020';
  g.shadowBlur = 18 * k * pulse;
  g.globalAlpha *= k;
  drawSheetFrame(g, outlineOf(img, '#ff4a3a', 2), sh, row, col, size);
  g.shadowBlur = 0;
  g.globalAlpha *= 0.8 * pulse;
  drawSheetFrame(g, redTint(img), sh, row, col, size);
  g.restore();
}

const redCache = new KeptWeakMap<object, HTMLCanvasElement>();
function redTint(img: HTMLImageElement | HTMLCanvasElement): HTMLCanvasElement {
  const hit = redCache.get(img);
  if (hit) return hit;
  const c = document.createElement('canvas');
  c.width = img.width;
  c.height = img.height;
  const x = c.getContext('2d')!;
  x.drawImage(img, 0, 0);
  x.globalCompositeOperation = 'source-atop';
  x.fillStyle = 'rgba(255,40,30,0.75)';
  x.fillRect(0, 0, c.width, c.height);
  redCache.set(img, c);
  return c;
}

function goldTint(img: HTMLImageElement | HTMLCanvasElement): HTMLCanvasElement {
  const hit = goldCache.get(img);
  if (hit) return hit;
  const c = document.createElement('canvas');
  c.width = img.width;
  c.height = img.height;
  const x = c.getContext('2d')!;
  x.drawImage(img, 0, 0);
  x.globalCompositeOperation = 'source-atop';
  x.fillStyle = 'rgba(255,200,40,0.6)';
  x.fillRect(0, 0, c.width, c.height);
  goldCache.set(img, c);
  return c;
}

/** Glints winking on and off round a gold monster. */
/** How often (seconds) a gold monster drops a trail sparkle, and how long each lasts. */
const GOLD_TRAIL_EVERY = 0.06;
const GOLD_TRAIL_LIFE = 1.4;

/** A gold monster's glow: a big soft golden light behind it, pulsing, with a bright ring at its edge. */
function drawGoldGlow(g: CanvasRenderingContext2D, r: number, t: number): void {
  const pulse = 0.75 + 0.25 * Math.sin(t * 5);
  const R = r * 2.6;
  const grad = g.createRadialGradient(0, 0, r * 0.4, 0, 0, R);
  grad.addColorStop(0, `rgba(255,236,140,${0.7 * pulse})`);
  grad.addColorStop(0.55, `rgba(255,200,60,${0.38 * pulse})`);
  grad.addColorStop(1, 'rgba(255,190,40,0)');
  g.fillStyle = grad;
  g.beginPath();
  g.arc(0, 0, R, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = `rgba(255,240,170,${0.6 + 0.4 * pulse})`;
  g.lineWidth = 2.5;
  g.beginPath();
  g.arc(0, 0, r * (1.45 + 0.08 * pulse), 0, Math.PI * 2);
  g.stroke();
}

function drawGoldSparkle(g: CanvasRenderingContext2D, r: number, t: number): void {
  for (let i = 0; i < 7; i++) {
    const a = i * 1.7 + t * 0.6;
    const life = (t * 1.6 + i * 0.37) % 1;
    const s = Math.sin(Math.PI * life) * 4.5;
    if (s < 0.4) continue;
    const x = Math.cos(a) * r * 0.9;
    const y = Math.sin(a) * r * 0.8 - r * 0.2;
    g.fillStyle = '#fff6c8';
    g.fillRect(x - s, y - 0.75, s * 2, 1.5);
    g.fillRect(x - 0.75, y - s, 1.5, s * 2);
  }
}

function frostTint(img: HTMLImageElement | HTMLCanvasElement): HTMLCanvasElement {
  const hit = frostCache.get(img);
  if (hit) return hit;
  const c = document.createElement('canvas');
  c.width = img.width;
  c.height = img.height;
  const x = c.getContext('2d')!;
  x.drawImage(img, 0, 0);
  x.globalCompositeOperation = 'source-atop';
  x.fillStyle = 'rgba(110,190,255,0.55)';
  x.fillRect(0, 0, c.width, c.height);
  frostCache.set(img, c);
  return c;
}

/** "#rrggbb" as "r,g,b" for rgba(). */
/** The element whose colour is nearest `color` (magic on the battlefield carries its element's colour). */
const elementCache = new Map<string, DamageType>();
function elementOf(color: string): DamageType {
  const known = elementCache.get(color);
  if (known) return known;
  const [r, g, b] = hexRgb(color).split(',').map(Number);
  let best: DamageType = 'physical';
  let bestD = Infinity;
  for (const [t, d] of Object.entries(DAMAGE_TYPES) as Array<[DamageType, { color: string }]>) {
    const [r2, g2, b2] = hexRgb(d.color).split(',').map(Number);
    const dist = (r - r2) ** 2 + (g - g2) ** 2 + (b - b2) ** 2;
    if (dist < bestD) [best, bestD] = [t, dist];
  }
  elementCache.set(color, best);
  return best;
}

function hexRgb(hex: string): string {
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(',');
}

/** A sparse scatter of pixels across radius `r` (a burst's hit area, a decay aura's ground). */
function sparseCells(r: number, seed: number): Cell[] {
  let x = Math.abs(Math.floor(seed)) % 2147483646 || 1;
  const rand = () => (x = (x * 48271) % 2147483647) / 2147483647;
  const out: Cell[] = [];
  const n = Math.round((r * r) / 60);
  for (let i = 0; i < n; i++) {
    const a = rand() * Math.PI * 2;
    const d = Math.sqrt(rand()) * r;
    out.push({ x: Math.round((Math.cos(a) * d) / PIXEL) * PIXEL, y: Math.round((Math.sin(a) * d) / PIXEL) * PIXEL, s: rand() < 0.3 ? PIXEL * 2 : PIXEL, color: 0 });
  }
  return out;
}

/** Each decay aura's ground pattern, by the monster's phase (so it holds still as the monster moves). */
const auraCache = new Map<number, Cell[]>();
function auraCells(phase: number): Cell[] {
  const key = Math.round(phase * 1000);
  let cells = auraCache.get(key);
  if (!cells) {
    if (auraCache.size > 200) auraCache.clear();
    cells = sparseCells(STATUS.aura.radius, key + 1);
    auraCache.set(key, cells);
  }
  return cells;
}

/**
 * An event's picture filling `canvas` (sized by CSS): 'swarm', three of the monster huddled together near the
 * top; 'silhouette', the monster blacked out and drawn `scale` times the canvas's larger side, centred, so a big
 * one is cropped by the canvas's edges. Waits for the monster's art to load.
 */
export function drawEventBackdrop(canvas: HTMLCanvasElement, id: EnemyId, mode: 'swarm' | 'silhouette', scale = 1): void {
  redraws.set(canvas, () => drawEventBackdrop(canvas, id, mode, scale));
  backdropQueue.push({ canvas, id, mode, scale });
  if (backdropQueue.length === 1) requestAnimationFrame(drawBackdropQueue);
}

/**
 * Event tiles' backdrops, drawn a few ms' worth a frame with their sizes read together (one layout), each kept once
 * drawn: opening the Events tab redrew every one from scratch (a silhouette reads its pixels back), all in one frame.
 */
const backdropQueue: Array<{ canvas: HTMLCanvasElement; id: EnemyId; mode: 'swarm' | 'silhouette'; scale: number }> = [];
const backdrops = new KeptMap<string, HTMLCanvasElement>();
function drawBackdropQueue(): void {
  const t0 = performance.now();
  const sizes = new Map(backdropQueue.map(({ canvas }) => [canvas, [canvas.clientWidth, canvas.clientHeight] as [number, number]]));
  const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  while (backdropQueue.length && performance.now() - t0 < PORTRAIT_FRAME_MS) {
    const { canvas, id, mode, scale } = backdropQueue.shift()!;
    if (!canvas.isConnected) continue;
    const [W, H] = sizes.get(canvas) ?? [0, 0];
    const key = `${id}:${mode}:${scale}:${W}x${H}:${dpr}`;
    let art = backdrops.get(key);
    if (!art) {
      const sheetKey = MONSTER_SHEETS[id];
      const sheet = sheetKey ? monsterSheetImage(sheetKey) : null;
      const ready = sheetKey ? !!(sheet && sheet.complete && sheet.naturalWidth > 0) : !!sprite(`enemies/${id}`);
      if (!W || !H || !ready) {
        setTimeout(() => drawEventBackdrop(canvas, id, mode, scale), 200);
        continue;
      }
      art = document.createElement('canvas');
      renderBackdrop(art, W, H, dpr, id, mode, scale);
      backdrops.set(key, art);
    }
    canvas.width = art.width;
    canvas.height = art.height;
    canvas.getContext('2d')!.drawImage(art, 0, 0);
  }
  if (backdropQueue.length) requestAnimationFrame(drawBackdropQueue);
}

function renderBackdrop(canvas: HTMLCanvasElement, W: number, H: number, dpr: number, id: EnemyId, mode: 'swarm' | 'silhouette', scale: number): void {
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  const g = canvas.getContext('2d', { willReadFrequently: mode === 'silhouette' })!;
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.imageSmoothingEnabled = false;
  g.clearRect(0, 0, W, H);
  const unit = Math.round(mode === 'swarm' ? Math.min(W * 0.42, H * 0.55) : Math.max(W, H) * scale);
  const one = document.createElement('canvas');
  drawEnemyPortrait(one, id, [unit, unit]);
  if (mode === 'silhouette') {
    g.drawImage(one, (W - unit) / 2, (H - unit) / 2 + unit * 0.06, unit, unit);
    // Solid black with hard pixel edges (scaling a small sprite up softens them).
    const d = g.getImageData(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < d.data.length; i += 4) {
      d.data[i] = d.data[i + 1] = d.data[i + 2] = 0;
      d.data[i + 3] = d.data[i + 3] >= 110 ? 255 : 0;
    }
    g.putImageData(d, 0, 0);
    return;
  }
  // Three of them huddled together above the tile's name (where a minigame's item sits): two a step behind, one
  // in front, the back right one facing the other way.
  const spots: Array<[number, number, number, boolean]> = [
    [-0.2, -0.08, 0.92, false],
    [0.2, -0.1, 0.92, true],
    [0, 0.1, 1, false],
  ];
  for (const [fx, fy, s, flip] of spots) {
    const d = unit * s;
    g.save();
    g.translate(W / 2 + fx * W * 0.8, H * 0.3 + fy * H * 0.8);
    if (flip) g.scale(-1, 1);
    g.drawImage(one, -d / 2, -d / 2, d, d);
    g.restore();
  }
}
