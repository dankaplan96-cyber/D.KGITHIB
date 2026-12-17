// probe (not a suite): out of the house by the front door, in again, and down to the cellar on foot (ROOMS-161 house)
import { launch, open, menu } from './lib/boot.mjs';
const { browser, page } = await launch();
await open(page, '?nocine'); await menu(page, 'new');
const r = await page.evaluate(() => {
  const G = game, h = G.hero, out = {};
  for (let i = 0; i < 80 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); }
  Object.assign(G.flags, { prologueDone: true, intro: true });
  const at = () => { const c = G.room?.center || { x: 0, z: 0 }; return [+(h.pos.x - c.x).toFixed(2), +(h.pos.z - c.z).toFixed(2), +h.pos.y.toFixed(2), G.room?.id ?? 'citadel']; };
  G.exitRoom(G.story.chapters[0].exitTo('outdoor'), true); P.settle(); out.out = at();
  out.e1 = P.enter('house').r; out.inHouse = at();
  const R = G.room, c = R.center, ex = R.exits.find((e) => e.room === 'cellar');
  out.exit = ex ? [+(ex.x - c.x).toFixed(2), +(ex.z - c.z).toFixed(2)] : null;
  out.plan = P.plan ? (() => { try { const p = P.plan(ex.x, ex.z, {}); return p ? (p.r || p.length || 'ok') : null; } catch (e) { return 'err ' + e.message; } })() : 'none';
  const g = P.go(ex.x, ex.z, { tol: 0.25 }); out.go = g.r; out.afterGo = at();
  out.trace = P.trace.slice(-12);
  return out;
});
console.log('PROBE', JSON.stringify(r));
await browser.close();
