// BANK-512 (GEN-323 plan P-D, FEEDBACK-REGISTRY row 100), page side: a bank of drawn ground standing in front of a wall
// face. The terrain is a grid (Citadel 0.93 m, the isles ~1.7 m): where a wall, a quay or a terrace stands at a step in
// the ground (high behind, low in front), the grid's last point behind the face and its first point out are joined by
// one steep triangle; when that point behind lies close to the face (or the face leans back), the triangle leans out
// past the face: a thin, near-vertical skin of ground in front of the masonry, seen as a dark band where the wall should
// be (row 100: the harbour platform's south face, z 44, under ?wall306=old).
//
// BF.scan(opt) → { census, hits, fights, holes }   over the area on screen (Citadel or the region entered).
//   Every drawn static face that stands nearly upright (|normal y| < 0.5: a battered wall too) is sampled every 0.1 m on
//   the side it is drawn. A sample Q is HIDDEN BY A BANK where
//     - the DRAWN terrain 2 cm out in front of it stands over Q (only triangles the terrain's meshes really draw count:
//       their index buffers are read, so a triangle the game stopped drawing is not ground), and is steeper than he
//       walks (physics.js MAX_SLOPE 1.1: a face hidden by walkable ground, a lip or a slope, is set in it by design),
//     - the ground 15 cm out (drawn or not) lies under Q, and falls at least 3 m per metre between the two (a thin,
//       near-vertical skin; the terraces' natural cliffs stay under ~2 m per metre, a gentle slope against a wall covers
//       a few cm, a buried foot has the ground over Q further out too),
//     - Q is over the sea's surface (-0.2 m),
//     - nothing else opaque stands in front of Q within 0.5 m (a corner piece, a stair, the wall's own masonry over the
//       bank): what is in front of Q there is the ground itself.
//   hits: such samples per object and 1 m cell where a column of the face (0.25 m wide) is hidden over 0.3 m or more, on a
//     textured face (masonry, a quay, a terrace, a house: the walls found all carry a texture); the same on a
//     plain-colour face (a sculpture or a post set in the ground by design, as the Desert's School mask in its rock wall)
//     in `plain`, reported, not a fault:
//     { at: [x, y, z] (the column's top), band (m), cols, out (the bank's reach at its top), foot ([m out, height]: where
//     the ground stops being steeper than he walks), n: [nx, nz], path }.
//   fights: samples (of a textured face) where what stands in front is a surface lying in the drawn ground (within 1 cm,
//     its slope as the ground's): two surfaces in one
//     place, they flicker (a bank drawn twice).
//   holes: terrain triangles not drawn (inside the area) with no opaque surface in their place (within 1 cm): a hole.
// The thresholds were set on row 100's control: under ?wall306=old the platform's south face is hidden over 2.37-2.42 m
// along z 43.82 (a skin 2-4 cm thick); with WALL-306's face moved out, nothing there.
// Left out, as tests/lib/sweep.js: moving things, skinned meshes, foliage cards, see-through layers, draw-batch copies,
// instanced pieces under 0.5 m, rocks (geometry.userData.rock, merged rock triangles in userData.rockRanges, paths naming
// a rock: a rock sits in the ground by design).
(() => {
const G = game;
const BF = window.BF = {};
let THREE = null;
const FIT = !/[?&]bankfit=old\b/.test(location.search);   // (BANKFIT-612)
const NEAR = 0.02, OUT = 0.15, RISE = 3, STEP = 0.1, MIN = 0.3, WATER = -0.2, CLEAR = 0.5, FIGHT = 0.01, WALK = 1.1;   // (WALK: physics.js MAX_SLOPE)
const effVisible = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
const hasBone = (o) => { for (let p = o.parent; p; p = p.parent) if (p.isBone || p.isSkinnedMesh) return true; return false; };
function pathOf(o) { const n = []; for (let p = o, k = 0; p && p !== G.scene && k < 6; p = p.parent, k++) n.push(p.name || (p.isMesh ? (p.geometry?.type || 'Mesh').replace('Geometry', '') : p.type)); return n.join('<'); }
const ROCK_RE = /rock|boulder|scree|pebble|cliff|crag|stone(s)?$/i;
const MOVES_RE = /shuttle|ship|boat|ferry|barge|skiff|cart|lift|vehicle|train|crane|winch|balloon|drone|cable|(door|gate|leaf|hatch)s?$/i;   // (as engine/bank512.js leaves them: a name under the area's root)
const movesNamed = (o) => { const top = G.room?.group || G.world.root; for (let p = o; p && p !== G.scene && p !== top; p = p.parent) if (MOVES_RE.test(p.name)) return true; return false; };
let terrains = [];
// a terrain group: its grid (from the whole grid's positions) and which of its triangles are drawn (from the index of
// every mesh it draws with: tiles, or the squares' BatchedMesh)
function addTerrain(gr) {
  const full = gr.userData.full; if (!full) return;
  const p = full.attributes.position, n = Math.round(Math.sqrt(p.count)); if (n * n !== p.count) return;
  gr.updateWorldMatrix(true, false); const wp = new THREE.Vector3().setFromMatrixPosition(gr.matrixWorld);
  const x0 = p.getX(0), z0 = p.getZ(0), step = p.getX(1) - x0, S = n - 1;
  const drawn = new Uint8Array(S * S * 2);
  let tris = 0;
  for (const c of gr.children) {
    const g = c.geometry, ix = g?.index, pos = g?.attributes?.position; if (!ix || !pos || !c.visible) continue;
    const ranges = c.isBatchedMesh ? (c._geometryInfo || []).filter((q) => q && q.active !== false).map((q) => [q.indexStart, q.indexStart + q.indexCount]) : [[0, ix.count]];
    for (const [a0, a1] of ranges) for (let t = a0; t + 2 < a1 + 0.5; t += 3) {
      const A = ix.getX(t), B = ix.getX(t + 1), C = ix.getX(t + 2); if (A === B || B === C || A === C) continue;
      const cx = (pos.getX(A) + pos.getX(B) + pos.getX(C)) / 3, cz = (pos.getZ(A) + pos.getZ(B) + pos.getZ(C)) / 3;
      const gx = (cx - x0) / step, gz = (cz - z0) / step, i = Math.floor(gx), j = Math.floor(gz); if (i < 0 || j < 0 || i >= S || j >= S) continue;
      drawn[(j * S + i) * 2 + (gx - i + gz - j < 1 ? 0 : 1)] = 1; tris++;
    }
  }
  terrains.push({ n, S, x0: x0 + wp.x, z0: z0 + wp.z, step, oy: wp.y, p, x1: x0 + wp.x + step * S, z1: z0 + wp.z + step * S, drawn, tris });
}
// the drawn terrain's height at x, z (the grid's own triangles), or null off every terrain or where that triangle is not
// drawn (a tile under the sea, a triangle the game took out)
let lastT = null, lastId = -1, lastS = 0;   // (the last triangle looked up, and its slope)
function th(x, z, any = false) {
  for (const T of terrains) {
    if (x < T.x0 || z < T.z0 || x >= T.x1 || z >= T.z1) continue;
    const gx = (x - T.x0) / T.step, gz = (z - T.z0) / T.step, i = Math.floor(gx), j = Math.floor(gz);
    const fx = gx - i, fz = gz - j, n = T.n, h = (a, b) => T.p.getY((j + b) * n + i + a), id = (j * T.S + i) * 2 + (fx + fz < 1 ? 0 : 1);
    lastT = T; lastId = id;
    if (!any && !T.drawn[id]) return null;
    const h00 = h(0, 0), h10 = h(1, 0), h01 = h(0, 1), h11 = h(1, 1);
    lastS = (fx + fz < 1 ? Math.hypot(h10 - h00, h01 - h00) : Math.hypot(h11 - h01, h11 - h10)) / T.step;
    return (fx + fz < 1 ? h00 + (h10 - h00) * fx + (h01 - h00) * fz : h11 + (h01 - h11) * (1 - fx) + (h10 - h11) * (1 - fz)) + T.oy;
  }
  return null;
}
BF.th = (x, z) => th(x, z);
BF.init = async () => { if (!THREE) THREE = await import('three'); };

BF.scan = async (opt = {}) => {
  await BF.init();
  const A = opt.bounds || null;
  terrains = [];
  const t0 = performance.now(), stats = { meshes: 0, faces: 0, samples: 0, hidden: 0, occluded: 0, skipped: {} };
  const skip = (w) => { stats.skipped[w] = (stats.skipped[w] || 0) + 1; };
  // what moves over 0.6 s of play is left out, and what is named as a thing that comes and goes (a vehicle, a door, a lift)
  const was = new Map(); G.scene.updateMatrixWorld(true);
  G.scene.traverse((o) => { if (o.isMesh) was.set(o, [o.matrixWorld.clone(), o.isInstancedMesh ? o.instanceMatrix.version : 0]); });
  if (!opt.still) for (let i = 0; i < 6; i++) G.step(0.1);   // (opt.still: no play stepped (a chapter's story could move on); the names below only)
  G.scene.updateMatrixWorld(true);
  const movers = new Set(); for (const [o, [m, v]] of was) if (!o.matrixWorld.equals(m) || (o.isInstancedMesh && o.instanceMatrix.version !== v)) movers.add(o);
  const list = [], occl = [];   // (occl: every opaque shown mesh, rocks and movers too: what can stand in front of a face)
  G.scene.traverse((o) => {
    if (o.name === 'terrain' && o.isGroup && effVisible(o)) { addTerrain(o); return; }
    if (!o.isMesh || o.isSprite || o.name === 'terrain') return;
    if (o.name === 'drawBatch' || o.name === 'shadowBatch' || o.name === 'farBatch' || o.userData.drawBatch || o.userData.farBatch || o.userData.shadowProxy) return skip('batch');
    if (o.isSkinnedMesh || hasBone(o)) return skip('skinned');
    if (!effVisible(o)) return skip('hidden');
    if (o.isBatchedMesh) return skip('batchedmesh');
    const m0 = Array.isArray(o.material) ? o.material[0] : o.material;
    if (m0?.alphaTest > 0 || /grass|flower|tulip|weed|clover|fern|daisy|smallPool/i.test(pathOf(o))) return skip('foliage');
    if (!Array.isArray(o.material) && m0?.transparent && (m0.depthWrite === false || m0.opacity < 0.9)) return skip('see-through');
    occl.push(o);
    if (movers.has(o) || movesNamed(o)) return skip('moving');
    if (/(^|<)(dog|cat|fish|bee|drone)|gull|bird/i.test(pathOf(o))) return skip('animal');
    if (o.geometry?.userData?.rock || ROCK_RE.test(pathOf(o))) return skip('rock');
    list.push(o);
  });
  if (!terrains.length) return { census: { terrains: 0, ms: Math.round(performance.now() - t0) }, hits: [], plain: [], small: [], fights: [], holes: [] };
  const v = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()], M = new THREE.Matrix4(), IM = new THREE.Matrix4();
  // each mesh's triangles in world space, once: fn(v0, v1, v2, o, ins, t, material)
  function eachTri(o, fn) {
    const g = o.geometry, pos = g.attributes.position; if (!pos) return;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    const idx = g.index, total = idx ? idx.count : pos.count, rr = g.userData?.rockRanges;
    const ranges = (Array.isArray(o.material) && g.groups.length) ? g.groups.map((gr) => [gr.start, Math.min(total, gr.start + gr.count), mats[gr.materialIndex]]) : [[g.drawRange.start, Math.min(total, g.drawRange.start + g.drawRange.count), mats[0]]];
    if (!g.boundingBox) g.computeBoundingBox();
    const gb = g.boundingBox, gsz = Math.max(gb.max.x - gb.min.x, gb.max.y - gb.min.y, gb.max.z - gb.min.z);
    const nI = o.isInstancedMesh ? o.count : 1;
    if (o.isInstancedMesh && gsz < 0.5 && fn.faces) return;
    for (let ins = 0; ins < nI; ins++) {
      M.copy(o.matrixWorld); if (o.isInstancedMesh) { o.getMatrixAt(ins, IM); M.multiply(IM); if (M.elements[0] ** 2 + M.elements[1] ** 2 + M.elements[2] ** 2 < 1e-4) continue; }
      for (const [s0, s1, m] of ranges) {
        if (!m || m.visible === false || m.colorWrite === false) continue;
        for (let t = s0; t + 2 < s1 + 0.5 && t + 2 < total; t += 3) {
          if (fn.faces && rr && rr.some(([a, b]) => t >= a && t < b)) continue;
          for (let k = 0; k < 3; k++) v[k].fromBufferAttribute(pos, idx ? idx.getX(t + k) : t + k).applyMatrix4(M);
          fn(v[0], v[1], v[2], o, ins, t, m, M);
        }
      }
    }
  }
  // 1. the faces' hidden samples
  const cand = [];   // { qx, qy, qz, ox, oz, o, ins, t, s, hn, mat, path }
  const faceFn = (a, b, c, o, ins, t, m, Mx) => {
    const ux = b.x - a.x, uy = b.y - a.y, uz = b.z - a.z, wx = c.x - a.x, wy = c.y - a.y, wz = c.z - a.z;
    let nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx; const L = Math.hypot(nx, ny, nz);
    if (L < 0.04) return;   // (under 0.02 m²)
    nx /= L; ny /= L; nz /= L;
    if (Math.abs(ny) > 0.5) return;
    const minx = Math.min(a.x, b.x, c.x), maxx = Math.max(a.x, b.x, c.x), minz = Math.min(a.z, b.z, c.z), maxz = Math.max(a.z, b.z, c.z);
    if (A && (maxx < A.x0 || minx > A.x1 || maxz < A.z0 || minz > A.z1)) return;
    const miny = Math.min(a.y, b.y, c.y), maxy = Math.max(a.y, b.y, c.y);
    const hs = [th((minx + maxx) / 2, (minz + maxz) / 2, true), th(minx, minz, true), th(maxx, maxz, true), th(minx, maxz, true), th(maxx, minz, true)].filter((h) => h != null);
    if (!hs.length || miny > Math.max(...hs) + 0.6 || maxy < Math.min(...hs) - 3) return;
    stats.faces++;
    // BANKFIT-612 (engine/bank512.js): a face under 0.3 m across or 0.5 m tall, or whose foot stands more than 2.5 m over
    // the bank's, lends the bank no masonry; a bank hidden only behind such a face is reported (`small`), not judged
    const tw = [a, b, c].map((P) => P.x * -nz + P.z * nx), small0 = FIT && (Math.max(...tw) - Math.min(...tw) < 0.3 || maxy - miny < 0.5);
    const sides = m.side === THREE.DoubleSide ? [1, -1] : [((m.side === THREE.BackSide) !== (Mx.determinant() < 0)) ? -1 : 1];
    const hL = Math.hypot(nx, nz), lu = Math.hypot(ux, uy, uz), lw = Math.hypot(wx, wy, wz), na = Math.max(1, Math.ceil(lu / STEP)), nb = Math.max(1, Math.ceil(lw / STEP));
    for (let ia = 0; ia <= na; ia++) for (let ib = 0; ib <= nb - (ia * nb) / na; ib++) {
      const p = ia / na, q = ib / nb; if (p + q > 1.0001) continue;
      const qx = a.x + ux * p + wx * q, qy = a.y + uy * p + wy * q, qz = a.z + uz * p + wz * q;
      if (qy < WATER) continue;
      for (const s of sides) {
        const ox = (s * nx) / hL, oz = (s * nz) / hL;
        stats.samples++;
        const hn = th(qx + ox * NEAR, qz + oz * NEAR); if (hn == null || hn <= qy || lastS < WALK) continue;
        const ho = th(qx + ox * OUT, qz + oz * OUT, true);   // (the ground itself, drawn or not: where it stands over Q, Q is buried, not skinned)
        if (ho != null && (ho >= qy || hn - ho < RISE * (OUT - NEAR))) continue;
        if (ho == null && hn - qy < 0.01) continue;
        const small = small0 || (FIT && Math.max(WATER, Math.min(hn, ho ?? hn)) < miny - 2.5);
        cand.push({ qx, qy, qz, ox, oz, o, ins, t, s, hn, plain: !m.map, small });
      }
    }
  };
  faceFn.faces = true;
  for (const o of list) { stats.meshes++; eachTri(o, faceFn); }
  stats.hidden = cand.length;
  // 2. what stands in front of each (a ray 0.5 m out from 5 mm off the face), and the holes: terrain triangles not drawn
  //    with nothing in their place. One pass over every opaque mesh's triangles, binned to 0.5 m cells
  const CELLW = 0.5, key = (i, j) => i * 1000003 + j, bins = new Map();
  for (let k = 0; k < cand.length; k++) {
    const c = cand[k], xa = c.qx, xb = c.qx + c.ox * CLEAR, za = c.qz, zb = c.qz + c.oz * CLEAR;
    for (let i = Math.floor(Math.min(xa, xb) / CELLW); i <= Math.floor(Math.max(xa, xb) / CELLW); i++) for (let j = Math.floor(Math.min(za, zb) / CELLW); j <= Math.floor(Math.max(za, zb) / CELLW); j++) { const kk = key(i, j); let L = bins.get(kk); if (!L) bins.set(kk, L = []); L.push(k); }
  }
  const holes = [], hbins = new Map();
  for (const T of terrains) {
    const n = T.n;
    for (let id = 0; id < T.drawn.length; id++) {
      if (T.drawn[id]) continue;
      const half = id & 1, cell = id >> 1, i = cell % T.S, j = (cell - i) / T.S, h = (a, b) => T.p.getY((j + b) * n + i + a) + T.oy;
      const P = half ? [[1, 1], [1, 0], [0, 1]] : [[0, 0], [0, 1], [1, 0]];
      if (Math.max(...P.map(([a, b]) => h(a, b))) < -4) continue;   // (a tile deep under the sea is not drawn by design)
      if (A && (T.x0 + i * T.step > A.x1 || T.x0 + (i + 1) * T.step < A.x0 || T.z0 + j * T.step > A.z1 || T.z0 + (j + 1) * T.step < A.z0)) continue;
      const cx = T.x0 + (i + P.reduce((s, [a]) => s + a, 0) / 3) * T.step, cz = T.z0 + (j + P.reduce((s, [, b]) => s + b, 0) / 3) * T.step, cy = P.reduce((s, [a, b]) => s + h(a, b), 0) / 3;
      const H = { x: cx, y: cy, z: cz, ok: false, id };
      holes.push(H);
      const kk = key(Math.floor(cx / CELLW), Math.floor(cz / CELLW)); let L = hbins.get(kk); if (!L) hbins.set(kk, L = []); L.push(H);
    }
  }
  const hitAt = new Float64Array(cand.length).fill(Infinity), hitObj = new Array(cand.length), hitNy = new Float32Array(cand.length);
  const e1 = new THREE.Vector3(), e2 = new THREE.Vector3(), pv = new THREE.Vector3(), tv = new THREE.Vector3(), qv = new THREE.Vector3();
  const occFn = (a, b, c, o) => {
    const i0 = Math.floor(Math.min(a.x, b.x, c.x) / CELLW), i1 = Math.floor(Math.max(a.x, b.x, c.x) / CELLW), j0 = Math.floor(Math.min(a.z, b.z, c.z) / CELLW), j1 = Math.floor(Math.max(a.z, b.z, c.z) / CELLW);
    if ((i1 - i0 + 1) * (j1 - j0 + 1) > 4000) return;
    e1.subVectors(b, a); e2.subVectors(c, a);
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
      const kk = key(i, j), L = bins.get(kk), HL = hbins.get(kk);
      if (L) for (const k of L) {   // (Möller–Trumbore, both sides)
        const C = cand[k]; const dx = C.ox, dz = C.oz;
        pv.set(0 * e2.z - dz * e2.y, dz * e2.x - dx * e2.z, dx * e2.y - 0 * e2.x);
        const det = e1.dot(pv); if (Math.abs(det) < 1e-9) continue;
        tv.set(C.qx + dx * 0.005 - a.x, C.qy - a.y, C.qz + dz * 0.005 - a.z);
        const u = tv.dot(pv) / det; if (u < 0 || u > 1) continue;
        qv.crossVectors(tv, e1);
        const w = (dx * qv.x + dz * qv.z) / det; if (w < 0 || u + w > 1) continue;
        const d = e2.dot(qv) / det; if (d < 0 || d > CLEAR) continue;
        if (d < hitAt[k]) { hitAt[k] = d; hitObj[k] = o; const cx = e1.y * e2.z - e1.z * e2.y, cy = e1.z * e2.x - e1.x * e2.z, cz = e1.x * e2.y - e1.y * e2.x; hitNy[k] = Math.abs(cy) / (Math.hypot(cx, cy, cz) || 1); }
      }
      if (HL) for (const H of HL) {   // (a vertical line at the hidden triangle's middle)
        if (H.ok) continue;
        const dd = (b.z - c.z) * (a.x - c.x) + (c.x - b.x) * (a.z - c.z); if (Math.abs(dd) < 1e-12) continue;
        const u = ((b.z - c.z) * (H.x - c.x) + (c.x - b.x) * (H.z - c.z)) / dd, w = ((c.z - a.z) * (H.x - c.x) + (a.x - c.x) * (H.z - c.z)) / dd;
        if (u < -1e-4 || w < -1e-4 || u + w > 1 + 1e-4) continue;
        const y = u * a.y + w * b.y + (1 - u - w) * c.y; if (Math.abs(y - H.y) < FIGHT) H.ok = o;
      }
    }
  };
  for (const o of occl) eachTri(o, occFn);
  // 3. per object and 1 m cell
  const cells = new Map(), fights = [];
  for (let k = 0; k < cand.length; k++) {
    const C = cand[k];
    if (hitAt[k] < CLEAR) {
      // (something stands in front: the face is not seen there; but a surface lying in the drawn ground is a bank drawn twice)
      const d = hitAt[k], hx = C.qx + C.ox * (0.005 + d), hz = C.qz + C.oz * (0.005 + d), hg = th(hx, hz), gny = 1 / Math.hypot(1, lastS);
      // (and lying along it: its normal within ~25 degrees of the ground's; a steep piece only meets the ground at an edge)
      if (hg != null && Math.abs(hg - C.qy) < FIGHT && d < OUT && !C.plain && Math.abs(hitNy[k] - gny) < 0.1) fights.push({ at: [+hx.toFixed(2), +C.qy.toFixed(2), +hz.toFixed(2)], path: pathOf(hitObj[k]) });
      stats.occluded++; continue;
    }
    const key2 = `${C.o.id}:${C.ins}:${Math.floor(C.qx)}:${Math.floor(C.qz)}:${C.s}:${C.plain}:${!!C.small}`;
    let c = cells.get(key2);
    if (!c) cells.set(key2, c = { o: C.o, ins: C.ins, cols: new Map(), nx: C.ox, nz: C.oz, plain: C.plain, small: !C.small ? false : true });
    const ck = Math.round((C.qx * -c.nz + C.qz * c.nx) / 0.25);
    let col = c.cols.get(ck); if (!col) c.cols.set(ck, col = { lo: 1e9, hi: -1e9, x: C.qx, z: C.qz, top: -1e9 });
    if (C.qy < col.lo) col.lo = C.qy; if (C.qy > col.hi) { col.hi = C.qy; col.x = C.qx; col.z = C.qz; }
    if (C.hn > col.top) col.top = C.hn;
  }
  const hits = [], plain = [], small = [];
  for (const c of cells.values()) {
    let best = null;
    for (const col of c.cols.values()) { const band = col.hi - col.lo + STEP; if (!best || band > best.band) best = { ...col, band }; }
    if (!best || best.band < MIN) continue;
    let reach = 0; for (let s = 0.02; s < 1.5; s += 0.02) { const h = th(best.x + c.nx * s, best.z + c.nz * s); if (h == null || h < best.hi) break; reach = s; }
    let foot = null; { let hp = th(best.x + c.nx * 0.02, best.z + c.nz * 0.02, true); for (let s = 0.12; s < 3; s += 0.1) { const h = th(best.x + c.nx * s, best.z + c.nz * s, true); if (h == null) break; if ((hp - h) / 0.1 < 1.1) { foot = [+s.toFixed(2), +h.toFixed(2)]; break; } hp = h; } }
    (c.small ? small : c.plain ? plain : hits).push({ at: [+best.x.toFixed(2), +best.hi.toFixed(2), +best.z.toFixed(2)], band: +best.band.toFixed(2), cols: [...c.cols.values()].filter((q) => q.hi - q.lo + STEP >= MIN).length, out: +reach.toFixed(2), foot, n: [+c.nx.toFixed(2), +c.nz.toFixed(2)], path: pathOf(c.o) + (c.o.isInstancedMesh ? '#' + c.ins : ''), top: +best.top.toFixed(2) });
    { const L = c.small ? small : c.plain ? plain : hits; Object.defineProperty(L[L.length - 1], 'o', { value: c.o }); }
  }
  hits.sort((a, b) => b.band - a.band); plain.sort((a, b) => b.band - a.band);
  const open = holes.filter((H) => !H.ok).map((H) => ({ at: [+H.x.toFixed(2), +H.y.toFixed(2), +H.z.toFixed(2)], id: H.id }));
  return { census: { terrains: terrains.length, drawnTris: terrains.reduce((s, T) => s + T.tris, 0), notDrawn: holes.length, meshes: stats.meshes, faces: stats.faces, samples: stats.samples, hiddenSamples: stats.hidden, occluded: stats.occluded, skipped: stats.skipped, ms: Math.round(performance.now() - t0) }, hits, plain, small, fights, holes: open };
};
})();
