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
import { AoSet, DAO } from './aobake.js';   // (DESERTAO-2212: the soft shade baked into it; ?desertao2212=old none)

const TILE_WALL = 2.2;
// (DESERTAO-2212) the lines the shade needs points on, over the floor: a wall's foot, the way down from its coping
const FOOT = [0, 0.15, 0.5], PARAPET = 0.24;   // (PARAPET: a roof parapet's thickness, sweep318.js)
// a flat face in the triangles the bake wants, [across, up] each: `s` its outline; round each opening of O a ring (its first
// line under the frame) and a patch under its sill, round each rectangle (a door, a wall's end against it) a border; the
// same plane, edge to edge. O: [opening, the frame's outer line, the ring's] or [{ rect, x, w, y0, y1 }, the border's width]
function patched(s, O) {
  const P = [], quad = (a, b, c, d) => P.push(a, b, c, a, c, d), hw = (o, g) => o.w / 2 + g, hole = (L) => s.holes.push(new THREE.Path(L.map((q) => new THREE.Vector2(...q))));
  for (const [o, g1, g2] of O) {
    if (o.rect) {
      const X = [-hw(o, g1), -o.w / 2, o.w / 2, hw(o, g1)].map((x) => o.x + x), Y = [o.y0 - Math.min(g1, 0.15), o.y0, o.y1, o.y1 + g1];
      for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) quad([X[i], Y[j]], [X[i + 1], Y[j]], [X[i + 1], Y[j + 1]], [X[i], Y[j + 1]]);
      hole([...X.map((x) => [x, Y[0]]), [X[3], Y[1]], [X[3], Y[2]], ...[...X].reverse().map((x) => [x, Y[3]]), [X[0], Y[2]], [X[0], Y[1]]]); continue;
    }
    const A = [g2, g1, 0].map((g) => openingPts(o, g));
    for (let k = 0; k < 2; k++) for (let i = 0; i + 1 < A[k].length; i++) quad(A[k][i], A[k][i + 1], A[k + 1][i + 1], A[k + 1][i]);
    if (o.horse) { for (const q of [-1, 1]) quad(...[[g2, -0.3], [0, -0.3], [0, 0], [g2, 0]].map(([g, y]) => [o.x + q * hw(o, g), y])); continue; }
    const xs = [-hw(o, g2), -hw(o, 0.15), -hw(o, g1), -o.w / 2, o.w / 2, hw(o, g1), hw(o, 0.15), hw(o, g2)].map((x) => o.x + x), ys = [o.y, o.y - 0.09, o.y - 0.22];
    for (let j = 0; j < 2; j++) for (let i = 0; i < 7; i++) quad([xs[i], ys[j]], [xs[i], ys[j + 1]], [xs[i + 1], ys[j + 1]], [xs[i + 1], ys[j]]);
    hole([...A[0], [xs[7], ys[1]], ...[...xs].reverse().map((x) => [x, ys[2]]), [xs[0], ys[1]]]);
    if (o.blind) for (let i = 1; i + 1 < A[2].length; i++) P.push(A[2][0], A[2][i], A[2][i + 1]);   // (a blind window: the plaster behind it)
  }
  const g = new THREE.ShapeGeometry(s), q = g.attributes.position; for (let i = 0; i < g.index.count; i++) P.push([q.getX(g.index.getX(i)), q.getY(g.index.getX(i))]);
  for (let i = 0; i < P.length; i += 3) { const [a, b, c] = [P[i], P[i + 1], P[i + 2]]; if ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) < 0) { P[i + 1] = c; P[i + 2] = b; } }
  return P;
}
// a courtyard wall's two faces (top: the lines from over the openings up to the coping)
function panels(len, h, t, O, top) {
  const s = new THREE.Shape(), gate = O.find(([o]) => o.horse), pos = [], nor = [], tris = [];
  s.moveTo(-len / 2, -0.3);
  if (gate) { const [o, , g] = gate, p = openingPts(o, g); s.lineTo(p[0][0], -0.3); for (const q of p) s.lineTo(...q); s.lineTo(p[p.length - 1][0], -0.3); }
  s.lineTo(len / 2, -0.3); s.lineTo(len / 2, top[0]); s.lineTo(-len / 2, top[0]); s.closePath();
  tris.push(...patched(s, O)); [...top, h].forEach((y, i, L) => { if (i) tris.push([-len / 2, L[i - 1]], [len / 2, L[i - 1]], [len / 2, y], [-len / 2, L[i - 1]], [len / 2, y], [-len / 2, y]); });
  for (let i = 0; i < tris.length; i += 3) { const [a, b, c] = tris.slice(i, i + 3); for (const [L, z, n] of [[[a, b, c], t, 1], [[a, c, b], 0, -1]]) for (const v of L) { pos.push(v[0], v[1], z); nor.push(0, 0, n); } }
  return { pos, nor };
}
// a house's body (desertold.js adobe: a box with rounded edges, its middle at 0) with its four flat sides patched round
// their openings: O { front, back, left, right }, each side's own way across (desertold.js SIDE)
const SIDES = { front: [2, 1, (u) => [u, 0]], back: [2, -1, (u) => [-u, 0]], left: [0, -1, (u) => [0, u]], right: [0, 1, (u) => [0, -u]] };
function housed(body, w, d, O) {
  const p = body.attributes.position.array, q = body.attributes.normal.array, pos = [], nor = [], at = { front: [], back: [], left: [], right: [] };
  for (let i = 0; i < p.length; i += 9) {
    const side = Object.keys(SIDES).find((k) => { const [ax, s] = SIDES[k], v = s * (ax ? d : w) / 2; return [0, 3, 6].every((j) => Math.abs(p[i + j + ax] - v) < 1e-4); });
    if (side) for (const j of [0, 3, 6]) { const u = { front: p[i + j], back: -p[i + j], left: p[i + j + 2], right: -p[i + j + 2] }[side], y = p[i + j + 1]; if (!at[side].some((e) => Math.hypot(e[0] - u, e[1] - y) < 1e-4)) at[side].push([u, y]); }
    else { pos.push(...p.slice(i, i + 9)); nor.push(...q.slice(i, i + 9)); }
  }
  for (const [side, L] of Object.entries(at)) {
    const [ax, s, uz] = SIDES[side], mx = L.reduce((a, e) => a + e[0], 0) / L.length, my = L.reduce((a, e) => a + e[1], 0) / L.length;
    L.sort((a, b) => Math.atan2(a[1] - my, a[0] - mx) - Math.atan2(b[1] - my, b[0] - mx));
    for (const [u, y] of patched(new THREE.Shape(L.map((e) => new THREE.Vector2(...e))), O[side])) { const v = [uz(u)[0], y, uz(u)[1]], n = [0, 0, 0]; v[ax] = s * (ax ? d : w) / 2; n[ax] = s; pos.push(...v); nor.push(...n); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); return boxUV(g, TILE_WALL);
}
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
  const held = R.hacParts, A = new AoSet(B, held ? 'haciendaHouses' : 'hacienda'), at = (...v) => v.map((q) => HY + q);   // (DESERTAO-2212: the pieces with a `key` are shaded; the shade's lines, over the floor)
  A.block({ x0: 30, x1: 62, y0: HY - 0.5, y1: HY - 0.004, z0: -131, z1: -107 });   // (the floor)
  const HB = [HACIENDA.guest, HACIENDA.bar].map((b) => ({ x0: b.x - b.w / 2, x1: b.x + b.w / 2, y0: HY - 0.4, y1: HY + b.h, z0: b.z - b.d / 2, z1: b.z + b.d / 2 })); if (!held) HB.forEach((b) => A.block(b));
  const solid = (id, q) => { col(q); solids.push({ id, ...q }); };
  // ---------------------------------------------------------------- the apron
  { const { stones, kerb } = lanes(FLOORS, JOINS); const [G, U] = HB, d = 0.5, g = E613 ? EB.yard.gate : null;
    // (two pieces, so the gateway's lines do not run on into the north side's cobbles)
    const cuts = { north: { x: [G.x0, G.x0 - d, G.x1, U.x0], z: [G.z0, G.z0 - d, U.z0, U.z0 - d, WALL.n - WALL.t / 2] }, south: { x: [G.x0, G.x0 - d, G.x1, U.x0, U.x1, U.x1 + d, ...(g ? [g.x0, g.x0 + 0.4, g.x1 - 0.4, g.x1] : [])], z: [G.z1, G.z1 + d, U.z1, U.z1 + d, WALL.s + WALL.t / 2] } };
    if (!DAO) B.add(geo(stones), pave);
    else for (const n of ['north', 'south']) A.add(geo(stones.filter((f) => (f.v[0][2] + f.v[2][2] < 2 * FOUNTAIN.z) === (n === 'north'))), pave, 0, 0, 0, 0, 0, 0, { key: `cobbles ${n}`, shade: true, cuts: cuts[n] });
    B.add(geo(kerb), kerbM); }   // (the kerb lies in the open: no shade falls on it)
  // ---------------------------------------------------------------- the courtyard's walls
  const { h, t, x0, x1 } = WALL, len = x1 - x0, mx = (x0 + x1) / 2, win = { x: 0, y: WIN.sill, w: WIN.w, h: WIN.h, arch: true };
  const gate = E613 ? EB.yard.gate : null;
  const wall = (z, xs, g) => {
    const s = new THREE.Shape(), a = -len / 2, b = len / 2, o = g && { x: (g.x0 + g.x1) / 2 - mx, y: 0, w: g.x1 - g.x0, h: 2.42, horse: true };
    s.moveTo(a, -0.3);
    if (o) { const p = openingPts(o); s.lineTo(p[0][0], -0.3); for (const [px, py] of p) s.lineTo(px, py); s.lineTo(p[p.length - 1][0], -0.3); }
    s.lineTo(b, -0.3); s.lineTo(b, h - 0.12); s.lineTo(a, h - 0.12); s.closePath();
    for (const x of xs) { const q = new THREE.Path(), p = openingPts({ ...win, x: x - mx }); p.forEach(([u, v], i) => (i ? q.lineTo(u, v) : q.moveTo(u, v))); q.closePath(); s.holes.push(q); }
    const id = z === WALL.n ? 'north' : 'south', body = boxUV(new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 16 }), TILE_WALL);
    const TOP = [h - 0.33, h - 0.22, h - 0.14], alt = () => {   // (its own sides, its faces cut round the openings)
      const f = panels(len, h - 0.12, t, [...(o ? [[o, 0.162, 0.21]] : []), ...xs.map((x) => [{ ...win, x: x - mx }, 0.112, 0.2])], TOP), { start, count } = body.groups[1], g2 = new THREE.BufferGeometry(), of = (k) => Array.from(body.attributes[k].array.slice(start * 3, (start + count) * 3));
      g2.setAttribute('position', new THREE.Float32BufferAttribute([...f.pos, ...of('position')], 3)); g2.setAttribute('normal', new THREE.Float32BufferAttribute([...f.nor, ...of('normal')], 3)); return boxUV(g2, TILE_WALL); };
    A.add(body, peach, mx, HY, z - t / 2, 0, 0, 0, { key: id + ' wall', shade: true, alt, cuts: { x: [x0 + 0.4, x1 - 0.4], y: at(...FOOT, ...TOP) } });
    // the coping: one calm course, the town walls' own
    const c = { x0: x0 - 0.02, x1: x1 + 0.02, z0: z - 0.21, z1: z + 0.21 }, top = HY + h;
    A.add(geo([flat(c.x0, c.x1, c.z0, c.z1, top, (x, zz) => course(x, zz, 'x', c.x0, c.z0, 0.42)), ...['N', 'S', 'E', 'W'].map((k) => edge(k, c, top - 0.14, top, 0.42)),
      { v: [[c.x0, top - 0.14, c.z1], [c.x0, top - 0.14, c.z0], [c.x1, top - 0.14, c.z0], [c.x1, top - 0.14, c.z1]], n: [0, -1, 0], uv: [[0, 0], [0, 0.3], [4, 0.3], [4, 0]] }]), coping, 0, 0, 0, 0, 0, 0, { key: id + ' coping' });   // (it shades the wall under it; itself it lies in the open)
    for (const x of xs) {
      A.add(frameGeo(win, 0.1, t + 0.09, 1), frameM, x, HY, z - t / 2 - 0.045, 0, 0, 0, { key: `${id} frame ${x}`, shade: true, fine: true, cuts: { z: [z] } });
      A.add(bbox(WIN.w + 0.3, 0.1, t + 0.16, 0.02, 1), frameM, x, HY + WIN.sill - 0.04, z, 0, 0, 0, { key: `${id} sill ${x}`, shade: true, fine: true });
      B.add(lattice(win), iron, x, HY, z);
    }
    if (o) A.add(frameGeo({ ...o, x: 0 }, 0.15, t + 0.12, 1), frameM, mx + o.x, HY, z - t / 2 - 0.06, 0, 0, 0, { key: 'gate frame', shade: true, fine: true, cuts: { y: at(0.15), z: [z] } });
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
      A.add(frameGeo(q, 0.1, 0.09, 1), frameM, face0 + 0.02, HY, z, 0, ry, 0, { key: `west frame ${z}`, shade: true, fine: true });
      A.add(bbox(WIN.w + 0.3, 0.1, 0.2, 0.02, 1), frameM, face0 - 0.04, HY + q.y - 0.04, z, 0, ry, 0, { key: `west sill ${z}`, shade: true, fine: true });
    } }
  // ---------------------------------------------------------------- the two houses, as desertold.js made them (DESERTAO-2212)
  for (const { o: q, gy, parts } of held || []) {
    const id = q.name.replace('hacienda', '').trim() || 'bar', guest = id === 'guest', count = {}, mid = gy + q.h * 0.52;
    // (each side's openings and what stands against it: across from the side's middle, up in the area's metres)
    const O = { front: [], back: [], left: [], right: [] }, door = q.door;
    O[door.side].push([{ rect: true, x: door.u, w: 1.5, y0: HY - 0.04, y1: gy + 2.28 }, 0.15]);
    for (const v of q.windows) { const y = gy + (v.up ? q.h * 0.52 + 1.3 : 2.0); O[v.side].push([{ rect: true, x: v.u, w: 0.72, y0: y - 0.5, y1: y + 0.4 }, 0.15]); }
    if (guest) { for (const z of WINDOWS.west.z) O.left.push([{ ...win, x: z - q.z, y: HY + WINDOWS.west.sill, h: 1.1, blind: true }, 0.112, 0.2]); O.right.push([{ rect: true, x: q.z - WALL.n, w: WALL.t, y0: HY - 0.04, y1: HY + h }, 0.2]); }
    else O.left.push([{ rect: true, x: WALL.s - q.z, w: WALL.t, y0: HY - 0.04, y1: HY + h }, 0.2]);
    const cuts = { x: [guest ? x0 - 0.75 : x1 + 0.75], z: [guest ? q.z + q.d / 2 - 0.7 : q.z - q.d / 2 + 0.7], y: [...at(...FOOT), gy + q.h - 0.75, ...(guest ? [mid - 0.3, mid - 0.08] : [])] };
    for (const { geo: g, mat, at: a, as } of parts) {
      const n = count[as] = (count[as] || 0) + 1, key = `${id} ${as || 'part'} ${n}`, lines = (L) => ({ x: L.flatMap((e) => [-1, 1].map((s) => q.x + s * (q.w / 2 - e))), z: L.flatMap((e) => [-1, 1].map((s) => q.z + s * (q.d / 2 - e))) });   // (lines: so far in from its walls)
      if (as === 'loose') { B.add(g, mat, ...a); continue; }
      const alt = () => housed(g, q.w, q.d, Object.fromEntries(Object.entries(O).map(([k, L]) => [k, L.map(([o, ...m]) => [o.rect ? { ...o, y0: o.y0 - a[1], y1: o.y1 - a[1] } : { ...o, y: o.y - a[1] }, ...m])])));
      A.add(g, mat, ...a, as === 'body' ? { key, shade: true, alt, cuts } : as === 'parapet' ? { key, shade: true, fine: true, cuts: { ...lines([0.7]), y: [gy + q.h + 0.07, gy + q.h + 0.3] } } : as === 'roof' ? { key, shade: true, fine: true, cuts: lines([PARAPET, 0.7]) } : { key });
    }
  }
  // ---------------------------------------------------------------- the fountain planter
  { const F = FOUNTAIN, { x, z } = F, k = 0.26, hw = F.w / 2, w = F.h - 0.14;
    const c = { x0: x - hw, x1: x + hw, z0: z - hw, z1: z + hw }, i = { x0: c.x0 + k, x1: c.x1 - k, z0: c.z0 + k, z1: c.z1 - k }, top = HY + F.h;
    const inner = (s, r, y0, y1, tl) => { const q = face(s, { x0: r.x1, x1: r.x0, z0: r.z1, z1: r.z0 }, y0, y1, tl); return q; };   // (a box seen from inside: its faces turned in)
    // the basin: a pale plaster body, as the original's planter is pale (in the walls' brown its shaded side read, through
    // the gateway, as a dark board hung under the arch), a plain foot and a dressed rim round it, the tiled inside
    const pale = tm('plasterWall', { color: '#efe2c8', rough: 0.95 });
    A.add(geo(['N', 'S', 'E', 'W'].map((s) => face(s, { x0: c.x0 + 0.04, x1: c.x1 - 0.04, z0: c.z0 + 0.04, z1: c.z1 - 0.04 }, HY - 0.2, HY + w, TILE_WALL))), pale, 0, 0, 0, 0, 0, 0, { key: 'basin', shade: true, fine: true, cuts: { y: at(0.12, 0.24, w - 0.14, w) } });
    const grey = pm('#a99d88', 0.95);
    A.add(bbox(F.w, 0.16, F.w, 0.02, 1), grey, x, HY + 0.04, z, 0, 0, 0, { key: 'basin foot', shade: true, fine: true, cuts: { y: at(0) } });
    const rim = [];
    for (const [ax, bx, az, bz, along, r0] of [[c.x0, c.x1, c.z0, i.z0, 'x', c.z0], [c.x0, c.x1, i.z1, c.z1, 'x', c.z1], [c.x0, i.x0, i.z0, i.z1, 'z', c.x0], [i.x1, c.x1, i.z0, i.z1, 'z', c.x1]]) rim.push(flat(ax, bx, az, bz, top, (u, v) => course(u, v, along, r0, r0, k)));
    for (const s of ['N', 'S', 'E', 'W']) rim.push(edge(s, c, top - 0.14, top, k));
    rim.push(...[[c.x0, c.x1, c.z0, c.z0 + 0.06], [c.x0, c.x1, c.z1 - 0.06, c.z1], [c.x0, c.x0 + 0.06, c.z0, c.z1], [c.x1 - 0.06, c.x1, c.z0, c.z1]].map(([a, b, e, f]) => ({ v: [[a, top - 0.14, f], [a, top - 0.14, e], [b, top - 0.14, e], [b, top - 0.14, f]], n: [0, -1, 0], uv: [[0, 0], [0, 0.1], [1, 0.1], [1, 0]] })));
    A.add(geo(rim), coping, 0, 0, 0, 0, 0, 0, { key: 'basin rim', shade: true, fine: true });
    const tiles = pm('#5f9aa0', 0.5, { side: THREE.DoubleSide }), lvl = HY + F.h - 0.16;   // (lvl: the water's level)
    A.block({ ...i, y0: lvl - 0.05, y1: lvl - 0.004 });   // (the water: what is under it is not seen)
    A.add(geo(['N', 'S', 'E', 'W'].map((s) => { const q = inner(s, i, HY + 0.3, top, 1); q.n = q.n.map((v) => -v); return { ...q, v: [...q.v].map((p) => p), n: q.n }; })), tiles, 0, 0, 0, 0, 0, 0, { key: 'basin tiles', shade: true, fine: true, flip: true, cuts: { x: [i.x0 + 0.15, i.x1 - 0.15], y: [lvl], z: [i.z0 + 0.15, i.z1 - 0.15] } });
    B.add(stillRect(F.w - 2 * k, F.w - 2 * k), stillWater('fountain'), x, lvl, z);
    // the planter in its middle: a stone box of earth, a low shrub of broad leaves
    const pw = 0.72, ph = F.h + 0.16;
    A.add(bbox(pw, ph, pw, 0.03, 2.2), pale, x, HY + ph / 2, z, 0, 0, 0, { key: 'planter', shade: true, fine: true, cuts: { y: [lvl, lvl + 0.12, HY + ph - 0.05] } });
    A.add(bbox(pw + 0.1, 0.1, pw + 0.1, 0.03, 1.2), grey, x, HY + ph, z, 0, 0, 0, { key: 'planter rim', shade: true, fine: true });
    B.add(bbox(pw - 0.16, 0.05, pw - 0.16, 0.01, 1), dark, x, HY + ph + 0.045, z);
    const leaf = cached('hac-leaf', () => { const s = new THREE.Shape(); s.moveTo(-0.03, 0); s.quadraticCurveTo(-0.11, 0.3, 0, 0.78); s.quadraticCurveTo(0.11, 0.3, 0.03, 0); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: 0.015, bevelEnabled: false, curveSegments: 5 }), P = g.attributes.position; for (let n = 0; n < P.count; n++) { const y = P.getY(n); P.setZ(n, P.getZ(n) + 0.55 * y * y - 0.35 * Math.abs(P.getX(n))); } g.computeVertexNormals(); return g; });
    const greens = [pm('#5f8248', 0.85), pm('#7c9a55', 0.85)];
    for (let n = 0; n < 17; n++) { const ring = n < 8 ? 0 : n < 14 ? 1 : 2, a = n * 2.399 + ring * 0.3, tilt = [0.95, 0.5, 0.12][ring], s = [1.0, 1.08, 1.1][ring]; B.add(leaf, greens[n % 2], x + Math.sin(a) * 0.07, HY + ph + 0.05, z + Math.cos(a) * 0.07, tilt, a, 0, s); }
    solid('fountain', { type: 'box', x, z, hw, hd: hw, top, noStand: true, seeThrough: true });
  }
  R.hac = { solids, floors: FLOORS, gate, y: HY, ao: A.done() };
}
