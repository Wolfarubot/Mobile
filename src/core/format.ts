import { registerText, setDecimalMark } from './textRegistry';

/** Registers one of the number and time formats for the Text editor and returns the text in use. */
const unit = (key: string, label: string, base: string): string =>
  registerText({ key: `format.${key}`, group: 'Game text', section: 'Numbers and times', label, base, plain: true });
const SUFFIXES = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc'].map((s, i) => (s ? unit(`suffix${i}`, `Suffix for 10^${i * 3}`, s) : ''));
/** The decimal mark ("1.23K"; some languages write "1,23K"). */
const DECIMAL = unit('decimal', 'Decimal mark', '.');
setDecimalMark(DECIMAL);
/** The thousands separator in counts written out in full ("10,000"; some languages write "10.000"). */
const THOUSANDS = unit('thousands', 'Thousands separator', ',');
/** A whole number written out in full, its thousands grouped: 10000 -> "10,000". */
export const grouped = (n: number): string => Math.round(n).toLocaleString('en-US').replace(/,/g, THOUSANDS);
const dec = (s: string): string => (DECIMAL === '.' ? s : s.replace('.', DECIMAL));
const TIME_H = unit('timeHours', 'Hours and minutes ({h}, {m})', '{h}h {m}m');
const TIME_M = unit('timeMinutes', 'Minutes and seconds ({m}, {sec})', '{m}m {sec}s');
const TIME_S = unit('timeSeconds', 'Seconds ({sec})', '{sec}s');
const fill = (t: string, v: Record<string, string | number>): string => t.replace(/\{(\w+)\}/g, (m, k: string) => (k in v ? String(v[k]) : m));

/** Formats large numbers compactly: 1234 -> "1.23K", 5.6e15 -> "5.60Qa". */
export function fmt(n: number): string {
  if (!Number.isFinite(n)) return '∞';
  if (n < 0) return '-' + fmt(-n);
  if (n < 1000) return n < 10 && n % 1 !== 0 ? dec(n.toFixed(1)) : Math.floor(n).toString();

  let tier = Math.floor(Math.log10(n) / 3);
  let scaled = n / 10 ** (tier * 3);
  // Rounding can push 999.99K up to "1000K"; roll over to the next tier.
  if (Number(scaled.toFixed(2)) >= 1000) {
    tier += 1;
    scaled /= 1000;
  }
  if (tier >= SUFFIXES.length) return n.toExponential(2).replace('+', '');
  const digits = scaled < 10 ? 2 : scaled < 100 ? 1 : 0;
  return dec(scaled.toFixed(digits)) + SUFFIXES[tier];
}

/**
 * The DPS meter's number: three digits, abbreviated (1.52M, 15.2B, 152T), so it stays the same
 * width as damage climbs.
 */
export function fmtDps(n: number): string {
  if (!Number.isFinite(n)) return '∞';
  if (n < 1000) return n < 100 ? dec(n.toFixed(n < 10 ? 2 : 1)) : Math.floor(n).toString();
  let tier = Math.floor(Math.log10(n) / 3);
  let scaled = n / 10 ** (tier * 3);
  const digits = (v: number) => 3 - (v < 10 ? 1 : v < 100 ? 2 : 3);
  if (Number(scaled.toFixed(digits(scaled))) >= 1000) {
    tier += 1;
    scaled /= 1000;
  }
  if (tier >= SUFFIXES.length) return n.toExponential(2).replace('+', '');
  return dec(scaled.toFixed(digits(scaled))) + SUFFIXES[tier];
}

/** Formats a duration in seconds as e.g. "2h 05m", "4m 09s" or "12s". */
export function fmtTime(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h > 0) return fill(TIME_H, { h, m: String(m).padStart(2, '0') });
  if (m > 0) return fill(TIME_M, { m, sec: String(sec).padStart(2, '0') });
  return fill(TIME_S, { sec });
}
