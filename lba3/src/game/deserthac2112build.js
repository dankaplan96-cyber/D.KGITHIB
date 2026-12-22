// DESERTHAC-2112: what is built on deserthac2112.js's plan, all of it in the island's one batch (desert.js B): the apron in
// DESERTTOWN2's cobbles and kerb (deserttown2build.js), the courtyard's two walls with their arched openings and iron
// lattice, the gateway to the courtyard under an arch of the south wall (the Esmer base's second way out needs it:
// esmer202.js EB.yard.gate), the fountain planter, the guest house's west windows.
//   buildHac({ R, B, col, H })   desert.js, before its batch merges; R.hac for the tests
import * as THREE from 'three';
import { HAC, HY, FLOORS, JOINS, WALL, WIN, WINDOWS, FOUNTAIN } from './deserthac2112.js';
import { lanes, paveMats, geo, flat, course, face } from './deserttown2build.js';
import { tm, pm, bbox, boxUV, cached, openingPts, frameGeo, fillGeo } from './kit.js';
import { stillWater, stillRect } from './oldwater.js';
import { E613, EB } from './esmer202.js';
import { HACIENDA } from './desert73.js';

const TILE_WALL = 2.2;
// a diamond lattice cut to an opening's outline (its middle at x 0): thin bars both ways
function lattice(o, step = 0.17, r = 0.013) {
  return cached('hac-lat' + JSON.stringify(o), () => {
    const P = openingPts(o, 0.01), inside = (x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
    const pos = [], nor = [], uv = [], idx = [], g = new THREE.BufferGeometry(), y0 = o.y, D = o.w + o.h;
    const bar = (ax, ay, bx, by, z) => { const L = Math.hypot(bx - ax, by - ay), m = new THREE.Matrix4().makeRotationZ(Math.atan2(by - ay, bx - ax)).setPosition((ax + bx) / 2, (ay + by) / 2, z), b = new THREE.BoxGeometry(L, r * 2, r * 1.6).applyMatrix4(m), n = pos.length / 3; pos.push(...b.attributes.position.array); nor.push(...b.attributes.normal.array); uv.push(...b.attributes.uv.array); idx.push(...Array.from(b.index.array, (i) => i + n)); };
    for (const s of [-1, 1]) for (let c = -D; c <= D; c += step * Math.SQRT2) {   // y = y0 + s x + c
      let a = null; const e = 0.01;
      for (let x = -o.w / 2 - e; x <= o.w / 2 + 2 * e; x += e) { const y = y0 + s * x + c + (s < 0 ? o.w / 2 : 0) + 0.02, ok = x < o.w / 2 + e && inside(x, y); if (ok && !a) a = [x, y]; else if (!ok && a) { if (x - a[0] > 0.05) bar(a[0], a[1], x, y0 + s * x + c + (s < 0 ? o.w / 2 : 0) + 0.02, s * r * 0.8); a = null; } }
    }
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    return g;
  });
}

// a coping's upright edge: the middle of the course's stones, no mortar line along it
const edge = (side, r, y0, y1, w) => { const q = face(side, r, y0, y1, 1), m = (d) => course(0, d * w, 'x', 0, 0, w)[1]; q.uv = q.uv.map(([u], i) => [course(u, 0, 'x', 0, 0, w)[0], m(i < 2 ? 0.65 : 0.3)]); return q; };

export function buildHac({ R, B, col }) {
  if (!HAC || !R.hacienda) return;
  const { pave, kerb: kerbM, coping } = paveMats(), peach = tm('plasterWall', { color: '#eab496', rough: 0.95 }), frameM = pm('#b86a50', 0.92), iron = pm('#3f7e8a', 0.55), dark = pm('#2a1c14', 0.95), solids = [];
  const solid = (id, q) => { col(q); solids.push({ id, ...q }); };
  // ---------------------------------------------------------------- the apron
  { const { stones, kerb } = lanes(FLOORS, JOINS); B.add(geo(stones), pave); B.add(geo(kerb), kerbM); }
  // ---------------------------------------------------------------- the courtyard's walls
  const { h, t, x0, x1 } = WALL, len = x1 - x0, mx = (x0 + x1) / 2, win = { x: 0, y: WIN.sill, w: WIN.w, h: WIN.h, arch: true };
  const gate = E613 ? EB.yard.gate : null;
  const wall = (z, xs, g) => {
    const s = new THREE.Shape(), a = -len / 2, b = len / 2, o = g && { x: (g.x0 + g.x1) / 2 - mx, y: 0, w: g.x1 - g.x0, h: 2.42, horse: true };
    s.moveTo(a, -0.3);
    if (o) { const p = openingPts(o); s.lineTo(p[0][0], -0.3); for (const [px, py] of p) s.lineTo(px, py); s.lineTo(p[p.length - 1][0], -0.3); }
    s.lineTo(b, -0.3); s.lineTo(b, h - 0.12); s.lineTo(a, h - 0.12); s.closePath();
    for (const x of xs) { const q = new THREE.Path(), p = openingPts({ ...win, x: x - mx }); p.forEach(([u, v], i) => (i ? q.lineTo(u, v) : q.moveTo(u, v))); q.closePath(); s.holes.push(q); }
    B.add(boxUV(new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 16 }), TILE_WALL), peach, mx, HY, z - t / 2);
    // the coping: one calm course, the town walls' own
    const c = { x0: x0 - 0.02, x1: x1 + 0.02, z0: z - 0.21, z1: z + 0.21 }, top = HY + h;
    B.add(geo([flat(c.x0, c.x1, c.z0, c.z1, top, (x, zz) => course(x, zz, 'x', c.x0, c.z0, 0.42)), ...['N', 'S', 'E', 'W'].map((k) => edge(k, c, top - 0.14, top, 0.42)),
      { v: [[c.x0, top - 0.14, c.z1], [c.x0, top - 0.14, c.z0], [c.x1, top - 0.14, c.z0], [c.x1, top - 0.14, c.z1]], n: [0, -1, 0], uv: [[0, 0], [0, 0.3], [4, 0.3], [4, 0]] }]), coping);
    for (const x of xs) {
      B.add(frameGeo(win, 0.1, t + 0.09, 1), frameM, x, HY, z - t / 2 - 0.045);
      B.add(bbox(WIN.w + 0.3, 0.1, t + 0.16, 0.02, 1), frameM, x, HY + WIN.sill - 0.04, z);
      B.add(lattice(win), iron, x, HY, z);
    }
    if (o) B.add(frameGeo({ ...o, x: 0 }, 0.15, t + 0.12, 1), frameM, mx + o.x, HY, z - t / 2 - 0.06);
    const parts = g ? [[x0, g.x0], [g.x1, x1]] : [[x0, x1]];
    for (const [p, q] of parts) solid('yard wall', { type: 'box', x: (p + q) / 2, z, hw: (q - p) / 2, hd: 0.2, top: HY + h, noStand: true, seeThrough: true });
  };
  wall(WALL.n, WINDOWS.n, null); wall(WALL.s, gate ? WINDOWS.s : WINDOWS.sWhole, gate);
  // ---------------------------------------------------------------- the guest house's four west windows, over its string course
  { const { x, w } = HACIENDA.guest, face0 = x - w / 2, q = { ...win, y: WINDOWS.west.sill, h: 1.1 };
    for (const z of WINDOWS.west.z) {
      const ry = -Math.PI / 2;
      B.add(fillGeo(q, 0.01, 0.02, 1), dark, face0 + 0.01, HY, z, 0, ry, 0);
      B.add(lattice(q), iron, face0 - 0.035, HY, z, 0, ry, 0);
      B.add(frameGeo(q, 0.1, 0.09, 1), frameM, face0 + 0.02, HY, z, 0, ry, 0);
      B.add(bbox(WIN.w + 0.3, 0.1, 0.2, 0.02, 1), frameM, face0 - 0.04, HY + q.y - 0.04, z, 0, ry, 0);
    } }
  // ---------------------------------------------------------------- the fountain planter
  { const F = FOUNTAIN, { x, z } = F, k = 0.26, hw = F.w / 2, w = F.h - 0.14;
    const c = { x0: x - hw, x1: x + hw, z0: z - hw, z1: z + hw }, i = { x0: c.x0 + k, x1: c.x1 - k, z0: c.z0 + k, z1: c.z1 - k }, top = HY + F.h;
    const inner = (s, r, y0, y1, tl) => { const q = face(s, { x0: r.x1, x1: r.x0, z0: r.z1, z1: r.z0 }, y0, y1, tl); return q; };   // (a box seen from inside: its faces turned in)
    // the basin: a pale plaster body, as the original's planter is pale (in the walls' brown its shaded side read, through
    // the gateway, as a dark board hung under the arch), a plain foot and a dressed rim round it, the tiled inside
    const pale = tm('plasterWall', { color: '#efe2c8', rough: 0.95 });
    B.add(geo(['N', 'S', 'E', 'W'].map((s) => face(s, { x0: c.x0 + 0.04, x1: c.x1 - 0.04, z0: c.z0 + 0.04, z1: c.z1 - 0.04 }, HY - 0.2, HY + w, TILE_WALL))), pale);
    B.add(bbox(F.w, 0.16, F.w, 0.02, 1), pm('#a99d88', 0.95), x, HY + 0.04, z);
    const rim = [];
    for (const [ax, bx, az, bz, along, r0] of [[c.x0, c.x1, c.z0, i.z0, 'x', c.z0], [c.x0, c.x1, i.z1, c.z1, 'x', c.z1], [c.x0, i.x0, i.z0, i.z1, 'z', c.x0], [i.x1, c.x1, i.z0, i.z1, 'z', c.x1]]) rim.push(flat(ax, bx, az, bz, top, (u, v) => course(u, v, along, r0, r0, k)));
    for (const s of ['N', 'S', 'E', 'W']) rim.push(edge(s, c, top - 0.14, top, k));
    rim.push(...[[c.x0, c.x1, c.z0, c.z0 + 0.06], [c.x0, c.x1, c.z1 - 0.06, c.z1], [c.x0, c.x0 + 0.06, c.z0, c.z1], [c.x1 - 0.06, c.x1, c.z0, c.z1]].map(([a, b, e, f]) => ({ v: [[a, top - 0.14, f], [a, top - 0.14, e], [b, top - 0.14, e], [b, top - 0.14, f]], n: [0, -1, 0], uv: [[0, 0], [0, 0.1], [1, 0.1], [1, 0]] })));
    B.add(geo(rim), coping);
    B.add(geo(['N', 'S', 'E', 'W'].map((s) => { const q = inner(s, i, HY + 0.3, top, 1); q.n = q.n.map((v) => -v); return { ...q, v: [...q.v].map((p) => p), n: q.n }; })), pm('#5f9aa0', 0.5, { side: THREE.DoubleSide }));
    B.add(stillRect(F.w - 2 * k, F.w - 2 * k), stillWater('fountain'), x, HY + F.h - 0.16, z);
    // the planter in its middle: a stone box of earth, a low shrub of broad leaves
    const pw = 0.72, ph = F.h + 0.16;
    B.add(bbox(pw, ph, pw, 0.03, 2.2), pale, x, HY + ph / 2, z); B.add(bbox(pw + 0.1, 0.1, pw + 0.1, 0.03, 1.2), pm('#a99d88', 0.95), x, HY + ph, z);
    B.add(bbox(pw - 0.16, 0.05, pw - 0.16, 0.01, 1), dark, x, HY + ph + 0.045, z);
    const leaf = cached('hac-leaf', () => { const s = new THREE.Shape(); s.moveTo(-0.03, 0); s.quadraticCurveTo(-0.11, 0.3, 0, 0.78); s.quadraticCurveTo(0.11, 0.3, 0.03, 0); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: 0.015, bevelEnabled: false, curveSegments: 5 }), P = g.attributes.position; for (let n = 0; n < P.count; n++) { const y = P.getY(n); P.setZ(n, P.getZ(n) + 0.55 * y * y - 0.35 * Math.abs(P.getX(n))); } g.computeVertexNormals(); return g; });
    const greens = [pm('#5f8248', 0.85), pm('#7c9a55', 0.85)];
    for (let n = 0; n < 17; n++) { const ring = n < 8 ? 0 : n < 14 ? 1 : 2, a = n * 2.399 + ring * 0.3, tilt = [0.95, 0.5, 0.12][ring], s = [1.0, 1.08, 1.1][ring]; B.add(leaf, greens[n % 2], x + Math.sin(a) * 0.07, HY + ph + 0.05, z + Math.cos(a) * 0.07, tilt, a, 0, s); }
    solid('fountain', { type: 'box', x, z, hw, hd: hw, top, noStand: true, seeThrough: true });
  }
  R.hac = { solids, floors: FLOORS, gate, y: HY };
}
