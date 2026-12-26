// BANK-512 (GEN-323 plan P-D; FEEDBACK-REGISTRY row 100, "a black band under the platform"; docs/lba-maturity/BANK-512.md):
// a bank of ground standing in front of a wall face, in every area.
//
// The terrain is a grid of triangles (Citadel's 0.93 m, the Desert's, the Hamalayi's, each isle's ~1.7 m). Where a wall,
// a quay, a terrace or a house stands at a step in the ground (high behind it, low in front), the grid's last point
// behind the face and its first point out are joined by one steep triangle. When the point behind lies close to the face
// (or the face leans back, battered), that triangle leans out past the face: a thin, near-vertical skin of ground in front
// of the masonry, drawn dark (a steep slope takes the rock and little light), where the wall should be seen. WALL-306
// moved one face out over its bank (island.js); every other wall had the same band.
//
// The rule, once per area when it is built (main.js for Citadel, regions.js finish() for the others): every steep grid
// triangle (slope 2.5 or more) that stands in front of a static, drawn, textured face, within 0.15 m of it and over the
// face's height there (a sample of the face is hidden by it), with the steep triangles joined to it on the same slope in
// front of that face, is drawn as that face's masonry instead, where a wall stands behind it (backed(): a natural cliff
// round a narrow piece stays ground). The very same triangle, with the face's material, its texture coordinates
// continued from the face's (as if the wall's stones ran on over the bank) and its other attributes as at the nearest
// point of the face: appended to the face's own geometry (no draw call added: the face is drawn, or batched, as before),
// or, for a geometry other meshes share, a mesh of the area's that the draw batches gather (drawbatch.js). The terrain
// stops drawing it (Terrain.hideTris). Nothing moves: the heights, the colliders, every height query (walking, the
// scatter, the sea's foam, a save's spot) are what they were, so no path, pocket or step changes; the bank simply reads
// as the wall's foot where it was a dark band. Left alone: rocks (set in the ground by design), things that move or come
// and go (vehicles, doors, lifts, a `keep` part), plain-colour pieces (a sculpture set in its rock, as the Desert's
// School mask: continued over the bank, its colour would stand as a flat slab).
// `?bank512=old`: the pass does not run (the geometry exactly as before).
import * as THREE from 'three';
import { MAX_SLOPE } from './physics.js';

export const BANK512 = !(typeof location !== 'undefined' && /[?&]bank512=old\b/.test(location.search));
export const BANKFIT = !(typeof location !== 'undefined' && /[?&]bankfit=old\b/.test(location.search));   // (BANKFIT-612, below)
export const BANK_LOG = [];   // ({ area, ms, faces, tris, unbacked, meshes, appended, extra, hidden, by }: one per pass, for the tests)

const STEEP = 2.5;                    // a grid triangle this steep (rise / run) or more is a bank's (natural ground stays under it)
const WALK = MAX_SLOPE;               // steeper, nobody stands on it (a face hidden by walkable ground is set in it by design)
const NEAR = 0.02, OUT = 0.15;        // a face sample is hidden by a bank when the ground 2 cm out stands over it and 15 cm out under it
const RISE = 3;                       // ... and the ground falls at least 3 m per metre between the two (a thin, near-vertical skin)
const STEP = 0.1;                     // the face's samples, m apart
const WATER = -0.2;                   // under the sea's surface the water is seen, not the face
const FLOOD = 4;                      // the steep triangles joined to a hidden one, this many edges away at most

const ROCK = /rock|boulder|scree|pebble|cliff|crag|stones$/i, MOVES = /shuttle|ship|boat|ferry|barge|skiff|cart|lift|vehicle|train|crane|winch|balloon|drone|cable|(door|gate|leaf|hatch)s?$/i;
const shownIn = (o, root) => { for (let p = o; p && p !== root; p = p.parent) if (!p.visible) return false; return true; };
function staticPiece(o, root) {
  if (!o.isMesh || o.isSkinnedMesh || o.isInstancedMesh || o.isBatchedMesh || o.isSprite || o.name === 'terrain' || o.userData.shadowProxy || o.userData.drawBatch) return false;
  const m = o.material, g = o.geometry;
  if (!m || Array.isArray(m) || !g?.attributes?.position || m.transparent || m.depthWrite === false || m.alphaTest > 0 || m.visible === false || m.colorWrite === false) return false;
  if (!o.frustumCulled || g.drawRange.start !== 0 || g.drawRange.count !== Infinity || (g.morphAttributes && Object.keys(g.morphAttributes).length)) return false;
  for (const a of Object.values(g.attributes)) if (a.isInterleavedBufferAttribute) return false;
  if (g.index?.isInterleavedBufferAttribute) return false;
  if (g.userData?.rock || o.userData.noBank) return false;   // (a rock sits in the ground by design; noBank: desertblend2212.js, Desert Island's ring)
  if (!m.map || m.userData.noBank) return false;   // (TEX-2612 noBank: the School's mask wears a carved stone's tile now)
    // (a plain-colour piece, a sculpture or a post set in the ground by design (the Desert's School mask in its rock wall): continued over the bank, its colour would stand as a flat slab)
  // (a part that moves or toggles; a rock (it sits in the ground by design); a vehicle, a door or a lift, which come and go)
  for (let p = o; p && p !== root; p = p.parent) if (p.userData.keep || ROCK.test(p.name) || MOVES.test(p.name)) return false;
  for (let p = o.parent; p; p = p.parent) if (p.isBone || p.isSkinnedMesh) return false;
  return shownIn(o, root) && o.matrixWorld.elements.every(Number.isFinite);
}

// one terrain's grid, in world space: its height at x, z and the triangle there
function grid(gr) {
  const T = gr.userData.terrain, wp = new THREE.Vector3().setFromMatrixPosition(gr.matrixWorld);
  const R = { T, gr, segs: T.segs, n: T.segs + 1, st: T.step, x0: T.x0 + wp.x, z0: T.z0 + wp.z, oy: wp.y, H: T.heights, id: -1 };
  R.x1 = R.x0 + R.st * R.segs; R.z1 = R.z0 + R.st * R.segs;
  const n = R.n, H = R.H, S = R.segs;
  // every triangle's slope (2: steep, a bank's; 1: steeper than he walks); the cells that hold a steep one
  R.steep = new Uint8Array(S * S * 2); R.cell = new Uint8Array(S * S); let any = 0;
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const h00 = H[j * n + i], h10 = H[j * n + i + 1], h01 = H[(j + 1) * n + i], h11 = H[(j + 1) * n + i + 1];
    const s0 = Math.hypot(h10 - h00, h01 - h00) / R.st, s1 = Math.hypot(h11 - h01, h11 - h10) / R.st;
    if (s0 >= STEEP) { R.steep[(j * S + i) * 2] = 2; R.cell[j * S + i] = 1; any++; } else if (s0 >= WALK) R.steep[(j * S + i) * 2] = 1;
    if (s1 >= STEEP) { R.steep[(j * S + i) * 2 + 1] = 2; R.cell[j * S + i] = 1; any++; } else if (s1 >= WALK) R.steep[(j * S + i) * 2 + 1] = 1;
  }
  R.any = any;
  return R;
}
// the height at x, z (the grid's own triangles, as Terrain.heightAt), R.id the triangle; null off the grid
function hAt(R, x, z) {
  if (x < R.x0 || z < R.z0 || x >= R.x1 || z >= R.z1) return null;
  const gx = (x - R.x0) / R.st, gz = (z - R.z0) / R.st, i = Math.floor(gx), j = Math.floor(gz), fx = gx - i, fz = gz - j, n = R.n, H = R.H;
  const h00 = H[j * n + i], h10 = H[j * n + i + 1], h01 = H[(j + 1) * n + i], h11 = H[(j + 1) * n + i + 1];
  if (fx + fz < 1) { R.id = (j * R.segs + i) * 2; return h00 + (h10 - h00) * fx + (h01 - h00) * fz + R.oy; }
  R.id = (j * R.segs + i) * 2 + 1; return h11 + (h01 - h11) * (1 - fx) + (h10 - h11) * (1 - fz) + R.oy;
}
// a triangle's three corners in world space, in the terrain's own (upward) winding
function corners(R, id) {
  const half = id & 1, cell = id >> 1, i = cell % R.segs, j = (cell - i) / R.segs, n = R.n, H = R.H, st = R.st;
  const P = (a, b) => new THREE.Vector3(R.x0 + (i + a) * st, H[(j + b) * n + i + a] + R.oy, R.z0 + (j + b) * st);
  return half ? [P(1, 1), P(1, 0), P(0, 1)] : [P(0, 0), P(0, 1), P(1, 0)];
}
// the triangles sharing an edge with one
function neighbours(R, id) {
  const half = id & 1, cell = id >> 1, i = cell % R.segs, j = (cell - i) / R.segs, S = R.segs, out = [];
  const add = (a, b, h) => { if (a >= 0 && b >= 0 && a < S && b < S) out.push((b * S + a) * 2 + h); };
  if (half) { add(i + 1, j, 0); add(i, j + 1, 0); add(i, j, 0); } else { add(i, j - 1, 1); add(i - 1, j, 1); add(i, j, 1); }
  return out;
}

export function bankMasonry(root, { area = root?.name || '?', batch = root } = {}) {
  if (!BANK512 || !root) return null;
  const t0 = performance.now();
  root.updateMatrixWorld(true);
  const terrains = [];
  root.traverse((o) => { if (o.isGroup && o.name === 'terrain' && o.userData.terrain && o.userData.full) terrains.push(grid(o)); });
  const stat = { area, ms: 0, faces: 0, tris: 0, unbacked: 0, meshes: 0, appended: 0, extra: 0, hidden: 0, by: [] };
  if (!terrains.some((R) => R.any)) { stat.ms = Math.round(performance.now() - t0); BANK_LOG.push(stat); return stat; }
  const at = (x, z) => { for (const R of terrains) if (x >= R.x0 && z >= R.z0 && x < R.x1 && z < R.z1) return R; return null; };
  const meshes = [];
  root.traverse((o) => { if (staticPiece(o, root)) meshes.push(o); });
  // per terrain: triangle id → { votes: Map(faceKey → n), face }
  const pick = new Map();   // (R → Map(id → { n, f }))
  const v = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  const faces = [];   // { o, t (the triangle's first index position), nx, nz (outward, horizontal), u0, u1 (its extent along the face) }
  // every upright face triangle near a steep one, in 1 m cells: what stands behind a bank (backed())
  const WT = [], wcell = new Map(), wkey = (i, j) => i * 1000003 + j;
  for (const o of meshes) {
    const g = o.geometry, pos = g.attributes.position, idx = g.index, total = idx ? idx.count : pos.count, M = o.matrixWorld;
    const rr = g.userData?.rockRanges, m = o.material;
    const sides = m.side === THREE.DoubleSide ? [1, -1] : [((m.side === THREE.BackSide) !== (M.determinant() < 0)) ? -1 : 1];
    for (let t = 0; t + 2 < total; t += 3) {
      if (rr && rr.some(([a, b]) => t >= a && t < b)) continue;
      for (let k = 0; k < 3; k++) v[k].fromBufferAttribute(pos, idx ? idx.getX(t + k) : t + k).applyMatrix4(M);
      const ux = v[1].x - v[0].x, uy = v[1].y - v[0].y, uz = v[1].z - v[0].z, wx = v[2].x - v[0].x, wy = v[2].y - v[0].y, wz = v[2].z - v[0].z;
      let nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx; const L = Math.hypot(nx, ny, nz);
      if (L < 0.04) continue;   // (under 0.02 m²)
      nx /= L; ny /= L; nz /= L;
      if (Math.abs(ny) > 0.5) continue;   // (upright: a battered wall too)
      const x0 = Math.min(v[0].x, v[1].x, v[2].x) - OUT, x1 = Math.max(v[0].x, v[1].x, v[2].x) + OUT, z0 = Math.min(v[0].z, v[1].z, v[2].z) - OUT, z1 = Math.max(v[0].z, v[1].z, v[2].z) + OUT;
      const R = at((x0 + x1) / 2, (z0 + z1) / 2); if (!R) continue;
      // (only near a steep triangle)
      let near = false;
      const i0 = Math.max(0, Math.floor((x0 - R.x0) / R.st)), i1 = Math.min(R.segs - 1, Math.floor((x1 - R.x0) / R.st)), j0 = Math.max(0, Math.floor((z0 - R.z0) / R.st)), j1 = Math.min(R.segs - 1, Math.floor((z1 - R.z0) / R.st));
      for (let j = j0; j <= j1 && !near; j++) for (let i = i0; i <= i1; i++) if (R.cell[j * R.segs + i]) { near = true; break; }
      if (!near) continue;
      { const w = WT.length / 9; WT.push(v[0].x, v[0].y, v[0].z, v[1].x, v[1].y, v[1].z, v[2].x, v[2].y, v[2].z);
        for (let i = Math.floor(x0 + OUT); i <= Math.floor(x1 - OUT); i++) for (let j = Math.floor(z0 + OUT); j <= Math.floor(z1 - OUT); j++) { const k = wkey(i, j); let L = wcell.get(k); if (!L) wcell.set(k, L = []); L.push(w); } }
      const hL = Math.hypot(nx, nz);
      const lu = Math.hypot(ux, uy, uz), lw = Math.hypot(wx, wy, wz), na = Math.max(1, Math.ceil(lu / STEP)), nb = Math.max(1, Math.ceil(lw / STEP));
      for (const s of sides) {
        const ox = (s * nx) / hL, oz = (s * nz) / hL;
        let F = null;
        for (let ia = 0; ia <= na; ia++) for (let ib = 0; ib <= nb - (ia * nb) / na; ib++) {
          const a = ia / na, b = ib / nb; if (a + b > 1.0001) continue;
          const qx = v[0].x + ux * a + wx * b, qy = v[0].y + uy * a + wy * b, qz = v[0].z + uz * a + wz * b;
          if (qy < WATER) continue;
          const hn = hAt(R, qx + ox * NEAR, qz + oz * NEAR); if (hn == null || hn <= qy) continue;
          const ho = hAt(R, qx + ox * OUT, qz + oz * OUT); if (ho == null || ho >= qy || hn - ho < RISE * (OUT - NEAR)) continue;
          // hidden by a bank: the triangles over this sample between 2 and 15 cm out
          if (!F) {
            const px = -oz, pz = ox, us = [0, 1, 2].map((k) => v[k].x * px + v[k].z * pz);
            F = { o, t, nx: ox, nz: oz, u0: Math.min(...us), u1: Math.max(...us), R, n: 0, px: v[0].x, pz: v[0].z, y0: Math.min(v[0].y, v[1].y, v[2].y), y1: Math.max(v[0].y, v[1].y, v[2].y) };
            faces.push(F);
          }
          F.n++;
          let P = pick.get(R); if (!P) pick.set(R, P = new Map());
          for (const d of [0.02, 0.05, 0.08, 0.11, 0.14]) {
            const h = hAt(R, qx + ox * d, qz + oz * d); if (h == null || h <= qy || !R.steep[R.id]) continue;   // (steeper than he walks: walkable ground over Q (a lip, a slope) is the ground a face is set in)
            let e = P.get(R.id); if (!e) P.set(R.id, e = { votes: new Map() });
            e.votes.set(F, (e.votes.get(F) || 0) + 1);
          }
        }
      }
    }
  }
  stat.faces = faces.length;
  // a bank's triangle is re-skinned only where a wall stands behind it. From points over the triangle (its middle and six
  // more), on the line through each along a face's normal (from 1.5 m out, for a point already behind the face, to 3.3 m
  // in; the normals of every face it hides, for a triangle across a corner), a face triangle is met: from three of the
  // seven (a point under the sea's surface counts: the water is seen there), or from at least two with every point
  // higher than the lowest of them met too (a wall's foot: the bank's
  // lower part runs on down the slope under the wall, as a plinth). A natural cliff round a narrow piece (a door's jamb
  // cut in the rock: points beside it at the same height meet nothing) stays ground: it is no bank in front of a wall
  const stamp = new Uint32Array(WT.length / 9 + 1); let st = 0;
  const BARY = [[1 / 3, 1 / 3], [0.7, 0.15], [0.15, 0.7], [0.15, 0.15], [0.15, 0.425], [0.425, 0.15], [0.425, 0.425]];
  const meets = (ox, oy, oz, dx, dz) => {   // (a face triangle on the line from (ox, oy, oz) along (dx, 0, dz), 0-4.8 m)
    st++;
    for (let t = 0; t <= 4.8; t += 0.25) {
      const L = wcell.get(wkey(Math.floor(ox + dx * t), Math.floor(oz + dz * t))); if (!L) continue;
      for (const w of L) {
        if (stamp[w] === st) continue; stamp[w] = st;
        const q = w * 9, ax = WT[q], ay = WT[q + 1], az = WT[q + 2];
        const e1x = WT[q + 3] - ax, e1y = WT[q + 4] - ay, e1z = WT[q + 5] - az, e2x = WT[q + 6] - ax, e2y = WT[q + 7] - ay, e2z = WT[q + 8] - az;
        const px = -dz * e2y, py = dz * e2x - dx * e2z, pz = dx * e2y;   // (direction × e2; the direction has no y)
        const det = e1x * px + e1y * py + e1z * pz; if (Math.abs(det) < 1e-9) continue;
        const tx = ox - ax, ty = oy - ay, tz = oz - az, u = (tx * px + ty * py + tz * pz) / det; if (u < 0 || u > 1) continue;
        const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x;
        const vv = (dx * qx + dz * qz) / det; if (vv < 0 || u + vv > 1) continue;
        const d = (e2x * qx + e2y * qy + e2z * qz) / det; if (d >= 0 && d <= 4.8) return true;
      }
    }
    return false;
  };
  const backed = (cs, Fs) => {
    const pts = BARY.map(([wa, wb]) => { const wc = 1 - wa - wb; return [cs[0].x * wa + cs[1].x * wb + cs[2].x * wc, cs[0].y * wa + cs[1].y * wb + cs[2].y * wc, cs[0].z * wa + cs[1].z * wb + cs[2].z * wc]; });
    const ok = pts.map(([x, y, z]) => y < WATER || Fs.some((F) => meets(x + F.nx * 1.5, y, z + F.nz * 1.5, -F.nx, -F.nz)));   // (under the sea's surface the water is seen)
    const got = ok.filter(Boolean).length;
    if (got >= 3) return true;
    if (got < 2) return false;
    const low = Math.min(...pts.filter((_, i) => ok[i]).map((q) => q[1]));
    return pts.every((q, i) => ok[i] || q[1] < low - 1e-6);
  };
  // each triangle to the face that hides it most; then the steep triangles joined to it on that slope, in front of the face
  const chosen = new Map();   // (R → Map(id → face))
  // (BANKFIT-612: only a face of some size, reaching down to the bank's foot, lends its masonry. A plank's edge (2 cm), a
  //  deck's edge (10 cm high) or a lamp's plinth standing 3.2 m up the slope, stretched over a 6-12 m bank, read as a pale
  //  sliver (Mosquibee's lower step and hill terrace). Masonry faces are 0.3 m wide and more (the quays' blocks) and
  //  reach the foot (one triangle each on the Citadel and Otringal quays, hidden by no face, stays ground). Such a triangle goes to the next face that hides it, or stays ground. `?bankfit=old`: as before)
  const fits = (F, cs) => !BANKFIT || (F.u1 - F.u0 >= 0.3 && F.y1 - F.y0 >= 0.5 && Math.max(WATER, Math.min(cs[0].y, cs[1].y, cs[2].y)) >= F.y0 - 2.5);   // (under the sea's surface the water is seen)
  for (const [R, P] of pick) {
    const C = new Map(); chosen.set(R, C);
    for (const [id, e] of P) { let best = null, bn = 0; const cs0 = corners(R, id); for (const [F, k] of e.votes) if (k > bn && fits(F, cs0)) { bn = k; best = F; } if (!best) { stat.over = (stat.over || 0) + 1; continue; } if (backed(corners(R, id), [...e.votes.keys()])) C.set(id, best); else stat.unbacked++; }
    let front = [...C.keys()];
    for (let d = 0; d < FLOOD && front.length; d++) {
      const next = [];
      for (const id of front) {
        const F = C.get(id);
        for (const q of neighbours(R, id)) {
          if (C.has(q) || R.steep[q] < 2) continue;
          const c = corners(R, q), cx = (c[0].x + c[1].x + c[2].x) / 3, cz = (c[0].z + c[1].z + c[2].z) / 3;
          const s = (cx - F.px) * F.nx + (cz - F.pz) * F.nz, u = cx * -F.nz + cz * F.nx;
          if (s < -R.st || s > 3 || u < F.u0 - 0.3 || u > F.u1 + 0.3) continue;
          if (!backed(c, [F])) { stat.unbacked++; continue; }
          C.set(q, F); next.push(q);
        }
      }
      front = next;
    }
  }
  // the masonry: each chosen triangle drawn with its face's material, at no draw call of its own. A face in the area's
  // draw batches (under `batch`): in a mesh of the area's own, one per material and vertex layout per 48 m cell, as the
  // batches gather pieces (drawbatch.js merges it with the wall's). A face drawn on its own: appended to its mesh's
  // geometry when no other mesh shares it; else a mesh beside it, counted in stat.extra. The terrain stops drawing the
  // triangles.
  const users = new Map();   // (geometry → meshes drawing it, over the whole scene)
  let top = root; while (top.parent) top = top.parent;
  top.traverse((o) => { if (o.isMesh && o.geometry) users.set(o.geometry, (users.get(o.geometry) || 0) + 1); });
  const under = (o, r) => { for (let p = o; p; p = p.parent) if (p === r) return true; return false; };
  const per = new Map();   // (key → { o (a face's mesh: its material and layout), mode, L: [[corners, face]] })
  for (const [R, C] of chosen) {
    for (const [id, F] of C) {
      const cs = corners(R, id), cx = (cs[0].x + cs[1].x + cs[2].x) / 3, cz = (cs[0].z + cs[1].z + cs[2].z) / 3, g = F.o.geometry;
      const mode = users.get(g) === 1 && !g.groups.length ? 'append' : batch && under(F.o, batch) ? 'batch' : 'beside';
      const key = mode === 'batch' ? [F.o.material.uuid, Object.keys(g.attributes).sort().map((n) => n + g.attributes[n].itemSize + g.attributes[n].array.constructor.name).join(','), !!g.index, F.o.receiveShadow, F.o.renderOrder, Math.floor(cx / 48), Math.floor(cz / 48)].join('|') : F.o.uuid;
      let E = per.get(key); if (!E) per.set(key, E = { o: F.o, mode, L: [] });
      E.L.push([cs, F]);
    }
    stat.hidden += R.T.hideTris([...C.keys()]);
  }
  for (const E of per.values()) {
    stat.tris += E.L.length;
    { const m = E.o.material, c = E.L[0][0][0], nm = []; for (let p = E.o; p && p !== root && nm.length < 4; p = p.parent) nm.push(p.name || p.type); let y0 = 1e9, y1 = -1e9; for (const [cs] of E.L) for (const q of cs) { y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); } stat.by.push({ at: [Math.round(c.x), Math.round(c.y), Math.round(c.z)], n: [+E.L[0][1].nx.toFixed(2), +E.L[0][1].nz.toFixed(2)], y: [+y0.toFixed(1), +y1.toFixed(1)], tris: E.L.length, mode: E.mode, path: nm.join('<'), mat: (m.name || m.type) + (m.color ? '#' + m.color.getHexString() : '') + (m.map ? '+map' : '') }); }
    if (E.mode === 'append') { append(E.o, masonryGeo(E.o, E.L, E.o)); stat.appended++; continue; }
    const host = E.mode === 'batch' ? batch : E.o.parent;
    const m = new THREE.Mesh(masonryGeo(E.o, E.L, host), E.o.material);
    m.name = 'bank512'; m.receiveShadow = E.o.receiveShadow; m.castShadow = false; m.renderOrder = E.o.renderOrder;   // (no shadow of its own: the bank's was the ground's, which casts none)
    m.matrixAutoUpdate = false; m.updateMatrix();
    host.add(m); stat.meshes++; if (E.mode === 'beside') stat.extra++;
  }
  stat.ms = Math.round(performance.now() - t0);
  BANK_LOG.push(stat);
  return stat;
}

// the triangles L ([[3 world corners, face]]) as a mesh of the area root's (static: it never moves with anything), drawn
// with the faces' material (o's), with the attributes of o's geometry, each carried on from its face's triangle: the
// texture coordinates continued (the face's own mapping, at the corner's foot on the face's plane), the rest (colours,
// the folded roughness, a texture layer) as at the nearest point of the face; the normal the triangle's own
function masonryGeo(o, L, root) {
  const A0 = o.geometry.attributes, Ri = new THREE.Matrix4().copy(root.matrixWorld).invert(), Nl = new THREE.Matrix3().setFromMatrix4(root.matrixWorld).transpose();
  const flip = (root.matrixWorld.determinant() < 0) !== (o.material.side === THREE.BackSide);
  const add = L.length * 3, out = {};
  for (const [name, a] of Object.entries(A0)) out[name] = new a.array.constructor(add * a.itemSize);
  const fa = new THREE.Vector3(), fb = new THREE.Vector3(), fc = new THREE.Vector3(), e1 = new THREE.Vector3(), e2 = new THREE.Vector3(), nf = new THREE.Vector3(), p = new THREE.Vector3(), q = new THREE.Vector3(), nn = new THREE.Vector3();
  let k = 0;
  for (const [cs, F] of L) {
    const g = F.o.geometry, A = g.attributes, idx = g.index, M = F.o.matrixWorld;
    const ia = idx ? idx.getX(F.t) : F.t, ib = idx ? idx.getX(F.t + 1) : F.t + 1, ic = idx ? idx.getX(F.t + 2) : F.t + 2;
    fa.fromBufferAttribute(A.position, ia).applyMatrix4(M); fb.fromBufferAttribute(A.position, ib).applyMatrix4(M); fc.fromBufferAttribute(A.position, ic).applyMatrix4(M);
    e1.subVectors(fb, fa); e2.subVectors(fc, fa); nf.crossVectors(e1, e2).normalize();
    const d11 = e1.dot(e1), d12 = e1.dot(e2), d22 = e2.dot(e2), den = d11 * d22 - d12 * d12 || 1;
    // (the triangle's normal: its upward side, out of the bank; in the root's space)
    nn.subVectors(cs[1], cs[0]).cross(q.subVectors(cs[2], cs[0])).normalize().applyMatrix3(Nl).normalize();
    for (const c of flip ? [0, 2, 1] : [0, 1, 2]) {
      // (the corner's foot on the face's plane, and its weights on the face's triangle: outside it, continued for the
      //  texture coordinates, held to the triangle for the rest)
      p.copy(cs[c]).sub(fa); p.addScaledVector(nf, -p.dot(nf));
      const d1 = p.dot(e1), d2 = p.dot(e2), wb = (d22 * d1 - d12 * d2) / den, wc = (d11 * d2 - d12 * d1) / den, wa = 1 - wb - wc;
      let ca = Math.max(0, wa), cb = Math.max(0, wb), cc = Math.max(0, wc); const sum = ca + cb + cc || 1; ca /= sum; cb /= sum; cc /= sum;
      for (const [name, a0] of Object.entries(A0)) {
        const arr = out[name], s = a0.itemSize, a = A[name];
        if (name === 'position') { q.copy(cs[c]).applyMatrix4(Ri); arr[k * 3] = q.x; arr[k * 3 + 1] = q.y; arr[k * 3 + 2] = q.z; continue; }
        if (name === 'normal') { arr[k * 3] = nn.x; arr[k * 3 + 1] = nn.y; arr[k * 3 + 2] = nn.z; continue; }
        const W = /^uv\d*$/.test(name) ? [wa, wb, wc] : [ca, cb, cc];
        if (!(arr instanceof Float32Array || arr instanceof Float64Array)) {   // (an integer or byte attribute: the nearest corner's value as stored)
          const j = W[0] >= W[1] && W[0] >= W[2] ? ia : W[1] >= W[2] ? ib : ic;
          for (let i = 0; i < s; i++) arr[k * s + i] = a.array[j * s + i];
          continue;
        }
        for (let i = 0; i < s; i++) arr[k * s + i] = W[0] * a.getComponent(ia, i) + W[1] * a.getComponent(ib, i) + W[2] * a.getComponent(ic, i);
      }
      k++;
    }
  }
  const geo = new THREE.BufferGeometry();
  for (const [name, a0] of Object.entries(A0)) geo.setAttribute(name, new THREE.BufferAttribute(out[name], a0.itemSize, a0.normalized));
  if (o.geometry.index) { const I = new (add > 65535 ? Uint32Array : Uint16Array)(add); for (let i = 0; i < add; i++) I[i] = i; geo.setIndex(new THREE.BufferAttribute(I, 1)); }
  geo.computeBoundingBox(); geo.computeBoundingSphere();
  geo.userData.bank512 = L.length;
  return geo;
}
// the masonry geometry M (in o's own space, of o's layout) appended to o's geometry
function append(o, M) {
  const g = o.geometry, n0 = g.attributes.position.count, add = M.attributes.position.count;
  if (!g.boundingSphere) g.computeBoundingSphere();   // (before the new triangles)
  for (const [name, a] of Object.entries(g.attributes)) {
    const arr = new a.array.constructor((n0 + add) * a.itemSize); arr.set(a.array.subarray(0, n0 * a.itemSize)); arr.set(M.attributes[name].array, n0 * a.itemSize);
    g.setAttribute(name, new THREE.BufferAttribute(arr, a.itemSize, a.normalized));
  }
  if (g.index) {
    const c0 = g.index.count, I = new (n0 + add > 65535 ? Uint32Array : Uint16Array)(c0 + add);
    I.set(g.index.array.subarray(0, c0)); for (let i = 0; i < add; i++) I[c0 + i] = n0 + i;
    g.setIndex(new THREE.BufferAttribute(I, 1));
  }
  // (the bounding sphere keeps its centre, only grown to take the new triangles in: the draw batches place a piece by
  //  that centre, so it stays in the batch it was in)
  const S = g.boundingSphere, P = g.attributes.position, v = new THREE.Vector3();
  for (let i = n0; i < n0 + add; i++) S.radius = Math.max(S.radius, v.fromBufferAttribute(P, i).distanceTo(S.center));
  g.computeBoundingBox();
  g.userData.bank512 = (g.userData.bank512 || 0) + M.userData.bank512;
}
