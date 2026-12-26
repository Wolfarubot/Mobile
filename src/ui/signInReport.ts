/**
 * Why a sign-in failed, in the words of whatever turned it away, for the small print of the sign-in error pop-up: so a
 * screenshot of it says what's wrong. On Android it also names the installed copy (its version, where it came from and
 * the SHA-1 of the certificate it's signed with) and whether the Firebase project knows that certificate: Google and
 * Apple only sign in copies it does, and Google Play signs its own copies with a different key than the build's.
 */
import { Capacitor, registerPlugin } from '@capacitor/core';
import { FIREBASE_CONFIG } from './firebaseConfig';

interface CopyInfo {
  /** The signing certificates' SHA-1s, as 40 hex digits (nearly always one). */
  sha1: string[];
  /** The app that installed it ("com.android.vending" is Google Play). */
  from: string;
  version: string;
  build: number;
}
/** android/…/CopyInfoPlugin.java. */
const CopyInfoPlugin = registerPlugin<{ get(): Promise<CopyInfo> }>('CopyInfo');

export type CertificateState = 'known' | 'unknown' | 'unchecked';

/** Whether the Firebase project lists this certificate for the Android app (`unchecked`: couldn't ask). */
async function certificateState(sha1: string): Promise<CertificateState> {
  try {
    const q = new URLSearchParams({ key: FIREBASE_CONFIG.apiKey, androidPackageName: 'com.variettestudios.pockethunter', sha1Cert: sha1 });
    const r = await fetch(`https://identitytoolkit.googleapis.com/v1/projects?${q}`);
    if (r.ok) return 'known';
    return (await r.text()).includes('INVALID_CERT_HASH') ? 'unknown' : 'unchecked';
  } catch {
    return 'unchecked';
  }
}

/** DA5C3C… as DA:5C:3C:…, the way the Play Console and Firebase write it. */
export const withColons = (hex: string): string => hex.match(/../g)?.join(':') ?? hex;

/** The small print: what went wrong (`detail`), then this copy of the app. In English everywhere, like any error code. */
export function reportLines(provider: string, detail: string, copy: CopyInfo | null, states: CertificateState[]): string[] {
  const lines = [`${provider}: ${detail || 'no reason given'}`];
  if (!copy) return lines;
  copy.sha1.forEach((h, i) => {
    const state = { known: 'in Firebase', unknown: 'NOT in Firebase', unchecked: 'not checked' }[states[i] ?? 'unchecked'];
    lines.push(`Certificate SHA-1 (${state}): ${withColons(h)}`);
  });
  lines.push(`Version ${copy.version} (${copy.build}), from ${copy.from === 'com.android.vending' ? 'Google Play' : copy.from || 'a file'}`);
  return lines;
}

/** The installed copy (Android only), and what Firebase says about each of its certificates. */
async function thisCopy(): Promise<{ copy: CopyInfo | null; states: CertificateState[] }> {
  if (Capacitor.getPlatform() !== 'android' || !Capacitor.isPluginAvailable('CopyInfo')) return { copy: null, states: [] };
  const copy = await CopyInfoPlugin.get().catch(() => null);
  return { copy, states: copy ? await Promise.all(copy.sha1.map(certificateState)) : [] };
}

/** True when Firebase knows none of this copy's certificates, so Google and Apple can't sign it in. */
export async function copyTurnedAway(): Promise<boolean> {
  const { states } = await thisCopy();
  return states.length > 0 && states.every((s) => s === 'unknown');
}

export async function signInReport(provider: string, detail: string): Promise<string[]> {
  const { copy, states } = await thisCopy();
  return reportLines(provider, detail, copy, states);
}
