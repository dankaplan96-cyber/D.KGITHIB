// HOLES-2512 (docs/lba-maturity/HOLES-2512.md): an opening he sees from close is a real opening: a rim round it, lined
// walls going down into the dark, a ladder's head over the rim. It was a flat black plane laid on the floor.
// ?holes2512=old: every place as it was.
//
// The floor cannot be cut, so the inside is drawn through it, as the sewers' hatches do (sewers.js buildHatch): the
// opening's outline at the rim writes the stencil where it is seen, then the lined box under it is drawn only there,
// over the floor, and leaves its own (deeper) depth: what stands in the opening afterwards (renderOrder 1.6: the ladder,
// a tin at the bottom) is hidden by the walls and the floor as it should be. Right from any angle.
import * as THREE from 'three';
import { MAT, TEX, Kit, rbox } from './props.js';

export const HOLES = typeof location === 'undefined' || !/[?&]holes2512=old\b/.test(location.search);

const REF = 3;   // (the hero writes 1, the sewers' hatches 2)
const CACHE = new Map(), once = (k, f) => { let m = CACHE.get(k); if (!m) CACHE.set(k, (m = f())); return m; };
const WALLS = { stone: () => TEX.stone('grey'), rubble: () => TEX.rubble('grey'), slate: () => TEX.stone('slate'), sand: () => TEX.stone('sand'), wood: () => TEX.planks?.('dark') || null, earth: () => null };
const cutMat = () => once('cut', () => new THREE.MeshBasicMaterial({
  colorWrite: false, depthWrite: false, fog: false, side: THREE.DoubleSide, stencilWrite: true, stencilRef: REF, stencilFunc: THREE.AlwaysStencilFunc,
  stencilZPass: THREE.ReplaceStencilOp, stencilZFail: THREE.KeepStencilOp, stencilFail: THREE.KeepStencilOp }));
const wallMat = (kind, color) => once('wall' + kind + color, () => { const m = new THREE.MeshStandardMaterial({
  map: WALLS[kind]?.() || null, color, roughness: 1, vertexColors: true, depthFunc: THREE.AlwaysDepth,
  stencilWrite: true, stencilRef: REF, stencilFunc: THREE.EqualStencilFunc,
  stencilZPass: THREE.KeepStencilOp, stencilZFail: THREE.KeepStencilOp, stencilFail: THREE.KeepStencilOp }); m.userData.noShadow = true; return m; });
const inMat = (color) => once('in' + color, () => { const m = new THREE.MeshStandardMaterial({ color, roughness: 0.7, metalness: 0.2, vertexColors: true }); m.userData.noShadow = true; return m; });

// how light it is `d` m under the rim: full at the rim, gone at `dark` m
const lit = (d, dark) => { const u = Math.max(0, Math.min(1, d / dark)); return d <= 0 ? 1 : 0.92 * Math.pow(1 - u, 2.2); };
export const rect = (w, d) => [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]];
export const ring = (r, n = 20) => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return [Math.cos(a) * r, Math.sin(a) * r]; });

function geoOf(pos, col, uv, idx) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  if (col) g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  if (uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals(); g.computeBoundingSphere();
  return g;
}
// the outline as a flat face, up (+y)
function capGeo(pts, y = 0) {
  const tri = THREE.ShapeUtils.triangulateShape(pts.map(([x, z]) => new THREE.Vector2(x, z)), []), pos = [], idx = [];
  for (const [x, z] of pts) pos.push(x, y, z);
  for (const [a, b, c] of tri) idx.push(a, c, b);
  return geoOf(pos, null, null, idx);
}
// the inside: walls facing in, from the rim down to `depth`, darker as they go; the bottom. Outline in x, z order (x then z)
function insideGeo(pts, depth, dark, floorLit, lift) {
  const pos = [], col = [], uv = [], idx = [], T = 1.4, N = 7;
  let u = 0;
  for (let i = 0; i < pts.length; i++) {
    const [ax, az] = pts[i], [bx, bz] = pts[(i + 1) % pts.length], L = Math.hypot(bx - ax, bz - az);
    for (let k = 0; k <= N; k++) {
      const d = depth * Math.pow(k / N, 1.6), c = lit(d, dark) * lift, n = pos.length / 3;
      pos.push(ax, -d, az, bx, -d, bz); col.push(c, c, c, c, c, c); uv.push(u / T, -d / T, (u + L) / T, -d / T);
      if (k) idx.push(n - 2, n, n + 1, n - 2, n + 1, n - 1);
    }
    u += L;
  }
  const n = pos.length / 3, f = lit(depth, dark) * floorLit * lift;
  for (const [x, z] of pts) { pos.push(x, -depth, z); col.push(f, f, f); uv.push(x / T, z / T); }
  for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(pts.map(([x, z]) => new THREE.Vector2(x, z)), [])) idx.push(n + a, n + c, n + b);
  return geoOf(pos, col, uv, idx);
}
// parts seen in the opening merged into one mesh, each vertex as dark as its depth: [[geometry, x, y, z, rx, ry, rz], …]
export function inPit(parts, color = '#8a8a90', dark = 2.2) {
  const pos = [], nor = [], col = [], idx = [], m = new THREE.Matrix4(), e = new THREE.Euler(), q = new THREE.Quaternion(), v = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
  for (const [g, x, y, z, rx = 0, ry = 0, rz = 0] of parts) {
    m.compose(new THREE.Vector3(x, y, z), q.setFromEuler(e.set(rx, ry, rz)), one);
    const P = g.attributes.position, N = g.attributes.normal, o = pos.length / 3;
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i).applyMatrix4(m); pos.push(v.x, v.y, v.z); const c = lit(-v.y, dark); col.push(c, c, c);
      v.fromBufferAttribute(N, i).transformDirection(m); nor.push(v.x, v.y, v.z);
    }
    if (g.index) for (let i = 0; i < g.index.count; i++) idx.push(o + g.index.getX(i)); else for (let i = 0; i < P.count; i++) idx.push(o + i);
  }
  const g = geoOf(pos, col, null, idx); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  return drawnIn(new THREE.Mesh(g, inMat(color)));
}
// something of the game's own standing in the opening: drawn after it
export function drawnIn(o) { o.traverse((q) => { if (q.isMesh) { q.renderOrder = 1.6; q.castShadow = false; } q.userData.keep = true; }); return o; }

const rod = (r, l) => once(`rod${r},${l.toFixed(2)}`, () => new THREE.CylinderGeometry(r, r, l, 6));
// a ladder against the wall at z = zw (its rungs along x), its two hoops standing `up` over the rim and turned back onto the floor
function ladder(zw, depth, dark, { w = 0.4, up = 0.34, color = '#8a8a90', hooks = true } = {}) {
  const z = zw + 0.1, foot = Math.min(depth, dark), L = foot + up, parts = [];
  for (const s of [-1, 1]) {
    parts.push([rod(0.024, L), s * w / 2, up - L / 2, z]);
    if (hooks) parts.push([rod(0.024, 0.34), s * w / 2, up, z - 0.17, Math.PI / 2], [rod(0.024, up), s * w / 2, up / 2, z - 0.34]);
  }
  for (let y = up - 0.16; y > -foot; y -= 0.27) parts.push([rod(0.018, w), 0, y, z, 0, 0, Math.PI / 2]);
  return inPit(parts, color, dark);
}

// An opening, its middle at the group's origin, going down (-y) from y 0: put the group's y at the rim's top.
//   pts     the outline (rect(w, d), ring(r), or any [x, z] list in that order)
//   depth   how far down it goes; dark: where the light is gone (default 2.2 m); floorLit: the bottom's light, for a shallow one;
//           lift: the walls' light in a dim room
//   wall    'stone' | 'rubble' | 'slate' | 'sand' | 'wood' | 'earth'; color its tint
//   rim     { mat, w, h, r } a frame round a rect, its top at y 0, `h` tall, w wide, over the opening's edge by 2 cm
//   ladder  true or { w, up, color, hooks }: against the north (-z) wall, its top turned back over the rim (hooks: false, not)
// Returns { g, inside, rim, set(on) }: the inside toggles, the rim stays.
export function opening(parent, { pts, depth = 3, dark = 2.2, floorLit = 1, lift = 1, wall = 'stone', color = '#d8d4cc', rim = null, ladder: lad = null, name = 'opening' }) {
  const g = new THREE.Group(); g.name = 'hole2512-' + name; parent.add(g);
  const inside = new THREE.Group(); inside.userData.keep = true; g.add(inside);
  const key = pts.join(';'), cut = new THREE.Mesh(once('c' + key, () => capGeo(pts)), cutMat()), box = new THREE.Mesh(once(`i${key}|${depth}|${dark}|${floorLit}|${lift}`, () => insideGeo(pts, depth, dark, floorLit, lift)), wallMat(wall, color));
  cut.renderOrder = 1.4; box.renderOrder = 1.5; cut.name = 'hole2512-cut'; box.name = 'hole2512-inside';
  for (const o of [cut, box]) { o.castShadow = o.receiveShadow = false; o.userData.keep = true; inside.add(o); }
  const zs = pts.map((p) => p[1]), xs = pts.map((p) => p[0]), z0 = Math.min(...zs), z1 = Math.max(...zs), x0 = Math.min(...xs), x1 = Math.max(...xs);
  if (lad) { const L = ladder(z0, depth, dark, lad === true ? {} : lad); L.name = 'hole2512-ladder'; inside.add(L); }
  let rg = null;
  if (rim) {
    const { mat = MAT.stone('grey', 1), w = 0.14, h = 0.16, r = 0.015 } = rim, o = 0.02;
    rg = new THREE.Group(); g.add(rg); const k = new Kit(rg);
    for (const s of [-1, 1]) {
      k.add(rbox(x1 - x0 + 2 * (w - o), h, w, r), mat, (x0 + x1) / 2, -h / 2, s < 0 ? z0 + o - w / 2 : z1 - o + w / 2);
      k.add(rbox(w, h, z1 - z0 - 2 * o, r), mat, s < 0 ? x0 + o - w / 2 : x1 - o + w / 2, -h / 2, (z0 + z1) / 2);
    }
    k.flush();
  }
  return { g, inside, rim: rg, size: { x0, x1, z0, z1 }, set(on) { inside.visible = !!on; } };
}

// A flight of steps going down through the floor: a lined well w × d (its middle at x, z, the floor at y), the steps going
// down to the north (-z), away from the camera, their top one at the south edge.
export function stairwell(parent, x, y, z, w, d, { wall = 'slate', color = '#8c8a94', n = 7, rise = 0.21 } = {}) {
  const O = opening(parent, { pts: rect(w, d), depth: n * rise + 1.2, dark: 1.9, wall, name: 'stair' }), run = d / n, parts = [];
  for (let i = 0; i < n; i++) parts.push([rbox(w - 0.02, 0.4, run + 0.03, 0.02), 0, -rise * (i + 0.6) - 0.2, d / 2 - run * (i + 0.5)]);
  const s = inPit(parts, color, 1.9); s.name = 'hole2512-steps'; O.inside.add(s);
  O.g.position.set(x, y, z);
  return O;
}
