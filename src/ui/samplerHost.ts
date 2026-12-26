import type { AreaId } from '../core/balance';
import type { Game, Shooter } from '../core/game';
import { mergeSample, sameGroup, SAMPLE_RUN, SAMPLE_SETTLED, type SampleRun } from '../core/sampler';
import { serialize } from '../core/state';

/** How often (ms) to look for a group whose sample needs another run. */
const CHECK_MS = 3000;
/**
 * The worker's rest per millisecond of work (see sampler.worker.ts): light while the game runs smoothly, heavy (the
 * worker on a quarter of a core at most, in shorter bursts) while its frames come late, i.e. the worker and the game share too few cores.
 */
const PACE_LIGHT = 0.25;
const PACE_HEAVY = 3;
/**
 * The page's frames per second below which the game counts as struggling (the browser draws 60 or more a second
 * when it keeps up, whatever the game's own frame-rate cap); back to light only after SMOOTH_SECS of smooth play.
 */
const SLOW_FPS = 50;
const SMOOTH_SECS = 5;

/**
 * Keeps every farming group's background battlefield sample (core/sampler.ts) up to date: yours in your area,
 * and each stationed group in theirs. One run at a time, in a worker; a group's sample settles after a few
 * minutes of measured battle and is only measured again when something changes there (Game.areaVersion, then
 * Game.sampleSig: a level, a skill, a piece of gear or its stars or modifiers, a monster's level or evolution, who's
 * stationed); a settled area isn't looked at again until then.
 */
export class SamplerHost {
  private worker: Worker | null = null;
  private busy: { area: AreaId; group: Shooter[]; sig: string } | null = null;
  private pace = PACE_LIGHT;
  private held = false;
  /** Areas whose sample is settled, with the version of their Hunters and monsters it was settled at. */
  private settled = new Map<AreaId, string>();

  constructor(
    private game: Game,
    private view: () => { w: number; h: number },
  ) {
    try {
      this.worker = new Worker(new URL('./sampler.worker.ts', import.meta.url), { type: 'module' });
    } catch {
      return; // no workers here: the estimates stand in
    }
    this.worker.onmessage = (e: MessageEvent<SampleRun>) => this.done(e.data);
    this.worker.onerror = () => {
      this.busy = null;
    };
    setInterval(() => this.next(), CHECK_MS);
    this.watchFrames();
  }

  /** Stops measuring (a run under way waits where it is), or carries on: a minigame has the phone to itself. */
  hold(on: boolean): void {
    this.held = on;
    this.worker?.postMessage({ hold: on });
  }

  /** Keeps an eye on the game's frame rate (a second at a time) and sets the worker's pace from it. */
  private watchFrames(): void {
    let frames = 0;
    let since = performance.now();
    let smooth = 0;
    const look = (now: number) => {
      requestAnimationFrame(look);
      frames++;
      const span = (now - since) / 1000;
      if (span < 1) return;
      const fps = frames / span;
      frames = 0;
      since = now;
      if (span > 2) return; // the tab was hidden or paused: nothing to judge by
      const slow = fps < SLOW_FPS;
      smooth = slow ? 0 : smooth + span;
      const pace = slow ? PACE_HEAVY : smooth >= SMOOTH_SECS ? PACE_LIGHT : this.pace;
      if (pace !== this.pace) {
        this.pace = pace;
        this.worker?.postMessage({ pace });
      }
    };
    requestAnimationFrame(look);
  }

  /** Who's farming where: you (with anyone stationed with you) here, and each stationed group elsewhere. */
  private groups(): Array<{ area: AreaId; group: Shooter[] }> {
    const g = this.game;
    const out: Array<{ area: AreaId; group: Shooter[] }> = [{ area: g.area, group: ['main', ...g.helpersHere] }];
    for (const area of g.unlockedAreas) {
      const group = g.stationedIn(area);
      if (area !== g.area && group.length) out.push({ area, group });
    }
    return out;
  }

  private next(): void {
    if (!this.worker || this.busy || this.held || document.hidden) return;
    const g = this.game;
    for (const { area, group } of this.groups()) {
      // Settled and nothing changed there since (no Hunter or monster of that area levelled, learned or was
      // re-geared, nobody came or went): left alone, without even working out its signature.
      const version = `${g.areaVersion(area)}|${group.join(',')}`;
      if (this.settled.get(area) === version) continue;
      const sig = g.sampleSig(area, group);
      const smp = g.state.samples[area];
      if (smp && smp.sig === sig && sameGroup(smp.group, group) && smp.seconds >= SAMPLE_SETTLED) {
        this.settled.set(area, version);
        continue;
      }
      this.busy = { area, group, sig };
      this.worker.postMessage({ save: serialize(g.state), area, group, seconds: SAMPLE_RUN, view: this.view() });
      return;
    }
  }

  private done(run: SampleRun): void {
    const b = this.busy;
    this.busy = null;
    if (!b) return;
    const s = this.game.state;
    s.samples[b.area] = mergeSample(s.samples[b.area], b.group, b.sig, run);
  }
}
