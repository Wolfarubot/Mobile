import { describe, expect, it } from 'vitest';
import { CHEKHOV, gearDef, weaponHit, GEAR, type GearId } from '../src/core/balance';
import { Field } from '../src/core/field';
import { Game } from '../src/core/game';
import { newGame } from '../src/core/state';

/** Your Hunter in the Woods holding Chekhov's Gun. */
function holding(): { g: Game; f: Field } {
  const s = newGame(0);
  s.inventory.push({ uid: 99, base: 'chekhovGun' as GearId, stars: 1, invested: { gold: 0, mats: {} } } as never);
  const g = new Game(s, () => 0.99);
  s.equipment.main = [99, s.equipment.main![1], null];
  const f = new Field(g);
  f.setView(390, 420);
  return { g, f };
}

describe("Chekhov's Gun", () => {
  it('a Void Rift rifle with one massive round a magazine and a very long reload, each round ×CHEKHOV.damage a Rift rifle shot', () => {
    const d = gearDef('chekhovGun' as GearId);
    expect(d).toMatchObject({ weaponClass: 'rifle', rarity: 'exalted', tier: 12 });
    const { g } = holding();
    const cls = g.weaponClassOf('main')!;
    expect(cls).toMatchObject({ creep: true, mag: 1, reload: CHEKHOV.reload });
    // Its rounds hit about CHEKHOV.damage as hard as the Rift's best plain rifle (within the chain's rounding).
    const best = Math.max(...GEAR.filter((x) => x.weaponClass === 'rifle' && x.tier === 12 && !x.tweak?.creep).map((x) => weaponHit(x, 1)), weaponHit(gearDef('lichRifle' as GearId), 1));
    expect(weaponHit(d, 1) / best).toBeGreaterThan(CHEKHOV.damage * 0.85);
    expect(weaponHit(d, 1) / best).toBeLessThan(CHEKHOV.damage * 1.15);
  });

  it('its round crawls across the field, as big as CHEKHOV.size, hitting every monster in its path once', () => {
    const { f } = holding();
    for (let i = 0; i < 200 && !f.bullets.some((b) => b.kind === 'mass'); i++) f.update(0.05);
    const b = f.bullets.find((x) => x.kind === 'mass')!;
    expect(b).toBeTruthy();
    expect(Math.hypot(b.vx, b.vy)).toBeCloseTo(CHEKHOV.speed);
    expect(b.pierce).toBe(Infinity);
    expect(b.size).toBe(CHEKHOV.size);
    // It lives long enough to cross the whole field.
    const { halfW, halfH } = f as unknown as { halfW: number; halfH: number };
    expect(b.life * CHEKHOV.speed).toBeGreaterThan(Math.hypot(halfW, halfH) * 2);
  });
});
