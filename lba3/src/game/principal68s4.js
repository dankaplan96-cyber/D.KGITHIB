// #68 stage 4 (docs/lba-maturity/PRINCIPAL-68.md "Stage 4: the lawns filled"): the user, 7.12: "the island looks
// completely empty and boring". Stage 3 left wide flat lawns between the houses; this fills them and puts things that
// move on the island. Only behind ?principal68=1 and with stage 3; `&p68s4=old` leaves the island as stage 3 built it.
//   ground   tufts of grass over every lawn, flowers in drifts, bushes (some in bloom), boulders on the lawns and along
//            the beaches, groves of trees on the open ground (none near a path, a door or a resident's stop)
//   places   a windmill on the west lawn (its sails turn), a bandstand on the east lawn, a swing, haystacks, a
//            scarecrow in the crops, beehives, wood piles by the houses, signposts at the forks, benches, bunting over
//            the street from the quay, boats drawn up on the beaches with net racks, sailing boats offshore
//   life     gulls on the quay and the west pier (gulls.js, Citadel's), butterflies over the flower drifts
// Performance: everything fixed joins stage 1's merge (its materials: no draw of its own) or stage 2's kit list; what
// moves is the windmill's sails (one merged group), two flocks of gulls (two instanced draws each) and the butterflies
// (one instanced draw). Evidence: automated runtime only (SwiftShader).
import * as THREE from 'three';
import { cached, pm, VC, cyl } from './kit.js';
import { treeGeometry, grassClumpGeometry } from './vegetation.js';
import { mergeStatic } from '../engine/merge.js';
import { Gulls } from './gulls.js';
import { P68S6 } from './principal68s6.js';
import { S7B_ON } from './principal68s7.js';   // (stage 7b: a bunting pole leaves a way by a house for two, below)
import { BAKE68, VC68, hiveGeo68, blobs68, driftFlower68 } from './bake68.js';   // (BAKE-68: box hives, five-petalled drift flowers, contact shadows; `?bake68=old`)

export const P68S4 = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('p68s4') !== 'old'; } catch { return true; } })();
const rng = (seed) => { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
const PI = Math.PI;
// smooth value noise in [0, 1] (the drifts and groves: patches, not an even sprinkle)
const hash = (i, j, k) => { const s = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x, z, k) => { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
  return (hash(i, j, k) * (1 - a) + hash(i + 1, j, k) * a) * (1 - b) + (hash(i, j + 1, k) * (1 - a) + hash(i + 1, j + 1, k) * a) * b; };

export function dressS4({ gy, col, clear, offPath, seaY = 0, stops = [], WP }) {
  const state = { sails: null, drifts: [], perches: { quay: [], west: [] }, count: {}, warn: [], places: {} };
  const more = ({ put, MS, built, place, leaf, leaf2, ico, bloom, PET, kit, box, POST }) => {
    const vc = VC(), n = state.count, add = (k) => { n[k] = (n[k] || 0) + 1; };
    const flat = (x, z, d = 1, m = 0.7) => Math.abs(gy(x + d, z) - gy(x - d, z)) < m && Math.abs(gy(x, z + d) - gy(x, z - d)) < m;
    const doorsAt = built.map((b) => { const k = b.o.d / 2 + 2.2, dx = b.o.door?.x || 0, cs = Math.cos(b.rot), sn = Math.sin(b.rot); return [b.x + cs * dx + sn * k, b.z - sn * dx + cs * k]; });
    const near = (list, x, z, r) => list.some(([a, b]) => Math.hypot(a - x, b - z) < r);
    const taken = [];   // (what this stage has stood so far: [x, z, r])
    const free = (x, z, r) => !taken.some(([a, b, q]) => Math.hypot(a - x, b - z) < q + r);
    // open lawn at (x, z) for something of radius r: grass (not sand, not sea), off the paths, clear of what stands,
    // of the doors' approaches and of the residents' stops
    // grass: the island's inland ground (1 m and up; the beach ring below it is sand), not the quay's paving
    const grass = (x, z) => gy(x, z) > 0.985 && !(z > 63 && x > -73.5 && x < 58.5);
    const inHQ = (x, z) => x > 25 && x < 95 && z > -98 && z < -44;   // (FunFrock's compound stays bare: only grass grows there)
    const lawn = (x, z, r, { pad = r * 0.6 + 0.3, door = r + 2.4, stop = r + 2.2 } = {}) => grass(x, z) && !inHQ(x, z) && offPath(x, z, pad) && clear(x, z, r) && free(x, z, r) && !near(doorsAt, x, z, door) && !near(stops, x, z, stop);
    // the nearest open spot to (x, z), within `reach`
    const find = (x, z, r, o = {}, reach = 14) => {
      const okAt = o.test || ((a, b) => lawn(a, b, r, o) && flat(a, b, Math.max(1, r), o.slope ?? 0.5));
      if (okAt(x, z)) return [x, z];
      for (let d = 1; d <= reach; d += 1) for (let k = 0; k < 16; k++) { const a = (k / 16) * PI * 2 + d, px = x + Math.sin(a) * d, pz = z + Math.cos(a) * d; if (okAt(px, pz)) return [px, pz]; }
      if (!o.quiet) state.warn.push(`no room near ${x}, ${z} (r ${r})`); return null;
    };
    const take = (x, z, r) => taken.push([x, z, r]);
    const C = (hex, rough = 0.9) => pm(hex, rough);
    const HAY = C('#d9b85c'), HAY2 = C('#c9a548'), THATCH = C('#b89a5a'), SACK = C('#d8c8a0'), BLUE = C('#3f6fb0', 0.8), CREAM = C('#efe6d0', 0.85), BARK = C('#6a4a30');
    const CONE = (seg) => cached('p68s4cone' + seg, () => new THREE.ConeGeometry(1, 1, seg)), CYL = (seg) => cached('p68s4cyl' + seg, () => new THREE.CylinderGeometry(1, 1, 1, seg));
    const pole = (mat, x, y0, z, h, r = 0.07) => put(POST, mat, x, y0 + h / 2, z, 0, { sx: r, sy: h, sz: r });
    // a bar between two points in space
    const bar = (mat, a, b, w = 0.06, h = w) => { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L = Math.hypot(dx, dz), l = Math.hypot(L, dy);
      box(mat, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, l, h, w, Math.atan2(-dz, dx), { rz: Math.atan2(dy, L) }); };

    // ================================================================ the places (first: the ground cover goes round them)
    // ---- the windmill on the west lawn: a plastered tower, a boarded cap, four sails that turn
    { const p = find(-96, 46, 4.2, { slope: 0.9 }, 22);
      if (p) { const [x, z] = p, y = gy(x, z) - 0.1, H = 8.2, ry = 0.5; take(x, z, 7);
        put(cached('p68s4mill', () => cyl(1.75, 2.7, H, 10, 2.2)), MS.ashlar, x, y + H / 2, z);
        put(cached('p68s4millfoot', () => cyl(2.85, 3.0, 0.7, 10, 1.8)), MS.stone, x, y + 0.35, z);
        put(CONE(10), MS.plankDark, x, y + H + 1.05, z, 0, { sx: 2.15, sy: 2.1, sz: 2.15 });
        put(CYL(10), MS.plankDark, x, y + H + 0.02, z, 0, { sx: 2.0, sy: 0.16, sz: 2.0 });
        const fx = Math.sin(ry), fz = Math.cos(ry);
        box(MS.plankDark, x + fx * 2.52, y + 1.25, z + fz * 2.52, 1.1, 2.1, 0.14, ry, { rx: -0.118 });   // the door
        box(MS.planks, x + fx * 2.62, y + 0.12, z + fz * 2.62, 1.6, 0.24, 0.7, ry);
        for (const [a, h] of [[ry + 1.6, 3.4], [ry - 1.5, 5.2], [ry + PI, 4.2], [ry, 4.6]]) { const rr = 2.7 - (h / H) * 0.95 + 0.02; box(MS.slit, x + Math.sin(a) * rr, y + h, z + Math.cos(a) * rr, 0.5, 0.75, 0.1, a, { rx: -0.118 }); }
        col({ type: 'cyl', x, z, r: 2.95, top: y + H, noStand: true });
        // the sails: a group of their own (they turn): the hub, four spars, each with a lattice frame and its cloth
        const G = new THREE.Group(), hub = [x + fx * 2.25, y + H - 0.9, z + fz * 2.25];
        G.position.set(...hub); G.rotation.y = ry;
        const m = (geo, mat, px, py, pz, s, rz = 0) => { const q = new THREE.Mesh(geo, mat); q.position.set(px, py, pz); q.scale.set(...s); q.rotation.z = rz; q.castShadow = true; return q; };
        const B = cached('p68s3box', () => new THREE.BoxGeometry(1, 1, 1)), W = new THREE.Group();
        W.add(m(CYL(8), MS.plankDark, 0, 0, 0.1, [0.28, 0.9, 0.28])); W.children[0].rotation.x = PI / 2;
        for (let k = 0; k < 4; k++) { const A = new THREE.Group(); A.rotation.z = k * PI / 2;
          A.add(m(B, MS.plankDark, 0, 3.0, 0.42, [0.14, 6.0, 0.12])); A.add(m(B, CREAM, 0.62, 3.5, 0.44, [1.05, 4.4, 0.04]));
          for (let i = 0; i < 6; i++) A.add(m(B, MS.planks, 0.62, 1.4 + i * 0.84, 0.47, [1.15, 0.06, 0.05]));
          A.add(m(B, MS.planks, 1.17, 3.5, 0.47, [0.06, 4.4, 0.05])); W.add(A); }
        G.add(W); mergeStatic(W, { recolor: true, retex: true });
        state.sails = { G, W, x, z }; add('windmill'); state.places.windmill = [x, z];
        bar(MS.plankDark, [x + fx * 1.6, y + H - 0.9, z + fz * 1.6], hub, 0.2);
      } }
    // ---- the bandstand on the east lawn: eight posts on a low deck under a red roof
    { const p = find(46, 50, 3.4, {}, 20);
      if (p) { const [x, z] = p, y = gy(x, z), R = 2.7; take(x, z, 4.6);
        put(cached('p68s4deck', () => cyl(R + 0.25, R + 0.35, 0.34, 8, 1.6)), MS.planks, x, y + 0.14, z, PI / 8);
        col({ type: 'cyl', x, z, r: R + 0.2, top: y + 0.31 });
        for (let k = 0; k < 8; k++) { const a = k * PI / 4, px = x + Math.sin(a) * R, pz = z + Math.cos(a) * R; pole(MS.white, px, y + 0.3, pz, 2.5, 0.075); col({ type: 'cyl', x: px, z: pz, r: 0.12, top: y + 2.8, noStand: true });
          const b = (k + 1) * PI / 4, qx = x + Math.sin(b) * R, qz = z + Math.cos(b) * R;
          bar(MS.white, [px, y + 2.72, pz], [qx, y + 2.72, qz], 0.1, 0.14);
          if (k !== 0 && k !== 4) { bar(MS.white, [px, y + 1.12, pz], [qx, y + 1.12, qz], 0.07); bar(MS.white, [px, y + 0.62, pz], [qx, y + 0.62, qz], 0.05);
            col({ type: 'box', x: (px + qx) / 2, z: (pz + qz) / 2, hw: Math.hypot(qx - px, qz - pz) / 2, hd: 0.07, rot: Math.atan2(-(qz - pz), qx - px), top: y + 1.15, noStand: true }); } }
        put(CONE(8), MS.red, x, y + 3.55, z, PI / 8, { sx: R + 0.55, sy: 1.6, sz: R + 0.55 }); put(bloom, MS.brass, x, y + 4.45, z, 0, { sx: 1.6, sy: 1.6, sz: 1.6 });
        add('bandstand'); state.places.bandstand = [x, z]; } }
    // ---- a swing on the west green
    { const p = find(-58, 30, 1.8);
      if (p) { const [x, z] = p, y = gy(x, z), h = 2.5; take(x, z, 2.6);
        for (const s of [-1.3, 1.3]) { for (const d of [-0.7, 0.7]) bar(MS.plankDark, [x + s, y - 0.1, z + d], [x + s, y + h, z], 0.1); col({ type: 'cyl', x: x + s, z, r: 0.45, top: y + h, noStand: true }); }
        bar(MS.plankDark, [x - 1.45, y + h, z], [x + 1.45, y + h, z], 0.12);
        for (const s of [-0.28, 0.28]) bar(MS.rope, [x + s, y + h, z], [x + s, y + 0.6, z + 0.25], 0.03);
        box(MS.planks, x, y + 0.58, z + 0.25, 0.7, 0.05, 0.24, 0, { rx: 0.1 }); add('swing'); state.places.swing = [x, z]; } }
    // ---- haystacks (the old grounds, the west lawn), a scarecrow in the crops, beehives
    for (const [hx, hz, s] of [[86, 6, 1.1], [90, 9, 0.85], [93, -20, 1], [-84, 56, 1.1], [-80, 59, 0.8], [-106, 34, 1], [58, 36, 0.9]]) {
      const p = find(hx, hz, 1.3 * s); if (!p) continue; const [x, z] = p, y = gy(x, z); take(x, z, 1.4 * s);
      put(CYL(9), HAY, x, y + 0.6 * s, z, hx, { sx: 1.15 * s, sy: 1.3 * s, sz: 1.15 * s }); put(CONE(9), HAY2, x, y + 1.25 * s + 0.55 * s, z, hx, { sx: 1.3 * s, sy: 1.15 * s, sz: 1.3 * s });
      col({ type: 'cyl', x, z, r: 1.15 * s, top: y + 2.2 * s, noStand: true }); blobs68.add(x, z, 1.5 * s, 1.5 * s, 0, 0.42); add('haystack'); (state.places.haystacks ||= []).push([x, z]); }
    { const p = find(70, -8, 0.5, { pad: 0.2, stop: 2.5 });
      if (p) { const [x, z] = p, y = gy(x, z); take(x, z, 0.8);
        pole(MS.plankDark, x, y - 0.2, z, 2.2, 0.05); box(MS.plankDark, x, y + 1.45, z, 1.5, 0.07, 0.07, 0.4);
        box(MS.red, x, y + 1.25, z, 0.6, 0.62, 0.22, 0.4); box(BLUE, x, y + 1.44, z, 1.3, 0.2, 0.2, 0.4);
        put(ico, SACK, x, y + 1.82, z, 0, { sx: 0.5, sy: 0.55, sz: 0.5 }); put(CONE(8), THATCH, x, y + 2.14, z, 0, { sx: 0.34, sy: 0.3, sz: 0.34 }); put(CYL(8), THATCH, x, y + 2.0, z, 0, { sx: 0.5, sy: 0.03, sz: 0.5 });
        col({ type: 'cyl', x, z, r: 0.3, top: y + 2.2, noStand: true }); add('scarecrow'); } }
    for (const [hx, hz] of [[20, 36], [21.4, 36.3], [22.8, 36], [-63, 14]]) {
      const p = find(hx, hz, 0.5, { pad: 0.2 }, 6); if (!p) continue; const [x, z] = p, y = gy(x, z); take(x, z, 0.6);
      // (BAKE-68: a box hive on a stand, its colours and its light in its vertices, a soft shadow under it)
      if (BAKE68) { const k = (state.places.beehives || []).length; put(hiveGeo68(k), VC68(0.85), x, y - 0.01, z, 0.35 * (k - 1.5)); blobs68.add(x, z, 0.5, 0.5, 0, 0.6); }
      else { box(MS.plankDark, x, y + 0.12, z, 0.62, 0.24, 0.62); for (let k = 0; k < 3; k++) box(k % 2 ? CREAM : HAY, x, y + 0.4 + k * 0.27, z, 0.5, 0.25, 0.5);
        put(CONE(4), MS.plankDark, x, y + 1.17, z, PI / 4, { sx: 0.5, sy: 0.3, sz: 0.5 }); } col({ type: 'cyl', x, z, r: 0.38, top: y + 1.3, noStand: true }); add('beehive'); (state.places.beehives ||= []).push([x, z]); }
    // ---- wood piles against the houses' side walls (every other house)
    built.forEach((b, i) => {
      if (i % 2) return;
      const cs = Math.cos(b.rot), sn = Math.sin(b.rot), k = b.o.w / 2 + 0.55, sd = i % 4 ? 1 : -1, x = b.x + cs * k * sd, z = b.z - sn * k * sd;
      if (!(grass(x, z) && offPath(x, z, 0.6) && clear(x, z, 0.3) && free(x, z, 0.8) && !near(stops, x, z, 2) && !near(doorsAt, x, z, 2.4))) return;
      const y = gy(x, z); take(x, z, 0.9);
      for (let r = 0; r < 3; r++) for (let q = 0; q < 4 - r; q++) { const o = (q - (3 - r) / 2) * 0.3; put(CYL(7), r + q & 1 ? BARK : MS.wood, x - sn * o, y + 0.15 + r * 0.26, z - cs * o, b.rot + PI / 2, { rx: PI / 2, sx: 0.15, sy: 0.9, sz: 0.15 }); }
      col({ type: 'box', x, z, hw: 0.45, hd: 0.62, rot: b.rot, top: y + 0.9, noStand: true }); add('woodpile'); (state.places.woodpiles ||= []).push([x, z]); });
    // ---- signposts at the forks
    for (const [sx, sz, arms] of [[-11.5, 44, [0.3, 2.2]], [-33, 9, [1.9, -1.0]], [41, 10.5, [-2.4, 0.4]], [-70, 62, [-1.2, 1.4]]]) {
      const p = find(sx, sz, 0.35, { pad: 0.35, door: 1.5, stop: 1.6 }, 6); if (!p) continue; const [x, z] = p, y = gy(x, z); take(x, z, 0.6);
      pole(MS.plankDark, x, y - 0.2, z, 2.7, 0.06); put(bloom, MS.brass, x, y + 2.55, z);
      arms.forEach((a, k) => { box(k ? CREAM : MS.planks, x + Math.cos(a) * 0.42, y + 2.2 - k * 0.34, z - Math.sin(a) * 0.42, 0.86, 0.22, 0.05, a); });
      col({ type: 'cyl', x, z, r: 0.14, top: y + 2.5, noStand: true }); add('signpost'); }
    // ---- benches and tubs of flowers by the paths
    for (const [bx, bz, ry] of [[-13, 52, PI / 2], [3, 60, -PI / 2], [-42, 12, 0.6], [26, 16, -0.9], [-76, 44, 0.8], [70, 40, -0.8], [-30, -14, 0]]) {
      const p = find(bx, bz, 1.0, { pad: 0.5 }, 8); if (!p) continue; if (kit('bench', p[0], p[1], ry)) { take(p[0], p[1], 1.3); add('bench'); const q = [p[0] + Math.cos(ry) * 1.5, p[1] - Math.sin(ry) * 1.5]; if (lawn(q[0], q[1], 0.4)) { kit('flowerPot', q[0], q[1], ry); take(q[0], q[1], 0.5); } } }
    // ---- bunting over the street from the quay: two poles and a sagging line of flags, four times; one by the tavern
    for (const [x0, z0, x1, z1] of [[-10.6, 69, -1.4, 69], [-10.6, 61, -1.4, 61], [-10.6, 53, -1.4, 53], [-10.6, 45, -1.4, 45], [0.5, 30.5, 13.5, 29.5]]) {
      // (stage 7b: a pole 1.7 m from a house's wall made a gap one resident fitted through, not two: the shopper and the
      //  washerwoman met in it by the row's corner and stood face to face for good (tests/p68-s7.mjs C). A pole stands
      //  against a wall or leaves 2.4 m clear of it; `?p68s7b=old` as before)
      const pinch = (x, z) => S7B_ON && built.some((b) => { const ox = x - b.x, oz = z - b.z, cs = Math.cos(b.rot), sn = Math.sin(b.rot);
        const gap = Math.hypot(Math.max(Math.abs(cs * ox - sn * oz) - b.o.w / 2, 0), Math.max(Math.abs(sn * ox + cs * oz) - b.o.d / 2, 0)) - 0.12; return gap > 0.3 && gap < 2.4; });
      const okP = (x, z) => clear(x, z, 0.25) && free(x, z, 0.3) && !near(stops, x, z, 1.2) && !pinch(x, z);
      const a = find(x0, z0, 0.25, { test: okP }, 3), b = find(x1, z1, 0.25, { test: okP }, 3); if (!a || !b) continue;
      const H = 4.3, ya = gy(a[0], a[1]), yb = gy(b[0], b[1]), N = 13;
      for (const [x, z, y] of [[a[0], a[1], ya], [b[0], b[1], yb]]) { pole(MS.plankDark, x, y - 0.2, z, H + 0.3, 0.06); put(bloom, MS.brass, x, y + H + 0.16, z); col({ type: 'cyl', x, z, r: 0.12, top: y + H, noStand: true }); take(x, z, 0.4); }
      const at = (t) => [a[0] + (b[0] - a[0]) * t, ya + (yb - ya) * t + H - 0.1 - Math.sin(t * PI) * 0.75, a[1] + (b[1] - a[1]) * t], ry = Math.atan2(-(b[1] - a[1]), b[0] - a[0]);
      for (let k = 0; k < N; k++) { bar(MS.rope, at(k / N), at((k + 1) / N), 0.025); if (k) { const q = at(k / N); put(CONE(3), PET[k % PET.length], q[0], q[1] - 0.2, q[2], ry + PI / 6, { rx: PI, sx: 0.2, sy: 0.38, sz: 0.03 }); } }
      add('bunting'); }
    // ---- boats drawn up on the beaches, net racks beside them; sailing boats offshore
    for (const [bx, bz, ry] of [[-99, 74, 0.5], [-121, 52, 0.9], [114, 60, -0.6], [131, 36, -1.1], [-127, -44, 1.9], [121, -52, -2.0], [-48, -98, 2.9]]) {
      const okB = (x, z) => { const h = gy(x, z); return h > 0.4 && h < 0.97 && clear(x, z, 2) && free(x, z, 2) && offPath(x, z, 1.4) && !near(stops, x, z, 4) && (!WP || Math.hypot(x - WP.x, z - WP.z) > 12); };
      const p = find(bx, bz, 2, { test: okB }, 12); if (!p) continue; take(p[0], p[1], 2.4);
      place('rowboat', p[0], p[1], ry, { y: gy(p[0], p[1]) + 0.05, rz: 0.16 }); add('beached boat'); (state.places.boats ||= []).push([p[0], p[1]]);
      const q = find(p[0] + Math.cos(ry) * 3.4, p[1] - Math.sin(ry) * 3.4, 1.2, { quiet: true, test: (x, z) => gy(x, z) > 0.4 && clear(x, z, 1.2) && free(x, z, 1.2) && offPath(x, z, 1.2) && !near(stops, x, z, 3) }, 4); if (q) { if (state.racks6) state.racks6.push([q[0], q[1], ry + 0.4]); else place('netRack', q[0], q[1], ry + 0.4); take(q[0], q[1], 1.4); add('net rack'); } }
    for (const [bx, bz, ry] of [[-152, 6, 0.4], [150, -30, 2.6], [-118, 92, 1.2], [96, 96, -0.9], [-40, -116, 2.0]]) if (gy(bx, bz) < -1.5) { place('sailboat', bx, bz, ry, { y: seaY, col: false }); add('sailboat'); }

    // ================================================================ the ground cover
    const X0 = -146, X1 = 146, Z0 = -112, Z1 = 96;
    // ---- groves: trees on the open ground, in patches
    { const r = rng(4101), kinds = ['round', 'round', 'tall', 'fruit'];
      for (let gx = X0; gx < X1; gx += 7.5) for (let gz = Z0; gz < Z1; gz += 7.5) {
        const x = gx + r() * 6, z = gz + r() * 6, v = noise(x / 34, z / 34, 3), kind = kinds[Math.floor(r() * 4)], s = 0.85 + r() * 0.45, seed = 1 + Math.floor(r() * 3);
        if (v < 0.6 || !lawn(x, z, 1.5, { pad: 2.2, door: 5, stop: 4.5 }) || !flat(x, z, 1.2, 0.9)) continue;
        const y = gy(x, z); put(treeGeometry(kind, seed, 1), vc, x, y - 0.05, z, seed * 1.7 + x, { sx: s, sy: s, sz: s });
        col({ type: 'cyl', x, z, r: 0.42, top: y + 3, noStand: true }); take(x, z, 2.6); add('tree'); } }
    // ---- boulders: on the lawns (few), along the beaches (more)
    { const r = rng(4202), ROCKM = C('#9a9182', 0.95), ROCKM2 = C('#8a8478', 0.95);
      const ROCK = [1, 2, 3, 4].map((k) => cached('p68s4rock' + k, () => { const g = new THREE.IcosahedronGeometry(1, 1), q = g.attributes.position, rr = rng(900 + k), seen = new Map();
        for (let i = 0; i < q.count; i++) { const key = [q.getX(i), q.getY(i), q.getZ(i)].map((v) => v.toFixed(3)).join(), f = seen.get(key) ?? 0.78 + rr() * 0.44; seen.set(key, f); q.setXYZ(i, q.getX(i) * f, q.getY(i) * f, q.getZ(i) * f); }
        g.computeVertexNormals(); return g; }));
      for (let gx = X0; gx < X1; gx += 11) for (let gz = Z0; gz < Z1; gz += 11) {
        const x = gx + r() * 10, z = gz + r() * 10, h = gy(x, z), s = 0.45 + r() * 0.75, beach = h > 0.3 && h < 0.97, seed = 1 + Math.floor(r() * 4), pick = r();
        if (!(beach ? pick < 0.75 && clear(x, z, s + 0.4) && free(x, z, s + 0.4) && offPath(x, z, 1.5) && !near(stops, x, z, 3) && (!WP || Math.hypot(x - WP.x, z - WP.z) > 9) : pick < 0.3 && lawn(x, z, s + 0.4, { pad: 1.6 }))) continue;
        put(ROCK[seed - 1], seed % 2 ? ROCKM : ROCKM2, x, h + 0.18 * s, z, r() * 6.28, { sx: s, sy: s * (0.55 + r() * 0.3), sz: s * (0.8 + r() * 0.4) });
        col({ type: 'cyl', x, z, r: 0.95 * s, top: h + 0.75 * s, noStand: true }); take(x, z, s + 0.2); add('boulder'); } }
    // ---- bushes: round, some in bloom
    { const r = rng(4303);
      for (let gx = X0; gx < X1; gx += 5.5) for (let gz = Z0; gz < Z1; gz += 5.5) {
        const x = gx + r() * 5, z = gz + r() * 5, v = noise(x / 22, z / 22, 5), s = 0.65 + r() * 0.5, fl = r() < 0.45, pc = PET[Math.floor(r() * PET.length)];
        if (v < 0.56 || !lawn(x, z, 0.75 * s, { pad: 1.2 }) || !flat(x, z, 1, 0.8)) continue;
        const y = gy(x, z);
        for (let k = 0; k < 3; k++) { const a = k * 2.1 + x, d = k ? 0.3 * s : 0; put(ico, k % 2 ? leaf2 : leaf, x + Math.sin(a) * d, y + (k ? 0.3 : 0.42) * s, z + Math.cos(a) * d, a, { sx: (k ? 1.1 : 1.5) * s, sy: (k ? 0.95 : 1.25) * s, sz: (k ? 1.1 : 1.5) * s }); }
        if (fl) for (let k = 0; k < 6; k++) { const a = r() * 6.28, e = 0.25 + r() * 0.9; put(bloom, pc, x + Math.sin(a) * Math.cos(e) * 0.62 * s, y + (0.42 + Math.sin(e) * 0.5) * s, z + Math.cos(a) * Math.cos(e) * 0.62 * s, k); }
        col({ type: 'cyl', x, z, r: 0.6 * s, top: y + 0.95 * s, noStand: true }); take(x, z, 0.8 * s); add('bush'); } }
    // ---- flowers in drifts; tufts of grass everywhere (walked through: no collider)
    { const r = rng(4404), FL = ['#ffffff', '#f2c94c', '#e8608a', '#8f4fc1', '#f4a23a', '#e8343a', '#7fb4f0'].map((c, i) => cached('p68s4fl' + c + (P68S6 ? '6' : '') + (BAKE68 ? 'b' : ''), () => {
        // a flower in few triangles (the lawns hold thousands): a three-sided stem, a flat head, its heart
        const tint = (g, hex) => { const k = new THREE.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let j = 0; j < n; j++) a.set([k.r, k.g, k.b], j * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g.index ? g.toNonIndexed() : g; };
        const h = P68S6 ? 0.15 + (i % 3) * 0.03 : 0.26 + (i % 3) * 0.05, st = tint(new THREE.ConeGeometry(0.014, h, 3, 1, true).translate(0, h / 2, 0), '#3f7d2e');
        if (BAKE68) return driftFlower68(c, i === 1 ? '#f4a23a' : '#f2c94c', P68S6 ? 0.15 + (i % 3) * 0.03 : 0.26 + (i % 3) * 0.05);   // (BAKE-68: a five-petalled head)
        const hd = tint(new THREE.OctahedronGeometry(P68S6 ? 0.06 : 0.075).scale(1, P68S6 ? 0.8 : 0.6, 1).translate(0, h, 0), c), ht = tint(new THREE.OctahedronGeometry(0.03).translate(0, h + 0.03, 0), i === 1 ? '#f4a23a' : '#f2c94c');
        const g = new THREE.BufferGeometry(); for (const nm of ['position', 'normal', 'color']) { const arrs = (P68S6 ? [st, hd] : [st, hd, ht]).map((q) => q.attributes[nm].array), out = new Float32Array(arrs.reduce((a, b) => a + b.length, 0)); let o = 0; for (const a of arrs) { out.set(a, o); o += a.length; } g.setAttribute(nm, new THREE.BufferAttribute(out, 3)); }
        g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array((g.attributes.position.count) * 2), 2)); return g; }));
      const still = (m) => { m.castShadow = false; return m; };   // (flowers and tufts cast no shadow: a bucket of their own in the merge)
      const soft = (x, z, fl = false) => grass(x, z) && !(fl && inHQ(x, z)) && offPath(x, z, 0.25) && clear(x, z, 0.25) && free(x, z, 0.1);
      for (let gx = X0; gx < X1; gx += 4) for (let gz = Z0; gz < Z1; gz += 4) {
        const cx = gx + r() * 4, cz = gz + r() * 4, v = noise(cx / 16, cz / 16, 9), kindA = Math.floor(r() * FL.length), kindB = Math.floor(r() * FL.length), m = 5 + Math.floor(r() * 6);
        if (v < 0.63 || !soft(cx, cz, true)) continue;
        let got = 0;
        for (let k = 0; k < m; k++) { const a = r() * 6.28, d = Math.sqrt(r()) * 1.7, x = cx + Math.sin(a) * d, z = cz + Math.cos(a) * d, s = 1.5 + r() * 0.8; if (!soft(x, z, true)) continue; still(put(FL[k % 3 ? kindA : kindB], vc, x, gy(x, z) - 0.02, z, r() * 6.28, { sx: s, sy: s, sz: s })); got++; add('flower'); }
        if (got >= 4 && v > 0.68) state.drifts.push([cx, cz]);
      }
      const TU = [1, 2, 3].map((k) => cached('p68s4tuft' + k + (P68S6 ? '6' : ''), () => grassClumpGeometry(40 + k, P68S6 ? 4 : 5)));
      for (let gx = X0; gx < X1; gx += 2.6) for (let gz = Z0; gz < Z1; gz += 2.6) {
        const x = gx + r() * 2.6, z = gz + r() * 2.6, v = noise(x / 12, z / 12, 13), s = (P68S6 ? 0.42 : 0.6) + r() * (P68S6 ? 0.4 : 0.6), k = Math.floor(r() * 3), ry = r() * 6.28;
        if (v < 0.5 || !soft(x, z)) continue;
        still(put(TU[k], vc, x, gy(x, z) - 0.03, z, ry, { sx: s, sy: s * (0.8 + v * 0.6), sz: s })); add('tuft'); } }
    // ---- the gulls' perches (principal68s3.js people → life): the quay's edge, the west pier's head
    state.perches.quay = [[-52, 76.6], [-40, 76.8], [-27, 76.8], [-15, 76.6], [9, 76.8], [22, 76.6], [36, 76.8], [-3.5, 88], [-8.3, 90], [14, 72.5], [-45, 73]];
    if (WP) { const ux = -Math.cos(WP.ry), uz = Math.sin(WP.ry), vx = Math.sin(WP.ry), vz = Math.cos(WP.ry), at = (a, b) => [WP.x + ux * a + vx * b, WP.z + uz * a + vz * b];
      state.perches.west = [at(7.9, -2.2), at(7.9, 2.2), at(5.6, 1.8), at(6.5, -0.6), at(2, 0.5), at(-1, -0.4), at(-7.5, 2.5), at(-8.5, -2.5)]; }
  };

  // what moves (principal68s3.js people: once, with the region; `tick` every frame while the island is the room)
  const life = ({ R, ox, oz }) => {
    const g = R.group, flocks = [];
    let made = false, fly = null, t = 0;
    const make = (G) => {
      made = true;
      if (state.sails) g.add(state.sails.G);
      const world = new THREE.Group(); world.position.set(-ox, 0, -oz); g.add(world);   // (the gulls are placed in the world's frame)
      const P = G.physics, mk = (list, n, seed, name) => { const perches = list.map(([x, z]) => ({ x: x + ox, z: z + oz })).filter((p) => P.groundAt(p.x, p.z, 50) > 0.3); if (perches.length >= 2) flocks.push(new Gulls({ parent: world, physics: P, name, perches, n: Math.min(n, perches.length), seed })); };
      try { mk(state.perches.quay, 6, 68, 'gullsP68Quay'); mk(state.perches.west, 3, 69, 'gullsP68West'); } catch (e) { state.warn.push('gulls: ' + e.message); }
      // butterflies: two wings each, one instanced draw; each keeps to its own drift of flowers
      const D = state.drifts.filter((d, i) => i % Math.max(1, Math.floor(state.drifts.length / 18)) === 0).slice(0, 18);
      if (D.length) {
        const wing = new THREE.BufferGeometry(); wing.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0.05, 0.11, 0, 0.09, 0.1, 0, -0.07, 0, 0, -0.04], 3)); wing.setIndex([0, 1, 2, 0, 2, 3]); wing.computeVertexNormals();
        const M = new THREE.InstancedMesh(wing, new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), D.length * 2), cs = ['#f6e27a', '#ffffff', '#f09ac0', '#9fc4ff', '#ffb060'].map((c) => new THREE.Color(c));
        M.name = 'p68butterflies'; M.castShadow = false; M.receiveShadow = false; M.frustumCulled = false; M.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        D.forEach((d, i) => { M.setColorAt(i * 2, cs[i % 5]); M.setColorAt(i * 2 + 1, cs[i % 5]); });
        g.add(M); fly = { M, D, m: new THREE.Matrix4(), q: new THREE.Quaternion(), e: new THREE.Euler(0, 0, 0, 'YXZ'), p: new THREE.Vector3(), s: new THREE.Vector3(1, 1, 1) };
      }
      R.p68s4 = { count: state.count, warn: state.warn, places: state.places, flocks, butterflies: D.length, sails: !!state.sails, at: state.sails ? [state.sails.x, state.sails.z] : null };
    };
    return (dt = 0) => {
      const G = globalThis.game; if (!G?.hero || !G.physics) return;
      if (!made) make(G);
      const live = G.room === R && G.state === 'play', h = G.hero; if (!live) return;
      t += dt;
      if (state.sails) state.sails.W.rotation.z -= dt * 0.55;
      const c = { outdoors: true, hero: { x: h.pos.x, y: h.pos.y, z: h.pos.z, speed: h.speed || 0 }, near: [] };
      for (const f of flocks) f.update(dt, c);
      if (fly) {
        const { M, D, m, q, e, p, s } = fly;
        D.forEach(([dx, dz], i) => {
          const a = t * (0.5 + (i % 4) * 0.11) + i * 2.4, rr = 1.1 + 0.7 * Math.sin(t * 0.31 + i), x = dx + Math.sin(a) * rr, z = dz + Math.cos(a * 0.83) * rr;
          const y = gy(x, z) + 0.75 + 0.3 * Math.sin(t * 1.7 + i * 1.3), hd = Math.atan2(Math.cos(a) * rr, -Math.sin(a * 0.83) * 0.83 * rr), fl = 0.9 * Math.sin(t * 17 + i * 3);
          p.set(x, y, z);
          for (const sd of [0, 1]) { e.set(0, hd, (sd ? -1 : 1) * (0.25 + fl)); q.setFromEuler(e); s.set(sd ? -1 : 1, 1, 1); m.compose(p, q, s); M.setMatrixAt(i * 2 + sd, m); }
        });
        M.instanceMatrix.needsUpdate = true;
      }
    };
  };
  return { more, life, state };
}
