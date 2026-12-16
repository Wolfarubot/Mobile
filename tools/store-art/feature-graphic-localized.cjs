// The party feature graphic in every language: "Pocket Hunter" stays as it is (the app's name), the tagline under it
// is translated. Google Play's feature graphic (1024x500) and the App Store's wide artwork (3840x1646).
//   node tools/store-art/feature-graphic-localized.cjs <out dir> [lang,lang,...]
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const R = path.resolve(__dirname, '../..') + '/';
const [OUT, ONLY] = process.argv.slice(2);
const TAG = {
  en: 'AN IDLE MONSTER HUNT', es: 'UNA CACERÍA IDLE DE MONSTRUOS', fr: 'UNE CHASSE AUX MONSTRES IDLE', de: 'EINE IDLE-MONSTERJAGD',
  pt: 'UMA CAÇADA IDLE DE MONSTROS', it: 'UNA CACCIA AI MOSTRI IDLE', tr: 'IDLE CANAVAR AVI', id: 'PERBURUAN MONSTER IDLE',
  ja: '放置系モンスター狩り', ko: '방치형 몬스터 사냥', zh: '放置类怪物狩猎', zht: '放置類怪物狩獵', ru: 'IDLE-ОХОТА НА МОНСТРОВ',
  pl: 'POLOWANIE NA POTWORY IDLE', vi: 'GAME SĂN QUÁI VẬT IDLE', th: 'เกมล่ามอนสเตอร์แบบไอเดิล',
};
const LANGS = {
  es: ['Spanish', 'es-419 + es-ES'], fr: ['French', 'fr-FR'], de: ['German', 'de-DE'], pt: ['Portuguese (Brazil)', 'pt-BR'], it: ['Italian', 'it-IT'],
  tr: ['Turkish', 'tr-TR'], id: ['Indonesian', 'id'], ja: ['Japanese', 'ja-JP'], ko: ['Korean', 'ko-KR'], zh: ['Chinese (Simplified)', 'zh-CN'],
  zht: ['Chinese (Traditional)', 'zh-TW'], ru: ['Russian', 'ru-RU'], pl: ['Polish', 'pl-PL'], vi: ['Vietnamese', 'vi'], th: ['Thai', 'th'], en: ['English', 'en-US'],
};
const b64 = (f, type = 'image/png') => `data:${type};base64,` + fs.readFileSync(f).toString('base64');
const fusion = (v) => `@font-face{font-family:'Cap';src:url(${b64(R + `node_modules/@fontsource/fusion-pixel-12px-proportional-${v}/files/fusion-pixel-12px-proportional-${v}-latin-400-normal.woff2`, 'font/woff2')}) format('woff2')}`;
// The tagline's font (the title is always Pixelify Sans): as on the localized screenshots.
const TAGFONT = (l) => (l === 'ja' || l === 'ko' ? { css: fusion('jp'), fam: "'Cap'" } : l === 'zh' ? { css: fusion('sc'), fam: "'Cap'" } : l === 'zht' ? { css: fusion('tc'), fam: "'Cap'" }
  : l === 'vi' || l === 'ru' ? { css: '', fam: "'Tiny5'" } : l === 'th' ? { css: '', fam: "'Kanit'" } : { css: '', fam: "'Pixelify Sans'" });
// Drawn on a 3840-wide canvas; the Play graphic is a taller crop of the same layout (1875 high), scaled down to 1024x500.
const FORMATS = [
  { id: 'google-play-feature', folder: 'Google Play - feature graphic (1024x500)', H: 1875, scale: 1024 / 3840 },
  { id: 'app-store-wide', folder: 'App Store - wide artwork (3840x1646)', H: 1646, scale: 1 },
];
const W = 3840;
const SPRITES = [
  ['monsters/demon-slime.png', 288, 1050, 2780, 560],
  ['hunters/ranger.png', 64, 520, 2640, 90],
  ['hunters/main.png', 64, 600, 3030, 70],
  ['hunters/glimmer.png', 64, 520, 3420, 90],
];
const outline = (r, n) => [...Array(n)].map((_, i) => { const a = (i / n) * Math.PI * 2; return `${(Math.cos(a) * r).toFixed(1)}px ${(Math.sin(a) * r).toFixed(1)}px 0 #000`; }).join(',');
function html(lang, H) {
  const dy = Math.round((H - 1646) / 2), tf = TAGFONT(lang);
  const dots = Array.from({ length: 40 }, (_, i) => { const x = ((i * 7919) % 997) / 997, y = ((i * 104729) % 991) / 991, s = 14 + (i % 3) * 10; return `<i style="left:${Math.round(x * W)}px;top:${Math.round(y * H)}px;width:${s}px;height:${s}px;opacity:${0.3 + (i % 4) * 0.15}"></i>`; }).join('');
  return `<html><head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Pixelify+Sans:wght@700&family=Tiny5&family=Kanit:wght@800&display=block"><style>${tf.css}
body{margin:0;width:${W}px;height:${H}px;overflow:hidden;position:relative;font-family:'Pixelify Sans',monospace;
background:radial-gradient(ellipse at 30% 45%, transparent 0 15%, #1c1438 80%), repeating-conic-gradient(from 0deg at 30% 45%, #3a2a6e 0 5deg, #251a4a 5deg 13deg)}
i{position:absolute;background:#ffcf5a;box-shadow:0 0 18px #ffb43a}
.sword{position:absolute;left:170px;top:${340 + dy}px;width:960px;height:960px;image-rendering:pixelated;filter:drop-shadow(0 0 60px rgba(255,190,80,.55)) drop-shadow(18px 24px 0 rgba(0,0,0,.45))}
.title{position:absolute;left:1200px;top:${330 + dy}px;line-height:1}
.title div{font-size:330px;letter-spacing:22px;text-shadow:${outline(20, 24)},0 34px 0 #000}
.t1{color:#fff}.t2{color:#ffd34d;margin-top:40px}
.title .tag{font-family:${tf.fam},'Pixelify Sans',monospace;font-size:108px;color:#ffd34d;letter-spacing:${tf.fam === "'Cap'" ? 6 : 10}px;margin-top:70px;line-height:1.15;white-space:nowrap;display:inline-block;text-shadow:${outline(9, 16)},0 12px 0 #000}
.sp{position:absolute;image-rendering:pixelated;filter:drop-shadow(16px 22px 0 rgba(0,0,0,.4))}
</style></head><body>${dots}
<img class="sword" src="${b64(R + 'public/icons/weapons/015.png')}">
<div class="title"><div class="t1">POCKET</div><div class="t2">HUNTER</div><div class="tag">${TAG[lang]}</div></div>
${SPRITES.map(([f, fr, h, l, bt]) => (H > 1646 && f.includes('demon') ? [f, fr, 950, l + 40, bt - 40] : [f, fr, h, l, bt])).map(([f, fr, h, l, bt]) => `<img class="sp" data-frame="${fr}" data-h="${h}" style="left:${l}px;bottom:${bt + dy}px" src="${b64(R + 'public/' + f)}">`).join('')}
</body></html>`;
}
(async () => {
  const b = await chromium.launch();
  const langs = ONLY ? ONLY.split(',') : Object.keys(LANGS).filter((l) => l !== 'en');
  for (const lang of langs) {
    const [name, codes] = LANGS[lang];
    for (const f of FORMATS) {
      const p = await b.newPage({ viewport: { width: W, height: f.H } });
      await p.setContent(html(lang, f.H), { waitUntil: 'networkidle' });
      await p.evaluate(async () => {
        await document.fonts.ready;
        // The tagline fits between the title's left edge and the party (shrinking if it must).
        const t = document.querySelector('.tag'); let s = 108;
        while (t.offsetWidth > 1420 && s > 60) { s -= 2; t.style.fontSize = s + 'px'; }
        // Too small on one line: two lines instead.
        if (s < 90) {
          Object.assign(t.style, { whiteSpace: 'normal', maxWidth: '1420px', textWrap: 'balance' });
          s = 96; t.style.fontSize = s + 'px';
          while ((t.scrollWidth > 1420 || t.offsetHeight > s * 1.15 * 2 + 4) && s > 50) { s -= 2; t.style.fontSize = s + 'px'; }
        }
        for (const im of document.querySelectorAll('img.sp')) {
          await im.decode();
          const fr = +im.dataset.frame; const c = document.createElement('canvas'); c.width = fr; c.height = fr;
          const g = c.getContext('2d'); g.drawImage(im, 0, 0, fr, fr, 0, 0, fr, fr);
          const d = g.getImageData(0, 0, fr, fr).data; let x0 = fr, y0 = fr, x1 = -1, y1 = -1;
          for (let y = 0; y < fr; y++) for (let x = 0; x < fr; x++) if (d[(y * fr + x) * 4 + 3] > 20) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
          const w = x1 - x0 + 1, h = y1 - y0 + 1, k = Math.max(1, Math.round(+im.dataset.h / h));
          const o = document.createElement('canvas'); o.width = w * k; o.height = h * k; const og = o.getContext('2d'); og.imageSmoothingEnabled = false;
          og.drawImage(c, x0, y0, w, h, 0, 0, w * k, h * k); im.src = o.toDataURL(); await im.decode();
        }
      });
      let png = await p.screenshot();
      if (f.scale !== 1) {
        // Scaled down in the browser (smoothly: the pixel art is drawn many times larger than its pixels).
        const q = await b.newPage({ viewport: { width: Math.round(W * f.scale), height: Math.round(f.H * f.scale) } });
        await q.setContent(`<body style="margin:0;overflow:hidden"><img style="width:100%;display:block" src="data:image/png;base64,${png.toString('base64')}"></body>`);
        await q.evaluate(() => document.images[0].decode());
        png = await q.screenshot(); await q.close();
      }
      const dir = `${OUT}/${name} (${codes})/${f.folder}`;
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(`${dir}/${lang}_feature-graphic_${f.id}.png`, png);
      await p.close();
    }
    console.log('done', lang);
  }
  await b.close();
})();
