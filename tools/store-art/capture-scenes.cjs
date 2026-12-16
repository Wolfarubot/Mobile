// In-game captures for the store screenshots, one set per language (needs the dev server: npx vite --port 5199).
// node capture.cjs <outdir> <lang,lang,...> [scene,...]
const { chromium } = require('playwright'); const fs = require('fs');
const OUT = process.argv[2], LANGS = process.argv[3].split(','), ONLY = process.argv[4] ? process.argv[4].split(',') : null;
const URL = 'http://localhost:5199/';
const GROUPS = [
  { preset: 'graveyard-end', scenes: [
    { id: '02-field-graveyard', run: async (p) => { await p.waitForTimeout(9000); } },
    { id: '06-swarm-graveyard', run: async (p) => { await ev(p, `g.startEvent('nightOfTheDead')`); await p.waitForTimeout(9000); } },
  ] },
  { preset: 'mines-end', scenes: [{ id: '03-guardian-mines', run: async (p) => { await ev(p, `g.startEvent('guardian-mines')`); await p.waitForTimeout(7000); } }] },
  { preset: 'fortress-end', scenes: [{ id: '05-guardian-fortress', run: async (p) => { await ev(p, `g.startEvent('guardian-fortress')`); await p.waitForTimeout(7000); } }] },
  { preset: 'peaks-end', scenes: [
    { id: '07-equipment', run: async (p) => { await ev(p, `ui.openHunterDetail('main','equipment')`); await p.waitForTimeout(1500); } },
    { id: '09-skills', run: async (p) => { await ev(p, `ui.openHunterDetail('main','skills')`); await p.waitForTimeout(1500); } },
  ] },
  { preset: 'rift-end', scenes: [
    { id: '11-world', run: async (p) => { await p.click('.tabs button[data-tab=areas]'); await p.waitForTimeout(1500); } },
    { id: '12-mg-workbench', run: (p) => mg(p, 'clockworkTower', 4500) },
    { id: '13-mg-cardhop', run: (p) => mg(p, 'highOrLow', 3500) },
    { id: '16-mg-pixie', run: (p) => mg(p, 'pixieSerenade', 5000) },
  ] },
];
const ev = (p, code) => p.evaluate(async (code) => { const ui = window.__ui, g = ui.game; const r = await eval(code); ui.refresh(); return r; }, code);
const clearModals = (p) => p.evaluate(() => document.querySelectorAll('.modal:not(.hidden)').forEach((m) => m.classList.add('hidden')));
async function mg(p, id, wait) {
  await p.evaluate(async (id) => { const D = await import('/src/core/devFlags.ts'); D.DEV_FLAGS.energy = true; const ui = window.__ui; const B = await import('/src/core/balance.ts'); ui.playMinigame(B.EVENTS.find((e) => e.id === id && !e.echo)); }, id);
  await p.waitForTimeout(1200);
  // The intro card's start button.
  const btn = await p.$('.mg-go');
  if (btn) await btn.click(); else console.log('no start button for', id);
  await p.waitForTimeout(wait);
}
(async () => {
  const b = await chromium.launch();
  for (const G of GROUPS) {
    const scenes = G.scenes.filter((s) => !ONLY || ONLY.includes(s.id));
    if (!scenes.length) continue;
    const ctx = await b.newContext({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
    const p = await ctx.newPage(); p.on('pageerror', (e) => console.log('pageerror', e.message));
    await p.addInitScript(() => { try { localStorage.setItem('pocket-hunter-lang', localStorage.getItem('__shotlang') || 'en'); } catch {} });
    await p.goto(URL); await p.waitForTimeout(3000);
    for (const lang of LANGS) {
      await p.evaluate((l) => localStorage.setItem('__shotlang', l), lang);
      // A fresh copy of the save for every language (a Guardian fought in one is beaten in the next otherwise).
      await p.goto(URL); await p.waitForTimeout(4000); await clearModals(p);
      await p.evaluate(() => window.__ui.openDevPhases()); await p.waitForTimeout(1500);
      await p.click(`.dev-phase[data-key="${G.preset}"]`); await p.waitForTimeout(4000);
      for (const s of scenes) {
        await p.goto(URL); await p.waitForTimeout(4500); await clearModals(p);
        await s.run(p);
        fs.mkdirSync(`${OUT}/${lang}`, { recursive: true });
        await p.screenshot({ path: `${OUT}/${lang}/${s.id}.png` });
        console.log(lang, s.id);
      }
    }
    await ctx.close();
  }
  await b.close();
})();
