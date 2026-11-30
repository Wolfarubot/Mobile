import { describe, expect, it } from 'vitest';
import { Game } from '../src/core/game';
import { deserialize, newGame, serialize } from '../src/core/state';

const gemsFor = (id: string) => ({ gems_50: 50, gems_275: 275 } as Record<string, number>)[id];

describe('store purchases', () => {
  it('grants each transaction once, even across a save and reload', () => {
    const g = new Game(newGame());
    expect(g.deliverPurchase('gems_275', 'tx1', gemsFor)).toBe('gems');
    expect(g.state.gems).toBe(275);
    expect(g.deliverPurchase('gems_275', 'tx1', gemsFor)).toBe('dup');
    expect(g.state.gems).toBe(275);
    const back = new Game(deserialize(serialize(g.state))!);
    expect(back.deliverPurchase('gems_275', 'tx1', gemsFor)).toBe('dup');
    expect(back.deliverPurchase('gems_50', 'tx2', gemsFor)).toBe('gems');
    expect(back.state.gems).toBe(325);
  });

  it('removes ads once, and leaves unknown products for later', () => {
    const g = new Game(newGame());
    expect(g.deliverPurchase('remove_ads', 'a', gemsFor)).toBe('noAds');
    expect(g.state.noAds).toBe(true);
    expect(g.deliverPurchase('remove_ads', 'owned:remove_ads', gemsFor)).toBe('dup');
    expect(g.deliverPurchase('mystery', 'b', gemsFor)).toBeNull();
    expect(g.state.iapTx).toEqual(['a']);
  });
});
