// Records real gameplay frame by frame on a held clock, so every frame is drawn however slow the machine is. Needs the
// dev server (npx vite --port 5199). node tools/ads/record.cjs <scene> [frames, or from-to]
// → $ADS_DIR/frames/<scene>/00001.jpg… (1080×1920, 30 a second)
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const R = path.resolve(__dirname, '../..') + '/'; const OUT = path.resolve(process.env.ADS_DIR || 'ads-out');
const scenes = require('./scenes.cjs'); const name = process.argv[2]; const S = scenes[name]; const want = process.argv[3] || ''; const range = want.match(/^(\d+)-(\d+)$/); const list = want && !range ? want.split(',').map(Number) : null; const keep = (i) => (range ? i >= +range[1] && i <= +range[2] : list ? list.includes(i) : true);
const FIELD_ONLY = `#app{padding:0!important;max-width:none!important}#app>:not(.battle-wrap){display:none!important}.battle-wrap{height:100vh!important;flex:none!important;width:100vw!important;border:0!important;margin:0!important;max-height:none!important}#battle{width:100%!important;height:100%!important}.battle-wrap>:not(canvas),.toast,.modal,.gain-pops,.boost-dock,.mail-btn,.field-card{display:none!important}`;
(async () => {
  const save = JSON.parse(fs.readFileSync(R + 'public/dev-presets.json'))[S.preset]; save.flags = { ...save.flags, welcome: true }; save.lastSeen = Date.now(); save.settings = { ...save.settings, fps: 'max', ...(S.settings || {}) };
  if (S.save) S.save(save);
  const [w, h, dpr] = S.view || [360, 640, 3];
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: dpr }); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  // A scene can reach into a minigame's own workings (to play it well): code put in as its file is served.
  for (const [file, [find, put]] of Object.entries(S.patch || {})) await p.route(`**/src/ui/minigames/${file}.ts*`, async (r) => { const res = await r.fetch(); const body = await res.text(); if (!body.includes(find)) throw new Error(`${file}: nothing to patch`); await r.fulfill({ response: res, body: body.replace(find, put + find) }); });
  await p.clock.install();
  await p.addInitScript((s) => { localStorage.setItem('CapacitorStorage.monster-horde-save', s); }, JSON.stringify(save));
  await p.goto('http://localhost:5199'); await p.waitForFunction(() => !document.querySelector('#splash') && window.__ui, null, { timeout: 60000, polling: 200 });
  await p.addStyleTag({ content: (S.ui ? '.modal,.toast{display:none!important}' : FIELD_ONLY) + (S.css || '') });
  await p.waitForTimeout(300);
  await p.clock.pauseAt(Date.now() + 5000 + (S.warmReal || 0));
  if (S.setup) await p.evaluate(typeof S.setup === 'string' ? `(${S.setup})()` : S.setup);
  for (let i = 0; i < (S.warm || 0) * 10; i++) await p.clock.runFor(100);
  await p.evaluate((s) => { let a = s; Math.random = () => { a = (a + 0x6d2b79f5) | 0; let x = Math.imul(a ^ (a >>> 15), 1 | a); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; }, S.seed || +process.env.SEED || 7);
  if (S.start) await p.evaluate(typeof S.start === 'string' ? `(${S.start})()` : S.start);
  const dir = path.join(OUT, 'frames', name); if (!range) fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const n = range ? +range[2] : Math.round((+process.env.SEC || S.sec) * 30); let t = 0; const t0 = Date.now(); const info = [];
  for (let i = 1; i <= n; i++) {
    const next = Math.round((i * 1000) / 30); await p.clock.runFor(next - t); t = next;
    if (S.each) { const r = await (typeof S.each === 'string' ? p.evaluate(`(${S.each})(${i / 30})`) : p.evaluate(S.each, i / 30)); if (r !== undefined && r !== null) info.push([i, r]); }
    if (keep(i)) await p.screenshot({ path: `${dir}/${String(i).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 94 });
  }
  if (info.length) fs.writeFileSync(`${dir}/info${range ? '-' + range[1] : ''}.json`, JSON.stringify(info));
  console.log(name, n, 'frames', ((Date.now() - t0) / 1000).toFixed(0) + 's', errs.length ? [...new Set(errs)] : ''); await b.close();
})().catch((e) => { console.error(name, e); process.exit(1); });
