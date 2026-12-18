// STAIR-1812 (the owner, 18.12, on Mosquibee's flight down from a HONEY cell: "the stairs' texture looks like a
// cacophony, very messy to the eye and ugly"). A door's flight (zislands.js doorStair: BUILD-169's two Mosquibee
// flights with their cheeks, KNARTAS-LEDGE's ledge flight) was drawn as one bevelled brick per step and per cheek block,
// each with the small dressed-stone texture at full repeat on its own local UVs: a pile of tiny bricks whose courses
// never lined up, a saw-tooth cheek top, a stepped underside, and a colour darker than the island's pale cells.
// Drawn here instead as one built stair, in the island's own paving stone (its `concrete`, as the stairs' calm copy,
// textures.js stepMat: no new texture), warmed to the HONEY cells' sandstone by the material and vertex colours
// (Knartas's ledge flight: the quay paving's pale grey):
//   - each tread one plain dressed slab with a 3 cm nosing and a shadow line under it, worn lighter down its middle,
//     its ends and the riser under it a little darker; each slab its own patch of the map, no joint across it;
//   - a solid cheek wall on each open side (where MOSQCHEEK-1712 stands) with a straight coping along the flight's
//     pitch through the nosings 0.35 m up (never under the cheek's collider tops), overhanging 3 cm each side;
//   - the underside one straight line from step to step (no teeth where the flight stands over a drop);
//   - faces darken softly toward the ground (twelve years of dust and rain splash); the foot and the cheeks run into
//     the ground, the top meets the landing at the door's sill as before.
// UVs are set here in metres (one repeat per 2.6 m, the paving's scale), so nothing later has to refit them.
// Only the drawing changes: the colliders (DOORSTAIR-1712 treads, MOSQCHEEK-1712 cheek blocks), the treads' heights,
// the door and the front are zislands.js's as before. One merged piece per island cell (the island's batch), one
// material. ?stair1812=old: today's bricks exactly.
import * as THREE from 'three';
import { tm } from './kit.js';
import { stepMat } from '../engine/textures.js';

export const STAIR1812 = typeof location === 'undefined' || !/[?&]stair1812=old\b/.test(location.search);

const T = 2.6;                       // metres per repeat (kit.js TILE.concrete)
const NOSE = 0.03, SLAB = 0.05;      // the tread's nosing and the slab's thickness over the riser
const CW = 0.2, CUP = 0.35, CT = 0.07, CO = 0.03;   // cheek: thickness (as its colliders), height over the nosing line, coping depth and overhang
const GRIME = 0.45;                  // height over the ground the soft darkening fades out at
const hex = (h) => new THREE.Color(h);   // (linear, as a colour attribute is read)
const COL0 = {
  treadEdge: hex('#e2d1b2'), treadMid: hex('#f4eadb'), nose: hex('#ece0c8'), under: hex('#8e7c62'),
  riser: hex('#c9b595'), side: hex('#d6c4a4'), cheek: hex('#dac8a6'), cope: hex('#f2e8d4'), copeSide: hex('#e0d0b2'),
  grime: hex('#9a866a'),
};
// (an island's own stone: Mosquibee's HONEY sandstone above; elsewhere each tone moved to the hue of the island's bare
//  stone, zislands.js BARE: Knartas's quay grey, Otringal's pale lavender-grey; its lightness kept)
// (STAIR-1812b: shade, the tones' lightness times it (linear): a stair among darker masonry than the isles' pale cells,
//  Ballastra's quays, the desert's bricks, the Hamalayi's rock, would stand out of it as a pale slab)
const PAL = new Map();
const palette = (stone, shade = 1) => {
  if (!stone && shade === 1) return COL0;
  const key = (stone || '') + '/' + shade;
  if (!PAL.has(key)) {
    const h = stone ? hex(stone) : null, Lh = h ? h.r * 0.2126 + h.g * 0.7152 + h.b * 0.0722 : 1;
    PAL.set(key, Object.fromEntries(Object.entries(COL0).map(([k, c]) => { const L = c.r * 0.2126 + c.g * 0.7152 + c.b * 0.0722, q = h ? h.clone().multiplyScalar(L / Lh) : c.clone(); q.multiplyScalar(shade); return [k, new THREE.Color(Math.min(1, q.r), Math.min(1, q.g), Math.min(1, q.b))]; })));
  }
  return PAL.get(key);
};
const hash = (k, s) => { const x = Math.sin(k * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
export const STAIRS1812 = [];   // (each flight drawn: its door's point, outward direction, landing and foot heights, steps; for tests and pictures)
// (the paving's grey #a9a39a lifted to the cells' plaster, #f2e8d2: the map's ratio, linear)
export const stairMat1812 = () => { const m = tm('concrete', { color: '#ffffff', rough: 0.92, vc: true, s1812: 1 }); m.color.setRGB(2.24, 2.2, 1.99); return stepMat(m); };
// (an offset in [0.01, 1 - span/T - 0.01]: the map's joint, at its edge, falls outside a face that span long)
const fit = (span, r, t = T) => 0.01 + Math.max(0, 1 - span / t - 0.02) * r;

// pieces: [{ k, va, vb, top, bot, ul, ur, skip }] from the head down (v out from the head, u across; k 0 the head's piece:
// with `landing` the door's landing, drawn without cheeks; skip: a step under the ground, not drawn); at(v, u) → [x, z];
// ground(v, u) → y; dir [tx, tz]; cheek: cheeks drawn, cw thick (their inner face on the treads' edge), their coping cup
// over the nosing line (at least their colliders' tops); stone: the island's bare stone (none: Mosquibee's sandstone);
// shade: the tones' lightness times it (STAIR-1812b);
// origin: the island's place in the world, or world(x, z) → [x, z] from B's frame (for STAIRS1812 only)
export function stair1812(B, { at, ground, dir: [tx, tz], pieces, cheek, seed = 0, origin = [0, 0], world = null, island = '', stone = null, shade = 1, landing = true, cw = CW, cup = CUP }) {
  const COL = palette(stone, shade);
  if (!pieces.length) return null;
  const pos = [], nor = [], uv = [], col = [];
  const lx = -tz, lz = tx;
  const W = ([v, u, y]) => { const [x, z] = at(v, u); return [x, y, z]; };
  const AX = { up: [0, 1, 0], down: [0, -1, 0], out: [tx, 0, tz], in: [-tx, 0, -tz], right: [lx, 0, lz], left: [-lx, 0, -lz] };
  // the soft darkening toward the ground: a colour at local point p
  const worn = (c, p) => { const h = p[2] - ground(p[0], p[1]); const t = Math.min(1, Math.max(0, h / GRIME)); return c.clone().lerp(COL.grime, (1 - t) * (1 - t) * 0.55); };
  // a quad from four local corners [v, u, y] in order round it; hint: the side it faces; uvf(p) → [U, V]; cf(p) → colour
  const quad = (cs, hint, uvf, cf) => {
    let P = cs.map(W);
    const e1 = [P[1][0] - P[0][0], P[1][1] - P[0][1], P[1][2] - P[0][2]], e2 = [P[2][0] - P[0][0], P[2][1] - P[0][1], P[2][2] - P[0][2]];
    let n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
    const h = AX[hint];
    if (n[0] * h[0] + n[1] * h[1] + n[2] * h[2] < 0) { cs = [cs[0], cs[3], cs[2], cs[1]]; P = [P[0], P[3], P[2], P[1]]; n = n.map((q) => -q); }
    const L = Math.hypot(...n); if (L < 1e-9) return;
    n = n.map((q) => q / L);
    for (const i of [0, 1, 2, 0, 2, 3]) {
      pos.push(...P[i]); nor.push(...n);
      const [a, b] = uvf(cs[i]); uv.push(a, b);
      const c = cf(cs[i]); col.push(c.r, c.g, c.b);
    }
  };
  // UVs in metres from a face's own corner (u0, v0, y0), shifted by (oU, oV) inside one repeat
  const uvTop = (u0, v0, oU, oV, tu = T) => (p) => [(p[1] - u0) / tu + oU, (p[0] - v0) / T + oV];
  const uvV = (u0, y0, oU, oV, tu = T) => (p) => [(p[1] - u0) / tu + oU, (p[2] - y0) / T + oV];   // (a face across the flight: riser, end)
  const uvU = (v0, y0, oU, oV) => (p) => [(p[0] - v0) / T + oU, (p[2] - y0) / T + oV];   // (a face along it: side, cheek)
  // a vertical face along u = const from va to vb, bottom ba..bb, top ta..tb, split where the ground's darkening ends
  const along = (u, va, vb, ba, bb, ta, tb, hint, c, f) => {
    const ga = Math.min(ta, Math.max(ba, ground(va, u) + GRIME)), gb = Math.min(tb, Math.max(bb, ground(vb, u) + GRIME));
    const cf = (p) => worn(c, p);
    if (ga > ba + 0.01 || gb > bb + 0.01) quad([[va, u, ba], [vb, u, bb], [vb, u, gb], [va, u, ga]], hint, f, cf);
    quad([[va, u, ga], [vb, u, gb], [vb, u, tb], [va, u, ta]], hint, f, cf);
  };
  const across = (v, ua, ub, ba, bb, ta, tb, hint, c, f) => {
    const ga = Math.min(ta, Math.max(ba, ground(v, ua) + GRIME)), gb = Math.min(tb, Math.max(bb, ground(v, ub) + GRIME));
    const cf = (p) => worn(c, p);
    if (ga > ba + 0.01 || gb > bb + 0.01) quad([[v, ua, ba], [v, ub, bb], [v, ub, gb], [v, ua, ga]], hint, f, cf);
    quad([[v, ua, ga], [v, ub, gb], [v, ub, tb], [v, ua, ta]], hint, f, cf);
  };

  const steps = pieces.slice().sort((a, b) => a.k - b.k);
  const cheeks = cheek ? steps.filter((p) => !landing || p.k > 0) : [];
  // the underside: one line through the pieces' bottoms (the lower of two at each joint), no teeth
  const bl = [[steps[0].va, steps[0].bot]];
  for (let i = 0; i < steps.length; i++) bl.push([steps[i].vb + (i === steps.length - 1 ? NOSE : 0), Math.min(steps[i].bot, steps[i + 1]?.bot ?? Infinity)]);
  const bot = (v) => { for (let i = 1; i < bl.length; i++) if (v <= bl[i][0] + 1e-6) { const [a, ya] = bl[i - 1], [b, yb] = bl[i]; return b > a ? ya + (yb - ya) * Math.min(1, Math.max(0, (v - a) / (b - a))) : yb; } return bl[bl.length - 1][1]; };
  const vS0 = steps[0].va, yLo = Math.min(...steps.map((p) => p.bot));
  for (let i = 0; i < steps.length; i++) {
    const p = steps[i], nx = steps[i + 1], r1 = hash(p.k + seed, 1), r2 = hash(p.k + seed, 3), r3 = hash(p.k + seed, 5);
    const cut = cheek && (!landing || p.k > 0);   // (its sides in the cheeks)
    if (p.skip) continue;
    const ua = cut ? p.ul - 0.05 : p.ul, ub = cut ? p.ur + 0.05 : p.ur, vn = p.vb + NOSE, y = p.top, w = ub - ua;
    // the tread: worn lighter down its middle and at its nosing, darker at its ends
    const e = Math.min(0.35, w / 4), us = [ua, ua + e, ub - e, ub], vs = [p.va, p.va + (vn - p.va) * 0.55, vn];
    const tone = 0.96 + hash(p.k + seed, 2) * 0.06;
    const tc = (pt) => {
      const mid = pt[1] > ua + 1e-3 && pt[1] < ub - 1e-3 ? 1 : 0, front = pt[0] > p.va + 1e-3 ? 1 : 0;
      return COL.treadEdge.clone().lerp(COL.treadMid, mid * (p.k ? 0.9 : 0.6) + front * 0.15).multiplyScalar(tone);
    };
    // (a tread wider than one repeat, Otringal's 3.2 m: the map stretched across it a little, so no joint runs down the flight)
    const tu = Math.max(T, (w + 0.02) / 0.97);
    const top = uvTop(ua, p.va, fit(w, r1, tu), fit(vn - p.va, r2), tu);
    for (let a = 0; a < 3; a++) for (let b = 0; b < 2; b++) quad([[vs[b], us[a], y], [vs[b + 1], us[a], y], [vs[b + 1], us[a + 1], y], [vs[b], us[a + 1], y]], 'up', top, tc);
    // the nosing's front and the shadow line under it
    quad([[vn, ua, y - SLAB], [vn, ub, y - SLAB], [vn, ub, y], [vn, ua, y]], 'out', uvV(ua, y - SLAB, fit(w, r1, tu), fit(SLAB, r3), tu), () => COL.nose.clone().multiplyScalar(tone));
    quad([[p.vb, ua, y - SLAB], [vn, ua, y - SLAB], [vn, ub, y - SLAB], [p.vb, ub, y - SLAB]], 'down', top, () => COL.under);
    // the riser under it, down to the next tread (or into the ground at the foot)
    const yb = nx ? nx.top - 0.02 : bot(p.vb);
    across(p.vb, ua, ub, yb, yb, y - SLAB, y - SLAB, 'out', COL.riser, uvV(ua, yb, fit(w, r3, tu), fit(y - SLAB - yb, r1), tu));
    // its sides where no cheek covers them (the landing; a flight without cheeks): one face from the landing down
    if (!cut) {
      for (const [u, h] of [[p.ul, 'left'], [p.ur, 'right']]) {
        const f = uvU(vS0, yLo, 0.3, 0.05);
        along(u, p.va, p.vb, bot(p.va), bot(p.vb), y, y, h, COL.side, f);
        quad([[p.vb, u, y - SLAB], [vn, u, y - SLAB], [vn, u, y], [p.vb, u, y]], h, f, () => COL.nose);
        if (!nx) along(u, p.vb, vn, bot(p.vb), bot(vn), y - SLAB, y - SLAB, h, COL.side, f);   // (under the foot's nosing)
      }
    }
    if (landing && p.k === 0) across(p.va, p.ul, p.ur, bot(p.va), bot(p.va), y, y, 'in', COL.side, uvV(p.ul, yLo, 0.2, 0.05));   // (the landing's back, at the sill)
  }
  // the cheeks: one wall each side, from the landing's edge to the foot, its coping along the nosing line
  if (cheeks.length) {
    // (the nosing line: through each piece's nosing, straight on as its end pieces run beyond them)
    const ns = steps.map((p) => [p.vb, p.top]).sort((a, b) => a[0] - b[0]);
    const nl = (v) => { if (ns.length < 2) return ns[0][1]; let i = 1; while (i < ns.length - 1 && v > ns[i][0]) i++; const [a, ya] = ns[i - 1], [b, yb] = ns[i]; return ya + (yb - ya) * (v - a) / (b - a); };
    const H = (v) => nl(v) + cup;
    const s1 = cheeks[0], vS = s1.va, last = cheeks[cheeks.length - 1], vE = last.vb + 0.02;
    const brk = [vS, ...ns.map(([v]) => v).filter((v) => v > vS + 1e-3 && v < vE - 1e-3), vE];   // (the coping's pieces: one plane where the pitch holds)
    for (const side of ['left', 'right']) {
      const inner = (p) => (side === 'left' ? p.ul : p.ur), sg = side === 'left' ? -1 : 1, toward = side === 'left' ? 'right' : 'left', CW = cw;
      const fo = uvU(vS, yLo, side === 'left' ? 0.13 : 0.61, 0.04), fi = uvU(vS, yLo, side === 'left' ? 0.47 : 0.29, 0.04);
      for (let i = 0; i < cheeks.length; i++) {
        const p = cheeks[i], va = p.va, vb = i === cheeks.length - 1 ? vE : p.vb, ui = inner(p), uo = ui + sg * CW;
        along(uo, va, vb, bot(va), bot(vb), H(va) - CT, H(vb) - CT, side, COL.cheek, fo);
        along(ui, va, vb, bot(va), bot(vb), H(va) - CT, H(vb) - CT, toward, COL.cheek, fi);
      }
      // the ends of the wall under the coping
      const uiS = inner(s1), uiE = inner(last), e0 = Math.min(uiS, uiS + sg * CW), e1 = Math.max(uiS, uiS + sg * CW), f0 = Math.min(uiE, uiE + sg * CW), f1 = Math.max(uiE, uiE + sg * CW);
      across(vS, e0, e1, bot(vS), bot(vS), H(vS) - CT, H(vS) - CT, 'in', COL.cheek, uvV(e0, yLo, 0.2, 0.04));
      across(vE, f0, f1, bot(vE), bot(vE), H(vE) - CT, H(vE) - CT, 'out', COL.cheek, uvV(f0, yLo, 0.4, 0.04));
      // the coping: sloped stones along the whole wall (straight where the pitch is: every door flight and isle flight but
      // a hugging one), lighter; its UVs along its length in metres
      const ci = uiS - sg * CO, co = uiS + sg * (CW + CO), ca = Math.min(ci, co), cb = Math.max(ci, co);
      const arc = [0]; for (let j = 1; j < brk.length; j++) arc.push(arc[j - 1] + Math.hypot(brk[j] - brk[j - 1], H(brk[j]) - H(brk[j - 1])));
      for (let j = 1; j < brk.length; j++) {
        const a0 = brk[j - 1], a1 = brk[j], L0 = arc[j - 1], k = (arc[j] - L0) / Math.max(1e-6, a1 - a0);
        const copeUV = (p) => [(p[1] - ca) / T + 0.3, (L0 + (p[0] - a0) * k) / T + 0.02];
        quad([[a0, ca, H(a0)], [a1, ca, H(a1)], [a1, cb, H(a1)], [a0, cb, H(a0)]], 'up', copeUV, () => COL.cope);
        const cs = (p) => [(L0 + (p[0] - a0) * k) / T + 0.02, (p[2] - H(p[0]) + CT) / T + 0.4];
        for (const [u, h] of [[ca, 'left'], [cb, 'right']]) quad([[a0, u, H(a0) - CT], [a1, u, H(a1) - CT], [a1, u, H(a1)], [a0, u, H(a0)]], h, cs, () => COL.copeSide);
        for (const [q, r] of [[ca, ca + CO], [cb - CO, cb]]) quad([[a0, q, H(a0) - CT], [a1, q, H(a1) - CT], [a1, r, H(a1) - CT], [a0, r, H(a0) - CT]], 'down', copeUV, () => COL.under);
      }
      for (const [v, h] of [[vS, 'in'], [vE, 'out']]) quad([[v, ca, H(v) - CT], [v, cb, H(v) - CT], [v, cb, H(v)], [v, ca, H(v)]], h, uvV(ca, H(v) - CT, 0.3, 0.4), () => COL.copeSide);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.userData.stair1812 = true; g.userData.keepUV = true;   // (STAIR-1812b: a room's Kit keeps these UVs, props.js mergeEntries)
  { const W2 = (v) => { const [x, z] = at(v, 0); return world ? world(x, z) : [x + origin[0], z + origin[1]]; }, len = steps[steps.length - 1].vb, [wx, wz] = W2(0), [fx, fz] = W2(len); STAIRS1812.push({ x: wx, z: wz, dir: [tx, tz], top: steps[0].top, foot: steps[steps.length - 1].top, n: steps.length - 1, cheek: !!cheeks.length, landing, island, verts: pos.length / 3, fx, fz, len }); }   // (fx, fz: the foot's end in the world, STAIR-1812b's pictures)
  g.computeBoundingBox();   // (placed at its middle: an island merged per cell, zislands.js CellBatch, files it by that)
  const c = g.boundingBox.getCenter(new THREE.Vector3());
  g.translate(-c.x, 0, -c.z);
  B.add(g, stairMat1812(), c.x, 0, c.z);
  return g;
}
