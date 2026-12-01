/**
 * Dev switches (Settings → Dev), set by the UI from this device's storage; off everywhere else (tests, the pacing
 * bot, players). `expert`: every minigame's Expert version open, whatever the save. `energy`: events cost no energy.
 */
export const DEV_FLAGS = { expert: false, energy: false };

/** Naming your Hunter this opens the Dev settings (in every build). */
export const DEV_NAME = '8675309';
/** The Dev settings (and dev-only tools) are open: always outside release builds, and in them for the Dev name. */
export const devAccess = (name: string): boolean => import.meta.env.MODE !== 'release' || name.trim() === DEV_NAME;
