// BREAKWATER-2012 (src/game/breakwater2012.js, desertd5.js put; docs/lba-maturity/DESERT-1812-D5.md "BREAKWATER-2012"):
// the breakwater's walk keeps HARBOURFLAT's flat slabs on its colliders; only its paving changes, from flagstones to
// large irregular stones, and its rubble takes the island's calm cliff stone. Short, chapter 4 (base-07-dig):
//   1  the slabs (one a collider, desertflat.js hfSlabs) drawn in the paving (`bwPaving`, its own canvas texture), none in
//      the flagstones' `stone`; the rubble in `bwRock` (the cliff texture over its colours); the paving's texture has no
//      straight joint: no row or column of the tile where the joints' dark runs more than a third of its length
//   2  his feet on it: at every point 0.3 m inside the colliders the drawn top within 3 cm of the collider's
//   3  by the keys: from the beach up the root, along the crest, round the corner to the green lighthouse's door (its
//      `lighthouse` read offered there), on the top all the way (2.64 m, the pad 2.88), and back to the beach
//   4  ?breakwater2012=old: HARBOURFLAT's flagstones (the slabs in `stone`, no `bwPaving`, no `bwRock`)
// SERVE=1 answers this checkout. Automated runtime only (headless Chromium).
import fs from 'node:fs';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
import { GREEN_LH } from '../src/game/desert1812/harbour.js';
const { check } = checker({ info: 'always' });
const save = JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/base-07-dig.save.json', import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;

// (mergedrop=old: which picture a merged piece wears is read from its vertices' layer, which MERGEDROP-2312 lets go of)
async function session(q) {
  const { browser, page } = await launch();
  const ev = (f, a) => page.evaluate(f, a);
  await open(page, '?nocine&mergedrop=old' + q); await ev((v) => localStorage.setItem('lba3_save_v1', v), save); await open(page, '?nocine&mergedrop=old' + q); await menu(page, 'continue');
  const m = await ev(async () => {
    P.settle(); await game.regions?.ensure?.('desert', 'test');
    const G = game, D = G.rooms.desert, o = D.group.position, THREE = await import('three'), T = (await import('./src/engine/textures.js')).textures();
    window.TT = {
      o, L: (x, z) => ({ x: o.x + x, z: o.z + z }),
      here: () => ({ room: G.room?.id, x: +(G.hero.pos.x - (G.room === D ? o.x : 0)).toFixed(2), y: +G.hero.pos.y.toFixed(2), z: +(G.hero.pos.z - (G.room === D ? o.z : 0)).toFixed(2) }),
      put: (x, z, a = 0) => { if (G.room !== D) G.enterRoom('desert', { ...TT.L(x, z), a }, true); const h = G.hero, p = TT.L(x, z); h.pos.set(p.x, G.physics.groundAt(p.x, p.z, 40), p.z); h.angle = a; h.vy = 0; h.onGround = true; P.settle(); },
      clear: () => { const h = G.hero; return +G.physics.overlapAt(h.pos.x, h.pos.z, h.pos.y, h.radius || 0.4).toFixed(3); },
    };
    // the materials of the room's meshes, and the breakwater's slabs (a ray down at each collider's middle: what is drawn there)
    const meshes = []; D.group.traverse((q) => { if (q.isMesh && q.visible !== false) meshes.push(q); });
    const mats = new Set(meshes.map((q) => q.material?.name).filter(Boolean));
    const bws = (D.d5?.solids || []).filter((s) => /^bw/.test(s.piece)), ray = new THREE.Raycaster(), down = new THREE.Vector3(0, -1, 0);
    // (the draw batches fold the pieces' textures into texture arrays, texarray.js: a merged piece's texture is its
    //  array's key and its vertices' layer)
    const TA = await import('./src/engine/texarray.js'), BW = await import('./src/game/breakwater2012.js');
    const isTex = (h, t) => { const M = h.object.material, L = h.object.geometry.attributes.layer;
      if (M?.userData?.arr && L) return M.userData.arr === TA.keyOf(t) && L.getX(h.face.a) === TA.layerOf(t);
      return M?.map === t; };
    const at = bws.map((q) => { const c = Math.cos(q.rot || 0), s = Math.sin(q.rot || 0), u = q.hw * 0.5;   // (half way to its edge: clear of a lighthouse on its middle)
      ray.set(new THREE.Vector3(o.x + q.x + u * c, q.top + 0.5, o.z + q.z - u * s), down); ray.far = 1.0; const h = ray.intersectObjects(meshes, false)[0];
      return !h ? 'none' : isTex(h, BW.bwPaving().map) ? 'paving' : isTex(h, T.stone) ? 'stone' : 'other ' + (h.object.material?.name || ''); });
    // 2 the drawn top on the colliders' tops, 0.3 m inside them (the higher where two overlap)
    let n = 0, off = 0, worst = 0, wat = null;
    for (const q of bws) { const c = Math.cos(q.rot || 0), s = Math.sin(q.rot || 0);
      for (let u = -q.hw + 0.3; u <= q.hw - 0.3 + 1e-6; u += 0.5) for (let v = -q.hd + 0.3; v <= q.hd - 0.3 + 1e-6; v += 0.5) {
        const x = q.x + u * c + v * s, z = q.z - u * s + v * c;
        ray.set(new THREE.Vector3(o.x + x, q.top + 0.6, o.z + z), down); ray.far = 1.6; const h = ray.intersectObjects(meshes, false)[0];
        const top = Math.max(...bws.filter((b) => { const dx = x - b.x, dz = z - b.z, cb = Math.cos(b.rot || 0), sb = Math.sin(b.rot || 0); return Math.abs(dx * cb - dz * sb) <= b.hw + 1e-3 && Math.abs(dx * sb + dz * cb) <= b.hd + 1e-3; }).map((b) => b.top));
        if (!h) { off++; continue; } const dy = h.point.y - top; if (dy > 0.3) continue;   // (the lighthouse standing on it)
        n++; if (Math.abs(dy) > 0.03) off++; if (Math.abs(dy) > Math.abs(worst)) { worst = dy; wat = [+x.toFixed(1), +z.toFixed(1)]; } } }
    // 1 the paving's texture: the longest straight run of joint (dark) pixels along any row or column of the tile
    let straight = null;
    const pv = meshes.find((q) => q.material?.name === 'bwPaving')?.material.map?.image;
    if (pv) { const N = pv.width, d = pv.getContext('2d').getImageData(0, 0, N, N).data, dark = (i) => d[i * 4] + d[i * 4 + 1] + d[i * 4 + 2] < 3 * 140;
      let best = 0; for (let k = 0; k < N; k++) { let rr = 0, rc = 0; for (let t = 0; t < 2 * N; t++) { rr = dark(k * N + (t % N)) ? rr + 1 : 0; rc = dark((t % N) * N + k) ? rc + 1 : 0; best = Math.max(best, rr, rc); } }
      straight = +(Math.min(best, N) / N).toFixed(3); }
    return { mats: [...mats].filter((x) => /^bw/.test(x)), slabs: at, n, off, worst: +worst.toFixed(3), wat, straight };
  });
  return { browser, page, ev, m };
}

// ---------------------------------------------------------------- the new paving
let S = await session('');
const m = S.m, count = (k) => m.slabs.filter((s) => s === k).length;
check('1 the breakwater\'s slabs paved in large irregular stones (bwPaving), none in the flagstones; its rubble in bwRock', m.slabs.length >= 10 && count('paving') === m.slabs.length && m.mats.includes('bwRock'), { slabs: m.slabs, mats: m.mats });
check('1 the paving has no straight joint (the longest dark run along a row or column of the tile under a third of it)', m.straight != null && m.straight < 0.34, { straight: m.straight });
check('2 his feet on it: the drawn top within 3 cm of the colliders\' tops at every point 0.3 m inside them', m.n > 100 && m.off === 0, { n: m.n, off: m.off, worst: m.worst, at: m.wat });
const door = [GREEN_LH.x + Math.sin(GREEN_LH.ry) * 2.35, GREEN_LH.z + Math.cos(GREEN_LH.ry) * 2.35];
const r = await S.ev(async (door) => {
  const G = game, o = {}, ys = [];
  const walk = (pts, crest) => { for (const [x, z] of pts) { const w = TT.L(x, z), q = P.go(w.x, w.z, { tol: 0.6, maxT: 40 }); const h = TT.here(); if (crest) ys.push([x, z, h.y]); if (q.r !== 'arrived') return { r: q.r, at: h, to: [x, z] }; } P.settle(); return { r: 'arrived', at: TT.here() }; };
  TT.put(-86.0, -6.0, Math.PI);
  o.root = walk([[-87.0, -10.5], [-88.0, -15.4]], false);
  o.there = walk([[-94, -16.0], [-100, -16.6], [-106, -17.2], [-111, -17.8], [-116.0, -19.6], [-118.3, -22.5], [-118.1, -26.0], door], true);
  o.clear = TT.clear();
  const L = TT.L(door[0], door[1]); P.face(TT.o.x - 117.7, TT.o.z - 31.6);
  const it = G.findInteractable(); o.it = it && { kind: it.kind, id: it.id || it.point?.id || it.read?.id };
  o.back = walk([[-118.1, -26.0], [-118.3, -22.5], [-116.0, -19.6], [-111, -17.8], [-100, -16.6], [-88.0, -15.4]], true);
  o.beach = walk([[-87.0, -10.5], [-86.0, -6.0]], false); o.end = TT.here();
  o.ys = ys; return o; }, door);
const lowHigh = r.ys.filter(([, , y]) => Math.abs(y - 2.64) > 0.1 && Math.abs(y - 2.88) > 0.1);
check('3 by the keys from the beach up the root, along the crest and round the corner to the green lighthouse\'s door, on its top, clear', r.root.r === 'arrived' && r.there.r === 'arrived' && r.clear < 0.03 && lowHigh.length === 0, { root: r.root, there: r.there, clear: r.clear, off: lowHigh });
check('3 at the door: the lighthouse offered', !!r.it, { it: r.it });
check('3 and back along the crest to the beach', r.back.r === 'arrived' && r.beach.r === 'arrived' && r.end.y < 2.0, { back: r.back, beach: r.beach, end: r.end });
await S.browser.close();

// ---------------------------------------------------------------- 4 ?breakwater2012=old
// (DESERTSEAM-2112's rock under Bald Mountain's slab wears the same bwRock: off here, so that only the breakwater's counts)
S = await session('&breakwater2012=old&desertseam2112=old-ledge');
const o = S.m, oc = (k) => o.slabs.filter((s) => s === k).length;
check('4 ?breakwater2012=old: HARBOURFLAT\'s flagstones (the slabs in `stone`, no bwPaving, no bwRock), its feet as before', oc('stone') === o.slabs.length && !o.mats.length && o.off === 0, { slabs: o.slabs, mats: o.mats, off: o.off });
await S.browser.close();
done();
