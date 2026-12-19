/**
 * Phone notifications while you're away (local ones: scheduled on the phone itself, nothing goes to a server).
 * Two: your offline gains are full (you've been away as long as they count), and your Event energy is full.
 *
 * They're scheduled as the game goes to the background, and also every minute while it's open (kept a few minutes
 * ahead, so they never go off while you're playing): the moment the app is put away, a phone may not let it finish
 * anything new. Coming back cancels them.
 */
import { Capacitor } from '@capacitor/core';
import type { Game } from '../core/game';
import { txt } from '../core/textRegistry';

type Plugin = typeof import('@capacitor/local-notifications').LocalNotifications;

const OFFLINE_ID = 1;
const ENERGY_ID = 2;
/** While the game is open, a notification is never set for sooner than this (seconds). */
const OPEN_LEAD = 180;

let plugin: Promise<Plugin | null> | null = null;
const native = (): boolean => Capacitor.isNativePlatform() && Capacitor.isPluginAvailable('LocalNotifications');

function load(): Promise<Plugin | null> {
  plugin ??= native()
    ? import('@capacitor/local-notifications').then((m) => m.LocalNotifications).catch(() => null)
    : Promise.resolve(null);
  return plugin;
}

/** Whether notifications exist on this device (the phone apps; not the web version). */
export const notificationsAvailable = native;

/** Asks the phone's permission for notifications (the phone asks only once; later calls return its answer). */
export async function askNotifications(): Promise<boolean> {
  const p = await load();
  if (!p) return false;
  try {
    const now = await p.checkPermissions();
    if (now.display === 'granted') return true;
    if (now.display === 'denied') return false;
    return (await p.requestPermissions()).display === 'granted';
  } catch {
    return false;
  }
}

/**
 * Sets the two notifications for when they'd come true if you left now. `leaving`: the game is going away (exact
 * times); otherwise it's open, and they're kept at least OPEN_LEAD ahead.
 */
export async function scheduleNotifications(g: Game, leaving: boolean): Promise<void> {
  const p = await load();
  if (!p) return;
  try {
    if ((await p.checkPermissions()).display !== 'granted') return;
    const st = g.state.settings;
    const at = (sec: number) => new Date(Date.now() + Math.max(sec, leaving ? 1 : OPEN_LEAD) * 1000);
    const off: number[] = [];
    const list: Parameters<Plugin['schedule']>[0]['notifications'] = [];
    // Offline gains: full once you've been away their cap (Limitless Slumber has none).
    if (st.notifyOffline && !g.offlineLimitless) {
      list.push({ id: OFFLINE_ID, title: txt('notify.offlineTitle'), body: txt('notify.offlineBody'), schedule: { at: at(g.offlineCapSec()), allowWhileIdle: true }, isExactNotification: false });
    } else off.push(OFFLINE_ID);
    // Event energy: full once the bar refills (not when it's full already, or Events aren't open yet).
    const missing = g.energyMax - g.energy;
    if (st.notifyEnergy && g.eventsOpen && missing > 1e-6) {
      list.push({ id: ENERGY_ID, title: txt('notify.energyTitle'), body: txt('notify.energyBody'), schedule: { at: at(missing * g.energyRegen), allowWhileIdle: true }, isExactNotification: false });
    } else off.push(ENERGY_ID);
    if (off.length) await p.cancel({ notifications: off.map((id) => ({ id })) });
    if (list.length) await p.schedule({ notifications: list });
  } catch {
    // A refused or failed schedule just means no notification.
  }
}

/** Back in the game: nothing pending, and the ones already shown are cleared. */
export async function clearNotifications(): Promise<void> {
  const p = await load();
  if (!p) return;
  try {
    await p.cancel({ notifications: [{ id: OFFLINE_ID }, { id: ENERGY_ID }] });
    await p.removeAllDeliveredNotifications();
  } catch {
    // Nothing to clear.
  }
}
