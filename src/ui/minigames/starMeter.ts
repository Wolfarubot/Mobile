import { buzz } from '../haptics';
import { sfx } from '../sound';

/**
 * The star rank building up while you play, beside the score in every minigame: a star for each rank (three, or an
 * Expert play's five), empty at first. The score fills the next one from left to right; as it's earned, it and every
 * star before it swell, shake and shine together.
 */

/** How full each star is at a score, 0 to 1: `at` is the score each is earned at. */
export function starFill(at: number[], score: number): number[] {
  return at.map((to, i) => {
    const from = i ? at[i - 1] : 0;
    return Math.max(0, Math.min(1, (score - from) / (to - from)));
  });
}

const RAYS = 8;

export function starMeter(host: HTMLElement, at: number[]): (score: number) => void {
  host.classList.add(`of-${at.length}`);
  // Each lies over the one after it, so the ones earned show whole.
  host.innerHTML = at.map((_, i) => `<span class="mg-rs" style="z-index:${at.length - i}"><b></b><i></i></span>`).join('');
  const stars = [...host.querySelectorAll<HTMLElement>('.mg-rs')];
  let earned = 0;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  /** One star's moment: up and shaking, with a flash of rays behind it. */
  const shine = (el: HTMLElement, late: number) => {
    if (!el.animate) return;
    const big = calm ? 1.12 : 1.34;
    const lean = (deg: number) => (calm ? 0 : deg);
    el.animate(
      [
        { transform: 'scale(1) rotate(0)' },
        { transform: `scale(${big}) rotate(${lean(-12)}deg)`, offset: 0.18 },
        { transform: `scale(${big}) rotate(${lean(11)}deg)`, offset: 0.3 },
        { transform: `scale(${big}) rotate(${lean(-8)}deg)`, offset: 0.42 },
        { transform: `scale(${1 + (big - 1) * 0.8}) rotate(${lean(6)}deg)`, offset: 0.56 },
        { transform: `scale(${1 + (big - 1) * 0.4}) rotate(${lean(-3)}deg)`, offset: 0.72 },
        { transform: 'scale(1) rotate(0)' },
      ],
      { duration: 900, delay: late, easing: 'ease-out' },
    );
    if (calm) return;
    const burst = document.createElement('em');
    burst.innerHTML = Array.from({ length: RAYS }, (_, i) => `<u style="transform:rotate(${(360 / RAYS) * i}deg)"></u>`).join('');
    el.prepend(burst);
    burst.animate([{ opacity: 0, transform: 'scale(.3) rotate(0)' }, { opacity: 1, transform: 'scale(1) rotate(12deg)', offset: 0.25 }, { opacity: 0, transform: 'scale(1.35) rotate(40deg)' }], { duration: 900, delay: late, easing: 'ease-out', fill: 'both' }).onfinish = () => burst.remove();
  };
  return (score) => {
    starFill(at, score).forEach((f, i) => stars[i].style.setProperty('--f', f.toFixed(3)));
    const now = at.filter((n) => score >= n).length;
    if (now <= earned) return;
    earned = now;
    stars.slice(0, now).forEach((el, i) => {
      el.classList.add('won');
      shine(el, i * 60);
    });
    sfx('magicRadiant');
    buzz();
  };
}
