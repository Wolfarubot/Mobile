/**
 * Dev switches (Settings → Dev), set by the UI from this device's storage; off everywhere else (tests, the pacing
 * bot, players). `expert`: every minigame's Expert version open, whatever the save. `energy`: events cost no energy.
 */
export const DEV_FLAGS = { expert: false, energy: false };

/** Outside release builds the Dev settings are always open. */
const ALWAYS = import.meta.env.MODE !== 'release';
let open = ALWAYS;
const listeners = new Set<() => void>();

/** The Dev settings (and dev-only tools) are open: always outside release builds, and in them for a developer's account (src/ui/devAccount.ts). */
export const devAccess = (): boolean => open;

/** Opens or closes them, as accounts sign in and out (outside release builds they stay open). */
export function setDevAccess(on: boolean): void {
  if (open === (on || ALWAYS)) return;
  open = on || ALWAYS;
  for (const f of listeners) f();
}

/** Calls `f` whenever the Dev settings open or close. */
export function onDevAccess(f: () => void): void {
  listeners.add(f);
}
