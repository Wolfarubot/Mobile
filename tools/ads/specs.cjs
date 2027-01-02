// The ads' cuts: which frames of which recorded scene, the captions over them, and the sounds. (compose.cjs)
// In a caption, a word starting with * is gold, ! red, + green, ~ blue.
const RIFT = 'brightness(1.45) saturate(1.35) contrast(1.05)'; const FROZEN = 'brightness(2.1) saturate(1.45) contrast(1.05)';
const cut = (at, v = 0.55) => ['rpg-battle-miss-evade', at, v, 1.1];
module.exports = {
  // 1. The gate runner that's real.
  norm: {
    clips: [
      { s: 'stampede', a: 20, b: 152, v: 1.35, len: 3.2, kick: 0 },
      { s: 'stampede', a: 160, b: 262, v: 1.35, len: 2.4, flash: 0.35 },
      { s: 'stampede', a: 348, b: 470, v: 1.4, len: 2.5, flash: 0.35 },
      { s: 'stampede', a: 556, b: 660, v: 1.7, len: 1.95, flash: 0.35, shake: 3 },
      { s: 'stampede', a: 706, b: 900, v: 1.6, len: 3.4, flash: 0.35 },
    ],
    caps: [
      { at: 0, to: 1.55, text: 'YOU KNOW THOSE\n*FAKE *ADS?', y: 150, size: 55 },
      { at: 1.6, to: 3.2, text: "THIS ONE'S\n+REAL.", y: 140, size: 78, slam: true },
      { at: 3.25, to: 5.6, text: 'SPLIT *NORM\nINTO A *STAMPEDE', y: 150, size: 52 },
      { at: 5.65, to: 6.65, text: 'PICK THE\nRIGHT GATE', y: 150, size: 64 },
      { at: 6.7, to: 8.1, text: '*128 *NORMS!', y: 160, size: 70, slam: true, rot: 2 },
      { at: 8.15, to: 10.0, text: 'RUN OVER\n!EVERYTHING', y: 118, size: 70 },
      { at: 10.1, to: 11.5, text: 'KEEP GOING...', y: 160, size: 58 },
      { at: 11.55, to: 13.45, text: '*1,218 *NORMS?!', y: 160, size: 60, slam: true },
    ],
    end: { len: 2.8, text: "IT'S A REAL MINIGAME\nIN POCKET HUNTER" },
    music: [{ f: 'traveling-the-sky', from: 8, vol: 0.75 }],
    sfx: [['rpg-buff-heal', 0.35, 0.7], ['rpg-buff-atk-buff', 1.6, 1], ['explosion', 1.62, 0.6], cut(3.2), ['rpg-buff-heal', 4.2, 0.7], cut(5.6), ['rpg-buff-atk-buff', 6.68, 1], cut(8.1), ['explosion', 8.4, 0.6], ['explosion', 8.9, 0.6, 0.9], ['boss-kill', 9.6, 0.7], cut(10.05), ['rpg-buff-heal', 10.4, 0.7], ['rpg-buff-atk-buff', 11.53, 1], ['explosion', 11.56, 0.6], ['rpg-battle-claw', 12.6, 0.6], ['boss-kill', 13.45, 0.9], ['coin', 13.95, 0.8]],
  },
  // 2. One slime, then far too many.
  horde: {
    count: true,
    clips: [
      { s: 'h1', a: 1, b: 90, len: 2.3, z: 1.15, cy: 0.55, kick: 0, count: 1 },
      { s: 'h2', a: 1, b: 90, v: 1.15, len: 2.1, z: 1.12, flash: 0.4 },
      { s: 'h3', a: 1, b: 90, v: 1.15, len: 2.4, z: 1.12, flash: 0.4, shake: 2 },
      { s: 'r7', a: 1, b: 180, v: 1.2, len: 2.9, z: 1.1, flash: 0.5, shake: 4, grade: RIFT },
      { s: 'd_focus', a: 34, b: 126, v: 1.05, len: 2.7, flash: 0.3, grade: FROZEN, shake: 3, nocount: true },
    ],
    caps: [
      { at: 0.05, to: 2.3, text: '+ONE SLIME.\nEASY.', y: 262, size: 72 },
      { at: 2.35, to: 4.4, text: 'OKAY...\n*A *FEW *MORE.', y: 262, size: 66 },
      { at: 4.45, to: 6.8, text: '!UH !OH.', y: 262, size: 118, slam: true },
      { at: 6.85, to: 9.7, text: 'WAY\n*TOO *MANY!', y: 258, size: 76, slam: true, rot: 2 },
      { at: 9.75, to: 12.4, text: '~NOT\n~ANYMORE.', y: 190, size: 84, slam: true },
    ],
    end: { len: 2.8, text: 'YOUR HUNTERS\nNEVER STOP FIGHTING' },
    music: [{ f: 'goofy-monster', from: 0, len: 4.4, vol: 0.75 }, { f: 'battle-theme-4', from: 20, at: 4.4, vol: 0.85 }],
    sfx: [['rpg-battle-encounter', 0.05, 0.6], cut(2.3), cut(4.4), ['explosion', 4.45, 0.7], cut(6.8), ['explosion', 6.85, 0.8], ['rpg-magic-thunder', 7.8, 0.7], ['rpg-buff-absorb', 9.7, 1], ['rpg-magic-fire-explosion', 11.2, 1], ['explosion', 11.25, 1, 0.8], ['boss-kill', 12.4, 0.9], ['coin', 12.9, 0.8]],
  },
  // 3. Your typical RPG.
  rpg: {
    clips: [
      { s: 'r1', a: 40, b: 210, len: 5.3, z: 1.25, cy: 0.47, push: 0.012, kick: 0 },
      { s: 'h3', a: 20, b: 90, len: 0.6, z: 1.3, flash: 0.5 }, { s: 'r4', a: 10, b: 60, len: 0.55, z: 1.3, flash: 0.5 }, { s: 'b4', a: 120, b: 160, len: 0.6, z: 1.35, cy: 0.45, flash: 0.5 }, { s: 'g_lichlord', a: 5, b: 60, len: 0.55, z: 1.3, flash: 0.5 },
      { black: true, len: 0.55 },
      { s: 'r7', a: 20, b: 180, v: 1.1, len: 2.2, z: 1.05, flash: 0.9, shake: 7, shakeFade: 1.2, grade: RIFT },
      { s: 'd_glaive', a: 22, b: 60, len: 1.1, flash: 0.5, shake: 4, grade: FROZEN },
      { s: 'd_hammer', a: 22, b: 58, len: 1.1, flash: 0.5, shake: 6, grade: FROZEN },
      { s: 'd_focus', a: 48, b: 126, len: 2.0, flash: 0.5, shake: 5, grade: FROZEN },
    ],
    caps: [
      { at: 0.05, to: 2.4, text: 'THIS GAME IS\nLIKE YOUR\n*TYPICAL *RPG', y: 132, size: 62 },
      { at: 2.45, to: 5.3, text: 'YOU START\nBY KILLING\n+GREEN +SLIMES', y: 132, size: 60 },
      { at: 5.35, to: 7.6, text: 'AND END BY\nKILLING...', y: 160, size: 74 },
      { at: 8.2, to: 10.35, text: '*THE *GOD\nOF *TIME', y: 140, size: 112, slam: true },
      { at: 10.4, to: 12.4, text: '!ITSELF.', y: 150, size: 122, slam: true, rot: 3 },
    ],
    end: { len: 2.8, text: 'HOW FAR\nWILL YOU GET?' },
    music: [{ f: 'wood-forest-town', from: 0, len: 5.3, vol: 0.8, out: 0.05 }, { f: 'battle-theme-3', from: 12, at: 5.3, len: 2.3, vol: 0.8, out: 0.05 }, { f: 'the-evil-one', from: 24, at: 8.15, vol: 1 }],
    sfx: [['rpg-battle-claw', 3.08, 0.8], ['coin', 3.2, 0.8], ['rpg-battle-claw', 3.88, 0.8], ['coin', 4.0, 0.8], cut(5.3, 0.7), cut(5.9, 0.7), cut(6.45, 0.7), cut(7.05, 0.7), ['rpg-buff-debuff', 7.6, 0.8], ['explosion', 8.15, 1, 0.8], ['rpg-magic-thunder', 8.2, 0.9], ['rpg-magic-earth', 10.35, 0.9], ['explosion', 10.4, 0.9], ['rpg-magic-earth', 11.45, 1], ['rpg-buff-absorb', 12.55, 0.9], ['rpg-magic-fire-explosion', 13.5, 1], ['explosion', 13.6, 1, 0.75], ['boss-kill', 14.55, 0.9], ['coin', 15.0, 0.8]],
  },
  // 4. The Demon Lord, with a second to spare.
  boss: {
    boss: true,
    clips: [
      { s: 'b1', a: 66, b: 150, len: 2.7, z: 1.9, follow: true, ty: 640, kick: 0.12, shake: 5, shakeFade: 1.5 },
      { s: 'b2', a: 170, b: 270, v: 1.35, len: 2.35, z: 1.9, follow: true, ty: 640, flash: 0.4 },
      { s: 'b4', a: 84, b: 360, len: 10, z: 1.9, follow: true, ty: 640, flash: 0.5, shake: 2 },
    ],
    caps: [
      { at: 0.05, to: 2.7, text: '!THE !DEMON !LORD\nVS YOUR GUILD', y: 330, size: 50 },
      { at: 2.75, to: 5.0, text: 'YOU GET\n*45 *SECONDS', y: 330, size: 66 },
      { at: 5.1, to: 7.1, text: "!TIME'S\n!ALMOST !UP!", y: 330, size: 60, slam: true },
      { at: 7.15, to: 10.6, text: 'COME ON...', y: 340, size: 74, step: 0.3 },
    ],
    end: { len: 2.8, text: '12 GUARDIANS.\nCAN YOU BEAT THEM ALL?' },
    music: [{ f: 'battle-theme-2', from: 6, vol: 0.9 }],
    sfx: [['rpg-battle-encounter', 0.05, 1], ['explosion', 0.1, 0.7, 0.8], cut(2.7), cut(5.05), ['explosion', 5.1, 0.7]],
  },
  // 5. Build the guild.
  guild: {
    clips: [{ s: 'g_alone', a: 1, b: 90, len: 2.0, z: 1.3, kick: 0 }, ...['ranger', 'druid', 'glimmer', 'celeste', 'osteomancer', 'haunter', 'riftwalker', 'lichlord'].map((k, i) => ({ s: 'g_' + k, a: 8, b: 80, v: 1.2, len: i < 3 ? 1.35 : i < 6 ? 1.05 : 0.95, z: 1.75, flash: 0.45, kick: 0.12, grade: k === 'riftwalker' || k === 'lichlord' ? RIFT : undefined }))],
    caps: [{ at: 0.05, to: 2.0, text: 'YOU START\n~ALONE.', y: 160, size: 84 }],
    cards: [],
    end: { len: 2.8, text: 'OVER 20 HUNTERS.\nBUILD YOUR GUILD.' },
    music: [{ f: 'royal-castle', from: 4, len: 2.0, vol: 0.7, out: 0.05 }, { f: 'battle-theme', from: 14, at: 2.0, vol: 0.9 }],
    sfx: [],
  },
};
{ // The guild's cards follow its clips; the Demon Lord's ending follows his fight.
  const g = module.exports.guild; const who = { ranger: ['A RANGER', '#ff9a4a'], druid: ['A DRUID', '#5fd06a'], glimmer: ['A WIZARD', '#ff5a3a'], celeste: ['A PSION', '#c9a8ff'], osteomancer: ['A BONE MAGE', '#f0e4c4'], haunter: ['A HAUNTER', '#b9a4ff'], riftwalker: ['A RIFT WALKER', '#a46bff'], lichlord: ['A LICH LORD', '#5fe0e8'] };
  let t = 0; g.clips.forEach((c, i) => { if (i) { const id = c.s.slice(2); g.cards.push({ id, at: t, to: t + c.len, color: who[id][1], k: id === 'lichlord' || id === 'riftwalker' ? 9 : 11 }); g.caps.push({ at: t + 0.04, to: t + c.len, text: (i === 1 ? 'THEN COMES\n' : i === 8 ? 'EVEN\n' : '') + who[id][0].split(' ').map((w) => '*' + w).join(' '), y: i === 1 || i === 8 ? 140 : 170, size: 76 }); g.sfx.push(cut(t, 0.7), ['rpg-buff-atk-buff', t + 0.03, 0.55, 0.9 + i * 0.05]); } t += c.len; });
  g.sfx.push(['boss-kill', t, 0.9], ['coin', t + 0.5, 0.8]);
  const fs = require('fs'); const b = module.exports.boss; const f = process.env.ADS_DIR + '/frames/b4/info.json'; if (fs.existsSync(f)) { const inf = JSON.parse(fs.readFileSync(f)); const dead = inf.find(([i, v]) => i > 60 && v[0] < 0)[0]; const left = inf.find(([i]) => i === dead - 1)[1][1]; const at = 5.05 + (dead - 84) / 30; b.clips[2].len = at - 5.05 + 2.1; b.caps[3].to = at; b.caps.push({ at: at + 0.12, to: at + 2.1, text: `+${left.toFixed(1)} +SECONDS\n+LEFT!`, y: 190, size: 78, slam: true }); for (let s = Math.ceil(left); s <= 5; s++) b.sfx.push(['rpg-ui-hover', at - (s - left), 1]); b.sfx.push(['boss-kill', at, 1], ['explosion', at + 0.05, 1, 0.75], ['explosion', at + 0.4, 0.8], ['rpg-buff-atk-buff', at + 0.15, 0.9], ['boss-kill', at + 2.1, 0.9], ['coin', at + 2.6, 0.8]); b.at = at; }
}
// ---- Posts: the next update's minigames, and a vote ----
const SOON = (name) => ({ len: 3, text: `NEW MINIGAME:\n${name}`, btn: 'COMING SOON', under: 'FREE ON IPHONE & ANDROID' });
Object.assign(module.exports, {
  ricochet: {
    clips: [
      { s: 'rico4', a: 6, b: 51, len: 1.9, v: 0.8, kick: 0 },
      { s: 'rico4', a: 52, b: 119, len: 4.6, v: 0.49, shake: 3, shakeFade: 0.8 },
      { s: 'rico4', a: 119, b: 122, len: 1.7, v: 0.06, flash: 0.35 },
    ],
    caps: [
      { at: 0.05, to: 1.88, text: 'ONE *BULLET.', y: 122, size: 78 },
      { at: 2.4, to: 4.0, text: 'WAIT FOR IT...', y: 122, size: 62 },
      { at: 6.55, to: 8.2, text: '*24 !MONSTERS!', y: 122, size: 70, slam: true, rot: 2 },
    ],
    end: SOON('*RICOCHET'),
    music: [{ f: 'dangerous-cave', from: 14, vol: 0.8 }],
    sfx: [['rpg-ui-hover', 0.05, 0.6], ['explosion', 1.9, 0.9, 1.3], ['rpg-battle-claw', 2.4, 0.7], ['rpg-battle-claw', 2.9, 0.7, 1.05], ['rpg-battle-claw', 3.4, 0.7, 1.1], ['explosion', 3.9, 0.6], ['rpg-battle-claw', 4.4, 0.7, 1.15], ['explosion', 4.9, 0.6], ['rpg-battle-claw', 5.4, 0.7, 1.2], ['explosion', 5.9, 0.7], ['boss-kill', 6.5, 1], ['coin', 7.0, 0.8], ['rpg-buff-atk-buff', 8.2, 0.8]],
  },
  slide: {
    clips: [
      { s: 'slide', a: 38, b: 124, len: 2.7, v: 1.05, kick: 0 },
      { s: 'slide', a: 124, b: 204, len: 2.5, v: 1.05 },
      { s: 'slide', a: 204, b: 300, len: 2.7, v: 1.15 },
    ],
    caps: [
      { at: 0.05, to: 1.3, text: '!RUN.', y: 640, size: 130, slam: true },
      { at: 1.35, to: 2.7, text: "THAT'S AN\n~AVALANCHE", y: 640, size: 66 },
      { at: 2.75, to: 5.2, text: "ON ICE, YOU\n~CAN'T ~STOP", y: 640, size: 66 },
      { at: 5.25, to: 7.85, text: 'PICK A PATH.\n*FAST.', y: 640, size: 66 },
    ],
    end: SOON('*SPIRIT *SLIDE'),
    music: [{ f: 'battle-theme-2', from: 12, vol: 0.85 }],
    sfx: [['explosion', 0.05, 0.8, 0.7], ['rpg-magic-ice-explosion', 0.6, 0.5], cut(2.7), ['rpg-buff-heal', 3.4, 0.5], cut(5.2), ['rpg-buff-heal', 6.2, 0.5], ['explosion', 7.4, 0.8, 0.7], ['rpg-buff-atk-buff', 7.9, 0.8]],
  },
  golem: {
    clips: [
      { s: 'golem2', a: 4, b: 56, len: 1.9, v: 0.9, kick: 0 },
      { s: 'golem2', a: 57, b: 95, len: 2.5, v: 0.5, shake: 3, shakeFade: 0.5 },
      { s: 'golem2', a: 95, b: 138, len: 1.0, v: 1.4 },
      { s: 'golem2', a: 138, b: 180, len: 2.4, v: 0.55, shake: 5, shakeFade: 1 },
    ],
    caps: [
      { at: 0.05, to: 1.88, text: 'ONE *GEAR.', y: 180, size: 84 },
      { at: 2.0, to: 5.35, text: 'WATCH THIS.', y: 180, size: 72 },
      { at: 5.9, to: 7.8, text: '*8 *IN *A *ROW!', y: 180, size: 72, slam: true, rot: 2 },
    ],
    end: SOON('*GOLEM *WORKS'),
    music: [{ f: 'dwarven-mine', from: 10, vol: 0.8 }],
    sfx: [['rpg-ui-hover', 0.05, 0.6], ['rpg-ui-equip', 2.0, 0.9], ['rpg-ui-equip', 2.25, 0.9, 1.1], ['explosion', 2.6, 0.5, 1.3], ['explosion', 3.4, 0.6, 1.15], ['explosion', 4.1, 0.8], ['explosion', 5.35, 0.9, 0.9], ['boss-kill', 5.9, 1], ['explosion', 5.95, 1, 0.75], ['coin', 6.5, 0.8], ['rpg-buff-atk-buff', 7.8, 0.8]],
  },
  ultimates: {
    clips: ['belt', 'hammer', 'focus', 'staff'].map((k, i) => ({ s: `u_${k}`, a: 2, b: 96, len: 2.5, v: 1.24, kick: i ? 0.07 : 0, flash: i ? 0.35 : 0, shake: i % 2 ? 3 : 0 })),
    caps: [
      { at: 0, to: 2.48, text: 'PICK *ONE\nULTIMATE', y: 640, size: 74 },
      ...[1, 2, 3, 4].map((n) => ({ at: (n - 1) * 2.5, to: n * 2.5 - 0.02, text: `*${n}`, y: 205, size: 110, slam: true })),
    ],
    end: { len: 3, text: 'WHICH ONE?\nCOMMENT *1, *2, *3 OR *4' },
    music: [{ f: 'battle-theme-4', from: 20, vol: 0.85 }],
    sfx: [['coin', 0.3, 0.8], ['coin', 0.7, 0.8], ['coin', 1.1, 0.8], ['boss-kill', 1.9, 0.7], cut(2.5), ['rpg-magic-earth', 2.8, 1], ['explosion', 4.4, 0.8], cut(5.0), ['rpg-buff-absorb', 5.1, 0.9], ['rpg-magic-fire-explosion', 6.3, 1], ['explosion', 6.9, 0.9], cut(7.5), ['rpg-magic-fire-explosion', 7.9, 0.9], ['explosion', 8.3, 0.9], ['rpg-magic-fire-explosion', 8.8, 0.9], ['boss-kill', 9.5, 0.9], ['coin', 10.4, 0.8]],
  },
});
// What 1.6.3 brought (Totems), what 1.7 will, and a question.
const T0 = 4.2; const totemPic = (n, i, x, y, size) => ({ src: `icons/custom/0${n}.png`, x, y, size, at: T0 + 0.75 + i * 0.12, to: T0 + 2.6 });
module.exports.totems = {
  clips: [
    { s: 'r1', a: 40, b: 120, len: 2.1, z: 1.25, cy: 0.47, kick: 0 },
    { s: 'tm1', a: 5, b: 75, len: 2.1, flash: 0.4 },
    { black: true, len: 2.6 },
    { s: 'tm2', a: 4, b: 28, len: 1.9, v: 0.42, z: 1.7, cx: 0.43, cy: 0.56, flash: 0.4 },
    { s: 'tm2', a: 29, b: 60, len: 1.2, v: 0.8, z: 1.7, cx: 0.68, cy: 0.56, kick: 0 },
    { s: 'tm3', a: 20, b: 118, len: 2.8, v: 1.1, flash: 0.6, flashColor: '#ff5a4a', shake: 3 },
    { s: 'rico4', a: 62, b: 100, len: 1.05, flash: 0.5 }, { s: 'slide', a: 60, b: 100, len: 1.05, flash: 0.4 }, { s: 'golem2', a: 136, b: 170, len: 1.05, flash: 0.4 }, { s: 'serenade', a: 262, b: 298, len: 1.05, flash: 0.4 },
    { s: 'h3', a: 1, b: 90, len: 2.9, v: 1, z: 1.12, flash: 0.4, grade: 'brightness(.62) saturate(1.1)' },
  ],
  pics: [{ src: 'icons/custom/019.png', at: T0, to: T0 + 2.6, size: 230, y: 560, rays: '#5a3fb0' }, totemPic(17, 0, 95, 470, 110), totemPic(24, 1, 445, 470, 110), totemPic(22, 2, 95, 660, 110), totemPic(27, 3, 445, 660, 110)],
  taps: [{ at: 8.99, x: 375, y: 481 }],
  caps: [
    { at: 0.05, to: 2.08, text: 'REMEMBER YOUR\n*OLD *AREAS?', y: 140, size: 54 },
    { at: 2.12, to: 4.18, text: 'WE MADE THEM\n+MATTER +AGAIN.', y: 140, size: 60 },
    { at: 4.22, to: 6.78, text: 'NEW IN 1.6.3', y: 120, size: 46 }, { at: 4.35, to: 6.78, text: '*TOTEMS', y: 172, size: 116, slam: true, rot: -2 },
    { at: 6.82, to: 8.68, text: '!TOUGHER MONSTERS.\n*WAY *MORE *GOLD.', y: 640, size: 43 },
    { at: 8.72, to: 9.88, text: 'RAISE IT...', y: 640, size: 70 },
    { at: 9.95, to: 12.68, text: 'NOW YOUR OLD\nAREA PAYS LIKE\nYOUR *NEWEST *ONE.', y: 130, size: 46 },
    { at: 12.72, to: 13.72, text: 'AND IN *1.7...', y: 150, size: 70, slam: true },
    { at: 13.78, to: 16.88, text: '*AMAZING UPDATES\nTO *MINIGAMES\nACROSS THE BOARD', y: 130, size: 50 },
    { at: 16.95, to: 19.8, text: 'WHAT DO YOU\nWANT TO SEE\n*NEXT?', y: 270, size: 60 }, { at: 18.0, to: 19.8, text: '~TELL ~US ~BELOW!', y: 640, size: 50 },
  ],
  end: { len: 3, text: 'AVAILABLE *NOW' },
  music: [{ f: 'long-journey', from: 0, len: 4.2, vol: 0.8, out: 0.05 }, { f: 'battle-theme', from: 10, at: 4.2, vol: 0.85 }],
  sfx: [['rpg-ui-hover', 0.05, 0.6], cut(2.1), ['explosion', 4.2, 0.9, 0.8], ['rpg-magic-earth', 4.3, 0.9], ['rpg-ui-equip', 4.95, 0.6], ['rpg-ui-equip', 5.07, 0.6, 1.1], ['rpg-ui-equip', 5.19, 0.6, 1.2], ['rpg-ui-equip', 5.31, 0.6, 1.3], cut(6.8), ['coin', 7.5, 0.8], ['rpg-ui-equip', 9.0, 1], ['rpg-buff-atk-buff', 9.1, 1], ['explosion', 9.9, 0.9, 0.8], ['coin', 10.6, 0.7], ['coin', 11.0, 0.7], ['coin', 11.4, 0.7], ['boss-kill', 12.7, 0.9], cut(13.75), cut(14.8), cut(15.85), ['rpg-battle-encounter', 16.9, 0.7], ['rpg-buff-heal', 18.0, 0.7], ['rpg-buff-atk-buff', 19.8, 0.9], ['coin', 20.3, 0.8]],
};
// ---- Played badly: you've finally got there, and it goes terribly. ----
// Captions and sounds are timed from the start of a clip: [clip, from, to, text, options] and [clip, at, sound, volume, rate].
const fail = (clips, caps, sfx, music, end) => {
  const T = []; let t = 0; for (const c of clips) { T.push(t); t += c.len; } T.push(t);
  return { clips, end, shade: 'linear-gradient(#000c 0, #0009 31%, #0000 44%)', music: music(T), caps: caps.map(([c, a, b, text, o = {}]) => ({ at: T[c] + a, to: T[c] + b, text, y: 150, size: 58, ...o })), sfx: [...T.slice(1).map((x) => ['rpg-battle-miss-evade', x - 0.03, 0.35, 1.2]), ...sfx.map(([c, a, f, v = 0.8, r = 1]) => [f, T[c] + a, v, r])] };
};
const WORSE = { len: 3, text: 'THINK YOU CAN\n*DO *BETTER?', btn: 'AVAILABLE NOW' };
const SLAM = { slam: true, rot: 2, size: 74 };
Object.assign(module.exports, {
  badnorm: fail([
    { s: 'at_meteors', a: 1, b: 100, len: 2.6, z: 1.3, push: 0.03, kick: 0, grade: 'brightness(1.7) saturate(1.4) contrast(1.05)' },
    { s: 'badnorm', a: 22, b: 90, len: 1.9, flash: 0.45 },
    { s: 'badnorm', a: 92, b: 160, len: 2.0, flash: 0.3 },
    { s: 'badnorm', a: 218, b: 280, len: 1.95, flash: 0.3 },
    { s: 'badnorm', a: 316, b: 372, len: 2.0, v: 0.93, flash: 0.3 },
    { s: 'badnorm', a: 373, b: 425, len: 2.2, v: 0.75, flash: 0.2 },
    { s: 'badnorm', a: 428, b: 484, len: 2.15, v: 0.85, flash: 0.3 },
    { s: 'badnorm', a: 512, b: 575, len: 1.9, flash: 0.4, push: 0.02, shade: 0.3 },
  ], [
    [0, 0.05, 2.55, 'FINALLY!\nI MADE IT TO THE\n*METEOR *FIELD!', { size: 50 }],
    [1, 0.05, 1.85, "IT'S TIME TO PLAY\n*NORM'S *STAMPEDE!", { size: 48 }],
    [2, 0.05, 0.98, '+X2 OR !-4?', { size: 70 }], [2, 1.05, 1.95, '!-4. PERFECT.', SLAM],
    [3, 0.05, 1.2, '12 VS 10.\n*EASY *WIN.', { size: 62 }], [3, 1.28, 1.9, '...2 LEFT.', SLAM],
    [4, 0.05, 1.25, '*GO *LEFT.\n*GO *LEFT!', { size: 66 }], [4, 1.34, 1.95, '!WHY.', { ...SLAM, size: 110 }],
    [5, 0.05, 0.85, '*+110!!!', { slam: true, size: 104 }], [5, 0.95, 2.15, '...HE PICKED\n!X2.', { size: 66 }],
    [6, 0.05, 1.45, '2 VS 40.\nWE GOT THIS.', { size: 60 }], [6, 1.55, 2.1, '!NOPE.', { ...SLAM, size: 104 }],
    [7, 0.1, 1.85, '!ZERO !STARS.', { slam: true, size: 60, y: 104 }],
  ], [
    [0, 0.05, 'rpg-buff-atk-buff', 0.9], [1, 0.05, 'rpg-ui-use-item', 0.8], [1, 1.3, 'rpg-buff-heal', 0.7], [2, 1.03, 'rpg-buff-debuff', 1], [2, 1.05, 'hurt-ally', 0.7], [3, 0.53, 'rpg-battle-claw', 0.8], [3, 0.75, 'explosion', 0.5], [3, 1.0, 'explosion', 0.5, 1.1], [3, 1.28, 'hurt-ally', 0.8],
    [4, 1.32, 'rpg-buff-debuff', 1], [4, 1.34, 'hurt-ally', 0.8, 0.9], [5, 0.05, 'coin', 1], [5, 0.9, 'rpg-ui-decline', 1], [6, 1.5, 'explosion', 0.9], [6, 1.55, 'boss-kill', 0.6], [7, 0.05, 'rpg-buff-sleep', 1],
  ], (T) => [{ f: 'malicious-scheme', from: 10, len: T[1], vol: 0.6 }, { f: 'traveling-the-sky', from: 8, at: T[1], len: T[7] - T[1] - 0.1, vol: 0.75 }, { f: 'traveling-the-sky', from: 22, at: T[8], vol: 0.75 }], WORSE),
  badrico: fail([
    { s: 'at_depths', a: 1, b: 100, len: 2.6, z: 1.3, push: 0.03, kick: 0, grade: 'brightness(1.9) saturate(1.4) contrast(1.05)' },
    { s: 'badrico', a: 14, b: 57, len: 1.8, v: 0.8, flash: 0.45 },
    { s: 'badrico', a: 57, b: 97, len: 1.75, v: 0.75 },
    { s: 'badrico', a: 116, b: 154, len: 1.4, v: 0.9, flash: 0.25 },
    { s: 'badrico', a: 180, b: 231, len: 1.8, v: 0.95, flash: 0.25 },
    { s: 'badrico', a: 266, b: 299, len: 0.85, v: 1.25, flash: 0.25 },
    { s: 'badrico', a: 337, b: 361, len: 0.75, v: 1.1, flash: 0.25 },
    { s: 'badrico', a: 398, b: 432, len: 0.85, v: 1.3, flash: 0.25 },
    { s: 'badrico', a: 492, b: 533, len: 1.7, v: 0.8, flash: 0.35 },
    { s: 'badrico', a: 533, b: 590, len: 3.1, v: 0.6 },
    { s: 'badrico', a: 645, b: 725, len: 2.1, flash: 0.4, push: 0.02, shade: 0.3 },
  ], [
    [0, 0.05, 2.55, 'FINALLY!\nI MADE IT TO THE\n~SHADOWY ~DEPTHS!', { size: 50 }],
    [1, 0.05, 1.75, "IT'S TIME TO PLAY\n*RICOCHET!", { size: 50 }],
    [2, 0.9, 1.72, '!MISSED.', SLAM],
    [3, 0.05, 0.7, 'JUST\nWARMING UP.', { size: 60, step: 0.04 }], [3, 0.95, 1.37, '!MISSED.', SLAM],
    [4, 0.05, 1.2, 'OKAY, *THIS *ONE.', { size: 60 }], [4, 1.25, 1.77, '!HOW?!', { ...SLAM, size: 104 }],
    [5, 0.1, 0.83, '!MISS.', { ...SLAM, size: 84 }], [6, 0.05, 0.73, '!MISS.', { ...SLAM, size: 100, rot: -3 }], [7, 0.05, 0.83, '!MISS!', { ...SLAM, size: 118 }],
    [8, 0.1, 1.65, 'LAST *BULLET.', { size: 64 }], [9, 0.4, 1.92, 'COME ON...', { size: 62 }], [9, 2.0, 3.05, '!NO!', { ...SLAM, size: 130 }],
    [10, 0.1, 2.05, '!ZERO !POINTS.', { slam: true, size: 60, y: 104 }],
  ], [
    [0, 0.05, 'rpg-buff-atk-buff', 0.9], [1, 0.05, 'rpg-ui-use-item', 0.8], [2, 0.03, 'explosion', 0.9, 1.3], [2, 0.35, 'block', 0.9], [2, 0.6, 'block', 0.9, 1.1], [2, 0.92, 'rpg-ui-decline', 1],
    [3, 0.74, 'explosion', 0.9, 1.3], [3, 0.95, 'rpg-ui-decline', 1], [4, 0.5, 'explosion', 0.9, 1.3], [4, 0.8, 'block', 0.9], [4, 1.05, 'block', 0.9, 1.1], [4, 1.27, 'hurt-ally', 0.9],
    [5, 0.16, 'explosion', 0.8, 1.3], [5, 0.5, 'block', 0.8], [6, 0.15, 'explosion', 0.8, 1.3], [6, 0.45, 'block', 0.8], [7, 0.13, 'explosion', 0.8, 1.3], [7, 0.45, 'block', 0.8], [7, 0.7, 'hurt-ally', 0.9],
    [8, 0.1, 'rpg-ui-hover', 0.9], [9, 0.05, 'explosion', 1, 1.2], [9, 0.5, 'block', 0.9], [9, 0.95, 'block', 0.9, 1.1], [9, 1.4, 'block', 0.9, 1.2], [9, 2.0, 'rpg-buff-debuff', 1], [9, 2.02, 'hurt-ally', 0.9], [10, 0.05, 'rpg-buff-sleep', 1],
  ], (T) => [{ f: 'hidden-cavern', from: 10, len: T[1], vol: 0.7 }, { f: 'military-base', from: 6, at: T[1], len: T[9] - T[1], vol: 0.7 }, { f: 'military-base', from: 30, at: T[11], vol: 0.75 }], WORSE),
});
// ---- The game itself: gear crafted, worn and upgraded, levels, a skill, and then the boss. ----
// (24 Hunters with yours, 649 items, and over five million weapon, armor and accessory combinations for one Hunter.)
const FIELD = { z: 1.12, cy: 0.25 };
module.exports.gameplay = { ...fail([
  { s: 'gp_boss', a: 110, b: 260, len: 2.7, ...FIELD, kick: 0, push: 0.02 },
  { s: 'gp_hunters', a: 16, b: 100, len: 2.0, v: 1.3, flash: 0.35 },
  { s: 'gp_list', a: 14, b: 108, len: 2.0, v: 1.4, flash: 0.35 },
  { s: 'gp_gear', a: 24, b: 90, len: 1.75, v: 1.2, flash: 0.35 },
  { s: 'gp_gear', a: 106, b: 184, len: 1.6, v: 1.45 },
  { s: 'gp_gear', a: 196, b: 258, len: 1.9, v: 1.0 },
  { s: 'gp_gear', a: 260, b: 366, len: 2.7, v: 1.25 },
  { s: 'gp_train', a: 18, b: 92, len: 2.2, v: 1.05, flash: 0.35 },
  { s: 'gp_train', a: 128, b: 270, len: 2.8, v: 1.6, flash: 0.25 },
  { s: 'gp_boss', a: 22, b: 90, len: 2.0, flash: 0.5, shake: 3, shakeFade: 1.5 },
  { s: 'gp_boss', a: 420, b: 520, len: 2.0, ...FIELD, flash: 0.35, v: 1.3 },
  { s: 'gp_boss', a: 985, b: 1066, len: 2.7, ...FIELD, flash: 0.35 },
], [
  [0, 0.05, 2.65, 'LOOKING FOR YOUR\nNEXT IDLE RPG\n*OBSESSION?', { y: 520, size: 47, band: true }],
  [1, 0.05, 1.95, '*DOZENS OF\nHUNTERS', { size: 72, step: 0.05 }],
  [2, 0.05, 1.95, '~HUNDREDS OF\nITEMS', { size: 72, step: 0.05 }],
  [3, 0.1, 3.3, '*THOUSANDS *OF\n*COMBINATIONS', { y: 700, size: 44, band: true, step: 0.05 }],
  [5, 0.1, 1.85, 'FOR YOUR\nEQUIPMENT', { y: 700, size: 44, band: true, step: 0.05 }],
  [6, 0.1, 2.65, 'RIGHT AT YOUR\n+FINGERTIPS', { y: 700, size: 44, band: true, step: 0.05 }],
  [7, 0.1, 1.15, '*TRAIN YOUR HUNTER', { y: 640, size: 48, band: true, step: 0.05 }], [7, 1.2, 2.15, '+LEVEL +UP!', { ...SLAM, y: 640, size: 84 }],
  [8, 0.1, 2.75, '*MAX *YOUR *SKILLS', { y: 742, size: 48, step: 0.05 }],
  [9, 0.1, 1.95, 'THEN TAKE ON\nTHE !BOSS', { y: 620, size: 60, band: true, step: 0.05 }],
  [10, 0.1, 1.95, 'TAP! *TAP! !TAP!', { y: 560, size: 62, step: 0.22 }],
  [11, 1.35, 2.65, '!BOSS *DOWN!', { ...SLAM, y: 560, size: 78 }],
], [
  [0, 0.05, 'rpg-battle-encounter', 0.7], [1, 0.05, 'rpg-ui-hover', 0.8], [2, 0.05, 'rpg-ui-hover', 0.8, 1.1], [3, 0.17, 'rpg-ui-use-item', 0.8], [3, 1.35, 'rpg-ui-equip', 1], [4, 0.25, 'rpg-ui-hover', 0.9], [4, 1.28, 'rpg-ui-hover', 0.9],
  [5, 0.47, 'rpg-ui-equip', 1], [5, 0.5, 'rpg-buff-atk-buff', 0.9], [6, 0.27, 'rpg-buff-heal', 0.7], [6, 0.86, 'rpg-buff-heal', 0.7, 1.1], [6, 1.46, 'rpg-buff-heal', 0.7, 1.2], [6, 2.05, 'rpg-buff-heal', 0.8, 1.3],
  [7, 0.28, 'rpg-ui-hover', 0.9], [7, 1.16, 'rpg-buff-atk-buff', 1], [8, 0.35, 'rpg-ui-hover', 0.8], [8, 1.2, 'rpg-buff-heal', 0.8], [8, 1.7, 'rpg-buff-heal', 0.8, 1.15], [8, 2.15, 'rpg-buff-atk-buff', 0.9, 1.1],
  [9, 0.05, 'rpg-battle-encounter', 1], [10, 0.3, 'explosion', 0.5, 1.2], [10, 0.8, 'explosion', 0.5, 1.1], [10, 1.3, 'explosion', 0.6], [11, 1.33, 'boss-kill', 1], [11, 1.5, 'coin', 1], [11, 1.8, 'coin', 0.9, 1.1],
], (T) => [{ f: 'battle-theme', from: 12, len: T[9], vol: 0.6 }, { f: 'battle-theme-3', from: 20, at: T[9], vol: 0.8 }], { len: 3, text: 'YOUR NEXT OBSESSION\n*STARTS *HERE', btn: 'AVAILABLE NOW' }) };
// (Only the two lists are dimmed behind their captions; the others' sit clear of what's being tapped.)
module.exports.gameplay.shade = 'linear-gradient(#000b 0, #0009 31%, #0000 44%)'; module.exports.gameplay.clips.forEach((c, n) => { if (n !== 1 && n !== 2) c.shade = 0; });
