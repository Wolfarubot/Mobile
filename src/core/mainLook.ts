import { txt } from './textRegistry';
import './gameTexts';

/**
 * Your Hunter's look, chosen in the appearance editor: any head and any body from the Warrior, Mage and Archer
 * outfits (levels 1-9 of CraftPix's top-down Swordsman, Mage and Archer packs, public/hunters/parts/), a skin tone
 * a hair colour and an eye colour. Outfit level n opens at Hunter Lv (n - 1) x 10 (level 1 from the start, level 9 at Lv 80). Level 2's
 * heads are left out (they're level 1's again), so there are 8 heads per outfit and 9 bodies.
 */

export type LookClass = 's' | 'm' | 'a';
export const LOOK_CLASSES: Array<{ id: LookClass; name: string }> = [
  { id: 's', name: txt('mainLook.LOOK_CLASSES.warrior') },
  { id: 'm', name: txt('mainLook.LOOK_CLASSES.mage') },
  { id: 'a', name: txt('mainLook.LOOK_CLASSES.archer') },
];
export const LOOK_TIERS = 9;

/** A head or body: its outfit and level, e.g. "s1" (Warrior 1) or "a9" (Archer 9). */
export type LookPart = `${LookClass}${number}`;
export const LOOK_PARTS: LookPart[] = LOOK_CLASSES.flatMap((c) => Array.from({ length: LOOK_TIERS }, (_, i) => `${c.id}${i + 1}` as LookPart));

export const partClass = (p: LookPart): LookClass => p[0] as LookClass;
export const partTier = (p: LookPart): number => Number(p.slice(1));
/** The Hunter level an outfit level opens at: 1, 10, 20 … 80. */
export const tierLevel = (tier: number): number => (tier <= 1 ? 1 : (tier - 1) * 10);
export const partLevel = (p: LookPart): number => tierLevel(partTier(p));
export const partName = (p: LookPart): string => `${LOOK_CLASSES.find((c) => c.id === partClass(p))!.name} ${partTier(p)}`;
/** Heads: every level but 2, whose heads are the same as level 1's. They keep their outfit's level (and when it
 * opens) but are numbered 1-8 in the editor: Warrior head 2 is the level-3 head, opening at Lv 20. */
export const LOOK_HEADS: LookPart[] = LOOK_PARTS.filter((p) => partTier(p) !== 2);
export const LOOK_BODIES: LookPart[] = LOOK_PARTS;
/** A head's name in the editor (numbered 1-8). */
export const headName = (p: LookPart): string => `${LOOK_CLASSES.find((c) => c.id === partClass(p))!.name} ${partTier(p) === 1 ? 1 : partTier(p) - 1}`;

type RGB = [number, number, number];

/** Skin tones (shown as Tone 1-8), lightest first; each: highlight, base, shade, deep shade, darkest. */
export const SKIN_TONES: Array<{ id: string; name: string; ramp: RGB[] }> = [
  { id: 'pale', name: txt('mainLook.SKIN_TONES.tone1'), ramp: [[255, 236, 220], [250, 222, 202], [228, 190, 170], [198, 154, 138], [162, 120, 110]] },
  { id: 'fair', name: txt('mainLook.SKIN_TONES.tone2'), ramp: [[250, 214, 184], [234, 188, 160], [204, 156, 132], [164, 118, 106], [140, 100, 92]] },
  { id: 'rose', name: txt('mainLook.SKIN_TONES.tone3'), ramp: [[255, 202, 150], [233, 179, 142], [192, 138, 123], [165, 116, 108], [126, 86, 85]] },
  { id: 'golden', name: txt('mainLook.SKIN_TONES.tone4'), ramp: [[246, 202, 116], [225, 178, 110], [190, 134, 95], [164, 111, 89], [121, 80, 72]] },
  { id: 'tan', name: txt('mainLook.SKIN_TONES.tone5'), ramp: [[208, 148, 108], [187, 123, 95], [158, 102, 85], [120, 80, 72], [98, 64, 63]] },
  { id: 'bronze', name: txt('mainLook.SKIN_TONES.tone6'), ramp: [[201, 129, 85], [174, 109, 79], [157, 95, 75], [141, 82, 70], [110, 62, 57]] },
  { id: 'brown', name: txt('mainLook.SKIN_TONES.tone7'), ramp: [[208, 142, 78], [187, 117, 66], [160, 97, 66], [125, 71, 50], [94, 50, 39]] },
  { id: 'deep', name: txt('mainLook.SKIN_TONES.tone8'), ramp: [[130, 86, 60], [106, 68, 48], [86, 54, 40], [66, 40, 32], [50, 30, 26]] },
];

/** Eye colours: the iris and its darker lower pixel. */
export const EYE_COLORS: Array<{ id: string; name: string; ramp: RGB[] }> = [
  { id: 'blue', name: txt('mainLook.EYE_COLORS.blue'), ramp: [[63, 106, 212], [55, 74, 143]] },
  { id: 'sky', name: txt('mainLook.EYE_COLORS.sky'), ramp: [[96, 196, 236], [48, 124, 164]] },
  { id: 'green', name: txt('mainLook.EYE_COLORS.green'), ramp: [[37, 170, 83], [34, 125, 86]] },
  { id: 'hazel', name: txt('mainLook.EYE_COLORS.hazel'), ramp: [[150, 132, 54], [98, 84, 36]] },
  { id: 'amber', name: txt('mainLook.EYE_COLORS.amber'), ramp: [[226, 152, 40], [152, 94, 28]] },
  { id: 'brown', name: txt('mainLook.EYE_COLORS.brown'), ramp: [[138, 84, 46], [90, 52, 30]] },
  { id: 'dark', name: txt('mainLook.EYE_COLORS.dark'), ramp: [[51, 53, 65], [36, 36, 44]] },
  { id: 'grey', name: txt('mainLook.EYE_COLORS.grey'), ramp: [[150, 160, 174], [98, 106, 122]] },
  { id: 'violet', name: txt('mainLook.EYE_COLORS.violet'), ramp: [[152, 92, 222], [96, 56, 152]] },
  { id: 'red', name: txt('mainLook.EYE_COLORS.red'), ramp: [[212, 52, 52], [132, 28, 34]] },
];

/**
 * Hair colours: 'natural' keeps each head's own; the rest are a dark, mid and light shade, spread over the head's
 * hair shades (darkest first).
 */
export const HAIR_COLORS: Array<{ id: string; name: string; ramp: RGB[] }> = [
  { id: 'natural', name: txt('mainLook.HAIR_COLORS.natural'), ramp: [] },
  { id: 'black', name: txt('mainLook.HAIR_COLORS.black'), ramp: [[20, 18, 24], [44, 42, 52], [84, 82, 96]] },
  { id: 'darkBrown', name: txt('mainLook.HAIR_COLORS.darkBrown'), ramp: [[34, 20, 16], [76, 48, 34], [124, 84, 58]] },
  { id: 'brown', name: txt('mainLook.HAIR_COLORS.brown'), ramp: [[52, 30, 18], [120, 76, 44], [178, 124, 76]] },
  { id: 'auburn', name: txt('mainLook.HAIR_COLORS.auburn'), ramp: [[60, 18, 16], [140, 52, 30], [206, 98, 56]] },
  { id: 'ginger', name: txt('mainLook.HAIR_COLORS.ginger'), ramp: [[86, 30, 14], [200, 88, 30], [250, 160, 70]] },
  { id: 'blonde', name: txt('mainLook.HAIR_COLORS.blonde'), ramp: [[92, 58, 30], [196, 148, 64], [250, 226, 140]] },
  { id: 'platinum', name: txt('mainLook.HAIR_COLORS.platinum'), ramp: [[96, 88, 74], [206, 196, 170], [252, 248, 232]] },
  { id: 'white', name: txt('mainLook.HAIR_COLORS.white'), ramp: [[78, 80, 96], [188, 190, 204], [250, 250, 252]] },
  { id: 'grey', name: txt('mainLook.HAIR_COLORS.grey'), ramp: [[40, 40, 48], [104, 104, 116], [170, 170, 182]] },
  { id: 'red', name: txt('mainLook.HAIR_COLORS.red'), ramp: [[70, 14, 18], [176, 40, 36], [236, 96, 70]] },
  { id: 'pink', name: txt('mainLook.HAIR_COLORS.pink'), ramp: [[96, 30, 66], [222, 104, 166], [255, 186, 220]] },
  { id: 'purple', name: txt('mainLook.HAIR_COLORS.purple'), ramp: [[40, 20, 64], [110, 62, 170], [184, 140, 236]] },
  { id: 'blue', name: txt('mainLook.HAIR_COLORS.blue'), ramp: [[18, 26, 64], [48, 84, 170], [110, 170, 236]] },
  { id: 'green', name: txt('mainLook.HAIR_COLORS.green'), ramp: [[14, 44, 30], [40, 124, 70], [120, 206, 120]] },
];

/** Each pack's hair shades, darkest (its outline) first, and the heads that show hair (the rest are helmets and hoods). */
export const PACK_HAIR: Record<LookClass, RGB[]> = {
  s: [[33, 26, 28], [43, 32, 35], [59, 44, 51], [77, 57, 69], [104, 79, 90], [135, 108, 125]],
  m: [[77, 27, 26], [113, 32, 31], [136, 45, 32], [154, 53, 36], [173, 70, 38], [187, 83, 34], [207, 104, 29]],
  a: [[32, 35, 53], [38, 40, 62], [44, 52, 78], [53, 67, 97], [59, 82, 113]],
};
export const HAIR_HEADS: LookPart[] = ['s1', 's3', 's4', 'm1', 'm3', 'm4', 'm5', 'a1', 'a3', 'a4', 'a5'];

/** A hair colour's shades for a head with `n` hair shades (darkest first), spread from its dark, mid and light. */
export function hairRamp(anchors: RGB[], n: number): RGB[] {
  return Array.from({ length: n }, (_, i) => {
    const t = (i / Math.max(1, n - 1)) * (anchors.length - 1);
    const k = Math.min(Math.floor(t), anchors.length - 2);
    const f = t - k;
    return anchors[k].map((v, j) => Math.round(v + (anchors[k + 1][j] - v) * f)) as RGB;
  });
}

/** Each outfit pack's own skin colours (in SKIN_TONES order) and eye colours (iris, lower pixel). */
export const PACK_SKIN: Record<LookClass, RGB[]> = {
  s: SKIN_TONES[3].ramp,
  m: SKIN_TONES[2].ramp,
  a: SKIN_TONES[6].ramp,
};
export const PACK_EYES: Record<LookClass, RGB[]> = {
  s: EYE_COLORS[0].ramp,
  m: EYE_COLORS[2].ramp,
  a: EYE_COLORS[6].ramp,
};

export interface MainLook {
  head: LookPart;
  body: LookPart;
  skin: string;
  hair: string;
  eyes: string;
}

export const DEFAULT_LOOK: MainLook = { head: 's1', body: 's1', skin: 'golden', hair: 'natural', eyes: 'blue' };

/** A saved look, checked piece by piece (anything unknown falls back to the default). */
export function readLook(x: unknown): MainLook {
  const o = (x && typeof x === 'object' ? x : {}) as Record<string, unknown>;
  const part = (list: LookPart[], v: unknown, d: LookPart) => (list.includes(v as LookPart) ? (v as LookPart) : d);
  return {
    head: part(LOOK_HEADS, o.head, DEFAULT_LOOK.head),
    body: part(LOOK_BODIES, o.body, DEFAULT_LOOK.body),
    skin: SKIN_TONES.some((t) => t.id === o.skin) ? (o.skin as string) : DEFAULT_LOOK.skin,
    hair: HAIR_COLORS.some((t) => t.id === o.hair) ? (o.hair as string) : DEFAULT_LOOK.hair,
    eyes: EYE_COLORS.some((t) => t.id === o.eyes) ? (o.eyes as string) : DEFAULT_LOOK.eyes,
  };
}
