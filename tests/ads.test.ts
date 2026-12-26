import { beforeEach, describe, expect, test, vi } from 'vitest';

/** Stand-ins for the phone's ads SDK: what loading does, and what the player does with the ad. */
const sdk = vi.hoisted(() => ({ load: async (): Promise<void> => {}, loads: 0, shows: 0, watched: true, failShow: false, on: {} as Record<string, () => void> }));
vi.mock('@capacitor/core', () => ({ Capacitor: { getPlatform: () => 'android', isPluginAvailable: () => true, isNativePlatform: () => true } }));
vi.mock('../src/ui/sound', () => ({ holdAudio: () => {} }));
vi.mock('../src/ui/orientation', () => ({ holdOrientation: () => {}, releaseOrientation: () => {} }));
vi.mock('@capacitor-community/admob', () => ({
  AdmobConsentStatus: { REQUIRED: 'REQUIRED' },
  RewardAdPluginEvents: { Rewarded: 'rewarded', Dismissed: 'dismissed', FailedToShow: 'failed' },
  AdMob: {
    requestConsentInfo: async () => null,
    initialize: async () => {},
    prepareRewardVideoAd: () => (sdk.loads++, sdk.load()),
    addListener: async (e: string, f: () => void) => ((sdk.on[e] = f), { remove: async () => {} }),
    showRewardVideoAd: async () => {
      sdk.shows++;
      if (sdk.failShow) return void sdk.on.failed();
      if (sdk.watched) sdk.on.rewarded();
      sdk.on.dismissed();
    },
  },
}));

type Ads = typeof import('../src/ui/ads');
let ads: Ads;

describe('Watch Ad', () => {
  beforeEach(async () => {
    vi.useFakeTimers();
    vi.resetModules();
    Object.assign(sdk, { load: async () => {}, loads: 0, shows: 0, watched: true, failShow: false, on: {} });
    ads = await import('../src/ui/ads');
  });
  /** Lets everything waiting on promises and `ms` of timers run. */
  const run = (ms = 0) => vi.advanceTimersByTimeAsync(ms);

  test('watched to the end pays; shut early or not showing, it says which', async () => {
    const say = async () => {
      const r = ads.showRewardedAd('energy');
      await run();
      return r;
    };
    expect(await say()).toBe('earned');
    sdk.watched = false;
    expect(await say()).toBe('closed');
    sdk.failShow = true;
    expect(await say()).toBe('none');
  });

  test('no ad to load: none, and it tries again the next time', async () => {
    sdk.load = () => Promise.reject(new Error('No fill'));
    const r = ads.showRewardedAd('energy');
    await run();
    expect(await r).toBe('none');
    sdk.load = async () => {};
    const again = ads.showRewardedAd('energy');
    await run();
    expect(await again).toBe('earned');
  });

  test("an ad that won't come gives up after 20 seconds; arriving late, it's there for the next tap", async () => {
    let arrive = () => {};
    sdk.load = () => new Promise((r) => (arrive = r));
    let said = '';
    void ads.showRewardedAd('offline').then((r) => (said = r));
    await run(19_000);
    expect(said).toBe('');
    await run(1500);
    expect(said).toBe('none');
    const loads = sdk.loads;
    arrive();
    await run();
    const next = ads.showRewardedAd('offline');
    await run();
    expect(await next).toBe('earned');
    // Its one ad was used (a fresh one loads after), not loaded again for the second tap.
    expect(sdk.loads).toBe(loads + 1);
  });

  test("it doesn't open over a player who has moved on, and is kept", async () => {
    let here = true;
    const r = ads.showRewardedAd('checkIn', () => here);
    here = false;
    await run();
    expect(await r).toBe('closed');
    expect(sdk.shows).toBe(0);
  });

  test("an ad loaded an hour ago can't be shown any more: a fresh one is loaded first", async () => {
    await ads.initAds();
    await run();
    const loads = sdk.loads;
    await run(61 * 60_000);
    const r = ads.showRewardedAd('energy');
    await run();
    expect(await r).toBe('earned');
    expect(sdk.loads).toBe(loads + 2);
  });
});
