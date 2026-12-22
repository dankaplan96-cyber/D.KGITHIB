// STUTTER-2212 (docs/lba-maturity/STUTTER-2212.md): the item viewer made ready while the game loads (src/engine/stagewarm.js).
//   1  a few seconds after the title its renderer exists and its programs are linked
//   2  the warmed looks cover every program any look needs (every look drawn: no new program)
//   3  the first inventory of the session asks for no new program, and shows its pictures
//   4  ?stutter2212=old-stage: no viewer until the inventory opens (as before), then the same pictures
// SERVE=1 answers this checkout. Automated runtime only: no timing here is judged.
import fs from 'node:fs';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const save = JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/base-07-dig.save.json', import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((k) => k.name === 'lba3_save_v1').value;
async function session(q) {
  const { browser, page, context } = await launch({ width: 960, height: 540 });
  await context.addInitScript((v) => { try { localStorage.setItem('lba3_save_v1', v); } catch { /* */ } }, save);
  await open(page, '?nocine' + q, { freeze: false });
  const r = {};
  await page.waitForFunction((old) => old || game.loadTimes.itemStage, !!q, { timeout: 60000 }).catch(() => {});
  r.title = await page.evaluate(async () => { const { stage } = await import('./src/game/itemlook.js'); return { live: stage.live, warm: game.loadTimes.itemStage || null, programs: stage.r?.info.programs.length ?? 0 }; });
  await menu(page, 'continue');
  r.inv = await page.evaluate(async () => { const { stage } = await import('./src/game/itemlook.js'); P.settle(); P.tap('KeyI', 0.3); const I = [...document.querySelectorAll('.inv-item img')]; return { state: game.state, programs: stage.r.info.programs.length, pics: I.length, drawn: I.filter((i) => i.src.length > 600).length, sum: I.map((i) => i.src).join('|').length }; });
  r.all = await page.evaluate(async () => {
    const { stage, hasLook } = await import('./src/game/itemlook.js'), src = await (await fetch('./src/game/itemlook.js')).text();
    const names = [...new Set([...src.matchAll(/^\s{2}(\w+): \(/gm), ...src.matchAll(/LOOKS\.(\w+)/g)].map((m) => m[1]))].filter(hasLook), n0 = stage.r.info.programs.length, c = document.createElement('canvas'); c.width = c.height = 16;
    const more = []; for (const k of names) { const a = stage.r.info.programs.length; stage.draw(k, 0, c); if (stage.r.info.programs.length > a) more.push(k); }
    return { looks: names.length, n0, n1: stage.r.info.programs.length, more };
  });
  await browser.close();
  return r;
}
const now = await session(''), old = await session('&stutter2212=old-stage');
check('1 the viewer is made and its programs linked while the game loads', now.title.live && now.title.programs >= 10 && !!now.title.warm, now.title);
check('2 the warmed looks cover every program any look needs', now.all.looks > 60 && now.all.more.length === 0, now.all);
check('3 the first inventory asks for no new program and shows its pictures', now.inv.state === 'inventory' && now.inv.programs === now.title.programs && now.inv.pics > 0 && now.inv.drawn === now.inv.pics, now.inv);
check('4 ?stutter2212=old-stage: no viewer before the inventory, the same number of pictures', !old.title.live && old.inv.programs > 0 && old.inv.pics === now.inv.pics && old.inv.drawn === old.inv.pics, { title: old.title, inv: old.inv });
process.exit(done() ? 1 : 0);
