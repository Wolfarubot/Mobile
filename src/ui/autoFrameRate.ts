/**
 * Keeps the battlefield smooth on a phone that can't keep up, a second at a time:
 *  1. Settings → Frame rate → Auto draws up to 60 frames a second, but a steady 30 while the phone can't hold 60 (a rate
 *     jumping between 25 and 50 looks worse than an even 30).
 *  2. When it can't hold 30 either (whatever the setting), fewer effects are drawn, a step at a time (render/detail.ts).
 * Once there's room to spare it goes back the same way: the effects first, then 60. Each time that turns out to be too
 * much it waits twice as long before trying again.
 */
export const AUTO_HIGH = 60;
export const AUTO_LOW = 30;
/** The most steps of effects it takes away. */
export const CUT_MAX = 3;
/** A second with this many frames or fewer is a bad one: at 60, and below it. */
const BAD_AT_HIGH = 48;
const BAD_AT_LOW = 28;
/** Bad seconds in a row before it does something (one that's far too slow counts for two). */
const BAD_SEC = 2;
const FAR_TOO_SLOW = 0.6;
/** Good seconds in a row before it tries for more, doubling (to RETRY_MAX_SEC) each time that doesn't last HELD_SEC. */
const RETRY_SEC = 10;
const RETRY_MAX_SEC = 160;
const HELD_SEC = 30;
/**
 * Room to spare: how soon (ms, on average) after drawing a frame the browser is ready for another. A screen showing 60 a
 * second is ready after 17 when a frame fits between two refreshes and after 33 when it doesn't.
 */
const ROOM_FOR_EFFECTS = 27;
const ROOM_FOR_HIGH = 20;
/** A gap this long is a pause (the app was away, something loaded), not a slow frame. */
const PAUSE_MS = 500;

type Step = 'cap' | 'cut';

export class AutoFrameRate {
  /** Frames a second to draw at most (for the Auto setting), and how many steps of effects to leave out. */
  cap: typeof AUTO_HIGH | typeof AUTO_LOW = AUTO_HIGH;
  cut = 0;
  private frames = 0;
  private ms = 0;
  private readyMs = 0;
  /** Bad and good seconds in a row. */
  private bad = 0;
  private good = 0;
  /** What it last went back up to, how many seconds ago, and how long to wait before each kind of try. */
  private tried: Step | null = null;
  private since = 0;
  private wait: Record<Step, number> = { cap: RETRY_SEC, cut: RETRY_SEC };

  /**
   * One drawn frame: the gap since the last one, and how long after that one the browser was ready to draw again (both
   * ms). `auto`: the frame rate is on Auto (else only the effects change).
   */
  frame(gap: number, ready: number, auto = true): void {
    if (gap > PAUSE_MS) {
      this.frames = this.ms = this.readyMs = 0;
      return;
    }
    this.frames++;
    this.ms += gap;
    this.readyMs += Math.min(ready, gap);
    if (this.ms < 1000) return;
    const fps = (this.frames * 1000) / this.ms;
    const spare = this.readyMs / this.frames;
    this.frames = this.ms = this.readyMs = 0;
    const high = auto && this.cap === AUTO_HIGH;
    const low = high ? BAD_AT_HIGH : BAD_AT_LOW;
    if (++this.since === HELD_SEC && this.tried) {
      // It held: the next slowdown starts from the short wait again.
      this.wait[this.tried] = RETRY_SEC;
      this.tried = null;
    }
    if (fps <= low) {
      this.good = 0;
      this.bad += fps <= low * FAR_TOO_SLOW ? 2 : 1;
      if (this.bad < BAD_SEC || (!high && this.cut === CUT_MAX)) return;
      if (this.tried) this.wait[this.tried] = Math.min(RETRY_MAX_SEC, this.wait[this.tried] * 2);
      this.tried = null;
      if (high) this.cap = AUTO_LOW;
      else this.cut++;
      this.bad = 0;
      return;
    }
    this.bad = 0;
    this.good++;
    const up: Step | null = this.cut > 0 ? (spare <= ROOM_FOR_EFFECTS ? 'cut' : null) : auto && !high && spare <= ROOM_FOR_HIGH ? 'cap' : null;
    if (!up || this.good < this.wait[up]) return;
    if (up === 'cut') this.cut--;
    else this.cap = AUTO_HIGH;
    this.tried = up;
    this.since = this.good = 0;
  }
}
