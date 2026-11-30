// App Store screenshots, 1290x2796 (6.9" iPhone), composed from the plain game screenshots.
const { chromium } = require('playwright'); const fs = require('fs');
const R = require('path').resolve(__dirname, '../..') + '/';  // run: node tools/store-art/ios-screenshots.cjs [prefix]
const b64 = (f) => 'data:image/png;base64,' + fs.readFileSync(R + f).toString('base64');
const MS = fs.readFileSync(R + 'src/render/monsterSheets.ts', 'utf8');
const frameOf = (s) => { if (s.startsWith('hunters/')) return 64; const m = MS.match(new RegExp("'" + s.split('/')[1] + "': \\{ frame: (\\d+)")); return m ? +m[1] : null; };
const plain = (n) => b64('store/screenshots-plain/' + n + '.png');
const CARDS = [
  { file: '01-hunt', bg: '#1d3a22', ray: '#2c5a33', top: '#7cf06a', l1: 'YOUR HUNT', l2: 'NEVER STOPS', rib: '#2f8a3a', ribText: "HUNTERS FIGHT ON WHILE YOU'RE AWAY", screens: ['02-field-graveyard'], sprites: [['hunters/main', 0, 380], ['monsters/ghost-dark', 1, 360]] },
  { file: '02-guardians', bg: '#3a1f12', ray: '#5c3418', top: '#ffb347', l1: 'TOPPLE', l2: 'MIGHTY GUARDIANS', rib: '#b8322b', ribText: 'POWERFUL ENEMIES TO CHALLENGE YOUR MIGHT', screens: ['03-guardian-mines'], sprites: [['monsters/executioner', 0, 400], ['monsters/kobold-king', 1, 400]] },
  { file: '03-hunters', bg: '#24173f', ray: '#36245c', top: '#ffd34d', l1: 'RECRUIT', l2: '20+ HUNTERS', rib: '#c9a227', ribText: 'WITH POWERFUL SIGNATURE ABILITIES', screens: ['05-guardian-fortress'], sprites: [['hunters/enchantress', 0, 300], ['hunters/ranger', 0.33, 300], ['hunters/bloodblade', 0.66, 300], ['hunters/lichlord', 1, 300]] },
  { file: '04-gear', bg: '#2e1d14', ray: '#4a2f1d', top: '#ff9a3c', l1: 'FORGE', l2: 'LEGENDARY GEAR', rib: '#7b3fc4', ribText: 'CRAFT HUNDREDS OF ITEMS', screens: ['07-equipment'], sprites: [['hunters/blacksmith', 1, 380]] },
  { file: '05-skills', bg: '#14234a', ray: '#1f3570', top: '#7cc4ff', l1: 'GROW YOUR', l2: 'SKILLS', rib: '#2f6fd6', ribText: 'BECOME THE MOST POWERFUL HUNTER', screens: ['09-skills'], sprites: [['hunters/celeste', 0, 340], ['hunters/haunter', 1, 340]] },
  { file: '06-minigames', bg: '#331640', ray: '#4d2160', top: '#ff7ad9', l1: 'PLAY', l2: 'MINIGAMES', rib: '#c43f8f', ribText: 'EARN GOLD AND POWERFUL BUFFS', screens: ['12-mg-workbench', '13-mg-cardhop', '16-mg-pixie'], sprites: [['monsters/huge-mushroom', 0, 340], ['monsters/pixie', 1, 260]] },
  { file: '07-realms', bg: '#1c1a42', ray: '#2b2862', top: '#b9a3ff', l1: 'EXPLORE', l2: 'MANY REALMS', rib: '#5b3fc4', ribText: 'FROM THE WOODS TO THE VOID RIFT', screens: ['11-world'], sprites: [['monsters/frost-gargoyle', 0, 380], ['monsters/void-wyrm', 1, 400]] },
  { file: '08-swarms', bg: '#17291c', ray: '#24402b', top: '#9cf07a', l1: 'SURVIVE', l2: 'MONSTER SWARMS', rib: '#e07a1f', ribText: 'TAP THE FIELD TO UNLEASH SPELLS', screens: ['06-swarm-graveyard'], sprites: [['monsters/skeleton-knight', 0, 360], ['monsters/zombie', 1, 360]] },
];
const phone = (src, w, x, y, rot, z) => `<div class="phone" style="width:${w}px;left:${x}px;top:${y}px;transform:rotate(${rot}deg);z-index:${z}"><img src="${src}"></div>`;
function page(c) {
  const sp = c.sprites.map(([s, pos, size]) => {
    const left = 30 + pos * (1290 - 60 - size);
    return `<img class="sprite" data-frame="${frameOf(s) || ''}" data-h="${size}" data-pos="${pos}" style="left:${left}px;${pos > 0.5 ? 'transform:scaleX(-1)' : ''}" src="${b64('public/' + s + '.png')}">`;
  }).join('');
  let phones;
  if (c.screens.length === 1) phones = phone(plain(c.screens[0]), 940, 175, 600, -3, 2);
  else phones = phone(plain(c.screens[1]), 700, -230, 720, -9, 1) + phone(plain(c.screens[2]), 700, 820, 720, 9, 1) + phone(plain(c.screens[0]), 880, 205, 600, 0, 2);
  const dots = Array.from({ length: 22 }, (_, i) => { const r = (i * 7919) % 997 / 997, q = (i * 104729) % 991 / 991; return `<i style="left:${Math.round(r * 1250)}px;top:${Math.round(500 + q * 2200)}px;width:${12 + (i % 3) * 8}px;height:${12 + (i % 3) * 8}px;opacity:${0.35 + (i % 4) * 0.12}"></i>`; }).join('');
  return `<html><head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Pixelify+Sans:wght@700&display=block"><style>
  *{box-sizing:border-box}body{margin:0;width:1290px;height:2796px;overflow:hidden;position:relative;font-family:'Pixelify Sans',monospace;
  background:radial-gradient(circle at 50% 42%, transparent 0 18%, ${c.bg} 75%), repeating-conic-gradient(from 0deg at 50% 42%, ${c.ray} 0 6deg, ${c.bg} 6deg 15deg);}
  .cap{position:absolute;top:150px;left:0;right:0;text-align:center;z-index:5}
  .cap div{line-height:1.05;-webkit-text-stroke:0;text-shadow:${[...Array(16)].map((_, i) => { const a = i / 16 * Math.PI * 2; return `${(Math.cos(a) * 9).toFixed(1)}px ${(Math.sin(a) * 9).toFixed(1)}px 0 #000`; }).join(',')},0 16px 0 #000}
  .l1{font-size:118px;color:${c.top};letter-spacing:6px}.l2{font-size:${Math.min(168, Math.floor(1180 / (c.l2.length * 0.7)))}px;color:#fff;letter-spacing:6px;margin-top:16px}
  .phone{position:absolute;background:#1b1b22;border:5px solid #4a4a58;border-radius:84px;padding:30px 26px;box-shadow:0 40px 80px rgba(0,0,0,.55), inset 0 0 0 4px #000}
  .phone img{width:100%;display:block;border-radius:40px;image-rendering:auto}
  .ribbon{position:absolute;left:-60px;right:-60px;top:2200px;height:190px;background:${c.rib};transform:rotate(-5deg);z-index:6;display:flex;align-items:center;justify-content:center;
  border-top:10px solid rgba(255,255,255,.25);border-bottom:14px solid rgba(0,0,0,.35);box-shadow:0 20px 40px rgba(0,0,0,.5)}
  .ribbon span{font-size:${Math.min(80, Math.floor(1120 / (c.ribText.length * 0.68)))}px;color:#fff;letter-spacing:3px;text-shadow:${[...Array(12)].map((_, i) => { const a = i / 12 * Math.PI * 2; return `${(Math.cos(a) * 6).toFixed(1)}px ${(Math.sin(a) * 6).toFixed(1)}px 0 #000`; }).join(',')}}
  .sprite{position:absolute;bottom:50px;z-index:7;image-rendering:pixelated;filter:drop-shadow(0 14px 0 rgba(0,0,0,.35))}
  i{position:absolute;background:${c.top};z-index:1}
  </style></head><body>${dots}<div class="cap"><div class="l1">${c.l1}</div><div class="l2">${c.l2}</div></div>${phones}<div class="ribbon"><span>${c.ribText}</span></div>${sp}</body></html>`;
}
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1290, height: 2796 } });
  for (const c of CARDS) {
    if (process.argv[2] && !c.file.startsWith(process.argv[2])) continue;
    await p.setContent(page(c), { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
    await p.evaluate(async () => {
      for (const im of document.querySelectorAll('img.sprite')) {
        await im.decode();
        const f = +im.dataset.frame || im.naturalHeight; const c = document.createElement('canvas'); c.width = f; c.height = f;
        const g = c.getContext('2d'); g.drawImage(im, 0, 0, f, f, 0, 0, f, f);
        const d = g.getImageData(0, 0, f, f).data; let x0 = f, y0 = f, x1 = -1, y1 = -1;
        for (let y = 0; y < f; y++) for (let x = 0; x < f; x++) if (d[(y * f + x) * 4 + 3] > 20) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
        const w = x1 - x0 + 1, h = y1 - y0 + 1, H = +im.dataset.h, k = Math.max(1, Math.round(H / h));
        const o = document.createElement('canvas'); o.width = w * k; o.height = h * k; const og = o.getContext('2d'); og.imageSmoothingEnabled = false;
        og.drawImage(c, x0, y0, w, h, 0, 0, w * k, h * k);
        im.src = o.toDataURL(); await im.decode();
        const pos = +im.dataset.pos; im.style.left = Math.round(30 + pos * (1290 - 60 - w * k)) + 'px';
      }
    });
    await p.screenshot({ path: R + 'store/screenshots-ios/' + c.file + '.png' });
  }
  await b.close();
})();
