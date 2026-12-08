import { editableTree } from '../core/textRegistry';
// Fonts the player can choose in Settings. All are bundled (see boot.ts), so they work offline.
import '@fontsource/vt323/400.css';
import '@fontsource/jersey-10/400.css';
import '@fontsource/nunito/400.css';
import '@fontsource/nunito/800.css';
import '@fontsource/press-start-2p/400.css';
import jpUrl from '@fontsource/fusion-pixel-12px-proportional-jp/files/fusion-pixel-12px-proportional-jp-latin-400-normal.woff2?url';
import scUrl from '@fontsource/fusion-pixel-12px-proportional-sc/files/fusion-pixel-12px-proportional-sc-latin-400-normal.woff2?url';
import tcUrl from '@fontsource/fusion-pixel-12px-proportional-tc/files/fusion-pixel-12px-proportional-tc-latin-400-normal.woff2?url';
import { language } from '../core/lang';
import { CJK } from '../render/fx';
import { setCanvasFont } from '../render/fx';

// Fusion Pixel 12px (SIL Open Font License): a pixel font for Japanese, Chinese and Korean, kana, kanji and hangul.
// It also fills in Cyrillic for Russian, for the fonts below that have none of their own (VT323, Jersey 10).
// It has one weight, declared for all of them so bold text isn't smeared into a fake bold. It only covers those scripts (unicode-range), so every font below keeps its own Latin letters and digits and this
// fills in the rest. The whole font is bundled, so new texts never fall back to a system font.
// Simplified Chinese draws its characters in their mainland shapes (the SC build), Traditional Chinese in Taiwan's
// (the TC build); every other language uses the
// Japanese build, which also has all of hangul. The language is chosen before this loads, and only one file is fetched.
if (typeof document !== 'undefined') {
  const id = language().id;
  const cjkUrl = id === 'zh' ? scUrl : id === 'zht' ? tcUrl : jpUrl;
  const face = document.createElement('style');
  face.textContent = `@font-face{font-family:'Pocket CJK';font-style:normal;font-weight:100 900;font-display:swap;src:url(${cjkUrl}) format('woff2');unicode-range:U+0400-04FF,U+1100-11FF,U+2E80-2FDF,U+3000-30FF,U+3130-318F,U+31F0-31FF,U+3400-4DBF,U+4E00-9FFF,U+AC00-D7AF,U+F900-FAFF,U+FE30-FE4F,U+FF00-FFEF;}`;
  document.head.append(face);
}

export interface FontDef {
  id: string;
  name: string;
  /** CSS font-family list. */
  family: string;
  /** Its x-height as a share of the font size (measured). Everything is drawn at Pixel's (what the UI was sized for), so none reads too small or big. */
  aspect: number;
}

const ALL_FONTS: FontDef[] = [
  { id: 'terminal', name: 'Terminal', family: `'VT323', ${CJK}, monospace`, aspect: 0.4 },
  { id: 'pixel', name: 'Pixel', family: `'Pixelify Sans', ${CJK}, system-ui, sans-serif`, aspect: 0.45 },
  { id: 'jersey', name: 'Jersey', family: `'Jersey 10', ${CJK}, system-ui, sans-serif`, aspect: 0.43 },
  { id: 'arcade', name: 'Arcade', family: `'Press Start 2P', ${CJK}, monospace`, aspect: 0.75 },
  { id: 'rounded', name: 'Rounded', family: `'Nunito', ${CJK}, system-ui, sans-serif`, aspect: 0.5 },
  { id: 'system', name: 'System', family: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif", aspect: 0.52 },
];

// Font names in Settings → Font, for the Text editor and translations.
editableTree('Settings', 'font', ALL_FONTS, { name: 'Name' }, () => 'Fonts');

/** Fonts with every Vietnamese letter (Jersey, Pixel and Arcade lack its stacked accents, and no fallback has them). */
const VIETNAMESE_FONTS = new Set(['terminal', 'rounded', 'system']);
/** The fonts Settings offers: in Vietnamese only those that can write it, so a word never mixes two typefaces. */
export const FONTS: FontDef[] = language().id === 'vi' ? ALL_FONTS.filter((f) => VIETNAMESE_FONTS.has(f.id)) : ALL_FONTS;

/** The x-height every font is drawn at: Pixel's, which the UI was sized for. (Terminal, first, is the default.) */
const BASE_ASPECT = 0.45;
/**
 * Settings → Text size: how much bigger or smaller than Pixel's x-height all text is drawn. Medium (a touch bigger
 * than the UI was first sized for, for legibility) is the default.
 */
export const TEXT_SCALES = { small: 0.94, medium: 1.06, large: 1.18 } as const;

export const fontDef = (id: string): FontDef => FONTS.find((f) => f.id === id) ?? FONTS[0];

/** Puts a font into effect for the menus and the battlefield text. */
export function applyFont(id: string, size: keyof typeof TEXT_SCALES = 'medium'): void {
  const scale = TEXT_SCALES[size] ?? TEXT_SCALES.medium;
  const f = fontDef(id);
  const root = document.documentElement;
  for (const x of FONTS) root.classList.toggle(`font-${x.id}`, x.id === f.id);
  root.style.setProperty('--ui-font', f.family);
  root.dataset.textSize = size;
  root.style.setProperty('--font-adjust', String(BASE_ASPECT * scale));
  // Tight, fixed-size controls (the tabs, sub-tabs, star rows) stay at Medium whatever the Text size.
  root.style.setProperty('--font-adjust-fixed', String(BASE_ASPECT * TEXT_SCALES.medium));
  setCanvasFont(f.family, (BASE_ASPECT * scale) / f.aspect);
}
