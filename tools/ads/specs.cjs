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
