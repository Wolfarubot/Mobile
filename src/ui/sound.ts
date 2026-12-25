/**
 * Sound effects: short retro clips from public/sfx, played through Web Audio at the volume set in Settings. Which
 * clip plays for each moment, and how loud, is in sfxConfig.ts (edited in the Sound Effects editor).
 * Browsers (and phone web views) only allow audio after the player touches the screen, so the audio context is
 * started on the first press and the clips are loaded then; anything played before that is silently dropped.
 * Battlefield sounds can fire many times a second, so each sound has a minimum gap between plays, a little random
 * pitch so repeats don't grate, and a cap on how many play at once.
 */
import { Capacitor } from '@capacitor/core';
import { SFX, type SfxEvent } from './sfxConfig';
import { pitchRate, stretchFactor, timeStretch } from './stretch';

/** At most this many sounds at once. */
const MAX_VOICES = 8;

/** Overall sound effect volume, 0 (off) to 1 (Settings: Audio and Sound effects together). */
let volume = 0.64;
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
/** Everything the game plays (sound effects and music) goes out through this, which goes silent while audio is held. */
let out: GainNode | null = null;
/** Each moment's clip, decoded, and stretched for its pitch shift and length where it has one. */
const buffers = new Map<SfxEvent, AudioBuffer>();
const lastPlayed = new Map<SfxEvent, number>();
let voices = 0;
/** Called once audio has started, and with each new context after (the music player waits for it). */
const onStart: Array<(ctx: AudioContext, out: AudioNode) => void> = [];
/** When a sound other than a button click last played (a button that plays its own sound skips the click). */
let lastSpecial = -Infinity;

export function setSfxVolume(v: number): void {
  volume = v;
  if (master) master.gain.value = v;
}

/** Starts audio right away where allowed (the apps), else on the first press (browsers need a gesture), and loads the clips. Call once at startup. */
export function initSound(): void {
  // No sound while the app is in the background: its tab hidden, or (in a browser) its window not the one in use.
  // A browser can call a tab "visible" again while it's still behind other windows (once enough of it shows), so
  // hidden alone isn't enough there; and it can resume a context by itself, so a running one is checked again.
  // Only a context this paused is resumed here (one a browser holds back until the first press stays as it is).
  let paused = false;
  const sync = () => {
    if (!ctx) return;
    if (audible()) {
      if (paused) void ctx.resume().catch(() => {});
      paused = false;
    } else if (ctx.state !== 'closed' && (ctx.state === 'running' || !paused)) {
      paused = true;
      void ctx.suspend().catch(() => {});
    }
  };
  resync = sync;
  // An iPhone can stop the game's audio by itself (a call, Siri, an ad, headphones changing) and not start it again,
  // sometimes while still calling it "running": its clock just stands still. So the clock is watched, and audio that
  // should be playing but isn't is started again: resumed, then paused and resumed, and then a new context made in its
  // place (at first after a few seconds, then less and less often, in case something else needs the phone's audio).
  let seen = { at: -Infinity, time: -1 };
  /** Checks the audio's been found stopped at, and how many before the next new context; and checks in a row it's been well (a moment's sound between two stops isn't a cure). */
  let stuck = 0;
  let well = 0;
  let rebuildAt = REBUILD_AFTER;
  const watch = () => {
    sync();
    const now = performance.now();
    const last = seen;
    seen = { at: now, time: ctx?.currentTime ?? -1 };
    // Only between two checks close together, both with the game in front (not across a spell in the background), and
    // not before the browser has allowed any sound at all.
    if (!ctx || !audible() || !started) {
      seen.at = -Infinity;
      stuck = 0;
      return;
    }
    if (now - last.at > WATCH_MS * 3) return;
    if (ctx.state === 'running' && ctx.currentTime !== last.time) {
      noteBack();
      if (++well >= WELL_AFTER) {
        stuck = 0;
        rebuildAt = REBUILD_AFTER;
      }
      return;
    }
    well = 0;
    noteStop(ctx.state === 'running' ? 'clock stood still' : ctx.state);
    stuck++;
    if (stuck >= rebuildAt) {
      if (stops.length) stops[stops.length - 1].anew++;
      stuck = 0;
      rebuildAt = Math.min(REBUILD_MAX, rebuildAt * 2);
      const old = ctx;
      build();
      void old.close().catch(() => {});
      void ctx.resume().catch(() => {});
    } else if (ctx.state === 'running') {
      const c = ctx;
      const again = () => (c === ctx && audible() ? c.resume() : undefined);
      nudging = true;
      void c.suspend().then(again).catch(() => {}).then(() => (nudging = false));
    } else void ctx.resume().catch(() => {});
  };
  const start = () => {
    if (!ctx) {
      if (!build() || !ctx) return;
      for (const clip of new Set(Object.values(SFX).map((s) => s.clip))) {
        if (!clip) continue;
        fetch(`${import.meta.env.BASE_URL}sfx/${clip}.mp3`)
          .then((r) => r.arrayBuffer())
          .then((data) => ctx!.decodeAudioData(data))
          .then((buf) =>
            Promise.all((Object.entries(SFX) as Array<[SfxEvent, (typeof SFX)[SfxEvent]]>).filter(([, spec]) => spec.clip === clip).map(async ([id, spec]) => buffers.set(id, await shaped(buf, spec.pitch, spec.length)))),
          )
          .catch(() => {});
      }
    }
    if (!audible()) return sync();
    paused = false;
    // Stopped, whoever stopped it (an iPhone calls it 'interrupted' when it was the phone).
    if (ctx.state !== 'running') void ctx.resume().catch(() => {});
  };
  // The app's web view lets audio play without a gesture, so try at once; a browser leaves it suspended until the first press.
  start();
  document.addEventListener(
    'pointerdown',
    () => {
      started = true;
      start();
    },
    true,
  );
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('pagehide', sync);
  window.addEventListener('blur', sync);
  window.addEventListener('focus', sync);
  setInterval(watch, WATCH_MS);
}

/** How often the audio is checked on, how many checks it's found stopped at before a new context is made (doubling each time, to a limit), and how many it plays on for before that count starts over. */
export const WATCH_MS = 1000;
const REBUILD_AFTER = 3;
const REBUILD_MAX = 48;
const WELL_AFTER = 5;
/** Whether sound has been allowed to play: always in the apps, after the first press in a browser. */
let started = Capacitor.isNativePlatform();
/** The watch is pausing and resuming the context itself. */
let nudging = false;

/** The times the phone stopped the game's audio (the last few): when, how, what was playing and since when, and how it came back. */
const stops: Array<{ at: number; how: string; song: string; into: number; anew: number; back?: number }> = [];
let stopCount = 0;
let song = { id: '', from: 0 };
/** The music says which track it has just started. */
export function nowPlaying(id: string): void {
  song = { id, from: Date.now() };
}
function noteStop(how: string): void {
  if (stops.length && stops[stops.length - 1].back === undefined) return;
  stopCount++;
  stops.push({ at: Date.now(), how, song: song.id || 'nothing', into: song.from ? (Date.now() - song.from) / 1000 : 0, anew: 0 });
  if (stops.length > 5) stops.shift();
}
function noteBack(): void {
  const last = stops[stops.length - 1];
  if (last && last.back === undefined) last.back = (Date.now() - last.at) / 1000;
}
/** The audio's state, for Settings → Dev and feedback: what it's doing, and each time the phone stopped it. */
export function audioStatus(): string {
  if (!ctx) return 'Sound: not started.';
  const each = stops.map((s) => `${new Date(s.at).toLocaleTimeString()} ${s.how}, ${s.into.toFixed(1)}s into ${s.song}, ${s.back === undefined ? 'still off' : `back after ${s.back.toFixed(1)}s`}${s.anew ? ` (${s.anew} new)` : ''}`);
  return `Sound: ${ctx.state}, ${ctx.sampleRate} Hz. ${stopCount ? `Stopped ${stopCount}x: ${each.join('; ')}.` : 'Never stopped by the phone.'}`;
}

/** Makes the audio context (again, when the last one died) and the game's outputs on it, and tells the music. The clips carry over: they play on any context. */
function build(): boolean {
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return false;
  const c = new AC();
  ctx = c;
  out = c.createGain();
  out.gain.value = held ? 0 : 1;
  out.connect(c.destination);
  master = c.createGain();
  master.gain.value = volume;
  master.connect(out);
  // Stopped by the phone (not by the game's own pause, whose state change comes with the game away or held).
  c.onstatechange = () => {
    if (c === ctx && !nudging && started && c.state !== 'running' && c.state !== 'closed' && audible()) noteStop(c.state);
  };
  // Sounds cut off with the old context never end, so they're no longer counted.
  voices = 0;
  for (const fn of onStart) fn(c, out);
  return true;
}

/** Re-checks whether the game may be heard (set once sound starts). */
let resync: () => void = () => {};
/** Silences the game while something else is playing (a full-screen ad): its music and sound pause, then carry on. */
let held = false;
export function holdAudio(on: boolean): void {
  held = on;
  // Pausing the audio isn't always enough (a phone has been heard playing the music under an ad), so the game's
  // output is also turned right down, and back up once the ad's closed.
  if (out && ctx) {
    out.gain.cancelScheduledValues(ctx.currentTime);
    out.gain.setValueAtTime(on ? 0 : 1, ctx.currentTime);
    out.gain.value = on ? 0 : 1;
  }
  resync();
}

/** Whether the game may be heard: on screen, not held, and in a browser its window is the one in use. */
function audible(): boolean {
  if (document.hidden || held) return false;
  return Capacitor.isNativePlatform() || document.hasFocus();
}

/** Runs `fn` with the audio context once audio has started (right away if it already has), and again if a new one takes its place. */
export function whenAudioStarts(fn: (ctx: AudioContext, out: AudioNode) => void): void {
  onStart.push(fn);
  if (ctx && out) fn(ctx, out);
}

/**
 * Plays the sound for a moment in the game (or not: when sound effects are off, the moment has no clip, it's too
 * soon after the last one, or too many are playing).
 */
/** The battlefield's sounds, muted while a minigame is open (it has its own). */
let battleOn = true;
export function setBattleSfx(on: boolean): void {
  battleOn = on;
}
export function battleSfx(id: SfxEvent): void {
  if (battleOn) sfx(id);
}

export function sfx(id: SfxEvent): void {
  const spec = SFX[id];
  if (volume <= 0 || !spec.clip || !ctx || !master || ctx.state !== 'running' || document.hidden) return;
  const buf = buffers.get(id);
  if (!buf || voices >= MAX_VOICES) return;
  const now = performance.now();
  if (now - (lastPlayed.get(id) ?? -Infinity) < spec.gap) return;
  lastPlayed.set(id, now);
  if (id !== 'button' && id !== 'tab') lastSpecial = now;
  const src = ctx.createBufferSource();
  src.buffer = buf;
  src.playbackRate.value = pitchRate(spec.pitch) * (1 + (Math.random() * 2 - 1) * spec.jitter);
  const gain = ctx.createGain();
  gain.gain.value = spec.gain;
  src.connect(gain).connect(master);
  voices++;
  const c = ctx;
  src.onended = () => {
    if (c === ctx) voices--;
    gain.disconnect();
  };
  src.start();
}

/** The worker stretching clips, while there are any, and who's waiting for which. */
let stretcher: Worker | null = null;
let stretchId = 0;
const stretching = new Map<number, { done: (channels: Float32Array[]) => void; here: () => void }>();

/**
 * timeStretch in a worker: dozens of clips at start-up (on the web, at the first press) held the game up for as long as
 * they took, seconds on a slow phone. Done here if there's no worker to be had.
 */
function stretchAway(channels: Float32Array[], factor: number, sampleRate: number): Promise<Float32Array[]> {
  return new Promise((done) => {
    const here = () => done(timeStretch(channels, factor, sampleRate));
    try {
      if (!stretcher) {
        stretcher = new Worker(new URL('./stretch.worker.ts', import.meta.url), { type: 'module' });
        stretcher.onmessage = (e: MessageEvent<{ id: number; channels: Float32Array[] }>) => {
          const job = stretching.get(e.data.id);
          stretching.delete(e.data.id);
          job?.done(e.data.channels);
          // All done (nothing new for a while): the worker goes.
          setTimeout(() => {
            if (stretching.size) return;
            stretcher?.terminate();
            stretcher = null;
          }, 5000);
        };
        stretcher.onerror = () => {
          const jobs = [...stretching.values()];
          stretching.clear();
          stretcher = null;
          for (const j of jobs) j.here();
        };
      }
      const id = ++stretchId;
      stretching.set(id, { done, here });
      stretcher.postMessage({ id, channels, factor, sampleRate });
    } catch {
      here();
    }
  });
}

/** A clip stretched so that, played at its pitch shift's rate, it comes out at `length` times as long. */
async function shaped(buf: AudioBuffer, pitch: number, length: number): Promise<AudioBuffer> {
  const factor = stretchFactor(pitch, length);
  if (Math.abs(factor - 1) < 1e-3 || !ctx) return buf;
  const chans = await stretchAway(Array.from({ length: buf.numberOfChannels }, (_, c) => buf.getChannelData(c).slice()), factor, buf.sampleRate);
  const out = ctx.createBuffer(chans.length, chans[0].length, buf.sampleRate);
  chans.forEach((ch, c) => out.getChannelData(c).set(ch));
  return out;
}

/**
 * A button's press sound, played just after the press is handled, so a button with its own sound (Train,
 * Empower, Craft...) plays only that one.
 */
export function pressSound(id: 'button' | 'tab'): void {
  const at = performance.now();
  setTimeout(() => {
    if (lastSpecial < at) sfx(id);
  }, 0);
}
