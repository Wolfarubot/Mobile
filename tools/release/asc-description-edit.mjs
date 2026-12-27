// Changes a phrase in the App Store version's description, in every language it has, from
// store/appstore-description-edit.json ({ version, description: { locale: { from: [phrases], to } } }), through the App
// Store Connect API. The rest of each description stays as it is there. A language where none of `from` is found is left
// alone and listed. Run by .github/workflows/appstore-iap.yml (task "description") with the key from the GitHub secrets;
// nothing here prints the key. The version must still be editable (Prepare for Submission). Nothing is submitted.
//   node tools/release/asc-description-edit.mjs            → makes the changes
//   node tools/release/asc-description-edit.mjs --dry-run  → only lists what it would change
import { readFileSync } from 'node:fs';
import { createPrivateKey, sign } from 'node:crypto';

const BUNDLE_ID = 'com.variettestudios.pockethunter';
const DRY = process.argv.includes('--dry-run');
const { ASC_KEY_ID, ASC_ISSUER_ID, ASC_KEY_P8 } = process.env;
if (!ASC_KEY_ID || !ASC_ISSUER_ID || !ASC_KEY_P8) throw new Error('The ASC_KEY_ID, ASC_ISSUER_ID and ASC_KEY_P8 secrets must all be set.');
const { version, description } = JSON.parse(readFileSync(new URL('../../store/appstore-description-edit.json', import.meta.url), 'utf8'));

const b64 = (x) => Buffer.from(typeof x === 'string' ? x : JSON.stringify(x)).toString('base64url');
function token() {
  const now = Math.floor(Date.now() / 1000);
  const head = b64({ alg: 'ES256', kid: ASC_KEY_ID, typ: 'JWT' });
  const body = b64({ iss: ASC_ISSUER_ID, iat: now, exp: now + 15 * 60, aud: 'appstoreconnect-v1' });
  const key = createPrivateKey(ASC_KEY_P8.replace(/\\n/g, '\n'));
  const sig = sign('sha256', Buffer.from(`${head}.${body}`), { key, dsaEncoding: 'ieee-p1363' }).toString('base64url');
  return `${head}.${body}.${sig}`;
}
async function api(method, path, body) {
  const res = await fetch(`https://api.appstoreconnect.apple.com${path}`, {
    method,
    headers: { Authorization: `Bearer ${token()}`, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`${method} ${path}: HTTP ${res.status}\n${text}`);
  return text ? JSON.parse(text) : {};
}

const app = (await api('GET', `/v1/apps?filter[bundleId]=${BUNDLE_ID}`)).data?.[0];
if (!app) throw new Error(`No app with bundle id ${BUNDLE_ID}.`);
const ver = (await api('GET', `/v1/apps/${app.id}/appStoreVersions?filter[platform]=IOS&filter[versionString]=${version}`)).data?.[0];
if (!ver) throw new Error(`Version ${version} isn't in App Store Connect yet.`);
console.log(`${app.attributes.name} ${version}: ${ver.attributes.appStoreState ?? ver.attributes.appVersionState}`);
const locs = (await api('GET', `/v1/appStoreVersions/${ver.id}/appStoreVersionLocalizations?limit=200`)).data;

/** The line of a text that a phrase is on. */
const lineOf = (text, phrase) => text.split('\n').find((l) => l.includes(phrase)) ?? '';
let set = 0;
let same = 0;
const missed = [];
for (const loc of locs) {
  const { locale, description: now } = loc.attributes;
  const edit = description[locale];
  if (!edit) { missed.push(`${locale} (no text here)`); continue; }
  if (now?.includes(edit.to)) { same++; continue; }
  const from = edit.from.find((f) => now?.includes(f));
  if (!from) { missed.push(locale); continue; }
  const next = now.replaceAll(from, edit.to);
  if (next.length > 4000) { missed.push(`${locale} (too long)`); continue; }
  console.log(`${locale}:\n  - ${lineOf(now, from)}\n  + ${lineOf(next, edit.to)}`);
  if (DRY) { set++; continue; }
  await api('PATCH', `/v1/appStoreVersionLocalizations/${loc.id}`, { data: { type: 'appStoreVersionLocalizations', id: loc.id, attributes: { description: next } } });
  set++;
}
console.log(`Done${DRY ? ' (dry run)' : ''}: ${set} ${DRY ? 'to change' : 'changed'}, ${same} already right.`);
if (missed.length) console.log(`::warning::Phrase not found, so left alone: ${missed.join(', ')}`);
