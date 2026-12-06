// The game starts once its language is in (every line of text picks its translation as it's registered).
import { startLanguage } from './core/lang';

void startLanguage().then(() => import('./boot'));
