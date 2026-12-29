import { type AreaId, type GearId, type HunterId, type MaterialId } from './balance';

/** Real seconds away, and how many of them count toward offline progress (up to `capSec`). */
/**
 * Time away, and how much of it counts toward offline progress: all of it up to the cap. With `floor` (Limitless
 * Slumber) time past the cap counts too, for less and less: full at the cap, down evenly to `floor` at twice the
 * cap, and `floor` after that.
 */
export function capAway(awaySec: number, capSec: number, floor?: number): { away: number; seconds: number } {
  const away = Math.max(0, awaySec);
  if (floor === undefined || away <= capSec) return { away, seconds: Math.min(away, capSec) };
  const ramp = Math.min(away, 2 * capSec) - capSec;
  // The ramp's share falls from 1 to `floor` over `capSec`: its average over the part used.
  const rampCounted = ramp * (1 - ((1 - floor) * ramp) / (2 * capSec));
  return { away, seconds: capSec + rampCounted + Math.max(0, away - 2 * capSec) * floor };
}

/** What was earned in one area while away, and by whom ('main' is your Hunter). */
export interface AreaOffline {
  area: AreaId;
  hunters: Array<'main' | HunterId>;
  kills: number;
  gold: number;
  materials: Partial<Record<MaterialId, number>>;
  /** Times each Hunter here was knocked out (stunned) while you were away. */
  knockouts: Partial<Record<'main' | HunterId, number>>;
  /** Gear looted here (salvaged ones included, flagged). */
  loot: Array<{ gear: GearId; salvaged: boolean }>;
}

export interface OfflineResult {
  /** Seconds that counted (after the cap). */
  seconds: number;
  /** Real seconds away, before the cap. */
  away: number;
  kills: number;
  gold: number;
  materials: Partial<Record<MaterialId, number>>;
  /** Per-area breakdown, your area first. */
  areas: AreaOffline[];
  /** Total knockouts across all Hunters. */
  knockouts: number;
  /** Every piece of gear looted while away. */
  loot: Array<{ gear: GearId; salvaged: boolean }>;
  /** Gold and materials already doubled: by an ad, or automatically once ads are removed. */
  doubled?: boolean;
  /** It's in the earnings log (a later doubling is added to it there). */
  logged?: boolean;
  /** A Stardust charge (Norm's Stampede) doubled the gold and materials. */
  stardust?: boolean;
  /** Call to Arms saved up a free swarm while you were away. */
  freeSwarm?: boolean;
  /** Daydreams saved up a free minigame play while you were away. */
  freeMinigame?: boolean;
  /** The area whose Totem ran out of charge meanwhile. */
  totem?: AreaId;
}
