// #68 stage 7b (docs/lba-maturity/PRINCIPAL-68.md "Stage 7b"): one more short round on Principal Island after stage 7.
// The user kept stage 7 and asked for three things: paving that meets the ground (the market's floors read as rectangles
// laid on the grass), the big empty lawns filled, and the island's cost under Citadel's square at every place.
// `?p68s7b=old` leaves the island exactly as stage 7 built it.
// Evidence: automated runtime only (SwiftShader).
import * as THREE from 'three';
import { mergeStatic } from '../engine/merge.js';
import { cached } from './kit.js';
import { FENCES } from './fences2412.js';   // (FENCES-2412: the meadow's gate)
import { CLUTTER613 } from './clutter613.js';   // (CLUTTER-613 part 6: `?clutter613=old`)
import { BAKE68, VC68, treeGeo68, flowersGeo68, petalsGeo68, shadeKitPiece, blobs68 } from './bake68.js';   // (BAKE-68: the orchard's trees, petals, hives and contact shadows; `?bake68=old`)

export const P68S7B = typeof location === 'undefined' || !/[?&]p68s7b=old\b/.test(location.search);

// ------------------------------------------------------------------ the kits' merge (principal68s2.js placer build)
// Stage 7 merged the kits' pieces per 64 m cell and per kit material (wood, stone, metal, cloth: kitpack.js), so a cell
// drew up to eight times (four materials, with and without a shadow). Their materials are plain vertex-coloured ones the
// game never changes, so they fold into one (merge.js recolor/retex, as stage 1's own merge): a cell draws once or twice.
// (`&p68s7bkit=cells`: as stage 7; `none`: not merged here at all, the engine's batches take them)
const KITM = typeof location === 'undefined' ? 'fold' : (/[?&]p68s7bkit=(\w+)/.exec(location.search)?.[1] || 'fold');
export function mergeKits7b(G, cell) {
  if (KITM === 'cells') return mergeStatic(G, { cell });
  if (KITM === 'none') return;
  if (KITM === 'split') {   // (small pieces left to the engine: its shadow distance and its batches)
    const held = [];
    for (const c of G.children) { const b = c.userData?.bounds; if (b && Math.max(b[3] - b[0], b[5] - b[2]) < 1.0 && b[4] - b[1] < 1.2) { c.userData.keep = true; held.push(c); } }
    mergeStatic(G, { cell, recolor: true, retex: true });
    for (const c of held) delete c.userData.keep;
    return;
  }
  mergeStatic(G, { cell, recolor: true, retex: true });
}

// ------------------------------------------------------------------ the ground cover and the smallest parts (principal68s1.js)
// The ground cover (tufts, flowers, the soil of the beds: stage 1's merge, no shadow) was merged in 128 m cells: from the
// windmill or the lookout a view across the island drew every tuft and flower of it (about 120k triangles). Here it is
// merged in `cell` m cells, and a cell whose box is further than `far` m from the camera is left out of the frame (the
// fog starts at 72 m there, so the cells go out where it begins; at 55 m they went out in clear air). The cells are
// `keep` (principal68s1.js pass: the engine's batches leave them alone), so hiding one does not move anything else.
// The smallest parts (a bounding radius under `tiny` m: flower heads, stems, jars, buds) cast no shadow of their own.
// (`&p68s7bcover=old`: as stage 7; `&p68s7bfar=N` to compare distances)
const COVQ = typeof location === 'undefined' ? '' : location.search;
export const COVER7B = { on: !/[?&]p68s7bcover=old\b/.test(COVQ), cell: 48, far: +(/[?&]p68s7bfar=(\d+)/.exec(COVQ)?.[1] || 70), tiny: 0.16 };
// The plain-coloured parts that cast a shadow (the houses' walls and roofs, walls, trees: the bulk of the triangles) were
// merged in 64 m cells (stage 6, principal68s6.js CELL6); in 56 m cells a view across the island culls more of what is
// behind or beside it, for a few draws more (`&p68s7bcell=N` to compare; `&p68cell=N` still sets stage 6's).
export const CELL7B = +(/[?&]p68s7bcell=(\d+)/.exec(COVQ)?.[1] || 56);
export const TINY7B = (o) => { if (!COVER7B.on) return false; const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); const s = o.getWorldScale(new THREE.Vector3()); return g.boundingSphere.radius * Math.max(s.x, s.y, s.z) < COVER7B.tiny; };
// the culling, each frame while the island is played: [mesh, its box in the world]
export function coverCull(group) {
  let list = null; const cam = new THREE.Vector3();
  return (camera) => {
    if (!COVER7B.on || !camera) return;
    if (!list) { list = []; group.updateMatrixWorld(true); group.traverse((o) => { if (o.isMesh && o.userData.cover7b) { const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox(); list.push([o, g.boundingBox.clone().applyMatrix4(o.matrixWorld)]); } }); }
    camera.getWorldPosition(cam);
    for (const [o, b] of list) { const dx = Math.max(b.min.x - cam.x, 0, cam.x - b.max.x), dz = Math.max(b.min.z - cam.z, 0, cam.z - b.max.z); o.visible = dx * dx + dz * dz < COVER7B.far * COVER7B.far; }
  };
}

// ------------------------------------------------------------------ the paving (principal68s7.js pave)
// Stage 7 laid kit 146's 2 m tiles as the largest whole rectangle of tiles whose ground was flat to 1.2 cm, each tilted on
// its own plane: a pale rectangle on the lawn, its far corner stepped where tiles were left out. Here every tile of the
// floor is laid, each stone of it set on the ground's own shape (its corners at the ground's height: none floats, none
// sinks), and the floor's outline is ragged: a rounded outline worn in by noise, stones beyond it left out (a few kept
// further out, loose), the tile's bed under them left out too. Round the floor a band of worn earth and gravel (the
// ground's paint, principal68.js) takes the stones into the grass and into the street and the paths that meet it.
// The floors (island-local metres): the market's two either side of the street, the fountain's square by the tavern.
const hash = (i, j, k) => { const v = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };
const vnoise = (x, z, k) => { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
  return (hash(i, j, k) * (1 - a) + hash(i + 1, j, k) * a) * (1 - b) + (hash(i, j + 1, k) * (1 - a) + hash(i + 1, j + 1, k) * a) * b; };
// [kind, a, b, c, d, corner radius, inset, noise amplitude, seed, paved]: 'rect' x0, z0, x1, z1; 'ring' cx, cz, radius;
// paved: the ground under its middle painted as paving (the east floor, painted so in stage 7: it joins the street; the west
// one's would be a strip of paving ending on the lawn, path-ends.mjs END: its ground stays lawn under the stones)
export const FLOORS7B = [
  // (the side on the street runs on into it: the stones go up to the street and the band covers the strip between, no
  //  grass left there: path-ends.mjs GAP)
  ['rect', -5.6, 46.6, 9.4, 54.6, 1.8, 0.45, 0.55, 1, 1],    // the market's east floor (6 x 4 tiles from x −2.6; its west edge on the street)
  ['rect', -18.8, 42.4, -5.8, 48.4, 1.6, 0.45, 0.55, 2],  // the market's west floor (5 x 3 tiles to x −8.8; the street from −7.2)
  ['ring', -3.1, 32.1, 2.75, 0, 0, 0, 0.4, 3],           // the fountain's cobbles (3 x 3 tiles round it)
];
// the signed distance from (x, z) to floor F's worn outline (negative inside)
export function floorD(F, x, z) {
  let d;
  if (F[0] === 'ring') d = Math.hypot(x - F[1], z - F[2]) - F[3];
  else { const cx = (F[1] + F[3]) / 2, cz = (F[2] + F[4]) / 2, r = F[5], qx = Math.abs(x - cx) - ((F[3] - F[1]) / 2 - r), qz = Math.abs(z - cz) - ((F[4] - F[2]) / 2 - r);
    d = Math.hypot(Math.max(qx, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qz), 0) - r + F[6]; }
  return d + F[7] * (2 * vnoise(x / 1.3, z / 1.3, F[8]) - 1) + 0.14 * (2 * vnoise(x / 0.45, z / 0.45, F[8] + 9) - 1);
}
const floorsD = (x, z) => { let m = 1e9; for (const F of FLOORS7B) m = Math.min(m, floorD(F, x, z)); return m; };
// the worn band's strength at (x, z): 1 under the stones, fading out over about 1.4 m beyond the outline, raggedly
// (and gone again under the floor's middle, 1.6 m in: a ring of earth about 2 m wide, never a lot, path-ends.mjs LOT)
export function s7bWearAt(x, z) {
  const d = floorsD(x, z); if (d > 2.2) return 0;
  return smooth(0.95, -0.3, d + 0.3 * (2 * vnoise(x / 0.9, z / 0.9, 21) - 1)) * smooth(-1.9, -1.1, d);
}
const smooth = (e0, e1, x) => { const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };
// the paving's paint under a market floor's stones: a clean rounded rectangle well inside the ragged outline (always under
// stones), so that the ground under the floor reads as paving, not as a lot of bare earth beside the street
// (path-ends.mjs LOT), and its edge as a clean line (EDGE); the worn band is outside it. [strength] as s7PathAt's
export function s7bPaveAt(x, z) {
  let s = 0;
  for (const F of FLOORS7B) { if (F[0] !== 'rect' || !F[9]) continue;
    const cx = (F[1] + F[3]) / 2, cz = (F[2] + F[4]) / 2, r = F[5], qx = Math.abs(x - cx) - ((F[3] - F[1]) / 2 - r), qz = Math.abs(z - cz) - ((F[4] - F[2]) / 2 - r);
    const d = Math.hypot(Math.max(qx, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qz), 0) - r + 1.1;
    s = Math.max(s, smooth(0.6, -0.5, d)); }
  return s;
}
// is a stone (or, for the cobbles, a triangle) at (x, z) of floor F kept? Inside the outline, yes; just beyond it, some
// (looser the further out)
export const keepStone = (F, x, z) => { const d = floorD(F, x, z); return d < 0 || (d < 0.75 && hash(Math.round(x * 7), Math.round(z * 7), 5) > 0.42 + d * 0.75); };
// each stone a little darker or lighter, warmer or greyer (the colours in its vertices: no material of its own)
const tintOf = (x, z, base) => { const h = hash(Math.round(x * 5), Math.round(z * 5), 8), g = hash(Math.round(x * 5), Math.round(z * 5), 9); const k = 0.9 + 0.17 * h; return [base[0] * k * (1 + 0.03 * g), base[1] * k, base[2] * k * (1 - 0.04 * g)]; };
export const TINT7B = { flagTile: [0.7, 0.65, 0.58], cobbleTile: [0.86, 0.81, 0.74] };   // (the flags were near white beside the street's stone)

// a piece's stones: its triangles grouped by what touches (a flag tile: a bed and 13 stones; a cobble tile: one piece)
const COMPS = new WeakMap();
function compsOf(g) {
  if (COMPS.has(g)) return COMPS.get(g);
  const P = g.attributes.position, n = P.count, I = g.index.array, par = new Int32Array(n).map((_, i) => i);
  const f = (a) => { while (par[a] !== a) { par[a] = par[par[a]]; a = par[a]; } return a; }, u = (a, b) => { a = f(a); b = f(b); if (a !== b) par[a] = b; };
  const seen = new Map(); for (let v = 0; v < n; v++) { const k = P.getX(v).toFixed(4) + ',' + P.getY(v).toFixed(4) + ',' + P.getZ(v).toFixed(4); if (seen.has(k)) u(v, seen.get(k)); else seen.set(k, v); }
  for (let t = 0; t < I.length; t += 3) { u(I[t], I[t + 1]); u(I[t], I[t + 2]); }
  const by = new Map();
  for (let t = 0; t < I.length; t += 3) { const r = f(I[t]); let c = by.get(r); if (!c) by.set(r, (c = { tris: [], x0: 1e9, x1: -1e9, z0: 1e9, z1: -1e9 })); c.tris.push(t);
    for (let q = 0; q < 3; q++) { const v = I[t + q], x = P.getX(v), z = P.getZ(v); c.x0 = Math.min(c.x0, x); c.x1 = Math.max(c.x1, x); c.z0 = Math.min(c.z0, z); c.z1 = Math.max(c.z1, z); } }
  const out = [...by.values()].map((c) => ({ ...c, cx: (c.x0 + c.x1) / 2, cz: (c.z0 + c.z1) / 2, bed: c.x1 - c.x0 > 1.8 && c.z1 - c.z0 > 1.8 && c.tris.length <= 12 }));
  COMPS.set(g, out); return out;
}
// the placer's build (principal68s2.js) for a piece placed with `conform`: its kept stones, each vertex at the ground's height
// under it plus its own height over the tile's foot (sunk 1.4 cm), turned ry, the stone's tint in its colours. One mesh per
// slot, at the piece's place (so the merge's cells take it where it lies), casting no shadow.
export function conformPiece(p, pieceFn, yAt) {
  const P = pieceFn(p.name); if (!P) return null;
  const C = p.conform, cs = Math.cos(p.ry), sn = Math.sin(p.ry), out = [];
  const at = (lx, lz) => [cs * lx + sn * lz, -sn * lx + cs * lz];
  P.traverse((m) => {
    if (!m.isMesh) return;
    const g = m.geometry, comps = compsOf(g), Pp = g.attributes.position, N = g.attributes.normal, Cc = g.attributes.color, I = g.index.array;
    const keepT = [], tint = new Map();
    if (comps.length > 1) { for (const c of comps) { if (c.bed) continue; const [rx, rz] = at(c.cx, c.cz); if (!C.keep(p.x + rx, p.z + rz)) continue; const t = tintOf(p.x + rx, p.z + rz, C.tint); for (const k of c.tris) { keepT.push(k); tint.set(k, t); } } }
    // (a cobble tile is one piece: 8 x 8 cobbles of four triangles each, in order; a cobble is kept or left whole)
    else for (let t = 0; t < I.length; t += 12) { let lx = 0, lz = 0; const e = Math.min(I.length, t + 12), k = (e - t);
      for (let q = t; q < e; q++) { lx += Pp.getX(I[q]) / k; lz += Pp.getZ(I[q]) / k; }
      const [rx, rz] = at(lx, lz); if (!C.keep(p.x + rx, p.z + rz)) continue; const tn = tintOf(p.x + rx, p.z + rz, C.tint); for (let q = t; q < e; q += 3) { keepT.push(q); tint.set(q, tn); } }
    if (!keepT.length) return;
    const map = new Map(), pos = [], nrm = [], col = [], idx = [];
    for (const t of keepT) { const tn = tint.get(t);
      for (let q = 0; q < 3; q++) { const v = I[t + q]; let w = map.get(v);
        if (w === undefined) { w = pos.length / 3; map.set(v, w);
          const [rx, rz] = at(Pp.getX(v), Pp.getZ(v)), [nx, nz] = at(N.getX(v), N.getZ(v));
          pos.push(rx, yAt(p.x + rx, p.z + rz) + Pp.getY(v) - 0.014, rz); nrm.push(nx, N.getY(v), nz);
          if (C.count?.sample && w % 5 === 0 && C.count.sample.length < 1500) C.count.sample.push([p.x + rx, pos[pos.length - 2], p.z + rz]);   // (for tests/p68-s7b.mjs C)
          col.push(Cc.getX(v) * tn[0], Cc.getY(v) * tn[1], Cc.getZ(v) * tn[2]); }
        idx.push(w); } }
    const G = new THREE.BufferGeometry();
    G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); G.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    G.setIndex(idx); G.computeBoundingSphere();
    const o = new THREE.Mesh(G, m.material); o.name = p.name + '.conform'; o.castShadow = false; o.receiveShadow = true; o.position.set(p.x, 0, p.z); out.push(o);
    if (C.count) C.count.stones += comps.length > 1 ? comps.filter((c) => !c.bed && c.tris.length && keepT.includes(c.tris[0])).length : keepT.length / 4;   // (stones or cobbles laid)
  });
  if (!out.length) return null;
  if (out.length === 1) return out[0];
  const grp = new THREE.Group(); for (const o of out) grp.add(o); return grp;
}

// ------------------------------------------------------------------ the big lawns filled (principal68s7.js more, last)
// Wide lawns stage 7 left bare, each given a use the island would have, of pieces already in the game: an orchard behind a
// low stone wall by the east shore road (kit 133's blossom trees and hives, kit 146's wall and garden gate), a bowling
// green in a clipped hedge by the old grounds' road, a hay meadow east of the crops (hay cocks, a hand cart, a rail fence),
// a hedgerow with two benches on the north slope. Each place is found as stage 7's are (`T.find`, `T.room`: on the
// ground, off the roads and the lanes, clear of what stands, the doors, the residents' stops), so a refusal is a warning.
// Counted apart from stage 7 (principal68s7.js `count7b`): stage 7's own counts stay as they were. The hedges look as
// stage 3's, lighter.
export const GREEN7B = [20, -30.5, 34, -19.5];   // (the bowling green's mown turf, x0 z0 x1 z1: principal68.js paints it)
export function s7bGreenAt(x, z) { const [a, b, c, d] = GREEN7B, e = Math.max(a - x, x - c, b - z, z - d); return smooth(0.6, -1.0, e); }
export function lawns7b(T) {
  const { MS, find, room, why, frame, kitP, bench, bed, fence, ladder, cart, box, put, ico, leaf, leaf2, CYL, CONE, C, gy, col, take, spot, add, rng, warn } = T, PI = Math.PI;
  // a low clipped hedge along a line, as stage 3's (principal68s3.js hedge: a rounded green block, soft tufts along its top,
  // solid, not stood on) but lighter: a block of up to 2 m with its top edges rounded (no bevel round every edge, the foot
  // in the grass), three tufts on it. About 100 triangles for 2 m against stage 3's 420.
  const HG = cached('p68s7bhedge', () => { const w = 0.35, h = 0.84, r = 0.2, S = new THREE.Shape();
    S.moveTo(-w, 0); S.lineTo(w, 0); S.lineTo(w, h - r); S.quadraticCurveTo(w, h, w - r, h); S.lineTo(-w + r, h); S.quadraticCurveTo(-w, h, -w, h - r); S.lineTo(-w, 0);
    const g = new THREE.ExtrudeGeometry(S, { depth: 1, bevelEnabled: false, curveSegments: 2 }); g.translate(0, 0, -0.5); g.rotateY(PI / 2); g.computeVertexNormals(); return g; });
  const hedge = (x0, z0, x1, z1) => {
    const L = Math.hypot(x1 - x0, z1 - z0), ry = Math.atan2(-(z1 - z0), x1 - x0), n = Math.max(1, Math.ceil(L / 2)), r = rng(Math.round(x0 * 31 + z0 * 17) >>> 0);
    for (let i = 0; i < n; i++) {
      const ex = (t) => gy(x0 + (x1 - x0) * t, z0 + (z1 - z0) * t), a = (i + 0.5) / n, x = x0 + (x1 - x0) * a, z = z0 + (z1 - z0) * a, y = Math.min(ex(i / n), ex((i + 1) / n), gy(x, z)) - 0.06, l = L / n;
      put(HG, i % 2 ? leaf : leaf2, x, y, z, ry, { sx: l + 0.08, sy: 0.95 + r() * 0.1, sz: 0.95 + r() * 0.1 });
      for (const t of [-0.33, 0, 0.33]) put(ico, (i + (t > 0)) % 2 ? leaf2 : leaf, x + Math.cos(ry) * t * l + (r() - 0.5) * 0.1, y + 0.8, z - Math.sin(ry) * t * l + (r() - 0.5) * 0.1, i * 3 + t, { sx: 0.95, sy: 0.55, sz: 0.85 });
    }
    col({ type: 'box', x: (x0 + x1) / 2, z: (z0 + z1) / 2, hw: L / 2, hd: 0.36, rot: ry, top: Math.max(gy(x0, z0), gy(x1, z1)) + 0.85, noStand: true });
    for (let t = 0; t <= L; t += 1.5) take(x0 + (x1 - x0) * t / L, z0 + (z1 - z0) * t / L, 0.45); add('hedge');
  };
  const HAY = C('#d8b860', 0.95), HAY2 = C('#c8a448', 0.95);
  // a hay cock: a rounded heap standing on the ground, a small twisted peak (about 1.4 m)
  const DOME = cached('p68s7bdome', () => new THREE.SphereGeometry(1, 10, 5, 0, PI * 2, 0, PI / 2));
  const cock = (x, z, s) => { const y = Math.min(gy(x, z), Math.min(...[[0.7, 0], [-0.7, 0], [0, 0.7], [0, -0.7]].map(([a, b]) => gy(x + a * s, z + b * s))) + 0.04);   // (on a slope, its foot not standing proud downhill)
    put(DOME, HAY, x, y - 0.05, z, x, { sx: 0.85 * s, sy: 1.25 * s, sz: 0.85 * s }); put(CONE(7), HAY2, x, y + 1.28 * s, z, x + z, { sx: 0.24 * s, sy: 0.32 * s, sz: 0.24 * s });
    col({ type: 'cyl', x, z, r: 0.8 * s, top: y + 1.4 * s, noStand: true }); take(x, z, 0.95 * s); add('hay cock'); blobs68.add(x, z, 1.05 * s, 1.05 * s, 0, 0.4); };
  // (BAKE-68: the tree rebuilt in the kit's outline, shaded, flowers over its crowns, petals fallen round its foot, a soft
  //  shadow at its foot; the flowers and petals cast no shadow: the ground cover's cells, culled with distance)
  let nTree = 0;
  const tree = (what, x, z, s, ry) => {
    if (BAKE68) { const v = nTree++ % 3, y = gy(x, z) - 0.02;
      put(treeGeo68(v), VC68(0.9), x, y, z, ry, { sx: s, sy: s, sz: s });
      put(flowersGeo68(v), VC68(0.8), x, y, z, ry, { sx: s, sy: s, sz: s }).castShadow = false;
      put(petalsGeo68(x, z, s, gy, 900 + nTree * 17), VC68(0.9), x, 0, z).castShadow = false;
      blobs68.add(x, z, 0.62 * s, 0.62 * s, ry, 0.42); blobs68.add(x, z, 0.16 * s, 0.16 * s, 0, 0.45);
    } else kitP('k133blossomTree', x, z, ry, { s, col: false });
    col({ type: 'cyl', x, z, r: 0.22, top: gy(x, z) + 2.2, noStand: true }); take(x, z, 1.6); add(what); };

  // ================================================================ the orchard by the east shore road
  { const ry = Math.atan2(45, 54), cu = Math.cos(ry), su = Math.sin(ry), C0 = [84, 46];
    const at = (u, v) => [C0[0] + cu * u + su * v, C0[1] - su * u + cu * v];   // (u along the road toward the shore's ruins, v away from it)
    // the wall between the road and the trees: kit 146's low dry-stone wall with a garden gate in it (standing open), from a
    // short return into the orchard at its south-west end to the east houses' yard (where the wall stops)
    const v0 = 4.6, O = { lane: true, pad: 0.3, stop: 0.8 }, W = [-12, -10, -8, -6, -4, -2, 2].map((u) => { const p = at(u, v0); return [u, p, room(p[0], p[1], 0.55, O)]; });
    const E = at(-14, v0), eOk = room(E[0], E[1], 0.6, O);
    if (W.every((w) => w[2]) && eOk) {
      for (const [u, [x, z]] of W) kitP('k146wall' + ((u * 7 + 100) % 3), x, z, ry, { dy: -0.06 });
      kitP('k146wallCorner', E[0], E[1], ry, { dy: -0.06 });
      const [gx, gz] = at(0, v0), G = kitP('k146gardenGatePosts', gx, gz, ry, { dy: -0.04 }), h = G.spot('hinge');
      kitP('k146gardenGateLeaf', h[0], h[2], ry - 1.25, { y: h[1], col: false });
      for (const [, p] of W) take(p[0], p[1], 1.05); take(E[0], E[1], 1.0); take(gx, gz, 1.0); add('orchard wall');
    } else warn.push('orchard wall: no room at u ' + [...W.filter((w) => !w[2]).map((w) => w[0] + ' (' + why(w[1][0], w[1][1], 0.55, O) + ')'), ...(eOk ? [] : ['-14 (' + why(E[0], E[1], 0.6, O) + ')'])].join(', '));
    // the trees in two rows either side of the alley from the gate, the hives at its far end, a bench under the last tree;
    // a ladder in the tree right of the gate, a basket of picked fruit at its foot
    const r = rng(611), trees = [];
    for (const v of [9.5, 15.5]) for (const u of [-12, -7.5, -3.2, 3.2, 7.5, 12]) {
      const [x, z] = at(u + (r() - 0.5) * 1.2, v + (r() - 0.5) * 1.2), s = 2.0 + r() * 0.5, a = r() * PI * 2, q = find('orchard tree', x, z, 1.4, { quiet: true, stop: 1.6 }, 1.0);
      if (!q) continue;
      const lad = u === 3.2 && v === 9.5, fx = q[0] - su * 1.0, fz = q[1] - cu * 1.0, lok = lad && room(fx, fz, 0.35, { stop: 0.6 });
      tree('orchard tree', q[0], q[1], s, a); trees.push(q);
      if (lad && !lok) warn.push('orchard ladder: no room (' + why(fx, fz, 0.35, { stop: 0.6 }) + ')');
      // (CLUTTER-613: the basket kit's origin is its grip, 0.37 m over its base: set at the ground it was buried whole)
      if (lok) { ladder(fx, fz, ry, 2.3, 0.75); take(fx, fz, 0.6);
        const bx = fx - cu * 0.9, bz = fz + su * 0.9; kitP('k134basket', bx, bz, 0.3, CLUTTER613 ? { y: gy(bx, bz) + 0.37 } : {}); take(bx, bz, 0.4); blobs68.add(bx, bz, 0.34, 0.34, 0, 0.5); spot('or_ladder', fx + cu * 0.9 - su * 0.5, fz - su * 0.9 - cu * 0.5, ry); } }
    if (trees.length < 9) warn.push(`orchard: only ${trees.length} trees found room`);
    const p = find('orchard bench', ...at(0, 20.5), 1.1, {}, 1.5); if (p) { bench('or_bench', p[0], p[1], ry + PI); blobs68.add(p[0], p[1], 1.05, 0.45, ry + PI, 0.4); }
    for (const [k, u] of [[0, 8.6], [1, 10.8], [2, 13.0]]) { const q = find('orchard hive', ...at(u, 21), 1.3, { quiet: true }, 2.0);   // (a hand's width or a body's from a trunk or another hive, not a notch between: tests/stuck-sweep.mjs)
      if (q) { kitP('k133hive', q[0], q[1], ry + PI + (k - 1) * 0.15, BAKE68 ? { bake: (m) => shadeKitPiece(m, { foot: 0, reach: 0.6, floor: 0.5, down: 0.62, up: 1.06 }) } : {}); take(q[0], q[1], 0.75);
        blobs68.add(q[0], q[1], 0.62, 0.62, ry, 0.55); add('hive'); if (k === 1) spot('or_hives', ...at(10.6, 19.0), ry); } }
  }
  // ================================================================ the bowling green by the old grounds' road
  { const [x0, z0, x1, z1] = GREEN7B, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, e = 0.7, g = 1.3;
    if (room(mx, mz, 4, { stop: 1 }) && [[x0, z0], [x1, z0], [x0, z1], [x1, z1]].every(([x, z]) => room(x, z, 0.8, { stop: 0.6 }))) {
      // (gaps in the middle of the east side, toward the road, and of the south side, toward the tavern's lawn)
      hedge(x0 - e, z0 - e, x1 + e, z0 - e); hedge(x0 - e, z0 - e + 0.4, x0 - e, z1 + e - 0.4);
      hedge(x1 + e, z0 - e + 0.4, x1 + e, mz - g); hedge(x1 + e, mz + g, x1 + e, z1 + e - 0.4);
      hedge(x0 - e, z1 + e, mx - g, z1 + e); hedge(mx + g, z1 + e, x1 + e, z1 + e);
      // the mat at the east end; the jack and the woods round it at the west end
      box(C('#6a4a2a', 0.9), x1 - 2.2, gy(x1 - 2.2, mz) + 0.01, mz, 0.6, 0.02, 0.4);
      put(ico, C('#f4f0e4', 0.6), x0 + 3.0, gy(x0 + 3, mz + 0.4) + 0.05, mz + 0.4, 0, { sx: 0.06, sy: 0.06, sz: 0.06 });
      for (const [dx, dz, k] of [[3.6, 0.9, 0], [2.4, -0.3, 1], [4.4, -0.6, 2], [3.1, 1.5, 3]]) put(ico, k % 2 ? C('#2a2a3a', 0.4) : C('#5a2a1a', 0.4), x0 + dx, gy(x0 + dx, mz + dz) + 0.06, mz + dz, k, { sx: 0.12, sy: 0.11, sz: 0.12 });
      add('bowling green'); spot('bg_mat', x1 - 2.6, mz + 0.2, -PI / 2); spot('bg_mat2', x1 - 2.4, mz - 1.6, -PI / 2 - 0.3); spot('bg_jack', x0 + 5.0, mz - 1.2, PI / 2 + 0.3); spot('bg_jack2', x0 + 5.4, mz + 2.0, PI / 2 - 0.4);
      // two benches inside, along the north hedge, facing the play; beds of flowers either side of the east gap, outside
      bench('bg_bench', mx - 2.4, z0 + 0.4, 0); bench('bg_bench2', mx + 3.2, z0 + 0.4, 0);
      take(mx, mz, 4.5);
      for (const sd of [-1, 1]) { const q = find('green bed', x1 + e + 1.1, mz + sd * (g + 1.4), 0.9, { quiet: true }, 1.0); if (q) bed(q[0], q[1], 2.0, 0.8, PI / 2, 120 + sd); }
    } else { const fits = [], W2 = (x1 - x0) / 2 + 1.2, D2 = (z1 - z0) / 2 + 1.2;
      for (let cx = 18; cx <= 52; cx += 1) for (let cz = -46; cz <= -6; cz += 1) { let ok = true;
        for (let a = -W2; a <= W2 + 0.01 && ok; a += W2 / 4) for (let b = -D2; b <= D2 + 0.01 && ok; b += D2 / 3) ok = room(cx + a, cz + b, 0.7, { stop: 0.6 });
        if (ok) fits.push([cx, cz]); }
      warn.push(`bowling green: no room at ${mx}, ${mz} (${why(mx, mz, 4, { stop: 1 })}); fits: ${fits.sort((p, q) => Math.hypot(p[0] - mx, p[1] - mz) - Math.hypot(q[0] - mx, q[1] - mz)).slice(0, 12).join(' ; ')}`); }
  }
  // ================================================================ the hay meadow east of the crops
  { const r = rng(631); let n = 0;
    for (const [x, z] of [[104, -41], [110, -40], [116, -41.5], [103.5, -34], [109.5, -33], [115.5, -34.5], [106, -27], [112.5, -26.5]]) {
      const q = find('hay cock', x + (r() - 0.5), z + (r() - 0.5), 0.9, { quiet: true, stop: 1.4 }, 1.5); if (q) { cock(q[0], q[1], 0.95 + r() * 0.2); n++; } }
    if (n < 6) warn.push(`hay meadow: only ${n} hay cocks found room`);
    // (FENCES-2412: the gap is the way through to the hay: a gate, its two posts stouter and capped, its leaf standing open into
    //  the meadow; bare, it read as a fence broken off)
    const meadowGate = (gx, gz) => {
      for (const s of [-1, 1]) { const z = gz + s * 1.2, y = gy(gx, z); box(MS.plankDark, gx, y + 0.58, z, 0.17, 1.3, 0.17, 0); box(MS.planks, gx, y + 1.26, z, 0.24, 0.07, 0.24, 0); }
      const z = gz + 1.2, L = 2.1, ry = -0.2, x1 = gx + Math.cos(ry) * L, z1 = z - Math.sin(ry) * L, ya = gy(gx, z), yb = gy(x1, z1), rz = Math.atan2(yb - ya, L), cx = (gx + x1) / 2, cz = (z + z1) / 2, cy = (ya + yb) / 2;
      for (const h of [0.3, 0.62, 0.94]) box(MS.planks, cx, cy + h, cz, L, 0.09, 0.05, ry, { rz });
      for (const t of [0.07, 0.97]) box(MS.plankDark, gx + (x1 - gx) * t, ya + (yb - ya) * t + 0.62, z + (z1 - z) * t, 0.08, 0.78, 0.07, ry);
      box(MS.planks, cx, cy + 0.62, cz, Math.hypot(L - 0.2, 0.64), 0.07, 0.045, ry, { rz: rz + Math.atan2(0.64, L - 0.2) });
      col({ type: 'box', x: cx, z: cz, hw: L / 2, hd: 0.08, rot: ry, top: Math.max(ya, yb) + 1.0, noStand: true });
    };
    // a rail fence along the meadow's west side, toward the crops (a gap in its middle); a hand cart of hay; a rake
    { const fx = 99, za = -45, zb = -24, zg = -34.5; let ok = true; for (let z = za; z <= zb; z += 1.5) if (!room(fx, z, 0.3, { stop: 0.8 })) ok = false;
      if (ok) { fence(fx, za, fx, zg - 1.2); fence(fx, zg + 1.2, fx, zb); add('meadow fence'); if (FENCES) meadowGate(fx, zg); for (let z = za; z <= zb; z += 1.5) take(fx, z, 0.35); } else warn.push('meadow fence: no room along x 99'); }
    let p = find('hay cart', 103, -30.5, 1.3, {}, 2.5);
    if (p) { cart(p[0], p[1], 0.9, 'crates'); const y = gy(p[0], p[1]), a = frame(p[0], p[1], 0.9);
      for (const [lx, lz, s] of [[0, -0.1, 1], [0.05, 0.35, 0.8], [-0.05, -0.4, 0.75]]) { const [hx, hz] = a(lx, lz); put(DOME, HAY, hx, y + 0.62, hz, 0.9, { sx: 0.34 * s, sy: 0.32 * s, sz: 0.5 * s }); }
      spot('hm_cart', ...a(1.05, -0.2), 0.9 - PI / 2); }
    p = find('meadow rake', 107.5, -37, 0.5, { quiet: true }, 1.5); if (p) { kitP('k134rake', p[0], p[1], 0.4, { y: gy(p[0], p[1]) + 0.09, col: false }); take(p[0], p[1], 0.6); }
    p = find('meadow work', 109.5, -36.4, 0.4, {}, 1.5); if (p) spot('hm_cock', p[0], p[1], PI);
  }
  // ================================================================ the hedgerow on the north slope, two benches before it
  // (along a line of four points; where a tree or a stone of stage 4 stands on the line the hedge stops short of it and goes
  // on beyond: the trees stand in the hedgerow)
  { const pts = [[-58, -70], [-46, -67.5], [-34, -66.5], [-22, -68]];
    for (let k = 0; k + 1 < pts.length; k++) { const [ax, az] = pts[k], [bx, bz] = pts[k + 1], L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L;
      const gap = k === 1 ? [L / 2 - 1.4, L / 2 + 1.4] : null;   // (a gap in the middle run, for the walk along the slope)
      let run = null; const runs = [];
      for (let t = 0.2; t <= L - 0.2 + 0.001; t += 0.5) { const x = ax + ux * t, z = az + uz * t, ok = room(x, z, 0.45, { stop: 0.6 }) && !(gap && t > gap[0] && t < gap[1]);
        if (ok) { if (!run) run = [t, t]; else run[1] = t; } else if (run) { runs.push(run); run = null; } }
      if (run) runs.push(run);
      for (const [t0, t1] of runs) if (t1 - t0 >= 2.5) { hedge(ax + ux * (t0 + 0.3), az + uz * (t0 + 0.3), ax + ux * (t1 - 0.3), az + uz * (t1 - 0.3));
        // (an untrimmed shrub where a run stops: the hedge's end grown out)
        for (const t of [t0 - 0.5, t1 + 0.5]) { const q = find('hedgerow shrub', ax + ux * t, az + uz * t, 0.45, { quiet: true, stop: 0.6 }, 0.6); if (q) { kitP('k142shrub' + (Math.round(t) % 3), q[0], q[1], t); take(q[0], q[1], 0.5); add('shrub'); } } }
      if (!runs.some(([t0, t1]) => t1 - t0 >= 2.5)) warn.push(`north hedgerow: no room from ${ax}, ${az}`); }
    // (a tree standing in the hedge's line at the bends, behind it)
    const r = rng(641);
    for (const [x, z] of [[-46, -69.6], [-34, -68.6]]) { const q = find('hedgerow tree', x, z, 1.0, { quiet: true }, 1.0); if (q) tree('hedgerow tree', q[0], q[1], 2.3, r() * 6); }
    for (const [key, x, z, ry] of [['nh_bench', -52, -67.2, 0.1], ['nh_bench2', -27.5, -65.9, -0.1]]) { const q = find('hedgerow bench', x, z, 1.1, {}, 2); if (q) bench(key, q[0], q[1], ry); }
  }
}
