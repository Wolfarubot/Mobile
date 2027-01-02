// What record.cjs can record: a dev preset, who's on the field, what's started, and how long.
const HIDE = '.mg-hud .mg-quit,.mg-lives{display:none!important}';
// On the field with you: just these Hunters.
const V = [270, 480, 4]; // closer in
const only = (...ids) => (s) => { for (const [id, h] of Object.entries(s.hunters)) h.station = h.recruited && ids.includes(id) ? s.area : null; };
// Monsters you can see just now.
const COUNT = () => { const f = window.__field; const b = window.__battle; const W = b.w / 2 / f.zoom, H = b.h / 2 / f.zoom; return f.enemies.filter((e) => e.hp > 0 && Math.abs(e.x) < W + e.r && Math.abs(e.y) < H + e.r).length; };
// Every Hunter on the field readies their ability `at` seconds in.
const cast = (at) => `(t) => { if (Math.abs(t - ${at}) < 0.02) { const f = window.__field; for (const h of f.helpers) h.specialCd = 0; } return null; }`;
const swarm = (id) => `() => { __game.state.energy = 100; __game.startEvent('${id}'); }`;
module.exports = {
  stampede: { preset: 'meteors-end', ui: true, css: HIDE, sec: 40,
    start: async () => {
      const B = await import('/src/core/balance.ts'); const R = await import('/src/ui/minigames/stampedeRun.ts'); const P = R.StampedeRun.prototype; const step = P.step;
      const mul = (a) => () => { a = (a + 0x6d2b79f5) | 0; let x = Math.imul(a ^ (a >>> 15), 1 | a); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
      P.step = function (dt) { if (window.__run !== this) { window.__run = this; this.rng = mul(72); } if (!window.__noSteer) this.steer(); return step.call(this, dt); };
      __game.state.energy = 100; __ui.playMinigame(B.EVENTS.find((e) => e.id === 'meteorBounce')); document.querySelector('.mg-go').click();
    },
    each: (t) => { const r = window.__run; return r ? [r.n, r.golems, r.over ? 1 : 0, r.fight ? r.fight.type + r.fight.m : ''] : null; } },

  // Horde growth: one slime, then more and more.
  h1: { view: V, preset: 'forest-start', sec: 5, warm: 3, each: COUNT, start: () => { const f = window.__field; f.enemies.splice(1); if (f.enemies[0]) { f.enemies[0].x = -70; f.enemies[0].y = 110; } } },
  h2: { preset: 'forest-end', sec: 3, warm: 10, each: COUNT, setup: swarm('slimeSwarm') },
  h3: { preset: 'graveyard-end', sec: 3, warm: 10, each: COUNT, setup: swarm('nightOfTheDead') },
  h4: { preset: 'caves-start', sec: 3, warm: 12, each: COUNT, setup: swarm('demonSurge') },
  h5: { preset: 'fortress-start', sec: 3, warm: 12, each: COUNT, setup: swarm('cloudburst') },
  h6: { preset: 'rift-start', sec: 5, warm: 14, each: COUNT, setup: swarm('shadowTide') },
  h7: { preset: 'mines-start', sec: 3, warm: 14, each: COUNT, setup: swarm('koboldRaid') },
  h8: { preset: 'peaks-start', sec: 3, warm: 14, each: COUNT, setup: swarm('wolfBlizzard') },
  // The typical RPG: slimes first, the Rift last.
  r1: { view: V, preset: 'forest-start', sec: 7, warm: 9, each: COUNT },
  r2: { preset: 'graveyard-start', sec: 2, warm: 16 },
  r3: { preset: 'depths-start', sec: 2, warm: 14 },
  r4: { preset: 'peaks-start', sec: 2, warm: 14 },
  r5: { preset: 'fortress-start', sec: 2, warm: 14 },
  r6: { preset: 'rift-start', sec: 8, warm: 12, save: only('glimmer', 'lichlord', 'spaceslime'), setup: swarm('shadowTide') },
  r7: { preset: 'rift-end', sec: 6, warm: 12, each: COUNT, save: only('celeste', 'spaceslime', 'riftwalker') },
  r8: { preset: 'rift-start', sec: 6, warm: 12, save: only('ranger', 'glimmer', 'osteomancer') },

};
// Each Divine ability, in a crowded Rift.
for (const k of ['dagger','sword','glaive','spear','hammer','longbow','rifle','repeater','wand','scepter','staff','focus','tome','shield','belt','crown','instrument'])
  module.exports['d_' + k] = { view: V, preset: 'rift-end', sec: 4.2, warm: 8, each: COUNT, save: only('celeste', 'spaceslime', 'riftwalker'), start: `() => { window.__field.previewDivine('${k}'); }` };
// Each Hunter beside you, their ability going off.
const G = { ranger: 'graveyard-end', druid: 'crypt-end', glimmer: 'peaks-end', osteomancer: 'cliffs-end', blacksmith: 'peaks-end', celeste: 'mines-end', lichlord: 'meteors-end', riftwalker: 'rift-end', scavenger: 'mines-end', haunter: 'cliffs-end', gambler: 'meteors-end', alchemist: 'glade-end', alien: 'rift-end', bard: 'depths-end' };
for (const [k, preset] of Object.entries(G)) module.exports['g_' + k] = { view: V, preset, sec: 3, warm: 9, save: (s) => { s.hunters[k].recruited = true; only(k)(s); }, each: cast(0.4) };
module.exports.g_alone = { view: V, preset: 'forest-start', sec: 3, warm: 7 };
// The Demon Lord: his entrance, the middle, and the last seconds (his health set so he falls just in time).
const boss = (left, secs) => `async () => { const g = window.__game, f = window.__field; g.state.energy = 100; g.startEvent('guardian-caves'); window.__want = [${left}, ${secs}]; window.__close = ${left} === 9; Object.defineProperty(window.__battle, 'banner', { get: () => null, set() {} }); }`;
const bossEach = `() => { const g = window.__game, f = window.__field; const b = f.enemies.find((e) => e.boss); const w = window.__want; if (b && w && w[0]) { g.bossTimer = w[0]; if (w[1]) { b.hp = b.maxHp * w[1]; } window.__want = null; } if (b && w === null && window.__close && g.bossTimer >= 1.35) b.hp = Math.max(b.hp, b.maxHp * (0.004 + (g.bossTimer - 1.35) * 0.0165)); if (b && g.bossTimer < 1.35 && g.bossTimer > 0) b.hp = Math.min(b.hp, b.maxHp * 0.004); const B = window.__battle; if (b) window.__at = [+(0.5 + (b.x * f.zoom) / B.w).toFixed(3), +(0.5 + (b.y * f.zoom) / B.h).toFixed(3)]; return [b ? +(b.hp / b.maxHp).toFixed(3) : -1, +g.bossTimer.toFixed(2), ...(window.__at || [0.5, 0.5]), b && (b.rage || b.enraged || b.gm?.rage) ? 1 : 0]; }`;
module.exports.b1 = { preset: 'caves-end', sec: 5, warm: 6, start: boss(0, 0), each: bossEach };
module.exports.b2 = { preset: 'caves-end', sec: 9, warm: 6, start: boss(24, 0.55), each: bossEach };
for (const [k, hp] of [['b3', 0.135], ['b4', 0.142], ['b5', 0.15], ['b6', 0.128]]) module.exports[k] = { preset: 'caves-end', sec: 12, warm: 6, start: boss(9, hp), each: bossEach };

// ---- The new minigames, played by the recorder ----
const open = (id, song) => `async () => { const B = await import('/src/core/balance.ts'); __game.state.energy = 100; for (const a of Object.values(__game.state.areas)) a.unlocked = true; __ui.playMinigame(B.eventDef('${id}')); document.querySelector('.mg-go').click(); }`;
const SHOW = '.mg-hud .mg-quit{display:none!important}';
// Ricochet: from the nest \`nest\` on, it looks for the shot that takes the most in one go, sweeps to it and lets go.
const rico = (nest) => ({ preset: 'meteors-end', ui: true, css: SHOW, sec: 13,
  patch: { ricochet: ['return {\n\t\ttitleSuffix', `window.__rc = { eyes: () => eyes, fly, gun, from, k, REACH, busy: () => flying.length > 0 || nextIn > 0 || endIn > 0, hits: () => hits, skip: (n) => { for (let i = 0; i < n; i++) { got += eyes.filter((e) => isEye(e) && !e.dead).length; lay(); } bullets = 9; }, got: () => got };`] },
  start: `async () => { await (${open('shootingGallery')})(); window.__rc.skip(${nest}); window.__plan = null; }`,
  each: `(t) => { const R = window.__rc; if (!R || t < 0.4) return null; const cv = document.querySelector('.minigame canvas'); const tap = (type, x, y) => cv.dispatchEvent(new PointerEvent(type, { clientX: x, clientY: y, pointerId: 5, bubbles: true }));
    let P = window.__plan; if (P && P.fired && !R.busy()) { P = window.__plan = null; }
    if (!P && !R.busy()) { const g = R.gun(); const live = R.eyes().filter((e) => !e.dead); let best = [-1, 0];
      for (let a = -Math.PI + 0.17; a < -0.17; a += 0.004) { const hit = new Set(); const q = [R.from({ dx: Math.cos(a), dy: Math.sin(a) })]; let n = 0; const boom = (e) => { if (hit.has(e)) return; hit.add(e); if (e.kind === 'fire') for (const o of live) if (o.kind !== 'rune' && !o.shut && !(o.hp > 0) && Math.hypot(o.x - e.x, o.y - e.y) < 74 * R.k + o.r * 0.5) boom(o); };
        while (q.length && n++ < 5) { const b = q.pop(); let left = b.left; for (; left > 0; left -= 5 * R.k) { if (R.fly(b, 5 * R.k)) left -= R.REACH * 0.02; if (b.y > 640) break; for (const e of live) if (!e.shut && !(e.hp > 0) && !hit.has(e) && Math.hypot(e.x - b.x, e.y - b.y) < e.r + 3 * R.k) { if (e.kind === 'rune') { hit.add(e); for (const s of [-0.5, 0.5]) { const w = Math.atan2(b.dy, b.dx) + s; q.push({ x: b.x, y: b.y, dx: Math.cos(w), dy: Math.sin(w), left: Math.max(left, R.REACH * 0.4), ghost: true }); } } else boom(e); } } }
        if (hit.size > best[0]) best = [hit.size, a]; }
      P = window.__plan = { a: best[1], n: best[0], t, from: best[1] + (best[1] > -Math.PI / 2 ? -0.75 : 0.75) }; if (P.from > -0.2) P.from = -0.2; if (P.from < -Math.PI + 0.2) P.from = -Math.PI + 0.2; tap('pointerdown', g.x + Math.cos(P.from) * 200, g.y + Math.sin(P.from) * 200); }
    if (P && !P.fired) { const u = Math.min(1, (t - P.t) / 1.0); const e = u * u * (3 - 2 * u); const g = R.gun(); const a = P.from + (P.a - P.from) * e; tap('pointermove', g.x + Math.cos(a) * 200, g.y + Math.sin(a) * 200); if (t - P.t > 1.25) { tap('pointerup', g.x + Math.cos(P.a) * 200, g.y + Math.sin(P.a) * 200); P.fired = true; } }
    return [R.hits(), R.got(), P ? P.n : 0, R.busy() ? 1 : 0]; }` });
for (const n of [2, 3, 4]) module.exports['rico' + n] = rico(n);
// Spirit Slide: a quick, careful player, the avalanche kept close.
module.exports.slide = { preset: 'meteors-end', ui: true, css: SHOW, sec: 14,
  patch: { spiritSlide: ['return {\n\t\ttitleSuffix', `window.__ss = { slope, pos: () => [x, y], moving: () => moving, swipe, close: (n) => { if (started && snow < y - n) snow = y - n; }, deep: () => deep };`] },
  start: open('icebreaker'),
  each: `(t) => { const D = window.__ss; if (!D || t < 0.5) return null; D.close(3.3); window.__wait = (window.__wait ?? 0) - 1; if (!D.moving() && window.__wait <= 0) { const [X, Y] = D.pos().map(Math.round); const seen = new Set([X + ',' + Y]); let fr = [[X, Y, 0, null]], bs = -1e9, best = null; for (let d = 0; d < 7 && fr.length; d++) { const nx = []; for (const [c, r, v, f] of fr) for (const m of [[-1, 0], [1, 0], [0, 1], [0, -1]]) { const [a, z] = D.slope.slide(c, r, m); if (seen.has(a + ',' + z)) continue; const at = D.slope.at(a, z); if (at.spike) continue; if (d === 0 && m[1] && D.slope.prowlers.some((p) => (p.row - r) * (z - p.row) > 0 && Math.abs(p.x + (p.v * Math.abs(p.row - r)) / 19 - c) < 1)) continue; seen.add(a + ',' + z); const s = v + (at.spirit ? 5 : 0) + (z - r) - 0.3; const g = f || m; nx.push([a, z, s, g]); if (s > bs) { bs = s; best = g; } } fr = nx; } if (best) { D.swipe(best); window.__wait = 4; } } return [Math.round(D.deep() * 2), window.__mgApi.score, window.__mgApi.lives]; }` };
// Golem Works: a few parts dropped with sense (golem1), then a case set up so that one bolt goes all the way (golem2).
const smith = { golemWorks: ['return {\n\t\ttitleAt', `window.__gw = { pile, PARTS, W, H, X, Y, now: (n) => { now = n; }, next: (n) => { next = n; }, get: () => [now, next, wait, chain, best] };`] };
module.exports.golem1 = { preset: 'meteors-end', ui: true, css: SHOW, sec: 9, patch: smith, start: open('clockworkTower'),
  each: `(t) => { const G = window.__gw; if (!G || t < 0.3) return null; const cv = document.querySelector('.minigame canvas'); const tap = (type, x) => cv.dispatchEvent(new PointerEvent(type, { clientX: G.X + x, clientY: G.Y + 60, pointerId: 5, bubbles: true })); const [now, , wait] = G.get(); let P = window.__p;
    if (!P && wait <= 0) { const same = G.pile.balls.filter((b) => b.n === now && b.touch).sort((a, b) => a.y - b.y)[0]; const to = same ? same.x : G.W * (0.88 - now * 0.17); P = window.__p = { t, to, from: window.__x ?? G.W / 2 }; tap('pointerdown', P.from); }
    if (P) { const u = Math.min(1, (t - P.t) / 0.24); const x = P.from + (P.to - P.from) * u * u * (3 - 2 * u); tap('pointermove', x); window.__x = x; if (t - P.t > 0.3) { tap('pointerup', x); window.__p = null; } } return G.get(); }` };
module.exports.golem2 = { preset: 'meteors-end', ui: true, css: SHOW, sec: 6.5, patch: smith,
  start: `async () => { await (${open('clockworkTower')})(); const G = window.__gw; const at = [[9,226.83,276.87,0.23],[8,76.59,287.32,-0.36],[7,246.81,137.21,0.14],[6,51.64,168.2,-0.07],[5,143.1,142.68,-1.15],[4,35.96,82.01,-0.2],[3,101.1,83.54,1.59],[2,179.59,86.49,-2.21],[1,215.6,64.65,-0.76]]; for (const [n, x, y, a] of at) { const b = G.pile.drop(n, x, y); Object.assign(b, { y, px: x, py: y, vx: 0, vy: 0, a, age: 2, touch: 1 }); } G.now(1); G.next(2); }`,
  each: `(t) => { const G = window.__gw; if (!G) return null; const cv = document.querySelector('.minigame canvas'); const tap = (type, x) => cv.dispatchEvent(new PointerEvent(type, { clientX: G.X + x, clientY: G.Y + 60, pointerId: 5, bubbles: true })); const at = (a) => Math.abs(t - a) < 0.017; const X = 215.6; if (at(0.2)) tap('pointerdown', 60); if (t > 0.3 && t < 1.7) { const u = Math.min(1, (t - 0.3) / 1.1); tap('pointermove', 60 + (X - 60) * u * u * (3 - 2 * u)); } if (at(1.8)) tap('pointerup', X); return G.get(); }` };
// Ultimates where it's bright enough to see them, a crowd in the way.
for (const [k, preset, event] of [['focus', 'peaks-end', 'wolfBlizzard'], ['staff', 'graveyard-end', 'nightOfTheDead'], ['belt', 'forest-end', 'slimeSwarm'], ['hammer', 'fortress-end', 'cloudburst'], ['wand', 'glade-end', null]])
  module.exports['u_' + k] = { view: V, preset, sec: 3.2, warm: 10, each: COUNT, save: only('celeste', 'spaceslime'), setup: event ? swarm(event) : undefined, start: `() => { window.__field.previewDivine('${k}'); }` };
// ---- Totems ----
// Late in the game, back in the Restless Graveyard: before its Totem goes up (tm1), its page as it's raised (tm2), and after (tm3).
const totem = (s) => { for (const a of ['forest', 'graveyard']) s.items[a + 'Totem'] = 1; s.totemCharge = { graveyard: 43200 }; s.area = 'graveyard'; };
const crew = (s) => { totem(s); only('ranger', 'glimmer', 'bard')(s); };
module.exports.tm1 = { view: V, preset: 'meteors-end', sec: 3, warm: 8, save: crew, each: COUNT };
module.exports.tm2 = { preset: 'meteors-end', ui: true, sec: 3.4, warm: 2, save: totem, view: [360, 640, 4], css: '.toast{display:block!important}',
  setup: () => { __ui.openAreaDetail('graveyard'); const b = [...document.querySelectorAll('button')].find((q) => /Raise Totem/.test(q.textContent)); b.scrollIntoView({ block: 'center' }); window.__b = b; },
  each: (t) => { if (Math.abs(t - 1.2) < 0.017) window.__b.click(); const r = window.__b.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; } };
module.exports.tm3 = { view: V, preset: 'meteors-end', sec: 5, warm: 10, save: crew, each: COUNT, setup: () => { __game.raiseTotem('graveyard'); } };
// Pixie Serenade, every pixie caught as she lands on her bar.
module.exports.serenade = { preset: 'meteors-end', ui: true, css: SHOW, sec: 12,
  patch: { pixieSerenade: ['return {\n\t\ttitleSuffix', `globalThis.__ps = { notes, laneX, lineY };`] }, start: open('pixieSerenade'),
  each: `(t) => { const P = window.__ps; if (!P) return null; const cv = document.querySelector('.minigame canvas'); for (const n of P.notes) if (!n.hit && !n.tapped && n.y > P.lineY() - 7) { n.tapped = true; for (const e of ['pointerdown', 'pointerup']) cv.dispatchEvent(new PointerEvent(e, { clientX: P.laneX(n.lane), clientY: P.lineY(), pointerId: 5 + n.lane, bubbles: true })); } return [window.__mgApi.score, window.__mgApi.lives, P.notes.length]; }` };

// ---- Played badly, on purpose ----
// The area you've finally reached, just as you arrive.
module.exports.at_depths = { preset: 'depths-start', sec: 4, warm: 8 };
module.exports.at_meteors = { preset: 'meteors-start', sec: 4, warm: 8 };
// Norm's Stampede: toward the good gate, then over to the other at the last moment; straight into every pack. (Seed 3587 turns
// down +110 for ×2 with one Norm left, and takes two Norms into forty monsters.)
// (The results' leaderboard line is left out: nobody else has played on the recorder's.)
module.exports.badnorm = { preset: 'meteors-end', ui: true, css: '.mg-hud .mg-quit,.mg-rank{display:none!important}', sec: 21,
  start: async () => {
    const B = await import('/src/core/balance.ts'); const R = await import('/src/ui/minigames/stampedeRun.ts'); const P = R.StampedeRun.prototype; const step = P.step;
    const mul = (a) => () => { a = (a + 0x6d2b79f5) | 0; let x = Math.imul(a ^ (a >>> 15), 1 | a); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
    let gates = 0;
    P.step = function (dt) {
      if (window.__run !== this) { window.__run = this; Object.assign(this, { rng: mul(3587), items: [], queue: [], edge: -520, wave: 0 }); this.ahead(); }
      const next = this.items.filter((x) => !x.done && x.y - (x.type === 'meteors' ? x.list.length * 85 : 0) < 20).sort((a, b) => b.y - a.y)[0];
      if (next) {
        if (next.type === 'gate') { const good = R.applyOp(this.n, next.l) >= R.applyOp(this.n, next.r) ? 0.3 : 0.7; this.to = 400 * (gates === 0 || next.y < -190 ? good : 1 - good); if (next !== window.__gate) { if (window.__gate) gates++; window.__gate = next; } }
        else this.to = next.type === 'rocks' ? next.gap : next.type === 'pack' ? next.x : 200;
      }
      return step.call(this, dt);
    };
    __game.state.energy = 100; __ui.playMinigame(B.EVENTS.find((e) => e.id === 'meteorBounce')); document.querySelector('.mg-go').click();
  },
  each: (t) => { const r = window.__run; return r ? [r.n, r.over ? 1 : 0, r.fight ? r.fight.type + r.fight.m0 : '', +r.t.toFixed(2)] : null; } };
// Ricochet: lines up a shot at the thick of them, then slips to one that comes close to the most and touches none.
module.exports.badrico = { ...rico(0), sec: 42, css: '.mg-hud .mg-quit{display:none!important}',
  patch: { ricochet: ['return {\n\t\ttitleSuffix', 'window.__rc = { eyes: () => eyes, fly, gun, from, k, REACH, left: () => bullets, got: () => got, busy: () => flying.length > 0 || nextIn > 0 || endIn > 0, over: () => bullets <= 0 };'] },
  start: `async () => { await (${open('shootingGallery')})(); window.__plan = null; window.__used = []; }`,
  each: `(t) => { const R = window.__rc; if (!R || t < 0.5) return null; const cv = document.querySelector('.minigame canvas'); if (!cv) return null; const tap = (type, x, y) => cv.dispatchEvent(new PointerEvent(type, { clientX: x, clientY: y, pointerId: 5, bubbles: true }));
    let P = window.__plan; if (P && P.fired && !R.busy()) P = window.__plan = null;
    if (!P && !R.busy() && !R.over()) { const g = R.gun(); const live = R.eyes().filter((e) => !e.dead); let miss = [-99, 0], most = [-1, 0];
      const fly = (a, d) => { const b = R.from({ dx: Math.cos(a), dy: Math.sin(a) }); let len = 0, left = b.left; const near = new Map(); let go = 0, fr = 0; for (; left > 0 && b.y < innerHeight + 20;) { if (go <= 0) go = 1150 * R.k * (d < 0 ? (fr++ % 3 === -d - 1 ? 0.034 : 0.033) : 1 / 30) * Math.min(1, 0.4 + left / (R.REACH * 0.25)); const st = d < 0 ? Math.min(go, 5 * R.k) : d; go -= st; left -= st; if (R.fly(b, st)) left -= R.REACH * 0.02; len += st; for (const e of live) { const m = Math.hypot(e.x - b.x, e.y - b.y) - e.r - 3 * R.k; if (m < (near.get(e) ?? 30 * R.k)) near.set(e, m); } } return { near: [...near.values()], len }; };
      for (let a = -Math.PI + 0.17; a < -0.17; a += 0.004) { const f = fly(a, -1); const got = f.near.filter((m) => m < 0).length; if (got > most[0]) most = [got, a]; if (got || f.near.some((m) => m < 2.5 * R.k)) continue;
        const v = f.near.filter((m) => m < 16 * R.k).length + f.len / (R.k * 900) - window.__used.reduce((n, u) => n + (Math.abs(u - a) < 0.1 ? 3 : 0), 0);
        if (v > miss[0] && [[a, -2], [a, -3], [a - 0.0008, -1], [a + 0.0008, -1], [a, 4 * R.k]].every(([x, d]) => fly(x, d).near.every((m) => m > 1.2 * R.k))) miss = [v, a, f.near.filter((m) => m < 16 * R.k).length]; }
      P = window.__plan = { a: miss[1], n: miss[2], t, aim: most[1], from: most[1] + (most[1] > -Math.PI / 2 ? -0.6 : 0.6) }; window.__used.push(miss[1]); tap('pointerdown', g.x + Math.cos(P.from) * 200, g.y + Math.sin(P.from) * 200); }
    if (P && !P.fired) { const g = R.gun(); const s = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }; const d = t - P.t; const a = P.from + (P.aim - P.from) * s(d / 0.7) + (P.a - P.aim) * s((d - 0.95) / 0.3) + Math.sin(t * 9) * 0.006 * (d < 1.2 ? 1 : 0); tap('pointermove', g.x + Math.cos(a) * 200, g.y + Math.sin(a) * 200); if (d > 1.4) { tap('pointerup', g.x + Math.cos(P.a) * 200, g.y + Math.sin(P.a) * 200); P.fired = true; } }
    return [R.left(), R.got(), P ? P.n : 0, R.busy() ? 1 : 0]; }` };

// ---- The game itself: its Hunters and recipes, then a weapon crafted, worn and upgraded, levels, skills, and a boss ----
// Before: a Frost sword, which the Wyvern resists. After: a Radiant scepter, its weakness.
const steps = (trains, weapon, stars, more = () => {}) => (s) => {
  for (const k of ['trainIntro', 'feedbackIntro', 'craftIntro', 'empowerIntro', 'minigameIntro', 'eventsIntro', 'questsIntro', 'quickTrainIntro', 'salvageIntro', 'wolfIntro']) s.flags[k] = true;
  s.settings = { ...s.settings, maxTrainPopup: false, autoSkillPopup: false, wornCardFull: true }; s.energy = 5; if (trains) s.main.trains = trains; const w = s.inventory.find((i) => i.uid === s.equipment.main[0]); w.base = weapon; w.stars = stars; delete w.mods;
  Object.assign(s.materials, { skystone: 48400, plume: 96100, skysteel: 900, orichalcum: 400, griffinClaw: 3100 }); more(s);
};
const real = (save, sec, start, each, preset = 'cliffs-end') => ({ preset, hands: true, warm: 3, sec, save, start: `async () => { __ui.lastPopup = 1e12; for (let i = 0; i < 4; i++) __ui.closeModal?.(); const q = (s, t) => [...document.querySelectorAll(s)].find((e) => e.offsetParent && (!t || e.textContent.includes(t) || e.title === t)); const at = window.__at; await (${start})(q, at); }`, each });
const BOSS = `() => { const e = window.__field.enemies.find((x) => x.boss && x.hp > 0); const g = window.__game; return [e ? +(e.hp / e.maxHp).toFixed(3) : g.guardianActive ? 1 : -1, +(g.bossTimer || 0).toFixed(1), g.levelOf('main')]; }`;
// Tapping the boss, `n` times a second from `from` to `to`.
const MASH = `(at, from, to, n) => { for (let t = from; t < to; t += 1 / n) at(t, () => { const e = window.__field.enemies.find((x) => x.boss && x.hp > 0); const c = document.querySelector('.battle-wrap canvas'); if (!e || !c) return null; const r = c.getBoundingClientRect(); return [r.left + r.width / 2 + e.x * window.__field.zoom, r.top + r.height / 2 + e.y * window.__field.zoom]; }); }`;
// A list run down by hand: from rest, quicker, and easing off.
const SCROLL = (dist, from, to) => `(t) => { const p = document.querySelector('#panel, .panel'); const el = window.__scroller ??= [...document.querySelectorAll('*')].filter((e) => e.scrollHeight > e.clientHeight + 200 && /auto|scroll/.test(getComputedStyle(e).overflowY) && e.offsetParent).sort((a, b) => b.clientHeight - a.clientHeight)[0]; if (!el) return null; const u = Math.max(0, Math.min(1, (t - ${from}) / ${to - from})); el.scrollTop = ${dist} * u * u * (3 - 2 * u); return Math.round(el.scrollTop); }`;
const everyone = (s) => { let n = 0; for (const h of Object.values(s.hunters)) { h.recruited = true; h.trains = Math.max(h.trains || 0, 260 + ((n++ * 37) % 190)); } };
module.exports.gp_hunters = real(steps(1050, 'skystoneSword', 5, everyone), 4, `(q, at) => { __ui.goTo('hunters'); __ui.setMenuFull?.(true); }`, SCROLL(620, 0.5, 3.4));
module.exports.gp_list = real(steps(1050, 'skystoneSword', 5), 4, `(q, at) => { __ui.invSub = 'crafting'; __ui.goTo('inventory'); __ui.setMenuFull?.(true); }`, SCROLL(3400, 0.4, 3.6));
module.exports.gp_gear = real(steps(0, 'frostbiteBlade', 3), 16, `async (q, at) => {
  __ui.invSub = 'crafting'; __ui.goTo('inventory'); setTimeout(() => q('.craft-tile', 'Ascendant Scepter')?.scrollIntoView({ block: 'center' }), 50);
  at(1.0, () => q('.craft-tile', 'Ascendant Scepter')); at(2.4, () => q('.fc-craft')); at(3.9, () => q('.toast-equip')); at(5.4, () => q('.es-hunter, .equip-screen button, .es-grid button', 'You')); at(7.0, () => q('.pk-inspect .buy')); for (let i = 0; i < 4; i++) at(9.0 + i * 0.75, () => q('.worn-card .pk-btns .buy', 'Upgrade')); }`);
module.exports.gp_train = real(steps(0, 'ascendantScepter', 5, (s) => { s.gold *= 900; }), 11, `(q, at) => { __ui.openHunterDetail('main'); at(0.9, () => [...document.querySelectorAll('.hunter-detail button')].find((e) => e.offsetParent && /^max$/i.test(e.textContent.trim()))); at(1.8, () => q('.hunter-detail .train .buy')); at(3.4, () => q('button[data-sub=skills]')); at(4.8, () => { const g = window.__game; const t = [...document.querySelectorAll('.tnode')].filter((e) => e.offsetParent); const id = g.skillTree('main').find((n) => g.canLearn('main', n.id)); const e = id && t.find((x) => x.querySelector('.tn-name')?.textContent === id.name); if (!e) return null; if (!window.__node) { window.__node = id.name; e.scrollIntoView({ block: 'center' }); } return e; }); for (let i = 0; i < 3; i++) at(6.2 + i * 0.75, () => q('.node-buy')); }`, `() => [__game.levelOf('main'), window.__node || '']`);
// (As the training and the skill left you: Lv 56, Deadly Taps maxed.)
module.exports.gp_boss = real(steps(1286, 'ascendantScepter', 5, (s) => { s.main.skills.deadlyTaps = 4; }), 42, `(q, at) => { __game.challengeGuardian(); (${MASH})(at, 3, 40, 3.5); }`, BOSS);
