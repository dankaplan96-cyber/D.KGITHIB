// TEX-1712 (the owner's photo, 17.12: "There are places in the game where textures look squashed. They need to
// change." — Twinsen's front door: the rubble on the narrow pier beside it in tall ovals, the quoins and the door's
// step stretched along their length).
//
// The cause: most of the game's builders draw their stone, brick, planks, brass and plaster on three's own shapes
// (BoxGeometry, CylinderGeometry, PlaneGeometry, LatheGeometry …), whose UVs run 0..1 over each face whatever its
// size, so a 2.3 m step and a 0.18 m riser show one whole tile each. Some helpers scale such UVs by a constant (a box's
// plinth, architecture.js scaleUV), which keeps the squash; others project by the vertex normal's axis (kit.js boxUV)
// or by height (kit.js lathe), and leave the UVs collapsed to a line on the faces that axis does not suit (streaks).
//
// The fix, one pass for every area at build time (no new texture, no shader, no extra pass or draw call; only the uv
// numbers of the geometry change, before the area is first drawn and merged into its draw batches):
//   1. every static textured face whose map repeats is measured: metres per repeat along U and along V in the world
//      (the map's repeat included), and its texture's usual scale round it — the area-weighted median of the same
//      texture's well-mapped faces (U and V within 1.5×) in its 8 m cell, else in the area, else in the game so far;
//   2. a face is wrong when U and V differ by more than 1.5×, when its UVs collapse to a line, or when its scale is
//      more than 2× off that usual scale;
//   3. each connected piece of UVs holding a wrong face (a box's face, a cylinder's side, a merged batch's piece) is
//      fixed in one of two ways, whichever leaves fewer wrong faces (the first when equal):
//        A. rescaled: U and V each multiplied so the piece shows the usual scale both ways (its pattern keeps its
//           direction: courses stay level, planks run as they did);
//        B. projected: box mapping in metres (a face on its dominant axis, V up on walls), corners split only where
//           two faces of a piece take different axes.
// Characters (skinned meshes and anything on their bones), see-through decals, alpha-tested cards, instanced meshes
// (each instance its own size), rotated maps and water/sky/fire are left alone. A geometry shared by pieces of
// different sizes is copied for the others; a geometry examined in an earlier pass is copied, never edited, so what
// is already drawn keeps its batches.
// ?tex1712=old: the pass does not run (today's look).
import * as THREE from 'three';

export const TEX1712 = { on: typeof location === 'undefined' || !/[?&]tex1712=old\b/.test(location.search), log: [] };
const ANISO = 1.5, OUT = 2, MIN_A = 0.01, CELL = 8;
const SEEN = new WeakMap();        // geometry → { call, sig } it was first examined with
const GLOBAL = new Map();          // texture source → its usual scale (the first area that had well-mapped faces of it)
const TI = new Map(), srcOf = [];  // texture source → small index (the cells' keys)
const AREA = new Map();            // area → { cell: cell key → usual scale, tex: index → usual scale } (its first pass)
// (what moves its texture or is not masonry: water, sky, fire, lava. By the map's or the material's name; by the names up
//  the piece's tree for water and sky — the piece's own name only when its map has no name of its own: Celebration's
//  granite banks are a mesh named for the lava beside them)
const SKIP_TEX = /water|\bsea\b|ocean|river|foam|ripple|cloud|\bsky|flame|fire|smoke|lava/i;
const SKIP_PATH = /water(?!wheel)|\bsea\b|ocean|river|foam|ripple|cloud|\bsky/i;
let CALL = 0;

const hasBone = (o) => { for (let p = o; p; p = p.parent) if (p.isBone || p.isSkinnedMesh) return true; return false; };
// a colour map that repeats, drawn opaque, not rotated or sheared (its scale is then rx along U, ry along V)
function tiledScale(m) {
  const t = m?.map;
  if (!t || !t.isTexture || t.isRenderTargetTexture || t.isVideoTexture || t.channel !== 0 || !t.source) return null;
  if (t.wrapS !== THREE.RepeatWrapping || t.wrapT !== THREE.RepeatWrapping) return null;
  if ((m.transparent && m.depthWrite === false) || m.alphaTest > 0 || m.visible === false) return null;
  if (t.matrixAutoUpdate) t.updateMatrix();
  const e = t.matrix.elements;
  if (Math.abs(e[1]) > 1e-6 || Math.abs(e[3]) > 1e-6 || !(Math.abs(e[0]) > 1e-6) || !(Math.abs(e[4]) > 1e-6)) return null;
  if (SKIP_TEX.test(t.name || '') || SKIP_TEX.test(m.name || '')) return null;
  return { src: t.source.uuid, rx: Math.abs(e[0]), ry: Math.abs(e[4]) };
}
function pathSkip(o, root, named) { for (let p = named ? o.parent : o; p && p !== root; p = p.parent) if (SKIP_PATH.test(p.name || '')) return true; return false; }

// area-weighted median of v over the list [v, a, v, a, …]
function wmedian(arr) {
  const n = arr.length / 2; if (!n) return NaN;
  const ix = new Array(n); let tot = 0;
  for (let i = 0; i < n; i++) { ix[i] = i; tot += arr[i * 2 + 1]; }
  ix.sort((a, b) => arr[a * 2] - arr[b * 2]);
  let acc = 0; for (const i of ix) { acc += arr[i * 2 + 1]; if (acc >= tot / 2) return arr[i * 2]; }
  return arr[ix[n - 1] * 2];
}

// per triangle: world area, metres per raw UV unit along U and along V (Infinity: collapsed)
function measure(P, U, out, k) {
  const e1x = P[3] - P[0], e1y = P[4] - P[1], e1z = P[5] - P[2], e2x = P[6] - P[0], e2y = P[7] - P[1], e2z = P[8] - P[2];
  const cx = e1y * e2z - e1z * e2y, cy = e1z * e2x - e1x * e2z, cz = e1x * e2y - e1y * e2x;
  const area = Math.sqrt(cx * cx + cy * cy + cz * cz) / 2;
  const du1 = U[2] - U[0], dv1 = U[3] - U[1], du2 = U[4] - U[0], dv2 = U[5] - U[1];
  const ext = Math.max(Math.abs(du1), Math.abs(dv1), Math.abs(du2), Math.abs(dv2));
  out.area[k] = area;
  if (ext < 1e-5) { out.mu[k] = out.mv[k] = -1; return; }   // (one texel: a flat colour, left alone)
  const det = du1 * dv2 - du2 * dv1;
  if (Math.abs(det) < 1e-9 * Math.max(1, ext * ext)) { out.mu[k] = out.mv[k] = Infinity; return; }
  const ux = (e1x * dv2 - e2x * dv1) / det, uy = (e1y * dv2 - e2y * dv1) / det, uz = (e1z * dv2 - e2z * dv1) / det;
  const vx = (e2x * du1 - e1x * du2) / det, vy = (e2y * du1 - e1y * du2) / det, vz = (e2z * du1 - e1z * du2) / det;
  out.mu[k] = Math.sqrt(ux * ux + uy * uy + uz * uz); out.mv[k] = Math.sqrt(vx * vx + vy * vy + vz * vz);
}
const off = (a, b) => Math.max(a / b, b / a);
// wrong: collapsed, anisotropic, or off the usual scale T (all in metres per texture repeat)
const wrong = (mu, mv, T) => !isFinite(mu) || !isFinite(mv) || off(mu, mv) > ANISO || (T > 0 && off(Math.sqrt(mu * mv), T) > OUT);

// opt.fresh: only the geometries no pass has seen (what a room's story put in it since it was built, what an area's
// builder put on Citadel), not yet in a draw batch, at the scales the area's first pass found round them
export function retile(root, area = '', opt = {}) {
  if (!TEX1712.on || !root) return null;
  const call = ++CALL, t0 = performance.now();
  root.updateMatrixWorld(true);
  // ---- the pieces
  const items = [];
  root.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh || o.isBatchedMesh || o.isSprite || o.isSkinnedMesh) return;
    if (o.name === 'drawBatch' || o.name === 'shadowBatch' || o.name === 'terrain' || o.userData.drawBatch || o.userData.shadowProxy || o.userData.tex1712 === false) return;
    const g = o.geometry, pos = g?.attributes?.position, uv = g?.attributes?.uv;
    // (fresh: only geometry no pass has seen, and not a piece already drawn in a draw batch — its layer 0 off there)
    if (opt.fresh && (!g || SEEN.has(g) || !o.layers.isEnabled(0))) return;
    if (!pos || !uv || uv.isInterleavedBufferAttribute || pos.isInterleavedBufferAttribute || uv.itemSize !== 2) return;
    if (g.morphAttributes && Object.keys(g.morphAttributes).length) return;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    const sc = mats.map(tiledScale);
    if (!sc.some(Boolean) || hasBone(o) || pathSkip(o, root, mats.some((m) => m?.map?.name))) return;
    const idx = g.index, total = idx ? idx.count : pos.count;
    const ranges = [];
    if (Array.isArray(o.material) && g.groups.length) { for (const gr of g.groups) { const s = sc[gr.materialIndex]; if (s) ranges.push({ s0: gr.start, s1: Math.min(total, gr.start + gr.count), ...s }); } }
    else if (sc[0]) ranges.push({ s0: g.drawRange.start, s1: Math.min(total, g.drawRange.start + g.drawRange.count), ...sc[0] });
    if (!ranges.length) return;
    const e = o.matrixWorld.elements;
    const sig = [e[0], e[1], e[2], e[4], e[5], e[6], e[8], e[9], e[10]].map((v) => v.toFixed(3)).join(',') + '|' + ranges.map((r) => r.src + r.rx.toFixed(4) + r.ry.toFixed(4) + r.s0 + '-' + r.s1).join(',');
    items.push({ o, g, ranges, sig, M: o.matrixWorld.clone() });
  });
  // ---- 1. measure every face; the textures' scales per piece, per 8 m cell, per area
  const t1 = performance.now();
  const P = new Float64Array(9), U = new Float64Array(6);
  const cellAll = new Map(), cellGood = new Map(), areaGood = new Map(), areaAll = new Map();
  const push = (map, k, a, b) => { let l = map.get(k); if (!l) map.set(k, (l = [])); l.push(a, b); };
  const PIECES = new Map();
  for (const it of items) {
    const { g, ranges, M } = it, pos = g.attributes.position, uv = g.attributes.uv, idx = g.index;
    const PA = !pos.normalized && pos.array instanceof Float32Array && pos.itemSize === 3 ? pos.array : null;
    const UA = !uv.normalized && uv.array instanceof Float32Array ? uv.array : null;
    const IA = idx ? idx.array : null;
    const e = M.elements;
    let n = 0; for (const r of ranges) n += Math.max(0, Math.floor((r.s1 - r.s0) / 3));
    const out = it.m = { area: new Float32Array(n), mu: new Float64Array(n), mv: new Float64Array(n), tri: new Int32Array(n), rg: new Uint8Array(n), cell: new Float64Array(n) };
    // (its UV pieces, and those whose UVs run exactly 0..1 both ways — a box's face, a cylinder's side, a plane: the
    //  texture fitted to the piece whatever its size, so not a measure of the texture's usual scale)
    let pc = PIECES.get(g);
    if (!pc) {
      const root = piecesOf(g), rng = new Map();
      for (let v = 0; v < root.length; v++) { const u = UA ? UA[v * 2] : uv.getX(v), w = UA ? UA[v * 2 + 1] : uv.getY(v); let b = rng.get(root[v]); if (!b) rng.set(root[v], (b = [u, u, w, w])); else { if (u < b[0]) b[0] = u; if (u > b[1]) b[1] = u; if (w < b[2]) b[2] = w; if (w > b[3]) b[3] = w; } }
      const unit = new Set(); for (const [p, b] of rng) if (Math.abs(b[1] - b[0] - 1) < 1e-3 && Math.abs(b[3] - b[2] - 1) < 1e-3) unit.add(p);
      PIECES.set(g, (pc = { root, unit }));
    }
    it.root = pc.root;
    let k = 0;
    ranges.forEach((r, ri) => {
      let ti = TI.get(r.src); if (ti === undefined) { ti = srcOf.length; srcOf.push(r.src); TI.set(r.src, ti); }
      r.ti = ti;
      for (let i = r.s0; i + 2 < r.s1; i += 3, k++) {
        let sx = 0, sz = 0;
        for (let j = 0; j < 3; j++) {
          const vi = IA ? IA[i + j] : i + j;
          let x, y, z; if (PA) { x = PA[vi * 3]; y = PA[vi * 3 + 1]; z = PA[vi * 3 + 2]; } else { x = pos.getX(vi); y = pos.getY(vi); z = pos.getZ(vi); }
          const wx = e[0] * x + e[4] * y + e[8] * z + e[12], wy = e[1] * x + e[5] * y + e[9] * z + e[13], wz = e[2] * x + e[6] * y + e[10] * z + e[14];
          P[j * 3] = wx; P[j * 3 + 1] = wy; P[j * 3 + 2] = wz; sx += wx; sz += wz;
          if (UA) { U[j * 2] = UA[vi * 2]; U[j * 2 + 1] = UA[vi * 2 + 1]; } else { U[j * 2] = uv.getX(vi); U[j * 2 + 1] = uv.getY(vi); }
        }
        measure(P, U, out, k);
        out.tri[k] = i; out.rg[k] = ri;
        const cell = ti * 1e10 + (Math.floor(sx / 3 / CELL) + 50000) * 1e5 + (Math.floor(sz / 3 / CELL) + 50000); out.cell[k] = cell;
        const mu = out.mu[k] / r.rx, mv = out.mv[k] / r.ry, a = out.area[k];
        if (a < MIN_A || out.mu[k] < 0 || !isFinite(mu)) continue;
        const gm = Math.sqrt(mu * mv);
        push(cellAll, cell, gm, a); push(areaAll, ti, gm, a);
        if (off(mu, mv) <= ANISO && !pc.unit.has(pc.root[IA ? IA[i] : i])) { push(cellGood, cell, gm, a); push(areaGood, ti, gm, a); }
      }
    });
  }
  const t2 = performance.now();
  const sumA = (l) => { let s = 0; for (let i = 1; i < l.length; i += 2) s += l[i]; return s; };
  const medCache = new Map();
  for (const [ti, l] of areaGood) if (!GLOBAL.has(srcOf[ti])) GLOBAL.set(srcOf[ti], wmedian(l));
  // the usual scale round a face: the texture's well-mapped faces (U and V within 1.5×, not fitted 0..1 to their piece)
  // in its cell, else in the area, else in the game so far, else whatever its cell or area has
  const before = AREA.get(area), mine = { cell: new Map(), tex: new Map() };
  const usual = (ti, cell) => {
    let T = medCache.get(cell); if (T !== undefined) return T;
    const cg = cellGood.get(cell), ag = areaGood.get(ti), ca = cellAll.get(cell), aa = areaAll.get(ti), src = srcOf[ti];
    T = cg && sumA(cg) >= 1 ? wmedian(cg) : before?.cell.get(cell) ?? (ag && sumA(ag) >= 1 ? wmedian(ag) : before?.tex.get(ti) ?? (GLOBAL.has(src) ? GLOBAL.get(src) : ca ? wmedian(ca) : aa ? wmedian(aa) : NaN));
    medCache.set(cell, T); return T;
  };
  if (!before) { for (const [cell, l] of cellGood) if (sumA(l) >= 1) mine.cell.set(cell, wmedian(l)); for (const [ti, l] of areaGood) if (sumA(l) >= 1) mine.tex.set(ti, wmedian(l)); AREA.set(area, mine); }
  // ---- 2. per geometry, the pieces of UVs holding a wrong face: rescaled or projected
  const st = { area, items: items.length, faces: 0, wrong: 0, fixedA: 0, fixedB: 0, left: 0, pieces: 0, copies: 0, split: 0, ms: 0, msMeasure: Math.round(t2 - t1) };
  const doneHere = new Map();   // geometry → sig edited in this call
  const users = new Map(); for (const it of items) users.set(it.g, (users.get(it.g) || 0) + 1);
  const pristine = new Map();   // geometry edited here that other pieces share → its copy as measured
  for (const it of items) {
    const { o, ranges, m } = it; let g = it.g;
    const n = m.area.length, T = new Float64Array(n), bad = new Uint8Array(n);
    let nb = 0;
    for (let k = 0; k < n; k++) {
      if (m.area[k] < MIN_A || m.mu[k] < 0) continue;
      const r = ranges[m.rg[k]]; T[k] = usual(r.ti, m.cell[k]); st.faces++;
      if (wrong(m.mu[k] / r.rx, m.mv[k] / r.ry, T[k])) { bad[k] = 1; nb++; }
    }
    st.wrong += nb;
    const seen = SEEN.get(g);
    if (!seen) SEEN.set(g, { call, sig: it.sig });
    if (!nb) continue;
    // (a geometry another piece here already fixed with the same size and maps: the same numbers, nothing to do)
    if (doneHere.get(g) === it.sig) { st.fixedA += nb; continue; }
    // (shared with a piece of another size, or examined in an earlier pass and maybe drawn: this piece gets a copy)
    if (doneHere.has(g) || (seen && (seen.call !== call || seen.sig !== it.sig))) { g = o.geometry = (pristine.get(g) || g).clone(); SEEN.set(g, { call, sig: it.sig }); st.copies++; }
    else if (users.get(g) > 1) pristine.set(g, g.clone());
    const res = fixGeometry(g, it, m, T, bad, it.root);
    doneHere.set(g, it.sig); if (g !== it.g && !doneHere.has(it.g)) doneHere.set(it.g, '');
    st.fixedA += res.a; st.fixedB += res.b; st.left += res.left; st.pieces += res.pieces; st.split += res.split;
  }
  st.ms = Math.round(performance.now() - t0);
  TEX1712.log.push(st);
  return st;
}

// one geometry: its UV pieces (vertices joined by the triangles; a non-indexed geometry's corners welded by place, UV
// and normal), each piece holding a wrong face fixed by A (rescale) or B (projection), whichever leaves fewer wrong
// a geometry's UV pieces: per vertex, its piece's root (vertices joined by the triangles; a non-indexed geometry's
// corners welded by place, UV and normal, quantised and hashed, the hash's equals checked)
function piecesOf(g) {
  const pos = g.attributes.position, uv = g.attributes.uv, nor = g.attributes.normal, idx = g.index;
  const nv = pos.count, par = new Int32Array(nv); for (let i = 0; i < nv; i++) par[i] = i;
  const find = (a) => { while (par[a] !== a) { par[a] = par[par[a]]; a = par[a]; } return a; };
  const join = (a, b) => { a = find(a); b = find(b); if (a !== b) par[a] = b; };
  if (!idx) {
    const q = (v, s) => Math.round(v * s) | 0;
    const PA = pos.array, UA = uv.array, NA = nor ? nor.array : null, F = PA instanceof Float32Array && UA instanceof Float32Array && !pos.normalized && !uv.normalized && (!NA || NA instanceof Float32Array);
    const key = new Map(), KQ = new Int32Array(nv * 8);
    for (let v = 0; v < nv; v++) {
      const o8 = v * 8;
      KQ[o8] = q(F ? PA[v * 3] : pos.getX(v), 1e4); KQ[o8 + 1] = q(F ? PA[v * 3 + 1] : pos.getY(v), 1e4); KQ[o8 + 2] = q(F ? PA[v * 3 + 2] : pos.getZ(v), 1e4);
      KQ[o8 + 3] = q(F ? UA[v * 2] : uv.getX(v), 1e5); KQ[o8 + 4] = q(F ? UA[v * 2 + 1] : uv.getY(v), 1e5);
      if (nor) { KQ[o8 + 5] = q(F ? NA[v * 3] : nor.getX(v), 100); KQ[o8 + 6] = q(F ? NA[v * 3 + 1] : nor.getY(v), 100); KQ[o8 + 7] = q(F ? NA[v * 3 + 2] : nor.getZ(v), 100); }
      let h = 0; for (let c = 0; c < 8; c++) h = (Math.imul(h, 31) + KQ[o8 + c]) | 0;
      const f = key.get(h);
      if (f === undefined) { key.set(h, v); continue; }
      let same = true; for (let c = 0; c < 8; c++) if (KQ[f * 8 + c] !== KQ[o8 + c]) { same = false; break; }
      if (same) join(f, v);
    }
    for (let i = 0; i + 2 < nv; i += 3) { join(i, i + 1); join(i + 1, i + 2); }
  } else {
    // (every triangle of the geometry joins its corners: a vertex shared with a range of another material too)
    const I = idx.array; for (let i = 0; i + 2 < idx.count; i += 3) { join(I[i], I[i + 1]); join(I[i + 1], I[i + 2]); }
  }
  for (let v = 0; v < nv; v++) par[v] = find(v);
  return par;
}

function fixGeometry(g, it, m, T, bad, root) {
  const { ranges, M } = it, pos = g.attributes.position, uv = g.attributes.uv, idx = g.index, nv = pos.count;
  const vid = (i) => (idx ? idx.getX(i) : i);
  // the measured faces by piece
  const n = m.area.length, pieceOf = new Int32Array(n), pieces = new Map();
  for (let k = 0; k < n; k++) { const p = root[vid(m.tri[k])]; pieceOf[k] = p; let l = pieces.get(p); if (!l) pieces.set(p, (l = [])); l.push(k); }
  const res = { a: 0, b: 0, left: 0, pieces: 0, split: 0 };
  const e = M.elements;   // (B: positions through the piece's linear transform only: a shared geometry's copies agree)
  const lin = (x, y, z, o) => { o[0] = e[0] * x + e[4] * y + e[8] * z; o[1] = e[1] * x + e[5] * y + e[9] * z; o[2] = e[2] * x + e[6] * y + e[10] * z; };
  const newUV = new Map();   // vertex → [u, v] (A) | for B: (vertex, axis) handled below
  const dupes = [];          // B: [source vertex, u, v, index position] for corners split
  const writes = [];         // B: [vertex, u, v]
  const remap = [];          // B: [index position, new vertex]
  const usedAxis = new Map();
  const q = new Float64Array(3), P = new Float64Array(9), U = new Float64Array(6), tmp = { area: [0], mu: [0], mv: [0] };
  for (const list of pieces.values()) {
    let nb = 0; for (const k of list) nb += bad[k];
    if (!nb) continue;
    res.pieces++;
    // (all the piece's faces in one material's range: the scales are that range's)
    const r0 = m.rg[list[0]]; if (list.some((k) => m.rg[k] !== r0)) { res.left += nb; continue; }
    const r = ranges[r0];
    // A: rescale U and V to the usual scale (the area-weighted median of what each face asks)
    const fu = [], fv = [];
    for (const k of list) { if (m.area[k] < MIN_A || m.mu[k] < 0 || !isFinite(m.mu[k]) || !(T[k] > 0)) continue; fu.push(m.mu[k] / (T[k] * r.rx), m.area[k]); fv.push(m.mv[k] / (T[k] * r.ry), m.area[k]); }
    const FU = wmedian(fu), FV = wmedian(fv);
    let leftA = Infinity;
    if (FU > 0 && FV > 0 && isFinite(FU) && isFinite(FV)) { leftA = 0; for (const k of list) if (m.area[k] >= MIN_A && m.mu[k] >= 0 && wrong(m.mu[k] / FU / r.rx, m.mv[k] / FV / r.ry, T[k])) leftA++; }
    // B: box projection in metres at the usual scale (per face: its dominant axis)
    let leftB = Infinity; const proj = [];
    if (leftA > 0) {
      leftB = 0;
      for (const k of list) {
        const i = m.tri[k];
        for (let j = 0; j < 3; j++) { const v = vid(i + j); lin(pos.getX(v), pos.getY(v), pos.getZ(v), q); P[j * 3] = q[0]; P[j * 3 + 1] = q[1]; P[j * 3 + 2] = q[2]; }
        const ax = P[3] - P[0], ay = P[4] - P[1], az = P[5] - P[2], bx = P[6] - P[0], by = P[7] - P[1], bz = P[8] - P[2];
        const nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
        const Ax = Math.abs(nx), Ay = Math.abs(ny), Az = Math.abs(nz);
        const axis = Ay >= Ax && Ay >= Az ? (ny >= 0 ? 2 : 3) : Ax >= Az ? (nx >= 0 ? 0 : 1) : (nz >= 0 ? 4 : 5);
        const Tk = T[k] > 0 ? T[k] : Math.sqrt(isFinite(m.mu[k]) && m.mu[k] > 0 ? (m.mu[k] / r.rx) * (m.mv[k] / r.ry) : 1);
        const uvs = [];
        for (let j = 0; j < 3; j++) {
          const x = P[j * 3], y = P[j * 3 + 1], z = P[j * 3 + 2];
          let u, w;
          if (axis === 0) { u = -z; w = y; } else if (axis === 1) { u = z; w = y; } else if (axis === 2) { u = x; w = -z; } else if (axis === 3) { u = x; w = z; } else if (axis === 4) { u = x; w = y; } else { u = -x; w = y; }
          const uu = u / (Tk * r.rx), vv = w / (Tk * r.ry); uvs.push(uu, vv); U[j * 2] = uu; U[j * 2 + 1] = vv;
        }
        if (m.area[k] >= MIN_A && m.mu[k] >= 0) { measure(P, U, tmp, 0); if (wrong(tmp.mu[0] / r.rx, tmp.mv[0] / r.ry, T[k])) leftB++; }
        proj.push([k, axis, uvs]);
      }
    }
    if (leftA <= leftB) {
      if (!isFinite(leftA)) { res.left += nb; continue; }
      const seenV = new Set();
      for (const k of list) for (let j = 0; j < 3; j++) { const v = vid(m.tri[k] + j); if (seenV.has(v)) continue; seenV.add(v); newUV.set(v, [uv.getX(v) * FU, uv.getY(v) * FV]); }
      // (a vertex of the piece in a face of another range: rescaled too, it is the same corner)
      res.a += nb - leftA; res.left += leftA;
    } else {
      for (const [k, axis, uvs] of proj) {
        const i = m.tri[k];
        for (let j = 0; j < 3; j++) {
          const v = vid(i + j), ua = usedAxis.get(v);
          if (ua === undefined) { usedAxis.set(v, { axis, u: uvs[j * 2], w: uvs[j * 2 + 1] }); writes.push([v, uvs[j * 2], uvs[j * 2 + 1]]); }
          else if (ua.axis !== axis || Math.abs(ua.u - uvs[j * 2]) > 1e-6 || Math.abs(ua.w - uvs[j * 2 + 1]) > 1e-6) {
            if (!idx) { writes.push([v, uvs[j * 2], uvs[j * 2 + 1]]); continue; }   // (cannot happen unwelded: each corner is its own)
            dupes.push([v, uvs[j * 2], uvs[j * 2 + 1], i + j]);
          }
        }
      }
      res.b += nb - leftB; res.left += leftB;
    }
  }
  for (const [v, [u, w]] of newUV) uv.setXY(v, u, w);
  for (const [v, u, w] of writes) uv.setXY(v, u, w);
  if (dupes.length) {
    // B's corners shared by faces of two axes: one copy per (vertex, uv), the faces after the first pointed at it
    res.split = dupes.length;
    const names = Object.keys(g.attributes), add = new Map(); let nn = nv;
    for (const d of dupes) { const k = d[0] + ':' + d[1].toFixed(6) + ':' + d[2].toFixed(6); if (!add.has(k)) add.set(k, { src: d[0], u: d[1], w: d[2], to: nn++ }); remap.push([d[3], add.get(k).to]); }
    for (const nm of names) {
      const a = g.attributes[nm], s = a.itemSize, A = new a.array.constructor(nn * s); A.set(a.array.subarray(0, nv * s));
      for (const x of add.values()) for (let c = 0; c < s; c++) A[x.to * s + c] = a.array[x.src * s + c];
      const b = new THREE.BufferAttribute(A, s, a.normalized); b.name = a.name; b.usage = a.usage; g.setAttribute(nm, b);
    }
    const U2 = g.attributes.uv; for (const x of add.values()) U2.setXY(x.to, x.u, x.w);
    const I = idx.array, I2 = new (nn > 65535 ? Uint32Array : I.constructor)(I.length); I2.set(I);
    for (const [at, to] of remap) I2[at] = to;
    g.setIndex(new THREE.BufferAttribute(I2, 1));
  }
  g.attributes.uv.needsUpdate = true;
  return res;
}
