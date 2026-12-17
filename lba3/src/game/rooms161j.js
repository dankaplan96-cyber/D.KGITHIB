// ROOMS-161j (ORDER-161 step 4, the owner 16.12: "every room that was in LBA2 at the same size"; 17.12: each side 90–100 %
// of LBA2's): Citadel's sewers and the baggage claim at LBA2's size and plan, from REF-160 (captures/ref-160/plan_N.png,
// a grid square 0.87 m, Twinsen 2.1 m). Our own geometry, each room's own kit (sewers.js's stone, globe lamps, railings,
// gargoyles and lifts; baggage.js's pale blocks, benches, belt and crates); nothing of LBA2's meshes, pictures or words.
//   sewer    the old water hall (LBA2 scene 17, 40.0 × 38.2 m wall to wall): 38.0 × 36.0 m (95 %, 94 %; ours was
//            28 × 24). S17's plan: a square basin of water ringed by walkways, the north one raised with a lift at each
//            end, the west one running down to the treasure room's door, the east and south ones low along the near
//            rims; an island in the middle (a raised platform in its north-east, the tower in its south-west), a causeway
//            from the south-west corner where the way to the tent comes in, and S17's four wooden rafts in the water.
//            Twelve years on: the council's Water Works keep the hall. Their timber gangways cross the water where LBA2's
//            loose rafts were (the rafts are moored under them now), their gauge pier stands off the platform, the arches
//            behind the colonnade are bricked up with the council's plaque on them (as the globe room's passage), their
//            work raft is moored under the north walkway; the project's heat pipe still knocks at the old gate winch.
//
// `?rooms161=old` (ORDER-161's one switch): the hall as it was (sewers.js buildHall).
//
// CONTRACT
//   buildSewer161(scene, physics, K) → R   (sewers.js buildHall, with the switch on; K: the sewers' kit and pieces).
//     The same R.hall {valve, gate, knock, setValve, gateOpen, bolt, works, gdoor, setDoor, doorOpen, splash}, R.entries
//     {sewervault, street, terrace, pink, stoneup, wtent, sewerglobe, fall}, R.npcSpots.fosse, R.givers sw_barrels,
//     R.s231 (SEWERS-231, its pieces placed on this plan: sewers231.js buildHall231 ctx.L) as the old hall's.
//   SEWER161 the plan in the hall's own metres, for the tests
import * as THREE from 'three';
import { MAT, M, rbox, plane, cyl, sphere, torus, lathe, pipe, canvasTex, softMat, Kit, barrel, crate, pipeline, valveWheel } from './props.js';
import { blueRocks } from './interiors.js';
import { RoomBuilder } from './interiors.js';
import { stepMat } from '../engine/textures.js';

// ================================================================ the sewers' hall (LBA2 scene 17)
// plan → ours: x = −19 + (plan x − 4.0) × 0.95, z = −18 + (plan z − 1.6) × 0.95 (S17's box 4.0…44.0 × 1.6…39.6)
export const SEWER161 = (() => {
  const W = 38, D = 36, X0 = -W / 2, X1 = W / 2, Z0 = -D / 2, Z1 = D / 2;
  return { W, D, X0, X1, Z0, Z1, H: 6.2, T: 0.7, U: 1.65, ISL: 0.45, PLAT: 1.15,
    // the walkable floors [x0, z0, x1, z1, top] (also R.bounds)
    north: [X0, Z0, 2.8, -15.4], nwLand: [X0, -15.4, -16.6, -13.0], west: [X0, -10.0, -16.6, 2.2],
    neLand: [5.8, Z0, X1, -13.0], east: [14.6, -13.0, X1, Z1], south: [X0, 15.6, 14.6, Z1], swLand: [X0, 7.4, -14.4, 15.6],
    island: [-11.4, -1.0, 4.3, 9.6], plat: [-3.8, -5.6, 4.3, 1.4], pier: [-1.6, -8.6, -0.2, -5.6],
    // the gangways (timber, over S17's rafts): west (to the gate's walkway), east, south; the causeway (stone, south-west)
    gw: [-16.6, 0.6, -11.4, 2.0], ge: [4.3, 3.8, 14.6, 5.2], gs: [-2.9, 9.6, -1.5, 15.6], cw: [-14.4, 7.8, -11.4, 9.4],
    gate: { z: -0.8, w: 1.6, h: 2.4 }, tent: { z: 14.0, w: 1.1, h: 2.1 },
    arches: [{ x: 7.4, w: 1.3, h: 2.0 }, { x: 9.9, w: 1.6, h: 2.4 }, { x: 12.3, w: 1.2, h: 2.0 }],
    tower: { x0: -10.1, x1: -6.3, z0: 2.8, z1: 6.6, h: 2.5 }, winch: { x: -10.3, z: -0.35 },   // (the tower: the owner 17.12, "move it a bit back": toward the island's back corner)
    lifts: { street: { x: 15.6, z: -16.2 }, terrace: { x: -16.9, z: -16.7 } },
    // SEWERS-231 on this plan (sewers231.js ctx.L): the culvert in the north walkway's face, the wheel on the platform,
    // the footing along the west walkway's face
    s231: { CU: 1.6, CZ: -15.4, WHEEL: { x: 1.6, z: -4.9 }, FOOT: { x0: -16.6, x1: -15.4, z0: -9.6, z1: -4.5, top: -0.9 }, LOCKER: { z: -8.4, w: 0.8, y0: -0.9, y1: -0.2 }, JET: { z: -6.1, y: -0.5 } },
  };
})();

const WY = -0.55, BASE = -1.6;
// a sealed wall's brick (the council's work: pale new courses), and the Water Works' plates
const brickT = () => M('s161_brickT', () => canvasTex(256, 256, (c, W, H) => { c.fillStyle = '#5e5850'; c.fillRect(0, 0, W, H); c.fillStyle = '#8a8276'; for (let r = 0; r < 16; r++) for (let i = -1; i < 5; i++) c.fillRect(i * 64 + (r % 2) * 32 + 2, r * 16 + 2, 60, 12); c.fillStyle = 'rgba(30,28,24,0.22)'; for (let i = 0; i < 50; i++) c.fillRect((i * 53) % W, (i * 97) % H, 7, 3); }));
const boardT = (lines, bg, ink, w = 256, h = 120) => canvasTex(w, h, (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.strokeStyle = ink; c.lineWidth = 5; c.strokeRect(6, 6, W - 12, H - 12); c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'middle'; lines.forEach((l, i) => { c.font = `bold ${i ? 17 : 24}px serif`; c.fillText(l, W / 2, H * (0.3 + i * (0.5 / Math.max(1, lines.length - 1)))); }); });
const gaugeT = () => M('s161_gaugeT', () => canvasTex(64, 256, (c, W, H) => { c.fillStyle = '#e8e4d8'; c.fillRect(0, 0, W, H); for (let i = 0; i < 16; i++) { c.fillStyle = i % 4 === 0 ? '#a8302a' : '#2a2a2a'; c.fillRect(4, i * 16 + 2, i % 4 === 0 ? 40 : 22, 4); } c.fillStyle = '#1c3550'; c.font = 'bold 14px sans-serif'; c.fillText('W', 46, 18); c.fillText('W', 46, 34); }));

export function buildSewer161(scene, physics, K) {
  const O = SEWER161, { W, D, X0, X1, Z0, Z1, H, T, U, ISL, PLAT } = O;
  const B = new RoomBuilder(scene, physics, 'sewer', K.at.x, K.at.z), R = B.room, k = B.k;
  R.view = 15.5; R.follow = 0.8; R.cave = true; R.music = 'cave'; R.surface = 'stone';
  R.sounds = [{ kind: 'water', ...B.world(0, 2), r: 40, vol: 0.5 }];
  const { stoneM, rubbleM, capM, paveM, ironM, rustM } = K;

  // ---- the water: one plane over the whole basin (OLD-WATER's, baked once the stone is built: below)
  const wm = K.OW ? K.sewersWaterMat() : K.waterM(), owRects = K.OW ? [] : null;
  const waterMesh = new THREE.Mesh(new THREE.PlaneGeometry(W, D).rotateX(-Math.PI / 2), wm);
  waterMesh.position.set(0, WY, 0); waterMesh.receiveShadow = !K.OW; waterMesh.name = 'sw_water'; B.group.add(waterMesh);
  if (!K.OW) { wm.map.repeat.set(W / 6, D / 6); R.updaters.push((dt, t) => { wm.map.offset.set(t * 0.012, t * 0.007); }); }

  // ---- stone masses (sewers.js's: a block from under the water to `top`, paved, a coping lip) and stairs
  R.bounds = [];
  const floorBox = (x0, z0, x1, z1) => R.bounds.push({ x0: B.cx + x0, x1: B.cx + x1, z0: B.cz + z0, z1: B.cz + z1 });
  let massN = 0;
  const mass = (x0, z0, x1, z1, top, { pave = true, col = true, lip = true, stair = false, bound = true } = {}) => {
    const w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, h = top - 0.1 - BASE;
    if (owRects) owRects.push([x0, z0, x1, z1, top]);
    const sm = stair ? stepMat : (m) => m;
    k.add(new THREE.BoxGeometry(w, h, d), sm(rubbleM()), cx, BASE + h / 2, cz);
    if (lip) k.add(rbox(w + 0.08, 0.12, d + 0.08, 0.035), sm(capM()), cx, top - 0.07 + (massN++ % 3) * 0.004, cz);
    if (pave) k.add(new THREE.BoxGeometry(w - 0.06, 0.04, d - 0.06), sm(paveM()), cx, top - 0.005, cz);
    if (col) B.col(cx, cz, w / 2, d / 2, top, stair ? { stair: true } : {});
    if (bound && col) floorBox(x0, z0, x1, z1);
  };
  const stairs = (x0, z0, x1, z1, dir, hi, lo, n) => {
    const alongX = dir[1] === 'x', sgn = dir[0] === '+' ? 1 : -1, L = alongX ? x1 - x0 : z1 - z0, run = L / n;
    for (let i = 0; i < n; i++) {
      const top = hi - ((hi - lo) * (i + 1)) / (n + 1), s0 = sgn > 0 ? i * run : L - (i + 1) * run;
      const [a0, b0, a1, b1] = alongX ? [x0 + s0, z0, x0 + s0 + run, z1] : [x0, z0 + s0, x1, z0 + s0 + run];
      mass(a0, b0, a1, b1, top, { stair: true, col: false });
      const ox = alongX ? 0.12 : 0, oz = alongX ? 0 : 0.12;   // (STUCK-230: each tread's collider runs into its neighbours)
      B.col((a0 + a1) / 2, (b0 + b1) / 2, (a1 - a0) / 2 + ox, (b1 - b0) / 2 + oz, top, { stair: true });
    }
    if (hi > 0.1 || lo > -0.1) floorBox(x0, z0, x1, z1);
  };
  const M4 = (r, top, o) => mass(r[0], r[1], r[2], r[3], top, o);
  // the raised north walkway with its two lifts, its landing in the north-west and the stairs down to the west walkway
  M4(O.north, U); M4(O.nwLand, U);
  stairs(X0, -13.0, -16.6, -10.0, '+z', U, 0, 6);
  M4(O.west, 0);
  // the stairs down east to the north-east landing (under the colonnade), the east walkway, the south walkway, the
  // south-west landing where the tent's stair comes in
  stairs(2.8, Z0, 5.8, -15.4, '+x', U, 0, 6);
  M4(O.neLand, 0); M4(O.east, 0); M4(O.south, 0); M4(O.swLand, 0);
  // the island: its paved floor, the raised platform in its north-east (two steps down on its south side), the gauge pier
  M4(O.island, ISL); M4(O.plat, PLAT);
  stairs(-1.0, 1.4, 1.0, 2.6, '+z', PLAT, ISL, 2);
  M4(O.pier, PLAT, { lip: true });
  // the causeway from the south-west landing to the island: a stone bridge on a pier, an arch each side of it
  M4(O.cw, 0, { lip: false });
  { const [x0, z0, x1, z1] = O.cw, px = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    k.add(rbox(0.7, -BASE - 0.2, z1 - z0 + 0.2, 0.04), stoneM(), px, BASE / 2 - 0.1, cz);
    for (const [a, b] of [[x0, px - 0.35], [px + 0.35, x1]]) for (const z of [z0 + 0.02, z1 - 0.02]) k.add(torus((b - a) / 2, 0.09, 4, 14, Math.PI), capM(), (a + b) / 2, -0.55, z, 0);
    for (const z of [z0 + 0.05, z1 - 0.05]) { k.add(rbox(x1 - x0, 0.32, 0.22, 0.05), capM(), px, 0.16, z); B.col(px, z, (x1 - x0) / 2, 0.11, 0.32, { block: true }); } }

  // ---- the gangways: Water Works timber on iron legs, S17's old raft under each (moored), rope rails both sides
  const plank = M('s161_plank', () => MAT.planks('honey')), beam = MAT.wood('dark'), rope = MAT.paint('#a89068', 0.9);
  const gangway = (r, raft) => {
    const [x0, z0, x1, z1] = r, alongX = x1 - x0 > z1 - z0, L = alongX ? x1 - x0 : z1 - z0, w = alongX ? z1 - z0 : x1 - x0;
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, ry = alongX ? 0 : Math.PI / 2;
    k.at(cx, 0, cz, ry, () => {
      for (let s = -L / 2 + 0.12; s < L / 2 - 0.05; s += 0.27) k.add(rbox(0.24, 0.06, w - 0.04, 0.012), plank, s, -0.03, 0, 0, { jit: true });
      for (const v of [-1, 1]) k.add(rbox(L, 0.16, 0.12, 0.02), beam, 0, -0.14, v * (w / 2 - 0.08));
      for (let s = -L / 2 + 0.6; s < L / 2 - 0.4; s += 1.6) for (const v of [-1, 1]) { k.add(rbox(0.1, 0.1 - BASE - 0.2, 0.1, 0.01), ironM(), s, (BASE - 0.2) / 2, v * (w / 2 - 0.12)); }
      // the rope rails: posts with iron caps every 1.3 m, two ropes
      const n = Math.max(2, Math.round(L / 1.3));
      for (const v of [-1, 1]) {
        for (let i = 0; i <= n; i++) { const s = -L / 2 + 0.15 + (L - 0.3) * i / n; k.add(rbox(0.09, 1.0, 0.09, 0.015), beam, s, 0.5, v * (w / 2 - 0.05)); k.add(sphere(0.055, 8, 6), ironM(), s, 1.03, v * (w / 2 - 0.05)); }
        for (const y of [0.55, 0.92]) k.add(cyl(0.018, 0.018, L - 0.3, 5), rope, 0, y, v * (w / 2 - 0.05), 0, { rz: Math.PI / 2 });
      }
      if (raft) {   // (S17's wooden platform, moored under the deck: logs lashed on floats)
        const rl = Math.min(2.6, L - 1.4), rw = w + 1.4;
        for (let i = 0; i < 7; i++) k.add(cyl(0.13, 0.13, rw, 8), MAT.wood(i % 2 ? 'dark' : 'honey'), -rl / 2 + 0.2 + i * (rl - 0.4) / 6, WY + 0.06, 0, 0, { rx: Math.PI / 2 });
        for (const v of [-1, 1]) k.add(rbox(rl, 0.06, 0.08, 0.01), beam, 0, WY + 0.2, v * (rw / 2 - 0.3));
        for (const v of [-1, 1]) k.add(cyl(0.2, 0.2, rl - 0.2, 10), MAT.paint('#6e4532', 0.8), 0, WY - 0.08, v * (rw / 2 - 0.35), 0, { rz: Math.PI / 2 });
      }
    });
    B.col(cx, cz, (x1 - x0) / 2, (z1 - z0) / 2, 0, { seeThrough: true });
    floorBox(x0, z0, x1, z1);
    for (const v of [-1, 1]) {   // (the rails hold him on: see-through, not stood on)
      const [ax, az] = alongX ? [cx, cz + v * (w / 2 - 0.05)] : [cx + v * (w / 2 - 0.05), cz];
      B.col(ax, az, alongX ? L / 2 - 0.25 : 0.06, alongX ? 0.06 : L / 2 - 0.25, 1.1, { seeThrough: true, noStand: true });
    }
  };
  gangway(O.gw, true); gangway(O.ge, true); gangway(O.gs, true);

  // ---- the walls: the tall far walls (north, west), the low near rims (south, east)
  const wallBox = (x0, x1, z0, z1, y0, y1, m = stoneM()) => k.add(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), m, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  const brick = M('s161_brick', () => new THREE.MeshStandardMaterial({ map: brickT(), roughness: 0.95, emissive: '#ffffff', emissiveMap: brickT(), emissiveIntensity: 0.22 }));
  {   // north: three arches at floor level behind the colonnade, bricked up by the council
    let x = X0 - T;
    for (const a of O.arches) { wallBox(x, a.x - a.w / 2, Z0 - T, Z0, BASE, H); wallBox(a.x - a.w / 2, a.x + a.w / 2, Z0 - T, Z0, a.h, H); x = a.x + a.w / 2; }
    wallBox(x, X1 + T - 0.01, Z0 - T, Z0, BASE, H);
    for (const a of O.arches) {
      k.add(torus(a.w / 2 + 0.06, 0.11, 5, 16, Math.PI), capM(), a.x, a.h - a.w / 2 + 0.05, Z0 + 0.04);
      for (const s of [-1, 1]) k.add(rbox(0.22, a.h - a.w / 2 + 0.05, 0.16, 0.03), capM(), a.x + s * (a.w / 2 + 0.06), (a.h - a.w / 2 + 0.05) / 2, Z0 + 0.04);
      wallBox(a.x - a.w / 2, a.x + a.w / 2, Z0 - T, Z0 - 0.35, BASE, a.h, brick);   // (the council's brick, set back in the arch)
      for (let bx = a.x - a.w / 2 + 0.15; bx < a.x + a.w / 2 - 0.05; bx += 0.2) k.add(cyl(0.022, 0.022, a.h - 0.1, 5), rustM(), bx, (a.h - 0.1) / 2, Z0 - 0.2);
      for (const y of [0.5, 1.3]) k.add(rbox(a.w, 0.05, 0.05, 0.01), rustM(), a.x, y, Z0 - 0.2);
    }
    const mid = O.arches[1];
    k.add(rbox(0.86, 0.5, 0.04, 0.01), MAT.brass(), mid.x, 1.1, Z0 - 0.3);
    k.add(plane(0.8, 0.44), MAT.map(boardT(['SEALED BY THE COUNCIL', 'NO WAY THROUGH', 'CITADEL WORKS'], '#4a3a1a', '#f0d890'), 0.6), mid.x, 1.1, Z0 - 0.275);
    B.col(0, Z0 - T / 2, W / 2 + T, T / 2, H);
  }
  {   // west: the treasure room's gate (S17's wooden door, mid-depth) and the tent's stair (S17's gap, south-west)
    const G = O.gate, E = O.tent, g0 = G.z - G.w / 2, g1 = G.z + G.w / 2, w0 = E.z - E.w / 2, w1 = E.z + E.w / 2;
    wallBox(X0 - T, X0, Z0 - T, g0, BASE, H); wallBox(X0 - T, X0, g0, g1, G.h, H);
    wallBox(X0 - T, X0, g1, w0, BASE, H); wallBox(X0 - T, X0, w0, w1, E.h, H);
    wallBox(X0 - T, X0, w1, Z1 + T - 0.01, BASE, H);
    k.add(torus(G.w / 2 + 0.06, 0.11, 5, 16, Math.PI), capM(), X0 + 0.04, G.h - G.w / 2 + 0.05, G.z, Math.PI / 2);
    for (const s of [-1, 1]) k.add(rbox(0.16, G.h - G.w / 2 + 0.05, 0.22, 0.03), capM(), X0 + 0.04, (G.h - G.w / 2 + 0.05) / 2, G.z + s * (G.w / 2 + 0.06));
    wallBox(X0 - T - 1.6, X0 - T, g0 - 0.3, g0, 0, G.h); wallBox(X0 - T - 1.6, X0 - T, g1, g1 + 0.3, 0, G.h);
    wallBox(X0 - T - 1.6, X0 - T, g0, g1, G.h, G.h + 0.3); wallBox(X0 - T - 1.6, X0, g0, g1, BASE, 0, rubbleM());
    k.add(plane(G.w, G.h), MAT.flat('#14181a', 1), X0 - T - 1.58, G.h / 2, G.z, Math.PI / 2);
    for (const s of [-1, 1]) k.add(sphere(0.06, 8, 6), MAT.glow('#ffe0a0', '#ffb040', 1.4), X0 - T - 1.5, 1.7, G.z + s * 0.55);   // (the treasure room's candles, seen down the passage)
    B.col(X0 - T / 2, (Z0 - T + g0) / 2, T / 2, (g0 - Z0 + T) / 2, H);
    B.col(X0 - T / 2, (g1 + Z1 + T) / 2, T / 2, (Z1 + T - g1) / 2, H);
    B.col(X0 - T - 0.8, g0 - 0.15, 0.8, 0.15, H); B.col(X0 - T - 0.8, g1 + 0.15, 0.8, 0.15, H);
    B.col(X0 - T - 1.3, G.z, 0.3, G.w / 2 + 0.2, H);
    B.col(X0 - (T + 1.6) / 2, G.z, (T + 1.6) / 2, G.w / 2 + 0.3, 0, { seeThrough: true });
    // the tent's stair: an open arch, treads rising west into the dark
    k.add(plane(E.w, E.h + 0.6), MAT.flat('#14181a', 1), X0 - T - 1.2, E.h / 2 + 0.3, E.z, Math.PI / 2);
    for (let i = 0; i < 4; i++) k.add(rbox(0.3, 0.2 * (i + 1), E.w, 0.02), rubbleM(), X0 - T + 0.15 - i * 0.3, 0.1 * (i + 1), E.z);
    for (const s of [-1, 1]) k.add(rbox(0.14, E.h - E.w / 2 + 0.05, 0.22, 0.03), capM(), X0 + 0.04, (E.h - E.w / 2 + 0.05) / 2, E.z + s * (E.w / 2 + 0.06));
    k.add(torus(E.w / 2 + 0.06, 0.11, 5, 16, Math.PI), capM(), X0 + 0.04, E.h - E.w / 2 + 0.05, E.z, Math.PI / 2);
  }
  // near rims (low: the camera sees over them), coped
  const RIM = 0.55;
  wallBox(X0 - T, X1 + T, Z1, Z1 + T, BASE, RIM, rubbleM());
  wallBox(X1, X1 + T, Z0 - T, Z1, BASE, RIM, rubbleM());
  k.add(rbox(W + 2 * T + 0.06, 0.12, T + 0.08, 0.04), capM(), 0, RIM + 0.05, Z1 + T / 2);
  k.add(rbox(T + 0.08, 0.12, D + T + 0.06, 0.04), capM(), X1 + T / 2, RIM + 0.056, -T / 2);
  B.col(0, Z1 + T / 2, W / 2 + T, T / 2, 1.4);
  B.col(X1 + T / 2, 0, T / 2, D / 2 + T, 1.4);
  // the far walls' masonry: buttresses, a string course, a plinth course at the water, the cap
  for (const x of [-13.5, -8.5, -3.5, 1.5]) { k.add(rbox(0.6, H - U, 0.24, 0.04), stoneM(), x, U + (H - U) / 2, Z0 + 0.12); B.col(x, Z0 + 0.12, 0.3, 0.13, H); }
  for (const x of [8.65, 11.1]) { k.add(rbox(0.5, H, 0.22, 0.04), stoneM(), x, H / 2, Z0 + 0.11); B.col(x, Z0 + 0.11, 0.25, 0.12, H); }
  for (const z of [-7.0, -3.0, 4.5, 10.5]) { k.add(rbox(0.24, H - BASE, 0.6, 0.04), stoneM(), X0 + 0.12, (H + BASE) / 2, z); B.col(X0 + 0.12, z, 0.13, 0.3, H); }
  k.add(rbox(W + T, 0.16, 0.18, 0.04), capM(), 0, 3.9, Z0 + 0.09);
  k.add(rbox(0.18, 0.16, D + T, 0.04), capM(), X0 + 0.09, 3.9, 0);
  k.add(rbox(W + 2 * T + 0.1, 0.22, T + 0.16, 0.05), capM(), 0, H + 0.08, Z0 - T / 2);
  k.add(rbox(T + 0.16, 0.22, D + 2 * T + 0.1, 0.05), capM(), X0 - T / 2, H + 0.086, 0);
  // the corner pillars with their gargoyles (the far ones tall, the near ones short)
  const garg = K.gargoyleGeo();
  const corner = (x, z, top, face) => {
    k.add(cyl(0.42, 0.48, top - BASE, 10), stoneM(), x, (top + BASE) / 2, z);
    k.add(cyl(0.52, 0.52, 0.16, 10), capM(), x, top + 0.08, z);
    k.add(garg, softMat, x + Math.sin(face) * 0.28, top + 0.16, z + Math.cos(face) * 0.28, face, { sx: 1.25, sy: 1.25, sz: 1.25 });
    B.ccol(x, z, 0.5, top + 0.4);
  };
  corner(X0 + 0.3, Z0 + 0.3, H - 0.4, Math.PI / 4);
  corner(X1 + T / 2, Z0 + 0.3, H - 0.4, -Math.PI / 4);
  corner(X0 + 0.3, Z1 + T / 2, 1.5, Math.PI * 0.75);
  corner(X1 + T / 2, Z1 + T / 2, 1.5, -Math.PI * 0.75);

  // ---- the colonnade before the bricked arches (north-east), gargoyles on its end columns
  const cols = [6.4, 8.65, 11.1, 13.4], cz = -13.55, ch = 2.8;
  for (const x of cols) {
    k.add(rbox(0.7, 0.25, 0.7, 0.04), capM(), x, 0.125, cz);
    k.add(lathe([[0.3, 0], [0.27, 0.1], [0.25, ch - 0.6], [0.27, ch - 0.45], [0.36, ch - 0.35], [0.36, ch - 0.25]], 12), stoneM(), x, 0.25, cz);
    B.ccol(x, cz, 0.34, ch + 0.3);
  }
  k.add(rbox(cols[3] - cols[0] + 0.8, 0.32, 0.5, 0.05), capM(), (cols[0] + cols[3]) / 2, ch + 0.16, cz);
  for (const [x, f] of [[cols[0], Math.PI * 0.85], [cols[3], Math.PI * 1.15]]) k.add(garg, softMat, x, ch + 0.32, cz + 0.1, f);

  // ---- railings (twelve years: half of them rusty)
  const rail = (pts, y, o) => K.railing(B, k, pts, y, o);
  rail([[-16.55, -12.95], [-16.55, -15.45], [-9.0, -15.45]], U, { rusty: true });
  rail([[-9.0, -15.45], [-4.0, -15.45], [2.75, -15.45]], U);
  rail([[5.85, -13.05], [10.0, -13.05], [14.55, -13.05]], 0, { rusty: true });
  rail([[-3.75, -0.8], [-3.75, -5.55], [-1.65, -5.55]], PLAT);
  rail([[-0.15, -5.55], [4.25, -5.55], [4.25, 1.35]], PLAT, { rusty: true });
  rail([[-1.55, -8.55], [-1.55, -5.6]], PLAT); rail([[-0.25, -8.55], [-0.25, -5.6]], PLAT);
  rail([[-1.55, -8.55], [-0.25, -8.55]], PLAT, { rusty: true });

  // ---- DOORS-LBA2 #2, #4: the two lifts' feet, at the north walkway's ends (S17's Elevator1 and Elevator2)
  const LS = { ...K.HATCHES.street, hall: O.lifts.street }, LT = { ...K.HATCHES.terrace, hall: O.lifts.terrace };
  const NE = LS.hall, NW = LT.hall;
  const liftNE = K.liftFoot(B, k, LS, 0, H, true); K.liftFoot(B, k, LT, U, H, false);

  // ---- the tower on the island (S17's tower in its middle: our well-house, the globe room's door in its south face)
  const WH = O.tower, whx = (WH.x0 + WH.x1) / 2, whz = (WH.z0 + WH.z1) / 2, gdoor = { w: 1.0, h: 1.85 };
  {
    const y0 = ISL, w = WH.x1 - WH.x0, d = WH.z1 - WH.z0, door = gdoor, tw = 0.4;
    wallBox(WH.x0, WH.x0 + tw, WH.z0, WH.z1, y0, y0 + WH.h, rubbleM());
    wallBox(WH.x1 - tw, WH.x1, WH.z0, WH.z1, y0, y0 + WH.h, rubbleM());
    wallBox(WH.x0 + tw, WH.x1 - tw, WH.z0, WH.z0 + tw, y0, y0 + WH.h, rubbleM());
    wallBox(WH.x0 + tw, whx - door.w / 2, WH.z1 - tw, WH.z1, y0, y0 + WH.h, rubbleM());
    wallBox(whx + door.w / 2, WH.x1 - tw, WH.z1 - tw, WH.z1, y0, y0 + WH.h, rubbleM());
    wallBox(whx - door.w / 2, whx + door.w / 2, WH.z1 - tw, WH.z1, y0 + door.h, y0 + WH.h, rubbleM());
    k.add(new THREE.BoxGeometry(w - 0.8, 0.02, d - 0.8), MAT.flat('#121516', 1), whx, y0 + 0.02, whz);
    // a plinth course round its foot; its stepped top, open in the middle (the shaft goes on up)
    k.add(rbox(w + 0.12, 0.22, d + 0.12, 0.04), capM(), whx, y0 + 0.11, whz);
    for (const [i, inset] of [[0, -0.1], [1, 0.22], [2, 0.5]]) {
      const yy = y0 + WH.h + i * 0.2, ww = w - 2 * inset, dd = d - 2 * inset, hole = 1.2;
      k.add(new THREE.BoxGeometry(ww, 0.2, (dd - hole) / 2), capM(), whx, yy + 0.1, whz - (dd + hole) / 4);
      k.add(new THREE.BoxGeometry(ww, 0.2, (dd - hole) / 2), capM(), whx, yy + 0.1, whz + (dd + hole) / 4);
      k.add(new THREE.BoxGeometry((ww - hole) / 2, 0.2, hole), capM(), whx - (ww + hole) / 4, yy + 0.1, whz);
      k.add(new THREE.BoxGeometry((ww - hole) / 2, 0.2, hole), capM(), whx + (ww + hole) / 4, yy + 0.1, whz);
    }
    k.add(new THREE.BoxGeometry(1.2, 0.02, 1.2), MAT.flat('#0e1112', 1), whx, y0 + WH.h + 0.3, whz);   // (the shaft's dark, a little way down)
    // the door's stone frame, the Water Works' plate beside it
    k.add(torus(door.w / 2 + 0.05, 0.08, 4, 12, Math.PI), capM(), whx, y0 + door.h - 0.02, WH.z1 + 0.02);
    for (const s of [-1, 1]) k.add(rbox(0.16, door.h, 0.14, 0.03), capM(), whx + s * (door.w / 2 + 0.05), y0 + door.h / 2, WH.z1 + 0.02);
    k.add(plane(0.5, 0.32), K.plaqueM(), whx + door.w / 2 + 0.5, y0 + 1.55, WH.z1 + 0.01);
    B.col(whx, WH.z0 + 0.45, w / 2, 0.45, y0 + WH.h + 0.6);
    B.col(WH.x0 + 0.2, whz, 0.2, d / 2, y0 + WH.h + 0.6);
    B.col(WH.x1 - 0.2, whz, 0.2, d / 2, y0 + WH.h + 0.6);
    B.col(whx - door.w / 2 - (w - door.w) / 4, WH.z1 - 0.2, (w - door.w) / 4, 0.2, y0 + WH.h + 0.6);
    B.col(whx + door.w / 2 + (w - door.w) / 4, WH.z1 - 0.2, (w - door.w) / 4, 0.2, y0 + WH.h + 0.6);
  }
  // the project's heat pipe: up out of the tower's shaft, slung overhead (he walks under it) north along the island's
  // west edge on two tall iron stands, and down into the blue valve box bolted onto the old gate winch
  const WN = O.winch;
  {
    const py = ISL + WH.h + 0.9, ex = WN.x - 0.55;   // (ex: over the valve box, 0.55 m west of the drum)
    pipeline(k, [[whx, ISL + WH.h + 0.3, whz], [whx, py, whz], [ex, py, whz], [ex, py, WN.z], [ex, ISL + 0.95, WN.z]], 0.1, MAT.copper(), MAT.brass());
    for (const z of [0.4, 3.2]) {
      k.add(rbox(0.1, py - ISL - 0.1, 0.1, 0.01), ironM(), ex - 0.42, (py - 0.1 + ISL) / 2, z);
      k.add(rbox(0.6, 0.07, 0.1, 0.01), ironM(), ex - 0.15, py - 0.14, z);
      k.add(rbox(0.24, 0.08, 0.24, 0.02), capM(), ex - 0.42, ISL + 0.04, z);
      B.ccol(ex - 0.42, z, 0.1, py);
    }
  }
  // the winch (its drum on two iron frames, as before), turned a quarter: its chain runs west over the water to the gate
  const valve = new THREE.Group(); valve.position.set(WN.x, 0, WN.z); valve.rotation.y = Math.PI / 2; B.group.add(valve);
  k.at(WN.x, 0, WN.z, Math.PI / 2, () => {
    const y = ISL;
    for (const s of [-1, 1]) {
      k.add(rbox(0.08, 0.95, 0.08, 0.01), ironM(), s * 0.45, y + 0.47, -0.2, 0, { rz: s * 0.15 });
      k.add(rbox(0.08, 0.95, 0.08, 0.01), ironM(), s * 0.45, y + 0.47, 0.2, 0, { rz: s * 0.15 });
      k.add(rbox(0.1, 0.06, 0.5, 0.01), ironM(), s * 0.4, y + 0.9, 0);
    }
    k.add(cyl(0.2, 0.2, 0.75, 12), rustM(), 0, y + 0.92, 0, 0, { rz: Math.PI / 2 });
    for (const s of [-1, 1]) k.add(torus(0.21, 0.025, 4, 14), ironM(), s * 0.36, y + 0.92, 0, Math.PI / 2);
  });
  { const vk = new Kit(valve);
    vk.add(rbox(0.5, 0.55, 0.42, 0.04), MAT.paint('#3a5a8a', 0.5), 0, ISL + 0.65, -0.55);
    vk.add(sphere(0.05, 8, 6), MAT.glow('#9ff4ff', '#35d8ff', 1.8), 0.26, ISL + 0.78, -0.55);
    vk.at(0, ISL + 0.98, -0.55, 0, () => valveWheel(vk, { r: 0.15, color: '#b8302a' }));
    vk.add(rbox(0.06, 0.06, 0.8, 0.01), MAT.paint('#3a5a8a', 0.5), 0.0, ISL + 0.86, -0.1, 0, { rx: 0.35 });
    vk.flush(); }
  B.col(WN.x - 0.3, WN.z, 0.52, 0.47, ISL + 1.2);
  const G = O.gate, chainEnd = [X0 + 0.25, G.h + 0.45, G.z];
  { const a = [WN.x - 0.1, ISL + 1.1, WN.z], b = chainEnd, n = 22, pts = [];
    for (let i = 0; i <= n; i++) { const t = i / n; pts.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - 0.8 * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]); }
    k.add(pipe(pts, 0.03, 0.12, 5), ironM(), 0, 0, 0);
    k.add(cyl(0.12, 0.12, 0.12, 10), ironM(), b[0] + 0.05, b[1], b[2], 0, { rz: Math.PI / 2 }); }
  // the gate: a rusted portcullis that rises when the winch turns
  const gate = new THREE.Group(); gate.position.set(X0 - 0.3, 0, G.z); gate.rotation.y = Math.PI / 2; B.group.add(gate);
  { const gk = new Kit(gate);
    for (let bx = -G.w / 2 + 0.1; bx < G.w / 2; bx += 0.19) { gk.add(cyl(0.026, 0.026, G.h, 5), rustM(), bx, G.h / 2, 0); gk.add(lathe([[0.001, 0], [0.03, 0.02], [0.001, 0.1]], 4), rustM(), bx, -0.08, 0, 0, { rx: Math.PI }); }
    for (const y of [0.4, 1.2, 2.0]) gk.add(rbox(G.w - 0.04, 0.07, 0.06, 0.01), rustM(), 0, y, 0);
    gk.flush(); }
  const gateCol = B.col(X0 - 0.3, G.z, 0.1, G.w / 2 + 0.05, H);
  R.exits.push({ ...B.world(X0 - 0.75, G.z), r: 0.55, room: 'sewervault' });
  R.entries = { sewervault: { ...B.world(X0 + 1.6, G.z), a: Math.PI / 2 } };

  // ---- the ways in and out (as before: story/sewers.js says which are open)
  const lock = new THREE.Group(); lock.position.set(liftNE.lp.x - 0.05, 0.62, liftNE.lp.z); B.group.add(lock);
  { const lk = new Kit(lock); lk.add(rbox(0.09, 0.11, 0.05, 0.01), MAT.brass(), 0, 0, 0); lk.add(torus(0.035, 0.009, 4, 10, Math.PI), ironM(), 0, 0.06, 0); lk.add(cyl(0.01, 0.01, 0.2, 4), ironM(), 0.03, 0.1, 0, 0, { rz: 1.2 }); lk.flush(); }
  const CB = { x: NW.x + 0.3, z: NW.z + LT.S + 0.09 };
  const catchBar = new THREE.Group(); catchBar.position.set(CB.x, U + 0.55, CB.z); catchBar.rotation.y = Math.PI; B.group.add(catchBar);
  { const ck = new Kit(catchBar); ck.add(rbox(0.6, 0.07, 0.07, 0.01), ironM(), -0.25, 0, 0); ck.add(rbox(0.07, 0.16, 0.07, 0.01), ironM(), 0.02, 0.06, 0); ck.add(sphere(0.035, 8, 6), MAT.brass(), 0.02, 0.15, 0); ck.flush(); }
  const leaf = new THREE.Group(); leaf.position.set(whx - gdoor.w / 2 + 0.04, ISL, WH.z1 - 0.1); B.group.add(leaf);
  { const lk = new Kit(leaf), w = gdoor.w - 0.08, h = gdoor.h - 0.04;
    lk.add(rbox(w, h, 0.07, 0.01), MAT.paint('#1c3550', 0.6), w / 2, h / 2, 0);
    lk.add(torus(0.18, 0.03, 4, 5), MAT.brass(), w / 2, 1.3, 0.05);
    lk.add(rbox(0.1, 0.14, 0.04, 0.01), MAT.brass(), w - 0.15, 0.95, 0.05);
    lk.flush(); }
  const leafCol = B.col(whx, WH.z1 - 0.15, gdoor.w / 2, 0.12, ISL + gdoor.h);
  const sm = (t) => t * t * (3 - 2 * t);
  const doors = {
    bolt: { t: 0, open: false, apply: (t) => { catchBar.position.x = CB.x + 0.32 * sm(t); catchBar.rotation.z = 0.5 * sm(Math.min(1, t * 2)); } },
    works: { t: 0, open: false, apply: (t) => { lock.visible = t < 0.999; lock.position.y = 0.62 - 0.5 * t * t; lock.rotation.z = 1.2 * t; } },
    globe: { t: 0, open: false, apply: (t) => { leaf.rotation.y = 1.6 * sm(t); leafCol.enabled = t < 0.5; } },
  };
  const gated = (e) => (on) => { const i = R.exits.indexOf(e); if (on && i < 0) R.exits.push(e); else if (!on && i >= 0) R.exits.splice(i, 1); };
  const exitOn = {
    bolt: gated({ ...B.world(NW.x, NW.z), r: 0.5, to: LT.exit }),
    works: gated({ ...B.world(NE.x, NE.z), r: 0.5, to: LS.exit }),
    globe: gated({ ...B.world(whx, WH.z1 - 0.3), r: 0.55, room: 'sewerglobe' }),
  };
  R.exits.push({ ...B.world(X0 + 0.15, O.tent.z), r: 0.6, room: 'wtent' });   // (S-1: the stair to the tent, always open)
  const street = { ...B.world(NE.x - 0.9, NE.z + 1.5), a: 0 }, terrace = { ...B.world(NW.x + 1.5, NW.z), a: Math.PI / 2 };
  Object.assign(R.entries, {
    street, terrace, pink: street, stoneup: terrace,
    wtent: { ...B.world(X0 + 1.5, O.tent.z), a: Math.PI / 2 },
    sewerglobe: { ...B.world(whx, WH.z1 + 1.1), a: 0 },
    fall: { ...B.world(-1.2, -2.4), a: 0 },   // (S-2: down through the ceiling onto the platform)
  });
  R.spawn = street;
  R.npcSpots = { fosse: { ...B.world(12.4, -15.2), a: 1.2 } };

  // ---- lamps (some dead, twelve years), barrels, blue rocks, spiked rings, plaques
  const lamps = [[-5.2, 9.1, ISL, 1], [-3.4, -5.2, PLAT, 1], [3.9, -5.2, PLAT, 0], [-18.4, -4.0, 0, 1], [-11.0, -17.4, U, 0], [-2.0, -17.4, U, 1],
    [14.0, -17.45, 0, 1], [18.4, -6.0, 0, 1], [18.4, 6.0, 0, 0], [18.4, 13.5, 0, 1], [6.0, 17.4, 0, 1], [-8.0, 17.4, 0, 0], [-18.4, 9.0, 0, 1], [3.9, 9.1, ISL, 0]];
  for (const [x, z, y, lit] of lamps) { K.globeLamp(k, x, y, z, lit); B.ccol(x, z, 0.22, y + 1.5); if (lit) B.light('#8fd0ff', 2.6, 7, x, y + 1.45, z); }
  B.light('#a8b4c0', 3.0, 40, 0, 11, 2); B.light('#a8b4c0', 1.6, 26, -10, 9, -10);   // (the grey daylight down the shafts)
  const brlA = [X1 - 0.38, -12.2];
  for (const [x, z, r, y] of [[...brlA, 0.34, 0], [X1 - 0.36, -11.4, 0.3, 0], [15.25, -8.2, 0.34, 0], [15.3, -7.4, 0.3, 0], [X0 + 0.36, 11.6, 0.34, 0], [-5.0, -0.5, 0.3, ISL]]) {
    B.put(x, z, 0, barrel, { r, h: r * 2.6, pal: 'honey', y, noCol: true }); B.ccol(x, z, r, y + r * 2.6);
  }
  k.at(15.15, 0, -6.4, 0.4, () => barrel(k, { r: 0.22, h: 0.55, pal: 'dark' })); B.ccol(15.15, -6.4, 0.22, 0.55);   // (S17's small barrel)
  R.givers.push({ id: 'sw_barrels', ...B.world(...brlA), y: 0, r: 0.34 + 1.05, top: 0.9, kinds: ['money', 'life'], n: 2 });
  for (const [x, z, s, y] of [[X1 - 0.5, -14.8, 0.8, 0], [-18.3, -8.8, 1.0, 0], [3.6, 7.0, 0.9, ISL], [13.4, 17.2, 0.8, 0], [-15.0, -17.3, 0.8, U], [-15.2, 15.0, 0.9, 0], [18.3, 1.2, 0.8, 0]]) {
    k.add(blueRocks(), softMat, x, y, z, x, { sx: s, sy: s, sz: s }); B.ccol(x, z, 0.42 * s, y + 0.6 * s);
  }
  // spiked rings along the water's edges (none where a gangway or the water stairs meet them)
  const ring = K.spikedRing, F = O.s231.FOOT, skip = (v, a, b) => v > a - 0.4 && v < b + 0.4;
  for (let z = -9.6; z < 1.4; z += 1.25) if (!skip(z, F.z1, F.z1 + 1.6) && !skip(z, O.gw[1], O.gw[3])) ring(k, -16.45, 0, z, z);
  for (let x = -14.0; x < 14.4; x += 1.3) if (!skip(x, O.gs[0], O.gs[2])) ring(k, x, 0, 15.75, x);
  for (let z = -12.2; z < 15.4; z += 1.3) if (!skip(z, O.ge[1], O.ge[3])) ring(k, 14.75, 0, z, -z);
  for (let z = 7.8; z < 15.4; z += 1.25) if (!skip(z, O.cw[1], O.cw[3])) ring(k, -14.55, 0, z, z);
  for (let x = -10.8; x < 4.1; x += 1.3) if (!skip(x, O.gs[0], O.gs[2])) ring(k, x, ISL, 9.45, x);
  const pm = K.plaqueM();
  for (const [x, y, z, ry] of [[-6.5, 3.2, Z0 + 0.02, 0], [16.6, 2.4, Z0 + 0.02, 0], [X0 + 0.02, 1.9, 3.2, Math.PI / 2], [X0 + 0.02, 1.9, -5.0, Math.PI / 2]]) k.add(plane(0.62, 0.39), pm, x, y, z, ry);

  // ---- the Water Works' gauge on the pier's end (a painted level board on a post), a lantern hook
  { const gx = -0.12, gz = -8.2;   // (on the pier's east face, toward the camera; the water's line crosses its marks)
    k.add(rbox(0.12, 3.3, 0.12, 0.02), MAT.wood('dark'), gx + 0.04, 0.35, gz);
    k.add(plane(0.24, 2.2), M('s161_gauge', () => MAT.map(gaugeT(), 0.6)), gx + 0.105, -0.1, gz, Math.PI / 2);
    k.add(rbox(0.07, 0.07, 0.45, 0.01), ironM(), gx + 0.04, 1.95, gz);
    k.add(sphere(0.07, 8, 6), MAT.paint('#b0302c', 0.5), gx + 0.04, 2.05, gz); }
  // ---- the Water Works' work raft, moored under the north walkway (S17's first raft): a hand pump, a hose, a crate
  { const rx = -5.8, rz = -12.6;
    for (let i = 0; i < 9; i++) k.add(cyl(0.14, 0.14, 2.2, 8), MAT.wood(i % 2 ? 'dark' : 'honey'), rx - 1.1 + i * 0.28, WY + 0.08, rz, 0, { rx: Math.PI / 2 });
    for (const v of [-1, 1]) k.add(rbox(2.6, 0.06, 0.1, 0.01), beam, rx, WY + 0.24, rz + v * 0.8);
    k.at(rx - 0.4, WY + 0.25, rz - 0.2, 0.3, () => crate(k, 0.55, { pal: 'honey' }));
    k.add(rbox(0.3, 0.5, 0.3, 0.02), MAT.paint('#3a5a8a', 0.5), rx + 0.5, WY + 0.5, rz + 0.1);
    k.add(cyl(0.025, 0.025, 0.7, 6), ironM(), rx + 0.5, WY + 0.95, rz + 0.1, 0, { rz: 0.6 });
    for (let i = 0; i < 3; i++) k.add(torus(0.28 - i * 0.03, 0.035, 5, 16), MAT.paint('#2a2a2a', 0.8), rx + 0.4, WY + 0.27 + i * 0.07, rz + 0.65, 0, { rx: Math.PI / 2 });
    k.add(pipe([[rx + 0.9, WY + 0.3, rz - 0.6], [rx + 0.9, U + 0.1, -15.3], [rx + 1.1, U + 0.15, -15.6]], 0.015, 0.1, 4), rope, 0, 0, 0); }
  // ---- S17's mushrooms (our own: pale caps in the damp corners, spread in twelve years)
  const shroom = (x, y, z, n, seed) => { for (let i = 0; i < n; i++) { const a = seed + i * 2.3, r = 0.12 + (i % 3) * 0.1, s = 0.55 + ((i * 37 + seed * 11) % 10) / 16, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r;
    k.add(cyl(0.025 * s, 0.035 * s, 0.22 * s, 6), MAT.paint('#d8d0bc', 0.8), px, y + 0.11 * s, pz);
    k.add(lathe([[0.001, 0], [0.12, 0.0], [0.11, 0.04], [0.07, 0.08], [0.001, 0.1]], 10), MAT.paint(i % 2 ? '#b8a888' : '#c8b898', 0.7), px, y + 0.21 * s, pz, 0, { sx: s, sy: s, sz: s }); } };
  shroom(-5.0, U, -17.5, 5, 1); shroom(11.1, 0, -17.55, 6, 2); shroom(18.4, 0, 11.8, 5, 3); shroom(-2.6, 0, 17.5, 4, 4); shroom(5.4, 0, 17.6, 5, 5); shroom(-18.4, 0, 8.2, 4, 6);

  // ---- the knock: the valve box jolts, a ring spreads on the water under the pipe (as before)
  const knockRing = new THREE.Mesh(new THREE.RingGeometry(0.25, 0.32, 24), new THREE.MeshBasicMaterial({ color: '#e8fbff', transparent: true, opacity: 0, depthWrite: false }));
  knockRing.rotation.x = -Math.PI / 2; knockRing.position.set(-12.0, WY + 0.02, WN.z - 0.2); B.group.add(knockRing);
  const H_ = { open: 0, opening: false, knockT: 99, quiet: false };
  R.updaters.push((dt) => {
    H_.knockT += dt;
    const j = H_.knockT < 0.25 ? Math.sin((H_.knockT / 0.25) * Math.PI * 3) * (1 - H_.knockT / 0.25) : 0;
    valve.position.z = WN.z + j * 0.03; valve.rotation.z = j * 0.02;
    const rk = H_.knockT / 1.2;
    knockRing.visible = rk < 1; if (knockRing.visible) { knockRing.scale.setScalar(1 + rk * 4); knockRing.material.opacity = (1 - rk) * 0.5; }
    for (const L of Object.values(doors)) if (L.open && L.t < 1) { L.t = Math.min(1, L.t + dt / 0.8); L.apply(L.t); }
    if (H_.opening && H_.open < 1) { H_.open = Math.min(1, H_.open + dt / 2.4); gate.position.y = G.h * 0.92 * sm(H_.open); if (H_.open >= 1) gateCol.enabled = false; }
  });
  R.hall = {
    valve: { ...B.world(WN.x - 0.55, WN.z + 0.85), y: ISL, face: Math.PI },
    gate: { ...B.world(X0 - 0.3, G.z) },
    knock() { H_.knockT = 0; },
    setValve(b, instant = false) {
      H_.quiet = b;
      if (!b) { H_.open = 0; H_.opening = false; gate.position.y = 0; gateCol.enabled = true; return; }
      H_.opening = true;
      if (instant) { H_.open = 1; gate.position.y = G.h * 0.92; gateCol.enabled = false; }
    },
    get gateOpen() { return H_.open >= 1; },
    bolt: { ...B.world(NW.x + 1.1, NW.z), y: U },
    works: { ...B.world(NE.x - 1.5, NE.z + 0.4), y: 0 },   // (clear of the lift foot's frame)
    gdoor: { ...B.world(whx, WH.z1 + 0.7), y: ISL },
    setDoor(id, b, instant = false) { const L = doors[id]; L.open = b; if (!b || instant) { L.t = b ? 1 : 0; L.apply(L.t); } exitOn[id](b); },
    doorOpen(id) { return doors[id].open && doors[id].t >= 1; },
    splash() {},
  };
  for (const L of Object.values(doors)) L.apply(0);
  if (K.S231) R.s231 = K.buildHall231({ B, k, R, mass, stairs, water: waterMesh, PLAT, U, ISL, capM, L: O.s231 });
  if (K.OW) R.updaters.push(K.sewersBake(wm, owRects, [X0, Z0, X1, Z1], (x, z) => B.world(x, z), WY));
  return B.finish();
}
