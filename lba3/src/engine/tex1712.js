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
import { textures, layoutOf } from './textures.js';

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
  if (t.userData?.sheet) return null;   // (TEX-2612: a sheet of parts laid on corner by corner, the plants' green2612.js, is no tile)
  if (t.wrapS !== THREE.RepeatWrapping || t.wrapT !== THREE.RepeatWrapping) return null;
  if ((m.transparent && m.depthWrite === false) || m.alphaTest > 0 || m.visible === false) return null;
  if (t.matrixAutoUpdate) t.updateMatrix();
  const e = t.matrix.elements;
  if (Math.abs(e[1]) > 1e-6 || Math.abs(e[3]) > 1e-6 || !(Math.abs(e[0]) > 1e-6) || !(Math.abs(e[4]) > 1e-6)) return null;
  if (SKIP_TEX.test(t.name || '') || SKIP_TEX.test(m.name || '')) return null;
  return { src: t.source.uuid, rx: Math.abs(e[0]), ry: Math.abs(e[4]), au: e[0], bu: e[6], av: e[4], bv: e[7] };   // (the map's texture coordinate: au·u + bu, av·v + bv)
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

// ---- TEX-1712 (second pass, the coordinator's notes on the first pictures)
// (a: a small piece rescaled or projected starts at the tile's corner, where a block texture has its joint and its
//  clipped last course: a lintel's 16 cm face or its 6 cm top showed a dark joint band. For the generated block textures
//  (textures.js layouts: `stone`, `fortStone`), a piece smaller than a course or a block is moved within the tile so it
//  sits inside one stone — the scale is not changed, only where in the tile it falls)
let LAYOUTS = null;
function layoutFor(src) {
  if (!LAYOUTS) {
    LAYOUTS = new Map();
    try {
      for (const [nm, t] of Object.entries(textures())) {
        const L = t?.isTexture && t.source ? layoutOf(nm) : null;
        if (!L || (L.kind !== 'blocks' && L.kind !== 'blocks2') || !L.blocks?.length) continue;
        const N = L.N, rows = new Map();
        for (const b of L.blocks) {
          const y = b[1], h = Math.min(b[3] ?? L.rh, N - y);
          let row = rows.get(y);
          if (!row) rows.set(y, (row = { v0: t.flipY === false ? y / N : 1 - (y + h) / N, h: h / N, cells: [] }));
          row.cells.push([b[0] / N, b[2] / N]);
        }
        LAYOUTS.set(t.source.uuid, [...rows.values()]);
      }
    } catch (e) { /* (no layouts: no moving) */ }
  }
  return LAYOUTS.get(src);
}
const JOINT = 0.03;   // (a block's joint and rounded arris, in tile units, kept clear each way together)
// [shift along U, shift along V, U drawn in by] (shifts in texture units), for a piece covering s0..s1 (U) and t0..t1 (V)
function stoneShift(rows, s0, s1, t0, t1, squeeze) {   // (squeeze: false, or the least factor allowed)
  const e = t1 - t0, es = s1 - s0;
  if (!(e < 0.9)) return null;
  const tall = rows.reduce((m, r) => Math.max(m, r.h), 0);
  let fit = rows.filter((r) => r.h >= e + JOINT); if (!fit.length) fit = rows.filter((r) => r.h >= tall - 1e-6);
  const c = (t0 + t1) / 2, cs = (s0 + s1) / 2;
  const wrap = (d) => d - Math.round(d);
  // (the nearest course holding a block the piece fits in; else, when the piece is wider than every block, the widest
  //  block, the piece drawn in to fit it — at most SQUEEZE, a lintel's face then one stone — or centred on it)
  let best = null;
  for (const r of fit) {
    const dt = wrap(r.v0 + r.h / 2 - c);
    if (es < 0.9) for (const [x, w] of r.cells) if (w >= es + JOINT) { const ds = wrap(x + w / 2 - cs), sc = Math.abs(dt) + Math.abs(ds); if (!best || sc < best.sc) best = { sc, ds, dt, f: 1 }; }
  }
  if (best) return [best.ds, best.dt, 1];
  let row = null, dt = 0, bt = Infinity;
  for (const r of fit) { const d = wrap(r.v0 + r.h / 2 - c); if (Math.abs(d) < bt) { bt = Math.abs(d); row = r; dt = d; } }
  if (!(es < 0.9)) return [0, dt, 1];
  let W = null; for (const r of fit) for (const cell of r.cells) if (!W || cell[1] > W.w) W = { r, x: cell[0], w: cell[1] };
  const f = squeeze ? (W.w - JOINT) / es : 0;
  if (squeeze && f >= squeeze) return [wrap(W.x + W.w / 2 - cs), wrap(W.r.v0 + W.r.h / 2 - c), f];
  let ds = 0, bw = -1; for (const [x, w] of row.cells) if (w > bw) { bw = w; ds = wrap(x + w / 2 - cs); }
  return [ds, dt, 1];
}
const SQUEEZE = 1.4;
// a piece's new UVs ([u, v] pairs, edited in place) moved inside one stone of its block texture when it is small
// (squeeze: B's faces, true to scale both ways, may be drawn in along U to fit one block, by no more than the factor given)
function settle(r, list) { settleIn(r, list.map((w) => [w, 0])); }
function settleIn(r, refs, squeeze = false) {
  const rows = layoutFor(r.src); if (!rows || !r.au || !r.av) return;
  let s0 = Infinity, s1 = -Infinity, t0 = Infinity, t1 = -Infinity;
  for (const [a, o] of refs) { const s = r.au * a[o] + r.bu, t = r.av * a[o + 1] + r.bv; if (s < s0) s0 = s; if (s > s1) s1 = s; if (t < t0) t0 = t; if (t > t1) t1 = t; }
  const d = stoneShift(rows, s0, s1, t0, t1, squeeze); if (!d) return;
  const du = d[0] / r.au, dv = d[1] / r.av, uc = ((s0 + s1) / 2 - r.bu) / r.au, f = d[2];
  for (const [a, o] of refs) { a[o] = uc + (a[o] - uc) * f + du; a[o + 1] += dv; }
}
// (b: round shapes — domes, spheres, lathes, a cylinder's side, rocks — are not box-projected: B gives them flat facets
//  with seams. A piece is round when its corners' normals bend a little away from its faces' (smooth shading))
const ROUND_A = 0.2;   // m²: a round piece this big or bigger is never box-projected
function roundPiece(g, list, m, vid) {
  const nor = g.attributes.normal, pos = g.attributes.position;
  let smooth = 0, all = 0;
  for (const k of list) {
    const i = m.tri[k], a = vid(i), b = vid(i + 1), c = vid(i + 2);
    const ax = pos.getX(b) - pos.getX(a), ay = pos.getY(b) - pos.getY(a), az = pos.getZ(b) - pos.getZ(a);
    const bx = pos.getX(c) - pos.getX(a), by = pos.getY(c) - pos.getY(a), bz = pos.getZ(c) - pos.getZ(a);
    let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx; const l = Math.hypot(nx, ny, nz); if (!(l > 0)) continue;
    nx /= l; ny /= l; nz /= l; all++;
    // (a curved surface's corner normals lean 6°–32° off its faces; a welded box corner's ~55°, a flat face's 0°)
    if (nor) for (const v of [a, b, c]) { const d = Math.abs(nx * nor.getX(v) + ny * nor.getY(v) + nz * nor.getZ(v)); if (d < 0.995 && d > 0.85) { smooth++; break; } }
  }
  return all > 0 && smooth / all > 0.4;
}

// (and turned about an upright axis — a dome, a cap, a lathe's vase, an upright column: in the geometry's own space each
//  corner's normal points out from the axis through the piece's middle (an oval one's too, measured in its half-widths),
//  or up/down; a statue or a rock does not, it chooses as any piece)
const UPC = [0, 0];   // (upright's last axis, x and z in the geometry's space)
function upright(g, list, m, vid) {
  const nor = g.attributes.normal, pos = g.attributes.position; if (!nor) return false;
  const vs = [];
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  const step = Math.max(1, Math.floor(list.length / 300));
  for (let i = 0; i < list.length; i += step) for (let j = 0; j < 3; j++) { const v = vid(m.tri[list[i]] + j), x = pos.getX(v), z = pos.getZ(v); vs.push(v); if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z; }
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, ax = (x1 - x0) / 2, az = (z1 - z0) / 2; if (!(ax > 0 && az > 0)) return false;
  UPC[0] = cx; UPC[1] = cz;
  let ok = 0, all = 0;
  for (const v of vs) {
    const rx = (pos.getX(v) - cx) / ax, rz = (pos.getZ(v) - cz) / az, rl = Math.hypot(rx, rz);
    const nx = nor.getX(v), ny = nor.getY(v), nz = nor.getZ(v), nl = Math.hypot(nx, ny, nz); if (!(nl > 0)) continue;
    all++;
    if (Math.hypot(nx, nz) / nl < 0.08 || rl < 0.04) { ok++; continue; }
    const hx = nx * ax, hz = nz * az, hl = Math.hypot(hx, hz);
    if (Math.abs(rx * hz - rz * hx) / (rl * hl) < 0.2 && rx * hx + rz * hz > 0) ok++;
  }
  return all > 0 && ok / all >= 0.85;
}

// a geometry's UV pieces: per vertex, its piece's root (vertices joined by the triangles, and corners welded by place,
// UV and material, quantised and hashed, the hash's equals checked)
function piecesOf(g) {
  const pos = g.attributes.position, uv = g.attributes.uv, idx = g.index;
  const nv = pos.count, par = new Int32Array(nv); for (let i = 0; i < nv; i++) par[i] = i;
  const find = (a) => { while (par[a] !== a) { par[a] = par[par[a]]; a = par[a]; } return a; };
  const join = (a, b) => { a = find(a); b = find(b); if (a !== b) par[a] = b; };
  // corners welded by place, UV and material, and normals less than 53° apart (a flat-shaded dome's facets meet with one
  // place and UV but two normals a little apart, and are one piece — one scale for all of them, else each facet took its
  // own and the pattern broke at every edge: Zeelich's glass dome; an indexed geometry's too, mergeStatic keeps a flat
  // facet's corners apart. A coarse rock's facets, further apart, stay apart: welded, a big rock took one scale of its
  // own, 12 m per repeat against 1.8 m round it, Hamalayi. A box's faces stay apart)
  const gid = new Int32Array(nv);
  for (const gr of g.groups || []) { const n = idx ? idx.count : nv, e = Math.min(n, gr.start + gr.count); for (let i = gr.start; i < e; i++) gid[idx ? idx.getX(i) : i] = (gr.materialIndex ?? 0) + 1; }
  const q = (v, s) => Math.round(v * s) | 0, nor = g.attributes.normal;
  const near = (a, b) => !nor || nor.getX(a) * nor.getX(b) + nor.getY(a) * nor.getY(b) + nor.getZ(a) * nor.getZ(b) > 0.6 * Math.hypot(nor.getX(a), nor.getY(a), nor.getZ(a)) * Math.hypot(nor.getX(b), nor.getY(b), nor.getZ(b));
  const PA = pos.array, UA = uv.array, F = PA instanceof Float32Array && UA instanceof Float32Array && !pos.normalized && !uv.normalized;
  const key = new Map(), KQ = new Int32Array(nv * 6);
  for (let v = 0; v < nv; v++) {
    const o6 = v * 6;
    KQ[o6] = q(F ? PA[v * 3] : pos.getX(v), 1e4); KQ[o6 + 1] = q(F ? PA[v * 3 + 1] : pos.getY(v), 1e4); KQ[o6 + 2] = q(F ? PA[v * 3 + 2] : pos.getZ(v), 1e4);
    KQ[o6 + 3] = q(F ? UA[v * 2] : uv.getX(v), 1e5); KQ[o6 + 4] = q(F ? UA[v * 2 + 1] : uv.getY(v), 1e5); KQ[o6 + 5] = gid[v];
    let h = 0; for (let c = 0; c < 6; c++) h = (Math.imul(h, 31) + KQ[o6 + c]) | 0;
    const f = key.get(h);
    if (f === undefined) { key.set(h, v); continue; }
    let same = true; for (let c = 0; c < 6; c++) if (KQ[f * 6 + c] !== KQ[o6 + c]) { same = false; break; }
    if (same && near(f, v)) join(f, v);
  }
  if (!idx) { for (let i = 0; i + 2 < nv; i += 3) { join(i, i + 1); join(i + 1, i + 2); } }
  else {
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
    let FU = wmedian(fu), FV = wmedian(fv);
    let leftA = Infinity;
    const fitsA = (FU, FV) => { let n = 0; for (const k of list) if (m.area[k] >= MIN_A && m.mu[k] >= 0 && wrong(m.mu[k] / FU / r.rx, m.mv[k] / FV / r.ry, T[k])) n++; return n; };
    if (FU > 0 && FV > 0 && isFinite(FU) && isFinite(FV)) { leftA = 0; for (const k of list) if (m.area[k] >= MIN_A && m.mu[k] >= 0 && wrong(m.mu[k] / FU / r.rx, m.mv[k] / FV / r.ry, T[k])) leftA++; }
    // B: box projection in metres at the usual scale (per face: its dominant axis). Not for a round piece (smooth-shaded,
    // turned about an upright axis, 0.2 m² or more): C below instead. A small round piece — a chain link, a knob, a
    // rung's end — is box-projected as before: its seams are too small to see
    let flat = 0, pa = 0; for (const k of list) { if (!isFinite(m.mu[k]) || !isFinite(m.mv[k])) flat++; pa += m.area[k] > 0 ? m.area[k] : 0; }
    const round = pa >= ROUND_A && roundPiece(g, list, m, vid) && upright(g, list, m, vid);
    // (round: A at its own courses, or C below, whichever leaves fewer faces wrong)
    if (round && !flat && isFinite(leftA)) {
      // (rescaled along its own courses: the finer of its two repeats kept — a dome's rings of stone stay rings, as many
      //  as before when they are not finer than 1/1.6 of the usual size — and the other made the same, so a block is not
      //  drawn out round the dome; the usual size alone made a small cap one big course)
      const a = [], b = [], t = [];
      for (const k of list) { if (m.area[k] < MIN_A || m.mu[k] < 0 || !isFinite(m.mu[k]) || !(T[k] > 0)) continue; a.push(m.mu[k] / r.rx, m.area[k]); b.push(m.mv[k] / r.ry, m.area[k]); t.push(T[k], m.area[k]); }
      const Am = wmedian(a), Bm = wmedian(b), Tm = wmedian(t), own = Math.min(Tm, Math.max(Tm / 1.6, Math.min(Am, Bm)));
      if (own > 0 && Am > 0 && Bm > 0) { FU = Am / own; FV = Bm / own; leftA = fitsA(FU, FV); }
    }
    let leftB = Infinity; const proj = [];
    if (leftA > 0) {
      leftB = 0;
      // (one scale for a small piece: a lintel's face whose two triangles fall in two 8 m cells is one stone, not two
      //  halves at two scales; a big piece follows its cells)
      const tp = []; for (const k of list) if (T[k] > 0 && m.area[k] > 0) tp.push(T[k], m.area[k]);
      const TP = tp.length && pa < 4 ? wmedian(tp) : NaN;
      // C, for a round piece: wrapped round its upright axis instead of boxed — its sides by the arc round the axis (at
      // each face's own radius) and the length up the side, its flat tops and undersides from above — so a dome's or a
      // ring's band has no facet seams: the courses run unbroken, the joints only move between rings, as a mason's do,
      // and where the wrap closes
      // (a top or underside runs its courses along the piece's longer way across: a step or a sill along its length)
      let ex0 = Infinity, ex1 = -Infinity, ez0 = Infinity, ez1 = -Infinity;
      for (const k of list) for (let j = 0; j < 3; j++) { const v = vid(m.tri[k] + j); lin(pos.getX(v), pos.getY(v), pos.getZ(v), q); if (q[0] < ex0) ex0 = q[0]; if (q[0] > ex1) ex1 = q[0]; if (q[2] < ez0) ez0 = q[2]; if (q[2] > ez1) ez1 = q[2]; }
      const alongZ = ez1 - ez0 > ex1 - ex0;
      let cyl = null;
      if (round) {
        lin(0, 1, 0, q); const a = [q[0], q[1], q[2]], al = Math.hypot(a[0], a[1], a[2]); a[0] /= al; a[1] /= al; a[2] /= al;
        lin(1, 0, 0, q); let d = q[0] * a[0] + q[1] * a[1] + q[2] * a[2]; const e1 = [q[0] - d * a[0], q[1] - d * a[1], q[2] - d * a[2]], el = Math.hypot(e1[0], e1[1], e1[2]); e1[0] /= el; e1[1] /= el; e1[2] /= el;
        const e2 = [a[1] * e1[2] - a[2] * e1[1], a[2] * e1[0] - a[0] * e1[2], a[0] * e1[1] - a[1] * e1[0]];
        lin(UPC[0], 0, UPC[1], q); const c = [q[0], q[1], q[2]];
        // (the length up the side: the piece's corners by height, then radius, each its distance from the one below
        //  added — the profile of a dome, a cap, a ring — so a course runs on unbroken from ring to ring)
        const prof = new Map();
        for (const k of list) { const i = m.tri[k]; for (let j = 0; j < 3; j++) { const v = vid(i + j); lin(pos.getX(v), pos.getY(v), pos.getZ(v), q); const dx = q[0] - c[0], dy = q[1] - c[1], dz = q[2] - c[2], h = dx * a[0] + dy * a[1] + dz * a[2], rr = Math.hypot(dx * e1[0] + dy * e1[1] + dz * e1[2], dx * e2[0] + dy * e2[1] + dz * e2[2]); prof.set(Math.round(h * 1e3) + ',' + Math.round(rr * 1e3), [h, rr]); } }
        const pts = [...prof.entries()].sort((x, y) => x[1][0] - y[1][0] || x[1][1] - y[1][1]);
        const S = new Map(); let sAcc = 0; for (let i = 0; i < pts.length; i++) { if (i) sAcc += Math.hypot(pts[i][1][0] - pts[i - 1][1][0], pts[i][1][1] - pts[i - 1][1][1]); S.set(pts[i][0], sAcc); }
        // (a piece with an inside and an outside — a thick ring, a tube — zig-zags between them: its height up the side
        //  instead, face by face)
        let h0 = Infinity, h1 = -Infinity, r0 = Infinity, r1 = -Infinity; for (const [, [h, rr]] of pts) { h0 = Math.min(h0, h); h1 = Math.max(h1, h); r0 = Math.min(r0, rr); r1 = Math.max(r1, rr); }
        cyl = { a, e1, e2, c, S: sAcc <= 1.5 * (h1 - h0 + r1 - r0) + 1e-6 ? S : null };
      }
      for (const k of list) {
        const i = m.tri[k];
        for (let j = 0; j < 3; j++) { const v = vid(i + j); lin(pos.getX(v), pos.getY(v), pos.getZ(v), q); P[j * 3] = q[0]; P[j * 3 + 1] = q[1]; P[j * 3 + 2] = q[2]; }
        const ax = P[3] - P[0], ay = P[4] - P[1], az = P[5] - P[2], bx = P[6] - P[0], by = P[7] - P[1], bz = P[8] - P[2];
        const nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
        const Ax = Math.abs(nx), Ay = Math.abs(ny), Az = Math.abs(nz);
        let axis = Ay >= Ax && Ay >= Az ? (ny >= 0 ? 2 : 3) : Ax >= Az ? (nx >= 0 ? 0 : 1) : (nz >= 0 ? 4 : 5);
        let slope = 1;   // (C: a side facing out from the axis — not up, not along the way round — wrapped)
        if (cyl) {
          const nl = Math.hypot(nx, ny, nz), na = (nx * cyl.a[0] + ny * cyl.a[1] + nz * cyl.a[2]) / nl;
          const mx = (P[0] + P[3] + P[6]) / 3 - cyl.c[0], my = (P[1] + P[4] + P[7]) / 3 - cyl.c[1], mz = (P[2] + P[5] + P[8]) / 3 - cyl.c[2];
          const p1 = mx * cyl.e1[0] + my * cyl.e1[1] + mz * cyl.e1[2], p2 = mx * cyl.e2[0] + my * cyl.e2[1] + mz * cyl.e2[2];
          const n1 = (nx * cyl.e1[0] + ny * cyl.e1[1] + nz * cyl.e1[2]) / nl, n2 = (nx * cyl.e2[0] + ny * cyl.e2[1] + nz * cyl.e2[2]) / nl;
          if (Math.abs(na) < 0.7 && Math.abs(p1 * n2 - p2 * n1) < 0.5 * Math.hypot(p1, p2) * Math.hypot(n1, n2)) { axis = 6; slope = Math.sqrt(1 - na * na); }
        }
        const Tk = TP > 0 ? TP : T[k] > 0 ? T[k] : Math.sqrt(isFinite(m.mu[k]) && m.mu[k] > 0 ? (m.mu[k] / r.rx) * (m.mv[k] / r.ry) : 1);
        const uvs = []; let th0 = NaN, rf = 0;
        // (C's radius for a face: the mean of its lowest and its highest corners' radii, so a quad's two triangles take the
        //  same one and meet without a step)
        if (axis === 6) {
          const hh = [], rr = [];
          for (let j = 0; j < 3; j++) { const dx = P[j * 3] - cyl.c[0], dy = P[j * 3 + 1] - cyl.c[1], dz = P[j * 3 + 2] - cyl.c[2]; hh.push(dx * cyl.a[0] + dy * cyl.a[1] + dz * cyl.a[2]); rr.push(Math.hypot(dx * cyl.e1[0] + dy * cyl.e1[1] + dz * cyl.e1[2], dx * cyl.e2[0] + dy * cyl.e2[1] + dz * cyl.e2[2])); }
          const lo = Math.min(...hh), hi = Math.max(...hh), eps = 1e-3 + (hi - lo) * 0.01;
          let rl = 0, nl = 0, rh = 0, nh = 0; for (let j = 0; j < 3; j++) { if (hh[j] - lo <= eps) { rl += rr[j]; nl++; } if (hi - hh[j] <= eps) { rh += rr[j]; nh++; } }
          rf = (rl / nl + rh / nh) / 2;
        }
        for (let j = 0; j < 3; j++) {
          const x = P[j * 3], y = P[j * 3 + 1], z = P[j * 3 + 2];
          let u, w;
          if (axis === 6) {
            const dx = x - cyl.c[0], dy = y - cyl.c[1], dz = z - cyl.c[2];
            let th = Math.atan2(dx * cyl.e2[0] + dy * cyl.e2[1] + dz * cyl.e2[2], dx * cyl.e1[0] + dy * cyl.e1[1] + dz * cyl.e1[2]);
            if (j === 0) th0 = th; else { if (th - th0 > Math.PI) th -= 2 * Math.PI; else if (th0 - th > Math.PI) th += 2 * Math.PI; }
            const h = dx * cyl.a[0] + dy * cyl.a[1] + dz * cyl.a[2], rr = Math.hypot(dx * cyl.e1[0] + dy * cyl.e1[1] + dz * cyl.e1[2], dx * cyl.e2[0] + dy * cyl.e2[1] + dz * cyl.e2[2]);
            u = -th * rf; w = (cyl.S && cyl.S.get(Math.round(h * 1e3) + ',' + Math.round(rr * 1e3))) ?? h / slope;
          } else if (axis === 0) { u = -z; w = y; } else if (axis === 1) { u = z; w = y; } else if (axis === 2) { if (alongZ) { u = z; w = x; } else { u = x; w = -z; } } else if (axis === 3) { if (alongZ) { u = -z; w = x; } else { u = x; w = z; } } else if (axis === 4) { u = x; w = y; } else { u = -x; w = y; }
          const uu = u / (Tk * r.rx), vv = w / (Tk * r.ry); uvs.push(uu, vv); U[j * 2] = uu; U[j * 2 + 1] = vv;
        }
        // (fl: the least the stone squeeze may draw this face in along U and leave it right — a facet tilted from its
        //  axis is already longer one way, and squeezed past 1.5×: Hamalayi's rocks)
        let fl = 0;
        if (m.area[k] >= MIN_A && m.mu[k] >= 0) {
          measure(P, U, tmp, 0); const mu = tmp.mu[0] / r.rx, mv = tmp.mv[0] / r.ry;
          if (wrong(mu, mv, T[k])) leftB++; else fl = Math.max(mu / (ANISO * mv), T[k] > 0 ? mu * mv / (OUT * T[k]) ** 2 : 0);
        }
        proj.push([k, axis, uvs, fl]);
      }
    }
    if (leftA <= leftB) {
      if (!isFinite(leftA)) { res.left += nb; continue; }
      const seenV = new Set(), mine = [];
      for (const k of list) for (let j = 0; j < 3; j++) { const v = vid(m.tri[k] + j); if (seenV.has(v)) continue; seenV.add(v); const w = [uv.getX(v) * FU, uv.getY(v) * FV]; newUV.set(v, w); mine.push(w); }
      settle(r, mine);
      // (a vertex of the piece in a face of another range: rescaled too, it is the same corner)
      res.a += nb - leftA; res.left += leftA;
    } else {
      // (each axis's faces of the piece moved together, inside one stone when small)
      for (let ax = 0; ax < 7; ax++) { const grp = []; let fl = 1 / SQUEEZE; for (const p of proj) if (p[1] === ax) { if (p[3] > fl) fl = p[3]; for (let j = 0; j < 3; j++) grp.push([p[2], j * 2]); } if (grp.length) settleIn(r, grp, ax !== 6 && fl < 1 ? fl : false); }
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
