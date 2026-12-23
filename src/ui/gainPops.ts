import { RARE_MATERIALS, type MaterialId } from '../core/balance';

/** How long a pop-up row stays up after its material was last picked up, and how many rows show at once. */
export const GAIN_POP_MS = 2000;
export const GAIN_POP_ROWS = 4;
/** A count's pulse (ms): restarted at most this often. */
const PULSE_MS = 200;
/**
 * A row stays up at least this long (ms) before an ore, gem or loot may push it out: with more kinds of those coming in
 * than there are rows (a late area), each pushing the last out rebuilt a row for nearly every pick-up. One that finds no
 * room waits, and is counted in the row it gets next.
 */
const ROW_MIN_MS = 600;

interface Row {
  /** A material, or 'loot' for the gear row. */
  m: MaterialId | 'loot';
  n: number;
  el: HTMLElement;
  count: HTMLElement;
  timer: number;
  /** When it goes (performance.now): pushed back by each pick-up, its one timer checking when it fires. */
  until: number;
  /** When it came up (see ROW_MIN_MS). */
  born: number;
  /** Loot: the newest piece's icon, still to be shown (see flushSoon). */
  icon?: string;
  iconShown?: string;
  /** The count's pulse, and when it last started. */
  pulse?: Animation;
  pulsedAt: number;
}

/**
 * The battlefield's pick-up pop-ups (bottom left): a row per material, its icon and how many came in. More of
 * the same material while its row is up adds to the count and keeps it up another 2s. At most four rows; the
 * ores and gems push out the common drops' rows, and a common drop waits for a free row. Loot that
 * comes quickly gets a row too (addLoot).
 */
export class GainPops {
  private rows: Row[] = [];
  /** The rows by material, so each of hundreds of pick-ups a second finds its row at once. */
  private byM = new Map<Row['m'], Row>();
  /** Rows whose count changed since the last frame (see flushSoon). */
  private dirty = new Set<Row>();
  private flushing = false;
  /** Pick-ups that found no room, counted until their row comes up. */
  private waiting = new Map<Row['m'], number>();

  constructor(
    readonly el: HTMLElement,
    private icon: (m: MaterialId) => string,
    private fmt: (n: number) => string,
  ) {}

  add(m: MaterialId, n: number): void {
    // Its icon is drawn only when a row is made, not for every pick-up into one that's already up.
    if (n > 0) this.row(m, n, () => this.icon(m), RARE_MATERIALS.has(m));
  }

  /**
   * A piece of loot, when they come too quickly for a pop-up each: one row, the inventory's icon then the newest
   * piece's, counting the pieces. It ranks with the ores and gems.
   */
  addLoot(icon: string): void {
    // (Its icon changes on the next frame, with the count: a flood brings several pieces a frame.)
    const row = this.row('loot', 1, () => icon, true);
    if (row) row.icon = icon;
  }

  private row(m: Row['m'], n: number, icon: () => string, rare: boolean): Row | null {
    const isRare = (r: Row) => r.m === 'loot' || RARE_MATERIALS.has(r.m);
    const row = this.byM.get(m);
    if (row) {
      row.n += n;
      // The count's text and its pulse wait for the next frame: hundreds of pick-ups a second change it once.
      this.dirty.add(row);
      this.flushSoon();
      this.arm(row);
      return row;
    }
    if (this.rows.length >= GAIN_POP_ROWS) {
      // Only an ore, gem or loot pushes a row out. A common drop waits for a free row: with more kinds coming in
      // than there are rows (later areas drop many), each pushing the last out meant building a new row for nearly
      // every pick-up, hundreds a second, enough to stall the game.
      const old = performance.now() - ROW_MIN_MS;
      const out = rare ? (this.rows.find((r) => !isRare(r)) ?? this.rows.find((r) => r.born <= old)) : undefined;
      if (!out) {
        if (rare) this.waiting.set(m, (this.waiting.get(m) ?? 0) + n);
        return null;
      }
      this.remove(out);
    }
    n += this.waiting.get(m) ?? 0;
    this.waiting.delete(m);
    const el = document.createElement('div');
    el.className = `gain-pop${rare ? ' rare' : ''}`;
    el.innerHTML = `<span class="gp-icons">${icon()}</span><b>+${this.fmt(n)}</b>`;
    const r: Row = { m, n, el, count: el.querySelector('b')!, timer: 0, until: 0, born: performance.now(), pulsedAt: 0 };
    this.rows.push(r);
    this.byM.set(m, r);
    this.el.append(el);
    this.arm(r);
    return r;
  }

  /** Drops every row at once (e.g. on travelling to another area). */
  clear(): void {
    for (const r of [...this.rows]) this.remove(r);
    this.waiting.clear();
  }

  /** Keeps a row up another GAIN_POP_MS: just moves its end, rather than a new timer for every pick-up. */
  private arm(r: Row): void {
    r.until = performance.now() + GAIN_POP_MS;
    if (!r.timer) r.timer = window.setTimeout(() => this.expire(r), GAIN_POP_MS);
  }

  private expire(r: Row): void {
    const left = r.until - performance.now();
    r.timer = left > 0 ? window.setTimeout(() => this.expire(r), left) : 0;
    if (left <= 0) this.remove(r);
  }

  /** Writes the changed counts once, on the next frame, each with its little pulse. */
  private flushSoon(): void {
    if (this.flushing) return;
    this.flushing = true;
    requestAnimationFrame(() => {
      this.flushing = false;
      for (const r of this.dirty) {
        if (!r.el.isConnected) continue;
        if (r.icon && r.icon !== r.iconShown) r.el.querySelector('.gp-icons')!.innerHTML = r.iconShown = r.icon;
        r.count.textContent = `+${this.fmt(r.n)}`;
        this.bump(r);
      }
      this.dirty.clear();
    });
  }

  /**
   * Restarts the count's little pulse: the Web Animations API, so a restart doesn't make the page work out its
   * layout again (removing and re-adding a CSS animation class did, on every pick-up).
   */
  private bump(r: Row): void {
    // At most one pulse per PULSE_MS: a steady stream of pick-ups keeps it beating instead of restarting it every frame.
    const now = performance.now();
    if (now - r.pulsedAt < PULSE_MS) return;
    r.pulsedAt = now;
    r.pulse?.cancel();
    r.pulse = r.count.animate?.([{ transform: 'scale(1)' }, { transform: 'scale(1.25)' }, { transform: 'scale(1)' }], { duration: PULSE_MS, easing: 'ease-out' });
  }

  private remove(r: Row): void {
    clearTimeout(r.timer);
    r.timer = 0;
    this.dirty.delete(r);
    r.el.remove();
    this.rows = this.rows.filter((x) => x !== r);
    if (!this.rows.length) this.waiting.clear();
    if (this.byM.get(r.m) === r) this.byM.delete(r.m);
  }
}
