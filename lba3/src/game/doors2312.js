// DOORS-2312: the ways through the Temple of Bù (the owner, 23.12: "go over all the passages and doors, because right now
// most of them don't look good"). docs/lba-maturity/DOORS-2312.md has the list. ?doors=old: as before.
// What was wrong, and what is here instead (looks only: no exit, arrival spot, collider, lamp or reserved cell changes):
//   a doorway in a far wall was one flat black sheet in a frame: now a frame in the wall's own height and a passage you
//     see into, its floor lit by where it leads: 'out' (daylight), 'in' (dim), 'up' (steps climbing), 'down' (steps sinking)
//   a doorway in a near wall was cut lengthwise with the wall: now two low piers that always stand, a threshold and the
//     floor (or the steps) going on; the frame over them is cut in one piece with its wall
//   the steel doors vanished when opened: now the leaves sink into their slot
//   the holes in the floor: real shafts with steps
// temple161.js calls it: CARVE2312 (cells left out of the masonry's mesh, drawn here), doors2312() once a room, which
// takes T.portal and T.steel over.
import * as THREE from 'three';
import { Kit, MAT, rbox, cyl, sphere } from './props.js';
import { glowSprite } from './interiors.js';
import { CELL, TDOORS, TEMPLE163 } from './temple161plan.js';

export const DOORS2312 = typeof location === 'undefined' || !/[?&]doors=old\b/.test(location.search);

// where each doorway leads, by room and cell (a doorway with no row: 'in')
const WAYS = {
  buhall: [[0, 57, 'out'], [57, 0, 'out', { spill: 1.0, whole: 1 }]],
  butemple: [[6, 0, 'out', { spill: 2.4 }], [63, 1, 'climb']],
  bu_ship: [[25, 39, 'culvert']],
  bu_craft: [[10, 20, 'in', { hull: 1 }]],
  bu_old: [[9, 0, 'up']],
};
const wayOf = (room, i, j) => WAYS[room]?.find((w) => Math.floor(i) === w[0] && Math.floor(j) === w[1]) || [0, 0, 'in'];

// the masonry's cells a passage or a shaft takes the place of (their mesh only; the colliders stay)
const CARVED = !DOORS2312 || !TDOORS ? {} : {
  buhall: [[9, 19], [9, 20], [9, 21]],                                    // the wall at the foot of the stair down
  bu_ship: [[35, 31], [35, 32], [35, 33], [35, 34],                       // behind the steel doors, the ship hall's side
    [26, 38], [26, 39], [26, 40]],                                        // the water way's wall
  butemple: [[27, 29], [27, 30], [27, 31], [27, 32],                      // past the steel doors, the lower hall's side
    ...(TEMPLE163 ? [...[39, 40, 41].flatMap((i) => [53, 54, 55].map((j) => [i, j])), [56, 30], [57, 30], [56, 31], [57, 31]] : [])],   // the court's stairwell; the hatch on the east floor
};
export const SHAFTS2312 = DOORS2312 && TDOORS && TEMPLE163;
export const CARVE2312 = (room, NI) => (CARVED[room]?.length ? new Set(CARVED[room].map(([i, j]) => j * NI + i)) : null);

// ---- small geometries with their light painted in (a corner's colour times the stone's picture; unlit)
// a rectangle p0 p1 p2 p3 facing n, a colour a corner
function quad(p, c, n) {
  const g = new THREE.BufferGeometry(), P = [], C = [], U = [], N = [], T = 1.8;
  const e1 = p[1].map((v, k) => v - p[0][k]), e2 = p[2].map((v, k) => v - p[0][k]);
  const cr = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]], ok = cr[0] * n[0] + cr[1] * n[1] + cr[2] * n[2] > 0;
  for (const k of ok ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) {
    P.push(...p[k]); C.push(...c[k]); N.push(...n);
    const [x, y, z] = p[k]; U.push(...(Math.abs(n[1]) > 0.5 ? [x / T, -z / T] : Math.abs(n[0]) > 0.5 ? [z / T, y / T] : [x / T, y / T]));
  }
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  g.userData.keepUV = true; return g;
}
const mul = (c, s) => [c[0] * s, c[1] * s, c[2] * s];
const DAY = [1.0, 0.9, 0.7], DIM = [0.86, 0.8, 0.72], SKY = [0.72, 0.86, 1.0], WARM = [1.0, 0.84, 0.6];
// the light along a passage: t 0 at the doorway, 1 at its far end
const LIGHT = {
  out: { f: (t) => mul(DAY, 0.42 + 0.95 * Math.pow(t, 0.8)), w: (t) => mul(DAY, 0.2 + 0.7 * t) },
  in: { f: (t) => mul(DIM, 0.55 * Math.pow(1 - t, 1.2)), w: (t) => mul(DIM, 0.36 * Math.pow(1 - t, 1.2)) },
  past: { f: (t) => mul(DIM, 0.85 * (1 - Math.pow(t, 1.5))), w: (t) => mul(DIM, 0.55 * (1 - Math.pow(t, 1.5))) },   // (out past a near wall)
  water: { f: (t) => mul([0.36, 0.86, 0.98], 0.62 * (1 - Math.pow(t, 1.4))), w: (t) => mul(DIM, 0.6 * (1 - Math.pow(t, 1.5))) },
  up: { f: (t) => mul(SKY, 0.34 + 0.5 * t), w: (t) => mul(SKY, 0.16 + 0.34 * t) },
  down: { f: (t) => mul(DIM, 0.46 * Math.pow(1 - t, 1.3)), w: (t) => mul(DIM, 0.24 * Math.pow(1 - t, 1.3)) },
};

export function doors2312({ B, k, R, T, M, cutM, room, post, tint, capLo, H, NI, NJ, lamps }) {
  const { X, Z, Y, isF } = T, v = (i, j) => (i < 0 || j < 0 || i >= NI || j >= NJ ? -1 : H[j][i]);
  // the passages' stone, unlit: cut with the walls (far doorways, shafts) or never (what lies out past a near wall)
  const paint = (map) => { const m = new THREE.MeshBasicMaterial({ map, vertexColors: true }); m.userData.noShadow = true; m.userData.noBatch = true; return m; };
  let pc = null, pf = null; const cutP = () => (pc ??= cutM(paint(M.floor.map))), freeP = () => (pf ??= paint(M.floor.map));
  let sp = null; const spillM = () => { if (!sp) { sp = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); sp.userData.noShadow = true; sp.userData.noBatch = true; } return sp; };
  // pieces cut in one with a wall's cell (i, j), whatever cells they stand over: the cutaway's own attribute
  const oneCut = (i, j, x, y, z, ry, fn) => {
    const g = new THREE.Group(), q = new Kit(g); q.recolor = false; q.at(x, y, z, ry, () => fn(q)); q.flush();
    for (const m of g.children) { const n = m.geometry.attributes.position.count, a = new Float32Array(n * 2); for (let s = 0; s < n; s++) { a[s * 2] = Math.floor(i) + 1; a[s * 2 + 1] = Math.floor(j) + 1; } m.geometry.setAttribute('aT161', new THREE.BufferAttribute(a, 2)); if (m.material.userData.t161Depth) m.customDepthMaterial = m.material.userData.t161Depth; }
    B.group.add(g); return g;
  };
  // the doorway's frame of reference: +z into the room, +x along the wall. at(x, z): the plan's (i, j) there
  const frameAt = (i, j, ry) => { const c = Math.cos(ry), s = Math.sin(ry); return (x, z) => [i + (x * c + z * s) / CELL, j + (-x * s + z * c) / CELL]; };
  // the opening's two ends along the wall (metres from its middle): the floor cells side by side in the wall's row
  const spanOf = (at, y, z, wmax = 6) => {
    const ok = (x) => { const [a, b] = at(x, z); return isF(Math.floor(a), Math.floor(b)) && Math.abs(Y(a, b) - y) < 0.3; };
    let a = 0, b = 0; while (a > -wmax && ok(a - 0.05)) a -= 0.05; while (b < wmax && ok(b + 0.05)) b += 0.05; return [a, b];
  };
  const capAt = (at, x, z) => { const [a, b] = at(x, z); const i = Math.floor(a), j = Math.floor(b); if (i < 0 || j < 0 || i >= NI || j >= NJ) return Infinity; const c = isF(i, j) ? v(i, j) * 0.4336 : capLo(i, j); return c >= 0 ? c : Infinity; };

  // a passage: floor (flat, or steps up or down), two side walls, a dark roof (seen from above it is the dark round the
  // room), its light painted in. z1 its mouth, z2 its end; half widths xa, xb; at the end it is dark, or the light's own
  const passage = (mat, dir, xa, xb, z1, z2, h, { from = 0, rise = 0.2, zo = z1 } = {}) => {
    // (its roof falls away from the mouth, just over what the play camera can see through it: a level one stood up black over the wall)
    const top = (z) => h - 0.36 * (z1 - z);
    const L = LIGHT[dir], D = z1 - z2, N = dir === 'up' || dir === 'down' ? Math.max(3, Math.round(D / 0.31)) : 5, sg = dir === 'up' ? 1 : dir === 'down' ? -1 : 0, bot = sg < 0 ? -rise * N - 0.2 : 0;
    for (let n = 0; n < N; n++) {
      const t0 = n / N, t1 = (n + 1) / N, za = z1 - D * t0, zb = z1 - D * t1, y = sg ? from + sg * rise * (n + (sg > 0 ? 1 : 0.4)) : 0.012;
      k.add(quad([[xa, y, za], [xb, y, za], [xb, y, zb], [xa, y, zb]], [L.f(t0), L.f(t0), sg ? L.f(t0) : L.f(t1), sg ? L.f(t0) : L.f(t1)], [0, 1, 0]), mat);
      if (sg > 0) k.add(quad([[xa, y - rise, za], [xb, y - rise, za], [xb, y, za], [xa, y, za]], [0.45, 0.45, 0.8, 0.8].map((s) => mul(L.f(t0), s)), [0, 0, 1]), mat);
      for (const [x, nx] of [[xa, 1], [xb, -1]]) k.add(quad([[x, bot, za], [x, bot, zb], [x, top(zb), zb], [x, top(za), za]], [L.w(t0), L.w(t1), mul(L.w(t1), 0.6), mul(L.w(t0), 0.6)], [nx, 0, 0]), mat);
    }
    const e = dir === 'out' ? L.f(1) : dir === 'up' ? L.w(1) : [0, 0, 0];
    k.add(quad([[xa, bot, z2], [xb, bot, z2], [xb, top(z2), z2], [xa, top(z2), z2]], [e, e, mul(e, 0.7), mul(e, 0.7)], [0, 0, 1]), mat);
    k.add(quad([[xa - 0.3, h, z1], [xb + 0.3, h, z1], [xb + 0.3, top(z2), z2 - 0.05], [xa - 0.3, top(z2), z2 - 0.05]], [[0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0]], [0, 1, 0]), mat);
    // (its outer sides, dark: seen past the wall's end they would show its lit inside)
    for (const [x, nx] of [[xa - 0.3, -1], [xb + 0.3, 1]]) k.add(quad([[x, bot, zo], [x, bot, z2 - 0.05], [x, top(z2), z2 - 0.05], [x, top(zo), zo]], [[0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0]], [nx, 0, 0]), mat);
  };
  // the day's light fallen in over the floor before a doorway: brightest at the sill, gone at its edges
  const spill = (w, z0, len) => {
    const c = mul(DAY, 0.2), o = [0, 0, 0], y = 0.02;
    for (const s of [-1, 1]) { k.add(quad([[0, y, z0], [s * w * 0.5, y, z0], [s * (w * 0.5 + len * 0.3), y, z0 + len], [0, y, z0 + len]], [c, mul(c, 0.55), o, o], [0, 1, 0]), spillM()); }
  };
  // the stone frame: a post each side from the opening to the wall, corbels, a lintel; the wall made up over it to its own top
  const frame = (q, m, wallM, w, h, top, xa, xb, zb, z0, y0 = 0) => {
    const d = z0 - zb;
    for (const s of [-1, 1]) {
      const x0 = s * w / 2, x1 = (s < 0 ? xa : xb) + s * 0.2, pw = Math.max(0.36, Math.abs(x1 - x0)), px = x0 + s * pw / 2;
      q.add(rbox(pw, h - y0, d + 0.16, 0.04), m, px, (h + y0) / 2, zb + (d + 0.16) / 2);
      if (!y0) q.add(rbox(pw + 0.1, 0.3, 0.3, 0.03), m, px, 0.15, z0 + 0.1);
      q.add(rbox(pw + 0.12, 0.16, 0.34, 0.03), m, px, h - 0.1, z0 + 0.08);
      q.add(rbox(0.3, 0.2, 0.4, 0.03), m, x0 - s * 0.1, h - 0.06, z0 - 0.05); q.add(rbox(0.16, 0.2, 0.34, 0.03), m, x0 - s * 0.05, h - 0.24, z0 - 0.05);
    }
    const W = xb - xa + 0.4, cx = (xa + xb) / 2, lh = Math.min(0.46, top - h);
    q.add(rbox(W, lh, d + 0.24, 0.05), m, cx, h + lh / 2, zb + (d + 0.24) / 2);
    q.add(rbox(0.5, lh + 0.1, 0.14, 0.04), m, 0, h + lh / 2, z0 + 0.24);   // (the keystone)
    if (top - h - lh > 0.1) { const yl = h + lh; q.add(new THREE.BoxGeometry(xb - xa, top - yl - 0.16, d), wallM, cx, (yl + top - 0.16) / 2, (zb + z0) / 2); q.add(new THREE.BoxGeometry(xb - xa + 0.02, 0.17, d + 0.02), m, cx, top - 0.08, (zb + z0) / 2); }
  };

  // ---- a doorway (T.portal's own arguments)
  const PIER = 0.82;   // (a near doorway's piers: always there)
  const portal0 = T.portal;
  T.portal = (i, j, ry, w = 2.4, h = 3.0, y) => {
    const yy = y ?? Y(i, j), [, , dir, o = {}] = wayOf(room, i, j), at = frameAt(i, j, ry), near = Math.sin(ry) < -0.5 || Math.cos(ry) < -0.5;
    if (dir === 'culvert') return culvert(i, j, ry, yy);
    if (dir === 'climb') return climb(i, j, ry, w, yy);
    const [xa, xb] = spanOf(at, yy, 0.4 * CELL); if (xb - xa < 0.8) return portal0(i, j, ry, w, h, y);
    // (the wall the opening stands in: one cell deep, at the plan's edge)
    const e = Math.abs(Math.sin(ry)) > 0.5 ? (Math.sin(ry) > 0 ? i : NI - i) : (Math.cos(ry) > 0 ? j : NJ - j), z0 = CELL * (1 - e), zb = -CELL * e;
    const top = Math.min(capAt(at, xa - 0.4, z0 - 0.4), capAt(at, xb + 0.4, z0 - 0.4)) - yy, t = Number.isFinite(top) && top > 1.5 ? top : 2.7, hh = Math.min(h, t - 0.42);
    // (whole: beside a wall that is cut, the frame goes with its own back wall, which never is)
    if (o.whole) oneCut(...at(0, z0 - 0.4), X(i), yy, Z(j), ry, (q) => frame(q, M.post, M.wall, w, hh, t, xa, xb, zb, z0));
    if (!near) k.at(X(i), yy, Z(j), ry, () => {
      if (!o.whole) frame(k, M.post, M.wall, w, hh, t, xa, xb, zb, z0);
      k.add(rbox(w + 0.1, 0.07, 0.34, 0.02), M.kerb, 0, 0.035, z0 - 0.02);
      passage(cutP(), dir, -w / 2 - 0.02, w / 2 + 0.02, z0 - 0.16, zb - 1.45, hh, { zo: zb - 0.01 });
      if (o.spill) spill(w, z0 + 0.16, o.spill);
    });
    else {
      const [ri, rj] = at(xb + 0.4, z0 - 0.4);   // (its wall's cell: the frame is cut with it)
      oneCut(ri, rj, X(i), yy, Z(j), ry, (q) => frame(q, M.post, M.wall, w, hh, t, Math.max(xa, -w / 2 - 0.7), Math.min(xb, w / 2 + 0.7), zb, z0, PIER));
      k.at(X(i), yy, Z(j), ry, () => { sill(w, xa, xb, zb, z0, o.hull); passage2(dir === 'in' ? 'past' : dir, w, z0 - 0.1, zb - 1.7, o.hull ? 3.2 : 1); });
    }
  };
  // a near doorway's part that always stands: two low piers with their caps, a low wall out to the room's own, the threshold
  const sill = (w, xa, xb, zb, z0, hull, bare) => {
    const d = z0 - zb;
    for (const s of [-1, 1]) {
      const pw = 0.5, px = s * (w / 2 + pw / 2);
      k.add(rbox(pw, PIER, d + 0.1, 0.04), post, px, PIER / 2, (z0 + zb) / 2 + 0.05); k.add(rbox(pw + 0.12, 0.12, d + 0.22, 0.03), post, px, PIER + 0.05, (z0 + zb) / 2 + 0.05);
      if (hull) { k.add(cyl(0.09, 0.11, 0.14, 8), MAT.iron(), px, PIER + 0.17, z0 - 0.2); k.add(sphere(0.09, 8, 6), MAT.glow('#d8f4ff', '#7ccfff', 1.3), px, PIER + 0.28, z0 - 0.2); }
      else k.add(rbox(pw - 0.1, 0.12, d - 0.1, 0.03), post, px, PIER + 0.16, (z0 + zb) / 2 + 0.05);
      const end = s < 0 ? xa : xb, gap = Math.abs(end) - w / 2 - pw;
      if (gap > 0.1) k.add(rbox(gap + 0.1, 0.45, 0.4, 0.03), post, s * (w / 2 + pw + gap / 2), 0.225, zb - 0.02);
    }
    if (!bare) k.add(rbox(w + 0.1, 0.07, 0.4, 0.02), post, 0, 0.035, z0 - 0.2);
  };
  // the floor going on past a near doorway, a slab with low kerbs, into the dark (or the light)
  const passage2 = (dir, w, z1, z2, s = 1) => {
    const L0 = LIGHT[dir], L = { f: (t) => mul(L0.f(t), s), w: (t) => mul(L0.w(t), s) }, m = freeP(), D = z1 - z2, N = 6, x = w / 2, o = [0, 0, 0];
    for (let n = 0; n < N; n++) {
      const t0 = n / N, t1 = (n + 1) / N, za = z1 - D * t0, zb = z1 - D * t1, f0 = mul(L.f(t0), 1.25), f1 = mul(L.f(t1), 1.25), w0 = L.w(t0), w1 = L.w(t1);
      k.add(quad([[-x, 0.012, za], [x, 0.012, za], [x, 0.012, zb], [-x, 0.012, zb]], [f0, f0, f1, f1], [0, 1, 0]), m);
      for (const q of [-1, 1]) {
        const a = q * x, b = q * (x + 0.22), y = 0.26;
        k.add(quad([[a, y, za], [b, y, za], [b, y, zb], [a, y, zb]], [mul(f0, 0.9), mul(f0, 0.9), mul(f1, 0.9), mul(f1, 0.9)], [0, 1, 0]), m);
        k.add(quad([[a, 0, za], [a, 0, zb], [a, y, zb], [a, y, za]], [w0, w1, w1, w0], [-q, 0, 0]), m);
        k.add(quad([[b, -0.9, za], [b, -0.9, zb], [b, y, zb], [b, y, za]], [o, o, mul(w1, 1.3), mul(w0, 1.3)], [q, 0, 0]), m);
      }
    }
    // (its end is the dark's: a face for the light one)
    const e = mul(L.w(1), 0.6); k.add(quad([[-x - 0.22, -0.9, z2], [x + 0.22, -0.9, z2], [x + 0.22, 0.26, z2], [-x - 0.22, 0.26, z2]], [o, o, e, e], [0, 0, -1]), m);
  };
  // the stair up out of the lower hall's north passage: its wall is solid and near, so the steps climb over the cut wall
  const climb = (i, j, ry, w, yy) => {
    const at = frameAt(i, j, ry); let z = 0; while (z > -1 && z < 1 && !isF(...at(0, z).map(Math.floor))) z += 0.02;   // (the wall's face; lit stone, its steps seen from their side)
    const n0 = 7, run = 0.36, rise = 0.15, x = 0.46, body = MAT.stone('slate', 2), z1 = z - 0.02, tread = MAT.stone('sand', 1);
    k.at(X(i), yy, Z(j), ry, () => {
      for (let n = 0; n < n0; n++) { const y = (n + 1) * rise, c = z1 - (n + 0.5) * run, f = yy + 1.5; k.add(rbox(2 * x, y + f, run + 0.01, 0.015), body, 0, (y - f) / 2, c); k.add(rbox(2 * x + 0.08, 0.06, run + 0.05, 0.015), tread, 0, y - 0.005, c + 0.02); }
      for (const s of [-1, 1]) { k.add(rbox(0.3, PIER, 0.4, 0.04), post, s * (x + 0.2), PIER / 2, z1 - 0.2); k.add(rbox(0.4, 0.12, 0.5, 0.03), post, s * (x + 0.2), PIER + 0.05, z1 - 0.2); }
    });
  };
  // the water way under the ship hall's wall: the channel going on past it into the dark between low kerbs, a pier each side,
  // a low barred gate across it, padlocked (what stands over the gate is cut with the wall)
  const culvert = (i, j, ry, yy) => {
    const w = 1.72, s = 1.5 * CELL, iron = MAT.iron(), top = v(26, 37) * 0.4336 - yy, z0 = -0.05 * CELL;
    oneCut(26, 41, X(i), yy, Z(j), ry, (q) => frame(q, M.post, M.wall, w, 2.0, top > 1.5 ? top : 2.7, -s, s, z0 - CELL, z0, PIER));
    k.at(X(i), yy, Z(j), ry, () => {
      sill(w, -s, s, z0 - CELL, z0, 0, 1); passage2('water', w, 0.05, -3.0);
      for (let n = 0; n < 7; n++) k.add(cyl(0.03, 0.03, 0.86, 6), iron, -0.75 + n * 0.25, 0.43, -0.3);
      for (const y of [0.2, 0.78]) k.add(rbox(w + 0.06, 0.07, 0.07, 0.01), iron, 0, y, -0.3);
      k.add(rbox(0.16, 0.2, 0.1, 0.02), MAT.brass(), 0.12, 0.6, -0.22);
    });
  };

  // ---- the steel doors (T.steel's own arguments): two leaves in an iron frame, the Esmers' lanterns on it; opened, the leaves
  // sink into the slot under them. On the lower hall's side they stand in a near wall: up to LOW they always show, what is over
  // it is cut with the wall
  T.steel = (i, j, ry, w = 2.6, h = 2.8) => {
    const yy = Y(i, j), at = frameAt(i, j, ry), near = room === 'butemple', LOW = near ? 1.0 : h, SLIDE = 0.9, iron = MAT.iron(), ironC = near ? cutM(iron) : iron, pm = MAT.plates('#5a5c64', 1), pmC = near ? cutM(pm) : pm;
    const [ri, rj] = near ? at(-w / 2 - 0.6, -0.4) : [0, 0], cs = Math.cos(ry), sn = Math.sin(ry);
    const g = new THREE.Group(); B.group.add(g); g.position.set(X(i), yy, Z(j)); g.rotation.y = ry;
    const leaf = (m, y0, y1, cut) => { for (const s of [-1, 1]) { const o = new THREE.Mesh(rbox(w / 2 - 0.02, y1 - y0, 0.16, 0.03), m); o.position.set(s * w / 4, (y0 + y1) / 2, 0); o.castShadow = o.receiveShadow = true;
      if (cut) { const n = o.geometry.attributes.position.count, a = new Float32Array(n * 2); for (let q = 0; q < n; q++) { a[q * 2] = Math.floor(ri) + 1; a[q * 2 + 1] = Math.floor(rj) + 1; } o.geometry = o.geometry.clone(); o.geometry.setAttribute('aT161', new THREE.BufferAttribute(a, 2)); if (m.userData.t161Depth) o.customDepthMaterial = m.userData.t161Depth; }
      g.add(o); } };
    leaf(pm, 0, LOW, false); if (near) leaf(pmC, LOW, h, true);
    const red = MAT.flat('#c83a2a', 0.6), by = near ? 0.72 : h * 0.55; for (const f of near ? [1, -1] : [1]) { const bar = new THREE.Mesh(rbox(w * 0.8, 0.14, 0.08, 0.02), red); bar.position.set(0, by, f * 0.12); g.add(bar); }
    if (near) { const cap = new THREE.Mesh(rbox(w - 0.02, 0.07, 0.24, 0.02), pm); cap.position.set(0, LOW, 0); g.add(cap); }
    const posts = (q, m, y0, y1) => { for (const s of [-1, 1]) q.add(rbox(0.36, y1 - y0, 0.5, 0.04), m, s * (w / 2 + 0.18), (y0 + y1) / 2, 0); };
    k.at(X(i), yy, Z(j), ry, () => {
      posts(k, iron, 0, near ? LOW + 0.12 : h + 0.3); if (near) for (const s of [-1, 1]) k.add(rbox(0.46, 0.1, 0.6, 0.03), iron, s * (w / 2 + 0.18), LOW + 0.16, 0);
      else k.add(rbox(w + 0.7, 0.3, 0.5, 0.04), iron, 0, h + 0.3, 0);
      // the slot the leaves sink into: an iron sill, a dark line along it
      k.add(rbox(w + 0.04, 0.05, 0.5, 0.01), iron, 0, 0.02, 0); k.add(new THREE.BoxGeometry(w - 0.02, 0.012, 0.2), MAT.flat('#07060a'), 0, 0.045, 0);
    });
    if (near) oneCut(ri, rj, X(i), yy, Z(j), ry, (q) => { posts(q, ironC, LOW, h + 0.3); q.add(rbox(w + 0.7, 0.3, 0.5, 0.04), ironC, 0, h + 0.3, 0); });
    // the frame's crystal lanterns, on each post, both faces (near: standing on the low posts)
    const cr = MAT.glow('#d8f4ff', '#7ccfff', 1.6);
    for (const s of [-1, 1]) for (const f of near ? [0] : [-1, 1]) {
      const lx = s * (w / 2 + 0.18), lz = f * 0.38, y = near ? LOW + 0.4 : h * 0.78;
      k.at(X(i) + lx * cs + lz * sn, yy, Z(j) - lx * sn + lz * cs, ry, () => {
        if (!near) k.add(rbox(0.06, 0.06, 0.16, 0.01), iron, 0, y + 0.22, -f * 0.08);
        k.add(cyl(0.09, 0.07, 0.26, 6), cr, 0, y, 0); k.add(cyl(0.11, 0.11, 0.04, 6), iron, 0, y + 0.15, 0); k.add(cyl(0.08, 0.1, 0.04, 6), iron, 0, y - 0.15, 0);
      });
      const gs = glowSprite('#bfe8ff', 0.9, 0.55); gs.position.set(X(i) + lx * cs + lz * sn, yy + y, Z(j) - lx * sn + lz * cs); B.group.add(gs);
    }
    for (const f of [-1, 1]) lamps.push({ x: X(i) + f * 1.2 * sn, y: yy + h, z: Z(j) + f * 1.2 * cs, c: '#cfe8ff' });
    const c = B.col(X(i), Z(j), Math.abs(cs) * w / 2 + 0.1, Math.abs(sn) * w / 2 + 0.1, yy + h, { noStand: true });
    // what is behind them: the passage between the two halls
    k.at(X(i), yy, Z(j), ry, () => {
      if (near) {   // (away from him: the lower hall's side faces -z)
        k.at(0, 0, 0, Math.PI, () => passage2('past', 2.96, -0.28, -1.9));
        const pg = new THREE.PlaneGeometry(CELL, 3.2); k.add(pg, M.wall, 2 * CELL - 0.006, 1.6, 1.7 * CELL, -Math.PI / 2);   // (the wall beside the cells left out)
      } else {
        const [xa, xb] = spanOf(at, yy, -0.4), top = capAt(at, xb + 0.4, -1.3) - yy, t = Number.isFinite(top) && top > h + 0.3 ? top : h + 0.4, cx = (xa + xb) / 2, W = xb - xa;
        passage(cutP(), 'in', xa + 0.012, xb - 0.012, -0.26, -2.55, h, { zo: -2 * CELL });
        k.add(new THREE.BoxGeometry(W, 0.2, CELL - 0.2), M.cap, cx, h + 0.11, -(CELL + 0.2) / 2);   // (a roof between the frame and the wall behind it)
        k.add(new THREE.BoxGeometry(W + 0.06, t - h - 0.16, CELL), M.wall, cx, (t + h - 0.16) / 2, -1.5 * CELL); k.add(new THREE.BoxGeometry(W + 0.06, 0.17, CELL + 0.01), M.cap, cx, t - 0.089, -1.5 * CELL);
      }
    });
    const R2 = { g, c, open: false, at: 0, to: 0, setOpen(b) {
      this.open = !!b; this.to = b ? 1 : 0;
      const G = globalThis.game; if (!(G?.room === R && G.state === 'play') || this.at === this.to) { this.at = this.to; place(); }   // (built, or read from a save: at once)
      c.enabled = !b || this.at < 0.8; } };
    const place = () => { const e = R2.at * R2.at * (3 - 2 * R2.at); g.position.y = yy - e * (h + 0.12); g.visible = R2.at < 0.999; };
    R.updaters.push((dt) => { if (R2.at === R2.to) return; const st = (dt || 0.016) / SLIDE; R2.at = R2.to > R2.at ? Math.min(1, R2.at + st) : Math.max(0, R2.at - st); place(); c.enabled = !(R2.open && R2.at >= 0.8); });
    return R2;
  };

  // ---- the holes and stairs in the floors
  // a square shaft: its walls from the room's light down into the dark
  const shaft = (mat, hw, hd, y0, y1, c) => { const N = 4, D = [0, 0, 0]; for (let n = 0; n < N; n++) { const a = y0 + (y1 - y0) * n / N, b = y0 + (y1 - y0) * (n + 1) / N, l0 = mul(c, Math.pow(1 - n / N, 1.6)), l1 = mul(c, Math.pow(1 - (n + 1) / N, 1.6));
    k.add(quad([[-hw, b, -hd], [hw, b, -hd], [hw, a, -hd], [-hw, a, -hd]], [l1, l1, l0, l0], [0, 0, 1]), mat); k.add(quad([[-hw, b, -hd], [-hw, b, hd], [-hw, a, hd], [-hw, a, -hd]], [l1, l1, l0, l0].map((q) => mul(q, 0.8)), [1, 0, 0]), mat); }
    k.add(quad([[-hw, y1, -hd], [hw, y1, -hd], [hw, y1, hd], [-hw, y1, hd]], [D, D, D, D], [0, 1, 0]), mat); };
  // the floor made up round a shaft, in the room's own stone and tint: a slab (local x0..x1, z0..z1) at cell (ci, cj)
  const slab = (x0, x1, z0, z1, ci, cj) => { const g = new THREE.BoxGeometry(x1 - x0, 0.3, z1 - z0), n = g.attributes.position.count, c = tint ? tint(ci, cj) : [1, 1, 1], a = new Float32Array(n * 3); for (let q = 0; q < n; q++) { a[q * 3] = c[0]; a[q * 3 + 1] = c[1]; a[q * 3 + 2] = c[2]; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); k.add(g, M.floor, (x0 + x1) / 2, -0.15, (z0 + z1) / 2); };
  if (room === 'bu_well') {   // the pit he drops down: its sides fading to nothing, a kerb round it, stones broken off its edge
    const s = 1.5 * CELL, y = Y(2.5, 4.5);
    k.at(X(4.5), y, Z(4.5), 0, () => { shaft(freeP(), s - 0.012, s - 0.012, 0, -Y(2.5, 4.5) + 0.02, mul(DIM, 0.5));
      for (const [a, b, r] of [[0, -1, 0], [0, 1, 0], [-1, 0, 1], [1, 0, 1]]) for (let n = 0; n < 4; n++) { if ((n * 3 + a * 2 + b + 5) % 7 === 0) continue; const q = -0.75 + n * 0.5; k.add(rbox(r ? 0.2 : 0.62, 0.09, r ? 0.62 : 0.2, 0.03), post, a ? a * (s + 0.02) : q * s, 0.035, b ? b * (s + 0.02) : q * s, (n % 2) * 0.03); } });
  }
  if (room === 'buhall' && TDOORS) {   // the foot of the stair down: a doorway in the wall it runs into, the steps going on down
    const i = 10.0, j = 20.5, y = Y(10.5, 20.5), w = 1.7, h = 2.15, top = v(9, 20) * 0.4336 - y, s = 1.5 * CELL;
    k.at(X(i), y, Z(j), Math.PI / 2, () => { frame(k, M.post, M.wall, w, h, top, -s, s, -CELL, 0); passage(cutP(), 'down', -w / 2 - 0.02, w / 2 + 0.02, -0.02, -2.4, h, { zo: -CELL - 0.01 }); });
  }
  if (room === 'butemple' && SHAFTS2312) {   // the stair down in the snakes' court: a well in the floor, the steps going down north in it, a parapet each side
    const i = 40.5, j = 54.5, y = Y(i, j), hw = 0.78, za = 0.98, zn = -0.98, s = 1.5 * CELL, m = freeP(), N = 6, run = (za - zn) / N, rise = 0.24;
    k.at(X(i), y, Z(j), 0, () => {
      slab(-s, -hw, -s, s, i, j); slab(hw, s, -s, s, i, j); slab(-hw, hw, -s, zn, i, j); slab(-hw, hw, za, s, i, j);
      for (let n = 0; n < N; n++) { const t = n / N, z1 = za - n * run, yt = -(n + 0.5) * rise, f = mul(WARM, 0.62 * Math.pow(1 - t, 1.2)); k.add(quad([[-hw, yt, z1], [hw, yt, z1], [hw, yt, z1 - run], [-hw, yt, z1 - run]], [f, f, mul(f, 0.75), mul(f, 0.75)], [0, 1, 0]), m); }
      const lo = -(N + 1.5) * rise, D = [0, 0, 0], W = mul(WARM, 0.42);
      for (let n = 0; n < N; n++) { const z1 = za - n * run, z2 = z1 - run, c0 = mul(W, 1 - n / N * 0.8), c1 = mul(W, 1 - (n + 1) / N * 0.8); k.add(quad([[-hw + 0.012, lo, z1], [-hw + 0.012, lo, z2], [-hw + 0.012, 0, z2], [-hw + 0.012, 0, z1]], [D, D, c1, c0], [1, 0, 0]), m); }
      k.add(quad([[-hw, lo, zn + 0.012], [hw, lo, zn + 0.012], [hw, 0, zn + 0.012], [-hw, 0, zn + 0.012]], [D, D, mul(W, 0.45), mul(W, 0.45)], [0, 0, 1]), m);
      // the parapets (their colliders are the room's own, as before), a kerb at the back, the top step's edge
      for (const q of [-1, 1]) { k.add(rbox(0.25, 0.5, 2.1, 0.04), post, q * 1.05, 0.25, 0); k.add(rbox(0.33, 0.1, 2.2, 0.03), post, q * 1.05, 0.52, 0); k.add(rbox(0.3, 0.72, 0.3, 0.04), post, q * 1.05, 0.36, 1.08); k.add(rbox(0.38, 0.1, 0.38, 0.03), post, q * 1.05, 0.76, 1.08); }
      k.add(rbox(1.9, 0.36, 0.22, 0.04), post, 0, 0.18, zn - 0.13); k.add(rbox(1.7, 0.05, 0.2, 0.02), M.kerb, 0, 0.02, za + 0.08);
    });
  }
  if (room === 'butemple' && SHAFTS2312) {   // the hatch's shaft (the lid, the ladder's head: hatch2312, temple163.js)
    const i = 56.6, j = 31.2, y = Y(i, j), h = 0.54;
    k.at(X(i), y, Z(j), 0, () => { const x0 = X(56) - X(i), x1 = X(58) - X(i), z0 = Z(30) - Z(j), z1 = Z(32) - Z(j); slab(h, x1, z0, z1, i, j); slab(x0, h, z0, -h, i, j); slab(x0, h, h, z1, i, j); shaft(freeP(), h - 0.012, h - 0.012, 0, -1.8, mul(WARM, 0.5)); });
  }
  if (room === 'bu_craft' && TDOORS) {   // the cabin's opening on the ramp: a hull pier each side, a ribbed sill along the floor's edge
    const y = Y(15.5, 10.5), za = Z(8), zb = Z(13), x = X(16.5);
    for (const z of [za - 0.2, zb + 0.2]) { k.add(rbox(CELL + 0.12, 0.95, 0.4, 0.05), post, x, y + 0.475, z); k.add(rbox(CELL + 0.22, 0.1, 0.5, 0.03), MAT.plates('#3a4248', 1), x, y + 0.98, z); k.add(sphere(0.08, 8, 6), MAT.glow('#d8f4ff', '#7ccfff', 1.3), x - 0.2, y + 1.08, z); }
    for (let n = 0; n < 2; n++) k.add(rbox(0.12, 0.05, zb - za - 0.06, 0.015), MAT.plates('#3a4248', 1), X(16) - 0.1 - n * 0.2, y + 0.02, (za + zb) / 2);
  }
}

// the hatch of the Project's ladder on the east floor: opened, the ladder's head stands out of a dark shaft, a painted edge round it.
// (its lid and its state are temple163.js's)
export function hatch2312(k, x, y, z) {
  const lad = MAT.wood('pale'), g = k.pivot(x, y, z, 0), q = new Kit(g);
  for (const s of [-1, 1]) { q.add(rbox(0.07, 1.15, 0.07, 0.01), lad, s * 0.26, 0.5, -0.3); q.add(sphere(0.055, 6, 5), MAT.flat('#e8762a', 0.7), s * 0.26, 1.09, -0.3); }
  for (const h of [0.2, 0.52, 0.84]) q.add(cyl(0.025, 0.025, 0.52, 5), lad, 0, h, -0.3, 0, { rz: Math.PI / 2 });
  q.flush();
  const st = MAT.flat('#d8b040', 0.8), dk = MAT.wood('dark');
  for (const s of [-1, 1]) { k.add(rbox(1.42, 0.14, 0.13, 0.02), dk, x, y + 0.07, z + s * 0.65); k.add(rbox(0.13, 0.14, 1.42, 0.02), dk, x + s * 0.65, y + 0.07, z); for (let n = 0; n < 4; n++) { k.add(rbox(0.16, 0.012, 0.135, 0.002), st, x - 0.5 + n * 0.33, y + 0.146, z + s * 0.65); k.add(rbox(0.135, 0.012, 0.16, 0.002), st, x + s * 0.65, y + 0.146, z - 0.5 + n * 0.33); } }
  return g;
}
// the shaft's mouth over the catacombs' ladder: shut, a plank lid under its ring; open, the ladder goes on up and the light of
// the floor above falls down it (a soft glow, no flat white disc)
export function mouth2312(k, x, y, z) {
  const lid = k.pivot(x, y, z, 0), up = k.pivot(x, y, z, 0), lad = MAT.wood('pale'), ql = new Kit(lid), qu = new Kit(up);
  ql.add(cyl(0.62, 0.62, 0.07, 14), MAT.planks('dark')); for (const s of [-1, 1]) ql.add(rbox(1.1, 0.03, 0.1, 0.01), MAT.iron(), 0, 0.045, s * 0.24);
  for (const s of [-1, 1]) qu.add(rbox(0.07, 0.8, 0.07, 0.01), lad, s * 0.26, 0.35, 0);
  for (const h of [0.1, 0.44]) qu.add(cyl(0.025, 0.025, 0.52, 5), lad, 0, h, 0, 0, { rz: Math.PI / 2 });
  ql.flush(); qu.flush();
  { const s = glowSprite('#ffe2b0', 1.9, 0.5); s.position.y = 0.3; up.add(s); }
  return { set(open) { lid.visible = !open; up.visible = !!open; } };
}
