// App Store wide artwork (3840x1646): the party banner, redrawn at full size so the pixel art stays sharp.
// run: node tools/store-art/app-store-banner.cjs
const { chromium } = require('playwright'); const fs = require('fs');
const R = require('path').resolve(__dirname, '../..') + '/';
const b64 = (f) => 'data:image/png;base64,' + fs.readFileSync(R + f).toString('base64');
const W = 3840, H = 1646;
// [file, frame size, height on the banner, left, bottom, flip]
const SPRITES = [
  ['monsters/demon-slime.png', 288, 1050, 2780, 560, false],
  ['hunters/ranger.png', 64, 520, 2640, 90, false],
  ['hunters/main.png', 64, 600, 3030, 70, false],
  ['hunters/glimmer.png', 64, 520, 3420, 90, false],
];
const outline = (r, n) => [...Array(n)].map((_, i) => { const a = i / n * Math.PI * 2; return `${(Math.cos(a) * r).toFixed(1)}px ${(Math.sin(a) * r).toFixed(1)}px 0 #000`; }).join(',');
const dots = Array.from({ length: 40 }, (_, i) => { const x = (i * 7919) % 997 / 997, y = (i * 104729) % 991 / 991, s = 14 + (i % 3) * 10; return `<i style="left:${Math.round(x * W)}px;top:${Math.round(y * H)}px;width:${s}px;height:${s}px;opacity:${0.3 + (i % 4) * 0.15}"></i>`; }).join('');
const html = `<html><head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Pixelify+Sans:wght@700&display=block"><style>
body{margin:0;width:${W}px;height:${H}px;overflow:hidden;position:relative;font-family:'Pixelify Sans',monospace;
background:radial-gradient(ellipse at 30% 45%, transparent 0 15%, #1c1438 80%), repeating-conic-gradient(from 0deg at 30% 45%, #3a2a6e 0 5deg, #251a4a 5deg 13deg)}
i{position:absolute;background:#ffcf5a;box-shadow:0 0 18px #ffb43a}
.sword{position:absolute;left:170px;top:340px;width:960px;height:960px;image-rendering:pixelated;filter:drop-shadow(0 0 60px rgba(255,190,80,.55)) drop-shadow(18px 24px 0 rgba(0,0,0,.45))}
.title{position:absolute;left:1200px;top:330px;line-height:1}
.title div{font-size:330px;letter-spacing:22px;text-shadow:${outline(20, 24)},0 34px 0 #000}
.t1{color:#fff}.t2{color:#ffd34d;margin-top:40px}
.tag{font-size:108px!important;color:#ffd34d;letter-spacing:10px!important;margin-top:70px;text-shadow:${outline(9, 16)},0 12px 0 #000!important}
.sp{position:absolute;image-rendering:pixelated;filter:drop-shadow(16px 22px 0 rgba(0,0,0,.4))}
</style></head><body>${dots}
<img class="sword" src="${b64('public/icons/weapons/015.png')}">
<div class="title"><div class="t1">POCKET</div><div class="t2">HUNTER</div><div class="tag">AN IDLE MONSTER HUNT</div></div>
${SPRITES.map(([f, fr, h, l, bt, fl]) => `<img class="sp" data-frame="${fr}" data-h="${h}" style="left:${l}px;bottom:${bt}px;${fl ? 'transform:scaleX(-1)' : ''}" src="${b64('public/' + f)}">`).join('')}
</body></html>`;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: W, height: H } });
  await p.setContent(html, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
  await p.evaluate(async () => {
    for (const im of document.querySelectorAll('img.sp')) {
      await im.decode();
      const f = +im.dataset.frame; const c = document.createElement('canvas'); c.width = f; c.height = f;
      const g = c.getContext('2d'); g.drawImage(im, 0, 0, f, f, 0, 0, f, f);
      const d = g.getImageData(0, 0, f, f).data; let x0 = f, y0 = f, x1 = -1, y1 = -1;
      for (let y = 0; y < f; y++) for (let x = 0; x < f; x++) if (d[(y * f + x) * 4 + 3] > 20) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      const w = x1 - x0 + 1, h = y1 - y0 + 1, k = Math.max(1, Math.round(+im.dataset.h / h));
      const o = document.createElement('canvas'); o.width = w * k; o.height = h * k; const og = o.getContext('2d'); og.imageSmoothingEnabled = false;
      og.drawImage(c, x0, y0, w, h, 0, 0, w * k, h * k); im.src = o.toDataURL(); await im.decode();
    }
  });
  await p.screenshot({ path: R + 'store/feature-graphics/app-store-3840x1646.png' }); await b.close();
})();
