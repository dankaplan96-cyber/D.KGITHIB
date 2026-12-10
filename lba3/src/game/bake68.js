// BAKE-68 (the user, 10.12, at the orchard and the old grounds' water tank: "why does this look so unbaked?"): Principal
// Island's props there were flat-colour primitives with nothing where they meet the ground. Here, behind `?bake68=old`
// (on by default; `=old` is exactly the island as it was):
//   shading   the props' colours carry their own light in their vertices (the game's way: kitpack.js, merge.js recolor):
//             darker toward the ground and under overhangs, lighter on the tops, so they fold into the island's merged
//             vertex-coloured meshes (merge.js twinOf) and add no draw
//   trees     the orchard's blossom trees (principal68s7b.js) rebuilt: the kit's leaning, forked trunk and six crowns, the
//             crowns smooth and shaded, five-petalled flowers over them; the flat petal disc at the foot replaced by
//             petals scattered on the ground (each its own size, colour and turn, laid on the ground's shape)
//   hives     stage 4's beehives (principal68s4.js) as box hives: a stand, a landing board, three supers with lips and
//             hand holds, a gabled lid with eaves; the orchard's skeps (kit 133) shaded
//   tank      the old grounds' water tank (principal68.js) on a cart: two axles, four spoked wheels, end caps, hoops, a
//             filler and a tap, a drawbar; inside its old collider (CLUTTER-613's)
//   contact   a soft shadow under each of these props (and the grounds' haystacks, hay cocks and planters), all of them
//             one mesh with the game's blob texture (rig.js createBlobShadow's), laid on the ground's shape
// The flowers and the petals cast no shadow (stage 7b's ground cover cells: culled with distance, principal68s7b.js).
// Evidence: automated runtime only (SwiftShader).
import * as THREE from 'three';
import { textures } from '../engine/textures.js';
import { pm, cached, bbox, cyl, mergeGeos } from './kit.js';

export const BAKE68 = typeof location === 'undefined' || !/[?&]bake68=old\b/.test(location.search);

const PI = Math.PI;
// (an index for a geometry without one; weld: vertices at the same place made one, only the position kept)
const indexed = (g) => { if (!g.index) g.setIndex([...Array(g.attributes.position.count).keys()]); return g; };
function weld(g) { const P = g.attributes.position, map = new Map(), pos = [], idx = [];
  for (let i = 0; i < P.count; i++) { const k = P.getX(i).toFixed(4) + ',' + P.getY(i).toFixed(4) + ',' + P.getZ(i).toFixed(4); let w = map.get(k); if (w === undefined) { w = pos.length / 3; map.set(k, w); pos.push(P.getX(i), P.getY(i), P.getZ(i)); } idx.push(w); }
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); o.setIndex(g.index ? Array.from(g.index.array, (i) => idx[i]) : idx); return o; }
const rng = (seed) => { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// the one material of the baked props: white, its colours in the vertices (merged into the island's vertex-coloured twin)
export const VC68 = (rough = 0.85) => pm('#ffffff', rough, { vertexColors: true });

// ------------------------------------------------------------------ vertex shading
// colour *= (a ground term: floor at the foot, 1 from `reach` up) x (a sky term: `down` facing the ground, `up` facing the
// sky); `extra(x, y, z, nx, ny, nz)` a further factor (a recess, the inside of a crown). In the geometry's own frame.
export function shade(geo, { foot = 0, reach = 0.35, floor = 0.6, down = 0.74, up = 1.05, extra = null } = {}) {
  const P = geo.attributes.position, N = geo.attributes.normal, n = P.count;
  let C = geo.attributes.color;
  if (!C) { C = new THREE.BufferAttribute(new Float32Array(n * 3).fill(1), 3); geo.setAttribute('color', C); }
  for (let i = 0; i < n; i++) {
    const x = P.getX(i), y = P.getY(i), z = P.getZ(i), nx = N.getX(i), ny = N.getY(i), nz = N.getZ(i);
    const g = floor + (1 - floor) * sstep(0, reach, y - foot), s = ny >= 0 ? 1 + (up - 1) * ny : 1 + (1 - down) * ny;
    const k = g * s * (extra ? extra(x, y, z, nx, ny, nz) : 1);
    C.setXYZ(i, Math.min(1, C.getX(i) * k), Math.min(1, C.getY(i) * k), Math.min(1, C.getZ(i) * k));
  }
  C.needsUpdate = true;
  return geo;
}
// parts [geometry, colour, matrix] → one indexed geometry with position, normal, uv and colour (kit.js mergeGeos)
const M4 = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new THREE.Vector3(sx, sy, sz));
const paint = (geo, hex) => { const g = indexed(geo.clone()), c = new THREE.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3)); if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2)); return g; };
const join = (parts) => mergeGeos(parts.map(([g, hex, m]) => [paint(g, hex), m]), true);
// a bar between two points (its section w x h)
const barM = (a, b, w, h = w) => { const d = new THREE.Vector3().subVectors(b, a), L = d.length(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  return [new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), q, new THREE.Vector3(w, L, h))]; };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const BOX = () => cached('b68box', () => new THREE.BoxGeometry(1, 1, 1));

// ------------------------------------------------------------------ a tapered limb (rings along a polyline)
function taper(pts, radii, seg, hex, hexD) {
  const pos = [], nrm = [], col = [], idx = [], c0 = new THREE.Color(hex), c1 = new THREE.Color(hexD), up = V(0, 1, 0);
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const p = V(...pts[i]), t = V(...pts[Math.min(n - 1, i + 1)]).sub(V(...pts[Math.max(0, i - 1)])).normalize();
    const a = new THREE.Vector3().crossVectors(t, Math.abs(t.y) > 0.95 ? V(1, 0, 0) : up).normalize(), b = new THREE.Vector3().crossVectors(t, a).normalize();
    for (let k = 0; k <= seg; k++) { const w = (k / seg) * PI * 2, d = a.clone().multiplyScalar(Math.cos(w)).add(b.clone().multiplyScalar(Math.sin(w)));
      pos.push(p.x + d.x * radii[i], p.y + d.y * radii[i], p.z + d.z * radii[i]); nrm.push(d.x, d.y, d.z);
      const c = k % 2 ? c0 : c1; col.push(c.r, c.g, c.b); }
  }
  for (let i = 0; i < n - 1; i++) for (let k = 0; k < seg; k++) { const a = i * (seg + 1) + k, b = a + seg + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx);   // (no uv: the tufts' bucket)
  return g;
}

// ------------------------------------------------------------------ the blossom tree (kit 133's, props133_poly.py k_blossom_tree)
// In the kit's own units (1.67 high; the island scales it by 2.0–2.5). The kit's trunk and limbs, its six crowns where it
// had them (the same outline), each a smooth lump (an icosahedron, its vertices shared: soft, not faceted), pink or white,
// lighter on top, darker underneath and toward the trunk. `variant` turns which crown takes which colour, and where the
// flowers fall.
const BLOSSOM = ['#ffb8d8', '#ff9ac4', '#fff0f4', '#ffc8e0', '#f4a0d0'];
const CROWNS = [[[0.0, 1.12, 0.0], 0.5, 0.62], [[0.32, 1.02, 0.18], 0.36, 0.44], [[-0.34, 1.05, 0.1], 0.38, 0.46],
  [[0.05, 1.0, -0.36], 0.36, 0.42], [[-0.12, 1.02, 0.36], 0.34, 0.4], [[0.2, 1.38, -0.08], 0.32, 0.36]];
// a crown's lump: centre, radii (the kit's blob: flatter underneath)
const lumpOf = ([c, r, h]) => ({ c: V(c[0], c[1] + 0.3 * h, c[2]), r, h: 0.5 * h });
const LUMPS = CROWNS.map(lumpOf);
const inLump = (L, p) => { const dx = (p.x - L.c.x) / L.r, dy = (p.y - L.c.y) / (p.y < L.c.y ? L.h * 0.7 : L.h), dz = (p.z - L.c.z) / L.r; return dx * dx + dy * dy + dz * dz; };
const lumpHex = (i, variant) => BLOSSOM[(i + 1 + variant) % BLOSSOM.length];
const PALE = new Set([BLOSSOM[2], BLOSSOM[3]]);
export const treeGeo68 = (variant = 0) => cached('b68tree' + variant, () => {
  const BARK = '#7a4a32', BARK_D = '#5a3422';
  const trunk = taper([[0, -0.04, 0], [0.04, 0.35, 0.02], [0.02, 0.7, -0.03], [0.0, 0.92, 0.0]], [0.115, 0.095, 0.082, 0.07], 7, BARK, BARK_D);
  const limbs = [-1, 1].map((sx) => taper([[0.0, 0.85, 0.0], [sx * 0.18, 1.05, 0.06 * sx], [sx * 0.3, 1.22, 0.1 * sx]], [0.055, 0.04, 0.025], 5, BARK, BARK_D));
  const wood = mergeGeos([trunk, ...limbs].map((x) => [x, new THREE.Matrix4()]), true);
  shade(wood, { foot: 0, reach: 0.3, floor: 0.55, down: 0.7, up: 1.05 });
  const geos = [wood];
  const ico = cached('b68ico', () => { const g = weld(new THREE.IcosahedronGeometry(1, 1)); g.computeVertexNormals(); return g; });
  // (a crown's light: lighter toward the top, darker underneath, toward the trunk and where another lump is close; its
  //  shadows warm (pink to plum, not grey): the red and blue kept more than the green)
  LUMPS.forEach((L, i) => {
    const g = ico.clone(), P = g.attributes.position, top = new THREE.Color('#fff4f8'), base = new THREE.Color(lumpHex(i, variant)), col = new Float32Array(P.count * 3);
    for (let k = 0; k < P.count; k++) { const ux = P.getX(k), uy = P.getY(k), uz = P.getZ(k); P.setXYZ(k, L.c.x + ux * L.r, L.c.y + uy * (uy < 0 ? L.h * 0.7 : L.h), L.c.z + uz * L.r); }
    g.computeVertexNormals();
    const N = g.attributes.normal;
    for (let k = 0; k < P.count; k++) {
      const x = P.getX(k), y = P.getY(k), z = P.getZ(k), nx = N.getX(k), ny = N.getY(k), nz = N.getZ(k), d = Math.hypot(x, z) || 1, inward = Math.max(0, -(nx * x + nz * z) / d);
      let near = 0; const p = V(x, y, z); LUMPS.forEach((M, j) => { if (j !== i) near = Math.max(near, sstep(1.9, 1.0, inLump(M, p))); });
      let kk = (ny >= 0 ? 1 : 1 + 0.36 * ny) * (1 - 0.18 * inward) * (1 - 0.16 * near) * (0.86 + 0.14 * sstep(0.8, 1.45, y));
      if (PALE.has(lumpHex(i, variant))) kk = 1 - (1 - kk) * 0.55;   // (a pale crown's shade lighter: not grey)
      const c = base.clone().lerp(top, 0.5 * sstep(0.2, 0.95, ny) * (PALE.has(lumpHex(i, variant)) ? 0.6 : 1));
      col[k * 3] = Math.min(1, c.r * Math.pow(kk, 0.6)); col[k * 3 + 1] = Math.min(1, c.g * kk); col[k * 3 + 2] = Math.min(1, c.b * Math.pow(kk, 0.75));
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(P.count * 2), 2));
    geos.push(g);
  });
  return mergeGeos(geos.map((x) => [x, new THREE.Matrix4()]), true);
});
// a flower head in 8 triangles (as many as the octahedron it replaces): five wedge petals, broad at their ends, cupped a
// little, about a five-sided heart; in the frame (a, b, n) at p. Pushed as plain triangles (no index).
function head(out, p, a, b, n, R, pc, hc, spin, lit = 1) {
  const at = (rad, ang, lift) => { const ca = Math.cos(ang + spin), sa = Math.sin(ang + spin);
    return [p.x + (a.x * ca + b.x * sa) * rad + n.x * lift, p.y + (a.y * ca + b.y * sa) * rad + n.y * lift, p.z + (a.z * ca + b.z * sa) * rad + n.z * lift, ca, sa]; };
  const put = (v, c) => { out.pos.push(v[0], v[1], v[2]); const tn = V(n.x + (a.x * v[3] + b.x * v[4]) * 0.35, n.y + (a.y * v[3] + b.y * v[4]) * 0.35, n.z + (a.z * v[3] + b.z * v[4]) * 0.35).normalize(); out.nrm.push(tn.x, tn.y, tn.z); out.col.push(c.r * lit, c.g * lit, c.b * lit); };
  const inner = pc.clone().lerp(hc, 0.3);
  for (let k = 0; k < 5; k++) { const a0 = (k / 5) * PI * 2; put(at(R * 0.2, a0, R * 0.02), inner); put(at(R, a0 - 0.5, R * 0.3), pc); put(at(R, a0 + 0.5, R * 0.3), pc); }   // (counter-clockwise seen from n: front faces)
  const H = [0, 1, 2, 3, 4].map((k) => at(R * 0.32, (k / 5) * PI * 2 + PI / 5, R * 0.08));
  for (const [i, j, k] of [[0, 1, 2], [0, 2, 3], [0, 3, 4]]) { put(H[i], hc); put(H[j], hc); put(H[k], hc); }
}
const geoOf = (out, { index = false, uv = false } = {}) => { const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(out.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(out.nrm, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(out.col, 3));
  if (uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(out.pos.length / 3 * 2), 2));
  if (index) g.setIndex(out.idx || [...Array(out.pos.length / 3).keys()]); return g; };
// stage 4's drift flower (principal68s4.js FL): its three-sided stem and a flat five-petalled head in place of the octahedron
// (11 triangles, as before); laid out as the old one (no index, a uv: the same bucket in the ground cover's merge)
export function driftFlower68(petal, heart, h) {
  const out = { pos: [], nrm: [], col: [] }, st = new THREE.ConeGeometry(0.014, h, 3, 1, true).translate(0, h / 2, 0).toNonIndexed(), green = new THREE.Color('#3f7d2e');
  const P = st.attributes.position, N = st.attributes.normal; for (let i = 0; i < P.count; i++) { out.pos.push(P.getX(i), P.getY(i), P.getZ(i)); out.nrm.push(N.getX(i), N.getY(i), N.getZ(i)); out.col.push(green.r, green.g, green.b); }
  const n = V(0.18, 1, 0.1).normalize(), a = new THREE.Vector3().crossVectors(n, V(1, 0, 0)).normalize(), b = new THREE.Vector3().crossVectors(n, a);
  head(out, V(0, h, 0), a, b, n, 0.075, new THREE.Color(petal), new THREE.Color(heart), 0.3);
  return geoOf(out, { uv: true });
}
// the flowers over a tree's crowns (in the tree's units): five round-ended petals about a deeper heart, a little cupped,
// facing out of the lump they sit on (white on the pink lumps, pink on the pale ones); none inside another lump; more on
// top and the sides than underneath. 8 triangles each.
export const flowersGeo68 = (variant = 0, n = 48) => cached('b68flowers' + variant + ',' + n, () => {
  const r = rng(700 + variant * 13), out = { pos: [], nrm: [], col: [] };
  const areas = LUMPS.map((L) => L.r * L.r), tot = areas.reduce((a, b) => a + b, 0);
  const pal = (l) => l.map(([a, b]) => [new THREE.Color(a), new THREE.Color(b)]);
  const ON_PINK = pal([['#fffafc', '#e06a8e'], ['#fff2f7', '#f0b040'], ['#ffffff', '#d85a82']]), ON_PALE = pal([['#ff8cbc', '#b8305e'], ['#ffa6ca', '#f0b040'], ['#f77fb0', '#a82a55']]);
  let made = 0;
  for (let tries = 0; made < n && tries < n * 30; tries++) {
    let pick = r() * tot, li = 0; while (pick > areas[li] && li < LUMPS.length - 1) pick -= areas[li++];
    const L = LUMPS[li], u = r() * 2 - 1, w = r() * PI * 2, s = Math.sqrt(1 - u * u), d = V(s * Math.cos(w), u, s * Math.sin(w));
    if (d.y < -0.2 || (d.y < 0.2 && r() < 0.45)) continue;   // (mostly over the top and the sides)
    const p = V(L.c.x + d.x * L.r * 1.012, L.c.y + d.y * (d.y < 0 ? L.h * 0.7 : L.h) * 1.012, L.c.z + d.z * L.r * 1.012);
    if (LUMPS.some((M, j) => j !== li && inLump(M, p) < 1.0)) continue;
    const nn = V(d.x / L.r, d.y / (d.y < 0 ? L.h * 0.7 : L.h), d.z / L.r).normalize(), a = new THREE.Vector3().crossVectors(nn, Math.abs(nn.y) > 0.9 ? V(1, 0, 0) : V(0, 1, 0)).normalize(), b = new THREE.Vector3().crossVectors(nn, a);
    const P0 = PALE.has(lumpHex(li, variant)) ? ON_PALE : ON_PINK, R = 0.034 + r() * 0.018, spin = r() * PI * 2, [pc, hc] = P0[Math.floor(r() * P0.length)];
    head(out, p, a, b, nn, R * 1.15, pc, hc, spin, 0.9 + 0.1 * Math.max(0, nn.y));
    made++;
  }
  return geoOf(out, { index: true });   // (indexed, no uv: the tufts' bucket in the ground cover's merge, no draw of its own)
});
// fallen petals round a tree's foot, in the world (laid on the ground's own shape by gy): more under the crown's edge, in
// small drifts; each a small oval, its middle a little raised (soft, not a disc), its own size, tint and turn. 4 triangles each.
export function petalsGeo68(x0, z0, s, gy, seed, n = 46) {
  const r = rng(seed), pos = [], nrm = [], col = [], idx = [], C = ['#ffb8d8', '#ff9ac4', '#ffc8e0', '#f4a0d0', '#ffd6e8', '#fbe6ef'].map((h) => new THREE.Color(h));
  const drifts = [0, 1, 2].map(() => [r() * PI * 2, 0.5 + r() * 0.5]);
  for (let i = 0; i < n; i++) {
    const [da, dr] = drifts[i % 3], a = r() < 0.55 ? da + (r() - 0.5) * 1.4 : r() * PI * 2, rad = (0.18 + Math.sqrt(r()) * 0.62 * (0.7 + dr * 0.4)) * s;
    const px = Math.cos(a) * rad, pz = Math.sin(a) * rad, L = (0.04 + r() * 0.035) * (r() < 0.12 ? 1.35 : 1), W = L * (0.55 + r() * 0.2), t = r() * PI, ct = Math.cos(t), st = Math.sin(t);
    const c = C[Math.floor(r() * C.length)].clone().multiplyScalar(0.86 + r() * 0.12), cm = c.clone().lerp(new THREE.Color('#fff4f8'), 0.3), base = pos.length / 3;
    for (const [u, v, lift, cc] of [[-L, 0, 0, c], [-0.45 * L, -W, 0.004, c], [0.45 * L, -W, 0.006, cm], [L, 0, 0.002, c], [0.45 * L, W, 0.006, cm], [-0.45 * L, W, 0.004, c]]) {
      const wx = px + u * ct - v * st, wz = pz + u * st + v * ct;
      pos.push(wx, gy(x0 + wx, z0 + wz) + 0.014 + lift, wz); nrm.push(0, 1, 0); col.push(cc.r, cc.g, cc.b);
    }
    idx.push(base, base + 2, base + 1, base, base + 3, base + 2, base, base + 4, base + 3, base, base + 5, base + 4);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setIndex(idx);
  return g;
}

// ------------------------------------------------------------------ stage 4's box hive (principal68s4.js), its foot at 0
// About as wide as the old one (0.62 m; its collider r 0.38 unchanged), 1.38 high (the old 1.3). Front: +z.
export const hiveGeo68 = (k = 0) => cached('b68hive' + k, () => {
  const P = [], WD = '#7a5a3c', WL = '#a8805a', BODY = [['#f2ead6', '#efe0b8'], ['#e8c870', '#f2ead6'], ['#9ec0c8', '#f2ead6']][k % 3], DARK = '#2a2220';
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) P.push([BOX(), WD, M4(sx * 0.24, 0.15, sz * 0.24, 0, 0, 0, 0.06, 0.3, 0.06)]);
  P.push([bbox(0.62, 0.05, 0.62, 0.01), WL, M4(0, 0.325, 0)]);                                   // the stand's top
  P.push([bbox(0.54, 0.06, 0.54, 0.01), WD, M4(0, 0.38, 0)]);                                    // the floor
  P.push([bbox(0.5, 0.025, 0.2, 0.005), WL, M4(0, 0.36, 0.33, -0.25)]);                          // the landing board
  let y = 0.41;
  for (let i = 0; i < 3; i++) { const h = i === 0 ? 0.27 : 0.22, c = i % 2 ? BODY[1] : BODY[0];
    P.push([bbox(0.5, h, 0.5, 0.012), c, M4(0, y + h / 2, 0)]);
    P.push([bbox(0.54, 0.035, 0.54, 0.006), c, M4(0, y + h - 0.0175, 0)]);                        // the lip at its top (the next sits on it)
    for (const s of [-1, 1]) P.push([BOX(), DARK, M4(s * 0.252, y + h * 0.62, 0, 0, 0, 0, 0.01, 0.035, 0.15)]);   // hand holds
    y += h; }
  P.push([BOX(), DARK, M4(0, 0.425, 0.251, 0, 0, 0, 0.26, 0.03, 0.01)]);                          // the entrance
  // the lid: a gable over the supers, its boards overhanging as eaves, a ridge cap
  const G = cached('b68gable', () => { const s = new THREE.Shape(); s.moveTo(-0.29, 0); s.lineTo(0.29, 0); s.lineTo(0, 0.17); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: 0.56, bevelEnabled: false }); g.translate(0, 0, -0.28); return g; });
  P.push([G, BODY[0], M4(0, y, 0)]);
  const RF = '#b0563c', ang = Math.atan2(0.17, 0.29), Ls = Math.hypot(0.29, 0.17) + 0.08;
  for (const s of [-1, 1]) P.push([bbox(Ls, 0.035, 0.68, 0.008), RF, M4(s * (Ls / 2 - 0.04) * Math.cos(ang), y + 0.025 + (0.17 - (Ls / 2 - 0.04) * Math.sin(ang)), 0, 0, 0, -s * ang)]);
  P.push([BOX(), '#8a3c2a', M4(0, y + 0.2, 0, 0, 0, PI / 4, 0.05, 0.05, 0.7)]);
  const g = join(P);
  shade(g, { foot: 0, reach: 0.55, floor: 0.5, down: 0.62, up: 1.06, extra: (x, yy, z, nx, ny) => (ny < -0.5 && yy > 0.3 ? 0.72 : 1) });   // (the eaves' and the lips' undersides)
  return g;
});

// ------------------------------------------------------------------ the old grounds' water tank on its cart (principal68.js)
// Local: its axis along +z from 0 (z 0.07..3.93 with the end caps; its colliders in principal68.js follow this footprint), the foot at 0, its top at 1.78
// (the collider's 1.8); the wheels at x ±0.98 (inside the collider's 1.2 half width). Front (the drawbar): z 0.
export const tankGeo68 = () => cached('b68tank', () => {
  const P = [], BODY = '#6f8c86', HOOP = '#3e4446', IRON = '#2e3236', WOOD = '#8a6440', WOOD_D = '#5e4228', RIM = '#4a3a2a', R = 0.6, YC = 1.19, Z0 = 0.25, Z1 = 3.75;
  P.push([cyl(R, R, Z1 - Z0, 20, 0, true), BODY, M4(0, YC, (Z0 + Z1) / 2, PI / 2)]);
  // the end caps: a shallow dome inside a rolled rim
  const dome = cached('b68dome', () => new THREE.SphereGeometry(1, 20, 5, 0, PI * 2, 0, PI / 2));
  for (const [z, s] of [[Z0, -1], [Z1, 1]]) { P.push([dome, BODY, M4(0, YC, z, s * PI / 2, 0, 0, R, 0.17, R)]); P.push([cached('b68rim', () => new THREE.TorusGeometry(1, 0.045, 6, 20)), HOOP, M4(0, YC, z, 0, 0, 0, R + 0.005, R + 0.005, 1)]); }
  for (const z of [0.95, 2.0, 3.05]) P.push([cyl(R + 0.025, R + 0.025, 0.07, 20), HOOP, M4(0, YC, z, PI / 2)]);   // the hoops
  // the filler on top (a collar and a lid), the tap low on the back cap
  P.push([cyl(0.2, 0.22, 0.09, 12), HOOP, M4(0, YC + R + 0.02, 2.0)]); P.push([cyl(0.17, 0.2, 0.05, 12), BODY, M4(0, YC + R + 0.085, 2.0)]);
  P.push([cyl(0.045, 0.045, 0.22, 8), IRON, M4(0.2, YC - 0.36, Z1 + 0.12, PI / 2)]); P.push([cyl(0.03, 0.045, 0.12, 8), IRON, M4(0.2, YC - 0.42, Z1 + 0.2)]);
  // the cart: two beams under it, two cradles, two axles, four wheels, the drawbar to the front on a block
  for (const s of [-1, 1]) P.push([bbox(0.12, 0.12, 3.5, 0.015), WOOD, M4(s * 0.42, 0.53, 2.0)]);
  for (const z of [0.95, 3.05]) P.push([bbox(1.0, 0.12, 0.18, 0.015), WOOD_D, M4(0, 0.65, z)]);
  for (const z of [0.95, 3.05]) { P.push([cyl(0.05, 0.05, 2.08, 8), IRON, M4(0, 0.42, z, 0, 0, PI / 2)]);
    for (const s of [-1, 1]) { const x = s * 0.97, W = new THREE.Matrix4().compose(V(x, 0.42, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, PI / 2)), V(1, 1, 1));
      P.push([cached('b68tyre', () => new THREE.TorusGeometry(0.385, 0.045, 6, 22).rotateX(PI / 2)), IRON, W]);
      P.push([cached('b68felloe', () => new THREE.CylinderGeometry(0.36, 0.36, 0.1, 22, 1, true)), RIM, W]);
      P.push([cyl(0.08, 0.08, 0.16, 10), WOOD_D, W]);
      for (let k = 0; k < 8; k++) { const a = (k / 8) * PI * 2; P.push([BOX(), WOOD, new THREE.Matrix4().multiplyMatrices(W, M4(Math.cos(a) * 0.22, 0, Math.sin(a) * 0.22, 0, -a, 0, 0.29, 0.04, 0.045))]); } } }
  for (const [a, b] of [[V(-0.42, 0.53, 0.28), V(0, 0.3, 0.06)], [V(0.42, 0.53, 0.28), V(0, 0.3, 0.06)]]) P.push([BOX(), WOOD_D, ...barM(a, b, 0.07)]);
  P.push([bbox(0.24, 0.26, 0.14, 0.02), WOOD_D, M4(0, 0.13, 0.1)]);
  const g = join(P);
  shade(g, { foot: 0, reach: 0.6, floor: 0.6, down: 0.74, up: 1.05, extra: (x, y, z, nx, ny) => (y < YC - 0.2 && ny < 0 && Math.abs(x) < R ? 0.88 : 1) });   // (the tank's underside over the cart)
  return g;
});

// ------------------------------------------------------------------ the kit 133 skep (principal68s7b.js): its own colours, shaded
// (the placer's bake hook, principal68s2.js: the piece's meshes once the kit is in; their geometries replaced by shaded copies)
const SHADED = new WeakMap();
export function shadeKitPiece(group, o = {}) {
  group.traverse((m) => { if (!m.isMesh) return; let g = SHADED.get(m.geometry);
    if (!g) { g = shade(m.geometry.clone(), o); SHADED.set(m.geometry, g); }
    m.geometry = g; });
}

// ------------------------------------------------------------------ contact shadows: one mesh for the whole island
// blobs68.begin() before the island is dressed; blobs68.add(x, z, rx, rz, rot, a) for each prop (island-local metres; rx,
// rz the half widths, a the strength); blobs68.end(group, gy) makes one mesh of them all: each blob a 3 x 3 grid laid on
// the ground's own shape, 1.5 cm over it, the game's blob texture (rig.js), its strength in the vertices' alpha.
let LIST = null;
export const blobs68 = {
  begin() { LIST = BAKE68 ? [] : null; },
  add(x, z, rx, rz = rx, rot = 0, a = 0.5) { if (LIST) LIST.push([x, z, rx, rz, rot, a]); },
  end(group, gy) {
    const L = LIST; LIST = null; if (!L || !L.length) return null;
    const N = 3, pos = [], uv = [], col = [], idx = [];
    for (const [x, z, rx, rz, rot, a] of L) { const cs = Math.cos(rot), sn = Math.sin(rot), base = pos.length / 3;
      for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const u = i / N, v = j / N, lx = (u * 2 - 1) * rx, lz = (v * 2 - 1) * rz, wx = x + cs * lx + sn * lz, wz = z - sn * lx + cs * lz;
        pos.push(wx, gy(wx, wz) + 0.015, wz); uv.push(u, v); col.push(1, 1, 1, Math.min(1, a / 0.75)); }
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const p = base + j * (N + 1) + i; idx.push(p, p + N + 1, p + 1, p + 1, p + N + 1, p + N + 2); } }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4));
    g.setIndex(idx); g.computeBoundingSphere();
    const mat = cached('b68blobmat', () => new THREE.MeshBasicMaterial({ map: textures().blob, vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, fog: true }));
    const m = new THREE.Mesh(g, mat); m.name = 'bake68 contact'; m.renderOrder = 1; m.castShadow = false; m.receiveShadow = false; m.userData.blobs = L.length;
    group.add(m); return m;
  },
};
