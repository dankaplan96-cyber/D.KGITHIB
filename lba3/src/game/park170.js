// PARK-170 (docs/lba-maturity/PARK-170.md; the owner, 17.12): Temple-Park on Desert Island is neglected because the Project
// fenced it, dug its own way down to the temple and stopped the tours; the owner's answer: Odo, Port Ludo's old temple
// guide (story/bu70.js, at his ticket window in the upper hall), still tends one corner of it, so a player sees someone
// honours the place. The rest of the park stays as the Project left it, a little more drifted.
// On by default; `?park170=old` gives the park before it exactly. Read once, at load.
//
//   Odo's corner      the park's south-west: the temple's old front (bu70.js, ROOMS-161 step 2, at (49.7, −83.8)) and the
//                     way from it up to the park's well (desertpolish3.js PARK_WELL):
//     - the first metres of the path before the front swept: fitted pale flags instead of the first seven stepping stones
//       (bu70.js skips them: P170_SWEPT), laid on a ramp of packed sand up to the threshold (p170Ground: the threshold
//       stones stood 1.4 m over the sand), a low bank of sand across the far end and a heap where the broom stopped;
//     - a stone shelf in the front's face east of the door, a small clay oil lamp burning on it (lit by day too: Odo's,
//       not a street lamp); a fresh offering bowl of dates with a flower on a flat stone below it;
//     - his broom leaning on the west jamb by the threshold;
//     - a small bed against the well's south side (inside the corral round it), a kerb of stones, low herbs and flowers,
//       a watering can beside it.
//   The rest          drift sand against the fences and over the stepping stones past the swept part, a few dry
//                     shrubs by the fences (no colliders: low, off the ways).
// Nothing stands on a way in: the door's ring (r 1.0) and the spot he comes out on, the well's rope (its north side) and
// its read, the kiosk and its queue (at the gate, untouched). Colliders: the bed only (block: a low thing he walks round).
// Our own geometry, in the island's batch (kit.js caches the materials by name); the lamp's flame and glow their own.
import * as THREE from 'three';
import { tm, pm, cached, bbox, cyl, lathe, rod } from './kit.js';
import { glowSprite } from './interiors.js';
import { geo142b, mat613 } from './props613.js';
import { PARK_DOOR } from './temple161plan.js';
import { D1812 } from './desert1812plan.js';   // (DESERT-1812 b: the front, its ramp and flags gone; the lamp and broom at the new temple: desert1812.js)
import { PARK_WELL, DP3 } from './desertpolish3.js';
import { PARK_D6 } from './desert1812/park.js';   // (DESERT-1812 D6: the well 2.8 m west in its square; the bed with it, clear of the square's new post)
import { ROOMS161 } from './rooms161.js';
import { DESFEET1712 } from './esmer202.js';   // (DESFEET-1712: the swept flags bedded 1.5 cm deeper; ?desfeet1712=old)
import { smoothstep } from '../engine/math.js';
import './text/park170.js';

export const P170 = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('park170') !== 'old'; } catch { return true; } })();
// the stepping stones before the front that lie under the swept flags (bu70.js skips the first ones of its twelve)
export const P170_SWEPT = 7;

// ------------------------------------------------------------------ places (desert.js's local frame, metres)
const FRONT = { x: PARK_DOOR.x, f: PARK_DOOR.z - 0.8 };   // (bu70.js: the front's face; its threshold stones to f + 1.55)
export const APRON = { x0: FRONT.x - 1.1, x1: FRONT.x + 1.1, z0: FRONT.f + 1.55, z1: FRONT.f + 7.0 };
export const BED = { x: PARK_WELL.x + (PARK_D6 ? 0.9 : 0.3), z: PARK_WELL.z - (PARK_D6 ? 2.75 : 2.85), w: 2.0, d: 0.95 };   // (south of the well: its rope is on the north)
const NICHE = { x: FRONT.x + 1.72 };                                             // (between the east jamb and the east pillar)

// the front stands 1.4 m over the sand before it (the mound's foot: its threshold stones were in the air, and the sand
// sloped half a metre up into the doorway). Odo's way up to it is a ramp of packed sand from the threshold down to the
// path, level across, its sides banked off into the dune; the doorway itself swept down to the threshold's level, as
// wide as the door and its jambs (desert.js heightFn, last; ?park170=old as before). The doorway is swept down to the
// lowest of the sand bu70.js reads for the front's base (its face's middle and 2.5 m either side), so the front stands
// where it stood, its foot on that sand: 4 cm lower than before (the ground's interpolation at its face's middle)
const BU70_ON = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('bu70') !== 'old'; } catch { return true; } })();
let RAMP = null, busy = false;
export function p170Ground(x, z, h, raw) {
  if (!P170 || !ROOMS161 || !BU70_ON || D1812 || busy) return h;
  const dx = Math.abs(x - FRONT.x), f = FRONT.f;
  if (dx >= 3.2 || z <= f - 1.2 || z >= APRON.z1 + 1.0) return h;
  if (!RAMP) { busy = true; try { RAMP = { a: Math.min(raw(FRONT.x, f), raw(FRONT.x - 2.5, f), raw(FRONT.x + 2.5, f)), b: raw(FRONT.x, APRON.z1) }; } finally { busy = false; } }
  const s = Math.max(0, Math.min(1, (z - APRON.z0) / (APRON.z1 - APRON.z0))), T = RAMP.a + (RAMP.b - RAMP.a) * s;
  const t = smoothstep(f + 0.7, f + 1.3, z), door = 1 - smoothstep(1.6, 2.1, dx), wide = 1 - smoothstep(1.2, 3.2, dx);   // (the doorway's width at the face, the ramp's from the threshold on)
  const w = (door + (wide - door) * t) * (1 - smoothstep(APRON.z1 + 0.1, APRON.z1 + 1.0, z));
  return h + (T - h) * w;
}

// a sand heap: a flattened dome, sunk a little (the island's drift material)
// (a drift's profile: (1 - r²)², level at its rim as the sand round it, so it rises out of it with no edge)
const dome = () => cached('p170-dome', () => { const pts = []; for (let i = 0; i <= 8; i++) { const r = 1 - i / 8; pts.push(new THREE.Vector2(Math.max(r, 0.0001), (1 - r * r) ** 2)); } const g = new THREE.LatheGeometry(pts, 20); g.computeVertexNormals(); return g; });
const pebble = () => cached('p170-pebble', () => new THREE.IcosahedronGeometry(1, 1));
const bead = () => cached('p170-bead', () => new THREE.IcosahedronGeometry(1, 0));   // (the small ones: dates, petals, flower heads)

// C: { R, B, col, H, W, group } as desertpolish3.js's
export function buildPark170(C) {
  if (!P170) return;
  const { R, B, col, H, W, group } = C;
  const M = {
    flag: pm('#dcd0b8', 0.92), flag2: pm('#d0c2a6', 0.92), kerb: pm('#b9ab94', 0.9, { flatShading: true }), sand: pm('#d3ac6e', 1.0),
    soil: pm('#6a4a32', 0.98), herb: pm('#5f8a3e', 0.85, { flatShading: true }), herb2: pm('#7c9c48', 0.85, { flatShading: true }),
    red: pm('#d6443a', 0.7), yellow: pm('#f0c03a', 0.7), white: pm('#f2ede0', 0.7), pink: pm('#e2708a', 0.7),
    clay: pm('#c4724a', 0.85), date: pm('#5a2e1a', 0.6), wood: tm('wood', { color: '#9a6a40' }), straw: pm('#d4b264', 0.95, { flatShading: true }),
    cord: pm('#8a5a3a', 0.9), can: pm('#4f7f62', 0.5, { metalness: 0.4 }), stem: pm('#4a7a34', 0.9), dry: pm('#a8946a', 0.95, { flatShading: true }),
  };
  const pieces = [], cols = [];
  const rec = (name, x, z, y) => pieces.push({ name, x: +x.toFixed(3), z: +z.toFixed(3), y: +y.toFixed(3) });
  const heap = (x, z, rx, rz, h, ry = 0) => { const g = H(x, z); B.add(dome(), M.sand, x, g - 0.02, z, 0, ry, 0, rx, h + 0.02, rz); rec('heap', x, z, g - 0.02); };
  const front = ROOMS161 && R.bu70?.park;   // (the temple's front in the park: bu70.js, with ROOMS-161 and BU-70)

  if (front) {
    const { x: fx, f } = FRONT, y = Math.min(H(fx, f), H(fx - 2.5, f), H(fx + 2.5, f)) - 0.05;   // (bu70.js's base)
    // ---------------------------------------------------------------- the swept flags before the front
    // rows 0.55 m deep, two or three flags a row in a running bond; each laid on the sand under it (its four corners)
    const { x0, x1, z0, z1 } = APRON, rows = Math.round((z1 - z0) / 0.55), dz = (z1 - z0) / rows;
    for (let r = 0; r < rows; r++) {
      const cz = z0 + (r + 0.5) * dz, cuts = r % 2 ? [0, 0.62, 1.38, 2.2] : [0, 1.08, 2.2];
      for (let k = 0; k < cuts.length - 1; k++) {
        const a = x0 + cuts[k], b = x0 + cuts[k + 1], cx = (a + b) / 2, w = b - a - 0.05, d = dz - 0.05;
        const hW = H(cx - w / 2, cz), hE = H(cx + w / 2, cz), hS = H(cx, cz - d / 2), hN = H(cx, cz + d / 2), g = (hW + hE + hS + hN) / 4;
        const rx = -Math.asin(Math.max(-0.3, Math.min(0.3, (hN - hS) / d))), rz = Math.asin(Math.max(-0.3, Math.min(0.3, (hE - hW) / w)));
        B.add(bbox(w, 0.12, d, 0.025, 1), (r + k) % 3 ? M.flag : M.flag2, cx, g - (DESFEET1712 ? 0.045 : 0.03), cz, rx, ((r * 7 + k * 3) % 5 - 2) * 0.006, rz);   // (DESFEET-1712: 3.3 cm proud of the sand where its four corners' mean lay low: now 1.5)
        rec('flag', cx, cz, g - 0.03 - 0.06);
      }
    }
    // the sand the broom pushed off the far end, where he stopped: a low bank across it and the last sweepings in a heap
    heap(fx - 0.15, z1 + 0.32, 1.3, 0.34, 0.06, 0.04);
    heap(x1 - 0.25, z1 + 0.5, 0.4, 0.32, 0.1, 0.4);
    // ---------------------------------------------------------------- the lamp on a shelf in the front's face, east of the door
    { const nx = NICHE.x, sy = y + 1.05, fz = f;
      B.add(bbox(0.46, 0.62, 0.05, 0.01, 1), pm('#8a7a66', 0.95), nx, sy + 0.32, fz + 0.025);               // (the face behind it, darkened by the smoke)
      B.add(bbox(0.52, 0.07, 0.24, 0.015, 1), M.kerb, nx, sy - 0.035, fz + 0.12);                            // the shelf
      B.add(bbox(0.3, 0.12, 0.1, 0.01, 1), M.kerb, nx, sy - 0.13, fz + 0.06);                                // its bracket
      B.add(lathe([[0.001, 0], [0.06, 0.004], [0.075, 0.025], [0.05, 0.045], [0.02, 0.05], [0.025, 0.062]], 12), M.clay, nx, sy, fz + 0.13);   // the oil lamp
      B.add(bbox(0.05, 0.015, 0.035, 0.005, 1), M.clay, nx + 0.08, sy + 0.035, fz + 0.13);                   // its spout
      const flameM = new THREE.MeshStandardMaterial({ color: '#fff0b0', emissive: '#ffb040', emissiveIntensity: 2.2, roughness: 0.5 }); flameM.userData.keep315 = true;   // (LAMPS-315: Odo keeps it lit; not put out by day)
      const flame = new THREE.Mesh(cached('p170-flame', () => new THREE.SphereGeometry(0.022, 8, 6).scale(1, 1.9, 1)), flameM);
      flame.position.set(nx + 0.1, sy + 0.08, fz + 0.13); flame.castShadow = false; flame.name = 'park170 flame'; group.add(flame);
      const halo = glowSprite('#ffc070', 0.3, 0.55); halo.position.set(nx + 0.1, sy + 0.09, fz + 0.16); halo.name = 'park170 glow'; group.add(halo);
      rec('lamp', nx, fz + 0.13, sy);
      // the offering below: a flat stone, a clay bowl of dates and a flower laid across them
      const bx = nx + 0.12, bz = fz + 1.08, g = Math.min(H(bx - 0.25, bz), H(bx + 0.25, bz), H(bx, bz - 0.2), H(bx, bz + 0.2));
      B.add(bbox(0.56, 0.08, 0.44, 0.02, 1), M.kerb, bx, g + 0.02, bz, 0, 0.12, 0);
      const by = g + 0.06;
      B.add(lathe([[0.001, 0], [0.07, 0.005], [0.15, 0.05], [0.17, 0.09], [0.155, 0.095]], 14), M.clay, bx, by, bz);
      for (let k = 0; k < 7; k++) { const a = k * 2.4, rr = k ? 0.07 : 0; B.add(bead(), M.date, bx + Math.cos(a) * rr, by + 0.085 + (k ? 0 : 0.02), bz + Math.sin(a) * rr, 0, a, 0.3, 0.022, 0.02, 0.04); }
      rod(B, [bx - 0.18, by + 0.1, bz + 0.02], [bx + 0.05, by + 0.13, bz - 0.04], 0.006, M.stem, 5);
      for (let k = 0; k < 5; k++) { const a = k * Math.PI * 0.4; B.add(bead(), M.pink, bx + 0.07 + Math.cos(a) * 0.03, by + 0.14, bz - 0.05 + Math.sin(a) * 0.03, 0, a, 0, 0.028, 0.01, 0.016); }
      B.add(bead(), M.yellow, bx + 0.07, by + 0.148, bz - 0.05, 0, 0, 0, 0.014, 0.01, 0.014);
      rec('offering', bx, bz, g - 0.02);
    }
    // ---------------------------------------------------------------- his broom, leaning on the west jamb, by the threshold
    { const hx = fx - 1.12, hz = f + 1.02, g = Math.max(H(hx, hz), y + 0.1), tx = fx - 1.1, tz = f + 0.3, ty = g + 1.3;   // (on the threshold's west end: the bank beside it climbs to the mound)
      const lean = Math.atan2(hz - tz, ty - g);
      B.add(cyl(0.035, 0.11, 0.34, 8), M.straw, hx, g + 0.16, hz - 0.02, -lean, 0, 0, 1, 1, 0.55);           // the bristles, flattened
      for (const yy of [0.22, 0.29]) B.add(cyl(0.05, 0.06, 0.03, 8), M.cord, hx - 0.002, g + yy, hz - 0.02 - (yy - 0.16) * Math.tan(lean), -lean, 0, 0, 1, 1, 0.6);
      rod(B, [hx, g + 0.3, hz - 0.02 - 0.14 * Math.tan(lean)], [tx, ty, tz], 0.018, M.wood, 6);               // the handle against the face
      rec('broom', hx, hz, g);
    }
    // ---------------------------------------------------------------- past the sweeping: the stepping stones drifting over
    heap(FRONT.x - 0.55, PARK_DOOR.z + 8.2, 0.55, 0.85, 0.07, 0.3);
    heap(FRONT.x + 0.6, PARK_DOOR.z + 9.6, 0.5, 0.7, 0.06, -0.2);
  }

  // ---------------------------------------------------------------- the bed by the well
  if (DP3) {
    const { x, z, w, d } = BED, corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => H(x + a * w / 2, z + b * d / 2)), g = Math.min(...corners, H(x, z));
    B.add(bbox(w - 0.12, 0.14, d - 0.12, 0.03, 1), M.soil, x, g - 0.02, z);                                  // the dug earth, a hand over the sand
    rec('bed', x, z, g - 0.09);
    // the kerb: stones round it, touching
    const per = 2 * (w + d), n = Math.round(per / 0.19);
    for (let k = 0; k < n; k++) {
      let s = (k / n) * per, px, pz;
      if (s < w) { px = x - w / 2 + s; pz = z - d / 2; } else if ((s -= w) < d) { px = x + w / 2; pz = z - d / 2 + s; } else if ((s -= d) < w) { px = x + w / 2 - s; pz = z + d / 2; } else { s -= w; px = x - w / 2; pz = z + d / 2 - s; }
      const sc = 0.085 + ((k * 7) % 5) * 0.006, gg = H(px, pz);
      B.add(bead(), M.kerb, px, gg + 0.02, pz, 0, k * 1.3, 0, sc * 1.25, sc * 0.8, sc * 1.1);
    }
    // two rows: low herbs along the back, flowers in front (toward the way round the well)
    for (let k = 0; k < 6; k++) { const px = x - w / 2 + 0.24 + k * ((w - 0.48) / 5), pz = z - d / 2 + 0.26;
      for (let j = 0; j < 4; j++) { const a = j * 1.7 + k, s = 0.055 + ((j + k) % 3) * 0.012;   // (a clump of low leaves: sage, thyme)
        B.add(pebble(), (j + k) % 2 ? M.herb : M.herb2, px + Math.cos(a) * 0.07, g + 0.07 + (j === 0 ? 0.03 : 0), pz + Math.sin(a) * 0.06, 0, a, 0, s, s * 0.8, s); } }
    const fl = [M.red, M.yellow, M.white, M.red, M.pink, M.yellow, M.white];
    for (let k = 0; k < 7; k++) { const px = x - w / 2 + 0.2 + k * ((w - 0.4) / 6), pz = z + d / 2 - 0.27 + ((k % 2) - 0.5) * 0.08;
      B.add(bead(), M.herb2, px, g + 0.07, pz, 0, k * 2, 0, 0.07, 0.05, 0.07);
      for (let j = 0; j < 3; j++) { const a = j * 2.1 + k, top = g + 0.16 + (j % 2) * 0.04;
        rod(B, [px + Math.cos(a) * 0.02, g + 0.06, pz + Math.sin(a) * 0.02], [px + Math.cos(a) * 0.05, top, pz + Math.sin(a) * 0.05], 0.004, M.stem, 4);
        B.add(bead(), fl[(k + j) % fl.length], px + Math.cos(a) * 0.05, top + 0.012, pz + Math.sin(a) * 0.05, 0, a, 0, 0.026, 0.016, 0.026); } }
    // the watering can by its west end
    { const cx = x - w / 2 - 0.32, cz = z + 0.05, cg = H(cx, cz);
      B.add(cyl(0.1, 0.11, 0.24, 14), M.can, cx, cg + 0.12, cz);
      B.add(cyl(0.035, 0.1, 0.05, 14), M.can, cx, cg + 0.265, cz);
      rod(B, [cx - 0.08, cg + 0.07, cz], [cx - 0.3, cg + 0.3, cz - 0.02], 0.014, M.can, 6);   // (the spout away from the bed)
      B.add(cyl(0.035, 0.02, 0.04, 8), M.can, cx - 0.31, cg + 0.315, cz - 0.02, 0, 0, 0.8);
      B.add(cached('p170-canh', () => new THREE.TorusGeometry(0.09, 0.012, 5, 12, Math.PI)), M.can, cx - 0.02, cg + 0.25, cz, 0, Math.PI / 2, 0);
      rec('can', cx, cz, cg); }
    // a low thing he walks round, not into (physics.js: block, never stood on)
    cols.push(col({ type: 'box', x, z, hw: w / 2 + 0.05, hd: d / 2 + 0.05, top: g + 0.22, block: true, seeThrough: true, noBall: true }));
  }

  // ---------------------------------------------------------------- the rest of the park: drift sand and dry shrubs
  for (const [x, z, rx, rz, h, ry] of [[47.2, -71.8, 1.7, 0.5, 0.16, 0.02], [62.2, -69.6, 0.55, 1.9, 0.14, 0.05], [63.5, -60.2, 0.5, 1.5, 0.15, 0], [59.0, -54.1, 1.3, 0.45, 0.14, 0.1]]) heap(x, z, rx, rz, h, ry);   // (against the fences and a trough)
  { const S = [0, 1, 2].map((v) => geo142b('shrub' + v)), NS = S.every(Boolean);
    [[45.5, -76.8, 0.8], [63.2, -64.6, 0.7], [61.4, -79.2, 0.9], [46.6, -72.3, 0.6]].forEach(([x, z, s], i) => { const g = H(x, z);
      if (NS) B.add(S[i % 3], mat613(), x, g - 0.04, z, 0, i * 1.9, 0, s, s, s);
      else for (let k = 0; k < 7; k++) { const a = k * 0.9 + i; rod(B, [x, g, z], [x + Math.cos(a) * 0.35 * s, g + (0.25 + (k % 3) * 0.08) * s, z + Math.sin(a) * 0.35 * s], 0.012, M.dry, 4); }
      rec('shrub', x, z, g - 0.04); }); }

  R.park170 = { pieces, cols, apron: front ? { ...APRON } : null, bed: DP3 ? { ...BED } : null, lamp: front ? W(NICHE.x, FRONT.f + 0.13) : null, door: W(PARK_DOOR.x, PARK_DOOR.z) };
}
