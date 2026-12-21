// The game starts once its language is in (every line of text picks its translation as it's registered).
import { startLanguage } from './core/lang';

// Safari can paint an image with a CSS filter blank for good if the filter was on it before the image loaded (the
// Unbound recipes' glowing icons came up empty on iPhone). So the glow goes on only once an image has loaded: every
// image is marked .ld as it loads.
document.addEventListener('load', (e) => (e.target instanceof HTMLImageElement ? e.target.classList.add('ld') : undefined), true);
// No long-press menu (save / download image) or dragging on pictures.
const isPicture = (t: EventTarget | null) => t instanceof HTMLImageElement || t instanceof HTMLCanvasElement;
document.addEventListener('contextmenu', (e) => (isPicture(e.target) ? e.preventDefault() : undefined), true);
document.addEventListener('dragstart', (e) => (isPicture(e.target) ? e.preventDefault() : undefined), true);

void startLanguage().then(() => import('./boot'));
