import { describe, expect, it } from 'vitest';
import '../src/core/balance';
import '../src/ui/texts';
import { textHash } from '../src/core/lang';
import { TEXT_REGISTRY } from '../src/core/textRegistry';
import { readdirSync, readFileSync } from 'node:fs';

const marks = (s: string) => [...(s.match(/\{\w+\}/g) ?? [])].filter((m) => m !== '{s}' && m !== '{a}').sort().join(' ') + `|${(s.match(/\*\*/g) ?? []).length}`;

describe('Languages', () => {
  it('hashes English the same way as tools/i18n', () => {
    expect(textHash('Close')).toBe('1l0xxoj');
  });

  // Every pack: each translation of a line still in the game keeps that line's {placeholders} and **bold** marks.
  for (const f of readdirSync('src/i18n').filter((x) => x.endsWith('.json'))) {
    it(`${f}: translations keep their placeholders`, () => {
      const pack = JSON.parse(readFileSync(`src/i18n/${f}`, 'utf8')) as Record<string, [string, string]>;
      const bad: string[] = [];
      for (const [key, [hash, text]] of Object.entries(pack)) {
        const e = TEXT_REGISTRY.get(key);
        if (!e || textHash(e.base) !== hash) continue; // out of date: the game shows its English until it's redone
        if (marks(text) !== marks(e.base)) bad.push(`${key}: ${text}`);
      }
      expect(bad).toEqual([]);
    });
  }
});
