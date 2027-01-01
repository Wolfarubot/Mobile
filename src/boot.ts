import '@fontsource/pixelify-sans/400.css';
import '@fontsource/pixelify-sans/700.css';
import './ui/fonts';
import './style.css';
import { installEmojiIcons } from './ui/emojiIcons';
import { App as CapApp } from '@capacitor/app';
import { Capacitor, SystemBars } from '@capacitor/core';
import { GUARDIAN_MOVES_ON, OFFLINE_POPUP_SEC } from './core/balance';
import { askNotificationsOnce, clearNotifications, notificationsAvailable, scheduleNotifications } from './ui/notify';
import { Field } from './core/field';
import { Game } from './core/game';
import { hasDevBackup, loadDevPhase, loadGame, restoreDevBackup, saveGame, wipeSave } from './core/save';
import { cloudAutosave, cloudPutAway, cloudResume, cloudStatus, initCloudSave } from './ui/cloudSave';
import { AutoFrameRate } from './ui/autoFrameRate';
import { detailStep, setDetail } from './render/detail';
import { deserialize, newGame, serialize, type FrameRate, type GameState } from './core/state';
import type { AreaId, HunterId } from './core/balance';
import { BattleView } from './render/battle';

// Emoji anywhere in the UI are drawn as pixel-art icons.
installEmojiIcons();
initSound();
// iPhone Safari can hold back a tap's click while the field is busy: send it on finger up instead.
if (isIosWebKit()) installIosTap();
// The iPhone app plays full screen: the Home indicator fades away while you play (the status bar is hidden by
// Info.plist; Android hides both of its bars in MainActivity).
if (Capacitor.getPlatform() === 'ios') void SystemBars.hide().catch(() => {});
import { AppUI } from './ui/app';
import { initAds } from './ui/ads';
import { GEM_PACKS, startStore } from './ui/store';
import { initLeaderboards, submitScore } from './ui/leaderboard';
import { initDevAccount } from './ui/devAccount';
import { startUnboundPhases } from './ui/unboundPhase';
import { startShimmer } from './ui/shimmer';
import { TEXT_REGISTRY, txt } from './core/textRegistry';

// Dev builds: the text table, for tools/text/dump.mjs (the Text editor's list of every line).
if (import.meta.env.DEV) (window as unknown as { __texts: typeof TEXT_REGISTRY }).__texts = TEXT_REGISTRY;
import { perfFrame, perfOn } from './ui/perfMeter';
import { SamplerHost } from './ui/samplerHost';
import { initSound } from './ui/sound';
import { installIosTap, isIosWebKit } from './ui/iosTap';
import { watchPictures } from './render/kept';

const AUTOSAVE_SEC = 10;
/** A gap this long (ms) between two frames means the app was asleep (a locked phone), whatever the system said about it. */
const ASLEEP_MS = 5000;
/** The loading screen stays at least this long from launch, and until everything has loaded. */
const SPLASH_MIN_MS = 3000;

/** Fades out the loading screen (index.html) once fonts and images are in and the game has drawn its first frames. */
/**
 * The web version added to an iPhone's Home Screen: the page fills the whole screen (iOS can measure 100% short of
 * it there, leaving a gap at the bottom), and the menu sits lower over the home bar, as in Chrome's installed app.
 */
function fitIosHomeScreen(): void {
  const nav = navigator as Navigator & { standalone?: boolean };
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (Capacitor.isNativePlatform() || !ios || !(nav.standalone || matchMedia('(display-mode: standalone)').matches)) return;
  const root = document.documentElement;
  root.classList.add('ios-home');
  // Newer iOS can also report the window short by the status bar's height (393x793 on a 393x852 iPhone) while the page
  // still covers the whole screen, so take the screen's own height (its long side upright, its short side turned).
  const fit = () => {
    const upright = window.innerHeight >= window.innerWidth;
    const full = upright ? Math.max(screen.width, screen.height) : Math.min(screen.width, screen.height);
    root.style.setProperty('--app-h', `${Math.max(window.innerHeight, full)}px`);
  };
  fit();
  window.addEventListener('resize', fit);
  // iOS reports the new size a moment after turning the phone.
  window.addEventListener('orientationchange', () => setTimeout(fit, 300));
}
fitIosHomeScreen();

/** The most the loading screen waits on the game building its heavy tabs behind it (AppUI.preload). */
const PRELOAD_MAX_MS = 5000;

/** Lifts the loading screen once the page has loaded, at least SPLASH_MIN_MS in, and `preload` is done. */
async function hideSplash(preload: Promise<void>): Promise<void> {
  const splash = document.getElementById('splash');
  if (!splash) return;
  // Its wording from the text table (index.html's is the same, there before the game's code loads).
  for (const [cls, key] of [['.sp-title', 'menu.loading.title'], ['.sp-by', 'menu.loading.by']]) {
    const el = splash.querySelector(cls);
    if (el) el.textContent = txt(key);
  }
  const loaded = document.readyState === 'complete' ? Promise.resolve() : new Promise<void>((r) => window.addEventListener('load', () => r(), { once: true }));
  await Promise.all([loaded, document.fonts?.ready, preload.catch(() => {})]);
  // The battlefield, running again (see frame), gets a couple of frames in before it shows.
  await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
  await new Promise((r) => setTimeout(r, Math.max(0, SPLASH_MIN_MS - performance.now())));
  splash.classList.add('gone');
  setTimeout(() => splash.remove(), 500);
}
const UI_REFRESH_SEC = 0.15;
/** Settings → Frame rate: the most frames drawn per second (0: as many as the screen shows). */
const FRAME_CAP: Record<Exclude<FrameRate, 'auto'>, number> = { '30': 30, '60': 60, max: 0 };

async function boot(): Promise<void> {
  const saved = await loadGame();
  const game = new Game(saved ?? newGame());
  // Dev builds: the running game, for test scripts.
  if (import.meta.env.DEV) (window as unknown as { __game: Game }).__game = game;
  // The signed-in account (if any) comes back as the game starts.
  void import('./ui/account').then((m) => {
    m.initAccounts();
    if (import.meta.env.DEV) (window as unknown as { __account: unknown }).__account = { fake: m.devFakeSignIn, signOut: m.signOut, signInEmail: m.signInEmail, deleteAccount: m.deleteAccount, current: m.currentUser, cloud: cloudStatus };
  });
  const offline = saved ? game.applyOffline() : null;

  let saving = true;
  const save = () => {
    if (!saving) return;
    void saveGame(game.state);
    cloudAutosave();
  };
  const wipe = async () => {
    saving = false;
    await wipeSave();
    location.reload();
  };
  // Settings → Dev → Progress: swap in a progress phase (keeping your save to restore), or restore it.
  const devPhase = async (phase: GameState) => {
    saving = false;
    await loadDevPhase(game.state, phase);
    location.reload();
  };
  // Regression: the new run replaces this one.
  const regress = async (next: GameState) => {
    saving = false;
    await saveGame(next);
    location.reload();
  };
  const devRestore = async () => {
    saving = false;
    await restoreDevBackup();
    location.reload();
  };

  const field = new Field(game);
  // Settings → Dev → Guardian moves: a preview of the Guardians' new moves before they're switched on for everyone.
  const guardianPreview = () => {
    try {
      return localStorage.getItem('dev-guardian-moves') === '1';
    } catch {
      return false;
    }
  };
  if (guardianPreview()) field.guardianMoves = true;
  const setGuardianMoves = (on: boolean) => {
    try {
      if (on) localStorage.setItem('dev-guardian-moves', '1');
      else localStorage.removeItem('dev-guardian-moves');
    } catch {
      /* not kept: this session only */
    }
    field.guardianMoves = on || GUARDIAN_MOVES_ON;
    if (obs) obs.field.guardianMoves = field.guardianMoves;
  };
  if (import.meta.env.DEV) (window as unknown as { __field: Field }).__field = field;
  const canvas = document.getElementById('battle') as HTMLCanvasElement;
  const battle = new BattleView(canvas, game, field);
  if (import.meta.env.DEV) (window as unknown as { __battle: BattleView }).__battle = battle;
  // Dev builds: the effect steps (render/detail.ts), for test scripts to hold at one.
  let heldStep: number | null = null;
  if (import.meta.env.DEV) Object.assign(window, { __hold: (n: number | null) => (heldStep = n), __step: () => detailStep });
  // Areas → Details → Observe: another area's battlefield with just the Hunters stationed there, run on a copy of
  // the save (what happens in it isn't kept; their real gains go on as usual) and drawn instead of yours.
  let obs: { area: AreaId; game: Game; field: Field; battle: BattleView; group: string; gear: string; at: number } | null = null;
  /** What the observed Hunters are wearing, their training and skills, from the real save (to spot changes). */
  const gearKey = (group: HunterId[]) =>
    JSON.stringify(group.map((h) => [game.state.hunters[h], (game.state.equipment[h] ?? []).map((uid) => (uid != null ? (game.gearItem(uid) ?? null) : null))]));
  /**
   * Keeps the observed copy in step with the real save: a Hunter re-equipped, trained or given skills while you
   * watch fights on with the change at once, and a Hunter stationed there or taken away (or its Totem raised) restarts the view.
   */
  const syncObserved = () => {
    if (!obs) return;
    const group = game.stationedIn(obs.area);
    if (group.join(',') !== obs.group || obs.game.totemUp(obs.area) !== game.totemUp(obs.area)) {
      observe(obs.area);
      return;
    }
    // Boosts bought or running out show on the battlefield being watched too.
    obs.game.state.boosts = structuredClone(game.state.boosts);
    const key = gearKey(group);
    if (key === obs.gear) return;
    obs.gear = key;
    const copy = obs.game.state;
    const real = deserialize(serialize(game.state))!;
    copy.inventory = real.inventory;
    for (const h of group) {
      copy.hunters[h] = { ...real.hunters[h], station: obs.area };
      copy.equipment[h] = real.equipment[h];
    }
  };
  const stopObserving = () => {
    if (!obs) return;
    obs.battle.dispose();
    obs = null;
    battle.setActive(true);
  };
  const observe = (area: AreaId): boolean => {
    stopObserving();
    const group = game.stationedIn(area);
    if (!group.length || area === game.area) return false;
    const state = deserialize(serialize(game.state))!;
    state.area = area;
    if (state.totem) state.totemCharge[state.totem.area] = Infinity; // the real save's clock says when it ends (syncObserved)
    for (const [id, h] of Object.entries(state.hunters)) h.station = h.recruited && group.includes(id as HunterId) ? area : null;
    const copy = new Game(state);
    const f = new Field(copy, group[0]);
    f.guardianMoves = field.guardianMoves;
    obs = { area, game: copy, field: f, battle: new BattleView(canvas, copy, f), group: group.join(','), gear: gearKey(group), at: 0 };
    battle.setActive(false);
    return true;
  };
  if (import.meta.env.DEV) Object.defineProperty(window, '__observed', { get: () => obs });
  const ui = new AppUI(game, { save, wipe, devPhase, devRestore, hasDevBackup, regress, observe, stopObserving, observing: () => obs?.area ?? null, guardianMoves: () => field.guardianMoves, setGuardianMoves });
  // Cloud saves (signed in): the account's save, swapped in when picked (the game restarts with it).
  initCloudSave({
    state: () => game.state,
    replace: async (next) => {
      saving = false;
      await saveGame(next);
      location.reload();
    },
    choose: (device, cloud) => ui.askCloudChoice(device, cloud),
  });
  if (import.meta.env.DEV) (window as unknown as { __ui: AppUI }).__ui = ui;
  // The Unbound shimmer: each frame and name at its own point in the cycle.
  startUnboundPhases();
  startShimmer();
  // Leaderboards (signed in): each finished minigame play and Boss Rush goes up on the boards it beats.
  initLeaderboards({ state: () => game.state, save });
  initDevAccount();
  game.on((e) => {
    if (e.type === 'score') submitScore(e.event, e.expert, e.score, e.song);
  });
  // Rewarded ads (the app only): the consent message where needed and the first ads load a moment after start-up,
  // unless ads were removed.
  if (!game.state.noAds) setTimeout(() => void initAds(), 3000);
  // Store purchases: anything paid for but not yet delivered arrives now, Remove Ads comes back after a reinstall, and
  // purchases finishing later (a pending payment, Ask to Buy) arrive whenever they do. Each is granted once and saved
  // before the store is told it's done.
  void startStore((id, key) => {
    const gems = (pid: string) => {
      const p = GEM_PACKS.find((x) => x.id === pid);
      return p ? (p.gems ?? 0) + (p.bonus ?? 0) : undefined;
    };
    const got = game.deliverPurchase(id, key, gems);
    if (got === null) return false;
    if (got !== 'dup') {
      save();
      ui.purchaseDelivered(got, gems(id) ?? 0);
    }
    return true;
  });
  // Measures each farming group on a hidden copy of its battlefield, for offline gains and stationed Hunters.
  const sampler = new SamplerHost(game, () => field.view);
  if (!game.state.flags.welcome) ui.showWelcome();
  else if (offline && offline.away >= OFFLINE_POPUP_SEC) {
    ui.showOffline(offline);
    // The first time back from being away: the phone asks whether the game may send notifications (see notify.ts).
    void askNotificationsOnce();
  }
  // Back in the game: tips that came due while you were away wait behind the envelope rather than popping up.
  else ui.collectAwayTips();

  // Main loop: simulation runs every frame; the DOM refreshes on a slower cadence.
  let last = performance.now();
  let playAcc = 0;
  const auto = new AutoFrameRate();
  /** How soon after the last drawn frame the browser was ready for another (ms; 0: not yet). */
  let ready = 0;
  let unseen = 0;
  let uiAcc = 0;
  let saveAcc = 0;
  // Behind a minigame everything stops: the fight, the menus, autosaves and the background samples, so the phone has
  // only the minigame to run. The time is made up (Game.catchUp) as it ends, before its reward is worked out.
  let stood = 0;
  let standing = false;
  const makeUp = () => {
    const sec = stood;
    stood = 0;
    if (sec <= 0) return;
    game.catchUp(sec);
    game.notePlay(sec);
  };
  ui.beforeMinigamePays = makeUp;
  const frame = (now: number) => {
    requestAnimationFrame(frame);
    // Asleep since the last frame, and the phone hasn't said we're back yet (or never said we left): the time away is
    // paid now, before anything saves. A save stamps the time last seen, so one first would lose the whole night.
    if (now - last > ASLEEP_MS) {
      away = true;
      onShow();
      return;
    }
    // Behind the loading screen, once the battlefield has been drawn (so its scenery is loading), the fight waits: it
    // took most of the time the menus being built there needed.
    if (ui.preloading && ++unseen > 2) {
      last = now;
      return;
    }
    if (ui.minigameOpen !== standing) {
      standing = ui.minigameOpen;
      sampler.hold(standing);
    }
    if (standing) {
      stood += (now - last) / 1000;
      last = now;
      ready = 0;
      return;
    }
    // Settings → Frame rate: skip screen refreshes past the cap (the next frame simulates the time skipped).
    const rate = game.state.settings.fps;
    const cap = rate === 'auto' ? auto.cap : FRAME_CAP[rate];
    if (!ready) ready = now - last;
    if (cap && now - last < 1000 / cap - 2) return;
    const gap = now - last;
    // A phone that can't keep up draws fewer frames, then fewer effects (see AutoFrameRate). Judged by the battlefield's
    // own frames: not while loading behind the splash, nor under a full-screen view.
    if (!ui.battleHidden() && !document.getElementById('splash')) {
      auto.frame(gap, ready, rate === 'auto');
      if ((heldStep ?? auto.cut) !== detailStep) setDetail(heldStep ?? auto.cut);
    }
    ready = 0;
    // Clamp so a throttled/backgrounded tab doesn't simulate a huge jump (offline logic covers that).
    const dt = Math.min(0.25, gap / 1000);
    last = now;
    // Settings → Dev → Frame times: how long each part of the frame takes.
    const timed = perfOn();
    let t0 = timed ? performance.now() : 0;
    const lap = () => {
      const t = performance.now();
      const ms = t - t0;
      t0 = t;
      return ms;
    };
    let tick = 0;
    let fieldMs = 0;
    // Substep so fast bullets can't skip past enemies on a slow frame, but one step down to 20 frames a second and at
    // most 3: on a struggling phone, catching up a long frame in small steps would only make the next frame longer still.
    const steps = Math.max(1, Math.min(3, Math.ceil(dt * 20 - 0.1)));
    for (let i = 0; i < steps; i++) {
      game.tick(dt / steps);
      if (timed) tick += lap();
      field.update(dt / steps);
      if (timed) fieldMs += lap();
    }
    // Time played and the best DPS and gold per second, for the Account page (checked once a second).
    playAcc += dt;
    if (playAcc >= 1) {
      game.notePlay(playAcc);
      playAcc = 0;
    }
    if (obs) {
      // Observing: your field keeps fighting unseen; the observed one runs and is drawn.
      field.drainEvents();
      if (!game.stationedIn(obs.area).length || game.area === obs.area) stopObserving();
      else if ((obs.at += dt) >= 0.25) {
        obs.at = 0;
        syncObserved();
      }
    }
    if (obs) {
      for (let i = 0; i < steps; i++) {
        obs.game.tick(dt / steps);
        obs.field.update(dt / steps);
      }
      obs.battle.update(dt);
      if (!ui.battleHidden()) obs.battle.render();
    } else {
      battle.update(dt);
      // A full-screen view covers the battlefield: it keeps fighting, but isn't drawn.
      if (!ui.battleHidden()) battle.render();
    }
    const render = timed ? lap() : 0;
    uiAcc += dt;
    if (uiAcc >= UI_REFRESH_SEC * (detailStep ? 2 : 1)) {
      uiAcc = 0;
      ui.refresh();
    }
    if (timed) perfFrame(now, gap, cap, detailStep, { tick, field: fieldMs, render, ui: lap() });
    saveAcc += dt;
    if (saveAcc >= AUTOSAVE_SEC) {
      saveAcc = 0;
      save();
    }
  };
  requestAnimationFrame(frame);
  // A phone short of memory can wipe the pictures the game keeps: noticed, and painted again.
  watchPictures();
  // The loading screen's time builds the heavy tabs (Bestiary, Events, Areas) behind it, so they're quick in play.
  void hideSplash(ui.preload(PRELOAD_MAX_MS));

  // Leaving/returning: save on the way out, grant offline progress on the way back.
  let away = false;
  const onHide = () => {
    if (away) return;
    away = true;
    makeUp();
    save();
    cloudPutAway();
    void scheduleNotifications(game, true);
  };
  const onShow = () => {
    if (!away) return;
    away = false;
    last = performance.now();
    ui.quietLoot();
    cloudResume();
    void clearNotifications();
    const r = game.applyOffline();
    if (r.away >= OFFLINE_POPUP_SEC) {
      ui.showOffline(r);
      void askNotificationsOnce();
    }
    ui.refresh();
  };
  // While the game is open, the notifications are kept set a few minutes ahead (see notify.ts).
  if (notificationsAvailable()) {
    void clearNotifications();
    setInterval(() => {
      if (!away) void scheduleNotifications(game, false);
    }, 60_000);
  }
  document.addEventListener('visibilitychange', () => (document.hidden ? onHide() : onShow()));
  window.addEventListener('pagehide', onHide);

  if (Capacitor.isNativePlatform()) {
    await CapApp.addListener('pause', onHide);
    await CapApp.addListener('resume', onShow);
    await CapApp.addListener('backButton', () => {
      if (!ui.closeModal()) void CapApp.minimizeApp();
    });
  }
}

void boot();
