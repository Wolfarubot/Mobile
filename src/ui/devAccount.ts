/**
 * Whose account opens the Dev settings in release builds (every other build always has them): the accounts listed in
 * Firestore as devs/{uid}. The list is kept by hand in the Firebase console (the game can't write it, and an account
 * can only ask about itself: see firestore.rules), so no account is named in the code, and adding or removing one
 * needs no new version.
 *
 * The question is asked when Settings opens, once per account until the game restarts. An account that was on the list
 * is remembered on this device, so Dev is there from the start next time (and offline), and it's asked about again
 * straight away in case it has been taken off.
 */
import { devAccess, setDevAccess } from '../core/devFlags';
import { currentUser, firebaseApp, onAccountChange } from './account';

const KEY = 'dev-account';
const RELEASE = import.meta.env.MODE === 'release';

/** The account asked about since the game started. */
let asked: string | null = null;

/** The last account found on the list, kept on this device. */
let remembered: string | null = (() => {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
})();

function remember(uid: string | null): void {
  remembered = uid;
  try {
    if (uid) localStorage.setItem(KEY, uid);
    else localStorage.removeItem(KEY);
  } catch {
    /* not kept: asked again next time */
  }
}

/** Asks whether the signed-in account is a developer's, and opens or closes the Dev settings to match. True when this opened them. */
export async function checkDevAccount(): Promise<boolean> {
  const uid = currentUser()?.uid;
  if (!RELEASE || !uid || asked === uid) return false;
  asked = uid;
  try {
    const [app, fs] = await Promise.all([firebaseApp(), import('firebase/firestore')]);
    const listed = (await fs.getDocFromServer(fs.doc(fs.getFirestore(app), 'devs', uid))).exists();
    if (listed) remember(uid);
    else if (remembered === uid) remember(null);
    // Signed out (or into another account) meanwhile: the answer isn't about this one.
    if (currentUser()?.uid !== uid) return false;
    const was = devAccess();
    setDevAccess(listed);
    return listed && !was;
  } catch {
    // Offline, or the online service said no: as it was, and asked again the next time Settings opens.
    if (asked === uid) asked = null;
    return false;
  }
}

/** At start-up: Dev follows the signed-in account. */
export function initDevAccount(): void {
  if (!RELEASE) return;
  const check = () => {
    const uid = currentUser()?.uid;
    if (uid !== asked) asked = null;
    const known = !!uid && uid === remembered;
    setDevAccess(known);
    if (known) void checkDevAccount();
  };
  onAccountChange(check);
  check();
}
