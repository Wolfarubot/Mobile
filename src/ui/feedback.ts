/**
 * Settings → Submit Feedback: a player's message, sent to a Google Form so every report lands as a row in the
 * Form's Google Sheet (with when it came in). The Form has three "Paragraph" questions: the kind of feedback, the
 * message, and the game details (version, device, progress). Fill in FEEDBACK_FORM with the Form's id and its
 * questions' entry ids to switch it on; until then Send says feedback isn't connected yet.
 *
 * With "Include my save" on, a copy of the save follows as rows of its own: kind "save", the message's reference (it's
 * in the message's own details too) and which part it is, and the save code in the details column. A Sheet's cell holds
 * 50,000 characters, so a longer code goes in parts. Joined in order, the parts load like any save code.
 */
import { encodeSaveCode } from '../core/saveCode';
import { deserialize, serialize, type GameState } from '../core/state';

export const FEEDBACK_KINDS = ['bug', 'qol', 'request', 'other'] as const;
export type FeedbackKind = (typeof FEEDBACK_KINDS)[number];

export const FEEDBACK_MAX = 2000;
/** Seconds between two messages from one player. */
export const FEEDBACK_GAP = 30;

/** The Google Form: its id (from its "/d/e/<id>/viewform" link) and each question's "entry.<n>" field name. */
const FEEDBACK_FORM = {
  id: '1FAIpQLSckZbpsFor7JiDy7B5ZbXbtX-J5poq4pNn0oDAnwX0yvyNDUQ',
  kind: 'entry.217714408',
  message: 'entry.220799006',
  details: 'entry.689421967',
};

export const feedbackReady = (): boolean => !!(FEEDBACK_FORM.id && FEEDBACK_FORM.kind && FEEDBACK_FORM.message && FEEDBACK_FORM.details);

let lastSent = 0;

/** Seconds until another message can go (0: now). */
export function feedbackWait(now = Date.now()): number {
  return Math.max(0, Math.ceil(FEEDBACK_GAP - (now - lastSent) / 1000));
}

/**
 * Sends a message. Resolves once it's away; rejects with 'unavailable' (not connected yet), 'wait' (sent one moments
 * ago) or 'network' (no connection). Google Forms doesn't answer cross-site requests, so a request that goes out is
 * taken as delivered.
 */
export async function sendFeedback(kind: FeedbackKind, message: string, details: string, save?: GameState): Promise<void> {
  if (!feedbackReady()) throw new Error('unavailable');
  if (feedbackWait() > 0) throw new Error('wait');
  // The save as it is now, not as it is once the message has gone.
  const parts = save ? await saveParts(save).catch(() => []) : [];
  const ref = Math.random().toString(36).slice(2, 8).toUpperCase();
  try {
    await post(kind, message.slice(0, FEEDBACK_MAX), parts.length ? `${details} | Save ${ref}` : details);
  } catch {
    throw new Error('network');
  }
  lastSent = Date.now();
  // The message is what matters: it's sent even if its save doesn't make it.
  try {
    for (let i = 0; i < parts.length; i++) await post('save', `${ref} ${i + 1}/${parts.length}`, parts[i]);
  } catch {
    /* sent without it */
  }
}

async function post(kind: string, message: string, details: string): Promise<void> {
  const body = new URLSearchParams({ [FEEDBACK_FORM.kind]: kind, [FEEDBACK_FORM.message]: message, [FEEDBACK_FORM.details]: details });
  await fetch(`https://docs.google.com/forms/d/e/${FEEDBACK_FORM.id}/formResponse`, { method: 'POST', mode: 'no-cors', body });
}

/** Characters of save code a row holds (under a Sheet cell's 50,000), and the most rows one save may take. */
export const SAVE_PART = 45_000;
const SAVE_PARTS_MAX = 6;

/** A copy of the save as code, in parts, without the Hunter's name or the store's receipts. None if it's far too big. */
export async function saveParts(save: GameState): Promise<string[]> {
  const copy = deserialize(serialize(save))!;
  copy.lastSeen = save.lastSeen;
  copy.settings.name = '';
  copy.iapTx = [];
  const code = await encodeSaveCode(copy);
  const parts = code.match(new RegExp(`.{1,${SAVE_PART}}`, 'g')) ?? [];
  return parts.length <= SAVE_PARTS_MAX ? parts : [];
}
