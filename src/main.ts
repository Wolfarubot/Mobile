// The game starts once its language is in (every line of text picks its translation as it's registered).
import { startLanguage } from './core/lang';

// Safari can paint an image with a CSS filter blank for good if the filter was on it before the image loaded (the
// Unbound recipes' glowing icons came up empty on iPhone). So the glow goes on only once an image has loaded: every
// image is marked .ld as it loads.
document.addEventListener('load', (e) => (e.target instanceof HTMLImageElement ? e.target.classList.add('ld') : undefined), true);

void startLanguage().then(() => import('./boot'));
