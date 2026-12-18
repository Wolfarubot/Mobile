// Adds (or updates) the App Store in-app purchases' names and descriptions in every language in store/appstore-iap.json,
// through the App Store Connect API. Run by .github/workflows/appstore-iap.yml with the key from the GitHub secrets
// (ASC_KEY_ID, ASC_ISSUER_ID, ASC_KEY_P8); nothing here ever prints the key. English is left as it is.
//   node tools/release/asc-iap-localize.mjs            → makes the changes
//   node tools/release/asc-iap-localize.mjs --dry-run  → only lists what it would change
import { readFileSync } from 'node:fs';
import { createPrivateKey, sign } from 'node:crypto';

const BUNDLE_ID = 'com.variettestudios.pockethunter';
const DRY = process.argv.includes('--dry-run');
const { ASC_KEY_ID, ASC_ISSUER_ID, ASC_KEY_P8 } = process.env;
if (!ASC_KEY_ID || !ASC_ISSUER_ID || !ASC_KEY_P8) throw new Error('The ASC_KEY_ID, ASC_ISSUER_ID and ASC_KEY_P8 secrets must all be set.');
const wanted = JSON.parse(readFileSync(new URL('../../store/appstore-iap.json', import.meta.url), 'utf8'));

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
  if (!res.ok) {
    const hint = res.status === 401 || res.status === 403 ? ' (the API key needs the App Manager or Admin role to change in-app purchases)' : '';
    throw new Error(`${method} ${path}: HTTP ${res.status}${hint}\n${text}`);
  }
  return text ? JSON.parse(text) : {};
}

const apps = await api('GET', `/v1/apps?filter[bundleId]=${BUNDLE_ID}`);
const app = apps.data?.[0];
if (!app) throw new Error(`No app with bundle id ${BUNDLE_ID}.`);
const iaps = (await api('GET', `/v1/apps/${app.id}/inAppPurchasesV2?limit=200`)).data;
console.log(`${app.attributes.name}: ${iaps.length} in-app purchases`);

let added = 0, updated = 0, same = 0;
const missing = [];
for (const [productId, locales] of Object.entries(wanted)) {
  const iap = iaps.find((p) => p.attributes.productId === productId);
  if (!iap) { missing.push(productId); continue; }
  const have = (await api('GET', `/v2/inAppPurchases/${iap.id}/inAppPurchaseLocalizations?limit=200`)).data;
  for (const [locale, { name, description }] of Object.entries(locales)) {
    const cur = have.find((l) => l.attributes.locale === locale);
    if (cur && cur.attributes.name === name && cur.attributes.description === description) { same++; continue; }
    console.log(`${productId} ${locale}: ${cur ? 'update' : 'add'} "${name}" / "${description}"`);
    if (DRY) continue;
    if (cur) {
      await api('PATCH', `/v1/inAppPurchaseLocalizations/${cur.id}`, { data: { type: 'inAppPurchaseLocalizations', id: cur.id, attributes: { name, description } } });
      updated++;
    } else {
      await api('POST', '/v1/inAppPurchaseLocalizations', {
        data: {
          type: 'inAppPurchaseLocalizations',
          attributes: { locale, name, description },
          relationships: { inAppPurchaseV2: { data: { type: 'inAppPurchases', id: iap.id } } },
        },
      });
      added++;
    }
  }
}
console.log(`Done${DRY ? ' (dry run)' : ''}: ${added} added, ${updated} updated, ${same} already right.`);
if (missing.length) {
  console.log(`::error::Not found in App Store Connect: ${missing.join(', ')}`);
  process.exitCode = 1;
}
