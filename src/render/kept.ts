/**
 * Pictures the game paints once and keeps (an area's ground, tinted monsters, outlines, finished portraits). An iPhone
 * short of memory, or coming back from another app, can shut its graphics process down and start it again: every canvas
 * is blank from then on, with no error, and the kept ones would never be painted again. (The battlefield lost its
 * ground that way, and with nothing painted over the last frame, everything that moved left a trail.)
 *
 * So each cache of them is a KeptMap or a KeptWeakMap, and a picture painted solid is looked at every few seconds
 * (watchPictures): once it's found blank, every cache is emptied, and each picture is painted afresh when next asked for.
 */

/** How many times the kept pictures have been wiped: for whatever holds one itself, to paint it again when this changes. */
export let wipes = 0;

const forget: Array<() => void> = [];
/** Runs `fn` each time the kept pictures are found wiped. For modules: it's never let go. */
export function whenWiped(fn: () => void): void {
  forget.push(fn);
}

/** A cache of painted pictures (one a module, kept for good), emptied when they're wiped. */
export class KeptMap<K, V> extends Map<K, V> {
  constructor() {
    super();
    whenWiped(() => this.clear());
  }
}

/** The same, by the picture each was made from. */
export class KeptWeakMap<K extends object, V> {
  private by = new WeakMap<K, V>();
  constructor() {
    whenWiped(() => (this.by = new WeakMap()));
  }
  get(k: K): V | undefined {
    return this.by.get(k);
  }
  set(k: K, v: V): void {
    this.by.set(k, v);
  }
}

/** How often the pictures are looked at; twice as long each time they're wiped again soon after (a phone that can't hold them), up to the most. */
export const LOOK_MS = 2000;
const LOOK_MAX_MS = 60_000;
const SOON_MS = 15_000;

let probe: CanvasRenderingContext2D | null = null;
/** Whether a picture painted solid in its middle is blank there now. */
export function blank(c: HTMLCanvasElement): boolean {
  if (!c.width || !c.height) return false;
  probe ??= document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  if (!probe) return false;
  probe.canvas.width = probe.canvas.height = 1;
  probe.drawImage(c, c.width >> 1, c.height >> 1, 1, 1, 0, 0, 1, 1);
  return probe.getImageData(0, 0, 1, 1).data[3] === 0;
}

/** Solid pictures in use now, to look at. */
const watched: Array<() => HTMLCanvasElement | null> = [];
export function watchPicture(of: () => HTMLCanvasElement | null): void {
  watched.push(of);
}

/** One of its own, so there's always one to look at (the battlefield's ground may not be painted yet). */
let canary: HTMLCanvasElement | null = null;
function paintCanary(): void {
  canary ??= document.createElement('canvas');
  canary.width = canary.height = 64;
  const g = canary.getContext('2d');
  if (!g) return void (canary = null);
  g.fillStyle = '#fff';
  g.fillRect(0, 0, 64, 64);
}

let next = 0;
let wait = LOOK_MS;
let wipedAt = -Infinity;
/** Looks at them (`now` in ms), if it's time or `must`; true if they'd been wiped, and everything kept was let go. */
export function lookAtPictures(now: number, must = false): boolean {
  if (!must && now < next) return false;
  next = now + wait;
  if (!canary) paintCanary();
  if (![canary, ...watched.map((w) => w())].some((c) => c && blank(c))) {
    if (now - wipedAt > SOON_MS) wait = LOOK_MS;
    return false;
  }
  wait = now - wipedAt < wait + SOON_MS ? Math.min(LOOK_MAX_MS, wait * 2) : LOOK_MS;
  wipedAt = now;
  next = now + wait;
  wipes++;
  paintCanary();
  for (const f of forget) f();
  return true;
}

/** Looks at them every few seconds while the game is on screen, and as it comes back to it. */
export function watchPictures(): void {
  setInterval(() => !document.hidden && lookAtPictures(performance.now()), 1000);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) return;
    // At once, and a moment later: the phone may still be starting its graphics again.
    for (const ms of [50, 600]) setTimeout(() => lookAtPictures(performance.now(), true), ms);
  });
}
