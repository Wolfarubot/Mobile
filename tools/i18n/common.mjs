// Shared by the translation tools: the text table's dump, the language packs, and the hash a pack keys its English by.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

/** The same hash as src/core/lang.ts textHash (FNV-1a over UTF-16 units, base 36). */
export function textHash(s) {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(36);
}

/** Every line of the text table: [{ key, base, ... }] (tools/text/dump.mjs writes it: { entries }). */
export function readTable(file) {
  const j = JSON.parse(readFileSync(file, 'utf8'));
  return Array.isArray(j) ? j : j.entries;
}

export const packFile = (lang) => new URL(`../../src/i18n/${lang}.json`, import.meta.url);
export const readPack = (lang) => (existsSync(packFile(lang)) ? JSON.parse(readFileSync(packFile(lang), 'utf8')) : {});
export function writePack(lang, pack) {
  const sorted = Object.fromEntries(Object.entries(pack).sort(([a], [b]) => a.localeCompare(b)));
  writeFileSync(packFile(lang), JSON.stringify(sorted, null, 0).replace(/\],"/g, '],\n"').replace(/^\{/, '{\n') .replace(/\}$/, '\n}') + '\n');
}

/** The {placeholders} and **bold** marks a line has, to check a translation kept them. */
export const marks = (s) => [...(s.match(/\{\w+\}/g) ?? [])].filter((m) => m !== "{s}" && m !== "{a}").sort().join(' ') + ` |bold:${(s.match(/\*\*/g) ?? []).length} |paras:${(s.match(/\n\s*\n/g) ?? []).length > 0}`;
