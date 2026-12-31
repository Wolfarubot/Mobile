import type { AreaId, MinigameId, SongId } from '../core/balance';
import { nowPlaying, whenAudioStarts } from './sound';

/**
 * Background music: looping tracks in public/music (rendered from the MIDI pack, each cut to exactly one loop
 * with its reverb tail folded back onto the start, so it loops without a seam). Each area has its own track, a
 * Guardian Challenge a battle theme (harder ones for later areas, and the Time Eater its own), and a swarm a
 * goofy chase. Changing track crossfades. A decoded track takes ~20 MB, so only the playing track and the one
 * fading out are kept.
 */
export type TrackId =
  | 'woodForestTown'
  | 'spiritForest'
  | 'maliciousScheme'
  | 'hiddenCavern'
  | 'dangerousCave'
  | 'volcanicCrater'
  | 'dwarvenMine'
  | 'longJourney'
  | 'travelingTheSky'
  | 'royalCastle'
  | 'darkFactory'
  | 'demonKingCastle'
  | 'battleTheme'
  | 'battleTheme2'
  | 'battleTheme3'
  | 'battleTheme4'
  | 'theEvilOne'
  | 'goofyMonster'
  | 'peacefulVillage'
  | 'magicTemple'
  | 'oldMagician'
  | 'livelyCity'
  | 'militaryBase'
  | 'eastTown'
  | 'ancientLibrary'
  | 'unknownIsland'
  | 'pyramid';

/**
 * Each track's file and loop length in seconds (from its MIDI: the last note, to the nearest half beat), and its tempo
 * where a minigame plays to its beat.
 */
const TRACKS: Record<TrackId, { file: string; loop: number; bpm?: number }> = {
  woodForestTown: { file: 'wood-forest-town', loop: 59.4286 },
  spiritForest: { file: 'spirit-forest', loop: 81.2903 },
  maliciousScheme: { file: 'malicious-scheme', loop: 71.2088 },
  hiddenCavern: { file: 'hidden-cavern', loop: 81.8182 },
  dangerousCave: { file: 'dangerous-cave', loop: 79.2857 },
  volcanicCrater: { file: 'volcanic-crater', loop: 85.5445 },
  dwarvenMine: { file: 'dwarven-mine', loop: 50.7692 },
  longJourney: { file: 'long-journey', loop: 45.6923 },
  travelingTheSky: { file: 'traveling-the-sky', loop: 70.073 },
  royalCastle: { file: 'royal-castle', loop: 77.1428 },
  darkFactory: { file: 'dark-factory', loop: 62.8038 },
  demonKingCastle: { file: 'demon-king-castle', loop: 90 },
  battleTheme: { file: 'battle-theme', loop: 60.8219 },
  battleTheme2: { file: 'battle-theme-2', loop: 46.4189 },
  battleTheme3: { file: 'battle-theme-3', loop: 85.0485 },
  battleTheme4: { file: 'battle-theme-4', loop: 85.2175 },
  theEvilOne: { file: 'the-evil-one', loop: 82.649, bpm: 151 },
  goofyMonster: { file: 'goofy-monster', loop: 32 },
  peacefulVillage: { file: 'peaceful-village', loop: 85.5445 },
  magicTemple: { file: 'magic-temple', loop: 55.9223, bpm: 103 },
  oldMagician: { file: 'the-old-magician', loop: 47.5247 },
  livelyCity: { file: 'lively-city', loop: 64.6154 },
  militaryBase: { file: 'military-base', loop: 48.9796 },
  eastTown: { file: 'east-town', loop: 58.7755 },
  ancientLibrary: { file: 'ancient-library', loop: 70.3448 },
  unknownIsland: { file: 'unknown-island', loop: 57.0297 },
  pyramid: { file: 'pyramid', loop: 46.1538, bpm: 104 },
};

/** Each minigame's own track, while it's open (the battlefield's music comes back after). */
export const MINIGAME_MUSIC: Record<MinigameId, TrackId> = {
  huntingPractice: 'peacefulVillage',
  pixieSerenade: 'magicTemple',
  graveRobbing: 'oldMagician',
  puppetShow: 'livelyCity',
  shootingGallery: 'militaryBase',
  forgeStrike: 'eastTown',
  runeMatch: 'ancientLibrary',
  icebreaker: 'unknownIsland',
  // Every track has a home already: these borrow ones that suit them (a factory's clank, a busy town, the open sky).
  clockworkTower: 'darkFactory',
  highOrLow: 'livelyCity',
  meteorBounce: 'travelingTheSky',
};

/** The Pixie Serenade's songs, when it's not its first. (The Evil One is the Time Eater's too; Pyramid only plays here.) */
export const SONG_MUSIC: Record<SongId, TrackId> = { magicTemple: 'magicTemple', pyramid: 'pyramid', theEvilOne: 'theEvilOne' };

/** Each area's own track. */
export const AREA_MUSIC: Record<AreaId, TrackId> = {
  forest: 'woodForestTown',
  glade: 'spiritForest',
  graveyard: 'maliciousScheme',
  crypt: 'hiddenCavern',
  depths: 'dangerousCave',
  caves: 'volcanicCrater',
  mines: 'dwarvenMine',
  peaks: 'longJourney',
  cliffs: 'travelingTheSky',
  fortress: 'royalCastle',
  meteors: 'darkFactory',
  rift: 'demonKingCastle',
};

/** Each area's Guardian Challenge: the battle themes grow fiercer through the areas; the Time Eater has its own. */
export const GUARDIAN_MUSIC: Record<AreaId, TrackId> = {
  forest: 'battleTheme',
  glade: 'battleTheme',
  graveyard: 'battleTheme',
  crypt: 'battleTheme2',
  depths: 'battleTheme2',
  caves: 'battleTheme2',
  mines: 'battleTheme3',
  peaks: 'battleTheme3',
  cliffs: 'battleTheme3',
  fortress: 'battleTheme4',
  meteors: 'battleTheme4',
  rift: 'theEvilOne',
};

/** A swarm event's track. */
export const SWARM_MUSIC: TrackId = 'goofyMonster';

/** Music's gain at full volume: it sits under the sound effects. */
const MAX_GAIN = 0.6;
const FADE_SEC = 1.5;

/** Music volume, 0 (off) to 1 (Settings: Audio and Music together). */
let volume = 0.56;
let ctx: AudioContext | null = null;
let bus: GainNode | null = null;
/** The track that should be playing, and the one that is. */
let wanted: TrackId | null = null;
let playing: { id: TrackId; src: AudioBufferSourceNode; gain: GainNode; at: number; pos: number; rate: number; delay: number } | null = null;
const buffers = new Map<TrackId, AudioBuffer>();
const loading = new Set<TrackId>();
/** Tracks fading out (kept until they've stopped). */
const fading = new Set<TrackId>();

export function setMusicVolume(v: number): void {
  volume = v;
  if (bus && ctx) bus.gain.setTargetAtTime(v * MAX_GAIN, ctx.currentTime, 0.05);
  update();
}

/** Asks for a track (or silence); it plays once audio has started and the track has loaded. */
/** How fast music plays (a minigame speeding its song up); 1 is normal. */
let rate = 1;

/**
 * Speeds the playing track up (or back down): its tempo and pitch both follow, and later tracks start at this rate.
 * A change too small to hear waits until it adds up (a minigame asks every frame, and each change is one more for the
 * audio to keep track of); `musicClock` goes by the rate it's really playing at.
 */
export function setMusicRate(r: number): void {
  rate = r;
  if (!playing || !ctx || r === playing.rate || (r !== 1 && Math.abs(r - playing.rate) < 0.005)) return;
  playing.pos += (ctx.currentTime - playing.at) * playing.rate;
  playing.at = ctx.currentTime;
  playing.rate = r;
  playing.src.playbackRate.setValueAtTime(r, ctx.currentTime);
}

/**
 * The playing track's beat clock, if it's this one and it has a tempo: seconds of the song heard so far (counted on
 * past its loops, which are whole bars, and behind by the speakers' delay) and its seconds per beat. Null while it
 * isn't playing (still loading, or the music's off).
 */
export function musicClock(id: TrackId): { pos: number; beat: number } | null {
  const bpm = TRACKS[id].bpm;
  if (!ctx || !bpm || playing?.id !== id) return null;
  return { pos: playing.pos + (ctx.currentTime - playing.at - playing.delay) * playing.rate, beat: 60 / bpm };
}

/** How far the speakers run behind the context, in seconds (more over Bluetooth). Asked once a song, not every frame. */
function speakerDelay(c: AudioContext): number {
  const said = (c as AudioContext & { outputLatency?: number }).outputLatency || c.baseLatency || 0;
  return said > 0 ? Math.min(0.5, said) : 0;
}

/** A track's seconds per beat, if it has a tempo. */
export const trackBeat = (id: TrackId): number | null => (TRACKS[id].bpm ? 60 / TRACKS[id].bpm! : null);

export function playMusic(id: TrackId | null): void {
  asked = id;
  const next = override ?? id;
  if (next === wanted) return;
  wanted = next;
  update();
}

/** A track that plays over whatever the battlefield asks for (a minigame's), or null to give the battlefield's back. */
let override: TrackId | null = null;
let asked: TrackId | null = null;
export function overrideMusic(id: TrackId | null): void {
  override = id;
  playMusic(asked);
}

// Again with a new context when the phone kills the last one: the music starts over on it.
whenAudioStarts((c, out) => {
  ctx = c;
  playing = null;
  fading.clear();
  loading.clear();
  bus = c.createGain();
  bus.gain.value = volume * MAX_GAIN;
  bus.connect(out);
  update();
});

/** Starts the playing track again from its beginning, at once (a song its game follows note by note). */
export function restartMusic(): void {
  if (!playing) return;
  fadeOut(0.06);
  update(0.03);
}

function update(fadeIn = FADE_SEC): void {
  if (!ctx || !bus) return;
  const id = volume <= 0 ? null : wanted;
  if (playing?.id === id) return;
  if (!id) return fadeOut();
  const buf = buffers.get(id);
  if (!buf) return load(id);
  fadeOut();
  const src = ctx.createBufferSource();
  src.buffer = buf;
  // Some decoders add a few ms of silence at the start: loop from the first sound, exactly one loop long.
  const lead = leadIn(buf);
  src.loop = true;
  src.loopStart = lead;
  src.loopEnd = Math.min(buf.duration, lead + TRACKS[id].loop);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, ctx.currentTime);
  gain.gain.linearRampToValueAtTime(1, ctx.currentTime + fadeIn);
  src.connect(gain).connect(bus);
  src.start(0, lead);
  // Where the track is: `pos` seconds of it played by the context's time `at`, going at `rate`.
  playing = { id, src, gain, at: ctx.currentTime, pos: 0, rate: 1, delay: TRACKS[id].bpm ? speakerDelay(ctx) : 0 };
  nowPlaying(id);
  if (rate !== 1) setMusicRate(rate);
  // Keep only what's playing and what's fading out.
  for (const k of buffers.keys()) if (k !== id && !fading.has(k)) buffers.delete(k);
}

function fadeOut(sec = FADE_SEC): void {
  if (!playing || !ctx) return;
  const { id, src, gain } = playing;
  playing = null;
  fading.add(id);
  gain.gain.cancelScheduledValues(ctx.currentTime);
  gain.gain.setValueAtTime(gain.gain.value, ctx.currentTime);
  gain.gain.linearRampToValueAtTime(0, ctx.currentTime + sec);
  src.stop(ctx.currentTime + sec + 0.05);
  src.onended = () => {
    gain.disconnect();
    fading.delete(id);
    if (playing?.id !== id) buffers.delete(id);
  };
}

function load(id: TrackId): void {
  if (loading.has(id) || !ctx) return;
  loading.add(id);
  fetch(`${import.meta.env.BASE_URL}music/${TRACKS[id].file}.mp3`)
    .then((r) => r.arrayBuffer())
    .then((data) => ctx!.decodeAudioData(data))
    .then((buf) => {
      loading.delete(id);
      // Only keep it if it's still wanted (the player may have moved on while it loaded).
      if (wanted !== id) return;
      buffers.set(id, buf);
      update();
    })
    .catch(() => {
      loading.delete(id);
      // Still wanted: another go shortly, rather than silence until the next change of track.
      setTimeout(() => wanted === id && update(), RETRY_MS);
    });
}
const RETRY_MS = 3000;

/** Seconds of decoder padding before the first sound (at most ~0.06s; the tracks start on a note). */
function leadIn(buf: AudioBuffer): number {
  const d = buf.getChannelData(0);
  const max = Math.min(d.length, Math.round(buf.sampleRate * 0.06));
  for (let i = 0; i < max; i++) if (Math.abs(d[i]) > 1e-4) return i / buf.sampleRate;
  return 0;
}
