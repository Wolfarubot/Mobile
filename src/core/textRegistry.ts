import { packText } from './lang';
import { TEXT_OVERRIDES } from './textOverrides';

/**
 * Every line of text the Text editor can change that no other editor covers: the popups, toasts, tutorials and
 * tooltips (registered by src/ui/texts.ts), and the names and descriptions in the game's data (areas, monsters,
 * Hunters, materials, events...). Each has a key; an edit from the editor (TEXT_OVERRIDES) replaces its text.
 *
 * Written text (popups, toasts, tutorials) is marked up lightly: **bold**, a blank line starts a new paragraph, and
 * {name} is filled in by the game (each line lists the ones it gets; {s} makes a plural: "piece{s}"). Names and descriptions in the data are plain.
 */
export interface TextEntry {
  key: string;
  /** The editor's sidebar group ("Popups", "Monsters"), the page it's on, and the field's label there. */
  group: string;
  section: string;
  label: string;
  /** The game's own text, and the text in use (the edit, if there is one). */
  base: string;
  text: string;
  /** Placeholders it's given: name → what it is. */
  vars?: Record<string, string>;
  /** A note on where it shows. */
  note?: string;
  /** Plain: shown as is (names, data); otherwise marked up. */
  plain?: boolean;
}

export const TEXT_REGISTRY = new Map<string, TextEntry>();

/**
 * Dev check for text that skips this table: with `?pseudo` in the address (dev builds only), every line from it is
 * accented and bracketed ("[Ŕéćŕüít]"), so any plain English left on screen is written straight into the code.
 */
const PSEUDO = import.meta.env.DEV && typeof location !== 'undefined' && /[?&]pseudo\b/.test(location.search);
const ACCENT: Record<string, string> = { a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ü', c: 'ć', n: 'ñ', r: 'ŕ', s: 'š', A: 'Á', E: 'É', I: 'Í', O: 'Ó', U: 'Ü', C: 'Ć', N: 'Ñ', R: 'Ŕ', S: 'Š' };
/** The pseudo-text form of a line: letters outside {placeholders} and markup accented, the whole bracketed. */
export function pseudo(text: string): string {
  if (!text.trim()) return text;
  return `[${text.replace(/(\{\w+\}|<[^>]*>|&\w+;)|[A-Za-z]/g, (m, keep: string | undefined) => keep ?? ACCENT[m] ?? m)}]`;
}
const live = (key: string, base: string): string => {
  const text = packText(key, base) ?? TEXT_OVERRIDES[key] ?? base;
  return PSEUDO ? pseudo(text) : text;
};

/** Registers a line and returns the text in use. */
export function registerText(e: Omit<TextEntry, 'text'>): string {
  const text = live(e.key, e.base);
  TEXT_REGISTRY.set(e.key, { ...e, text });
  return text;
}

/**
 * Makes some string fields of a list of data objects editable: each `prefix.id.field` key is registered and its
 * edit, if any, written onto the object. `fields` maps a field name to its label; a field may be a path into an
 * array ("names.0"). Objects with a field missing (or not a string) skip it.
 */
export function editableData<T extends object>(group: string, prefix: string, entries: Array<[string, T, string]>, fields: Record<string, string>): void {
  for (const [id, obj, section] of entries) {
    for (const [path, label] of Object.entries(fields)) {
      const parts = path.split('.');
      let holder: Record<string, unknown> = obj as Record<string, unknown>;
      for (const p of parts.slice(0, -1)) holder = (holder?.[p] ?? null) as Record<string, unknown>;
      const last = parts[parts.length - 1];
      const base = holder?.[last];
      if (typeof base !== 'string') continue;
      holder[last] = registerText({ key: `${prefix}.${id}.${path}`, group, section, label, base, plain: true });
    }
  }
}

/** Objects editableTree has been through: one shared between two tables is registered once, under the first. */
const TREE_SEEN = new WeakSet<object>();

/**
 * As editableData, for nested data: walks `root` (records, arrays, objects; an array item with an `id` is keyed by
 * it, others by position) and registers every string under one of `fields` (field name → label) as
 * `prefix.<path>.<field>`, writing its edit back. `section` names the editor page from the path's first step.
 */
export function editableTree(group: string, prefix: string, root: unknown, fields: Record<string, string>, section: (top: string) => string = () => group): void {
  const walk = (node: unknown, path: string[]): void => {
    if (!node || typeof node !== 'object' || TREE_SEEN.has(node)) return;
    TREE_SEEN.add(node);
    const entries: Array<[string, unknown]> = Array.isArray(node)
      ? node.map((v, i) => [typeof (v as { id?: unknown })?.id === 'string' ? (v as { id: string }).id : String(i), v])
      : Object.entries(node);
    for (const [k, v] of entries) {
      if (typeof v === 'string') {
        if (Array.isArray(node) || !(k in fields)) continue;
        (node as Record<string, unknown>)[k] = registerText({ key: [prefix,...path, k].join('.'), group, section: section(path[0] ?? ''), label: fields[k], base: v, plain: true });
      } else walk(v, [...path, k]);
    }
  };
  walk(root, []);
}

/** Registers each string value of a flat record (`prefix.<key>`) and writes its edit back. */
export function editableRecord(group: string, prefix: string, section: string, rec: Record<string, string>, label = 'Text'): void {
  for (const [k, v] of Object.entries(rec)) rec[k] = registerText({ key: `${prefix}.${k}`, group, section, label, base: v, plain: true });
}

/** The English plural of a name ("Green Slimes", "Staves", "Succubi"), when no plural is registered for it. */
export function englishPlural(name: string): string {
  if (/s$/.test(name) && !/us$/.test(name)) return name; // already plural: Boots, Bracers, Gauntlets
  if (name.endsWith('us')) return `${name.slice(0, -2)}i`;
  if (name.endsWith('ff')) return `${name.slice(0, -2)}ves`;
  if (name.endsWith('f')) return `${name.slice(0, -1)}ves`;
  if (/[^aeiou]y$/.test(name)) return `${name.slice(0, -1)}ies`;
  if (/(ch|sh|x)$/.test(name)) return `${name}es`;
  return `${name}s`;
}

/** Each registered name (the text in use) → the key of its plural. */
const PLURALS = new Map<string, string>();

/**
 * Gives every registered name whose key matches `keys` a plural of its own (`plural.<its key>`, the English rule's
 * to start with), so a language can say "Green Slimes" its own way. Call once the names are registered.
 */
export function registerPlurals(group: string, keys: RegExp): void {
  for (const e of [...TEXT_REGISTRY.values()]) {
    if (!keys.test(e.key) || e.key.startsWith('plural.')) continue;
    const key = `plural.${e.key}`;
    registerText({ key, group, section: e.section, label: `${e.label} (plural)`, base: englishPlural(e.base), plain: true });
    PLURALS.set(e.text, key);
  }
}

/** A name in the plural: its registered plural, or the English rule for a name with none. */
export function plural(name: string): string {
  const key = PLURALS.get(name);
  return key ? txt(key) : englishPlural(name);
}

/** A registered line with its placeholders filled in and its markup turned to HTML (inline: no paragraphs). */
export function tx(key: string, vars: Record<string, unknown> = {}): string {
  const e = TEXT_REGISTRY.get(key);
  const text = e ? e.text : key;
  return markup(fill(text, vars), false);
}

/** As tx, as paragraphs: a blank line starts a new <p>. */
export function txp(key: string, vars: Record<string, unknown> = {}): string {
  const e = TEXT_REGISTRY.get(key);
  const text = e ? e.text : key;
  return markup(fill(text, vars), true);
}

/** As tx, with no markup at all, for plain text (toasts, tooltips, labels): only the placeholders filled in. */
export function txt(key: string, vars: Record<string, unknown> = {}): string {
  const e = TEXT_REGISTRY.get(key);
  return fill(e ? e.text : key, vars).replace(/\*\*(.+?)\*\*/g, '$1');
}

/** Fills in {placeholders}. {s} is "s" unless {n} is 1 (for "piece{s}"), when the game doesn't give its own. */
function fill(text: string, vars: Record<string, unknown>): string {
  if ('n' in vars && !('s' in vars)) vars = { ...vars, s: Number(String(vars.n).replace(/,/g, '')) === 1 ? '' : 's' };
  return text.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? localNumber(vars[k]) : m));
}

let DECIMAL_MARK = '.';
/** Sets the decimal mark the filled-in numbers use (format.ts, from the language's "Decimal mark"). */
export function setDecimalMark(mark: string): void {
  DECIMAL_MARK = mark;
}
/** A filled-in value as text, its decimals in the language's mark ("73.5%" → "73,5%"); HTML is left alone. */
export function localNumber(v: unknown): string {
  const s = String(v);
  if (DECIMAL_MARK === '.' || (typeof v !== 'number' && /[<=]/.test(s))) return s;
  // A dot before one or two digits is a decimal ("73.5", "1.32"); before three it groups thousands ("10.000").
  return s.replace(/(\d)\.(\d{1,2})(?!\d)/g, `$1${DECIMAL_MARK}$2`);
}

function markup(text: string, paras: boolean): string {
  const inline = (s: string) => s.replace(/\*\*(.+?)\*\*/gs, '<b>$1</b>').replace(/\n/g, '<br>');
  if (!paras) return inline(text.trim());
  return text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p>${inline(p)}</p>`)
    .join('');
}

/** Old HTML text (<p>, <b>, <br>) as the editor's markup, for text written before the editor. */
export function fromHtml(html: string): string {
  return html
    .replace(/<\/p>\s*<p[^>]*>/g, '\n\n')
    .replace(/<\/?p[^>]*>/g, '')
    .replace(/<br\s*\/?>/g, '\n')
    .replace(/<\/?b>/g, '**')
    .trim();
}
