import { Capacitor } from '@capacitor/core';
import { ScreenOrientation, type OrientationLockType } from '@capacitor/screen-orientation';
import type { Orientation } from '../core/state';

/**
 * Settings → Orientation on the phone app: Rotate follows the phone (and its own rotation lock); Portrait, and
 * Landscape left or right (the top of the phone pointing that way), hold the screen there. In a browser it
 * tries the same through the Screen Orientation API, which most only allow in full screen, so it may do nothing.
 */
const LOCKS: Record<Exclude<Orientation, 'rotate'>, OrientationLockType> = {
  portrait: 'portrait-primary',
  landscapeLeft: 'landscape-primary',
  landscapeRight: 'landscape-secondary',
};

/** The setting last applied, to go back to after a minigame. */
let setting: Orientation = 'rotate';

/**
 * Which way round the screen is now. The orientation plugin reads it from the display's rotation and takes an
 * unrotated display to be portrait, which is wrong on a screen that is landscape at rest (an unfolded wide foldable,
 * a tablet): it would turn the game sideways. The web view's own reading knows the screen's natural shape; and if it
 * disagrees with the window's shape, the shape wins.
 */
function currentType(): OrientationLockType {
  const wide = window.innerWidth > window.innerHeight;
  const t = (screen.orientation?.type ?? '') as OrientationLockType;
  if (t && t.startsWith('landscape') === wide) return t;
  return wide ? 'landscape-primary' : 'portrait-primary';
}

/** Holds open (a minigame, an ad): the screen is released only once the last is let go. */
let holds = 0;

/**
 * Holds the screen the way round it is now (while a minigame or an ad plays, so turning the phone, or an ad that
 * wants portrait, can't reshape the game). `releaseOrientation` goes back to the Orientation setting.
 */
export function holdOrientation(): void {
  holds++;
  if (holds > 1 || setting !== 'rotate') return; // already held, or locked one way round
  const type = currentType();
  if (Capacitor.isNativePlatform()) {
    void ScreenOrientation.lock({ orientation: type }).catch(() => {});
    return;
  }
  const so = screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> };
  try {
    void so?.lock?.(type).catch(() => {});
  } catch {
    // Not supported here.
  }
}

export function releaseOrientation(): void {
  holds = Math.max(0, holds - 1);
  if (!holds) applyOrientation(setting);
}

export function applyOrientation(o: Orientation): void {
  setting = o;
  if (Capacitor.isNativePlatform()) {
    void (o === 'rotate' ? ScreenOrientation.unlock() : ScreenOrientation.lock({ orientation: LOCKS[o] })).catch(() => {});
    return;
  }
  const so = screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> };
  try {
    if (o === 'rotate') so?.unlock?.();
    else void so?.lock?.(LOCKS[o]).catch(() => {});
  } catch {
    // Not supported here.
  }
}
