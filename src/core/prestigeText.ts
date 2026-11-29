import { ACC_TYPES, ARMOR_TYPES, areaDef, enemyDef, PRESTIGE_SPECIALS, TRINKET_TYPES, WEAPON_CLASSES, type GearStat, type PrestigeBonus, type PrestigeGoal, type WeaponGroup } from './balance';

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
/** A piece's feat, naming the piece ("Defeat 7.5 million Goblins in the Wandering Woods with the Belt equipped"). */
export function prestigeGoalText(goal: PrestigeGoal, item: string): string {
  if ('regressions' in goal) return `Regress ${goal.regressions} times while Item Prestige is open`;
  const who = !goal.enemies ? 'monsters' : goal.enemies.every((e) => /olem$/.test(e)) && goal.enemies.length > 1 ? 'golems' : goal.enemies.map((e) => pluralOf(enemyDef(e).name)).join(' or ');
  return `Defeat ${bigText(goal.count)} ${who} in the ${areaDef(goal.area).name} with ${/^the /i.test(item) ? '' : 'the '}${item} equipped`;
}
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
