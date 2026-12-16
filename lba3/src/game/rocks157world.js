// ROCKS-157 (rocks157.js; an experiment, off: docs/lba-maturity/ROCKDEPTH-1612.md): ORDER-157's rocks put in place of Citadel's textured cliff
// rocks where the player walks by them. Called once, at the end of Citadel's build (world.js rocksOutOfMasonry), after
// the rocks' foot colliders were made from the rocks as they stood: those colliders stay (nothing here adds, moves or
// removes one). The rocks a site replaces leave the cliff rocks' batch (the drawn mesh only); the kit's pieces, fitted to
// the ground, go into one batch per site on the kits' shared vertex-colour material (no new texture, no new program).
//
// A cliff run: a face line a → b along a terrace's slope, cut into `n` lengths of the kit's straight cliff (4 m, tiled
// end to end). Each length is fitted to the ground under it:
//   up     its foot 0.15 m under the low ground in front, its top lip at the high ground behind (scaled in height:
//          the kit is 4 m, Citadel's lower terraces drop 3.4–4 m)
//   out    its face stands just in front of the slope at every height (the terrain's own rock texture never shows
//          through the modelled face), no further: each joint between two lengths at the larger of the two lengths'
//          needs, so the run's face is one continuous broken line, its joints closed
// A piece: one of the kit's outcrops or patches at a point, its foot on the lowest ground under it, turned and scaled as given.
import * as THREE from 'three';
import { Batch } from './kit.js';
import { geo613, mat613 } from './props613.js';
import { R157, KEY157 } from './rocks157.js';

// The sites, owner's spot first. run: [a, b] the face line (x, z) in world metres, n lengths. drop: the old rocks whose
// centre is within `drop` m of the run (out of the hill or into it) and along it go from the cliff rocks' batch.
export const SITES157 = [
  // the owner's photo (v238): the square's south edge by the advert column (-52.6, -14.6): the lower terrace's face
  // over the earth band, the square's paving at its foot (2.3 m → 6.0 m)
  { id: 'square-south', runs: [{ a: [-62.2, -21.9], b: [-46.2, -21.6], n: 4, ends: ['a', 'b'] }] },
  // the lighthouse's foot: the plateau's east face over the lower path (1.8 m → 5.5 m)
  { id: 'lighthouse-east', runs: [{ a: [-101.9, 85.4], b: [-98.2, 91.8], n: 2, ends: ['a', 'b'] }] },   // (to 93.0 the last length's cut end stood over the plateau's falling corner)
  // Twinsen's garden: the lower tier north of his yard (2.1 m → 6 m), seen from his door and the lane
  { id: 'garden-north', runs: [{ a: [-45.5, 86.0], b: [-32.5, 86.2], n: 3, ends: ['a', 'b'] }] },
  // the promenade: the rock on the bank between the promenade and Bug Street, by the flight (an outcrop in its place)
  { id: 'promenade-bank', pieces: [{ piece: 'outcropTall', x: -68.6, z: -9.5, s: 0.85, ry: 1.62, take: 1.6, vary: [0.9, 1] }] },   // (never larger: Bug Street's alley is 1 m off)
  // flat rock showing through the grass (the terrain's rock, WA-12) a few metres off the ways: the kit's patch lying in it
  // (no rock goes; 6–11 cm proud, the slabs' feet sunk: walked over, as the ground relief)
  { id: 'patches', pieces: [
    { piece: 'rockPatch', x: -62.4, z: 69.6, s: 1.1, ry: 0.5, sink: 0.02 }, { piece: 'rockPatch', x: -64.3, z: 72.9, s: 1.0, ry: 2.1, sink: 0.02 },
    { piece: 'rockPatch', x: -66.1, z: 74.9, s: 0.9, ry: 1.0, sink: 0.02 }, { piece: 'rockPatch', x: -50.4, z: 65.6, s: 1.0, ry: 0.3, sink: 0.02 },
    { piece: 'rockPatch', x: -110.9, z: 92.5, s: 1.1, ry: 1.2, sink: 0.02 }, { piece: 'rockPatch', x: -108.8, z: 92.0, s: 0.9, ry: 2.6, sink: 0.02 },
    { piece: 'rockPatch', x: -57.4, z: -58.3, s: 1.2, ry: 0.8, sink: 0.02 }, { piece: 'rockPatch', x: -55.3, z: -57.0, s: 1.0, ry: 2.4, sink: 0.02 },
    { piece: 'rockPatch', x: -62.4, z: -58.8, s: 1.1, ry: 1.6, sink: 0.02 },
  ] },
];

// the kit straight's face: for each 0.25 m of its height, how far forward (local +z) its face stands across its width
// (the second least of nine 0.5 m columns: one recessed block or crack is not the face), sampled from its triangles,
// once per piece; the fit takes the least over the variants
const FACES = new Map();
function faceProfile(g) {
  if (FACES.has(g)) return FACES.get(g);
  const P = g.attributes.position.array, I = g.index.array, NB = 18, NX = 9, F = [];
  for (let j = 0; j < NB; j++) F.push(new Array(NX).fill(-9));
  for (let t = 0; t < I.length; t += 3) {
    const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3;
    for (let u = 0; u <= 1.0001; u += 1 / 6) for (let v = 0; v <= 1.0001 - u; v += 1 / 6) {
      const x = P[a] + (P[b] - P[a]) * u + (P[c] - P[a]) * v, y = P[a + 1] + (P[b + 1] - P[a + 1]) * u + (P[c + 1] - P[a + 1]) * v, z = P[a + 2] + (P[b + 2] - P[a + 2]) * u + (P[c + 2] - P[a + 2]) * v;
      const j = Math.round((y + 0.1) / 0.25), i = Math.round((x + 2) / 0.5);
      if (j >= 0 && j < NB && i >= 0 && i < NX && z > F[j][i]) F[j][i] = z;
    }
  }
  const out = F.map((row) => [...row].sort((u, v) => u - v)[1]);
  FACES.set(g, out);
  return out;
}
// (measured on the sites: a lean past ~0.3 let the terrain's textured rock through the face's upper strata where the
//  slope is concave; a face more than ~0.8 m out of the steep foot stood over the walked ground)
const LEAN_MAX = 0.3, FOOT_OUT = 0.8;
const faceAt = (F, yl) => F[Math.max(0, Math.min(F.length - 1, Math.round((yl + 0.1) / 0.25)))];

// fit one run: the lengths' places { x, y, z, ry, sx, sy } and what was measured
function fitRun(H, run, F) {
  let [ax, az] = run.a, [bx, bz] = run.b;
  // the side the ground falls to: out (+n) must be the low side
  { const L = Math.hypot(bx - ax, bz - az), tx = (bx - ax) / L, tz = (bz - az) / L, nx = -tz, nz = tx, mx = (ax + bx) / 2, mz = (az + bz) / 2;
    if (H(mx + nx * 2.5, mz + nz * 2.5) > H(mx - nx * 2.5, mz - nz * 2.5)) [ax, az, bx, bz] = [bx, bz, ax, az]; }
  const L = Math.hypot(bx - ax, bz - az), tx = (bx - ax) / L, tz = (bz - az) / L, nx = -tz, nz = tx, N = run.n, seg = L / N;
  const at = (s, d) => [ax + tx * s + nx * d, az + tz * s + nz * d];
  // each sample along the run: the low ground in front, the high ground behind
  const S = [];
  for (let s = 0; s <= L + 1e-6; s += 0.5) {
    // (the low ground: just in front of the slope's steep part (foot: the outermost point steeper than 42°); a gentle ramp of
    //  earth or grass in front of it stays the terrain's)
    let hi = -Infinity, foot = null;
    for (let d = -3; d <= 0; d += 0.25) hi = Math.max(hi, H(...at(s, d)));
    for (let d = -3; d <= 3; d += 0.05) if (H(...at(s, d - 0.1)) - H(...at(s, d + 0.1)) > 0.18) foot = d;
    const lo = foot === null ? H(...at(s, 0)) : H(...at(s, foot + 0.3));
    S.push({ s, lo, hi, foot });
  }
  const pieces = [];
  for (let k = 0; k < N; k++) {
    const own = S.filter((q) => q.s >= k * seg - 1e-6 && q.s <= (k + 1) * seg + 1e-6);
    const lo = Math.min(...own.map((q) => q.lo)), hi = own.reduce((a, q) => a + q.hi, 0) / own.length;
    const y0 = lo - 0.15, sy = (hi + 0.04 - y0) / 4.08;
    // where the slope falls under a height, walked out from the high ground behind, down the slope (a bump on the low
    // ground in front is not the slope)
    const cross = (s, y) => { let dy = null; for (let d = -3; d <= 3; d += 0.05) { if (H(...at(s, d)) >= y) dy = d; else if (dy !== null) break; } return dy; };
    // the face leans back as the slope does (the kit's face is upright: on a slope of 45–60° an upright face stood a metre
    // or two out of the hill at its foot): the median over the samples of the upper slope's run over its rise, from 0
    // (upright) to LEAN_MAX; the kit is sheared by it, its strata kept level
    const leans = own.map((q) => { const ya = q.lo + 0.4 * (hi - q.lo), a = cross(q.s, ya), b = cross(q.s, hi - 0.3); return a === null || b === null ? null : (a - b) / Math.max(0.5, hi - 0.3 - ya); }).filter((v) => v !== null).sort((u, v) => u - v);
    const lean = Math.max(0, Math.min(LEAN_MAX, leans.length ? leans[leans.length >> 1] : 0));
    // how far out the face must stand at each sample: at each height, the outermost point of the slope at or over it
    let need = -Infinity;
    for (const q of own) for (let y = q.lo + 0.15; y <= hi - 0.15; y += 0.2) {   // (each sample from its own foot)
      const dy = cross(q.s, y);
      if (dy === null) continue;
      // (only where the slope there is steep, the terrain's own rock: earth or grass banked against the face's foot is
      //  the look of a cliff's foot, rock texture through the modelled face is not)
      if (H(...at(q.s, dy - 0.15)) - H(...at(q.s, dy + 0.15)) < 0.27) continue;
      need = Math.max(need, dy - (faceAt(F, (y - y0) / sy) - lean * (y - y0)) + 0.04);
    }
    // (and never more than FOOT_OUT m out of the slope's steep foot, the median of the samples': where the slope is concave,
    //  gentle at its foot, the face hiding all of it stood metres out over the walked ground; there a little of the
    //  terrain's own rock shows in the face's upper strata instead)
    const feet = own.map((q) => q.foot).filter((v) => v !== null).sort((u, v) => u - v);
    if (feet.length) need = Math.min(need, feet[feet.length >> 1] + FOOT_OUT);
    pieces.push({ k, y0, sy, lean, need: Number.isFinite(need) ? need : 0, lo, hi });
  }
  // the joints: each at the larger need of the lengths it joins
  const J = [];
  for (let k = 0; k <= N; k++) J.push(Math.max(pieces[k - 1]?.need ?? -Infinity, pieces[k]?.need ?? -Infinity));
  const out = pieces.map((p) => {
    const [x0, z0] = at(p.k * seg, J[p.k]), [x1, z1] = at((p.k + 1) * seg, J[p.k + 1]);
    const ex = x1 - x0, ez = z1 - z0, len = Math.hypot(ex, ez);
    // the length's own front: (-t.z, t.x) of its own direction; turned so the kit's +z is it (local +x along the run)
    const ry = Math.atan2(-ez / len, ex / len);
    // (every other length mirrored, its cracks and ledges not repeating; the end columns' profile is the same both ways)
    // its top: 3 cm under the ground 1.1 m behind its face (the grass behind covers the kit's flat top; its rounded lip
    // shows where the ground falls to the face), never lower than the old top less 0.4 m
    let top = 0;
    for (let f = 0.1; f < 1; f += 0.2) top += H(...at((p.k + f) * seg, J[p.k] + (J[p.k + 1] - J[p.k]) * f - 1.1 - p.lean * (p.hi - p.y0))) / 5;
    top = Math.min(Math.max(top - 0.03, p.hi - 0.4), p.hi + 0.2);   // (and no higher than the high ground behind the face: a terrace above it is not this face's top)
    const sy = (top - p.y0) / 4.08;
    return { piece: 'cliffStraight', x: (x0 + x1) / 2, y: p.y0, z: (z0 + z1) / 2, ry, sx: (len / 4) * (p.k % 2 ? -1 : 1), sy, sz: 1, shear: +(p.lean * sy).toFixed(2), lean: +p.lean.toFixed(2), need: [J[p.k], J[p.k + 1]], lo: p.lo, hi: p.hi, top };
  });
  // the run's open ends: a tall outcrop over each end cap, its foot on the low ground, about two thirds of the cliff high
  for (const [e, s, side] of (run.ends || []).map((e) => (e === 'a' ? [e, 0, -1] : [e, L, 1]))) {
    const k = side < 0 ? 0 : N - 1, p = out[k], d = J[side < 0 ? 0 : N] - 0.45 - p.lean * 1.2, [x, z] = at(s + side * 0.5, d);   // (half in the slope past the end: it stands out of the hill no further than the face's foot)
    const sc = Math.max(0.8, Math.min(1.1, ((p.top - p.lo) * 0.7) / 2.5));
    out.push({ piece: 'outcropTall', x, y: p.lo - 0.15 * sc, z, ry: p.ry + (side < 0 ? 0.5 : -0.4), sx: sc, sy: sc, sz: sc, end: e });
  }
  return out;
}

// Each place varied, so no two neighbours are the same piece the same way (the coordinator, after the owner's draft): a
// seeded random per site (the same every load) gives each a turn of up to VARY_YAW, a scale in VARY_S (a cliff length:
// its depth only, its length and height are the fit's), a mirror (the cliff lengths keep their alternate one); a draw
// that repeats its neighbour's mirror and scale (within 0.06) is drawn again.
const VARY_YAW = 0.06, VARY_S = [0.9, 1.15];
const hash = (t) => { let h = 2166136261; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); return h >>> 0; };
function vary(places, id) {
  let st = hash(id) || 1;
  const r = () => ((st = (Math.imul(st, 1664525) + 1013904223) >>> 0) / 4294967296);
  let prev = null;
  for (const p of places) {
    const [s0, s1] = p.vary || VARY_S, cliff = p.piece.startsWith('cliffStraight');
    let m, sc, yaw, n = 0;
    do { m = cliff ? Math.sign(p.sx) : r() < 0.5 ? -1 : 1; sc = s0 + (s1 - s0) * r(); yaw = (r() * 2 - 1) * VARY_YAW; }
    while (prev && prev.piece === p.piece && prev.m === m && Math.abs(prev.sc - sc) < 0.06 && ++n < 8);
    if (cliff) {
      // turned about its middle, then moved out by what its back end went in (the face never nearer the slope than the
      // fit), and 3% longer, its joints kept closed
      const half = Math.abs(p.sx) * 2, out = half * Math.abs(Math.sin(yaw));
      p.x += Math.sin(p.ry) * out; p.z += Math.cos(p.ry) * out;
      p.ry += yaw; p.sx *= 1.03; p.sz *= sc;
    } else {
      p.ry += yaw * 4;   // (a free piece turns further: up to ~14°)
      p.sx = Math.abs(p.sx) * sc * m; p.sz *= sc;
      if (!p.flat) p.sy *= sc;
    }
    p.m = m; p.sc = +sc.toFixed(3);
    prev = p;
  }
  return places;
}

// the variants mixed: along a run no two neighbours the same piece; with variants the cliff lengths are not mirrored
// (their strata dip one way: mirrored every other length they made a chevron)
function pickVariants(places, id, CLIFFS, TALLS) {
  let st = hash(id + ':v') || 1;
  const r = () => ((st = (Math.imul(st, 1664525) + 1013904223) >>> 0) / 4294967296);
  let prevC = null, prevT = null;
  for (const p of places) {
    const L = p.piece === 'cliffStraight' ? CLIFFS : p.piece === 'outcropTall' ? TALLS : null;
    if (!L || L.length < 2) continue;
    const prev = L === CLIFFS ? prevC : prevT, opts = L.filter((n) => n !== prev), pick = opts[Math.floor(r() * opts.length) % opts.length];
    p.piece = pick;
    if (L === CLIFFS) { p.sx = Math.abs(p.sx); prevC = pick; } else prevT = pick;
  }
}

// the kit's straight leaned back: local z − k·y (its strata stay level; normals by the shear's inverse transpose)
const SHEAR = new Map();
function sheared(g, k) {
  if (!k) return g;
  const key = g.uuid + ':' + k.toFixed(2);
  if (SHEAR.has(key)) return SHEAR.get(key);
  const o = g.clone(), P = o.attributes.position, N = o.attributes.normal, n = new THREE.Vector3();
  for (let i = 0; i < P.count; i++) {
    P.setZ(i, P.getZ(i) - k * P.getY(i));
    n.set(N.getX(i), N.getY(i) + k * N.getZ(i), N.getZ(i)).normalize(); N.setXYZ(i, n.x, n.y, n.z);
  }
  o.computeBoundingSphere();
  SHEAR.set(key, o);
  return o;
}

// the old rocks of a site go from the cliff rocks' batch: whole rocks (closed solids of shared corners), by their centre
function dropOld(mesh, gone) {
  const P = mesh.geometry.attributes.position, A = P.array, nT = P.count / 3, par = new Map();
  const key = (i) => `${A[i * 3].toFixed(4)},${A[i * 3 + 1].toFixed(4)},${A[i * 3 + 2].toFixed(4)}`;
  const find = (k) => { let r = k; while (par.get(r) !== r) r = par.get(r); par.set(k, r); return r; };
  for (let t = 0; t < nT; t++) {
    const ks = [key(t * 3), key(t * 3 + 1), key(t * 3 + 2)];
    for (const k of ks) if (!par.has(k)) par.set(k, k);
    par.set(find(ks[1]), find(ks[0])); par.set(find(ks[2]), find(ks[0]));
  }
  const C = new Map();
  for (let t = 0; t < nT; t++) {
    const r = find(key(t * 3)); let c = C.get(r); if (!c) C.set(r, (c = [0, 0, 0, 0]));
    for (let v = 0; v < 3; v++) { const i = t * 3 + v; c[0] += A[i * 3]; c[1] += A[i * 3 + 1]; c[2] += A[i * 3 + 2]; c[3]++; }
  }
  const out = new Set();
  for (const [r, c] of C) if (gone(c[0] / c[3], c[2] / c[3])) out.add(r);
  if (!out.size) return 0;
  const drop = new Uint8Array(nT);
  for (let t = 0; t < nT; t++) if (out.has(find(key(t * 3)))) drop[t] = 1;
  const g = mesh.geometry;
  for (const [name, at] of Object.entries(g.attributes)) {
    const s = at.itemSize, src = at.array, dst = new Float32Array(src.length);
    let o = 0;
    for (let t = 0; t < nT; t++) if (!drop[t]) { dst.set(src.subarray(t * 3 * s, (t + 1) * 3 * s), o); o += 3 * s; }
    g.setAttribute(name, new THREE.Float32BufferAttribute(dst.slice(0, o), s));
  }
  g.computeBoundingBox(); g.computeBoundingSphere();
  return out.size;
}

// Place every site. root: Citadel's outdoor group; H: the terrain's height; rocks: the cliff rocks' mesh. Returns the
// stats { sites, pieces, tris, dropped, ms, tops } (tops: the pieces' triangles, world positions, non-indexed, for the
// camera's ground) or null (off, or the kit not here: nothing changes).
export function placeRocks157(root, H, rocks, sites = SITES157) {
  if (!R157 || !rocks) return null;
  // the variants the kit has (B and C of the straight cliff and the tall outcrop, where a kit has them; kit157: one of each)
  const has = (n) => !!geo613(KEY157, n, { count: false });
  const CLIFFS = ['cliffStraight', 'cliffStraightB', 'cliffStraightC'].filter(has), TALLS = ['outcropTall', 'outcropTallB', 'outcropTallC'].filter(has);
  if (!CLIFFS.length) return null;
  const t0 = performance.now(), mat = mat613();
  const Fs = CLIFFS.map((n) => faceProfile(geo613(KEY157, n, { count: false }))), F = Fs[0].map((_, j) => Math.min(...Fs.map((f) => f[j])));
  const grp = new THREE.Group(); grp.name = 'rocks157';
  const st = { sites: {}, pieces: 0, tris: 0, dropped: 0, ms: 0, places: [] };
  for (const site of sites) {
    const places = [];
    for (const run of site.runs || []) places.push(...fitRun(H, run, F));
    pickVariants(places, site.id, CLIFFS, TALLS);
    for (const o of site.pieces || []) places.push({ piece: o.piece, x: o.x, y: Math.min(...[[0, 0], [0.6, 0], [-0.6, 0], [0, 0.6], [0, -0.6]].map(([dx, dz]) => H(o.x + dx * o.s, o.z + dz * o.s))) - (o.sink ?? 0.12) * o.s, z: o.z, ry: o.ry || 0, sx: o.s, sy: o.s * (o.sy ?? 1), sz: o.s, vary: o.vary, flat: o.piece === 'rockPatch' });
    vary(places, site.id);   // (a patch keeps its height: 6–11 cm proud)
    // the old rocks: centres along a run within 2.5 m of its line (either side), or within an outcrop's reach
    const inSite = (x, z) => (site.runs || []).some(({ a, b }) => {
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / L, tz = (b[1] - a[1]) / L, s = (x - a[0]) * tx + (z - a[1]) * tz, d = -(x - a[0]) * tz + (z - a[1]) * tx;
      return s > -0.6 && s < L + 0.6 && Math.abs(d) < 2.5;
    }) || (site.pieces || []).some((o) => Math.hypot(x - o.x, z - o.z) < (o.take ?? 0)) || (site.take || []).some(([x0, z0, x1, z1]) => x > x0 && x < x1 && z > z0 && z < z1);
    const dropped = dropOld(rocks, inSite);
    const B = new Batch(grp);
    let tris = 0;
    for (const p of places) {
      const g0 = geo613(KEY157, p.piece);
      if (!g0) continue;
      const g = sheared(g0, p.shear || 0);
      B.add(g, mat, p.x, p.y, p.z, 0, p.ry, 0, p.sx, p.sy, p.sz);
      tris += g.index.count / 3;
    }
    for (const m of B.build()) { m.name = 'rocks157:' + site.id; m.userData.rocks157 = site.id; }
    st.sites[site.id] = { pieces: places.length, tris, dropped, places: places.map((p) => ({ ...p, x: +p.x.toFixed(2), y: +p.y.toFixed(2), z: +p.z.toFixed(2), ry: +p.ry.toFixed(3), sx: +p.sx.toFixed(3), sy: +p.sy.toFixed(3) })) };
    st.pieces += places.length; st.tris += tris; st.dropped += dropped;
  }
  root.add(grp);
  // the pieces' triangles in world space, for the camera's ground (world.js camGround1512)
  const tops = [];
  grp.updateMatrixWorld(true);
  for (const m of grp.children) {
    const P = m.geometry.attributes.position.array, I = m.geometry.index.array;
    for (let i = 0; i < I.length; i++) tops.push(P[I[i] * 3], P[I[i] * 3 + 1], P[I[i] * 3 + 2]);
  }
  st.tops = new Float32Array(tops);
  st.ms = +(performance.now() - t0).toFixed(1);
  return st;
}
