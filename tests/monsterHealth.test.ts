import { describe, expect, it } from 'vitest';
import { AREAS, EMPOWER_SESSIONS_PER_LEVEL, areaEnemies, empowerMult, hpHold, type AreaId } from '../src/core/balance';
import { Game } from '../src/core/game';
import { newGame } from '../src/core/state';

const sessions = (level: number) => (level - 1) * EMPOWER_SESSIONS_PER_LEVEL;
const crypt = (level: number, unlocked = 1) => {
  const g = new Game(newGame(0), () => 0.5);
  for (const a of ['glade', 'graveyard', 'crypt'] as AreaId[]) g.state.areas[a].unlocked = true;
  const roster = areaEnemies('crypt').filter((e) => !e.guardianOnly).sort((a, b) => a.unlock - b.unlock);
  roster.forEach((e, i) => (g.state.bestiary[e.id].unlocked = i < unlocked));
  g.state.bestiary.crow.empower = sessions(level);
  return { g, roster };
};

describe("A monster's health, held back until its area's next one is unlocked", () => {
  it('goes up by half with each monster unlocked, and has no limit once they all are', () => {
    expect([1, 2, 3, 4, 5, 6].map((n) => hpHold(n, 6))).toEqual([1.5, 2, 2.5, 3, 3.5, Infinity]);
  });

  it('keeps a Lv 12 crow killable before the next monster, with its gold, drops and spawns in full', () => {
    const base = crypt(1).g.enemyStats('crow');
    const { g, roster } = crypt(12);
    const st = g.enemyStats('crow');
    expect(st.hp / base.hp).toBeCloseTo(1.5);
    expect(st.gold / base.gold).toBeCloseTo(empowerMult('gold', sessions(12)));
    expect(st.spawnRate / base.spawnRate).toBeCloseTo(empowerMult('spawn', sessions(12)));
    expect(st.dropChance / base.dropChance).toBeCloseTo(empowerMult('drops', sessions(12)));
    expect(g.hpHeld('crow')).toEqual({ at: 1.5, next: roster[1].id });
  });

  it('follows each unlock, up to all of its own growth', () => {
    const base = crypt(1).g.enemyStats('crow').hp;
    const { g, roster } = crypt(12);
    g.state.gold = 1e30;
    g.state.areas.crypt.kills = 1e9;
    const hp = [g.enemyStats('crow').hp / base];
    for (const e of roster.slice(1)) {
      expect(g.unlockEnemy(e.id)).toBe(true);
      hp.push(g.enemyStats('crow').hp / base);
    }
    const full = empowerMult('hp', sessions(12));
    [1.5, 2, 2.5, 3, full, full].forEach((x, i) => expect(hp[i]).toBeCloseTo(x));
    expect(g.hpHeld('crow')).toBeNull();
  });

  it('leaves a monster levelled as it goes alone, and holds in every area', () => {
    const { g } = crypt(3);
    expect(g.enemyStats('crow').hp / crypt(1).g.enemyStats('crow').hp).toBeCloseTo(empowerMult('hp', sessions(3)));
    expect(g.hpHeld('crow')).toBeNull();
    for (const a of AREAS) {
      const first = areaEnemies(a.id).find((e) => e.unlock === 0 && !e.guardianOnly)!;
      const h = new Game(newGame(0), () => 0.5);
      for (const e of areaEnemies(a.id)) h.state.bestiary[e.id].unlocked = e.id === first.id;
      h.state.bestiary[first.id].empower = sessions(20);
      expect(h.hpHeld(first.id)?.at, a.id).toBe(1.5);
    }
  });
});
