// Sets the App Store version's "What's New in This Version" text in every language it has, from
// store/appstore-whats-new.json, through the App Store Connect API. Run by .github/workflows/appstore-iap.yml (task
// "whats_new") with the key from the GitHub secrets; nothing here prints the key. Only languages already added to the
// version are filled in, and the version must still be editable (Prepare for Submission). Nothing is submitted.
//   node tools/release/asc-whats-new.mjs            → makes the changes
//   node tools/release/asc-whats-new.mjs --dry-run  → only lists what it would change
import { readFileSync } from 'node:fs';
import { createPrivateKey, sign } from 'node:crypto';

const BUNDLE_ID = 'com.variettestudios.pockethunter';
const DRY = process.argv.includes('--dry-run');
const { ASC_KEY_ID, ASC_ISSUER_ID, ASC_KEY_P8 } = process.env;
if (!ASC_KEY_ID || !ASC_ISSUER_ID || !ASC_KEY_P8) throw new Error('The ASC_KEY_ID, ASC_ISSUER_ID and ASC_KEY_P8 secrets must all be set.');
const { version, whatsNew, leave = [] } = JSON.parse(readFileSync(new URL('../../store/appstore-whats-new.json', import.meta.url), 'utf8'));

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

let set = 0, same = 0;
const noText = [];
for (const loc of locs) {
  const locale = loc.attributes.locale;
  // Languages in `leave` were written in App Store Connect itself: shown, never changed.
  if (leave.includes(locale)) { console.log(`${locale} left as it is: ${JSON.stringify(loc.attributes.whatsNew)}`); continue; }
  const text = whatsNew[locale];
  if (!text) { noText.push(locale); continue; }
  if (loc.attributes.whatsNew === text) { same++; continue; }
  console.log(`${locale}: ${JSON.stringify(text)}`);
  if (DRY) continue;
  await api('PATCH', `/v1/appStoreVersionLocalizations/${loc.id}`, { data: { type: 'appStoreVersionLocalizations', id: loc.id, attributes: { whatsNew: text } } });
  set++;
}
const absent = Object.keys(whatsNew).filter((l) => !locs.some((x) => x.attributes.locale === l));
console.log(`Done${DRY ? ' (dry run)' : ''}: ${set} set, ${same} already right.`);
if (absent.length) console.log(`Not added to the version, so skipped: ${absent.join(', ')}`);
if (noText.length) console.log(`::warning::The version has languages with no text here: ${noText.join(', ')}`);
