/**
 * Leaderboards: every minigame (its normal and Expert versions) and each Boss Rush event has a board, kept three
 * ways: today's, this week's and all-time. Days and weeks are UTC (a week starts on Monday), so everyone shares the
 * same board whatever their time zone.
 *
 * Players show up under a generated name ("Swift Wolf #4821"): two words from fixed lists and a number, made from
 * their account id and how many times they've rerolled it. Nobody types a name, so there's nothing to filter or
 * report. The database rules (firestore.rules) accept only names built from these same lists, and scores within
 * each board's bounds (`BOARDS`): tests/leaderboards.test.ts checks the two agree.
 *
 * Pure data and maths: the online side is src/ui/leaderboard.ts.
 */
import { EVENTS, eventDef, type MinigameId, parOf, SONGS, type SongId } from './balance';

export type Period = 'day' | 'week' | 'all';
export const PERIODS: Period[] = ['day', 'week', 'all'];

export interface Board {
  /** `<minigame>` or `<minigame>-x` (Expert), or the Boss Rush event's id. */
  id: string;
  /** The event whose name and icon it shows. */
  event: string;
  expert: boolean;
  /** Lower is better (a time). */
  low: boolean;
  /** The bounds a score must sit in to be accepted. */
  min: number;
  max: number;
  /** The Pixie Serenade's song it's for (its first song's boards are the game's own, from before it had others). */
  song?: SongId;
}

/** Games that took over another's id, but whose scores aren't the old one's: they have boards of their own. */
const NEW_BOARDS: Partial<Record<MinigameId, string>> = { shootingGallery: 'ricochet', icebreaker: 'spiritSlide', clockworkTower: 'golemWorks', meteorBounce: 'normStampede' };
const boardId = (mg: MinigameId): string => NEW_BOARDS[mg] ?? mg;

/** The other songs' boards. */
const SONG_BOARDS: Partial<Record<SongId, string>> = { pyramid: 'pixiePyramid', theEvilOne: 'pixieEvilOne' };

/** A score past every star by this much is out of reach (the boards' cap). */
const CAP_OVER_STARS = 20;
/** Spirit Slide goes on as long as the hearts do, and a good run goes a long way past its stars. */
const LONG_RUNS: Partial<Record<MinigameId, number>> = { icebreaker: 60 };

function minigameBoards(): Board[] {
  const out: Board[] = [];
  for (const ev of EVENTS) {
    if (ev.kind !== 'minigame' || ev.echo || !ev.minigame) continue;
    const top = (expert: boolean, song?: SongId) => {
      const par = expert ? (ev.blessing ? ev.blessing.tiers[1] : parOf(ev, song)) * 2.75 : ev.blessing ? Math.max(...ev.blessing.tiers) : parOf(ev, song) * 1.5;
      // Rounded up to a round number, so the database rules read cleanly.
      const cap = par * (LONG_RUNS[ev.minigame!] ?? CAP_OVER_STARS);
      const step = 10 ** Math.floor(Math.log10(cap));
      return Math.ceil(cap / step) * step;
    };
    const id = boardId(ev.minigame);
    out.push({ id, event: ev.id, expert: false, low: false, min: 1, max: top(false) });
    out.push({ id: `${id}-x`, event: ev.id, expert: true, low: false, min: 1, max: top(true) });
    if (ev.minigame !== 'pixieSerenade') continue;
    for (const { id: song } of SONGS) {
      const sid = SONG_BOARDS[song];
      if (sid) for (const expert of [false, true]) out.push({ id: expert ? `${sid}-x` : sid, event: ev.id, expert, low: false, min: 1, max: top(expert, song), song });
    }
  }
  return out;
}

function rushBoards(): Board[] {
  return EVENTS.filter((e) => e.kind === 'rush').map((e) =>
    e.rush === 'assault'
      ? { id: e.id, event: e.id, expert: false, low: false, min: 1, max: 20 }
      : // A time in whole seconds: every Guardian takes at least a second to bring down.
        { id: e.id, event: e.id, expert: false, low: true, min: e.rush === 'timeAttack' ? 12 : 2, max: e.duration ?? 600 },
  );
}

export const BOARDS: Board[] = [...minigameBoards(), ...rushBoards()];
const BY_ID = new Map(BOARDS.map((b) => [b.id, b]));
export const boardDef = (id: string): Board | undefined => BY_ID.get(id);

/** The board a finished play goes on: a minigame's (the Rift Echo's go on the game it's playing), or a Boss Rush event's. */
export function boardFor(eventId: string, expert = false, song?: SongId): Board | undefined {
  const ev = eventDef(eventId);
  if (ev?.kind === 'rush') return BY_ID.get(ev.id);
  if (ev?.kind !== 'minigame' || !ev.minigame) return undefined;
  const id = (song && ev.minigame === 'pixieSerenade' && SONG_BOARDS[song]) || boardId(ev.minigame);
  return BY_ID.get(expert ? `${id}-x` : id);
}

/** A minigame's two boards. */
export const minigameBoardIds = (mg: MinigameId): [string, string] => [boardId(mg), `${boardId(mg)}-x`];

/** Is `a` a better score than `b` on this board? */
export const better = (board: Board, a: number, b: number | undefined): boolean => b === undefined || (board.low ? a < b : a > b);

export const validScore = (board: Board, score: number): boolean => Number.isInteger(score) && score >= board.min && score <= board.max;

const DAY_MS = 86_400_000;
/** The UTC day number (days since 1 January 1970). */
export const dayNumber = (now: number): number => Math.floor(now / DAY_MS);
/** The UTC week number: weeks since the Monday before 1 January 1970 (a Thursday). */
export const weekNumber = (now: number): number => Math.floor((dayNumber(now) + 3) / 7);

/** A board's period, as its key in the database: `d<day>`, `w<week>` or `all`. */
export function periodKey(period: Period, now: number): string {
  return period === 'day' ? `d${dayNumber(now)}` : period === 'week' ? `w${weekNumber(now)}` : 'all';
}

/** When a period ends (ms); all-time never does. */
export function periodEnds(period: Period, now: number): number {
  if (period === 'day') return (dayNumber(now) + 1) * DAY_MS;
  if (period === 'week') return ((weekNumber(now) + 1) * 7 - 3) * DAY_MS;
  return Infinity;
}

/** The database document holding a board's period: lb/<board>~<period>/s/<uid>. */
export const boardKey = (board: string, period: Period, now: number): string => `${board}~${periodKey(period, now)}`;

// ---- Generated names ----

export const NAME_ADJECTIVES = [
  'Swift', 'Brave', 'Mossy', 'Ember', 'Frosty', 'Lucky', 'Silent', 'Golden', 'Shadow', 'Stormy', 'Clever', 'Mighty',
  'Gentle', 'Wild', 'Rusty', 'Starry', 'Misty', 'Bold', 'Nimble', 'Quiet', 'Sunny', 'Cosmic', 'Crimson', 'Azure',
  'Sly', 'Jolly', 'Steady', 'Fierce', 'Sleepy', 'Hasty', 'Witty', 'Hidden', 'Ancient', 'Gilded', 'Velvet', 'Thorny',
  'Glowing', 'Wandering', 'Daring', 'Mystic',
] as const;

export const NAME_NOUNS = [
  'Wolf', 'Slime', 'Pixie', 'Golem', 'Raven', 'Fox', 'Bat', 'Wisp', 'Hunter', 'Ranger', 'Bard', 'Druid', 'Knight',
  'Sprite', 'Owl', 'Toad', 'Spider', 'Wraith', 'Imp', 'Yeti', 'Griffin', 'Comet', 'Lancer', 'Ghoul', 'Mimic', 'Beetle',
  'Falcon', 'Badger', 'Serpent', 'Phoenix', 'Gargoyle', 'Sparrow', 'Mole', 'Lynx', 'Bear', 'Moth', 'Hare', 'Drake',
  'Specter', 'Tinker',
] as const;

/** A small, steady hash (FNV-1a) of a string. */
function hash(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

/** The name an account shows on the boards: its id and reroll count always give the same one. */
export function boardName(uid: string, roll: number): string {
  const a = hash(`${uid}:${roll}:a`);
  const n = hash(`${uid}:${roll}:n`);
  const d = hash(`${uid}:${roll}:d`);
  return `${NAME_ADJECTIVES[a % NAME_ADJECTIVES.length]} ${NAME_NOUNS[n % NAME_NOUNS.length]} #${String(d % 10000).padStart(4, '0')}`;
}
