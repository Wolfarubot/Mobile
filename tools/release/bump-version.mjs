// The app's version, kept the same everywhere: iOS (MARKETING_VERSION), Android (versionName) and package.json.
// Run this before every TestFlight (or store) build. A small update steps the third number, a big one the second:
//   node tools/release/bump-version.mjs          → 1.6 becomes 1.6.1, then 1.6.2
//   node tools/release/bump-version.mjs big      → 1.6.2 becomes 1.7
//   node tools/release/bump-version.mjs 1.6      → sets it to exactly 1.6
// Build numbers (CFBundleVersion, versionCode) come from the CI run number and aren't touched here.
import { readFileSync, writeFileSync } from 'node:fs';

const root = new URL('../../', import.meta.url);
const FILES = {
  ios: new URL('ios/App/App.xcodeproj/project.pbxproj', root),
  android: new URL('android/app/build.gradle', root),
  pkg: new URL('package.json', root),
  lock: new URL('package-lock.json', root),
};
const read = (u) => readFileSync(u, 'utf8');

const current = /MARKETING_VERSION = ([\d.]+);/.exec(read(FILES.ios))[1];
const [major, minor = 0, small = 0] = current.split('.').map(Number);
const how = process.argv[2];
const next = !how ? `${major}.${minor}.${small + 1}` : how === 'big' ? `${major}.${minor + 1}` : how;
if (!/^\d+(\.\d+)+$/.test(next)) throw new Error(`not a version: ${next}`);

writeFileSync(FILES.ios, read(FILES.ios).replace(/MARKETING_VERSION = [\d.]+;/g, `MARKETING_VERSION = ${next};`));
writeFileSync(FILES.android, read(FILES.android).replace(/versionName "[^"]*"/, `versionName "${next}"`));
// npm wants three parts (1.1 is 1.1.0 there).
const semver = next.split('.').length === 2 ? `${next}.0` : next;
writeFileSync(FILES.pkg, read(FILES.pkg).replace(/^(\s*"version": )"[^"]*"/m, `$1"${semver}"`));
// The lock file's own version (its first two), not its packages'.
let n = 0;
writeFileSync(FILES.lock, read(FILES.lock).replace(/("version": )"[^"]*"/g, (m, k) => (n++ < 2 ? `${k}"${semver}"` : m)));
console.log(`${current} → ${next}`);
