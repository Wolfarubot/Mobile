// Google Play developer page header (4096x2304, no transparency): the Play Store's party banner, redrawn at full size in
// the header's taller shape so the pixel art stays sharp. What matters keeps to the middle, clear of cropped edges.
// run: node tools/store-art/developer-header.cjs   (writes a PNG, and a smaller JPG)
const { chromium } = require('playwright'); const fs = require('fs');
const R = require('path').resolve(__dirname, '../..') + '/';
const b64 = (f) => 'data:image/png;base64,' + fs.readFileSync(R + f).toString('base64');
const W = 4096, H = 2304;
// [file, frame size, height on the banner, left, bottom, flip]
const SPRITES = [
  ['monsters/demon-slime.png', 288, 1230, 2990, 850, false],
  ['hunters/ranger.png', 64, 580, 2830, 330, false],
  ['hunters/main.png', 64, 640, 3220, 310, false],
  ['hunters/glimmer.png', 64, 580, 3610, 330, false],
];
const outline = (r, n) => [...Array(n)].map((_, i) => { const a = i / n * Math.PI * 2; return `${(Math.cos(a) * r).toFixed(1)}px ${(Math.sin(a) * r).toFixed(1)}px 0 #000`; }).join(',');
const dots = Array.from({ length: 56 }, (_, i) => { const x = (i * 7919) % 997 / 997, y = (i * 104729) % 991 / 991, s = 14 + (i % 3) * 10; if (x * W > 1250 && x * W < 2900 && y * H > 560 && y * H < 1620) return ''; /* none behind the title */ return `<i style="left:${Math.round(x * W)}px;top:${Math.round(y * H)}px;width:${s}px;height:${s}px;opacity:${0.3 + (i % 4) * 0.15}"></i>`; }).join('');
const html = `<html><head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Pixelify+Sans:wght@700&display=block"><style>
body{margin:0;width:${W}px;height:${H}px;overflow:hidden;position:relative;font-family:'Pixelify Sans',monospace;
background:radial-gradient(ellipse at 50% 46%, transparent 0 15%, #1c1438 80%), repeating-conic-gradient(from 0deg at 50% 46%, #3a2a6e 0 5deg, #251a4a 5deg 13deg)}
i{position:absolute;background:#ffcf5a;box-shadow:0 0 18px #ffb43a}
.sword{position:absolute;left:120px;top:520px;width:1152px;height:1152px;image-rendering:pixelated;filter:drop-shadow(0 0 60px rgba(255,190,80,.55)) drop-shadow(18px 24px 0 rgba(0,0,0,.45))}
.title{position:absolute;left:1330px;top:590px;line-height:1}
.title div{font-size:372px;letter-spacing:24px;text-shadow:${outline(22, 28)},0 38px 0 #000}
.t1{color:#fff}.t2{color:#ffd34d;margin-top:40px}
.tag{font-size:118px!important;color:#ffd34d;letter-spacing:11px!important;margin-top:80px;text-shadow:${outline(9, 16)},0 12px 0 #000!important}
.sp{position:absolute;image-rendering:pixelated;filter:drop-shadow(18px 24px 0 rgba(0,0,0,.4))}
.crown{position:absolute;left:3110px;top:315px;width:320px;height:320px;image-rendering:pixelated;filter:drop-shadow(12px 16px 0 rgba(0,0,0,.4))}
</style></head><body>${dots}
<img class="sword" src="${b64('public/icons/weapons/015.png')}">
<div class="title"><div class="t1">POCKET</div><div class="t2">HUNTER</div><div class="tag">AN IDLE MONSTER HUNT</div></div>
${SPRITES.map(([f, fr, h, l, bt, fl]) => `<img class="sp" data-frame="${fr}" data-h="${h}" style="left:${l}px;bottom:${bt}px;${fl ? 'transform:scaleX(-1)' : ''}" src="${b64('public/' + f)}">`).join('')}
<img class="crown" src="${b64('public/icons/armor7/068.png')}"></body></html>`;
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
  await p.screenshot({ path: R + 'store/feature-graphics/developer-header-4096x2304.png' });
  await p.screenshot({ path: R + 'store/feature-graphics/developer-header-4096x2304.jpg', type: 'jpeg', quality: 92 }); await b.close();
})();
