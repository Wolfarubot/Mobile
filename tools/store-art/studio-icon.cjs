// Variette Studios' icon (512x512 JPG, for the Google Play developer page): a V up and to the left with an S over it, down
// and to the right, in the game's pixel font on Pocket Hunter's purple rays.
// run: node tools/store-art/studio-icon.cjs
const { chromium } = require('playwright');
const R = require('path').resolve(__dirname, '../..') + '/';
const W = 512;
const outline = (r, n, dy = 0) => [...Array(n)].map((_, i) => { const a = i / n * Math.PI * 2; return `${(Math.cos(a) * r).toFixed(1)}px ${(Math.sin(a) * r + dy).toFixed(1)}px 0 #000`; }).join(',');
// [left, top, size, opacity]
const DOTS = [[42, 60, 12, 0.6], [96, 24, 7, 0.75], [330, 40, 12, 0.6], [430, 92, 8, 0.75], [470, 190, 12, 0.45], [38, 330, 9, 0.75], [88, 420, 13, 0.6], [170, 470, 8, 0.6], [462, 452, 9, 0.6], [22, 200, 8, 0.45]];
const html = `<html><head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Pixelify+Sans:wght@700&display=block"><style>
body{margin:0;width:${W}px;height:${W}px;overflow:hidden;position:relative;font-family:'Pixelify Sans',monospace;
background:radial-gradient(circle at 50% 50%, transparent 0 18%, #1c1438 105%), repeating-conic-gradient(from 0deg at 50% 50%, #3a2a6e 0 7deg, #251a4a 7deg 18deg)}
i{position:absolute;background:#ffcf5a;box-shadow:0 0 6px #ffb43a}
b{position:absolute;font-size:340px;line-height:340px;font-weight:700;text-shadow:${[0, 7, 14, 20].map((dy) => outline(14, 24, dy)).join(',')}}
.v{color:#fff;left:VXpx;top:VYpx}.s{color:#ffd34d;left:SXpx;top:SYpx}
</style></head><body>${DOTS.map(([x, y, s, o]) => `<i style="left:${x}px;top:${y}px;width:${s}px;height:${s}px;opacity:${o}"></i>`).join('')}<b class="v">V</b><b class="s">S</b></body></html>`;
/** Where each letter's middle goes (its drawn shape's, not its box's). */
const AT = { V: [190, 194], S: [321, 299] };
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: W, height: W } });
  // Measured first, so each letter lands with its middle exactly there.
  await p.setContent(html.replace(/VX|VY|SX|SY/g, '0'), { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
  const box = await p.evaluate(() => { const g = document.createElement('canvas').getContext('2d'); g.font = "700 340px 'Pixelify Sans'"; const f = g.measureText('V'); const asc = f.fontBoundingBoxAscent, desc = f.fontBoundingBoxDescent; const base = (340 - (asc + desc)) / 2 + asc; return Object.fromEntries(['V', 'S'].map((c) => { const m = g.measureText(c); return [c, [(m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2, base + (m.actualBoundingBoxDescent - m.actualBoundingBoxAscent) / 2, m.actualBoundingBoxRight + m.actualBoundingBoxLeft, m.actualBoundingBoxAscent + m.actualBoundingBoxDescent]]; })); });
  const put = (c) => [Math.round(AT[c][0] - box[c][0]), Math.round(AT[c][1] - box[c][1])];
  const [vx, vy] = put('V'), [sx, sy] = put('S');
  await p.setContent(html.replace('VX', vx).replace('VY', vy).replace('SX', sx).replace('SY', sy), { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
  console.log('letters', JSON.stringify(box));
  await p.screenshot({ path: R + 'store/studio/variette-studios-icon-512.jpg', type: 'jpeg', quality: 100 }); await b.close();
})();
