import { plural, txt } from './textRegistry';
import { grouped } from './format';
import './gameTexts';
import { ACC_TYPES, ARCHETYPES, ARMOR_TYPES, areaDef, DAMAGE_TYPES, enemyDef, GUARDIAN_ENEMY, gearDef, homeEvent, materialDef, PRESTIGE_SPECIALS, TRINKET_TYPES, WEAPON_CLASSES, type GearStat, type GearTypeKey, type PrestigeBonus, type PrestigeFeat, type WeaponGroup } from './balance';
import { PRESTIGE_SETS } from './prestige';

const pctText = (v: number): string => `${+(v * 100).toFixed(1)}%`;
/** Item Prestige in words: a piece's feat and its bonus. */

const pluralOf = plural;
/** A count in a progress readout ("7.5 million", "12,000"). */
export const bigText = (n: number): string => (n >= 1e6 ? txt(n < 1.05e6 ? 'prestigeText.bigText.millionOne' : 'prestigeText.bigText.million', { v: Number((n / 1e6).toFixed(1)) }) : grouped(n));
/** A count with a noun after it, in a feat ("Defeat 10 million Green Slimes": Spanish "10 millones de Limos Verdes"). */
const countText = (n: number): string => (n >= 1e6 ? txt(n < 1.05e6 ? 'prestigeText.bigText.millionOneOf' : 'prestigeText.bigText.millionOf', { v: Number((n / 1e6).toFixed(1)) }) : grouped(n));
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
 * Wandering Woods with the Belt equipped"; a feat that counts whatever's worn just doesn't say "equipped").
 */
export function prestigeFeatText(f: PrestigeFeat, item: string): string {
  const it = /^the /i.test(item) ? item : `${txt('prestigeText.prestigeFeatText.the', { item })}`;
  const worn = `${txt('prestigeText.prestigeFeatText.withEquipped', { it })}`;
  switch (f.kind) {
    case 'regressions':
      return `${txt('prestigeText.prestigeFeatText.regressTimes', { count: f.count })}`;
    case 'kills': {
      const who = !f.enemies ? txt('prestigeText.words.monsters') : f.enemies.every((e) => /olem$/.test(e)) && f.enemies.length > 1 ? txt('prestigeText.words.golems') : f.enemies.map((e) => pluralOf(enemyDef(e).name)).join(` ${txt('prestigeText.words.or')} `);
      return `${txt('prestigeText.prestigeFeatText.defeatInThe', { v: countText(f.count), who, areaDef: areaDef(f.area).name, worn })}`;
    }
    case 'minigame':
      return f.measure === 'plays'
        ? `${txt('prestigeText.prestigeFeatText.playTimes', { v: gameName(f.game), v2: countText(f.count) })}`
        : f.measure === 'stars'
          ? `${txt('prestigeText.prestigeFeatText.earnStarsIn', { v: countText(f.count), v2: gameName(f.game) })}`
          : `${txt('prestigeText.prestigeFeatText.scorePointsInAll', { v: countText(f.count), v2: gameName(f.game) })}`;
    case 'golden':
      return `${txt('prestigeText.prestigeFeatText.defeatGoldMonstersIn', { v: countText(f.count), areaDef: areaDef(f.area).name, worn })}`;
    case 'untouchable':
      return `${txt('prestigeText.prestigeFeatText.winSwarmsOrGuardian', { v: countText(f.count), areaDef: areaDef(f.area).name, worn })}`;
    case 'guardian':
      return `${txt('prestigeText.prestigeFeatText.slayTheTheS', { enemyDef: enemyDef(GUARDIAN_ENEMY[f.area]).name, areaDef: areaDef(f.area).name, v: countText(f.count), worn })}`;
    case 'overkill':
      return `${txt('prestigeText.prestigeFeatText.landHitsOfA', { v: countText(f.count), mult: f.mult, worn })}`;
    case 'crowd':
      return `${txt('prestigeText.prestigeFeatText.hitOrMoreMonsters', { targets: f.targets, v: countText(f.count), worn })}`;
    case 'bane':
      return `${txt('prestigeText.prestigeFeatText.defeatMonsters', { v: countText(f.count), v2: ARCHETYPES[f.archetype].name, worn })}`;
    case 'status':
      return `${txt('prestigeText.prestigeFeatText.causeStatusEffects', { v: countText(f.count), v2: statusName(f.dtype), v3: DAMAGE_TYPES[f.dtype].name, worn })}`;
    case 'handDown':
      return `${txt('prestigeText.prestigeFeatText.defeatMonstersInThe', { v: countText(f.count), areaDef: areaDef(f.area).name, hunters: f.hunters, worn })}`;
    case 'farAfield':
      return `${txt('prestigeText.prestigeFeatText.keepOnAHunter', { it, v: countText(f.count) })}`;
    case 'set': {
      const set = PRESTIGE_SETS[f.set];
      const names = set ? set.pieces.map((p) => gearDef(p).name) : [];
      return `${txt('prestigeText.prestigeFeatText.defeatMonstersInThe2', { v: countText(f.count), areaDef: areaDef(f.area).name, name: set?.name ?? txt('prestigeText.words.set'), v2: names.join(', ') })}`;
    }
    case 'perfected':
      return `${txt('prestigeText.prestigeFeatText.takeTo5With', { it })}`;
    case 'salvage':
      return `${txt('prestigeText.prestigeFeatText.salvage', { v: countText(f.count), v2: gearTypeName(f.type) })}`;
    case 'hoard':
      return `${txt('prestigeText.prestigeFeatText.gatherAcrossEveryRun', { v: countText(f.count), materialDef: materialDef(f.material).name })}`;
    case 'ages':
      return `${txt('prestigeText.prestigeFeatText.wearItsUnboundCopy', { it, count: f.count })}`;
  }
}
/** A piece's whole feat: its parts in a list. */
export const prestigeFeatsText = (feats: PrestigeFeat[], item: string): string[] => feats.map((f) => prestigeFeatText(f, item));
const STAT_WORDS: Partial<Record<GearStat, string>> = { gold: txt('prestigeText.STAT_WORDS.gold'), crit: txt('prestigeText.STAT_WORDS.critChance'), critDamage: txt('prestigeText.STAT_WORDS.critDamage'), rate: txt('prestigeText.STAT_WORDS.attackSpeed'), radius: txt('prestigeText.STAT_WORDS.areaSize'), damage: txt('prestigeText.STAT_WORDS.damage'), abilityPower: txt('prestigeText.STAT_WORDS.abilityPower'), duration: txt('prestigeText.STAT_WORDS.effectDuration'), cooldown: txt('prestigeText.STAT_WORDS.cooldownSpeed'), knockback: txt('prestigeText.STAT_WORDS.knockback'), statusChance: txt('prestigeText.STAT_WORDS.statusEffectChance'), meleeDamage: txt('prestigeText.STAT_WORDS.meleeDamage'), bowDamage: txt('prestigeText.STAT_WORDS.bowAndCrossbowDamage'), gunDamage: txt('prestigeText.STAT_WORDS.gunDamage'), magicDamage: txt('prestigeText.STAT_WORDS.magicDamage') };
const GROUP_WORDS: Record<WeaponGroup, string> = { bow: txt('prestigeText.GROUP_WORDS.bowsAndCrossbows'), gun: txt('prestigeText.GROUP_WORDS.guns'), melee: txt('prestigeText.GROUP_WORDS.meleeWeapons'), magic: txt('prestigeText.GROUP_WORDS.magicWeapons') };
/** A piece's Prestige bonus ("Swords deal +3.3% damage"). */
export function prestigeBonusText(b: PrestigeBonus): string {
  if (b.kind === 'damage') return `${txt('prestigeText.prestigeBonusText.dealDamage', { v: pluralOf(WEAPON_CLASSES[b.cls].name), v2: pctText(b.v) })}`;
  if (b.kind === 'special') return PRESTIGE_SPECIALS[b.id].replace('{v}', pctText(b.v));
  if (b.kind === 'typeStats') {
    const name = b.armor ? txt('prestigeText.GROUP_WORDS.armorPieces', { v: ARMOR_TYPES[b.armor].name }) : b.acc ? pluralOf(ACC_TYPES[b.acc].name) : pluralOf(TRINKET_TYPES[b.trinket!].name);
    return `${txt('prestigeText.prestigeBonusText.giveMoreOfTheir', { v: name.replace(/ies$/, 'ies').replace(/sses$/, 'sses'), v2: pctText(b.v) })}`;
  }
  const what =
    b.stats.length === 2 && b.stats.includes('bowDamage') ? '+' + pctText(b.v) + txt('prestigeText.prestigeBonusText.rangedDamage')
    : b.stats[0] === 'stun' ? `${txt('prestigeText.prestigeBonusText.stunTime', { v: pctText(b.v) })}`
    : b.stats[0] === 'range' ? `${txt('prestigeText.prestigeBonusText.range', { v: Math.round(b.v) })}`
    : `+${pctText(b.v)} ${STAT_WORDS[b.stats[0]] ?? b.stats[0]}`;
  const scope = b.cls ? ` ${txt('prestigeText.prestigeBonusText.with', { v: pluralOf(WEAPON_CLASSES[b.cls].name).toLowerCase() })}` : b.group ? ` ${txt('prestigeText.prestigeBonusText.with', { v: GROUP_WORDS[b.group] })}` : b.armor ? ` ${txt('prestigeText.prestigeBonusText.in', { v: ARMOR_TYPES[b.armor].name.toLowerCase() })}` : '';
  return b.cls || b.group || b.armor ? `${what[0].toUpperCase()}${what.slice(1)}${scope}` : `${txt('prestigeText.prestigeBonusText.allHunters', { what })}`;
}
