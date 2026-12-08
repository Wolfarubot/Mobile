/**
 * The game's language. English is the game's own text (the text table, textRegistry.ts); any other language is a
 * pack, src/i18n/<id>.json, mapping a line's key to [a hash of the English it was translated from, the translation].
 * A line whose English has changed since (its hash no longer matches) shows the new English until it's translated
 * again, so a translation never says something the game no longer does.
 *
 * The chosen language is kept on this device (not in the save, so it applies before the save loads) and loaded
 * before anything registers its text (main.ts starts the game once startLanguage is done). Changing it reloads.
 */
export interface LanguageDef {
  id: string;
  /** Its name in its own language, as the Language setting lists it. */
  name: string;
  /** The language's code for <html lang> and number formatting. */
  locale: string;
  /** Picked by itself for a device in this language (once its translation is complete enough to). */
  auto?: boolean;
}

export const LANGUAGES: LanguageDef[] = [
  { id: 'en', name: 'English', locale: 'en-US', auto: true },
  { id: 'es', name: 'Español', locale: 'es', auto: true },
  { id: 'fr', name: 'Français', locale: 'fr', auto: true },
  { id: 'de', name: 'Deutsch', locale: 'de', auto: true },
  { id: 'pt', name: 'Português (Brasil)', locale: 'pt-BR', auto: true },
  { id: 'it', name: 'Italiano', locale: 'it', auto: true },
  { id: 'tr', name: 'Türkçe', locale: 'tr', auto: true },
  { id: 'id', name: 'Bahasa Indonesia', locale: 'id', auto: true },
  { id: 'ja', name: '日本語', locale: 'ja', auto: true },
  { id: 'ko', name: '한국어', locale: 'ko', auto: true },
  { id: 'zh', name: '简体中文', locale: 'zh-CN', auto: true },
  { id: 'zht', name: '繁體中文', locale: 'zh-TW', auto: true },
  { id: 'ru', name: 'Русский', locale: 'ru', auto: true },
  { id: 'pl', name: 'Polski', locale: 'pl', auto: true },
  { id: 'vi', name: 'Tiếng Việt', locale: 'vi', auto: true },
  { id: 'th', name: 'ไทย', locale: 'th', auto: true },
];

const KEY = 'pocket-hunter-lang';
type Pack = Record<string, [hash: string, text: string]>;
let pack: Pack | null = null;
let current = 'en';

export const language = (): LanguageDef => LANGUAGES.find((l) => l.id === current) ?? LANGUAGES[0];

/** The language to play in: the one chosen here before, else the device's own if it's one that picks itself, else English. */
function chosen(): string {
  try {
    const v = localStorage.getItem(KEY);
    if (v && LANGUAGES.some((l) => l.id === v)) return v;
  } catch {
    // No storage (a private window): the device's language, or English.
  }
  const device = (typeof navigator !== 'undefined' ? navigator.language : '').toLowerCase().split('-')[0];
  // Older Android reports Indonesian by its retired code "in".
  if (device === 'in') return LANGUAGES.find((l) => l.id === 'id' && l.auto) ? 'id' : 'en';
  // Chinese comes in two scripts: Traditional for Taiwan, Hong Kong and Macau (or a device set to Hant), else Simplified.
  if (device === 'zh' && /hant|-tw|-hk|-mo/.test(navigator.language.toLowerCase()))
    return LANGUAGES.find((l) => l.id === 'zht' && l.auto) ? 'zht' : 'en';
  return LANGUAGES.find((l) => l.id === device && l.auto)?.id ?? 'en';
}

/** Chooses a language for next time (the caller reloads the game to switch to it). */
export function chooseLanguage(id: string): void {
  try {
    localStorage.setItem(KEY, id);
  } catch {
    // Not kept: it applies until the game restarts.
  }
}

const PACKS = import.meta.glob<{ default: Pack }>('../i18n/*.json');

/** Loads the chosen language's pack (before the game starts). */
export async function startLanguage(): Promise<void> {
  current = chosen();
  if (typeof document !== 'undefined') document.documentElement.lang = language().locale;
  if (current === 'en') return;
  try {
    pack = (await PACKS[`../i18n/${current}.json`]?.())?.default ?? null;
  } catch {
    pack = null;
  }
}

/** A short hash of a line's English: FNV-1a over its UTF-16 units, in base 36 (tools/i18n uses the same). */
export function textHash(s: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(36);
}

/** A line's translation in the language in use, if it has one for this English. */
export function packText(key: string, english: string): string | undefined {
  const e = pack?.[key];
  return e && e[0] === textHash(english) ? e[1] : undefined;
}
