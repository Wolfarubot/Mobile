// Store screenshots in every language: the eight captioned cards for Google Play (1080x1920) and the App Store
// (6.9" 1290x2796 and 6.3" 1206x2622), built from in-game captures taken with the game set to each language.
//
//   node tools/store-art/localized-screenshots.cjs <captures dir> <out dir> [lang,lang,...]
//
// <captures dir>/<lang>/<scene>.png are 1080x1920 game screenshots (see SCENES below for the names).
// Captions are in tools/store-art/captions.json. Output: <out dir>/<Language (codes)>/<store folder>/<lang>_<card>_<store>.jpg
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const R = path.resolve(__dirname, '../..') + '/';
const [SHOTS, OUT, ONLY] = process.argv.slice(2);
const CAPTIONS = JSON.parse(fs.readFileSync(__dirname + '/captions.json', 'utf8'));
const LANGS = {
  es: ['Spanish', 'es-419 + es-ES'], fr: ['French', 'fr-FR'], de: ['German', 'de-DE'], pt: ['Portuguese (Brazil)', 'pt-BR'], it: ['Italian', 'it-IT'],
  tr: ['Turkish', 'tr-TR'], id: ['Indonesian', 'id'], ja: ['Japanese', 'ja-JP'], ko: ['Korean', 'ko-KR'], zh: ['Chinese (Simplified)', 'zh-CN'],
  zht: ['Chinese (Traditional)', 'zh-TW'], ru: ['Russian', 'ru-RU'], pl: ['Polish', 'pl-PL'], vi: ['Vietnamese', 'vi'], th: ['Thai', 'th'], en: ['English', 'en-US'],
};
const b64 = (f, type = 'image/png') => `data:${type};base64,` + fs.readFileSync(f).toString('base64');
const MS = fs.readFileSync(R + 'src/render/monsterSheets.ts', 'utf8');
const frameOf = (s) => { if (s.startsWith('hunters/')) return 64; const m = MS.match(new RegExp("'" + s.split('/')[1] + "': \\{ frame: (\\d+)")); return m ? +m[1] : null; };
const CARDS = [
  { file: '01-hunt', bg: '#1d3a22', ray: '#2c5a33', top: '#7cf06a', rib: '#2f8a3a', screens: ['02-field-graveyard'], sprites: [['hunters/main', 0, 380], ['monsters/ghost-dark', 1, 360]] },
  { file: '02-guardians', bg: '#3a1f12', ray: '#5c3418', top: '#ffb347', rib: '#b8322b', screens: ['03-guardian-mines'], sprites: [['monsters/executioner', 0, 400], ['monsters/kobold-king', 1, 400]] },
  { file: '03-hunters', bg: '#24173f', ray: '#36245c', top: '#ffd34d', rib: '#c9a227', screens: ['05-guardian-fortress'], sprites: [['hunters/enchantress', 0, 300], ['hunters/ranger', 0.33, 300], ['hunters/bloodblade', 0.66, 300], ['hunters/lichlord', 1, 300]] },
  { file: '04-gear', bg: '#2e1d14', ray: '#4a2f1d', top: '#ff9a3c', rib: '#7b3fc4', screens: ['07-equipment'], sprites: [['hunters/blacksmith', 1, 380]] },
  { file: '05-skills', bg: '#14234a', ray: '#1f3570', top: '#7cc4ff', rib: '#2f6fd6', screens: ['09-skills'], sprites: [['hunters/celeste', 0, 340], ['hunters/haunter', 1, 340]] },
  { file: '06-minigames', bg: '#331640', ray: '#4d2160', top: '#ff7ad9', rib: '#c43f8f', screens: ['12-mg-workbench', '13-mg-cardhop', '16-mg-pixie'], sprites: [['monsters/huge-mushroom', 0, 340], ['monsters/pixie', 1, 260]] },
  { file: '07-realms', bg: '#1c1a42', ray: '#2b2862', top: '#b9a3ff', rib: '#5b3fc4', screens: ['11-world'], sprites: [['monsters/frost-gargoyle', 0, 380], ['monsters/void-wyrm', 1, 400]] },
  { file: '08-swarms', bg: '#17291c', ray: '#24402b', top: '#9cf07a', rib: '#e07a1f', screens: ['06-swarm-graveyard'], sprites: [['monsters/skeleton-knight', 0, 360], ['monsters/zombie', 1, 360]] },
];
// Each store's canvas. k scales the App Store layout's sizes (sprites, outlines) to it.
const FORMATS = [
  { id: 'google-play', folder: 'Google Play - phone (1080x1920)', W: 1080, H: 1920, k: 0.72, sprite: 0.95, capTop: 70, l1: 92, l2: 128, gap: 10,
    one: { w: 640, x: 220, y: 380, rot: -3 }, three: [{ w: 470, x: -170, y: 470, rot: -9 }, { w: 470, x: 780, y: 470, rot: 9 }, { w: 600, x: 240, y: 380, rot: 0 }], ribTop: 1390, ribH: 150, ribFont: 62, spriteBottom: 30 },
  { id: 'app-store-6.9', folder: 'App Store - iPhone 6.9in (1290x2796)', W: 1290, H: 2796, k: 1, capTop: 150, l1: 118, l2: 168, gap: 16,
    one: { w: 940, x: 175, y: 600, rot: -3 }, three: [{ w: 700, x: -230, y: 720, rot: -9 }, { w: 700, x: 820, y: 720, rot: 9 }, { w: 880, x: 205, y: 600, rot: 0 }], ribTop: 2200, ribH: 190, ribFont: 80, spriteBottom: 50 },
];
const SMALL = { id: 'app-store-6.3', folder: 'App Store - iPhone 6.3in (1206x2622)', W: 1206, H: 2622 };
// The caption font for each language: the game's title font where it has the letters, else a pixel font that does.
const fusion = (v) => `@font-face{font-family:'Cap';src:url(${b64(R + `node_modules/@fontsource/fusion-pixel-12px-proportional-${v}/files/fusion-pixel-12px-proportional-${v}-latin-400-normal.woff2`, 'font/woff2')}) format('woff2')}`;
const FONT = (lang) => {
  if (lang === 'ja' || lang === 'ko') return { css: fusion('jp'), family: "'Cap'", link: '', spacing: 2 };
  if (lang === 'zh') return { css: fusion('sc'), family: "'Cap'", link: '', spacing: 2 };
  if (lang === 'zht') return { css: fusion('tc'), family: "'Cap'", link: '', spacing: 2 };
  if (lang === 'vi' || lang === 'ru') return { css: '', family: "'Tiny5'", link: 'Tiny5', spacing: 4 };
  if (lang === 'th') return { css: '', family: "'Kanit'", link: 'Kanit:wght@800', spacing: 1 };
  return { css: '', family: "'Pixelify Sans'", link: 'Pixelify+Sans:wght@700', spacing: 6 };
};
const outline = (r, n) => [...Array(n)].map((_, i) => { const a = (i / n) * Math.PI * 2; return `${(Math.cos(a) * r).toFixed(1)}px ${(Math.sin(a) * r).toFixed(1)}px 0 #000`; }).join(',');
const phone = (src, f, p, z) => `<div class="phone" style="width:${p.w}px;left:${p.x}px;top:${p.y}px;transform:rotate(${p.rot}deg);z-index:${z};border-radius:${Math.round(84 * f.k)}px;padding:${Math.round(30 * f.k)}px ${Math.round(26 * f.k)}px"><img style="border-radius:${Math.round(40 * f.k)}px" src="${src}"></div>`;
function page(c, cap, lang, f) {
  const font = FONT(lang);
  const shot = (n) => b64(`${SHOTS}/${lang}/${n}.png`);
  const sp = c.sprites.map(([s, pos, size]) => `<img class="sprite" data-frame="${frameOf(s) || ''}" data-h="${Math.round(size * (f.sprite ?? f.k))}" data-pos="${pos}" style="${pos > 0.5 ? 'transform:scaleX(-1)' : ''}" src="${b64(R + 'public/' + s + '.png')}">`).join('');
  const phones = c.screens.length === 1 ? phone(shot(c.screens[0]), f, f.one, 2) : phone(shot(c.screens[1]), f, f.three[0], 1) + phone(shot(c.screens[2]), f, f.three[1], 1) + phone(shot(c.screens[0]), f, f.three[2], 2);
  const dots = Array.from({ length: 22 }, (_, i) => { const r = ((i * 7919) % 997) / 997, q = ((i * 104729) % 991) / 991, s = Math.round((12 + (i % 3) * 8) * f.k); return `<i style="left:${Math.round(r * (f.W - 40))}px;top:${Math.round(f.H * 0.18 + q * f.H * 0.78)}px;width:${s}px;height:${s}px;opacity:${0.35 + (i % 4) * 0.12}"></i>`; }).join('');
  const sh1 = Math.max(4, Math.round(9 * f.k)), sh2 = Math.max(3, Math.round(6 * f.k));
  return `<html><head>${font.link ? `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=${font.link}&display=block">` : ''}<style>${font.css}
  *{box-sizing:border-box}body{margin:0;width:${f.W}px;height:${f.H}px;overflow:hidden;position:relative;font-family:${font.family},monospace;
  background:radial-gradient(circle at 50% 42%, transparent 0 18%, ${c.bg} 75%), repeating-conic-gradient(from 0deg at 50% 42%, ${c.ray} 0 6deg, ${c.bg} 6deg 15deg);}
  .cap{position:absolute;top:${f.capTop}px;left:0;right:0;text-align:center;z-index:5}
  .cap div{line-height:1.12;white-space:nowrap;text-shadow:${outline(sh1, 16)},0 ${Math.round(16 * f.k)}px 0 #000;letter-spacing:${Math.round(font.spacing * f.k)}px}
  .l1{font-size:${f.l1}px;color:${c.top}}.l2{font-size:${f.l2}px;color:#fff;margin-top:${f.gap}px}
  .phone{position:absolute;background:#1b1b22;border:${Math.max(3, Math.round(5 * f.k))}px solid #4a4a58;box-shadow:0 40px 80px rgba(0,0,0,.55), inset 0 0 0 4px #000}
  .phone img{width:100%;display:block}
  .ribbon{position:absolute;left:-60px;right:-60px;top:${f.ribTop}px;height:${f.ribH}px;background:${c.rib};transform:rotate(-5deg);z-index:8;display:flex;align-items:center;justify-content:center;
  border-top:${Math.round(10 * f.k)}px solid rgba(255,255,255,.25);border-bottom:${Math.round(14 * f.k)}px solid rgba(0,0,0,.35);box-shadow:0 20px 40px rgba(0,0,0,.5)}
  .ribbon span{font-size:${f.ribFont}px;color:#fff;white-space:nowrap;letter-spacing:${Math.round((font.spacing / 2) * f.k)}px;text-shadow:${outline(sh2, 12)}}
  .sprite{position:absolute;bottom:${f.spriteBottom}px;z-index:7;image-rendering:pixelated;filter:drop-shadow(0 ${Math.round(14 * f.k)}px 0 rgba(0,0,0,.35))}
  i{position:absolute;background:${c.top};z-index:1}
  </style></head><body>${dots}<div class="cap"><div class="l1">${esc(cap[0])}</div><div class="l2">${esc(cap[1])}</div></div>${phones}<div class="ribbon"><span>${esc(cap[2])}</span></div>${sp}</body></html>`;
}
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
// Shrinks each caption line until it fits across the card, and draws the sprites (cropped to one frame, scaled up in whole steps).
async function finish(p, f) {
  await p.evaluate(async ({ W }) => {
    await document.fonts.ready;
    for (const el of document.querySelectorAll('.cap div, .ribbon span')) {
      const max = el.closest('.ribbon') ? W - 90 : W - 70;
      let size = parseFloat(getComputedStyle(el).fontSize);
      const base = size;
      el.style.display = 'inline-block';
      while (el.offsetWidth > max && size > 20) { size -= 2; el.style.fontSize = size + 'px'; }
      // A long ribbon line goes onto two lines rather than shrinking past readability.
      const rib = el.closest('.ribbon');
      if (rib && size < base * 0.8) {
        Object.assign(el.style, { whiteSpace: 'normal', textAlign: 'center', lineHeight: '1.08', maxWidth: max + 'px', textWrap: 'balance' });
        size = Math.round(base * 0.82); el.style.fontSize = size + 'px';
        while ((el.offsetHeight > rib.clientHeight * 0.92 || el.scrollWidth > max) && size > 20) { size -= 2; el.style.fontSize = size + 'px'; }
      } else el.style.display = '';
    }
    for (const im of document.querySelectorAll('img.sprite')) {
      await im.decode();
      const fr = +im.dataset.frame || im.naturalHeight; const c = document.createElement('canvas'); c.width = fr; c.height = fr;
      const g = c.getContext('2d'); g.drawImage(im, 0, 0, fr, fr, 0, 0, fr, fr);
      const d = g.getImageData(0, 0, fr, fr).data; let x0 = fr, y0 = fr, x1 = -1, y1 = -1;
      for (let y = 0; y < fr; y++) for (let x = 0; x < fr; x++) if (d[(y * fr + x) * 4 + 3] > 20) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      const w = x1 - x0 + 1, h = y1 - y0 + 1, H = +im.dataset.h, k = Math.max(1, Math.round(H / h));
      const o = document.createElement('canvas'); o.width = w * k; o.height = h * k; const og = o.getContext('2d'); og.imageSmoothingEnabled = false;
      og.drawImage(c, x0, y0, w, h, 0, 0, w * k, h * k);
      im.src = o.toDataURL(); await im.decode();
      im.style.left = Math.round(20 + +im.dataset.pos * (W - 40 - w * k)) + 'px';
    }
  }, { W: f.W });
}
(async () => {
  const b = await chromium.launch();
  const langs = ONLY ? ONLY.split(',') : Object.keys(LANGS).filter((l) => l !== 'en');
  for (const lang of langs) {
    const [name, codes] = LANGS[lang];
    const dir = `${OUT}/${name} (${codes})`;
    CARDS.forEach((c, i) => {
      for (const n of c.screens) if (!fs.existsSync(`${SHOTS}/${lang}/${n}.png`)) throw new Error(`missing ${lang}/${n}`);
    });
    for (const f of FORMATS) {
      const p = await b.newPage({ viewport: { width: f.W, height: f.H } });
      for (const [i, c] of CARDS.entries()) {
        await p.setContent(page(c, CAPTIONS[lang][i], lang, f), { waitUntil: 'networkidle' });
        await finish(p, f);
        const name = `${lang}_${c.file}_${f.id}.jpg`;
        fs.mkdirSync(`${dir}/${f.folder}`, { recursive: true });
        await p.screenshot({ path: `${dir}/${f.folder}/${name}`, type: 'jpeg', quality: 90 });
        // The 6.3" set: the 6.9" card scaled down (the two have nearly the same shape; a pixel or two is trimmed off the sides).
        if (f.id === 'app-store-6.9') {
          const png = 'data:image/png;base64,' + (await p.screenshot()).toString('base64');
          const q = await b.newPage({ viewport: { width: SMALL.W, height: SMALL.H } });
          await q.setContent(`<body style="margin:0;overflow:hidden"><img style="height:${SMALL.H}px;margin-left:${Math.round((SMALL.W - (1290 * SMALL.H) / 2796) / 2)}px" src="${png}"></body>`);
          await q.evaluate(() => document.images[0].decode());
          fs.mkdirSync(`${dir}/${SMALL.folder}`, { recursive: true });
          await q.screenshot({ path: `${dir}/${SMALL.folder}/${lang}_${c.file}_${SMALL.id}.jpg`, type: 'jpeg', quality: 90 });
          await q.close();
        }
      }
      await p.close();
    }
    console.log('done', lang);
  }
  await b.close();
})();
