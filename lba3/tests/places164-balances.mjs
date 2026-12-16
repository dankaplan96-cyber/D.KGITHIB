// PLACES-164 §14 (the owner's brief, 16.12): the House of Balances' test rig in the gardens. On basin A's float rod a
// painted collar at the level Wenna's rafts need (the high band): with every basin at the middle band (run 1: all lamps
// green) the float stops a hand short of it; at the high band it comes up to it. ?places164=old: no collar.
// No pictures: Ballastra is past chapter 2 (the Acer's).
import { launch, open, menu, checker } from './lib/boot.mjs';
import { fileURLToPath } from 'node:url';
const HARNESS = fileURLToPath(new URL('./lib/player.js', import.meta.url));
const { check, done } = checker({ info: 'always' });
const run = async (q) => {
  const { browser, page } = await launch();
  await open(page, '?nocine' + q); await menu(page, 'new');
  await page.addScriptTag({ path: HARNESS });
  const r = await page.evaluate(() => {
    const G = game; G.enterRoom('bl_gardens', null, true); P.settle();
    const R = G.rooms.bl_gardens, H = R.gardens, c = R.group.getObjectByName('p164-rafts-line');
    if (!c) return { none: true };
    const cw = c.getWorldPosition(c.position.clone());
    const cands = []; R.group.traverse((o) => { if (!o.isMesh || c.getObjectById(o.id)) return; const w = o.getWorldPosition(o.position.clone()); if (Math.hypot(w.x - cw.x, w.z - cw.z) < 0.03) cands.push(o); });
    const ys = () => cands.map((o) => +(o.getWorldPosition(o.position.clone()).y - cw.y).toFixed(3));
    H.rig.setLevels([0.62, 0.62, 0.62], true); const m = ys();
    H.rig.setLevels([0.95, 0.62, 0.32], true); const hi = ys();
    const k = m.findIndex((v, i) => Math.abs(hi[i] - v) > 0.05), fl = k >= 0, mid = m[k], high = hi[k];
    return { found: !!fl, mid, high };
  });
  await browser.close(); return r;
};
const a = await run('');
check('the middle band: the float a hand short of Wenna\'s collar; the high band: up to it', a.found && a.mid < -0.2 && a.high > -0.16 && a.high < 0, a);
const o = await run('&places164=old');
check('?places164=old: no collar', o.none === true, o);
done();
