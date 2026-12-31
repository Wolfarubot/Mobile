import { afterEach, describe, expect, it, vi } from 'vitest';
import { existsSync } from 'node:fs';
import { eventDef, homeEvent, minigameStars, setEchoClock, SONGS, type SongId } from '../src/core/balance';
import { Game, type GameEvent } from '../src/core/game';
import { boardFor } from '../src/core/leaderboards';
import { regress } from '../src/core/regression';
import { deserialize, newGame, serialize } from '../src/core/state';
import { CHARTS } from '../src/ui/minigames/pixieCharts';
import { chartPath, songStage } from '../src/ui/minigames/pixieSerenade';
import type { MinigameApi } from '../src/ui/minigames/shell';
import { SONG_MUSIC, trackBeat } from '../src/ui/music';

const game = () => new Game(newGame(0), () => 0.5);

describe("Ba'al's songs (Pixie Serenade)", () => {
  afterEach(() => setEchoClock(() => Date.now()));

  it('open with the fourth and the sixth area, and stay open after a Regression', () => {
    const g = game();
    const open = () => SONGS.filter((s) => g.songOpen(s.id)).map((s) => s.id);
    expect(open()).toEqual(['magicTemple']);
    for (const a of ['glade', 'graveyard'] as const) g.state.areas[a].unlocked = true;
    expect(open()).toEqual(['magicTemple']);
    g.state.areas.crypt.unlocked = true;
    expect(open()).toEqual(['magicTemple', 'pyramid']);
    g.state.areas.depths.unlocked = true;
    expect(open()).toEqual(['magicTemple', 'pyramid']);
    g.state.areas.caves.unlocked = true;
    expect(open()).toEqual(['magicTemple', 'pyramid', 'theEvilOne']);
    g.state.regression.runs = 1;
    for (const a of ['glade', 'graveyard', 'crypt', 'depths', 'caves'] as const) g.state.areas[a].unlocked = false;
    expect(open()).toEqual(['magicTemple', 'pyramid', 'theEvilOne']);
  });

  it('plays the song last picked; a locked one can’t be', () => {
    const g = game();
    g.pickSong('pyramid');
    expect(g.songPick).toBe('magicTemple');
    g.state.areas.crypt.unlocked = true;
    g.pickSong('pyramid');
    expect(g.songPick).toBe('pyramid');
    expect(new Game(deserialize(serialize(g.state))!, () => 0.5).songPick).toBe('pyramid');
  });

  it('each keeps its own best scores and goes on its own leaderboard; the rest is shared', () => {
    const g = game();
    g.state.regression.runs = 1;
    const seen: GameEvent[] = [];
    g.on((e) => e.type === 'score' && seen.push(e));
    g.finishMinigame('pixieSerenade', 50);
    g.finishMinigame('pixieSerenade', 70, false, false, 'pyramid');
    g.finishMinigame('pixieSerenade', 40, false, false, 'pyramid');
    g.finishMinigame('pixieSerenade', 30, true, false, 'theEvilOne');
    expect(SONGS.map((s) => [g.songBest(s.id), g.songBest(s.id, true)])).toEqual([[50, 0], [70, 0], [0, 30]]);
    expect(g.state.events.pixieSerenade.best).toBe(50);
    expect(g.state.events.pixieSerenade.played).toBe(true);
    expect(g.buffLeft('pixieSerenade')).toBeGreaterThan(0);
    expect(seen.map((e) => e.type === 'score' && boardFor(e.event, e.expert, e.song)!.id)).toEqual(['pixieSerenade', 'pixiePyramid', 'pixiePyramid', 'pixieEvilOne-x']);
    // Saved, and kept through a Regression.
    const back = deserialize(serialize(g.state))!;
    expect(back.songs).toEqual(g.state.songs);
    // Saves from before the songs have none, and play Magic Temple.
    const old = JSON.parse(serialize(g.state));
    delete old.songs;
    expect(deserialize(JSON.stringify(old))!.songs).toEqual({ pick: 'magicTemple', best: {}, bestExpert: {} });
    // Other games take no notice of a song.
    g.finishMinigame('huntingPractice', 12, false, false, 'pyramid');
    expect(g.state.events.huntingPractice.best).toBe(12);
    expect(boardFor('huntingPractice', false, 'pyramid')!.id).toBe('huntingPractice');
  });

  it('a Rift Echo play counts for the song too', () => {
    const g = game();
    let now = 0;
    setEchoClock(() => now);
    while (eventDef('riftEcho').minigame !== 'pixieSerenade') now += 3_600_000;
    g.finishMinigame('riftEcho', 66, false, false, 'theEvilOne');
    expect(g.songBest('theEvilOne')).toBe(66);
    expect(g.songBest('magicTemple')).toBe(0);
    expect(g.state.events.pixieSerenade.played).toBe(true);
  });

  it('a par score pays the same gold and buff on every song, and each has its own stars', () => {
    const g = game();
    const ev = homeEvent('pixieSerenade');
    expect(minigameStars(ev, false, 'magicTemple')).toEqual(minigameStars(ev));
    for (const s of SONGS) {
      expect(g.minigameReward(ev.id, s.par, false, s.id).gold / g.minigameReward(ev.id, 60).gold).toBeCloseTo(1);
      expect(g.buffGain('pixieSerenade', ev.id, s.par, false, s.id)).toBeCloseTo(g.buffGain('pixieSerenade', ev.id, 60));
      expect(g.starsFor(ev.id, s.par, false, s.id)).toBe(2);
      expect(minigameStars(ev, true, s.id)).toHaveLength(5);
    }
  });

  it('every song has its music, with a tempo; the new ones a chart exactly one loop long', () => {
    const LOOPS: Record<string, number> = { pyramid: 46.1538, theEvilOne: 82.649 };
    for (const s of SONGS) expect(trackBeat(SONG_MUSIC[s.id]), s.id).toBeGreaterThan(0);
    expect(existsSync('public/music/pyramid.mp3')).toBe(true);
    expect(Object.keys(CHARTS)).toEqual(['pyramid', 'theEvilOne']);
    for (const [id, chart] of Object.entries(CHARTS)) {
      expect(chart).toMatch(/^[.a-l]+$/);
      expect((chart.length / 2) * trackBeat(SONG_MUSIC[id as SongId])!).toBeCloseTo(LOOPS[id], 2);
      let was = 0;
      for (const stage of [0, 1, 2, 3]) {
        const on = [...chart].flatMap((_, i) => (chartPath(chart, i, stage) === null ? [] : [i]));
        // More pixies at each stage, and never one path twice half a beat apart.
        expect(on.length).toBeGreaterThan(was);
        was = on.length;
        for (const i of on) if (chartPath(chart, i + 1, stage) !== null) expect(chartPath(chart, i + 1, stage)).not.toBe(chartPath(chart, i, stage));
      }
    }
    expect([0, 14, 15, 35, 60, 500].map(songStage)).toEqual([0, 0, 1, 2, 3, 3]);
  });

  it('a new song plays the same for everyone: tapping its chart as it comes scores, twice alike', async () => {
    vi.stubGlobal('Image', class {});
    const { pixieSerenade } = await import('../src/ui/minigames/pixieSerenade');
    const play = () => {
      const s = { t: 0, score: 0, lost: 0 };
      const api: MinigameApi = { W: 400, H: 800, floor: 800, top: 38, k: 1, layout: 'portrait', leftHanded: false, expert: false, choice: 'pyramid', get t() { return s.t; }, get score() { return s.score; }, lives: 3, addScore: (n) => void (s.score += n), loseLife: () => void s.lost++, pop() {}, end() {}, icon: () => true };
      const g = pixieSerenade(api);
      const half = trackBeat('pyramid')! / 2;
      let clock = 0;
      let next = 0;
      while (s.t < 30) {
        s.t += 1 / 60;
        g.step(1 / 60);
        clock += (1 / 60) * Math.min(1.3, 1 + 0.0025 * s.t);
        // Tap each half-beat's path as it comes (the first few set off before the song did).
        for (; (next + 1) * half <= clock; next++) {
          const path = chartPath(CHARTS.pyramid, next + 1, songStage(s.t - 3));
          if (path !== null && next * half > 4) g.tap(200 + (path - 1) * 80, 0);
        }
      }
      return s;
    };
    const [a, b] = [play(), play()];
    expect(a).toEqual(b);
    expect(a.score).toBeGreaterThan(40);
    vi.unstubAllGlobals();
  });

  it('best scores and the pick carry through a Regression', () => {
    const g = game();
    g.state.songs = { pick: 'pyramid', best: { pyramid: 90 }, bestExpert: { theEvilOne: 40 } };
    const next = regress(g.state, 0).state;
    expect(next.songs).toEqual(g.state.songs);
  });
});
