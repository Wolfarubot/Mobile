/**
 * How much of the show the battlefield draws. All of it (step 0), unless the phone can't draw 30 frames a second: then
 * AutoFrameRate takes it down a step at a time, and back up once there's room again. Only looks: the fight, its damage
 * and its rewards are the same at every step. Guardians' warnings, the Hunters and the monsters are always drawn.
 */
export interface Detail {
  /** The most bits flying at once (and on a crowded field), and the share of each burst's that fly. */
  particles: number;
  busyParticles: number;
  burst: number;
  /** The most trail bits behind projectiles (and on a crowded field). */
  trails: number;
  busyTrails: number;
  /** The most damage numbers at once (and on a crowded field). */
  numbers: number;
  busyNumbers: number;
  /** The most ability animations at once, how many of Arrow Rain's arrows as well, and whether a fallen monster leaves a puff. */
  art: number;
  arrows: number;
  puffs: boolean;
  /** The most rings, how many of those as squares (the rest are plain circles), and the most beams and sweeps. */
  rings: number;
  pixelRings: number;
  beams: number;
  /** The most coins and materials flying to the Hunter. */
  pickups: number;
  /** How deep lasting ground of a kind is drawn, and how often a second a big pool bubbles. */
  layers: number;
  pools: number;
  /** The effect pack's bubbles over a potion's pool. */
  bubbles: boolean;
  /** The Clarity Border round monsters, their shadows, their white flash when hit, and how many show the marks of what they suffer (burning, poisoned...). */
  borders: boolean;
  shadows: boolean;
  flashes: boolean;
  marks: number;
  /** The area's big objects painted onto the ground (monsters walk over them rather than behind). */
  flatScene: boolean;
}

export const DETAIL: Detail[] = [
  { particles: 400, busyParticles: 150, burst: 1, trails: 300, busyTrails: 120, numbers: 45, busyNumbers: 20, art: 90, arrows: 40, puffs: true, rings: 40, pixelRings: 8, beams: 60, pickups: 90, layers: 2, pools: 10, bubbles: true, borders: true, shadows: true, flashes: true, marks: 60, flatScene: false },
  { particles: 90, busyParticles: 60, burst: 0.5, trails: 50, busyTrails: 30, numbers: 14, busyNumbers: 12, art: 26, arrows: 10, puffs: false, rings: 14, pixelRings: 2, beams: 20, pickups: 24, layers: 1, pools: 5, bubbles: false, borders: false, shadows: true, flashes: true, marks: 14, flatScene: false },
  { particles: 36, busyParticles: 24, burst: 0.3, trails: 0, busyTrails: 0, numbers: 8, busyNumbers: 7, art: 12, arrows: 4, puffs: false, rings: 7, pixelRings: 0, beams: 10, pickups: 8, layers: 1, pools: 2, bubbles: false, borders: false, shadows: true, flashes: false, marks: 0, flatScene: true },
  { particles: 12, busyParticles: 8, burst: 0.15, trails: 0, busyTrails: 0, numbers: 4, busyNumbers: 4, art: 6, arrows: 1, puffs: false, rings: 4, pixelRings: 0, beams: 6, pickups: 0, layers: 0.8, pools: 1, bubbles: false, borders: false, shadows: false, flashes: false, marks: 0, flatScene: true },
];

/** What's drawn now (read every frame), and how many steps down that is. */
export let detail: Detail = DETAIL[0];
export let detailStep = 0;

export function setDetail(step: number): void {
  detailStep = Math.max(0, Math.min(DETAIL.length - 1, step));
  detail = DETAIL[detailStep];
}
