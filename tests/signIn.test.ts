import { describe, expect, test } from 'vitest';
import { accountError, googleSheet } from '../src/ui/account';
import { reportLines, withColons } from '../src/ui/signInReport';

describe('a sign-in that fails', () => {
  test('backing out says nothing; Google turning the app away does, though it can read alike', () => {
    expect(accountError({ message: 'activity is cancelled by the user.' }).code).toBe('cancelled');
    expect(accountError({ message: '[16] Caller has been temporarily blocked due to too many canceled sign-in prompts.' }).code).toBe('failed');
    const e = accountError({ message: '[28444] Developer console is not set up correctly.' });
    expect(e.code).toBe('failed');
    expect(e.detail).toBe('[28444] Developer console is not set up correctly.');
    expect(accountError({ code: 'auth/app-not-authorized', message: 'This app is not authorized.' }).detail).toBe('auth/app-not-authorized · This app is not authorized.');
  });

  test("Android's older Google sheet is tried when today's turns the sign-in away, not when the player backs out", async () => {
    const no = { message: '[16] Account reauth failed.' };
    const tried: Array<boolean | undefined> = [];
    const sheet = (ok: boolean, why: object = no) => (o: { useCredentialManager?: boolean }) => {
      tried.push(o.useCredentialManager);
      return o.useCredentialManager === false ? (ok ? Promise.resolve('in') : Promise.reject({ message: '10: ' })) : Promise.reject(why);
    };
    expect(await googleSheet(sheet(true), true)).toBe('in');
    await expect(googleSheet(sheet(false), true)).rejects.toMatchObject({ code: 'failed', detail: '[16] Account reauth failed. | older sheet: 10: ' });
    expect(tried).toEqual([undefined, false, undefined, false]);
    tried.length = 0;
    await expect(googleSheet(sheet(true, { message: 'activity is cancelled by the user.' }), true)).rejects.toMatchObject({ code: 'cancelled' });
    await expect(googleSheet(sheet(true), false)).rejects.toMatchObject({ code: 'failed' });
    expect(tried).toEqual([undefined, undefined]);
  });

  test('the small print names the copy and whether Firebase knows its certificate', () => {
    const sha1 = 'AB'.repeat(20);
    const lines = reportLines('Google', '[28444] No.', { sha1: [sha1], from: 'com.android.vending', version: '1.6', build: 1253 }, ['unknown']);
    expect(lines).toEqual(['Google: [28444] No.', `Certificate SHA-1 (NOT in Firebase): ${withColons(sha1)}`, 'Version 1.6 (1253), from Google Play']);
    expect(reportLines('Email', '', null, [])).toEqual(['Email: no reason given']);
  });
});
