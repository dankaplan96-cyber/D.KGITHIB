// STAIR-1812c (the owner, 18.12, on STAIR-1812's side walls: "add rows of stone and an edge on top, and let it join well
// and make sense"). Every flight src/game/stair1812.js draws with cheeks (Mosquibee's two door flights and its deck flight,
// Otringal's flight, the Desert School's steps into the cemetery), by default and with ?stair1812c=old:
//   FAIL  by default a cheek flight without STAIR-1812c's cheeks (courses, coping, newels), or with ?stair1812c=old one
//         with them (the switch both ways); fewer than 5 cheek flights found
//   FAIL  the coping not wider than the cheek, or its overhang under 3 cm a side
//   FAIL  the cheek's foot or a newel's foot more than 3 cm over the ground under it (the area's own ground, and the
//         walkable ground there where it is within a metre of it)
//   FAIL  the head's newel through the building or the bank behind it: a level ray 5 cm over the newel's cap, from over
//         the coping toward the head, meets something (not the stair) before the newel's back
// Automated runtime only (SwiftShader). SERVE=1 node tests/stair1812c.mjs
import { launch, open, menu, checker } from './lib/boot.mjs';
import { C19 } from '../src/game/desert1812/crater.js';   // (CRATER-1912: the Desert School's cemetery steps are not built: the original's crater has none)
const MIN = C19 ? 4 : 5;
const { check, done } = checker();
const AREAS = ['zeelich', 'isle_mosquibee', 'isle_otringal', 'isle_knartas', 'desert'];
const pass = async (q) => {
  const { browser, page } = await launch({ width: 640, height: 360 });
  await open(page, '?nocine' + q); await menu(page, 'new');
  const r = await page.evaluate(async (AREAS) => {
    const G = game;
    for (let i = 0; i < 200 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); }
    for (const id of AREAS) G.regions.ensure(id, 'stair1812c');
    G.step(0.1);
    const THREE = await import('three'), m = await import('/src/game/stair1812.js'), PH = G.physics;
    const meshes = []; G.scene.traverse((o) => { if (o.isMesh && !o.isSkinnedMesh && o.visible !== false) meshes.push(o); });
    const ray = new THREE.Raycaster(); ray.camera = G.camera;
    const out = [];
    for (const f of m.STAIRS1812) {
      if (!f.cheek) continue;
      const o = { island: f.island, x: +f.x.toFixed(1), z: +f.z.toFixed(1), c: !!f.c1812c };
      const c = f.c1812c;
      if (c) {
        o.cw = c.cw; o.capW = c.capW; o.over = c.over;
        let worst = -Infinity, at = null;
        for (const [x, z, yb, g] of c.feet) {
          let e = yb - g;
          const p = PH.groundAt(x, z, g + 0.3); if (Number.isFinite(p) && Math.abs(p - g) < 1) e = Math.max(e, yb - p);
          if (e > worst) { worst = e; at = [+x.toFixed(2), +z.toFixed(2)]; }
        }
        o.foot = +worst.toFixed(3); o.footAt = at; o.nFeet = c.feet.length;
        o.heads = c.heads.map((h) => {
          const [fx, fz] = h.from, [bx, bz] = h.back, d = Math.hypot(bx - fx, bz - fz);
          ray.set(new THREE.Vector3(fx, h.top + 0.05, fz), new THREE.Vector3(bx - fx, 0, bz - fz).normalize()); ray.far = d + 0.6;
          const hit = ray.intersectObjects(meshes, false)[0];
          return { back: +d.toFixed(2), hit: hit ? +hit.distance.toFixed(2) : null };
        });
      }
      out.push(o);
    }
    return out;
  }, AREAS);
  await browser.close();
  return r;
};
const now = await pass('');
console.log('DEFAULT', JSON.stringify(now));
check(`cheek flights found: ${now.length} (at least ${MIN}${C19 ? ': CRATER-1912, no cemetery steps' : ''})`, now.length >= MIN);
check(`by default every cheek flight has STAIR-1812c's cheeks: ${now.filter((f) => !f.c).map((f) => f.island + '@' + f.x).join(' ') || 'all'}`, now.every((f) => f.c));
for (const f of now.filter((f) => f.c)) {
  const n = `${f.island}@${f.x},${f.z}`;
  check(`${n}: the coping ${f.capW.toFixed(3)} m over a ${f.cw.toFixed(2)} m cheek, ${(f.over * 100).toFixed(1)} cm over each side`, f.capW > f.cw + 0.06 && f.over >= 0.03);
  check(`${n}: the cheek's and newels' feet at most 3 cm over the ground (worst ${(f.foot * 100).toFixed(1)} cm at ${f.footAt}, ${f.nFeet} points)`, f.foot <= 0.03);
  for (const h of f.heads) check(`${n}: the head's newel clear of the building or bank behind it (its back ${h.back} m along the ray, first hit ${h.hit ?? 'none'})`, h.hit === null || h.hit >= h.back - 0.02);
}
const old = await pass('&stair1812c=old');
console.log('OLD', JSON.stringify(old));
check(`?stair1812c=old: the same ${old.length} cheek flights, none with STAIR-1812c's cheeks`, old.length === now.length && old.every((f) => !f.c));
done();
