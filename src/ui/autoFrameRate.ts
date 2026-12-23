/**
 * Settings → Frame rate → Auto: up to 60 frames a second, but a steady 30 while the phone can't keep up (a rate
 * jumping between 15 and 45 looks worse than an even 30, and drawing less often gives the phone room to recover).
 * After a while it tries 60 again; each time that fails it waits twice as long before the next try.
 */
export const AUTO_HIGH = 60;
export const AUTO_LOW = 30;
/** Seconds this many frames or fewer, one after another, count as struggling. */
const STRUGGLE_FPS = 40;
const STRUGGLE_SEC = 2;
/** At 30, a second counts as steady from this many frames; after `retry` steady seconds in a row it tries 60. */
const STEADY_FPS = 27;
const RETRY_SEC = 10;
const RETRY_MAX_SEC = 160;
/** 60 held this long: the next slowdown starts from the short wait again. */
const HELD_SEC = 30;
/** A gap this long is a pause (the app was away, something loaded), not a slow frame. */
const PAUSE_MS = 500;

export class AutoFrameRate {
  cap: typeof AUTO_HIGH | typeof AUTO_LOW = AUTO_HIGH;
  private frames = 0;
  private ms = 0;
  /** Seconds in a row that call for a change, and since the last change to 60. */
  private run = 0;
  private held = 0;
  private retry = RETRY_SEC;

  /** One drawn frame: the gap since the last one (ms). Returns the cap for the next. */
  frame(gap: number): number {
    if (gap > PAUSE_MS) {
      this.frames = this.ms = 0;
      return this.cap;
    }
    this.frames++;
    this.ms += gap;
    if (this.ms < 1000) return this.cap;
    const fps = (this.frames * 1000) / this.ms;
    this.frames = this.ms = 0;
    if (this.cap === AUTO_HIGH) {
      if (++this.held === HELD_SEC) this.retry = RETRY_SEC;
      this.run = fps <= STRUGGLE_FPS ? this.run + 1 : 0;
      if (this.run >= STRUGGLE_SEC) this.to(AUTO_LOW);
    } else {
      this.run = fps >= STEADY_FPS ? this.run + 1 : 0;
      if (this.run >= this.retry) {
        this.retry = Math.min(RETRY_MAX_SEC, this.retry * 2);
        this.to(AUTO_HIGH);
      }
    }
    return this.cap;
  }

  private to(cap: typeof AUTO_HIGH | typeof AUTO_LOW): void {
    this.cap = cap;
    this.run = this.held = 0;
  }
}
