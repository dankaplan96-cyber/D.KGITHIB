// TEX-1712 (src/engine/tex1712.js; the owner's photo of Twinsen's front door, 17.12: the rubble on the narrow pier, the
// quoins and the door's step squashed). Short. The page-side sweep (tests/lib/texsweep.js) measures every static,
// textured, tiled face of an area in metres per repeat of its texture along U and V, and counts the STRETCHED ones: U and
// V more than 1.5x apart (or collapsed to a line), or a repeat more than 2x off the same texture's faces in its 8 m cell.
// Two boots, each a fresh profile and a new game: ?tex1712=old (today's look) and the default. For each area: built,
// entered (what its story puts in it on the way in), swept. Printed per area: faces, stretched before -> after.
//   1. the default leaves the stretched faces near 0: at most 1 % of the faces, and at most a twentieth of the old count
//   2. ?tex1712=old gives the old count (BASE below, recorded 18.12 on ccr-c1c2c4b9-dep6ed + TEX-1712; within 3 %)
//   3. the same textured triangles in both (only the uv numbers change: none added or lost; a face whose UVs were one
//      point — a flat colour — and is now mapped like the rest of its piece is measured after, not before), the same number of meshes in the
//      scene (no draw added), and the characters' UVs (skinned meshes and what hangs on their bones: Twinsen, his hair,
//      the people) byte for byte the same
// AREAS: a spread of the game's areas (Citadel and its rooms, chapters 1-4's, the desert, the temple, the Hamalayi,
// Principal Island, Ballastra, two isles). ALL=1: every area (?allregions; slower, no baseline check).
// SERVE=1 answers this checkout. Automated runtime only (SwiftShader).
import { launch, open, menu, checker } from './lib/boot.mjs';
import { fileURLToPath } from 'node:url';
const { check, done } = checker({ info: 'always' });
const SWEEP = fileURLToPath(new URL('./lib/texsweep.js', import.meta.url));
const ALL = !!process.env.ALL;
const AREAS = ['citadel', 'house', 'well', 'pumproom', 'tavern', 'sewer', 'zeelich', 'lighttop', 'c3shaft', 'desert', 'butemple', 'hamalayi', 'p68', 'bl_arches', 'isle_celebration', 'isle_otringal'];
const BASE = 156690;   // (the old count over AREAS, 18.12)

async function sweep(query) {
  const { browser, page } = await launch();
  await open(page, '?nocine' + (ALL ? '&allregions' : '') + query);
  await menu(page, 'new');
  await page.addScriptTag({ path: SWEEP });
  const res = await page.evaluate(async ({ AREAS, ALL }) => {
    await TX.init();
    const G = game, ids = ALL ? TX.areas() : AREAS, out = {};
    for (const id of ids) {
      if (id !== 'citadel') { G.regions.ensure(id, 'test'); G.enterRoom(id, null, true); for (let i = 0; i < 4; i++) G.step(0.05); }
      const r = TX.sweepArea(id, { top: 2 });
      out[id] = r && { tris: r.tris, faces: r.faces, stretched: r.stretched, aniso: r.aniso, outlier: r.outlier, instanced: r.instanced, top: r.top.map((t) => `${t.n} ${t.tex} ${t.mu}x${t.mv} m (cell ${t.med}) ${t.where.slice(0, 60)}`) };
    }
    // the characters' UVs (skinned, or on a bone), and the meshes in the scene
    let h = 0, n = 0, meshes = 0;
    const onBone = (o) => { for (let p = o; p; p = p.parent) if (p.isBone || p.isSkinnedMesh) return true; return false; };
    G.scene.traverse((o) => { if (!o.isMesh) return; meshes++; if (!onBone(o)) return; const uv = o.geometry?.attributes?.uv; if (!uv) return; n++; const a = uv.array; for (let i = 0; i < a.length; i++) h = (Math.imul(h, 31) + Math.round(a[i] * 1e5)) | 0; });
    const L = (await import('./src/engine/tex1712.js')).TEX1712.log;
    return { out, chars: { meshes: n, hash: h }, meshes, passes: L.length, fixed: L.reduce((s, x) => s + x.fixedA + x.fixedB, 0), split: L.reduce((s, x) => s + x.split, 0), copies: L.reduce((s, x) => s + x.copies, 0), ms: L.reduce((s, x) => s + x.ms, 0) };
  }, { AREAS, ALL });
  await browser.close();
  return res;
}

const old = await sweep('&tex1712=old');
const now = await sweep('');
let o = 0, n = 0, f0 = 0, f1 = 0, t0 = 0, t1 = 0, inst = 0;
console.log('area                      faces   stretched old -> new');
for (const id of Object.keys(old.out)) {
  const a = old.out[id], b = now.out[id];
  if (!a || !b) { console.log(id.padEnd(22), 'not swept', !!a, !!b); continue; }
  o += a.stretched; n += b.stretched; f0 += a.faces; f1 += b.faces; t0 += a.tris; t1 += b.tris; inst += b.instanced;
  console.log(id.padEnd(22), String(b.faces).padStart(8), String(a.stretched).padStart(10), '->', String(b.stretched).padStart(6), b.stretched ? `  left: ${b.top.join(' | ')}` : '');
}
console.log(`TOTAL ${f1} faces, stretched ${o} -> ${n} (${n ? inst + ' of them instanced, left by design' : ''}); the pass: ${now.passes} areas, ${now.fixed} faces fixed, ${now.copies} shared geometries copied, ${now.split} corners split, ${now.ms} ms in all (this run's machine)`);
check('1. the default: stretched faces near 0 (<= 1 % of the faces, <= 1/20 of ?tex1712=old)', n <= f1 * 0.01 && n * 20 <= o, { old: o, now: n, faces: f1 });
if (!ALL) check('2. ?tex1712=old gives the old count (BASE, within 3 %)', BASE == null ? o > 0 : Math.abs(o - BASE) <= BASE * 0.03, { old: o, base: BASE });
check('3a. the same textured triangles both ways (only uv numbers change: none added or lost)', t0 === t1, { old: t0, now: t1, measured: [f0, f1] });
// (a mesh comes and goes with the scene's timing: ?tex1712=old against itself gave 8,209 and 8,210, 18.12; the pass adds
//  no mesh, so within 2)
check('3b. the same number of meshes in the scene (no draw added; within 2, the scene\'s own timing)', Math.abs(old.meshes - now.meshes) <= 2, { old: old.meshes, now: now.meshes });
check('3c. the characters\' UVs the same (Twinsen, his hair, the people)', old.chars.hash === now.chars.hash && old.chars.meshes === now.chars.meshes, { old: old.chars, now: now.chars });
done();
