import { GEAR_SPRITES } from '../core/gearSprites';
import { MATERIAL_SPRITES } from '../core/materialSprites';
import { NODE_SPRITES } from '../core/nodeSprites';
import { unboundBase } from '../core/balance';
import type { GameState } from '../core/state';
import { gearIconUrl } from '../render/sprites';

/**
 * Pictures loaded ahead, from the loading screen on, so a page's icons are there the moment it's opened rather than
 * popping in one by one (the Crafting list alone shows some 400). The ones held in memory are only small files: each is
 * decoded when it's first shown.
 */

/** How many load at once behind the loading screen, and after it (so they don't get in the way of play). */
const AT_ONCE = 24;
const AT_ONCE_PLAYING = 3;

/** Kept, so the browser keeps them too. */
const kept: HTMLImageElement[] = [];

/** Every icon, the ones a save is likeliest to show first: the menus', its gear, materials; then all other gear and skills. */
export function iconKeys(s: GameState): string[] {
  const owned = s.inventory.map((it) => GEAR_SPRITES[unboundBase(it.base as never) as string]);
  return [...new Set([...__ICONS__, ...owned, ...Object.values(MATERIAL_SPRITES), ...Object.values(GEAR_SPRITES), ...Object.values(NODE_SPRITES)].filter((k) => !!k))];
}

/** Starts loading them all, in order. `icons` resolves once every icon is in; `play()` slows the rest down. */
export function warmPictures(s: GameState): { icons: Promise<void>; play: () => void } {
  const icons = iconKeys(s).map((k) => gearIconUrl(k)!);
  // After the icons, the small pictures in some public/ folders: menus, the market, effects, Hunters, minigames.
  const urls = [...icons, ...__PICTURES__.map((f) => `${import.meta.env.BASE_URL}${f}`)];
  let next = 0;
  let going = 0;
  let left = icons.length;
  let most = AT_ONCE;
  let done!: () => void;
  const ready = new Promise<void>((r) => (done = r));
  if (!left) done();
  const pump = (): void => {
    while (going < most && next < urls.length) {
      const at = next++;
      const img = new Image();
      kept.push(img);
      going++;
      img.onload = img.onerror = () => {
        img.onload = img.onerror = null;
        going--;
        if (at < icons.length && --left === 0) done();
        pump();
      };
      img.src = urls[at];
    }
  };
  pump();
  return { icons: ready, play: () => (most = AT_ONCE_PLAYING) };
}
