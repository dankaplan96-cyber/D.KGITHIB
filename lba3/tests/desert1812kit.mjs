// DESERT-1812 kit (assets/poly/desert1812kit.json, tools/blender/desert1812kit_poly.py; docs/lba-maturity/DESERT-1812-KIT.md):
// the missing originals and the village lamps, nothing placed. Short:
//   1  the export: every piece the doc lists, each under its triangle budget (1,500; 4,000 for the biggest), its bounds
//      inside the packing, box colliders with a size wherever it can be walked into, its named spots
//   2  read by the game's own kit reader (kitpack.js) in the page: each piece builds; the lamps' glass is its own mesh on a
//      glowing material named userData.lamp315 (lightlamps.js lights it by the hour); no other piece has glass
// SERVE=1 answers this checkout.
import fs from 'node:fs';
import { launch, open, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const D = JSON.parse(fs.readFileSync(new URL('../assets/poly/desert1812kit.json', import.meta.url), 'utf8'));

// ---------------------------------------------------------------- 1 the export
const SPOTS = {
  bwRun: ['a', 'b', 'anchor'], bwCorner: ['a', 'b', 'anchor'], bwEnd: ['a', 'tower', 'anchor'],
  lighthouseGreen: ['door', 'lamp', 'top'], lighthouseRed: ['door', 'lamp', 'top'], quayCone: ['top'],
  harbourBoat: ['board', 'helm', 'bow', 'lamp', 'top'], cargoCrane: ['hook', 'cab', 'top'], harbourPallet: ['top'],
  graniteHouse: ['door', 'doorFace', 'lantern', 'sign', 'gate', 'top'], streetLampDouble: ['lampW', 'lampE', 'top'], latticePanel: ['anchor'], latticePillar: ['top'], dryingRack: [],
  doorLantern: ['mount', 'lamp'], lanternPost: ['lamp', 'top'],
  hornedStatue: ['top'], cryptGate: ['way', 'pillarW', 'pillarE', 'top'], cryptGateOld: ['way', 'pillarW', 'pillarE', 'top'], deadRedTree: ['top'], stoneTub: ['water', 'standS', 'standN'], wireRun: ['postW', 'postE'], warnSign: ['face'],
  balRun: ['a', 'b'], balCorner: ['runW', 'runS'], balPost: ['top'], billboard: ['face'], torchGate: ['lampW', 'lampE', 'way'],
};
const BIG = new Set(['harbourBoat', 'cargoCrane', 'graniteHouse', 'bwEnd', 'bwCorner']);
const GLASSED = ['doorLantern', 'lanternPost', 'streetLampDouble', 'lighthouseGreen', 'lighthouseRed', 'torchGate', 'harbourBoat'];
const NO_COLLIDER = new Set(['doorLantern']);   // (on a wall 2 m up: nothing walks into it)
const names = Object.keys(D.pieces);
const missing = Object.keys(SPOTS).filter((n) => !D.pieces[n]), extra = names.filter((n) => !SPOTS[n]);
check('1 the kit has the 28 pieces the doc lists, no others (no saucer: the game shuttle; no crate: the desert oldCrate; cryptGateOld: CRYPTGATE-1912\'s ?cryptgate=old)', !missing.length && !extra.length && names.length === 28, { n: names.length, missing, extra });
const over = names.filter((n) => D.pieces[n].tris > (BIG.has(n) ? 4000 : 1500) || !(D.pieces[n].tris > 0)).map((n) => [n, D.pieces[n].tris]);
check('1 every piece under its budget (1,500 triangles; 4,000 for the biggest)', !over.length, { over, total: names.reduce((s, n) => s + D.pieces[n].tris, 0), max: Math.max(...names.map((n) => D.pieces[n].tris)) });
const outB = names.filter((n) => D.pieces[n].bounds.some((v) => Math.abs(v) > 16.3));
check('1 every piece inside the packing (+-16.3 m)', !outB.length, outB);
const badCol = names.filter((n) => {
  const C = D.pieces[n].colliders || [];
  if (!C.length) return !NO_COLLIDER.has(n);
  return C.some((c) => c.type !== 'box' || !(c.w > 0 && c.h > 0 && c.d > 0));
});
check('1 box colliders with a size on every piece that can be walked into', !badCol.length, { badCol, colliders: names.reduce((s, n) => s + (D.pieces[n].colliders || []).length, 0) });
const tread = ['bwRun', 'bwCorner', 'bwEnd', 'harbourBoat'].filter((n) => !D.pieces[n].colliders.some((c) => c.tread));
check('1 the breakwater\'s pieces and the boat\'s deck are walkable (tread)', !tread.length, tread);
const noSpot = names.flatMap((n) => SPOTS[n].filter((s) => !(D.pieces[n].spots && D.pieces[n].spots[s] && D.pieces[n].spots[s].p.length === 3)).map((s) => n + '.' + s));
check('1 the named spots (door, sign, top, anchor, lamp ...) on each piece', !noSpot.length, noSpot);
// (the breakwater's open ends share one section: a run's ends 6 m apart, the corner's two 5 m from its origin, the end's
//  tower pad 7.9 m on)
const sp = (n, s) => D.pieces[n].spots[s].p;
const geo = { run: sp('bwRun', 'b')[0] - sp('bwRun', 'a')[0], corner: [sp('bwCorner', 'a'), sp('bwCorner', 'b')], tower: sp('bwEnd', 'tower')[0] - sp('bwEnd', 'a')[0] };
check('1 the breakwater\'s modules meet: a run 6 m, the corner\'s ends at (-5, 0) and (0, -5), the tower 7.9 m from the end\'s open end', Math.abs(geo.run - 6) < 1e-6 && geo.corner[0][0] === -5 && geo.corner[1][2] === -5 && Math.abs(geo.tower - 7.9) < 1e-6, geo);

// ---------------------------------------------------------------- 2 read by the game's kit reader
const { browser, page } = await launch();
await open(page, '?nocine');
const r = await page.evaluate(async (GLASSED) => {
  const { makeKit } = await import('/src/game/kitpack.js');
  const kit = makeKit('assets/poly/desert1812kit.json', 'desert1812kit');
  const d = await kit.load();
  const out = { built: [], failed: [], glass: {}, strayGlass: [] };
  for (const n of Object.keys(d.pieces)) {
    const g = kit.piece(n);
    if (!g || !g.children.length || !g.children.every((m) => m.geometry && m.geometry.attributes.position.count > 0)) { out.failed.push(n); continue; }
    out.built.push(n);
    const gl = g.children.filter((m) => /\.glass$/.test(m.name));
    if (GLASSED.includes(n)) out.glass[n] = gl.map((m) => ({ lamp315: m.material.userData.lamp315 === true, emissive: m.material.emissive.getHexString(), ei: m.material.emissiveIntensity, vc: m.material.vertexColors }));
    else if (gl.length) out.strayGlass.push(n);
    if (!g.userData.colliders || !g.userData.spots) out.failed.push(n + ' (userData)');
  }
  return out;
}, GLASSED);
check('2 every piece builds through kitpack.js (meshes, colliders and spots in userData)', r.built.length === 28 && !r.failed.length, { built: r.built.length, failed: r.failed });
const badGlass = GLASSED.filter((n) => !(r.glass[n] && r.glass[n].length === 1 && r.glass[n][0].lamp315 && r.glass[n][0].ei > 0 && r.glass[n][0].emissive !== '000000'));
check('2 the lamps\' glass (lanterns, street lamps, lighthouses, torches, the boat\'s masthead) on its own glowing material, userData.lamp315', !badGlass.length && !r.strayGlass.length, { badGlass, stray: r.strayGlass, doorLantern: r.glass.doorLantern, lanternPost: r.glass.lanternPost });
await browser.close();
done();
