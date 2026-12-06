/**
 * In-app purchases: removing ads and packs of Exalted Gems, through the App Store (StoreKit 2) and Google Play
 * Billing (@capgo/native-purchases).
 *
 * Nothing is ever lost between paying and getting the goods: transactions aren't finished automatically. Each one is
 * handed to the game first (`deliver`, which grants it once and saves), and only then finished (iOS), consumed (a gem
 * pack on Android) or acknowledged (Remove Ads on Android). Whatever was paid for but not yet finished (the app
 * closed mid-purchase, a payment that was pending, an Ask to Buy approved later) comes back at start-up and is
 * delivered then. Remove Ads is a non-consumable: it's checked at start-up (so a reinstall gets it back without
 * asking) and by the shop's Restore Purchases.
 *
 * The web version has no store: in development builds a purchase goes through at once without charging anything
 * (STORE_TEST_MODE, and the shop says so); the released web build says purchases are in the app.
 */
import { txt } from '../core/textRegistry';
import './texts';
import { Capacitor } from '@capacitor/core';

const NATIVE = Capacitor.isNativePlatform();
/** Free test purchases: only the web version, outside the release build. */
export const STORE_TEST_MODE = !NATIVE && import.meta.env.MODE !== 'release';

export interface Product {
  id: string;
  name: string;
  /** Shown price: the store's own, localised, once loaded (this US price until then). */
  price: string;
  /** Exalted Gems it gives. */
  gems?: number;
  /** Bonus gems, shown as "+N bonus". */
  bonus?: number;
  /** Its pixel icon. */
  icon?: string;
}

/** The product ids must match those set up in App Store Connect and the Play Console. */
export const REMOVE_ADS: Product = { id: 'remove_ads', name: txt('store.REMOVE_ADS.removeAds'), price: '$5.99' };

export const GEM_PACKS: Product[] = [
  // The art grows with the pack: a pouch, a bag of treasure, a chest, a gilded chest, one spilling over, a crate
  // brimming with it.
  { id: 'gems_50', name: txt('store.GEM_PACKS.pouchOfGems'), price: '$0.99', gems: 50, icon: 'things/011' },
  { id: 'gems_275', name: txt('store.GEM_PACKS.bagOfGems'), price: '$4.99', gems: 250, bonus: 25, icon: 'things/005' },
  { id: 'gems_600', name: txt('store.GEM_PACKS.chestOfGems'), price: '$9.99', gems: 500, bonus: 100, icon: 'things/066' },
  { id: 'gems_1300', name: txt('store.GEM_PACKS.troveOfGems'), price: '$19.99', gems: 1000, bonus: 300, icon: 'things/069' },
  { id: 'gems_3500', name: txt('store.GEM_PACKS.hoardOfGems'), price: '$49.99', gems: 2500, bonus: 1000, icon: 'things/010' },
  { id: 'gems_7500', name: txt('store.GEM_PACKS.vaultOfGems'), price: '$99.99', gems: 5000, bonus: 2500, icon: 'things/009' },
];

const ALL = [REMOVE_ADS, ...GEM_PACKS];
const isConsumable = (id: string) => id !== REMOVE_ADS.id;

/**
 * Grants a paid product, once per transaction (`key` is unique to it), and saves. True once it's granted (now or
 * before), so the transaction can be finished; false to leave it for the next start-up.
 */
export type Deliver = (productId: string, key: string) => boolean;

/** How a purchase went. */
export type PurchaseResult = 'ok' | 'cancelled' | 'pending' | 'unavailable' | 'failed';

type Plugin = typeof import('@capgo/native-purchases');
type Tx = import('@capgo/native-purchases').Transaction;

let plugin: Promise<Plugin | null> | null = null;
let deliver: Deliver = () => false;
let testSeq = 0;
/** Product ids the store actually offers (prices loaded); empty until then. */
const offered = new Set<string>();

function load(): Promise<Plugin | null> {
  plugin ??= (async () => {
    if (!NATIVE || !Capacitor.isPluginAvailable('NativePurchases')) return null;
    try {
      const m = await import('@capgo/native-purchases');
      await m.NativePurchases.configure({ autoFinishTransactions: false });
      return m;
    } catch {
      return null;
    }
  })();
  return plugin;
}

/** The key a transaction is remembered by: Google's purchase token, or Apple's transaction id. */
const keyOf = (t: Tx) => t.purchaseToken || t.transactionId;

/** Hands a paid transaction to the game, then finishes it with the store (unless the game couldn't take it). */
async function settle(m: Plugin, t: Tx): Promise<boolean> {
  if (t.verificationError) return false;
  if (!deliver(t.productIdentifier, keyOf(t))) return false;
  const P = m.NativePurchases;
  try {
    if (Capacitor.getPlatform() === 'android') {
      if (isConsumable(t.productIdentifier)) await P.consumePurchase({ purchaseToken: t.purchaseToken ?? t.transactionId });
      else if (!t.isAcknowledged) await P.acknowledgePurchase({ purchaseToken: t.purchaseToken ?? t.transactionId });
    } else {
      await P.finishTransaction({ transactionId: t.transactionId });
    }
  } catch {
    // Granted but not finished: it comes back next start-up, and the key stops it being granted twice.
  }
  return true;
}

/**
 * Starts the store (once, at start-up): delivers anything paid for but not yet delivered, gives Remove Ads back if
 * it's owned, listens for purchases finishing later (iOS) and loads the local prices.
 */
export async function startStore(d: Deliver): Promise<void> {
  deliver = d;
  const m = await load();
  if (!m) return;
  const P = m.NativePurchases;
  void P.addListener('transactionUpdated', (t) => void settle(m, t));
  try {
    const { transactions } = await P.getUnfinishedTransactions();
    for (const t of transactions) await settle(m, t);
  } catch {
    /* no store connection right now: next start-up */
  }
  await checkOwned(m);
  await loadPrices();
}

/** Remove Ads, if this store account owns it (a reinstall, a new device). */
async function checkOwned(m: Plugin): Promise<boolean> {
  try {
    const { purchases } = await m.NativePurchases.getPurchases({ productType: m.PURCHASE_TYPE.INAPP });
    const owned = purchases.find((t) => t.productIdentifier === REMOVE_ADS.id && !t.revocationDate && (t.purchaseState === undefined || t.purchaseState === '1' || t.purchaseState === 'PURCHASED'));
    return owned ? deliver(REMOVE_ADS.id, `owned:${REMOVE_ADS.id}`) : false;
  } catch {
    return false;
  }
}

/** Swaps in the store's own localised prices. */
export async function loadPrices(): Promise<void> {
  const m = await load();
  if (!m) return;
  try {
    const { products } = await m.NativePurchases.getProducts({ productIdentifiers: ALL.map((p) => p.id), productType: m.PURCHASE_TYPE.INAPP });
    for (const sp of products) {
      const p = ALL.find((x) => x.id === sp.identifier);
      if (!p) continue;
      offered.add(p.id);
      if (sp.priceString) p.price = sp.priceString;
    }
  } catch {
    /* keep the US prices on show */
  }
}

/** Buys a product. The goods themselves arrive through `deliver` (before this resolves 'ok'). */
export async function purchase(id: string): Promise<PurchaseResult> {
  if (STORE_TEST_MODE) return deliver(id, `test:${Date.now()}:${testSeq++}`) ? 'ok' : 'failed';
  const m = await load();
  if (!m) return 'unavailable';
  if (!offered.has(id)) {
    await loadPrices();
    if (!offered.has(id)) return 'unavailable';
  }
  try {
    const t = await m.NativePurchases.purchaseProduct({
      productIdentifier: id,
      productType: m.PURCHASE_TYPE.INAPP,
      quantity: 1,
      isConsumable: isConsumable(id),
      autoAcknowledgePurchases: false,
    });
    return (await settle(m, t)) ? 'ok' : 'failed';
  } catch (e) {
    const msg = String((e as { message?: string; code?: string })?.message ?? e).toLowerCase() + String((e as { code?: string })?.code ?? '').toLowerCase();
    if (msg.includes('cancel')) return 'cancelled';
    if (msg.includes('pending')) return 'pending';
    if (msg.includes('already') && msg.includes('own') && id === REMOVE_ADS.id) return (await checkOwned(m)) ? 'ok' : 'failed';
    return 'failed';
  }
}

/** Restore Purchases: gives back Remove Ads if this store account owns it. True if it does. */
export async function restorePurchases(): Promise<boolean | null> {
  if (STORE_TEST_MODE) return false;
  const m = await load();
  if (!m) return null;
  try {
    await m.NativePurchases.restorePurchases();
  } catch {
    /* still check what's owned */
  }
  return checkOwned(m);
}
