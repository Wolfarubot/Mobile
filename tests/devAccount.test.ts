import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

/** The signed-in account, the online list of developers' accounts, and what this device keeps, all stand-ins. */
let uid: string | null;
let listed: Set<string>;
let online: boolean;
let asks: string[];
let kept: Map<string, string>;
let changed: Array<() => void>;

vi.mock('../src/ui/account', () => ({
  currentUser: () => (uid ? { uid } : null),
  firebaseApp: async () => ({}),
  onAccountChange: (f: () => void) => changed.push(f),
}));
vi.mock('firebase/firestore', () => ({
  getFirestore: () => ({}),
  doc: (_db: unknown, ...path: string[]) => path.join('/'),
  getDocFromServer: async (path: string) => {
    asks.push(path);
    if (!online) throw new Error('offline');
    return { exists: () => listed.has(path) };
  },
}));

/** The game started afresh (on the same device), as a store build unless told otherwise. */
async function start(mode = 'release') {
  vi.resetModules();
  vi.stubEnv('MODE', mode);
  changed = [];
  const flags = await import('../src/core/devFlags');
  const dev = await import('../src/ui/devAccount');
  dev.initDevAccount();
  return { open: flags.devAccess, check: dev.checkDevAccount };
}
async function signIn(as: string | null) {
  uid = as;
  for (const f of changed) f();
  await new Promise((r) => setTimeout(r));
}

describe("the Dev settings in store builds: only for a developer's account", () => {
  beforeEach(() => {
    uid = null;
    listed = new Set(['devs/me']);
    online = true;
    asks = [];
    kept = new Map();
    vi.stubGlobal('localStorage', { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => kept.set(k, v), removeItem: (k: string) => kept.delete(k) });
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('closed for everyone else, asking about an account once; always open outside store builds', async () => {
    const g = await start();
    expect(g.open()).toBe(false);
    expect(await g.check()).toBe(false);
    expect(asks).toEqual([]);
    await signIn('someone');
    // Nobody is asked about until Settings opens.
    expect(asks).toEqual([]);
    expect(await g.check()).toBe(false);
    expect(await g.check()).toBe(false);
    expect(asks).toEqual(['devs/someone']);
    expect(g.open()).toBe(false);
    expect((await start('development')).open()).toBe(true);
  });

  it('opens for a listed account, closes when it signs out, and is there from the start next time, even offline', async () => {
    let g = await start();
    await signIn('me');
    expect(g.open()).toBe(false);
    expect(await g.check()).toBe(true);
    expect(g.open()).toBe(true);
    await signIn(null);
    expect(g.open()).toBe(false);
    await signIn('someone');
    expect(g.open()).toBe(false);
    online = false;
    uid = null;
    g = await start();
    expect(g.open()).toBe(false);
    await signIn('me');
    expect(g.open()).toBe(true);
  });

  it('closes once the account is taken off the list, and asks again after being offline', async () => {
    let g = await start();
    await signIn('me');
    online = false;
    expect(await g.check()).toBe(false);
    online = true;
    expect(await g.check()).toBe(true);
    listed.clear();
    g = await start();
    await signIn('me');
    expect(g.open()).toBe(false);
    expect(kept.size).toBe(0);
  });

  it('the database lets the game ask about its own account only, and never change the list', () => {
    const rules = readFileSync('firestore.rules', 'utf8');
    const block = rules.match(/match \/devs\/\{uid\} \{([^}]*)\}/)![1];
    expect(block.trim()).toBe('allow get: if request.auth != null && request.auth.uid == uid;');
  });
});
