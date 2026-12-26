// DOME-118b (src/game/dome118.js nookCells, src/game/cliffs.js RIM118): the Dino-Fly's islet, its nook and its east rim.
//   1  default: the nook's three round columns gone, its stacks and capstone as cells; he walks in from the nook's
//      mouth under the capstone to the shelf's front, on the floor (the nook open); on the stacks' toes and the capstone
//      his feet on the drawn rock (no column reaching out over the ground round them)
//   2  the east rim past the perch post: the cliff rock's crown is a floor at its drawn top (no ledge under it)
//   3  ?dome118b=old: the asset's colliders exactly (three columns in the nook, no cells), the rim as before
// SERVE=1 answers this checkout. Automated runtime only (SwiftShader, headless Chromium).
import { launch, open, menu, checker } from './lib/boot.mjs';
const { check, done } = checker({ info: 'always' });
const { browser, page } = await launch({ width: 640, height: 360 });
const ev = (f, a) => page.evaluate(f, a);
const RIM = [-149.0, -4.9];
const probe = () => ev(async (RIM) => {
  const G = game, PH = G.physics;
  for (let i = 0; i < 400 && !G.world.dome118; i++) await new Promise((r) => setTimeout(r, 50));
  const A = G.world.dome118, [ox, oy, oz] = A.origin, pr = A.spots.prize, mo = A.spots.nookMouth;
  const all = PH.colliders.filter((c) => Math.hypot(c.x - pr[0], c.z - pr[2]) < 3);
  const cells = all.filter((c) => c.nook118).length, cols = all.filter((c) => c.type === 'cyl' && c.seeThrough && Math.hypot(c.x - pr[0], c.z - pr[2]) < 2).length;
  // (into the nook: from the mouth's spot 1.5 m out, to 0.5 m in front of the shelf)
  const h = G.hero, sx = mo[0], sz = mo[2] + 1.5;
  if (G.room) { G.exitRoom({ x: sx, z: sz, a: Math.PI }, true); G.step(0.4); }
  for (let i = 0; i < 300 && (G.trans || G.state !== 'play'); i++) G.step(1 / 30);
  P.settle();
  h.pos.set(sx, PH.groundAt(sx, sz, oy + 0.3), sz); h.angle = Math.PI; G.step(0.1); P.settle(5);
  const go = P.go(pr[0], pr[2] + 0.5, { tol: 0.2, maxT: 20 });
  const inNook = { r: go.r, x: +h.pos.x.toFixed(2), y: +h.pos.y.toFixed(2), z: +h.pos.z.toFixed(2) };
  // (the floor from above at an east toe of the stacks and on the capstone, local (-4.6, -11.0) and (-6.46, -11.4))
  const top = (lx, lz) => +(PH.groundAt(lx + ox, lz + oz, oy + 4) - oy).toFixed(2);
  return { cells, cols, inNook, toe: top(-4.6, -11.0), cap: top(-6.46, -11.4), rim: +PH.groundAt(RIM[0], RIM[1], 14).toFixed(2), terrRim: +PH.terrain.heightAt(RIM[0], RIM[1]).toFixed(2), floorY: oy };
}, RIM);

await open(page, '?nocine');
await menu(page, 'new');
let r = await probe();
console.log('default', JSON.stringify(r));
check('1: the nook as drawn: no round columns, its cells', r.cols === 0 && r.cells > 50, r);
check('1: he walks in under the capstone to the shelf, on the floor', r.inNook.r === 'arrived' && Math.abs(r.inNook.y - r.floorY) < 0.05, r.inNook);
check('1: on the east toe his floor is the drawn toe (0.3 m), not a column at 2 m', r.toe < 0.45, r.toe);
check('1: on the capstone his floor is its drawn top (2.24 m), not 0.27 m in it', Math.abs(r.cap - 2.24) < 0.03, r.cap);
check('2: the east rim: the rock crown a floor at its top (13.2+)', r.rim >= 13.2 && r.rim - r.terrRim > 0.5, r);

await open(page, '?nocine&dome118b=old');
await menu(page, 'new');
r = await probe();
console.log('old', JSON.stringify(r));
check('3: ?dome118b=old: the three columns, no cells; the rim open as before', r.cols === 3 && r.cells === 0 && r.rim < 13.0, r);
await browser.close();
done();
