/**
 * The Unbound iridescence (style.css: the .ub frame, the Unbound gear names) runs on a long cycle; each frame and name
 * starts at its own random point in it (--ubd, a negative animation delay), so a screen of them doesn't shimmer in
 * step. A name keeps its point while it's drawn again (by its text), so a list that re-renders doesn't flicker.
 */
const SEL = '.ub, .hf-max, .ub-name, .inv-tile.ubg > span, .gear-chip.ubg, .eq-card.ubg .eq-name, .gear-card.ubg .gc-head b';
/** The longest of the cycles (style.css): any delay within it is a random point in each. */
const CYCLE_SEC = 16;
/** The cycles move in this many steps a second; delays are whole steps, so a screen of frames steps (and repaints) together. */
const STEPS_A_SEC = 4;
const byText = new Map<string, string>();

function phase(el: HTMLElement): void {
  if (el.style.getPropertyValue('--ubd')) return;
  const text = el.classList.contains('ub') || el.classList.contains('hf-max') ? '' : (el.textContent ?? '').trim();
  let d = text ? byText.get(text) : undefined;
  if (!d) {
    d = `${(-Math.floor(Math.random() * CYCLE_SEC * STEPS_A_SEC) / STEPS_A_SEC).toFixed(2)}s`;
    if (text) byText.set(text, d);
  }
  el.style.setProperty('--ubd', d);
}

function scan(root: ParentNode): void {
  if (root instanceof HTMLElement && root.matches(SEL)) phase(root);
  root.querySelectorAll<HTMLElement>(SEL).forEach(phase);
}

export function startUnboundPhases(): void {
  scan(document.body);
  new MutationObserver((list) => {
    for (const m of list) {
      if (m.type === 'attributes') {
        // A class toggled on (an area turning Unbound): just that element.
        if (m.target instanceof HTMLElement && m.target.matches(SEL)) phase(m.target);
      }
      else m.addedNodes.forEach((n) => n instanceof HTMLElement && scan(n));
    }
  }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
}
