import { ACC_TYPES, ARCHETYPES, ARMOR_TYPES, areaDef, DAMAGE_TYPES, enemyDef, GUARDIAN_ENEMY, gearDef, homeEvent, materialDef, PRESTIGE_SPECIALS, TRINKET_TYPES, WEAPON_CLASSES, type GearStat, type GearTypeKey, type PrestigeBonus, type PrestigeFeat, type WeaponGroup } from './balance';
import { PRESTIGE_SETS } from './prestige';

const pctText = (v: number): string => `${+(v * 100).toFixed(1)}%`;
/** Item Prestige in words: a piece's feat and its bonus. */

/** A name in the plural, for feats and bonuses ("Green Slimes", "Succubi", "Staves" aside). */
function pluralOf(name: string): string {
  if (name === 'Staff') return 'Staves';
  if (/s$/.test(name) && !/us$/.test(name)) return name; // already plural: Boots, Bracers, Gauntlets
  if (name.endsWith('us')) return `${name.slice(0, -2)}i`;
  if (name.endsWith('f')) return `${name.slice(0, -1)}ves`;
  if (/[^aeiou]y$/.test(name)) return `${name.slice(0, -1)}ies`;
  if (/(ch|sh|x)$/.test(name)) return `${name}es`;
  return `${name}s`;
}
export const bigText = (n: number): string => (n >= 1e6 ? `${Number((n / 1e6).toFixed(1))} million` : Math.round(n).toLocaleString('en-US'));
/** A type of gear in the plural ("Rings", "Light armor pieces"). */
export function gearTypeName(t: GearTypeKey): string {
  if (t in WEAPON_CLASSES) return pluralOf(WEAPON_CLASSES[t as keyof typeof WEAPON_CLASSES].name);
  if (t in ARMOR_TYPES) return `${ARMOR_TYPES[t as keyof typeof ARMOR_TYPES].name} pieces`;
  if (t in ACC_TYPES) return pluralOf(ACC_TYPES[t as keyof typeof ACC_TYPES].name);
  if (t in TRINKET_TYPES) return pluralOf(TRINKET_TYPES[t as keyof typeof TRINKET_TYPES].name);
  return 'pieces';
}
/** A status effect's name, from its damage type ("burns", "chills"). */
const statusName = (t: keyof typeof DAMAGE_TYPES): string => (DAMAGE_TYPES[t].effect?.split(':')[0] ?? `${DAMAGE_TYPES[t].name} effects`).toLowerCase();
/** A minigame's name, with its Hunter's ("Galladair's Hunting Practice"). */
const gameName = (mg: Parameters<typeof homeEvent>[0]): string => homeEvent(mg).name;
/**
 * One part of a piece's feat, naming the piece and saying whether it must be worn ("Defeat 7.5 million Goblins in the
 * Wandering Woods with the Belt equipped"; "Play Galladair's Hunting Practice 40 times (any play counts, worn or not)").
 */
export function prestigeFeatText(f: PrestigeFeat, item: string): string {
  const it = /^the /i.test(item) ? item : `the ${item}`;
  const worn = `with ${it} equipped`;
  const free = `(${it} needn't be worn)`;
  const freeAnd = (note: string): string => `(${note}; ${it} needn't be worn)`;
  switch (f.kind) {
    case 'regressions':
      return `Regress ${f.count} times while Item Prestige is open ${free}`;
    case 'kills': {
      const who = !f.enemies ? 'monsters' : f.enemies.every((e) => /olem$/.test(e)) && f.enemies.length > 1 ? 'golems' : f.enemies.map((e) => pluralOf(enemyDef(e).name)).join(' or ');
      return `Defeat ${bigText(f.count)} ${who} in the ${areaDef(f.area).name} ${worn}`;
    }
    case 'minigame':
      return f.measure === 'plays'
        ? `Play ${gameName(f.game)} ${bigText(f.count)} times ${freeAnd('any play counts')}`
        : f.measure === 'stars'
          ? `Earn ${bigText(f.count)} stars in ${gameName(f.game)} ${freeAnd('an Expert play earns up to 5')}`
          : `Score ${bigText(f.count)} points in all in ${gameName(f.game)} ${free}`;
    case 'golden':
      return `Defeat ${bigText(f.count)} gold monsters in the ${areaDef(f.area).name} ${worn}`;
    case 'untouchable':
      return `Win ${bigText(f.count)} swarms or Guardian fights in the ${areaDef(f.area).name} without being stunned, ${worn}`;
    case 'guardian':
      return `Slay the ${enemyDef(GUARDIAN_ENEMY[f.area]).name}, the ${areaDef(f.area).name}'s Guardian, ${bigText(f.count)} times ${worn} (each Hunter wearing one in the fight counts)`;
    case 'overkill':
      return `Land ${bigText(f.count)} hits of ${f.mult}× a monster's health or more ${worn}`;
    case 'crowd':
      return `Hit ${f.targets} or more monsters with one attack ${bigText(f.count)} times ${worn}`;
    case 'bane':
      return `Defeat ${bigText(f.count)} ${ARCHETYPES[f.archetype].name} monsters ${worn}`;
    case 'status':
      return `Cause ${bigText(f.count)} ${statusName(f.dtype)} (${DAMAGE_TYPES[f.dtype].name} status effects) ${worn}`;
    case 'handDown':
      return `Defeat ${bigText(f.count)} monsters in the ${areaDef(f.area).name} on each of ${f.hunters} different Hunters ${worn}`;
    case 'farAfield':
      return `Keep ${it} on a Hunter stationed away from you for ${bigText(f.count)} hours in all`;
    case 'set': {
      const set = PRESTIGE_SETS[f.set];
      const names = set ? set.pieces.map((p) => gearDef(p).name) : [];
      return `Defeat ${bigText(f.count)} monsters in the ${areaDef(f.area).name} with the whole ${set?.name ?? 'set'} (${names.join(', ')}) equipped on one Hunter`;
    }
    case 'perfected':
      return `Take ${it} to 5★ with a perfect modifier in every slot`;
    case 'salvage':
      return `Salvage ${bigText(f.count)} ${gearTypeName(f.type)}, by hand or automatically ${free}`;
    case 'hoard':
      return `Gather ${bigText(f.count)} ${materialDef(f.material).name} ${freeAnd('from when Item Prestige opens, across every run')}`;
    case 'ages':
      return `Wear ${it} (its Unbound copy) through ${f.count} Regressions`;
  }
}
/** A piece's whole feat: its parts in a list. */
export const prestigeFeatsText = (feats: PrestigeFeat[], item: string): string[] => feats.map((f) => prestigeFeatText(f, item));
const STAT_WORDS: Partial<Record<GearStat, string>> = { gold: 'gold', crit: 'crit chance', critDamage: 'crit damage', rate: 'attack speed', radius: 'area size', damage: 'damage', abilityPower: 'ability power', duration: 'effect duration', cooldown: 'cooldown speed', knockback: 'knockback', statusChance: 'status effect chance', meleeDamage: 'melee damage', bowDamage: 'bow and crossbow damage', gunDamage: 'gun damage', magicDamage: 'magic damage' };
const GROUP_WORDS: Record<WeaponGroup, string> = { bow: 'bows and crossbows', gun: 'guns', melee: 'melee weapons', magic: 'magic weapons' };
/** A piece's Prestige bonus ("Swords deal +3.3% damage"). */
export function prestigeBonusText(b: PrestigeBonus): string {
  if (b.kind === 'damage') return `${pluralOf(WEAPON_CLASSES[b.cls].name)} deal +${pctText(b.v)} damage`;
  if (b.kind === 'special') return PRESTIGE_SPECIALS[b.id].replace('{v}', pctText(b.v));
  if (b.kind === 'typeStats') {
    const name = b.armor ? `${ARMOR_TYPES[b.armor].name} pieces` : b.acc ? pluralOf(ACC_TYPES[b.acc].name) : pluralOf(TRINKET_TYPES[b.trinket!].name);
    return `${name.replace(/ies$/, 'ies').replace(/sses$/, 'sses')} give +${pctText(b.v)} more of their stats`;
  }
  const what =
    b.stats.length === 2 && b.stats.includes('bowDamage') ? '+' + pctText(b.v) + ' ranged damage'
    : b.stats[0] === 'stun' ? `−${pctText(b.v)} stun time`
    : b.stats[0] === 'range' ? `+${Math.round(b.v)} range`
    : `+${pctText(b.v)} ${STAT_WORDS[b.stats[0]] ?? b.stats[0]}`;
  const scope = b.cls ? ` with ${pluralOf(WEAPON_CLASSES[b.cls].name).toLowerCase()}` : b.group ? ` with ${GROUP_WORDS[b.group]}` : b.armor ? ` in ${ARMOR_TYPES[b.armor].name.toLowerCase()}` : '';
  return b.cls || b.group || b.armor ? `${what[0].toUpperCase()}${what.slice(1)}${scope}` : `All Hunters: ${what}`;
}
