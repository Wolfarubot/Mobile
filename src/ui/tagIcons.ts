import type { Archetype, DamageType, SummonType } from '../core/balance';
import { gearIconUrl } from '../render/sprites';

/**
 * The icons on type and feature tags: all framed ability or status icons (public/icons/<pack>/<NNN>.png), never
 * item sprites, so every tag looks alike.
 */

/** Damage types: one symbol each, all from the same set and each in its type's colours (tools/icons/elements.py). */
export const DAMAGE_TAG_ICONS: Record<DamageType, string> = {
  physical: 'custom/029',
  fire: 'custom/030',
  acid: 'custom/031',
  frost: 'custom/032',
  radiant: 'custom/033',
  poison: 'custom/034',
  arcane: 'custom/035',
  decay: 'custom/036',
  lightning: 'custom/037',
  void: 'custom/038',
};
export const SPECIAL_TAG_ICON = 'custom/039';

/** The Filter's bonuses: symbols of that same set, all in its red, no two alike. */
export const BONUS_TAG_ICONS = {
  damage: 'status5/009',
  rate: 'status5/091',
  crit: 'status2/014',
  radius: 'status2/011',
  range: 'status3/090',
  pierce: 'status3/089',
  stun: 'status5/063',
  guard: 'status1/021',
  cooldown: 'status2/005',
  critDamage: 'status1/081',
  statusChance: 'status3/062',
  duration: 'status2/004',
  abilityPower: 'status5/065',
  meleeDamage: 'status5/007',
  bowDamage: 'status5/015',
  gunDamage: 'custom/040',
  magicDamage: 'status5/029',
  gold: 'custom/041',
  drops: 'status3/093',
  flurry: 'status3/029',
  rally: 'status1/014',
  knockback: 'status4/008',
} as const;

export const SUMMON_TAG_ICONS: Record<SummonType, string> = {
  beast: 'ab-gunslinger-druid/058',
  construct: 'ab-engineer-psionic/064',
  spirit: 'ab-alchemist-shaman/079',
  undead: 'ab-paladin-dk/065',
  elemental: 'ab-geo-aero/061',
  // The other kinds of monster: the same icons as their monster-type tags.
  slime: 'ab-pyro-hydro/095',
  demon: 'ab-pyro-hydro/037',
  humanoid: 'ab-cavalier-monk/062',
  plant: 'ab-gunslinger-druid/088',
  dragon: 'ab-cavalier-monk/086',
  monstrosity: 'ab-alchemist-shaman/043',
};

export const ARCHETYPE_TAG_ICONS: Record<Archetype, string> = {
  slime: 'ab-pyro-hydro/095', // an ooze
  beast: 'ab-gunslinger-druid/061',
  undead: 'ab-paladin-dk/065',
  demon: 'ab-pyro-hydro/037',
  elemental: 'ab-geo-aero/061',
  humanoid: 'ab-cavalier-monk/062',
  plant: 'ab-gunslinger-druid/088', // a leaf (Deku the Druid's own icon is the tree)
  dragon: 'ab-cavalier-monk/086',
  construct: 'ab-engineer-psionic/064',
  monstrosity: 'ab-alchemist-shaman/043', // an eye on a tentacle
};

export const ARMOR_TAG_ICONS = { light: 'ab-cavalier-monk/059', heavy: 'ab-paladin-dk/011', robe: 'ab-rogue-warlock/076' } as const;

/** Tag icons for accessories with a role (ACC_TYPES). */
export const ACC_TAG_ICONS = {
  shield: 'ab-paladin-dk/020',
  boots: 'ab-cavalier-monk/008',
  hood: 'ab-cavalier-monk/074',
  quiver: 'ab-hunter-warrior/033',
  ammo: 'ab-hunter-warrior/057',
  gauntlet: 'ab-cavalier-monk/063',
  talisman: 'ab-cavalier-monk/097',
} as const;

export const TRINKET_TAG_ICONS = {
  belt: 'cloaks-belts/002',
  ring: 'jewelry/001',
  bracers: 'armor-knight/093',
  charm: 'jewelry/041',
  cloak: 'cloaks-belts/076',
  crown: 'armor7/067',
  amulet: 'rpg-items/313',
  helmet: 'armor-rpg/009',
  lens: 'resources1/030',
  instrument: 'instruments/038',
  potion: 'rpg-items/046',
} as const;

export const EFFECT_TAG_ICONS = {
  thorns: 'ab-gunslinger-druid/062',
  block: 'ab-hunter-warrior/085',
  evade: 'ab-cavalier-monk/071',
  pulse: 'ab-priest-bard/045',
  wave: 'ab-pyro-hydro/076',
  strike: 'ab-geo-aero/093',
  chill: 'ab-pyro-hydro/078',
  spell: 'ab-geo-aero/049',
  unique: 'ab-paladin-dk/033',
  potion: 'ab-alchemist-shaman/010',
} as const;

export const FEATURE_TAG_ICONS = { weapon: 'ab-hunter-warrior/053', tweak: 'ab-engineer-psionic/001', archetype: 'ab-hunter-warrior/046', ability: 'ab-hunter-warrior/032', finder: 'ab-pyro-hydro/097', spell: 'ab-engineer-psionic/017', builtIn: 'ab-paladin-dk/040' } as const;

/** A tag icon as an <img> (its box crops it to fill). */
export function tagIconHtml(key: string): string {
  return `<img class="ei" src="${gearIconUrl(key)}" alt="" draggable="false">`;
}
