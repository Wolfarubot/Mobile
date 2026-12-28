import { beforeEach, describe, expect, test, vi } from 'vitest';
import { Game } from '../src/core/game';
import { newGame } from '../src/core/state';

/** A stand-in phone: what it says when asked, and what's been set. */
const phone = vi.hoisted(() => ({ display: 'prompt', answer: 'granted', asks: 0, set: [] as Array<{ id: number; schedule: { at: Date } }>, off: [] as number[] }));
vi.mock('@capacitor/core', () => ({ Capacitor: { isNativePlatform: () => true, isPluginAvailable: () => true } }));
// Like a real Capacitor plugin, it answers to any name at all: `then` gives a call that never settles.
vi.mock('@capacitor/local-notifications', () => {
  const calls: Record<string, (o: never) => Promise<unknown>> = {
    checkPermissions: async () => ({ display: phone.display }),
    requestPermissions: async () => (phone.asks++, { display: (phone.display = phone.answer) }),
    schedule: async (o: { notifications: typeof phone.set }) => void phone.set.push(...o.notifications),
    cancel: async (o: { notifications: Array<{ id: number }> }) => void phone.off.push(...o.notifications.map((n) => n.id)),
    removeAllDeliveredNotifications: async () => {},
  };
  return { LocalNotifications: new Proxy({}, { get: (_, name) => calls[String(name)] ?? (() => new Promise(() => {})) }) };
});

let notify: typeof import('../src/ui/notify');
const kept = new Map<string, string>();

describe('Phone notifications', () => {
  beforeEach(async () => {
    vi.resetModules();
    kept.clear();
    vi.stubGlobal('localStorage', { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v) });
    Object.assign(phone, { display: 'prompt', answer: 'granted', asks: 0, set: [], off: [] });
    notify = await import('../src/ui/notify');
  });

  test('the phone is asked, and answers', async () => {
    expect(await notify.notificationsAllowed()).toBe('ask');
    expect(await notify.askNotifications()).toBe(true);
    expect(phone.asks).toBe(1);
    expect(await notify.notificationsAllowed()).toBe('yes');
  });

  test('coming back asks once per phone, and never one that has its answer', async () => {
    phone.answer = 'prompt-with-rationale'; // Android, after a first no
    await notify.askNotificationsOnce();
    await notify.askNotificationsOnce();
    expect(phone.asks).toBe(1);
    expect(await notify.notificationsAllowed()).toBe('ask');
    kept.clear();
    await notify.askNotificationsOnce();
    phone.display = 'denied';
    await notify.askNotificationsOnce();
    expect(phone.asks).toBe(1);
    expect(await notify.notificationsAllowed()).toBe('blocked');
  });

  test('leaving sets the ones that are on, once the phone allows them', async () => {
    const g = new Game(newGame());
    const t = Date.now();
    await notify.scheduleNotifications(g, true);
    expect(phone.set).toEqual([]);
    phone.display = 'granted';
    await notify.scheduleNotifications(g, true);
    expect(phone.set.map((n) => n.id)).toEqual([1]);
    expect(Math.abs(phone.set[0].schedule.at.getTime() - t - g.offlineCapSec() * 1000)).toBeLessThan(5000);
    g.state.settings.notifyOffline = false;
    phone.off = [];
    await notify.scheduleNotifications(g, true);
    expect(phone.set).toHaveLength(1);
    expect(phone.off).toContain(1);
    await notify.clearNotifications();
    expect(phone.off).toContain(2);
  });
});
