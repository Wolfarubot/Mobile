/**
 * Rewarded ads (AdMob, through @capacitor-community/admob), for the game's three ad spots: the Daily Check-in, the
 * energy refill and doubling offline earnings. Each spot has its own AdMob ad unit, so AdMob reports them apart.
 *
 * - The web version has no ads: an ad "plays" at once and always pays out.
 * - Builds other than the release build (`npm run build:release`) show Google's test ads, so nobody clicks the game's
 *   own live ads while testing (which can get the AdMob account suspended).
 * - Before the first ad, Google's consent message is shown where the law asks for one (Europe's GDPR; set up in
 *   AdMob -> Privacy & messaging). On iOS, Apple's App Tracking Transparency question follows it.
 *
 * showRewardedAd() says how it went: 'earned' only once the player has watched far enough for the reward, 'closed' when
 * they shut it early (or left before it was ready), 'none' when no ad could be shown.
 */
import { Capacitor, type PluginListenerHandle } from '@capacitor/core';
import { holdAudio } from './sound';
import { holdOrientation, releaseOrientation } from './orientation';

export type AdSpot = 'checkIn' | 'energy' | 'offline';

/** AdMob ad unit IDs, by platform and spot (not secret: they ship inside the app). */
const AD_UNITS: Record<'android' | 'ios', Partial<Record<AdSpot, string>>> = {
  android: {
    checkIn: 'ca-app-pub-4449157620018312/7981817706',
    energy: 'ca-app-pub-4449157620018312/1472249675',
    offline: 'ca-app-pub-4449157620018312/9159168003',
  },
  ios: {
    checkIn: 'ca-app-pub-4449157620018312/3906841325',
    energy: 'ca-app-pub-4449157620018312/2593759657',
    offline: 'ca-app-pub-4449157620018312/9557081267',
  },
};
/** A spot without its own ad unit yet borrows this one's. */
const FALLBACK_SPOT: AdSpot = 'checkIn';

/** Real ads only in the release build. */
const TESTING = import.meta.env.MODE !== 'release';

type AdMobModule = typeof import('@capacitor-community/admob');

let ready: Promise<AdMobModule | null> | null = null;
let showing = false;
/** Ad units with an ad loaded and waiting, and when it loaded. */
const loaded = new Map<string, number>();
/** Google's ads can't be shown an hour after loading (ms, with a little to spare): an older one is loaded afresh. */
const STALE_MS = 50 * 60_000;
/** Ad units with one on its way: asking again waits for it rather than loading another. */
const loading = new Map<string, Promise<boolean>>();
/** How long a tapped Watch Ad button waits for an ad (ms) before saying there's none. One that arrives later is kept. */
const LOAD_MS = 20_000;

export type AdResult = 'earned' | 'closed' | 'none';

/** What went wrong with the ads last (AdMob's own error), for Settings → Dev: '' while nothing has. */
let lastError = '';
const note = (what: string, e?: unknown): void => {
  const err = e as { code?: unknown; message?: unknown; errorMessage?: unknown } | undefined;
  const detail = err ? [err.code !== undefined ? `code ${String(err.code)}` : '', String(err.message ?? err.errorMessage ?? e)].filter(Boolean).join(': ') : '';
  lastError = `${new Date().toLocaleTimeString()} · ${what}${detail ? ` (${detail})` : ''}`;
};

/** The ads' state for Settings → Dev: real or test ads, which ads are loaded, and the last error. */
export function adStatus(): string {
  const p = platform();
  if (!p) return `No ads on this platform (${Capacitor.getPlatform()}${Capacitor.isPluginAvailable('AdMob') ? '' : ', AdMob plugin missing'}).`;
  return [`${TESTING ? 'Test ads' : 'Real ads'} on ${p}.`, `Loaded: ${loaded.size} of ${new Set(Object.values(AD_UNITS[p])).size}.`, lastError ? `Last error: ${lastError}` : 'No errors so far.'].join(' ');
}

function platform(): 'android' | 'ios' | null {
  const p = Capacitor.getPlatform();
  return (p === 'android' || p === 'ios') && Capacitor.isPluginAvailable('AdMob') ? p : null;
}

function unitFor(spot: AdSpot): string | null {
  const p = platform();
  if (!p) return null;
  return AD_UNITS[p][spot] ?? AD_UNITS[p][FALLBACK_SPOT] ?? null;
}

/** Asks for consent where needed and starts the ads SDK (once). Null if ads can't run on this device. */
export function initAds(): Promise<AdMobModule | null> {
  ready ??= (async () => {
    if (!platform()) return null;
    try {
      const m = await import('@capacitor-community/admob');
      const { AdMob, AdmobConsentStatus } = m;
      let consent = await AdMob.requestConsentInfo().catch(() => null);
      if (consent?.isConsentFormAvailable && consent.status === AdmobConsentStatus.REQUIRED) consent = await AdMob.showConsentForm().catch(() => consent);
      if (consent && !consent.canRequestAds) {
        note(`consent says ads can't be requested (status ${String(consent.status)})`);
        ready = null; // asked again next time
        return null;
      }
      // iOS: Apple's App Tracking Transparency question, once, after any consent message (iOS remembers the answer and
      // won't show it again). Declining only makes the ads less personal; the game is the same either way.
      if (platform() === 'ios') {
        const att = await AdMob.trackingAuthorizationStatus().catch(() => null);
        if (att?.status === 'notDetermined') await AdMob.requestTrackingAuthorization().catch(() => {});
      }
      await AdMob.initialize();
      // Have the first ad of each spot ready before it's asked for.
      for (const spot of ['checkIn', 'energy', 'offline'] as AdSpot[]) void prepare(m, spot);
      return m;
    } catch (e) {
      note('starting AdMob failed', e);
      ready = null; // offline, say: tried again next time
      return null;
    }
  })();
  return ready;
}

async function prepare(m: AdMobModule, spot: AdSpot): Promise<boolean> {
  const adId = unitFor(spot);
  if (!adId) return false;
  if (Date.now() - (loaded.get(adId) ?? 0) < STALE_MS) return true;
  loaded.delete(adId);
  const under = loading.get(adId);
  if (under) return under;
  const load = m.AdMob.prepareRewardVideoAd({ adId, isTesting: TESTING, immersiveMode: true }).then(
    () => (loaded.set(adId, Date.now()), true),
    (e: unknown) => (note(`loading the ${spot} ad failed`, e), false),
  );
  loading.set(adId, load);
  void load.then(() => loading.delete(adId));
  return load;
}

/** The ads SDK with an ad loaded for a spot; null if that fails, or takes longer than LOAD_MS. */
async function loadFor(spot: AdSpot): Promise<AdMobModule | null> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<null>((resolve) => {
    timer = setTimeout(() => {
      note(`no ${spot} ad after ${LOAD_MS / 1000}s`);
      resolve(null);
    }, LOAD_MS);
  });
  const m = await Promise.race([initAds().then(async (x) => (x && (await prepare(x, spot)) ? x : null)), late]);
  clearTimeout(timer);
  return m;
}

/**
 * Shows a rewarded ad for a spot, once one has loaded. `wanted`: asked just before it opens, so an ad that took a while
 * doesn't cover the screen of a player who has moved on (it's kept for the next time).
 */
export async function showRewardedAd(spot: AdSpot, wanted: () => boolean = () => true): Promise<AdResult> {
  // Dev builds: how a button waits and what follows, without ads (`__ad = { ms: 3000, result: 'none' }`).
  const pretend = import.meta.env.DEV ? (globalThis as unknown as { __ad?: { ms: number; result: AdResult } }).__ad : undefined;
  if (pretend) return new Promise((r) => setTimeout(() => r(wanted() ? pretend.result : 'closed'), pretend.ms));
  if (!platform()) return 'earned';
  const m = await loadFor(spot);
  const adId = unitFor(spot);
  if (!m || !adId) return 'none';
  if (showing || !wanted()) return 'closed';
  showing = true;
  let held = false;
  try {
    const { AdMob, RewardAdPluginEvents } = m;
    // The game goes quiet while the ad plays (the ad has its own sound), and carries on once it's closed.
    holdAudio(true);
    // The game keeps the way round it is: some ads want portrait, and without this a wide screen (an unfolded
    // foldable, a tablet) could stay turned once the ad closes.
    holdOrientation();
    held = true;
    const handles: PluginListenerHandle[] = [];
    const result = await new Promise<AdResult>((resolve) => {
      let earned = false;
      const listen = AdMob.addListener as unknown as (event: string, f: () => void) => Promise<PluginListenerHandle>;
      const on = async (event: string, f: () => void) => handles.push(await listen(event, f));
      void Promise.all([
        on(RewardAdPluginEvents.Rewarded, () => (earned = true)),
        on(RewardAdPluginEvents.Dismissed, () => resolve(earned ? 'earned' : 'closed')),
        on(RewardAdPluginEvents.FailedToShow, () => {
          note(`showing the ${spot} ad failed`);
          resolve('none');
        }),
      ]).then(() => {
        loaded.delete(adId);
        // The call itself settles on the reward (or fails to show); closing the ad settles the promise above.
        AdMob.showRewardVideoAd({ adId }).then(
          () => (earned = true),
          () => resolve(earned ? 'earned' : 'none'),
        );
      });
    });
    for (const h of handles) void h.remove();
    // The next ad for this spot loads while the game plays on.
    void prepare(m, spot);
    return result;
  } finally {
    holdAudio(false);
    if (held) releaseOrientation();
    showing = false;
  }
}
