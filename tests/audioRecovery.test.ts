import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

/** The phone's audio, a stand-in: what it says it's doing, and whether its clock really moves. */
let made: FakeContext[];
let native: boolean;
/** Whether audio can play at all just now, and what a stopped context calls itself. */
let phone: { works: boolean; hangs: boolean };
let press: Array<() => void>;
let page: { hidden: boolean };

const param = () => ({ value: 0, setValueAtTime: vi.fn(), linearRampToValueAtTime: vi.fn(), cancelScheduledValues: vi.fn(), setTargetAtTime: vi.fn() });
const node = () => ({ connect: (n: unknown) => n, disconnect: vi.fn(), gain: param() });
class FakeContext {
  state = 'running';
  asked: string[] = [];
  /** Its clock stands still, whatever its state (until a new one takes its place). */
  dead = false;
  private from = performance.now();
  private past = 0;
  destination = {};
  sampleRate = 48000;
  baseLatency = 0;
  constructor() {
    if (!native || !phone.works) this.state = 'suspended';
    made.push(this);
  }
  get currentTime() {
    return this.past + (this.state === 'running' && !this.dead && !phone.hangs ? (performance.now() - this.from) / 1000 : 0);
  }
  halt(state: string) {
    this.past = this.currentTime;
    this.state = state;
  }
  async resume() {
    this.asked.push('resume');
    if (!phone.works) return new Promise<void>(() => {});
    if (this.state !== 'running') this.from = performance.now();
    this.state = 'running';
  }
  async suspend() {
    this.asked.push('suspend');
    this.halt('suspended');
  }
  async close() {
    this.halt('closed');
  }
  createGain = node;
  createBufferSource = () => ({ ...node(), start: vi.fn(), stop: vi.fn(), playbackRate: param() });
  decodeAudioData = async () => ({ duration: 60, sampleRate: 48000, numberOfChannels: 1, length: 1, getChannelData: () => new Float32Array([1]) });
  createBuffer = () => ({ getChannelData: () => new Float32Array(1) });
}
vi.mock('@capacitor/core', () => ({ Capacitor: { isNativePlatform: () => native } }));

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval', 'setTimeout', 'clearTimeout', 'performance', 'Date'] });
  vi.resetModules();
  made = [];
  native = true;
  phone = { works: true, hangs: false };
  press = [];
  page = { hidden: false };
  vi.stubGlobal('window', { AudioContext: FakeContext, addEventListener: () => {} });
  vi.stubGlobal('document', {
    get hidden() {
      return page.hidden;
    },
    hasFocus: () => true,
    addEventListener: (e: string, f: () => void) => e === 'pointerdown' && press.push(f),
  });
  vi.stubGlobal('fetch', async () => ({ arrayBuffer: async () => new ArrayBuffer(1) }));
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

async function start() {
  const sound = await import('../src/ui/sound');
  const music = await import('../src/ui/music');
  sound.initSound();
  music.playMusic('magicTemple');
  await wait(3);
  return { sound, music };
}
const wait = (sec: number) => vi.advanceTimersByTimeAsync(sec * 1000);

describe("the game's audio, stopped by the phone", () => {
  it('is left alone while it plays', async () => {
    await start();
    await wait(60);
    expect(made).toHaveLength(1);
    expect(made[0].asked.filter((a) => a === 'suspend')).toEqual([]);
  });

  it("is resumed after an interruption (an iPhone's own state for it)", async () => {
    await start();
    made[0].halt('interrupted');
    await wait(1.1);
    expect(made[0].state).toBe('running');
    expect(made).toHaveLength(1);
  });

  it('is resumed at once by a tap', async () => {
    await start();
    made[0].halt('interrupted');
    for (const f of press) f();
    expect(made[0].asked).toContain('resume');
  });

  it('starts over on a new context when it says it runs but its clock stands still, and the music with it', async () => {
    const { music } = await start();
    expect(music.musicClock('magicTemple')!.pos).toBeGreaterThan(0);
    made[0].dead = true;
    await wait(5);
    expect(made[0].asked).toContain('suspend');
    expect(made).toHaveLength(2);
    expect(made[0].state).toBe('closed');
    const at = music.musicClock('magicTemple')!.pos;
    await wait(1);
    expect(music.musicClock('magicTemple')!.pos).toBeCloseTo(at + 1, 1);
    await wait(30);
    expect(made).toHaveLength(2);
  });

  it("isn't tried over and over while the phone won't play anything (a call), and comes back after", async () => {
    await start();
    phone.works = false;
    made[0].halt('interrupted');
    await wait(120);
    expect(made.length).toBeLessThanOrEqual(7);
    phone.works = true;
    await wait(3);
    expect(made[made.length - 1].state).toBe('running');
  });

  it('stays quiet in the background and under an ad, and carries on after', async () => {
    const { sound } = await start();
    page.hidden = true;
    await wait(60);
    expect(made[0].state).toBe('suspended');
    page.hidden = false;
    await wait(3);
    expect(made[0].state).toBe('running');
    sound.holdAudio(true);
    await wait(60);
    expect(made[0].state).toBe('suspended');
    sound.holdAudio(false);
    // The ad's own audio ending stops the game's a moment later.
    made[0].halt('interrupted');
    await wait(3);
    expect(made[0].state).toBe('running');
    expect(made).toHaveLength(1);
  });

  it('in a browser waits for the first press', async () => {
    native = false;
    phone.works = false;
    await start();
    await wait(60);
    expect(made).toHaveLength(1);
  });
});

describe('Pixie Serenade', () => {
  /** Plays it for a while (nobody tapping), with the song's clock as given, and counts the pixies that slip past. */
  async function play(sec: number, clock: (t: number) => { pos: number; beat: number } | null) {
    let t = 0;
    let slipped = 0;
    vi.doMock('../src/ui/music', () => ({ MINIGAME_MUSIC: { pixieSerenade: 'magicTemple' }, trackBeat: () => 60 / 103, setMusicRate: () => {}, musicClock: () => clock(t) }));
    vi.stubGlobal('Image', class {});
    const { pixieSerenade } = await import('../src/ui/minigames/pixieSerenade');
    const api = { W: 400, H: 800, k: 1, layout: 'portrait', leftHanded: false, expert: false, get t() { return t; }, score: 0, lives: 3, addScore() {}, loseLife: () => slipped++, pop() {}, end() {}, icon: () => true } as const;
    const game = pixieSerenade(api);
    for (; t < sec; t += 1 / 60) game.step(1 / 60);
    vi.doUnmock('../src/ui/music');
    return slipped;
  }
  const beat = 60 / 103;

  it('sends as many pixies down with its song stopped, cut off or starting over as with it playing', async () => {
    const well = await play(20, (t) => ({ pos: t, beat }));
    expect(well).toBeGreaterThan(5);
    const near = (n: number) => expect(Math.abs(n - well)).toBeLessThanOrEqual(2);
    near(await play(20, () => ({ pos: 0, beat })));
    near(await play(20, () => null));
    near(await play(20, (t) => ({ pos: Math.min(t, 6), beat })));
    // Stopped for a while, then on from the start of the song.
    near(await play(20, (t) => ({ pos: t < 6 ? t : t < 12 ? 6 : t - 12, beat })));
  });
});
