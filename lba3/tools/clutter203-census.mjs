// P203 CLUTTER-203: the census of what stands outdoors in the seven areas of the clutter pass (docs/lba-maturity/CLUTTER-203.md).
// Automated runtime only (SwiftShader, headless Chromium). The game's own recorder for placed pieces (tests/lib/placerec.js,
// placeout.js, placecollect.js: PLACE-1/PLACE-2) names each outdoor piece by its builder; this tool keeps the pieces whose
// middle is inside one of the areas' boxes (clutter203.js AREAS203), with every collider there, and writes one JSON.
//   SERVE=1 node tools/clutter203-census.mjs <out.json> [query]     e.g. query 'clutter203=1' for the after census
import { launch, open, menu } from '../tests/lib/boot.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = fileURLToPath(new URL('../', import.meta.url));
const lib = (f) => path.join(ROOT, 'tests/lib', f);
const [out, query = ''] = process.argv.slice(2);
const { browser, page } = await launch({ width: 960, height: 540 });
page.setDefaultTimeout(0);
await page.addInitScript({ path: lib('placerec.js') });
// (three's module hands itself to the recorder as it loads, as tests/place-scan.mjs does; read from this checkout)
await page.route('**/vendor/three/build/three.module.min.js', (route) => {
  const body = fs.readFileSync(path.join(ROOT, 'vendor/three/build/three.module.min.js'), 'utf8');
  return route.fulfill({ status: 200, contentType: 'text/javascript', body: body + "\nimport * as __PLACE_T from './three.module.min.js'; globalThis.__PLACE_REC?.three?.(__PLACE_T);\n" });
});
await open(page, '?nocine' + (query ? '&' + query : ''));
await menu(page, 'new');
await page.addScriptTag({ path: lib('placecollect.js') });
await page.addScriptTag({ path: lib('placeout.js') });
const data = await page.evaluate(async () => {
  const G = game; await PLACE.init();
  const { AREAS203, CL203, inArea203 } = await import('./src/game/clutter203.js');
  for (let i = 0; i < 200 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); }
  for (const id of ['desert', 'zeelich', 'ballastra']) G.regions.ensure(id, 'test');
  G.step(0.1);
  const ids = ['citadel', 'desert', 'zeelich', 'ballastra'];
  const D = PLACE.collect(ids), O = await PLACE.collectOut(ids);
  const W = G.world, res = { on: CL203.on, areas: {}, cityDress: { items: W.cityDress?.items, skipped: W.cityDress?.skipped }, leftOut: W.clutter203 || [], cols: G.physics.colliders.length };
  for (const A of AREAS203) {
    const R = A.region === 'citadel' ? { x: 0, z: 0 } : G.rooms[A.region].group.position;
    const cx = R.x, cz = R.z;
    const inA = (x, z) => inArea203(A, x - cx, z - cz);
    const pieces = (O[A.region]?.pieces || []).filter((p) => inA(p.mid[0], p.mid[1]) && !p.veg).map((p) => ({ name: p.name, maker: p.maker, at: [+(p.mid[0] - cx).toFixed(2), +(p.mid[1] - cz).toFixed(2)], y: [p.y0, p.y1], inst: p.inst ? 1 : 0 }));
    const kit = (D[A.region]?.frames || []).filter((f) => f.p === -1 && inA(f.mid[0], f.mid[1])).map((f) => ({ name: (/P\.(\w+)/.exec(f.src) || /(\w+)\(/.exec(f.src) || [0, f.src.slice(0, 40)])[1], at: [+(f.mid[0] - cx).toFixed(2), +(f.mid[1] - cz).toFixed(2)] }));
    const cols = G.physics.colliders.filter((c) => c.enabled !== false && inA(c.x, c.z)).map((c) => ({ t: c.type, at: [+(c.x - cx).toFixed(2), +(c.z - cz).toFixed(2)], s: c.type === 'box' ? [+c.hw.toFixed(2), +c.hd.toFixed(2)] : [+c.r.toFixed(2)], top: +c.top.toFixed(2), st: !!c.seeThrough, ns: !!c.noStand, bl: !!c.block }));
    res.areas[A.id] = { region: A.region, box: A.box, pieces, kit, cols };
  }
  return res;
});
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify(data, null, 1));
for (const [id, A] of Object.entries(data.areas)) {
  const by = {}; for (const p of [...A.pieces, ...A.kit]) by[p.name] = (by[p.name] || 0) + 1;
  console.log(id, 'pieces', A.pieces.length + A.kit.length, 'colliders', A.cols.length, JSON.stringify(by));
}
await browser.close();
