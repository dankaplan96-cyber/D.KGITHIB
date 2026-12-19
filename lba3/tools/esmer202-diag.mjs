// ESMERBASE-202: a short diagnosis (not a suite): the A* walker on the base's steps (the hall's rubble ramp, the hangar's
// long stair). Automated runtime only.   SERVE=1 node tools/esmer202-diag.mjs
import { launch, open, menu } from '../tests/lib/boot.mjs';
const { browser, page } = await launch();
page.setDefaultTimeout(0);
await open(page, '?nocine'); await menu(page, 'new');
const out = await page.evaluate(() => {
  const G = game, o = {}, h = G.hero, PH = G.physics;
  const at = () => { const c = G.room.center; return [+(h.pos.x - c.x).toFixed(2), +h.pos.y.toFixed(2), +(h.pos.z - c.z).toFixed(2)]; };
  G.regions.ensure('esmerbase', 'diag');
  let c = G.rooms.esmerbase.center;
  G.enterRoom('esmerbase', { x: c.x + 1.5, z: c.z - 6.6, a: 0 }, true, true); G.step(0.5);
  o.hall0 = at();
  o.ramp = [[-0.6, -6], [-1.5, -6], [-2.5, -6], [-3.5, -6], [-4.6, -6], [-5.5, -6]].map(([x, z]) => [x, z, +PH.groundAt(c.x + x, c.z + z, 10).toFixed(2)]);
  o.plan = (() => { const p = P.plan(c.x - 6.35, c.z - 7.1); return { ok: p.ok, nodes: p.nodes, left: p.left, n: p.pts.length, last: p.pts.slice(-3).map((q) => [+(q.x - c.x).toFixed(1), +q.y.toFixed(2), +(q.z - c.z).toFixed(1)]) }; })();
  o.goMid = P.go(c.x - 2.5, c.z - 6.0, { tol: 0.3, maxT: 30 })?.r; o.mid = at();
  o.goTop = P.go(c.x - 6.0, c.z - 6.0, { tol: 0.4, maxT: 30 })?.r; o.top = at();
  o.trace = P.trace.slice(-8);
  G.regions.ensure('esmerhangar', 'diag'); c = G.rooms.esmerhangar.center;
  G.enterRoom('esmerhangar', { x: c.x - 8.5, z: c.z + 1.0, a: Math.PI }, true, true); G.step(0.5);
  o.h0 = at();
  o.stair = [-1, -2, -3, -4, -5, -6, -7, -8].map((z) => [z, +PH.groundAt(c.x - 9.0, c.z + z, 20).toFixed(2)]);
  o.plan2 = (() => { const p = P.plan(c.x - 5, c.z - 9.4); return { ok: p.ok, nodes: p.nodes, left: p.left, last: p.pts.slice(-3).map((q) => [+(q.x - c.x).toFixed(1), +q.y.toFixed(2), +(q.z - c.z).toFixed(1)]) }; })();
  o.go2 = P.go(c.x - 9.0, c.z - 4.0, { tol: 0.3, maxT: 30 })?.r; o.h1 = at();
  o.hr = h.radius;
  return o;
});
console.log(JSON.stringify(out, null, 1));
await browser.close();
