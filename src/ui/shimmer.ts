import { detailStep } from '../render/detail';

/**
 * The iridescence of Unbound frames, names and icons and of maxed Hunters' portraits: its CSS animations (paused in
 * style.css) moved on together, STEP_MS at a time. Running by themselves they take steps just as small, but the page
 * has to work each of them out again on every frame, and with twenty on screen that cost more than all the battlefield's
 * particles. They hold still while the phone can't keep up (render/detail.ts), and while the game is hidden or
 * behind a minigame.
 */
const STEP_MS = 250;
const SHIMMERS = new Set(['ub-shimmer', 'ub-text', 'iris-hue']);

export function startShimmer(): void {
  if (!document.getAnimations) return;
  setInterval(() => {
    if (document.hidden || detailStep || document.body.classList.contains('mg-open')) return;
    const now = performance.now();
    for (const a of document.getAnimations()) if (SHIMMERS.has((a as CSSAnimation).animationName)) a.currentTime = now;
  }, STEP_MS);
}
