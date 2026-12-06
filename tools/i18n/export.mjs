// The lines a language still needs (new, or English changed since it was translated), each English once with the
// keys it's used under: node tools/i18n/export.mjs <lang> <texts.json> <out.json> [keyPrefixRegex]
// texts.json is the text table's dump (node tools/text/dump.mjs texts.json, with the dev server running).
import { writeFileSync } from 'node:fs';
import { readPack, readTable, textHash } from './common.mjs';

const [lang, tableFile, out, prefix] = process.argv.slice(2);
const pack = readPack(lang);
const re = prefix ? new RegExp(prefix) : null;
const todo = new Map();
for (const e of readTable(tableFile)) {
  if (re && !re.test(e.key)) continue;
  if (!/[A-Za-z]/.test(e.base)) continue; // numbers and symbols only: nothing to translate
  const have = pack[e.key];
  if (have && have[0] === textHash(e.base)) continue;
  if (!todo.has(e.base)) todo.set(e.base, { en: e.base, keys: [], section: e.section, vars: e.vars });
  todo.get(e.base).keys.push(e.key);
}
writeFileSync(out, JSON.stringify([...todo.values()], null, 1));
console.log(`${todo.size} lines to translate (${[...todo.values()].reduce((a, t) => a + t.keys.length, 0)} keys) → ${out}`);
