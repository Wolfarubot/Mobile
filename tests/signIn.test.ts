import { describe, expect, test } from 'vitest';
import { accountError } from '../src/ui/account';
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

  test('the small print names the copy and whether Firebase knows its certificate', () => {
    const sha1 = 'AB'.repeat(20);
    const lines = reportLines('Google', '[28444] No.', { sha1: [sha1], from: 'com.android.vending', version: '1.6', build: 1253 }, ['unknown']);
    expect(lines).toEqual(['Google: [28444] No.', `Certificate SHA-1 (NOT in Firebase): ${withColons(sha1)}`, 'Version 1.6 (1253), from Google Play']);
    expect(reportLines('Email', '', null, [])).toEqual(['Email: no reason given']);
  });
});
