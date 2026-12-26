// DESERT-POLISH-4 (docs/world-polish.md "Desert Island"; the owner, 12.12: "where's the original town from the second
// game?"): the town from the quay to Kesh, and the School's valley, read as Port Ludo twelve years on. On by default;
// `?desertpolish4=old` gives the build before it exactly. Read once.
//
//   the old town      the harbour square and the quay street up to the arch in warm old paving (Kesh's grey begins at a
//                     kerb of red stone under the arch: the boundary between the old port and Kesh's new growth)
//   Baldino's house   an honest closure: a letter box by the door with his note (gone to Zeelich with the workshop),
//                     his workroom seen through the open shutter. The door stays shut (ihomes.js EXCEPT)
//   the fountain      the fitter's hatch beside it, open while the pump is seized (and in chapter 5, warm water in the
//                     pipe), shut once the water runs
//   the washing line  by Old Hanna's lodging: bare in the drought, sheets on it once there is water to wash them in
//   the graves        the old School's own graves, the original's second group east of the School's door
//   the people        the café's owner and the bazaar's trader at work, the fitter, Hanna's washerwoman, a pupil in
//                     the practice room (storylife.js, roomlife.js): no talk, their places are read
// Our own geometry and words; places in desert.js's frame (desert-local metres).
import * as THREE from 'three';
import { tm, pm, cached, bbox, cyl, rod } from './kit.js';
import { smoothstep } from '../engine/math.js';
import { BALDINO } from './desert73.js';
// (DESERT-1812 D0: the square, the street, the kerb, the hatch and the washing line are desert1812/kesh.js's; the second
//  graves and the cemetery's apron desert1812/crater.js's; the names here as before)
import { SQUARE as SQUARE1, STREET, KERB, HATCH, WASH } from './desert1812/kesh.js';
import { KB2412 } from './keshbeach2412.js';   // (KESHBEACH-2412: no quay street nor its kerb)
import { GRAVES2, CEMETERY_DUNE, D4, C19 } from './desert1812/crater.js';
export { KERB, HATCH, GRAVES2, WASH };
import './text/desertpolish4.js';
import { DL2112 } from './desertleft2112.js';   // (DESERTLEFT-2112: the kerb laid in the ramp's slope)
import { HOLES, opening, rect, inPit } from './holes2512.js';   // (HOLES-2512: real openings; ?holes2512=old)
import { PLACES } from './places2512.js';   // (PLACES-2512; ?places2512=old)

// (on only over DESERT-POLISH-1 and its breaker's pass, as desertpolish1.js's own copy: the square, the arch and the café
//  it furnishes are theirs; ?desertpolish1=old or ?dp1fix=old turns this off too)
export const DP4 = (() => { try { const q = new URLSearchParams(globalThis.location?.search || ''); return q.get('desertpolish4') !== 'old' && q.get('desertpolish1') !== 'old' && q.get('dp1fix') !== 'old'; } catch { return true; } })();

// ------------------------------------------------------------------ places (desert.js's local frame, metres)
// the harbour square (desertpolish1.js SQUARE) and the quay street from the pier to the arch (desert.js keshPave's
// street: (−94, 4) → (−58, 3)), the arch at x −74.5 (desertpolish1.js ARCH, its posts at z 0 and 7.2)
const SQUARE = SQUARE1;
// (KERB: under the arch, between its posts. HATCH: by the fountain (−78.6, −1.3) r 1.3; the café's table (−81.65, −2.25))
// the second group of graves: the original's bodies 59/60 east of the School's door (DESERT-ANCHORS.he.md), on the valley
// floor between the rocks
// (GRAVES2: the right rock mass's foot at x ~14, the ring clear of it)
// the washing line by Old Hanna's lodging (desert.js HOUSES[4], (−54, −18), turned 0.5)
// (WASH: west of its west corner (−57.5, −18.75), on open sand)

const segT = (x, z, S) => { const dx = S.bx - S.ax, dz = S.bz - S.az; return Math.max(0, Math.min(1, ((x - S.ax) * dx + (z - S.az) * dz) / (dx * dx + dz * dz))); };
// the warm old paving's weight (0..1): the square, and the quay street west of the arch's kerb (desert.js colorFn)
export function dp4Warm(x, z) {
  if (!DP4) return 0;
  const sq = 1 - smoothstep(0, 0.8, Math.max(SQUARE.x0 - x, x - SQUARE.x1, SQUARE.z0 - z, z - SQUARE.z1));
  let st = 0;
  if (!KB2412 && x < KERB.x + 0.15 && x > STREET.ax - 2) {
    const t = segT(x, z, STREET), px = STREET.ax + t * (STREET.bx - STREET.ax), pz = STREET.az + t * (STREET.bz - STREET.az);
    st = smoothstep(2.8, 1.8, Math.hypot(x - px, z - pz)) * smoothstep(KERB.x + 0.15, KERB.x - 0.05, x);
  }
  return Math.max(sq, st);
}
// the ground (desert.js heightFn, after DESERT-POLISH-1's): the dune behind the cemetery's north wall (desertpolish1.js
// CEMETERY z1 −12.9, its level apron to −12.3; this frame's north is +z, the School's old signpost south of it at z −21).
// DP1-BREAK's apron dug the hollow into a high dune: from 0.6 m at the apron's edge it stood 3.2 m a metre further on,
// a sand cliff over the wall (probed 13.12). Lowered only, never raised: the sand held under a slope of 0.5 from the
// apron's edge over x −10.0…−2.4, steeper (1.2) off its ends so the steps' plateau west of x −10 keeps its height, and
// faded out between 5 and 7 m north, where the cap stands above the dune anyway (no edge where it ends)
const APRON = CEMETERY_DUNE;   // (y: the cemetery's level, desertpolish1.js CEMETERY.y)
export function dp4Height(x, z, h) {
  if (!DP4 || C19) return h;   // (CRATER-1912: no cemetery wall to ease the dune down to: the original's ground)
  const dz = z - APRON.z1;
  if (dz <= 0 || dz >= 7) return h;
  const out = Math.max(0, APRON.x0 - x, x - APRON.x1);
  if (out > 3) return h;
  const cap = APRON.y + 0.5 * dz + 1.2 * out;
  if (h <= cap) return h;
  return h - (h - cap) * (1 - smoothstep(5, 7, dz));
}
// (DESERT-1812 D4b: the original's bodies 59/60 are the dead red trees (the Desert study), not graves: D4 stands the kit's
//  red trees on them, so the ring of five stones is not built; ?desert1812=old: as before. The original's own graves,
//  57/58, are the walled cemetery's)
const D4B = D4;
// the island's scatter (rocks, shrubs, cacti) kept off these places (desert.js placeClear)
export function dp4Clear(x, z, r = 0) {
  if (!DP4) return false;
  return (!D4B && Math.hypot(x - GRAVES2.x, z - GRAVES2.z) < 4.2 + r)
    || (x > WASH.ax - 1.2 - r && x < WASH.ax + 1.6 + r && z > WASH.az - 1.0 - r && z < WASH.bz + 1.0 + r);
}

const inBox = (b, x, z, r = 0) => Math.abs(x - b.x) < b.hw + r && Math.abs(z - b.z) < b.hd + r;
// an old save standing where one of these things stands now: the nearest open spot (desert.js saneSpot)
export function dp4SaneSpot(R, at, ox, oz) {
  if (!DP4 || !R?.dp4) return null;
  const x = at.x - ox, z = at.z - oz;
  for (const s of R.dp4.solids) if (inBox(s, x, z, 0.45)) {
    let best = null, bd = Infinity;
    for (const o of R.dp4.opens) { const d = Math.hypot(o.x - x, o.z - z); if (d < bd) { bd = d; best = o; } }
    return { x: ox + best.x, z: oz + best.z, a: at.a };
  }
  return null;
}

// ------------------------------------------------------------------ build (desert.js, after DESERT-POLISH-3's)
// C: { R, B, col, H, W, group }. Everything in the island's batch B but what changes with Kesh's water (the hatch's two
// states, the sheets): their own small meshes, shown by story/desertpolish4.js through R.dp4.setPhase
export function buildPolish4(C) {
  if (!DP4) return;
  const { R, B, col, H, W, group } = C;
  const M = { stone: tm('stone', { color: '#cfc2aa' }), grey: tm('stone', { color: '#c8c2b8' }), red: tm('stone', { color: '#a8584a' }), wood: tm('wood', { color: '#9a6a40' }),
    dark: tm('wood', { color: '#6a4528' }), plank: tm('planks', { color: '#d8b080' }), iron: pm('#4a4440', 0.55, { metalness: 0.5 }), black: pm('#1a1612', 1.0),
    paper: pm('#f2ead6', 0.9), brass: pm('#c8a050', 0.4, { metalness: 0.6 }), sage: pm('#7a9a6a', 0.9, { flatShading: true }), moss: pm('#8a8a62', 0.95) };
  const solids = [], opens = [], reads = [];
  const solid = (c) => { const k = col(c); solids.push(c.type === 'box' ? { x: c.x, z: c.z, hw: c.hw, hd: c.hd } : { x: c.x, z: c.z, hw: c.r, hd: c.r }); return k; };
  const gLow = (x, z, r) => { let g = H(x, z); for (let k = 0; k < 8; k++) g = Math.min(g, H(x + Math.cos(k * Math.PI / 4) * r, z + Math.sin(k * Math.PI / 4) * r)); return g; };
  const own = (name) => { const g = new THREE.Group(); g.name = name; group.add(g); return g; };
  const mesh = (g, geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };

  // ================================================================ the old town's boundary: a kerb of red stone under the arch
  // (flush with the paving, 4 cm proud: no step; Port Ludo's warm paving ends at it, Kesh's grey begins: dp4Warm)
  if (!KB2412) { const { x, z0, z1 } = KERB, n = 8;
    // (DESERTLEFT-2112: on the street's end, which climbs the way up at a third: each stone laid in the ground's slope
    //  under it, along the street (rz) and across it (rx), so it stands 4 cm proud along its whole width, not 9 cm at its
    //  low edge and a centimetre under the sand at its high one. ?desertleft2112=old(-kerb): level stones, as before)
    for (let i = 0; i < n; i++) { const z = z0 + (i + 0.5) * (z1 - z0) / n, dz = (z1 - z0) / n;
      const rz = DL2112.kerb ? Math.atan((H(x + 0.15, z) - H(x - 0.15, z)) / 0.3) : 0, rx = DL2112.kerb ? -Math.atan((H(x, z + dz / 2) - H(x, z - dz / 2)) / dz) : 0;
      B.add(bbox(0.3, 0.14, dz - 0.03, 0.02, 1), M.red, x, H(x, z) - 0.03, z, rx, ((i * 7) % 3 - 1) * 0.02, rz); }
    reads.push({ id: 'kerb', ...W(x + 0.8, z0 + 0.3), r: 0.9 }); }

  // ================================================================ Baldino's house: his letter box, his note; the workroom through the shutter
  // (desert.js S38: the front face south, the open shutter's window at u −1.9 on the ground floor; a letter box on a
  //  post at u +1.9, the note under its flap; nothing in the door's way, which stays shut. The house is one solid mass:
  //  its workroom is told by the window's read, not drawn)
  { const { x: bx, z: bz, w, ry } = BALDINO, cs = Math.cos(ry), sn = Math.sin(ry), d = w;
    const at = (lx, lz) => [bx + cs * lx + sn * lz, bz - sn * lx + cs * lz];
    const [px, pz] = at(1.9, d / 2 + 0.45), pg = gLow(px, pz, 0.12);
    rod(B, [px, pg - 0.2, pz], [px, pg + 1.05, pz], 0.05, M.dark, 6);
    B.add(bbox(0.42, 0.3, 0.28, 0.03, 1), M.dark, px, pg + 1.2, pz, 0, ry, 0);
    B.add(bbox(0.44, 0.04, 0.3, 0.01, 1), M.brass, px, pg + 1.37, pz, 0, ry, 0);
    { const [nx, nz] = at(1.9, d / 2 + 0.6); B.add(bbox(0.2, 0.14, 0.01, 0, 1), M.paper, nx, pg + 1.18, nz, -0.15, ry, 0.08); }   // (the note under the flap)
    solid({ type: 'cyl', x: px, z: pz, r: 0.22, top: pg + 1.4, noStand: true, seeThrough: true });
    { const [rx, rz] = at(1.9, d / 2 + 1.35); reads.push({ id: 'baldnote', ...W(rx, rz), r: 0.9 }); opens.push({ x: rx, z: rz + 0.4 }); }
    { const [rx, rz] = at(-1.9, d / 2 + 1.1); reads.push({ id: 'baldwin', ...W(rx, rz), r: 0.9 }); } }   // (his workroom, seen through the open shutter: read)

  // ================================================================ the fitter's hatch by the fountain
  // open: the slab lifted against two trestles with a rope between, the hole dark, the pipe at its bottom, his toolbox;
  // shut: the slab back in its frame, chalk on it. The open hatch's solid only while it is open (nobody steps in)
  const hatch = (() => {
    const { x, z } = HATCH, g = H(x, z);
    B.add(bbox(1.0, 0.1, 1.0, 0.02, 1), M.grey, x, g - 0.03, z);   // (the frame, flush)
    const open = own('dp4 hatch open'), shut = own('dp4 hatch shut');
    if (HOLES) {   // (the pit 0.75 m deep, lined, his pipe along its bottom; it was a dark square with the pipe half through it)
      const O = opening(open, { pts: rect(0.78, 0.78), depth: 0.75, dark: 1.7, floorLit: 0.9, wall: 'stone', color: '#d8c4a4', name: 'fitter' }); O.g.position.set(x, g + 0.028, z);
      O.inside.add(inPit([[new THREE.CylinderGeometry(0.08, 0.08, 0.76, 10), 0, -0.55, -0.08, 0, 0, Math.PI / 2], [new THREE.CylinderGeometry(0.12, 0.12, 0.08, 10), 0.1, -0.55, -0.08, 0, 0, Math.PI / 2]], '#c88a58', 1.7));
    } else mesh(open, cached('dp4-hole', () => new THREE.PlaneGeometry(0.72, 0.72).rotateX(-Math.PI / 2)), M.black, x, g + 0.025, z);
    if (!HOLES) mesh(open, cached('dp4-pipe', () => new THREE.CylinderGeometry(0.07, 0.07, 0.7, 8)), M.iron, x, g - 0.02, z, 0, 0, Math.PI / 2);
    mesh(open, bbox(0.74, 0.08, 0.74, 0.01, 1), M.stone, x + 0.55, g + 0.36, z, 0, 0, 1.1);   // (the slab, leant)
    for (const s of [-1, 1]) { const tz = z + s * 0.75; mesh(open, cyl(0.03, 0.03, 0.9, 5), M.dark, x - 0.5, g + 0.4, tz, 0, 0, 0.25); mesh(open, cyl(0.03, 0.03, 0.9, 5), M.dark, x - 0.5, g + 0.4, tz, 0, 0, -0.25); }
    mesh(open, cyl(0.012, 0.012, 1.5, 4), pm('#c84a3a', 0.8), x - 0.5, g + 0.82, z, Math.PI / 2, 0, 0);
    mesh(open, bbox(0.46, 0.22, 0.24, 0.02, 1), pm('#b2473a', 0.6), x - 0.05, g + 0.11, z + 0.62);   // (his toolbox)
    mesh(open, bbox(0.18, 0.12, 0.01, 0, 1), M.paper, x - 0.05, g + 0.23, z + 0.62, -1.3, 0, 0);
    mesh(shut, bbox(0.74, 0.07, 0.74, 0.01, 1), M.stone, x, g + 0.02, z);
    mesh(shut, cached('dp4-chalk', () => new THREE.PlaneGeometry(0.42, 0.06).rotateX(-Math.PI / 2)), pm('#f2efe6', 0.95), x, g + 0.058, z, 0, 0.4, 0);
    const c = solid({ type: 'box', x: x - 0.05, z, hw: 0.75, hd: 0.85, top: g + 0.6, block: true, seeThrough: true });
    reads.push({ id: 'hatch', ...W(x, z + 1.45), r: 1.0, late: true });   // (late: shut in chapters 8 on, its _after line: story/desertlife.js keyFor)
    opens.push({ x, z: z + 1.6 });
    // (its solid waits while he stands where it would be, so a phase change never shuts him inside it: the open hatch's
    //  collider comes on once he is clear; no hero given (the build): at once)
    let pend = false;
    const onIt = (h) => !!h && Math.abs(h.pos.x - c.x) < c.hw + 0.45 && Math.abs(h.pos.z - c.z) < c.hd + 0.45;
    return {
      set(isOpen, h) { open.visible = isOpen; shut.visible = !isOpen; pend = isOpen && onIt(h); c.enabled = isOpen && !pend; },
      tick(h) { if (pend && !onIt(h)) { pend = false; c.enabled = true; } },
      get solidOn() { return c.enabled; },
    };
  })();

  // ================================================================ the washing line by Old Hanna's lodging
  // two poles, a line between them; sheets on it once there is water to wash them in (the drought: bare)
  const sheets = (() => {
    const { ax, az, bx, bz } = WASH, top = 1.85, g = own('dp4 sheets');
    const ga = gLow(ax, az, 0.1), gb = gLow(bx, bz, 0.1);
    for (const [x, z, gg] of [[ax, az, ga], [bx, bz, gb]]) { rod(B, [x, gg - 0.3, z], [x, gg + top + 0.15, z], 0.05, M.dark, 6); solid({ type: 'cyl', x, z, r: 0.12, top: gg + top, noStand: true, seeThrough: true }); }
    rod(B, [ax, ga + top, az], [bx, gb + top, bz], PLACES ? 0.02 : 0.008, M.paper, 4);
    // (PLACES-2512: a line that is seen, its pegs left on it: bare, the two poles read as poles for nothing)
    if (PLACES) for (const t of [0.12, 0.17, 0.4, 0.46, 0.72, 0.88]) B.add(cached('dp4-peg', () => bbox(0.03, 0.13, 0.03, 0.005, 1)), M.wood, ax + (bx - ax) * t, ga + (gb - ga) * t + top - 0.02, az + (bz - az) * t);
    const L = Math.hypot(bx - ax, bz - az), ry = Math.atan2(bx - ax, bz - az) + Math.PI / 2, cols = ['#f2ead6', '#d8e4ea', '#e8c8a8'];
    for (let i = 0; i < 3; i++) { const t = (i + 0.5) / 3, x = ax + (bx - ax) * t, z = az + (bz - az) * t, y = ga + (gb - ga) * t + top - 0.5;
      mesh(g, cached('dp4-sheet', () => new THREE.PlaneGeometry(1, 1, 3, 2)), new THREE.MeshStandardMaterial({ color: cols[i], roughness: 0.95, side: THREE.DoubleSide }), x, y, z, 0, ry + (i - 1) * 0.06, 0).scale.set(L / 3 - 0.15, 0.95, 1); }
    reads.push({ id: 'line', ...W(bx + 0.8, bz + 1.2), r: 1.0, late: true });   // (from beyond its south pole: the washerwoman works along it)
    opens.push({ x: bx + 1.2, z: bz + 1.8 });
    return g;
  })();

  // ================================================================ the old School's own graves, east of its door
  // (the original's second group: five stones in two rows on the valley floor, a ring of fieldstones round them; sage on
  //  the newest. No wall: the School's own, kept by its pupils)
  if (!D4B) { const { x: cx, z: cz } = GRAVES2;
    const stoneG = cached('dp4-grave', () => { const s = new THREE.Shape(); s.moveTo(-0.28, 0); s.lineTo(-0.28, 0.5); s.absarc(0, 0.5, 0.28, Math.PI, 0, true); s.lineTo(0.28, 0); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: 0.13, bevelEnabled: false, curveSegments: 8 }).translate(0, 0, -0.065); });
    const spots = [[-1.2, -1.6, 0.1], [0.1, -1.7, -0.08], [1.3, -1.5, 0], [-0.6, 0.6, 0.14], [0.8, 0.7, 0]];
    spots.forEach(([dx, dz, lean], i) => {
      const x = cx + dx, z = cz + dz, g = gLow(x, z, 0.35);
      B.add(stoneG, i === 4 ? M.stone : M.grey, x, g - 0.06, z, lean, 0.05 * (i - 2), 0);
      B.add(bbox(0.62, 0.1, 1.0, 0.03, 1), i % 2 ? M.moss : M.stone, x, g + 0.02, z + 0.68, 0, 0.05 * (i - 2), 0);
      solid({ type: 'box', x, z, hw: 0.3, hd: 0.12, top: g + 0.8, noStand: true, seeThrough: true });
      if (i === 4) for (let k = 0; k < 3; k++) B.add(cached('dp4-sage', () => new THREE.IcosahedronGeometry(0.09, 0)), M.sage, x - 0.12 + k * 0.12, g + 0.1, z + 0.32);
    });
    for (let k = 0; k < 18; k++) { const a = k / 18 * Math.PI * 2, x = cx + Math.cos(a) * 3.0, z = cz + Math.sin(a) * 2.6, g = gLow(x, z, 0.2);
      B.add(cached('dp4-field', () => new THREE.DodecahedronGeometry(0.2, 0)), M.grey, x, g + 0.04, z, k, k * 2, 0, 1 + (k % 3) * 0.2, 0.55, 1); }
    reads.push({ id: 'graves2', ...W(cx, cz + 2.0), r: 1.3 });
    opens.push({ x: cx, z: cz + 3.4 }); }

  R.reads.push(...reads);
  R.dp4 = { solids, opens, reads, hatch: W(HATCH.x, HATCH.z), graves: D4B ? null : W(GRAVES2.x, GRAVES2.z), line: W((WASH.ax + WASH.bx) / 2, (WASH.az + WASH.bz) / 2),
    kerb: W(KERB.x, (KERB.z0 + KERB.z1) / 2),
    // the things Kesh's water changes (story/desertpolish4.js): the hatch open while the pump is seized and in chapter
    // 5 (warm water in the pipe), shut while the water runs; the sheets on the line once there is water; the bazaar's
    // pump gears sold while the pump first runs (desertpolish1.js R.dp1Gears; its line dl_bazaar_wet)
    phase: null, hatch,
    setPhase(p, hero = null) {
      hatch.tick(hero);
      if (p === this.phase) return; this.phase = p;
      hatch.set(p == null || p === 'dry' || p === 'steam', hero);
      sheets.visible = p != null && p !== 'dry';
      if (R.dp1Gears) R.dp1Gears.visible = p !== 'wet';
    } };
  R.dp4.setPhase('dry');
}
