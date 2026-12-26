// DESERT-1812 D6 (docs/lba-maturity/DESERT-1812-D6.md): Temple-Park's details on the original's spots (desert1812/park.js
// holds the numbers). desert.js builds it after the temple's way in (desert1812.js, whose clearing would take what
// stands on its forecourt's edge) and before the island's batch merges:
//   - the kit's white balustrade on its terrace wall (assets/poly/desert1812kit.json balRun, balCorner, balPost) on the
//     original's lines, each set on the lower ground beside it (the terrace wall takes the step between the well's
//     square and the way), the corners and the free ends, the square's white rails standing open; the corral's
//     post-and-rail fences are not built (desertold.js);
//   - the TEMPLE PARK billboard (the kit's, lettered here) across the way from the kiosk;
//   - the red-leaf tree in the well's square (the kit's dead red tree in leaf: the corral's water tank stood there), the
//     green palm on the well's axis, the stall on its spot (our lean-to, open to the park, a counter under it);
//   - the grass beds: draped over the ground, sun-dried after twelve years of no gardener, their edges worn into the
//     trodden earth (desert.js splatFn paints the park's floor brown: parkSplatD6);
//   - an old save standing in one of these: out to the nearest free ground (R.saneSpot).
// `?desert1812=old`: none of it, and the corral as before.
import * as THREE from 'three';
import { tm, pm, bbox, cyl, cached, ctex } from '../kit.js';
import { kitMaterial } from '../kitpack.js';
import { buFront2612 } from '../butex2612.js';
import { FIX2312 } from '../desertfix2312.js';
import { textures } from '../../engine/textures.js';
import { DESERT1812KIT } from './oasisd1.js';
import { FENCES } from '../fences2412.js';
import { PARK_D6, BAL_RUNS, BAL_RY, BAL_CORNERS, BAL_POSTS, PARK_BILLBOARD, PARK_TREE, PARK_PALM, PARK_STALL, PARK_SQGATE, PARK_BEDS, PARK_FLOOR, PARK_SQUARE, PARK_CLEAR } from './park.js';

const sm = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const pts = (flat) => { const o = []; for (let i = 0; i < flat.length; i += 2) o.push([flat[i], flat[i + 1]]); return o; };
const BEDS = PARK_BEDS.map(pts), FLOOR = pts(PARK_FLOOR);
function inside(P, x, z) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, zi] = P[i], [xj, zj] = P[j]; if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) c = !c; } return c; }
function edge(P, x, z) {   // the nearest point of the outline and its distance
  let best = null, bd = Infinity;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [ax, az] = P[j], [bx, bz] = P[i], dx = bx - ax, dz = bz - az, L = dx * dx + dz * dz;
    const t = L ? Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L)) : 0, px = ax + dx * t, pz = az + dz * t, d = Math.hypot(x - px, z - pz);
    if (d < bd) { bd = d; best = [px, pz]; } }
  return { p: best, d: bd };
}
const sd = (P, x, z) => { const e = edge(P, x, z).d; return inside(P, x, z) ? -e : e; };   // (negative inside)

// desert.js placeClear: the park inside its walls, the kiosk and the billboard keep the island's rocks and shrubs out
export const parkClearD6 = (x, z, r = 0) => PARK_D6 && PARK_CLEAR.some(([x0, x1, z0, z1]) => x > x0 - r && x < x1 + r && z > z0 - r && z < z1 + r);
// desert.js splatFn: the park's floor trodden brown earth inside its walls (sand drifted along their feet), the well's
// square its sand (w: the terrain's weights: 1 sand, 3 the trodden earth)
export function parkSplatD6(x, z, w) {
  if (!PARK_D6 || x < 42 || x > 66 || z < -78 || z > -52) return;
  const s = -sd(FLOOR, x, z); if (s <= 0) return;
  const Q = PARK_SQUARE, sq = Math.min(x - Q.x0, Q.x1 - x, z - Q.z0, Q.z1 - z);
  const k = sm(0.2, 1.6, s) * (1 - sm(-0.6, 0.6, sq)) * (0.82 + 0.18 * Math.sin(x * 0.9 + z * 0.4) * Math.sin(z * 0.7 - x * 0.3));
  if (k <= 0) return;
  w[3] = Math.max(w[3], 1.5 * k); w[1] *= 1 - 0.75 * k;
}

// the beds' ground cover: a 0.25 m grid over each outline (fine enough to follow the 1 m ground within a centimetre), its cells with a corner in, the vertices outside it put on it;
// laid 1.2 cm over the ground (the polygon offset draws it over); the colour (times the grass tile) sun-dried olive, worn to the earth's brown at the edge
function bedsGeometry(H) {
  const S = 0.25, pos = [], uv = [], colr = [], idx = [];
  const inner = new THREE.Color('#d6c48a'), dry = new THREE.Color('#c8a86c'), worn = new THREE.Color('#9a7a52'), c = new THREE.Color();
  for (const P of BEDS) {
    const xs = P.map((p) => p[0]), zs = P.map((p) => p[1]);
    const x0 = Math.min(...xs) - S, z0 = Math.min(...zs) - S, nx = Math.ceil((Math.max(...xs) + S - x0) / S) + 1, nz = Math.ceil((Math.max(...zs) + S - z0) / S) + 1;
    const vid = new Int32Array(nx * nz).fill(-1);
    const vert = (i, j) => {
      const k = j * nx + i; if (vid[k] >= 0) return vid[k];
      let x = x0 + i * S, z = z0 + j * S;
      if (!inside(P, x, z)) [x, z] = edge(P, x, z).p;
      const d = -sd(P, x, z), t = sm(0, 0.9, d), n = 0.5 + 0.5 * Math.sin(x * 1.7 + z * 0.9) * Math.sin(z * 1.3 - x * 0.6);
      c.copy(worn).lerp(dry, t).lerp(inner, t * (0.35 + 0.65 * n));
      vid[k] = pos.length / 3; pos.push(x, H(x, z) + 0.012, z); uv.push(x / 4, z / 4); colr.push(c.r, c.g, c.b);
      return vid[k];
    };
    for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) {
      if (![[0.5, 0.5], [0, 0], [1, 0], [0, 1], [1, 1]].some(([u, v]) => inside(P, x0 + (i + u) * S, z0 + (j + v) * S))) continue;   // (a cell any of whose corners is in: its outside corners go onto the outline, so the edge follows it)
      const a = vert(i, j), b = vert(i + 1, j), d = vert(i, j + 1), e = vert(i + 1, j + 1);
      idx.push(a, d, b, b, d, e);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(colr, 3));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

// the billboard's face: the park's name and the temple's front in the gate board's colours, sun-bleached
const billboardTex = () => ctex('d6-billboard', 640, 384, (x, W, H) => {
  x.fillStyle = '#6e3c2c'; x.fillRect(0, 0, W, H);
  x.fillStyle = 'rgba(240,226,200,0.16)'; for (let k = 0; k < 70; k++) x.fillRect((k * 131) % W, (k * 47) % H, 10 + (k % 6) * 6, 2);   // (bleached streaks)
  x.strokeStyle = 'rgba(244,226,176,0.7)'; x.lineWidth = 6; x.strokeRect(10, 10, W - 20, H - 20);
  // the temple's front: the stair, the columns, the pylons, the sun over the door (the park's head as it stands)
  const cx = W / 2, by = 236; x.fillStyle = 'rgba(244,226,176,0.9)';
  x.fillRect(cx - 120, by - 18, 240, 18);                                              // the terrace
  for (let s = 0; s < 4; s++) x.fillRect(cx - 70 + s * 6, by + s * 6, 140 - s * 12, 6); // the stair
  for (const dx of [-54, -22, 22, 54]) x.fillRect(cx + dx - 6, by - 92, 12, 74);       // the columns
  x.fillRect(cx - 74, by - 106, 148, 14);                                              // the architrave
  for (const s of [-1, 1]) x.fillRect(cx + s * 100 - 18, by - 122, 36, 104);           // the pylons
  x.beginPath(); x.arc(cx, by - 116, 14, 0, Math.PI * 2); x.fill();                    // the sun
  x.fillStyle = '#6e3c2c'; x.fillRect(cx - 12, by - 64, 24, 46);                       // the door's dark
  x.fillStyle = '#f4e2b0'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.font = 'bold 76px sans-serif'; x.fillText('TEMPLE PARK', cx, 62);
  x.font = 'bold 30px sans-serif'; x.globalAlpha = 0.85; x.fillText('TEMPLE OF BÙ  ·  TOURS EVERY HOUR', cx, 318); x.globalAlpha = 1;
  x.fillStyle = 'rgba(232,214,180,0.35)'; x.beginPath(); x.moveTo(W - 10, H - 10); x.lineTo(W - 120, H - 10); x.lineTo(W - 10, H - 70); x.fill();   // (a corner the sun has eaten)
}, false);

// C: { R, B, col, H, W, group, physics, ox, oz, palm } (desert.js's, before B.build)
export function buildParkD6(C) {
  if (!PARK_D6) return null;
  const { R, B, col, H, W, group, physics, ox, oz, palm } = C;
  const out = (R.parkD6 = { pieces: [], cols: [], kit: false, cut: BAL_RUNS.filter((r) => r[4]).map(([id, x, z, , why]) => ({ id, x, z, why })) });
  const D = DESERT1812KIT.data(), T26 = buFront2612(group, 'railings');   // (TEX-2612: ?tex2612=old)
  // a kit piece at (x, y, z) turned ry, scaled s, its box colliders with it (the kit's frame: +z its front; three.js's turn)
  const place = (name, x, y, z, ry, s = 1) => {
    const E = D?.pieces?.[name]; if (!E) return null;
    const cs = Math.cos(ry), sn = Math.sin(ry);
    for (const kind of Object.keys(E.slots)) if (!(name.startsWith('bal') && T26?.add(kind, DESERT1812KIT.geometry(name, kind), x, y, z, 0, ry, 0, s, s, s))) B.add(DESERT1812KIT.geometry(name, kind), kitMaterial(kind), x, y, z, 0, ry, 0, s, s, s);
    for (const k of E.colliders) out.cols.push(col({ type: 'box', x: x + (k.x * cs + k.z * sn) * s, z: z + (-k.x * sn + k.z * cs) * s, hw: Math.abs(k.w) / 2 * s, hd: Math.abs(k.d) / 2 * s, rot: ry + (k.ry || 0), top: y + (k.y + k.h) * s, bottom: y + k.y * s, ...(k.noStand ? { noStand: true } : {}) }));
    out.pieces.push({ name, ...W(x, z), y, ry });
    return E;
  };
  // the lowest ground under a footprint (a run: along its length and a hand either side): the piece never in the air
  const foot = (x, z, ry, hl, hd, f) => { const cs = Math.cos(ry), sn = Math.sin(ry); let g = f === Math.min ? Infinity : -Infinity;
    for (let u = -hl; u <= hl + 1e-6; u += hl / 4) for (const v of [-hd, 0, hd]) g = f(g, H(x + u * cs + v * sn, z - u * sn + v * cs));
    return g; };
  const low = (x, z, ry, hl, hd) => foot(x, z, ry, hl, hd, Math.min);

  // ---------------------------------------------------------------- 1 the balustrade, its corners and its free ends
  // (rise: the highest ground beside a run over its foot: the terrace wall's 0.9 m takes it; more would bury the balusters)
  out.runs = [];
  for (const [id, x, z, along, cut] of BAL_RUNS) {
    if (cut) continue;
    const ry = BAL_RY[along], g = low(x, z, ry, 1.62, 0.5);
    if (place('balRun', x, g - 0.04, z, ry)) out.runs.push({ id, ...W(x, z), y: g - 0.04, ry, rise: +(foot(x, z, ry, 1.62, 0.5, Math.max) - g).toFixed(2) });
  }
  // (FENCES-2412: where the ground steps a run down from the one before it, a post between the two: their rails broke in the air)
  out.steps = [];
  if (FENCES) for (const a of out.runs) for (const b of out.runs) {
    if (a === b || a.ry !== b.ry || a.y < b.y + 0.07) continue;
    const ends = (r) => [-1.62, 1.62].map((u) => [r.x + Math.cos(r.ry) * u, r.z - Math.sin(r.ry) * u]);
    for (const p of ends(a)) for (const q of ends(b)) {
      if (Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.3) continue;
      const x = (p[0] + q[0]) / 2 - ox, z = (p[1] + q[1]) / 2 - oz;
      if ([...BAL_CORNERS, ...BAL_POSTS].some(([cx, cz]) => Math.hypot(cx - x, cz - z) < 0.9)) continue;
      place('balPost', x, b.y, z, BAL_RY.x); out.steps.push({ ...W(x, z), dy: +(a.y - b.y).toFixed(2) });
    }
  }
  for (const [x, z] of BAL_CORNERS) place('balCorner', x, low(x, z, BAL_RY.x, 0.36, 0.36) - 0.04, z, BAL_RY.x);
  for (const [x, z] of BAL_POSTS) place('balPost', x, low(x, z, BAL_RY.x, 0.4, 0.4) - 0.04, z, BAL_RY.x);
  // the white rails of the well's square, open: the hinge post on the spot's west end, the leaf back along the west wall
  // (FENCES-2412: the leaf stood sunk in the slope against the wall, a stray length of rail: the way in has a post at each side)
  if (FENCES) { const x = PARK_SQGATE.x - 0.2, z = PARK_SQGATE.z, g = low(x, z, BAL_RY.x, 0.4, 0.4) - 0.04; if (place('balPost', x, g, z, BAL_RY.x)) out.sqGate = { ...W(x, z), y: g }; }
  else { const { x, z, len } = PARK_SQGATE, g = low(x, z - len / 2, 0, 0.1, len / 2) - 0.02, W8 = tm('plaster', { color: '#ece6d8' }), h = 1.12;
    B.add(bbox(0.2, h + 0.22, 0.2, 0.03, 1), W8, x, g + (h + 0.22) / 2, z);
    B.add(bbox(0.2, 0.1, 0.2, 0.03, 1), W8, x, g + h + 0.27, z);
    for (const y of [h - 0.05, 0.32]) B.add(bbox(0.07, 0.09, len, 0.02, 1), W8, x + 0.12, g + y, z + len / 2 + 0.1);
    for (let k = 0; k <= 7; k++) B.add(bbox(0.05, h - 0.3, 0.05, 0, 1), W8, x + 0.12, g + 0.2 + (h - 0.3) / 2, z + 0.25 + (k * (len - 0.2)) / 7);
    out.cols.push(col({ type: 'box', x: x + 0.06, z: z + len / 2, hw: 0.14, hd: len / 2 + 0.1, top: g + h + 0.3, noStand: true, seeThrough: true }));
    out.sqGate = { ...W(x, z), y: g }; }
  T26?.build(); out.kit = out.runs.length > 0;
  if (!out.kit) console.warn('parkd6: the kit did not come; no balustrade, billboard nor tree (the corral\'s fences are not built either)');

  // ---------------------------------------------------------------- 2 the billboard across the way from the kiosk
  { const { x, z, ry } = PARK_BILLBOARD, cs = Math.cos(ry), sn = Math.sin(ry);
    const g = Math.min(H(x - 1.35 * cs, z + 1.35 * sn), H(x + 1.35 * cs, z - 1.35 * sn)) - 0.05;   // (under its two posts)
    const E = place('billboard', x, g, z, ry);
    const f = E?.spots?.face;
    if (f) { const fx = x + f.p[0] * cs + (f.p[2] + 0.012) * sn, fz = z - f.p[0] * sn + (f.p[2] + 0.012) * cs;
      B.add(cached('d6-bb-face', () => new THREE.PlaneGeometry(f.w, f.h)), new THREE.MeshStandardMaterial({ map: billboardTex(), roughness: 0.9 }), fx, g + f.p[1], fz, 0, ry, 0);
      if (FIX2312('billboard')) { const bx = x + f.p[0] * cs + (f.p[2] - 0.035) * sn, bz = z - f.p[0] * sn + (f.p[2] - 0.035) * cs; B.add(bbox(f.w, f.h, 0.05, 0.01, 2.2), tm('planks', { color: '#c8a070' }), bx, g + f.p[1], bz, 0, ry, 0); }   // (DESERTFIX-2312)
      out.billboard = { ...W(x, z), y: g, face: W(fx, fz) }; } }

  // ---------------------------------------------------------------- 3 the red-leaf tree, the palm, the stall
  { const { x, z, s, ry } = PARK_TREE, g = low(x, z, 0, 0.25, 0.25) - 0.05;
    const E = place('deadRedTree', x, g, z, ry, s);
    // its leaves: red tufts on its highest twigs (the kit's tree is bare; the original's is in leaf)
    const geo = E && DESERT1812KIT.geometry('deadRedTree', 'wood'), P = geo?.attributes?.position;
    if (P) { const tips = []; for (let i = 0; i < P.count; i++) { const vy = P.getY(i); if (vy > 2.0) tips.push([P.getX(i), vy, P.getZ(i)]); }
      tips.sort((a, b) => (b[1] + 0.6 * Math.hypot(b[0], b[2])) - (a[1] + 0.6 * Math.hypot(a[0], a[2])));
      const pick = []; for (const t of tips) if (pick.every((q) => Math.hypot(q[0] - t[0], q[1] - t[1], q[2] - t[2]) > 0.3)) { pick.push(t); if (pick.length >= 16) break; }
      // (small flat tufts, two leaves each, in three reds: a sparse crown the stair still shows through)
      const cs = Math.cos(ry), sn = Math.sin(ry), leafG = cached('d6-leaf', () => new THREE.IcosahedronGeometry(1, 0)), L = [pm('#a8402e', 0.8, { flatShading: true }), pm('#c2553a', 0.8, { flatShading: true }), pm('#8e3426', 0.8, { flatShading: true })];
      pick.forEach(([lx, ly, lz], k) => { const r = (0.15 + (k % 3) * 0.035) * s, px = x + (lx * cs + lz * sn) * s, py = g + ly * s + 0.04, pz = z + (-lx * sn + lz * cs) * s;
        B.add(leafG, L[k % 3], px, py, pz, 0.3 * k, k * 1.1, 0.2, r * 1.3, r * 0.6, r * 1.1);
        B.add(leafG, L[(k + 1) % 3], px + Math.cos(k * 2.3) * r * 0.9, py - r * 0.4, pz + Math.sin(k * 2.3) * r * 0.9, 0.5, k * 0.7, 0.4, r, r * 0.55, r * 0.9); });
      out.leaves = pick.length; }
    out.tree = { ...W(x, z), y: g }; }
  if (palm) { const { x, z, s, ry } = PARK_PALM; palm(x, z, s, ry); out.palm = W(x, z); }
  { const { x, z } = PARK_STALL, g = low(x, z, 0, 1.4, 2.0), M = { post: tm('wood', { color: '#6a4528' }), plank: tm('planks', { color: '#d8b080' }), wall: tm('plaster', { color: '#e6b07e' }), top: tm('planks', { color: '#b88a5a' }) };
    for (const [dx, dz] of [[-1.0, -1.7], [-1.0, 1.7], [1.0, -1.7], [1.0, 1.7]]) B.add(cyl(0.08, 0.09, 2.4, 6), M.post, x + dx, g + 1.2, z + dz);
    B.add(bbox(2.6, 0.1, 4.1, 0, 1), M.plank, x, g + 2.42, z, 0, 0, 0.12);   // (the roof, falling to the open west side)
    B.add(bbox(0.25, 2.3, 4.3, 0.05, 2.2), M.wall, x + 1.15, g + 1.15, z);   // (the back wall against the park's east wall)
    B.add(bbox(0.55, 0.92, 3.0, 0.03, 1), M.top, x - 0.55, g + 0.46, z);     // (the counter, under the roof's front)
    B.add(bbox(0.7, 0.06, 3.2, 0.02, 1), M.plank, x - 0.55, g + 0.95, z);
    out.cols.push(col({ type: 'box', x: x + 1.15, z, hw: 0.15, hd: 2.15, top: g + 2.3, noStand: true, seeThrough: true }));
    out.cols.push(col({ type: 'box', x: x - 0.55, z, hw: 0.35, hd: 1.6, top: g + 0.98, noStand: true, seeThrough: true }));
    out.stall = { ...W(x, z), y: g }; }

  // ---------------------------------------------------------------- 4 the grass beds
  { const map = textures().grass, mat = new THREE.MeshStandardMaterial({ map, vertexColors: true, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
    const m = new THREE.Mesh(bedsGeometry(H), mat); m.name = 'park d6 beds'; m.receiveShadow = true; m.castShadow = false; group.add(m);
    out.beds = BEDS.length; }

  // ---------------------------------------------------------------- 5 an old save standing in one of these
  const inSolid = (lx, lz, m) => out.cols.some((c) => { const dx = lx + ox - c.x, dz = lz + oz - c.z, cs = Math.cos(c.rot || 0), sn = Math.sin(c.rot || 0);
    return c.type === 'box' && Math.abs(dx * cs - dz * sn) < c.hw + m && Math.abs(dx * sn + dz * cs) < c.hd + m; });
  const free = (lx, lz) => !inSolid(lx, lz, 0.55) && !physics.blockedAt(lx + ox, lz + oz, H(lx, lz), 0.45);
  out.saneSpot = (at) => {
    const lx = at.x - ox, lz = at.z - oz;
    if (lx < 40 || lx > 68 || lz < -80 || lz > -38 || !inSolid(lx, lz, 0.45)) return null;
    for (let r = 0.6; r <= 6; r += 0.3) for (let k = 0; k < 24; k++) { const a = (k / 24) * Math.PI * 2, x = lx + Math.cos(a) * r, z = lz + Math.sin(a) * r; if (free(x, z)) return { ...W(x, z), a: at.a }; }
    return null;
  };
  { const s0 = R.saneSpot; R.saneSpot = (at) => out.saneSpot(at) || (s0 ? s0(at) : null); }
  return out;
}
