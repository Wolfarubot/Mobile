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
