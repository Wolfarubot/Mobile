import { execSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { defineConfig } from 'vite';

/** The build's date and commit, sent with feedback so a report can be matched to the code it came from. */
const commit = (() => {
  try {
    return execSync('git rev-parse --short HEAD').toString().trim();
  } catch {
    return (process.env.GITHUB_SHA ?? '').slice(0, 7);
  }
})();
const BUILD = `${new Date().toISOString().slice(0, 10)} ${commit}`.trim();
/** The app's version (package.json, which tools/release/bump-version.mjs keeps with the stores'): "1.3.0" reads "1.3". */
const VERSION = (JSON.parse(readFileSync('package.json', 'utf8')) as { version: string }).version.replace(/\.0$/, '');
/** The small pictures loaded ahead after the icons (src/ui/warmup.ts): everything in these public/ folders. */
const PICTURES = ['ui', 'market', 'effects', 'hunters', 'minigames'].flatMap((d) => readdirSync(`public/${d}`).filter((f) => f.endsWith('.png')).map((f) => `${d}/${f}`));
/** Icons named straight in the code (menus, the Shop, upgrades), loaded ahead too: the big tables' come from the tables. */
const ICONS = (() => {
  const files = readdirSync('src', { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.ts') && !/(gear|node|material)Sprites\.ts$/.test(f));
  const named = files.flatMap((f) => [...readFileSync(`src/${f}`, 'utf8').matchAll(/['"`]([\w-]+\/[\w-]+)['"`]/g)].map((m) => m[1]));
  return [...new Set(named)].filter((k) => existsSync(`public/icons/${k}.png`));
})();

// The Dev settings' progress phases (public/dev-presets.json) ship in every build: a developer's account opens them anywhere.
export default defineConfig(() => ({
  define: { __BUILD__: JSON.stringify(BUILD), __VERSION__: JSON.stringify(VERSION), __PICTURES__: JSON.stringify(PICTURES), __ICONS__: JSON.stringify(ICONS) },
  // Relative paths so the build works inside the Capacitor WebView.
  base: './',
  build: { target: 'es2020' },
}));
