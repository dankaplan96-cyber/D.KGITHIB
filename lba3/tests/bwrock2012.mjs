// BWROCK-2012 (src/game/breakwater2012.js bwRevetment, desertd5.js; docs/lba-maturity/BWROCK-2012.md): the breakwater's
// sides a rock revetment, not sand. Short, chapter 4 (base-07-dig), the new build and ?bwrock2012=old:
//   1  the sides are rock: down at points across both sides (the arm's south side to the root's ramp and its north side,
//      the leg's west and east sides, the corner, round the green lighthouse's pad and the arm's east end), from 0.15 m
//      past the slabs' edge out to where the ground goes under the sea, what is drawn first is the revetment (the
//      breakwater's batch, the cliff texture), never the ground's sand; ?bwrock2012=old: the sand there, as before
//   2  the crest and the walk unchanged: the breakwater's colliders the same boxes, and the walked ground (physics
//      groundAt) the same at every point of the crest and both sides, new and old
//   3  the revetment is in the rubble's material (no new material): the breakwater's draws the same, new and old, from
//      one fixed camera (renderer.info, every pass of one render)
// SERVE=1 answers this checkout. Automated runtime only (headless Chromium).
import fs from 'node:fs';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
import { BREAKWATER } from '../src/game/desert1812/harbour.js';
const { check } = checker({ info: 'always' });
const save = JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/base-07-dig.save.json', import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;

// the sample points (room-local): [x, z, side]: along each side, at 0.15 m steps from the slabs' edge outward
const { pivot: [px, pz], phi: f } = BREAKWATER, c = Math.cos(f), s = Math.sin(f);
const B = [px + 5 * c, pz + 5 * s], A = [px + 5 * s, pz - 5 * c], K = [px + 5 * c + 5 * s, pz + 5 * s - 5 * c];
const LINES = [];   // [ox, oz, nx, nz, d0 (the slabs' edge + 0.15), side]
for (const t of [1, 4, 7, 10, 13, 15.5]) LINES.push([B[0] + c * t, B[1] + s * t, -s, c, 2.4, 'arm south']);
for (const t of [1, 4, 7, 10, 13, 16, 19, 22, 25, 27]) LINES.push([B[0] + c * t, B[1] + s * t, s, -c, 2.4, 'arm north']);
for (const q of [1, 3, 5, 7]) { LINES.push([A[0] + s * q, A[1] - c * q, -c, -s, 2.4, 'leg west']); LINES.push([A[0] + s * q, A[1] - c * q, c, s, 2.4, 'leg east']); }
for (const k of [0.2, 0.5, 0.8]) { const th = Math.atan2(c, -s) + k * Math.PI / 2; LINES.push([K[0] + 5 * Math.cos(th), K[1] + 5 * Math.sin(th), Math.cos(th), Math.sin(th), 2.4, 'corner outer']); }
for (const k of [0.1, 0.5, 0.9]) { const th = Math.atan2(-c, s) + (k - 0.5) * Math.PI; LINES.push([A[0] + s * 7.9, A[1] - c * 7.9, Math.cos(th), Math.sin(th), 2.35 / Math.max(Math.abs(Math.cos((k - 0.5) * Math.PI)), Math.abs(Math.sin((k - 0.5) * Math.PI))), 'pad']); }
for (const k of [0.3, 0.7]) { const th = Math.atan2(-c, s) + k * Math.PI / 2; LINES.push([B[0] + c * 27.7, B[1] + s * 27.7, Math.cos(th), Math.sin(th), 2.45 / Math.max(Math.abs(Math.cos(k * Math.PI / 2)), Math.abs(Math.sin(k * Math.PI / 2))), 'arm end']); }

// (mergedrop=old: which picture a merged piece wears is read from its vertices' layer, which MERGEDROP-2312 lets go of)
async function session(q) {
  const { browser, page } = await launch();
  const ev = (fn, a) => page.evaluate(fn, a);
  await open(page, '?nocine&mergedrop=old' + q); await ev((v) => localStorage.setItem('lba3_save_v1', v), save); await open(page, '?nocine&mergedrop=old' + q); await menu(page, 'continue');
  const m = await ev(async ({ LINES, B, c, s }) => {
    P.settle(); await game.regions?.ensure?.('desert', 'test');
    const G = game, D = G.rooms.desert, o = D.group.position, THREE = await import('three'), T = (await import('./src/engine/textures.js')).textures();
    const TA = await import('./src/engine/texarray.js'), BW = await import('./src/game/breakwater2012.js');
    const meshes = []; D.group.traverse((q) => { if (q.isMesh && q.visible !== false && !/water|sea/i.test((q.name || '') + ' ' + (q.material?.name || ''))) meshes.push(q); });
    const isTex = (h, t) => { const M = h.object.material, L = h.object.geometry.attributes.layer;
      if (M?.userData?.arr && L) return M.userData.arr === TA.keyOf(t) && L.getX(h.face.a) === TA.layerOf(t);
      return M?.map === t; };
    const ray = new THREE.Raycaster(), down = new THREE.Vector3(0, -1, 0), H = (x, z) => D.H(o.x + x, o.z + z), PG = (x, z) => G.physics.groundAt(o.x + x, o.z + z, 40);
    // 1 down at each point from the slabs' edge out to where the ground goes under the sea (-0.2)
    const per = {}, sand = [], ground = [];
    for (const [ox, oz, nx, nz, d0, side] of LINES) {
      per[side] ??= { n: 0, rock: 0, sand: 0, other: 0 };
      for (let d = d0; d < d0 + 9; d += 0.15) {
        const x = ox + nx * d, z = oz + nz * d, g = H(x, z);
        if (g < -0.2) break;
        ray.set(new THREE.Vector3(o.x + x, 6, o.z + z), down); ray.far = 9; const h = ray.intersectObjects(meshes, false)[0];
        const k = !h ? 'other' : h.object === D.terrain?.mesh || h.object.name === 'terrain' ? 'sand' : isTex(h, T.cliff) ? 'rock' : 'other';
        per[side].n++; per[side][k]++; if (k === 'sand' && sand.length < 8) sand.push([+x.toFixed(2), +z.toFixed(2), side, +g.toFixed(2)]);
      }
    }
    // 2 the walked ground at the crest and both sides (every 0.5 m across, every 2 m along), the colliders
    for (let t = 0.5; t < 30; t += 2) for (let u = -6; u <= 6; u += 0.5) { const x = B[0] + c * t - s * u, z = B[1] + s * t + c * u; ground.push(+PG(x, z).toFixed(4)); }
    const solids = (D.d5?.solids || []).filter((q) => /^bw/.test(q.piece)).map((q) => [q.x, q.z, q.hw, q.hd, q.rot, q.top].map((v) => +(+v).toFixed(4)));
    // 3 the draws of one frame from a fixed camera over the lagoon (every pass)
    const cam = G.camera, upd = G.camRig.update; G.camRig.update = () => {};
    cam.position.set(o.x - 93, 11, o.z - 34); cam.lookAt(o.x - 121, 1.5, o.z - 11); cam.updateMatrixWorld();
    G.renderer.render(); G.renderer.render();
    const I = G.renderer.renderer.info, auto = I.autoReset; I.autoReset = false; I.reset(); G.renderer.render();
    const draws = { calls: I.render.calls, tris: I.render.triangles }; I.autoReset = auto; G.camRig.update = upd;
    return { per, sand, ground, solids, draws, on: BW.BWROCK, tris: BW.BWR.tris, rays: BW.BWR.rays };
  }, { LINES, B, c, s });
  await browser.close();
  return m;
}

const N = await session('');
const O = await session('&bwrock2012=old');
const sum = (M, k) => Object.values(M.per).reduce((a, p) => a + p[k], 0);
console.log('NEW', JSON.stringify({ per: N.per, revetment: { rays: N.rays, tris: N.tris }, draws: N.draws }));
console.log('OLD', JSON.stringify({ per: O.per, draws: O.draws }));
check('1 the sides are rock: every point from the slabs\' edge to the water drawn in the revetment (cliff), none in the ground\'s sand',
  N.on && N.tris > 1000 && sum(N, 'n') > 150 && sum(N, 'sand') === 0 && sum(N, 'rock') >= sum(N, 'n') - 3 && Object.values(N.per).every((p) => p.rock > 0),
  { n: sum(N, 'n'), rock: sum(N, 'rock'), sand: sum(N, 'sand'), other: sum(N, 'other'), sandAt: N.sand });
check('1 ?bwrock2012=old: no revetment, the sand slopes as before', !O.on && sum(O, 'sand') > sum(O, 'n') * 0.5, { n: sum(O, 'n'), sand: sum(O, 'sand'), rock: sum(O, 'rock') });
const dg = N.ground.reduce((m, v, i) => Math.max(m, Math.abs(v - O.ground[i])), 0);
check('2 the crest\'s colliders the same boxes, new and old', N.solids.length >= 10 && JSON.stringify(N.solids) === JSON.stringify(O.solids), { n: N.solids.length });
check('2 the walked ground the same on the crest and both sides (physics groundAt, ' + N.ground.length + ' points)', N.ground.length === O.ground.length && dg === 0, { maxDiff: dg });
check('3 no new draw: the frame\'s draw calls from the lagoon camera the same, new and old', N.draws.calls <= O.draws.calls, { new: N.draws, old: O.draws });
await done();
