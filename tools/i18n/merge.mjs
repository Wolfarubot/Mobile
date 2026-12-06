// Puts translations into a language pack: node tools/i18n/merge.mjs <lang> <texts.json> <translations.json>...
// Each translations file maps English text to its translation ({ "Close": "Cerrar" }), or a single key to its own
// ({ "key:app.draw.max": "Máx." }) where one English line needs different words in different places. Every key
// whose English matches gets the translation, stamped with that English's hash. A translation that drops or adds a
// {placeholder} or **bold** mark is refused.
import { readFileSync } from 'node:fs';
import { marks, readPack, readTable, textHash, writePack } from './common.mjs';

const [lang, tableFile, ...files] = process.argv.slice(2);
const table = readTable(tableFile);
const pack = readPack(lang);
const byEnglish = new Map();
const byKey = new Map();
for (const f of files) {
  for (const [k, v] of Object.entries(JSON.parse(readFileSync(f, 'utf8')))) {
    if (k.startsWith('key:')) byKey.set(k.slice(4), v);
    else byEnglish.set(k, v);
  }
}
let set = 0;
const bad = [];
for (const e of table) {
  const t = byKey.get(e.key) ?? byEnglish.get(e.base);
  if (t === undefined) continue;
  if (marks(t) !== marks(e.base)) {
    bad.push(`${e.key}: ${JSON.stringify(e.base)} → ${JSON.stringify(t)}`);
    continue;
  }
  pack[e.key] = [textHash(e.base), t];
  set++;
}
// Drop lines the game no longer has.
const keys = new Set(table.map((e) => e.key));
let dropped = 0;
for (const k of Object.keys(pack)) if (!keys.has(k)) (delete pack[k], dropped++);
writePack(lang, pack);
const unused = [...byEnglish.keys()].filter((en) => !table.some((e) => e.base === en));
console.log(`${set} keys translated, ${dropped} dropped, ${Object.keys(pack).length} in the ${lang} pack`);
if (unused.length) console.log(`${unused.length} translations match no line, e.g. ${JSON.stringify(unused.slice(0, 3))}`);
if (bad.length) {
  console.log(`${bad.length} refused (placeholders or bold changed):\n${bad.slice(0, 20).join('\n')}`);
  process.exitCode = 1;
}
