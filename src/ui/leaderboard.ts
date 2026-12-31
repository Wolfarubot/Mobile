/**
 * Leaderboards online (the boards themselves, periods and names: core/leaderboards.ts). Each board's period is a
 * Firestore collection, lb/<board>~<period>/s, holding one document per account (its uid): the score, the account's
 * generated name, when it was set, and, on a day's or week's board, when it may be cleared away (`expireAt`, for a
 * Firestore TTL policy on the `s` collection group). The database rules (firestore.rules) let an account write only
 * its own entry, only a better score than it had (or the same one, to change its name), never two within a couple
 * of seconds, and only into today's, this week's or the all-time board.
 *
 * Signed in, every finished play goes up on the boards it beats (this device remembers its best on each, so a play
 * that isn't one costs nothing). The first time an account is seen on a device, its all-time bests from the save go
 * up too, so records set before the boards existed count. Anyone can look at the boards; only signed-in players
 * are on them.
 */
import { txt } from '../core/textRegistry';
import './texts';
import { ACCOUNTS_READY, currentUser, firebaseApp, onAccountChange, onBeforeDelete } from './account';
import { BOARDS, PERIODS, boardDef, boardFor, boardKey, boardName, better, periodEnds, periodKey, validScore, type Board, type Period } from '../core/leaderboards';
import { eventDef, songDef, type SongId } from '../core/balance';
import type { GameState } from '../core/state';

/** How many places a board shows. */
export const TOP_N = 50;
/** A day's or week's entry may be cleared this long after its period ends. */
const KEEP_MS = 7 * 86_400_000;
const CACHE_KEY = 'pocket-hunter-lb';

export interface Entry {
  uid: string;
  name: string;
  score: number;
  rank: number;
}

export interface BoardView {
  top: Entry[];
  /** Everyone on it. */
  total: number;
  /** Your place, when you're on it. */
  me: { score: number; rank: number } | null;
}

interface Hooks {
  state: () => GameState;
  save: () => void;
}

let hooks: Hooks | null = null;
/** Writes still on their way, per board (a rank check waits for them). */
const pending = new Map<string, Promise<void>>();

const uidNow = (): string | null => {
  const u = currentUser();
  return ACCOUNTS_READY && u && !u.uid.startsWith('dev-') ? u.uid : null;
};

/** Signed in (so your scores can go up). */
export const signedIn = (): boolean => uidNow() !== null;
/** Leaderboard uploads are on (Settings; asked after a first minigame). */
export const uploadsOn = (): boolean => hooks?.state().settings.lbUpload === true;
/** Signed in with uploads on: your scores go up. */
export const onBoards = (): boolean => signedIn() && uploadsOn();

/** Plays finished while uploads were off or undecided this session (each board's best), sent if they're turned on. */
const held = new Map<string, { eventId: string; expert: boolean; score: number; song?: SongId }>();

/** Your name on the boards (null while signed out). */
export function myBoardName(): string | null {
  const uid = uidNow();
  return uid && hooks ? boardName(uid, hooks.state().lbRoll) : null;
}

let emulated = false;
async function store() {
  const [app, fs] = await Promise.all([firebaseApp(), import('firebase/firestore')]);
  const db = fs.getFirestore(app);
  // Dev builds only: `localStorage['lb-emulator'] = '127.0.0.1:8085'` reads and writes the local Firestore emulator.
  const emu = import.meta.env.DEV ? localStorage.getItem('lb-emulator') : null;
  if (emu && !emulated) {
    emulated = true;
    const [host, port] = emu.split(':');
    fs.connectFirestoreEmulator(db, host, Number(port));
  }
  return { fs, db };
}

// ---- This device's best on each board (so only better plays are written), per account ----

type Cache = Record<string, number>;

function readCache(uid: string): Cache {
  try {
    const all = JSON.parse(localStorage.getItem(CACHE_KEY) ?? '{}') as Record<string, Cache>;
    const mine = all[uid] ?? {};
    // Days and weeks gone by are dropped.
    const now = Date.now();
    const live = new Set(['all', periodKey('day', now), periodKey('week', now)]);
    return Object.fromEntries(Object.entries(mine).filter(([k]) => live.has(k.split('~')[1])));
  } catch {
    return {};
  }
}

function writeCache(uid: string, c: Cache): void {
  try {
    const all = JSON.parse(localStorage.getItem(CACHE_KEY) ?? '{}') as Record<string, Cache>;
    all[uid] = c;
    localStorage.setItem(CACHE_KEY, JSON.stringify(all));
  } catch {
    /* private mode: every play is tried, and the rules turn away the ones that aren't better */
  }
}

/** Puts a score on one board period. True if it's there (now or already). */
async function put(uid: string, board: Board, period: Period, score: number, force = false): Promise<boolean> {
  const now = Date.now();
  const key = boardKey(board.id, period, now);
  const cache = readCache(uid);
  if (!force && !better(board, score, cache[key])) return true;
  const { fs, db } = await store();
  const ref = fs.doc(db, 'lb', key, 's', uid);
  const data: Record<string, unknown> = { score, name: boardName(uid, hooks!.state().lbRoll), at: fs.serverTimestamp() };
  if (period !== 'all') data.expireAt = fs.Timestamp.fromMillis(periodEnds(period, now) + KEEP_MS);
  try {
    await fs.setDoc(ref, data);
    writeCache(uid, { ...readCache(uid), [key]: score });
    return true;
  } catch {
    // Turned away: most likely the board already holds a better score of yours (from another device). Keep that.
    try {
      const snap = await fs.getDoc(ref);
      const had = snap.exists() ? (snap.data().score as number) : undefined;
      if (typeof had === 'number') writeCache(uid, { ...readCache(uid), [key]: had });
    } catch {
      /* offline: tried again next play */
    }
    return false;
  }
}

/** A finished play (from the game's 'score' event): up on every board period it beats. */
export function submitScore(eventId: string, expert: boolean, score: number, song?: SongId): void {
  const uid = uidNow();
  const board = boardFor(eventId, expert, song);
  if (!board || !validScore(board, score)) return;
  if (!uid || !uploadsOn()) {
    const h = held.get(board.id);
    if (!h || better(board, score, h.score)) held.set(board.id, { eventId, expert, score, song });
    return;
  }
  const before = pending.get(board.id) ?? Promise.resolve();
  const p = before.then(async () => {
    for (const period of PERIODS) await put(uid, board, period, score).catch(() => false);
  });
  pending.set(board.id, p);
}

/** Your all-time bests from the save, each board's. */
function savedBests(s: GameState): Array<[Board, number]> {
  const out: Array<[Board, number]> = [];
  for (const b of BOARDS) {
    const st = s.events[b.event];
    const v = b.song ? s.songs[b.expert ? 'bestExpert' : 'best'][b.song] : b.expert ? st?.bestExpert : st?.best;
    if (typeof v === 'number' && Number.isFinite(v) && validScore(b, Math.round(v))) out.push([b, Math.round(v)]);
  }
  return out;
}

/** Signed in on this device: the save's all-time bests go up (those the boards don't have yet). */
async function backfill(uid: string): Promise<void> {
  if (!uploadsOn()) return;
  // Plays from this session before uploads were on (or before signing in): today's and this week's boards too.
  for (const [, h] of held) submitScore(h.eventId, h.expert, h.score, h.song);
  held.clear();
  for (const [b, v] of savedBests(hooks!.state())) await put(uid, b, 'all', v).catch(() => false);
}

/** Settings → Leaderboard uploads (or the question after a first minigame). Turning them on sends what's waiting. */
export function setUploads(on: boolean): void {
  if (!hooks) return;
  hooks.state().settings.lbUpload = on;
  hooks.save();
  const uid = uidNow();
  if (on && uid) void backfill(uid).catch(() => {});
}

/** Where a score places on a board today, this week and all-time (your own entry counts only if it's better). */
export async function scoreRanks(eventId: string, expert: boolean, score: number, song?: SongId): Promise<Record<Period, number> | null> {
  const board = boardFor(eventId, expert, song);
  if (!board || !ACCOUNTS_READY || !validScore(board, score)) return null;
  await pending.get(board.id)?.catch(() => {});
  const { fs, db } = await store();
  const now = Date.now();
  try {
    const counts = await Promise.all(
      PERIODS.map((p) => fs.getCountFromServer(fs.query(fs.collection(db, 'lb', boardKey(board.id, p, now), 's'), fs.where('score', board.low ? '<' : '>', score)))),
    );
    return Object.fromEntries(PERIODS.map((p, i) => [p, counts[i].data().count + 1])) as Record<Period, number>;
  } catch {
    return null;
  }
}

/** A new name: your entries on the boards you're on now take it too. */
export async function rerollName(): Promise<string | null> {
  const uid = uidNow();
  if (!uid || !hooks) return null;
  hooks.state().lbRoll++;
  hooks.save();
  const cache = readCache(uid);
  const now = Date.now();
  for (const [key, score] of Object.entries(cache)) {
    const [id, pk] = key.split('~');
    const board = boardDef(id);
    const period = PERIODS.find((p) => periodKey(p, now) === pk);
    if (board && period) await put(uid, board, period, score, true).catch(() => false);
  }
  return myBoardName();
}

/** A board period's top places, how many are on it, and your place. */
export async function loadBoard(boardId: string, period: Period): Promise<BoardView> {
  const board = boardDef(boardId);
  if (!board || !ACCOUNTS_READY) throw new Error('unavailable');
  await pending.get(boardId)?.catch(() => {});
  const { fs, db } = await store();
  const col = fs.collection(db, 'lb', boardKey(boardId, period, Date.now()), 's');
  const [snap, count] = await Promise.all([fs.getDocs(fs.query(col, fs.orderBy('score', board.low ? 'asc' : 'desc'), fs.limit(TOP_N))), fs.getCountFromServer(col)]);
  const top: Entry[] = [];
  let rank = 0;
  let last: number | null = null;
  snap.docs.forEach((d, i) => {
    const v = d.data() as { name?: unknown; score?: unknown };
    if (typeof v.score !== 'number') return;
    // Ties share a place.
    if (v.score !== last) rank = i + 1;
    last = v.score;
    top.push({ uid: d.id, name: typeof v.name === 'string' ? v.name : '???', score: v.score, rank });
  });
  const uid = uidNow();
  let me: BoardView['me'] = null;
  if (uid) {
    const mine = top.find((e) => e.uid === uid);
    if (mine) me = { score: mine.score, rank: mine.rank };
    else {
      const own = await fs.getDoc(fs.doc(col, uid));
      const score = own.exists() ? (own.data().score as number) : undefined;
      if (typeof score === 'number') {
        const ahead = await fs.getCountFromServer(fs.query(col, fs.where('score', board.low ? '<' : '>', score)));
        me = { score, rank: ahead.data().count + 1 };
      }
    }
  }
  return { top, total: count.data().count, me };
}

/** A board's title: its event's name, and Expert. */
export function boardTitle(boardId: string): string {
  const b = boardDef(boardId);
  if (!b) return boardId;
  return `${eventDef(b.event).name}${b.song ? ` · ${songDef(b.song).name}` : ''}${b.expert ? txt('leaderboard.boardTitle.expert') : ''}`;
}

/** Starts the boards: backfills an account's records when it signs in on this device. */
export function initLeaderboards(h: Hooks): void {
  hooks = h;
  let seen: string | null = null;
  const check = () => {
    const uid = uidNow();
    if (uid === seen) return;
    seen = uid;
    if (uid) void backfill(uid).catch(() => {});
  };
  onAccountChange(check);
  check();
  // Deleting the account takes its entries with it (those this device knows of: all-time, today's and this week's).
  onBeforeDelete(async (uid) => {
    const { fs, db } = await store();
    const now = Date.now();
    const keys = new Set([...Object.keys(readCache(uid)), ...BOARDS.flatMap((b) => PERIODS.map((p) => boardKey(b.id, p, now)))]);
    await Promise.all([...keys].map((k) => fs.deleteDoc(fs.doc(db, 'lb', k, 's', uid)).catch(() => {})));
    writeCache(uid, {});
  });
}
