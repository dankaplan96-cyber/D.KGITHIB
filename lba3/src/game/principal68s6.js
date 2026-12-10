// #68 stage 6 (docs/lba-maturity/PRINCIPAL-68.md "Stage 6"): the island made ready to be on by default: its cost brought
// to Citadel's square's, its finish against Citadel's. `&p68s6=old` leaves the island as stage 5 built it.
export const P68S6 = (() => { try { const q = new URLSearchParams(globalThis.location?.search || ''); return !['p68s1', 'p68s2', 'p68s3', 'p68s4', 'p68s5', 'p68s6'].some((k) => q.get(k) === 'old'); } catch { return false; } })();
// the merge's cell (m): smaller cells cull more of what is out of view (fewer triangles a view) at more draws a wide view
export const CELL6 = (() => { try { const v = +new URLSearchParams(globalThis.location?.search || '').get('p68cell'); return v > 20 ? v : 64; } catch { return 64; } })();
export const LIGHT6 = (() => { try { const v = new URLSearchParams(globalThis.location?.search || '').get('p68light'); return v === 'old' ? 0 : (+v > 20 ? +v : 256); } catch { return 256; } })();   // (the textured parts' merge cell, principal68s1.js)

// ---------------------------------------------------------------- stage 6's finish (principal68s3.js more / people)
//   houses   the nine houses of stage 5 stood on bare lawn: a stepping-stone path out from each door, a low hedge or a
//            fenced kitchen garden beside it
//   coast    the beaches were bare sand: driftwood, seaweed at the tide line, clumps of dune grass, net racks built here
//            (poles, lines and a hung net) in place of the kit's flat panel
//   harbour  life on the ferry's way in: channel buoys south of the pier and three small boats at anchor, all bobbing
import * as THREE from 'three';
import { cached, pm } from './kit.js';
import { grassClumpGeometry } from './vegetation.js';
import { mergeStatic } from '../engine/merge.js';
const PI = Math.PI, rng = (seed) => { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
export function dressS6({ gy, col, clear, offPath, seaY = 0, stops = [], S5_HOUSES = [], WP = null }) {
  const state = { count: {}, warn: [], racks: [] }, add = (k) => { state.count[k] = (state.count[k] || 0) + 1; };
  const near = (list, x, z, r) => list.some(([a, b]) => Math.hypot(a - x, b - z) < r);
  // (first: before stage 4's ground cover, which then grows round the paths and gardens; second: after it, the coast)
  const more = ({ put, MS, box, POST, stones, hedge, plot, ico, leaf, leaf2 }, first) => {
    // ---- the new houses: a path from the door, a hedge or a garden beside
    if (first) return void S5_HOUSES.forEach(([hx, hz, w, d, , rot], i) => {
      const sn = Math.sin(rot), cs = Math.cos(rot), at = (lx, lz) => [hx + cs * lx + sn * lz, hz - sn * lx + cs * lz];
      const a = at(0, d / 2 + 1.0), b = at(i % 2 ? 1.2 : -1.2, d / 2 + 4.2), c = at(i % 2 ? 2.2 : -2.0, d / 2 + 7.6);
      stones([a, b, c], 600 + i); add('door path');
      const side = i % 2 ? -1 : 1, g = at(side * (w / 2 + 3.6), 0.6);
      if (i % 3 === 0 && clear(g[0], g[1], 3.2) && offPath(g[0], g[1], 1.6)) { if (plot(g[0], g[1], 4.4, 3.6, rot, 10 + i)) add('garden'); }
      else if (i % 3) { const p = at(side * (w / 2 + 1.5), d / 2 + 0.4), q = at(side * (w / 2 + 1.5), -d / 2 + 0.6); if (clear(p[0], p[1], 0.5) && clear(q[0], q[1], 0.5) && offPath(p[0], p[1], 0.6) && !near(stops, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, 2.6)) { hedge(p[0], p[1], q[0], q[1]); add('hedge'); } }
    });
    // ---- the coast: driftwood, seaweed, dune grass (the beach ring: 0.25–0.97 m)
    const r = rng(6101), WOOD = pm('#b8a488', 0.95), WOOD2 = pm('#9c8a70', 0.95), WEED = pm('#3f5a3a', 0.95), WEED2 = pm('#55683a', 0.95), vc = pm('#ffffff', 0.85, { vertexColors: true });
    const DUNE = [1, 2].map((k) => cached('p68s6dune' + k, () => { const g = grassClumpGeometry(70 + k, 5), cA = g.attributes.color; for (let i = 0; i < cA.count; i++) cA.setXYZ(i, cA.getX(i) * 1.5 + 0.12, cA.getY(i) * 1.02 + 0.06, cA.getZ(i) * 0.9); return g; }));
    const CYL = cached('p68s4cyl7', () => new THREE.CylinderGeometry(1, 1, 1, 7));
    const beach = (x, z, lo = 0.3, hi = 0.97) => { const h = gy(x, z); return h > lo && h < hi && clear(x, z, 0.6) && offPath(x, z, 1.2) && !near(stops, x, z, 2.5) && (!WP || Math.hypot(x - WP.x, z - WP.z) > 8); };
    const still = (m) => { m.castShadow = false; return m; };
    for (let gx = -150; gx < 150; gx += 5) for (let gz = -114; gz < 100; gz += 5) {
      const x = gx + r() * 5, z = gz + r() * 5, pick = r(), a = r() * 6.28, s = 0.7 + r() * 0.8;
      if (!beach(x, z)) continue;
      const h = gy(x, z);
      if (h < 0.5 && pick < 0.5) { for (let k = 0; k < 3; k++) still(put(ico, k % 2 ? WEED : WEED2, x + Math.sin(a + k * 2) * 0.5 * s, h + 0.02, z + Math.cos(a + k * 2) * 0.5 * s, a + k, { sx: 1.1 * s, sy: 0.07, sz: 0.7 * s })); add('seaweed'); }
      else if (h > 0.7 && pick < 0.75) { for (let k = 0; k < 3; k++) { const px = x + (r() - 0.5) * 1.4, pz = z + (r() - 0.5) * 1.4; still(put(DUNE[k % 2], vc, px, gy(px, pz) - 0.03, pz, r() * 6.28, { sx: 1.1 * s, sy: 1.2 * s, sz: 1.1 * s })); } add('dune grass'); }
      else if (pick > 0.86) { put(CYL, pick > 0.93 ? WOOD : WOOD2, x, h + 0.09 * s, z, a, { rx: PI / 2, rz: 0.04, sx: 0.1 * s, sy: 1.4 + r() * 1.6, sz: 0.1 * s }); if (r() < 0.5) put(CYL, WOOD2, x + Math.sin(a) * 0.4, h + 0.2 * s, z + Math.cos(a) * 0.4, a + 0.8, { rx: PI / 2 - 0.3, sx: 0.05 * s, sy: 0.9, sz: 0.05 * s }); add('driftwood'); }
    }
    // ---- the net racks by the beached boats (principal68s4.js gives their places): two poles, three lines, a net
    const NET = pm('#6a7a5a', 0.95), FLOAT = pm('#c8452f', 0.7);
    for (const [x, z, ry] of state.racks) { const y = gy(x, z), cs = Math.cos(ry), sn = Math.sin(ry), L = 1.5;
      for (const sd of [-1, 1]) { put(POST, MS.plankDark, x + cs * L * sd, y + 0.85, z - sn * L * sd, 0, { sx: 0.05, sy: 2.0, sz: 0.05 }); col({ type: 'cyl', x: x + cs * L * sd, z: z - sn * L * sd, r: 0.12, top: y + 1.8, noStand: true }); }
      for (const h of [1.75, 1.2, 0.65]) box(MS.rope, x, y + h, z, L * 2, 0.025, 0.025, ry);
      for (let k = 0; k < 9; k++) box(NET, x + cs * (-L + 0.17 + k * 0.33), y + 1.2, z - sn * (-L + 0.17 + k * 0.33), 0.03, 1.1, 0.02, ry);
      for (let k = 0; k < 5; k++) box(NET, x, y + 0.75 + k * 0.22, z, L * 2 - 0.1, 0.02, 0.03, ry);
      for (const k of [-0.9, 0, 0.9]) put(ico, FLOAT, x + cs * k, y + 0.6, z - sn * k, 0, { sx: 0.22, sy: 0.22, sz: 0.22 });
      col({ type: 'box', x, z, hw: L, hd: 0.1, rot: ry, top: y + 1.8, noStand: true }); add('net rack'); }
    void leaf; void leaf2;
  };
  // the harbour's approach: buoys and boats at anchor, bobbing (one instanced draw of buoys; a merged group a boat)
  const life = ({ R }) => {
    let made = false, t = 0, buoys = null; const boats = [], m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3(1, 1, 1);
    const BU = [[-13, 100, 0], [1, 100, 1], [-14, 112, 0], [2, 112, 1], [-15, 124, 0], [3, 124, 1], [-62, 86, 0], [48, 86, 1]];
    const make = () => { made = true; const g = R.group;
      const geo = cached('p68s6buoy', () => { const parts = [[new THREE.CylinderGeometry(0.34, 0.42, 0.5, 10).translate(0, 0.2, 0), 1], [new THREE.ConeGeometry(0.34, 0.7, 10).translate(0, 0.8, 0), 1], [new THREE.CylinderGeometry(0.03, 0.03, 0.7, 5).translate(0, 1.4, 0), 0], [new THREE.IcosahedronGeometry(0.1, 0).translate(0, 1.8, 0), 0]];
        const P = [], N = [], K = []; for (const [g0, c] of parts) { const g1 = g0.toNonIndexed(); g1.computeVertexNormals(); P.push(...g1.attributes.position.array); N.push(...g1.attributes.normal.array); for (let i = 0; i < g1.attributes.position.count; i++) K.push(c ? 1 : 0.25, c ? 1 : 0.25, c ? 1 : 0.25); }
        const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); o.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); return o; });
      buoys = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true }), BU.length); buoys.name = 'p68buoys'; buoys.frustumCulled = false; buoys.castShadow = false; buoys.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      BU.forEach((b, i) => buoys.setColorAt(i, new THREE.Color(b[2] ? '#2f8f4a' : '#d83a2a'))); g.add(buoys);
      const B = cached('p68s3box', () => new THREE.BoxGeometry(1, 1, 1)), HULL = [pm('#3f6fb0', 0.7), pm('#c8452f', 0.7), pm('#e8e0c8', 0.7)], WD = pm('#8a6a4a', 0.9), SAIL = pm('#efe6d0', 0.85);
      [[-30, 96, 0.4], [26, 100, -0.7], [60, 92, 1.2]].forEach(([x, z, ry], i) => { const W = new THREE.Group(), mk = (geo2, mat, px, py, pz, sx, sy, sz, rz = 0) => { const k = new THREE.Mesh(geo2, mat); k.position.set(px, py, pz); k.scale.set(sx, sy, sz); k.rotation.z = rz; W.add(k); return k; };
        mk(B, HULL[i], 0, 0.22, 0, 3.4, 0.5, 1.3); mk(B, HULL[i], 1.95, 0.3, 0, 0.7, 0.42, 0.9); mk(B, WD, 0, 0.5, 0, 3.3, 0.06, 1.2); mk(B, WD, -0.3, 0.72, 0, 0.9, 0.5, 0.8);
        mk(B, WD, 0.5, 2.0, 0, 0.07, 3.0, 0.07); mk(B, SAIL, 0.5, 2.5, 0.02, 0.06, 1.7, 0.5, 0.0); mk(B, WD, 0.5, 1.5, 0, 0.05, 0.05, 1.3);
        mergeStatic(W, { recolor: true, retex: true }); const H = new THREE.Group(); H.add(W); H.position.set(x, seaY, z); H.rotation.y = ry; g.add(H); boats.push({ H, W, i }); });
      R.p68s6 = { count: state.count, warn: state.warn, buoys: BU.length, boats: boats.length };
    };
    return (dt = 0) => { const G = globalThis.game; if (!G?.hero) return; if (!made) make(); if (G.room !== R || G.state !== 'play') return; t += dt;
      BU.forEach(([x, z], i) => { p.set(x, seaY - 0.05 + Math.sin(t * 1.3 + i * 1.9) * 0.07, z); e.set(Math.sin(t * 0.9 + i) * 0.12, 0, Math.cos(t * 1.1 + i * 2) * 0.12); q.setFromEuler(e); m4.compose(p, q, s); buoys.setMatrixAt(i, m4); }); buoys.instanceMatrix.needsUpdate = true;
      for (const b of boats) { b.W.position.y = Math.sin(t * 1.1 + b.i * 2.1) * 0.06; b.W.rotation.x = Math.sin(t * 0.8 + b.i) * 0.05; b.W.rotation.z = Math.sin(t * 1.0 + b.i * 1.7) * 0.035; } };
  };
  return { more, life, state };
}
