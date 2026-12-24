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
//   baggage  the claim hall (LBA2 scene 5, 9.6 × 15.6 m wall to wall): 9.4 × 15.2 m (98 %, 97 %; ours was 9.8 × 24.1,
//            the claim and its downstairs in one two-level hall). S5's one floor: the street door in the long wall, the
//            clerk's counter by the door to the lifts, the parcels' corner at the narrow end. Twelve years on: LBA2's two
//            lifts are one goods lift behind the counter (the council's inspection tag on it), the belt brings Zeelich's
//            parcels up from downstairs, the unclaimed ones wait on a railed bay.
//   bagdown  the downstairs (LBA2 scene 6, 50.4 × 55.6 m): 47.9 × 52.8 m (95 %, 95 %; new). S6's plan: the high deck in
//            the north-west, the middle deck east of it, the low floors round them (the east hall, the south-west hall),
//            the dividing wall with its door, the pushing belts, the lifts and the door to the labyrinth (S16).
//            Twelve years on: the depot sorts Zeelich's parcels here. Stairs replace the old lifts (left standing, chained
//            out of use), the belts are stopped and stacked with parcels, racks line the walls, and the labyrinth's door
//            is bricked up by the council ("SEALED BY THE COUNCIL", as the sewers' passages); LBA2's arrows still point at
//            it. Joined as LBA2 joins them: the claim hall's lift down to the downstairs' north-east corner.
//
// `?rooms161=old` (ORDER-161's one switch): the hall as it was (sewers.js buildHall), the baggage claim as it was
// (baggage.js), no downstairs.
//
// CONTRACT
//   buildSewer161(scene, physics, K) → R   (sewers.js buildHall, with the switch on; K: the sewers' kit and pieces).
//     The same R.hall {valve, gate, knock, setValve, gateOpen, bolt, works, gdoor, setDoor, doorOpen, splash}, R.entries
//     {sewervault, street, terrace, pink, stoneup, wtent, sewerglobe, fall}, R.npcSpots.fosse, R.givers sw_barrels,
//     R.s231 (SEWERS-231, its pieces placed on this plan: sewers231.js buildHall231 ctx.L) as the old hall's.
//   SEWER161 the plan in the hall's own metres, for the tests
//   buildBaggage161(scene, physics, K) → { baggage, bagdown }   (baggage.js buildBaggageRoom, the switch on; K: its kit)
//     baggage: exits 'baggage-out' (the street door), room 'bagdown' (the goods lift); R.entries.bagdown;
//     R.npcSpots.clerk. bagdown: exit room 'baggage' (its lift); R.entries.baggage.
//   BAGGAGE161 the claim hall's plan in BAGGAGE_PLAN's form (baggage.js exports it as BAGGAGE_PLAN with the switch on:
//     roomlife.js's Osk, wave7world.js's back store and story/wave7.js read it); BAGDOWN161 the downstairs' frame
import { CIT2212 } from './finishcit2212.js';
import { DOORSCIT2412, lampStone } from './doorscit2412.js';
import * as THREE from 'three';
import { MAT, M, rbox, plane, cyl, sphere, torus, lathe, pipe, canvasTex, softMat, Kit, barrel, crate, pipeline, valveWheel, railing as railingP, noticeBoard } from './props.js';
import { boxStack, sackPile, hanging, goodsShelf } from './roomdress.js';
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
  // (REVIEW-3, 17.12: the bright flat turquoise read as a swimming pool. A sewer twelve years on, kept by the Water Works:
  //  cleaner than LBA2's, still a sewer: a darker, greener water, less sheen off it, the pale band by the walls fainter.
  //  This hall's own material (sewersWaterMat makes one per call): the old hall, ?rooms161=old, keeps its colour)
  if (K.OW && wm.uniforms) { const U = wm.uniforms; U.uDeep.value.set('#1f4a42'); U.uShallow.value.set('#4e7c68'); U.uBedC.value.set('#363c34'); U.uSky.value.set('#5a6a62'); U.uSunC.value.set('#c8dccc'); U.uLook.value.set(0.8, 0.16, 0.2, 0.3); }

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
    if (!DOORSCIT2412) k.add(plane(E.w, E.h + 0.6), MAT.flat('#14181a', 1), X0 - T - 1.2, E.h / 2 + 0.3, E.z, Math.PI / 2);
    // (DOORS-2412: the blue wash behind the walls stood 0.3 m behind both openings, so each was a flat blue sheet. The
    //  wash is cut out there, below; behind it the passage and the stair, in the light of what they lead to: the
    //  treasure room's candles, the lamps of the tent)
    if (DOORSCIT2412) {
      const xa = X0 - T, side = (z, x0, x1, y0, y1, l0, l1) => [[[x1, y0, z], [x0, y0, z], [x0, y1, z], [x1, y1, z]], [l1, l0, l0 * 0.8, l1 * 0.8]], top = (x0, x1, y, z0, z1, l0, l1) => [[[x1, y, z1], [x0, y, z1], [x0, y, z0], [x1, y, z0]], [l1, l0, l0, l1]], end = (x, y0, y1, z0, z1, l0, l1) => [[[x, y0, z1], [x, y0, z0], [x, y1, z0], [x, y1, z1]], [l0, l0, l1, l1]];
      const F = [], W_ = [], x2 = xa - 1.6, L = (x) => 0.3 + 0.75 * Math.min(1, (xa - x) / 1.5);
      for (let i = 0; i < 3; i++) { const p = xa - 1.6 * i / 3, q = xa - 1.6 * (i + 1) / 3; W_.push(side(g0 + 0.004, p, q, 0, G.h, L(p), L(q))); F.push(top(p, q, 0.006, g0, g1, L(p), L(q))); }
      W_.push(end(x2 + 0.03, 0, G.h, g0, g1, 1.0, 0.7));
      const T1 = 5, x3 = xa + 0.3 - 0.3 * (T1 + 1), M_ = (x) => 0.3 + 0.8 * Math.min(1, Math.max(0, xa - x) / 1.2);
      for (let i = 0; i <= T1; i++) { const p = xa + 0.3 - 0.3 * i, q = p - 0.3, y = 0.2 * (i + 1);
        F.push(top(p, q, y + 0.004, w0, w1, M_(p), M_(q))); F.push(end(p + 0.004, y - 0.2, y, w0, w1, M_(p) * 0.45, M_(p) * 0.6)); }
      for (let i = 0; i < 4; i++) { const p = xa - (xa - x3) * i / 4, q = xa - (xa - x3) * (i + 1) / 4; W_.push(side(w0 + 0.004, p, q, 0, E.h + 0.9, M_(p), M_(q))); }
      W_.push(end(x3 + 0.01, 1.2, E.h + 0.9, w0, w1, 1.1, 0.8));
      wallBox(xa, X0, w0, w1, BASE, 0, rubbleM());   // (its sill: there was nothing underfoot before the first tread)
      lampStone(k, 'w', stoneM().map, W_); lampStone(k, 'f', rubbleM().map, F);
    }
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
  // (REVIEW-3: the far walls ended in a flat cut top over black. Now a cornice finishes them: a moulded course proud of
  //  the face under the cap, corbels under it every 0.9 m, a second thin course below; and beyond the walls the hall's
  //  vault goes on up into a dark blue (an unlit wash, not black), as the sewer's night air)
  for (const [axis, L] of [['x', W + 2 * T], ['z', D + 2 * T]]) {
    const run = (len, hh, dd, y, out, c = 0) => axis === 'x' ? k.add(rbox(len, hh, dd, 0.03), capM(), c, y, Z0 + out) : k.add(rbox(dd, hh, len, 0.03), capM(), X0 + out, y, c);
    run(L, 0.2, 0.34, H - 0.12, 0.15); run(L, 0.07, 0.16, H - 0.62, 0.06);
    for (let s = -L / 2 + 0.45; s < L / 2 - 0.3; s += 0.9) run(0.2, 0.26, 0.24, H - 0.35, 0.1, s);
  }
  // (the wash: from the floor's foot up 16 m over the walls; past the hall's open corner it runs on 4 m and fades to the
  //  black, so no hard edge stands beside the near rims)
  { const top = H + 16, WH2 = top - BASE, h0 = (H - BASE) / WH2, EXT = 4;
    const wash = (end) => M('s161_wash' + end, () => { const t = canvasTex(64, 128, (c, Wd, Hh) => {
        const g = c.createLinearGradient(0, Hh, 0, 0); g.addColorStop(0, '#263446'); g.addColorStop(h0, '#263446'); g.addColorStop(h0 + 0.22, '#17202c'); g.addColorStop(1, '#06080c'); c.fillStyle = g; c.fillRect(0, 0, Wd, Hh);
        const f = c.createLinearGradient(0, 0, Wd, 0), a = end > 0 ? [0.88, 1] : [0.12, 0]; f.addColorStop(a[0], 'rgba(0,0,0,0)'); f.addColorStop(a[1], 'rgba(0,0,0,1)'); c.fillStyle = f; c.fillRect(0, 0, Wd, Hh); });
      const m = new THREE.MeshBasicMaterial({ map: t, fog: false, toneMapped: false }); m.userData.noShadow = true; return m; });
    const LN = W + 2 * T + 0.6 + EXT, LW = D + 2 * T + 0.6 + EXT;
    k.add(plane(LN, WH2), wash(1), X0 - T - 0.6 + LN / 2, BASE + WH2 / 2, Z0 - T - 0.3);                     // (north: fades past the east)
    // (DOORS-2412: cut out behind the west wall's two openings)
    const westWash = () => {
      if (!DOORSCIT2412) return plane(LW, WH2);
      const cz = Z0 - T - 0.6 + LW / 2, cy = BASE + WH2 / 2, sh = new THREE.Shape(); sh.moveTo(-LW / 2, -WH2 / 2); sh.lineTo(LW / 2, -WH2 / 2); sh.lineTo(LW / 2, WH2 / 2); sh.lineTo(-LW / 2, WH2 / 2); sh.closePath();
      for (const [d, up] of [[O.gate, 0], [O.tent, 0.9]]) { const h = new THREE.Path(), a = cz - d.z - d.w / 2, b = a + d.w, y0 = -0.02 - cy, y1 = d.h + up - cy; h.moveTo(a, y0); h.lineTo(a, y1); h.lineTo(b, y1); h.lineTo(b, y0); h.closePath(); sh.holes.push(h); }
      const g = new THREE.ShapeGeometry(sh), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / LW + 0.5, uv.getY(i) / WH2 + 0.5); return g;
    };
    k.add(westWash(), wash(-1), X0 - T - 0.3, BASE + WH2 / 2, Z0 - T - 0.6 + LW / 2, Math.PI / 2); }   // (west: fades past the south; its plane's −x is the world's +z)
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
  // (FINISHCIT-2212: and on down the two flights by the water, where they stopped at the top step: drawn only, the water's
  //  own edge holds him there as before)
  if (CIT2212.sewer) { rail([[-16.55, -12.95], [-16.66, -10.1]], [U, 0.25], { rusty: true }); rail([[2.75, -15.45], [5.65, -15.46]], [U, 0.25]); }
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
  let hut = null;   // (BEHIND-2412: while it hides him only its walls' foot stands, coped as the near rims, and the pipe down its shaft)
  {
    const y0 = ISL, w = WH.x1 - WH.x0, d = WH.z1 - WH.z0, door = gdoor, tw = 0.4;
    const walls = [[WH.x0, WH.x0 + tw, WH.z0, WH.z1], [WH.x1 - tw, WH.x1, WH.z0, WH.z1], [WH.x0 + tw, WH.x1 - tw, WH.z0, WH.z0 + tw], [WH.x0 + tw, whx - door.w / 2, WH.z1 - tw, WH.z1], [whx + door.w / 2, WH.x1 - tw, WH.z1 - tw, WH.z1]];
    const dark = M('s161_shaft', () => { const m = new THREE.MeshStandardMaterial({ color: '#0e1112', roughness: 1 }); m.userData.noShadow = true; return m; });
    hut = B.behind((k, cut) => {
    const wall = ([x0, x1, z0, z1], a, b, m, o = 0) => k.add(new THREE.BoxGeometry(x1 - x0 + o, b - a, z1 - z0 + o), m, (x0 + x1) / 2, (a + b) / 2, (z0 + z1) / 2);
    for (const r of walls) wall(r, y0, y0 + (cut ? 0.42 : WH.h), rubbleM());
    if (cut) {
      walls.forEach((r, i) => wall(r, y0 + 0.42, y0 + 0.5 + i * 0.002, capM(), 0.08));
      k.add(new THREE.BoxGeometry(w - 0.8, 0.02, d - 0.8), dark, whx, y0 + 0.24, whz);
      k.add(rbox(w + 0.12, 0.22, d + 0.12, 0.04), capM(), whx, y0 + 0.11, whz);
      return k.add(cyl(0.1, 0.1, WH.h + 0.1, 10), MAT.copper(), whx, y0 + 0.24 + (WH.h + 0.1) / 2, whz);
    }
    wall([whx - door.w / 2, whx + door.w / 2, WH.z1 - tw, WH.z1], y0 + door.h, y0 + WH.h, rubbleM());
    // a plinth course round its foot; its stepped top, open in the middle (the shaft goes on up)
    k.add(rbox(w + 0.12, 0.22, d + 0.12, 0.04), capM(), whx, y0 + 0.11, whz);
    for (const [i, inset] of [[0, -0.1], [1, 0.22], [2, 0.5]]) {
      const yy = y0 + WH.h + i * 0.2, ww = w - 2 * inset, dd = d - 2 * inset, hole = 1.2;
      k.add(new THREE.BoxGeometry(ww, 0.2, (dd - hole) / 2), capM(), whx, yy + 0.1, whz - (dd + hole) / 4);
      k.add(new THREE.BoxGeometry(ww, 0.2, (dd - hole) / 2), capM(), whx, yy + 0.1, whz + (dd + hole) / 4);
      k.add(new THREE.BoxGeometry((ww - hole) / 2, 0.2, hole), capM(), whx - (ww + hole) / 4, yy + 0.1, whz);
      k.add(new THREE.BoxGeometry((ww - hole) / 2, 0.2, hole), capM(), whx + (ww + hole) / 4, yy + 0.1, whz);
    }
    k.add(new THREE.BoxGeometry(1.2, 0.02, 1.2), dark, whx, y0 + WH.h + 0.3, whz);   // (the shaft's dark, a little way down)
    // the door's stone frame, the Water Works' plate beside it
    k.add(torus(door.w / 2 + 0.05, 0.08, 4, 12, Math.PI), capM(), whx, y0 + door.h - 0.02, WH.z1 + 0.02);
    for (const s of [-1, 1]) k.add(rbox(0.16, door.h, 0.14, 0.03), capM(), whx + s * (door.w / 2 + 0.05), y0 + door.h / 2, WH.z1 + 0.02);
    k.add(plane(0.5, 0.32), K.plaqueM(), whx + door.w / 2 + 0.5, y0 + 1.55, WH.z1 + 0.01);
    }, 'hut');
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
  // (REVIEW-3, 17.12: the chain's one long span over the water read as a stray line running out of the picture. Now it
  //  runs winch → a pulley on a timber pile standing in the water → the pulley block bolted over the gate: two short
  //  spans, each end on something you see)
  const PY = { x: -14.0, z: (WN.z + G.z) / 2, top: 2.25 };
  { const sag = (a, b, s, n = 12) => { const pts = []; for (let i = 0; i <= n; i++) { const t = i / n; pts.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - s * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]); } k.add(pipe(pts, 0.032, 0.12, 5), ironM(), 0, 0, 0); };
    const top = [PY.x, PY.top + 0.18, PY.z], b = chainEnd;
    sag([WN.x - 0.1, ISL + 1.1, WN.z], top, 0.12); sag(top, b, 0.22);
    // the pile: a tarred post from the bed, its green waterline, an iron cap and a sheave on its top
    k.add(cyl(0.15, 0.17, PY.top - BASE, 10), MAT.wood('dark'), PY.x, (PY.top + BASE) / 2, PY.z);
    k.add(cyl(0.175, 0.175, 0.22, 10), MAT.paint('#3a4a2e', 0.9), PY.x, WY + 0.05, PY.z);
    k.add(cyl(0.19, 0.19, 0.08, 10), ironM(), PY.x, PY.top + 0.02, PY.z);
    for (const s of [-1, 1]) k.add(rbox(0.04, 0.3, 0.05, 0.01), ironM(), PY.x, PY.top + 0.17, PY.z + s * 0.08);
    k.add(cyl(0.13, 0.13, 0.06, 14), rustM(), PY.x, PY.top + 0.18, PY.z, 0, { rx: Math.PI / 2 });
    B.ccol(PY.x, PY.z, 0.18, PY.top + 0.3);
    // the gate's block: an iron bracket out of the wall over the arch, the sheave in it
    k.add(rbox(0.12, 0.34, 0.5, 0.02), ironM(), X0 + 0.06, b[1] + 0.05, b[2]);
    k.add(rbox(0.36, 0.06, 0.06, 0.01), ironM(), X0 + 0.18, b[1] + 0.2, b[2]);
    k.add(cyl(0.12, 0.12, 0.08, 12), rustM(), b[0] + 0.05, b[1], b[2], 0, { rx: Math.PI / 2 }); }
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
    lk.flush(); for (const m of leaf.children) m.castShadow = false; }   // (it opens inward: its shadow falls inside the hut)
  if (hut) hut.look = (cut) => { leaf.visible = !cut; };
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
  // mooring bollards along the water's edges (none where a gangway or the water stairs meet them). (REVIEW-3, 17.12: the
  //  old hall's little spiked rings, every 1.3 m, read as black specks from this camera: here squat iron bollards every
  //  ~3.9 m, a rust band and a pale cap, each with its collider)
  const F = O.s231.FOOT, skip = (v, a, b) => v > a - 0.6 && v < b + 0.6;
  const bol = (x, y, z) => {
    k.add(cyl(0.17, 0.17, 0.05, 10), ironM(), x, y + 0.025, z);
    k.add(lathe([[0.13, 0], [0.12, 0.3], [0.16, 0.34], [0.17, 0.4], [0.1, 0.47], [0.001, 0.48]], 10), ironM(), x, y + 0.05, z);
    k.add(cyl(0.125, 0.125, 0.06, 10), rustM(), x, y + 0.2, z);
    k.add(sphere(0.05, 8, 6), capM(), x, y + 0.52, z);
    B.ccol(x, z, 0.17, y + 0.55);
  };
  for (let z = -9.2; z < 1.4; z += 3.9) if (!skip(z, F.z1, F.z1 + 1.6) && !skip(z, O.gw[1], O.gw[3]) && !skip(z, O.gate.z - 0.8, O.gate.z + 0.8)) bol(-16.85, 0, z);
  for (let x = -12.6; x < 14.4; x += 3.9) if (!skip(x, O.gs[0], O.gs[2])) bol(x, 0, 15.85);
  for (let z = -11.6; z < 15.4; z += 3.9) if (!skip(z, O.ge[1], O.ge[3]) && !skip(z, -8.4, -6.2)) bol(14.85, 0, z);   // (not among S17's barrels)
  for (let z = 10.6; z < 15.4; z += 3.9) if (!skip(z, O.cw[1], O.cw[3])) bol(-14.65, 0, z);
  for (let x = -10.4; x < 4.1; x += 3.9) if (!skip(x, O.gs[0], O.gs[2])) bol(x, ISL, 9.35);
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
    // (its mooring line to an iron ring let into the walkway's face, a bollard on the raft's corner: REVIEW-3, the line
    //  had run up to nothing)
    const fz = O.north[3], ring = [rx + 0.9, U - 0.45, fz + 0.09];
    k.add(rbox(0.26, 0.26, 0.04, 0.02), ironM(), ring[0], ring[1] + 0.05, fz + 0.02);
    k.add(torus(0.1, 0.022, 5, 14), ironM(), ring[0], ring[1], ring[2], 0, { rx: 0.5 });
    k.add(cyl(0.06, 0.07, 0.26, 8), ironM(), rx + 0.9, WY + 0.4, rz - 0.62); k.add(sphere(0.075, 8, 6), ironM(), rx + 0.9, WY + 0.55, rz - 0.62);
    { const a = [rx + 0.9, WY + 0.48, rz - 0.62], b = [ring[0], ring[1] - 0.08, ring[2]], pts = [];
      for (let i = 0; i <= 10; i++) { const t = i / 10; pts.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - 0.25 * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]); }
      k.add(pipe(pts, 0.02, 0.1, 5), rope, 0, 0, 0); } }
  // ---- what floats (REVIEW-3: the water is a sewer's, not a pool's): a few scraps the Water Works' rakes have not had
  //      yet — a broken plank, a crate's slat, a bottle, rafts of dark weed, a cork float — low on the surface
  { const fy = WY + 0.025, weed = MAT.paint('#2e3e24', 0.95), weed2 = MAT.paint('#44502e', 0.95);
    for (const [x, z, ry, l] of [[-13.8, -6.0, 0.5, 1.3], [6.6, -9.6, 1.2, 0.9], [10.2, 9.8, -0.4, 0.7]]) k.add(rbox(l, 0.05, 0.16, 0.01), MAT.wood('dark'), x, fy + 0.01, z, ry, { rz: 0.03 });
    k.add(cyl(0.045, 0.045, 0.24, 8), MAT.glass('#5a8a4a', 0.75), 12.0, fy + 0.03, 1.0, 0.7, { rz: Math.PI / 2 - 0.15 });
    k.add(cyl(0.11, 0.11, 0.08, 10), MAT.paint('#b08a5a', 0.8), -6.2, fy + 0.02, 12.6);
    for (const [x, z, n, seed] of [[-14.6, 4.6, 5, 1], [9.0, 11.0, 4, 2], [-6.6, 13.0, 4, 3], [10.6, -6.6, 5, 4], [-9.0, -9.2, 3, 5], [2.8, 13.4, 3, 6]])
      for (let i = 0; i < n; i++) { const a = seed * 1.7 + i * 2.4, r = 0.25 + (i % 3) * 0.22; k.add(new THREE.CircleGeometry(0.22 + (i % 2) * 0.12, 9).rotateX(-Math.PI / 2), i % 2 ? weed : weed2, x + Math.cos(a) * r, fy, z + Math.sin(a) * r, a, { sx: 1.5, sz: 0.8 }); } }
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

// ================================================================ the baggage claim (LBA2 scene 5) and its downstairs (scene 6)
// the claim hall's plan, in BAGGAGE_PLAN's form (the room's frame: x across, −z the back wall, the street door in the
// left wall): one floor (UY 0, UZ1 0: roomlife.js's two floors are one), S5 mirrored so the street door is in a far wall
export const BAGGAGE161 = (() => {
  const W = 9.4, D = 15.2, BZ = -D / 2, desk = { x: 3.3, z: -4.2, a: 0 };
  return { FX: 1, FZ: 1, W, D, LX: -W / 2, BZ, UY: 0, UZ1: 0, DOORZ: -1.6, H: 4.6,
    belt: { x: -1.9, z: BZ + 0.8, hw: 2.0, hd: 0.5 },   // (along the back wall; its chute down to the sorting floor)
    desk, spot: { x: desk.x, z: desk.z - 0.9, a: 0 },   // (the counter; the clerk behind it, by the goods lift)
    stool: { x: 3.6, z: -3.25 },
    crates: [[4.1, -2.3], [4.1, -1.5]].map(([x, z]) => ({ x, z, s: 0.7 })),
    // (WAVE7 H-17: the back store against the left wall, its back door through it; the cage is wave7world.js's)
    store: { x0: -W / 2, x1: -W / 2 + 2.0, z0: 2.6, z1: 5.5, door: { z: 4.05, w: 1.1, h: 2.2 }, sh0: 3.55, sh1: 5.15 },
    lift: { x: 1.3, w: 1.8, h: 2.5, d: 1.8 },   // (the goods lift's door in the back wall, its cage behind)
    bay: { x0: 1.7, x1: W / 2, z0: 4.1, z1: D / 2, y: 0.45 },   // (the unclaimed parcels' bay in the narrow end's corner)
  };
})();
// the downstairs' frame: S6's plan metres → the room's (x = (px − 25.2) × 0.95, z = (py − 27.8) × 0.95)
export const BAGDOWN161 = (() => {
  const s = 0.95, X = (px) => +((px - 25.2) * s).toFixed(3), Z = (py) => +((py - 27.8) * s).toFixed(3);
  const r = (a, b, c, d) => [X(a), Z(b), X(c), Z(d)];
  return { s, X, Z, W: +(50.4 * s).toFixed(2), D: +(55.6 * s).toFixed(2), H: 7.0, A: 3.0, Bh: 1.5,
    // the floors [x0, z0, x1, z1]: the south-west hall, the middle, the east hall (0); the high deck (A), the middle deck (B)
    f1: r(0, 30, 21, 55.6), f2: r(21, 25, 33.5, 36), f3: r(33.5, 5.5, 50.4, 55.6), deckA: r(9.8, 0.8, 21, 30), deckB: r(21, 0.8, 33.5, 25),
    alcove: r(42, 2.5, 47, 5.5), lift: { x: X(44.5), z: Z(3.6) }, arrive: { x: X(44.5), z: Z(7.6) },
    sealed: { z: Z(42.5), w: 1.6, h: 2.4 }, door1: { x0: X(36.2), x1: X(38.2) },
  };
})();

// ---- the claim hall
export function buildBaggage161(scene, physics, K) {
  const P = BAGGAGE161, { W, D, LX, BZ, H } = P;
  const B = new RoomBuilder(scene, physics, 'baggage', K.at.x, K.at.z), R = B.room, k = B.k;
  R.view = 11.5; R.follow = 0.65; R.music = 'office';
  const { stone, rough, cap, floor } = K, iron = MAT.iron(), T = 0.55;
  const L = P.lift, ST = P.store;
  B.shell({ floor, slab: rough, body: stone, low: stone, rail: iron, cap, H, t: T, dado: 1.0, rimH: 0.45, rimMat: rough, W, D,
    left: [{ at: P.DOORZ, w: 1.4, h: 2.5, y0: 0, kind: 'door' }, { kind: 'window', at: -5.6, w: 0.8, h: 0.9, y0: 2.2 },
      { at: ST.door.z, w: ST.door.w, h: ST.door.h, y0: 0, kind: 'door' }],
    back: [{ at: L.x, w: L.w, h: L.h, y0: 0, kind: 'door' }, { kind: 'window', at: -2.6, w: 1.0, h: 0.8, y0: 2.6 }] });
  R.exits.push({ x: B.cx + LX + 0.45, z: B.cz + P.DOORZ, r: 0.8, to: 'baggage-out' });
  R.spawn = { x: B.cx + LX + 1.4, z: B.cz + P.DOORZ, a: Math.PI / 2 };

  // --- the goods lift behind the back wall: its shaft (dark, walled), the deck of iron grating, its guides and its
  // folding gate pushed open, the lamp over it; the plate beside the door
  {
    const z0 = BZ - T, z1 = z0 - L.d, x0 = L.x - L.w / 2 - 0.25, x1 = L.x + L.w / 2 + 0.25, h = 2.7;   // (low and shallow: over the back wall the camera does not see it)
    k.add(new THREE.BoxGeometry(x1 - x0, 0.1, L.d), rough, L.x, -0.05, (z0 + z1) / 2);
    for (const x of [x0 - 0.1, x1 + 0.1]) k.add(new THREE.BoxGeometry(0.2, h, L.d + 0.2), stone, x, h / 2, (z0 + z1) / 2 - 0.1);
    k.add(new THREE.BoxGeometry(x1 - x0 + 0.4, h, 0.2), stone, L.x, h / 2, z1 - 0.1);
    k.add(new THREE.BoxGeometry(x1 - x0 + 0.4, 0.2, L.d + 0.2), rough, L.x, h + 0.1, (z0 + z1) / 2 - 0.1);
    const dk = { x0: L.x - 0.8, x1: L.x + 0.8, z0: z1 + 0.15, z1: z0 - 0.15 };
    k.add(rbox(dk.x1 - dk.x0, 0.08, dk.z1 - dk.z0, 0.01), MAT.paint('#3a3c42', 0.5), L.x, 0.04, (dk.z0 + dk.z1) / 2);
    for (let x = dk.x0 + 0.1; x < dk.x1; x += 0.12) k.add(rbox(0.03, 0.02, dk.z1 - dk.z0 - 0.08, 0.005), iron, x, 0.09, (dk.z0 + dk.z1) / 2);
    for (const x of [dk.x0, dk.x1]) for (const z of [dk.z0, dk.z1]) k.add(rbox(0.08, h, 0.08, 0.01), iron, x, h / 2, z);
    for (const z of [dk.z0, dk.z1]) k.add(rbox(dk.x1 - dk.x0, 0.08, 0.08, 0.01), iron, L.x, 2.5, z);
    // the folding gate, pushed to the left: its lattice of crossed bars
    for (let i = 0; i < 6; i++) { const x = dk.x0 + 0.05 + i * 0.06; k.add(rbox(0.025, 2.2, 0.025, 0.005), K.TEAL(), x, 1.15, z0 - 0.05); }
    for (let j = 0; j < 7; j++) k.add(rbox(0.36, 0.025, 0.02, 0.004), K.TEAL(), dk.x0 + 0.2, 0.2 + j * 0.33, z0 - 0.05, 0, { rz: j % 2 ? 0.5 : -0.5 });
    k.add(sphere(0.13, 12, 8), MAT.glow('#fff4e0', '#ffd890', 1.0), L.x, h - 0.15, (z0 + z1) / 2);
    k.add(rbox(0.6, 0.4, 0.3, 0.03), MAT.paint('#3a5a8a', 0.5), L.x + 0.55, 0.2, z1 + 0.35);   // (a parcel waiting on the deck)
    // the plate beside the door, and the council's inspection tag under it
    k.add(plane(0.66, 0.34), MAT.map(boardT(['GOODS LIFT', 'DOWNSTAIRS · SORTING'], '#e8e2d2', '#2f6f74', 256, 132), 0.6), L.x + L.w / 2 + 0.6, 1.75, BZ + 0.01);
    k.add(plane(0.3, 0.18), MAT.map(boardT(['INSPECTED', 'CITADEL WORKS'], '#d8c890', '#4a3a1a', 160, 96), 0.6), L.x + L.w / 2 + 0.6, 1.35, BZ + 0.01);
  }
  R.exits.push({ x: B.cx + L.x, z: B.cz + BZ + 0.35, r: 0.6, room: 'bagdown' });
  R.entries = { bagdown: { x: B.cx + L.x, z: B.cz + BZ + 1.3, a: 0 } };

  // --- the belt along the back wall (its cases and Zeelich's parcels), its chute down through the wall at its end
  k.at(P.belt.x, 0, P.belt.z, 0, () => { K.belt(k, P.belt.hw * 2); [[-1.4, '#7a4a2a'], [-0.6, '#2f8a9a'], [0.3, '#a8302a'], [1.1, '#2f8a9a']].forEach(([x, c]) => k.add(rbox(0.5, 0.3, 0.38, 0.04), MAT.paint(c, 0.55), x, 1.0, 0));
    if (K.C72) { k.add(rbox(0.56, 0.34, 0.4, 0.05), MAT.paint('#8a7a66', 0.8), 1.7, 1.02, 0.02, 0.15); k.add(rbox(0.14, 0.04, 0.04, 0.01), MAT.brass(), 1.7, 1.21, 0.02, 0.15); } });
  B.col(P.belt.x, P.belt.z, P.belt.hw, P.belt.hd, 0.9, { noStand: true });
  k.add(rbox(0.7, 0.5, 0.9, 0.03), MAT.paint('#8a8892', 0.4), P.belt.x - P.belt.hw - 0.2, 0.55, P.belt.z);   // (the chute's hood at the belt's west end)
  k.add(plane(0.5, 0.36), MAT.flat('#14161a', 1), P.belt.x - P.belt.hw - 0.2, 0.6, P.belt.z + 0.46);
  // --- the counter (the clerk behind it, toward the lift), its stool, the crates by the near wall
  B.put(P.desk.x, P.desk.z, P.desk.a, (kk) => {
    kk.add(rbox(1.3, 0.95, 0.55, 0.02), stone, 0, 0.475, 0.12); kk.add(rbox(1.4, 0.06, 0.66, 0.02), cap, 0, 0.98, 0.1);
    kk.add(rbox(1.3, 0.05, 0.5, 0.01), K.METAL(), 0, 0.76, -0.3);
    for (let i = 0; i < 3; i++) kk.add(rbox(0.24, 0.01, 0.32, 0.003), MAT.paint(['#f2ead6', '#e8d8a8', '#f2ead6'][i], 0.7), -0.3 + i * 0.05, 1.02 + i * 0.01, 0.1);
    kk.add(rbox(0.3, 0.12, 0.2, 0.02), MAT.brass(), 0.45, 1.07, 0.12);   // (the stamp box)
    return { hw: 0.7, hd: 0.4, top: 1.0 }; });
  B.put(P.stool.x, P.stool.z, 0, (kk) => { kk.add(lathe([[0.001, 0], [0.19, 0], [0.2, 0.04], [0.17, 0.09], [0.001, 0.1]], 14), K.RED(), 0, 0.55, 0); kk.add(cyl(0.035, 0.035, 0.55, 8), MAT.steel(), 0, 0.275, 0); return { r: 0.22, top: 0.65 }; });
  // Osk's crates (the old room's): council green, now with a stencilled tag and rope handles (twelve years of use)
  for (const c of P.crates) B.put(c.x, c.z, 0, (kk) => { const r = K.crate(kk, c.s); const h = c.s;
    kk.add(plane(h * 0.5, h * 0.26), MAT.map(boardT(['HELD', 'CLAIM HALL'], '#e8e2d2', '#2c4a4c', 128, 66), 0.6), 0, h * 0.5, h / 2 + 0.012);
    for (const s of [-1, 1]) kk.add(torus(0.07, 0.015, 4, 10, Math.PI), MAT.paint('#c8a070', 0.8), s * (h / 2 + 0.012), h * 0.62, 0, Math.PI / 2);
    return r; });
  R.npcSpots = { clerk: { x: B.cx + P.spot.x, z: B.cz + P.spot.z, a: P.spot.a } };
  // --- the waiting benches back to back, the arrows from the door to the counter, the notice board by the door
  B.put(-0.6, -0.1, Math.PI, (kk) => K.bench(kk)); B.put(-0.6, 0.55, 0, (kk) => K.bench(kk));
  const arrow = (x, z, a) => { const s = new THREE.Shape(); s.moveTo(-0.15, -0.35); s.lineTo(0.15, -0.35); s.lineTo(0.15, 0.05); s.lineTo(0.32, 0.05); s.lineTo(0, 0.4); s.lineTo(-0.32, 0.05); s.lineTo(-0.15, 0.05); s.closePath(); k.add(new THREE.ShapeGeometry(s), MAT.paint('#26262c', 0.6), x, 0.012, z, a, { rx: -Math.PI / 2 }); };
  arrow(-3.0, P.DOORZ, -Math.PI / 2); arrow(-1.3, P.DOORZ - 0.2, -Math.PI / 2); arrow(0.7, -2.6, 2.16 - Math.PI);   // (a: the way the arrow's tip points is (−sin a, −cos a))
  k.at(LX + 0.06, 1.45, 0.6, Math.PI / 2, () => noticeBoard(k, 0.8, 0.55, 19));
  // --- the unclaimed parcels' bay (S5's narrow end): a railed platform, its steps, a rack of parcels, Zeelich's crates
  { const Y = P.bay, w = Y.x1 - Y.x0, d = Y.z1 - Y.z0, cx = (Y.x0 + Y.x1) / 2, cz = (Y.z0 + Y.z1) / 2;
    k.add(rbox(w, Y.y - 0.02, d, 0.02), stone, cx, (Y.y - 0.02) / 2, cz); k.add(rbox(w + 0.04, 0.07, d + 0.04, 0.02), cap, cx, Y.y - 0.045, cz);
    k.add(new THREE.BoxGeometry(w - 0.1, 0.03, d - 0.1), floor, cx, Y.y - 0.005, cz);
    B.col(cx, cz, w / 2, d / 2, Y.y);
    k.add(rbox(0.4, 0.22, d - 1.0, 0.02), stepMat(cap), Y.x0 - 0.2, 0.11, cz + 0.5); B.col(Y.x0 - 0.2, cz + 0.5, 0.2 + 0.08, (d - 1.0) / 2, 0.22, { stair: true });
    k.at(0, Y.y, 0, 0, () => railingP(k, [[Y.x0 + 0.06, Y.z0 + 0.06], [Y.x0 + 0.06, Y.z0 + 1.0]], { h: 0.95, mat: K.TEAL(), step: 0.45 }));
    B.col(Y.x0 + 0.06, Y.z0 + 0.53, 0.06, 0.47, Y.y + 1.0, { seeThrough: true, noStand: true });
    B.put(cx + 0.3, Y.z0 + 0.25, 0, (kk) => goodsShelf(kk, { w: 2.4, h: 1.9, d: 0.42, rows: 3, pal: 'dark', goods: (g, gw, gy, row) => { for (let x = -gw / 2 + 0.2; x < gw / 2 - 0.1; x += 0.42) g.add(rbox(0.34, 0.24 + ((row + x * 7) % 3) * 0.05, 0.3, 0.02), MAT.paint(['#c8a070', '#2f8a9a', '#b88a5a', '#d8c8a0'][Math.abs(Math.round(x * 5 + row)) % 4], 0.6), x, gy + 0.14, 0); } }), { y: Y.y });
    k.add(plane(1.0, 0.26), MAT.map(boardT(['UNCLAIMED PARCELS'], '#2f6f74', '#f0ead8', 256, 66), 0.6), cx + 0.3, Y.y + 2.12, Y.z0 + 0.48);
    B.put(cx + 0.7, Y.z1 - 0.9, 0.2, (kk) => K.crate(kk, 0.7, true), { y: Y.y }); B.put(cx - 0.4, Y.z1 - 0.7, -0.15, (kk) => K.crate(kk, 0.6, true), { y: Y.y });
    B.put(Y.x1 - 0.5, cz + 0.3, 0.1, (kk) => boxStack(kk, { n: 3, seed: 21, w: 0.62 }), { y: Y.y });
    k.at(Y.x0 + 0.25, Y.y, Y.z1 - 0.3, 0, () => K.postLamp(k)); B.ccol(Y.x0 + 0.25, Y.z1 - 0.3, 0.1, Y.y + 1.2); }
  // --- by the store and the door: the porter's cart, the drums, sacks, boxes, the striped cloth
  B.put(-1.0, 5.6, 0.35, (kk) => {
    kk.add(rbox(1.3, 0.08, 0.75, 0.02), MAT.wood('honey'), 0, 0.3, 0);
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) kk.add(cyl(0.11, 0.11, 0.06, 12), K.DARK(), sx * 0.5, 0.11, sz * 0.32, 0, { rx: Math.PI / 2 });
    kk.add(cyl(0.02, 0.02, 0.8, 6), MAT.steel(), -0.68, 0.7, 0, 0, { rz: 0.25 });
    [[-0.3, 0.0, 0.55, 0.32, '#a8302a'], [0.32, 0.0, 0.5, 0.3, '#2f8a9a'], [-0.05, 0.33, 0.45, 0.26, '#7a4a2a']].forEach(([x, y, w, h, c]) => kk.add(rbox(w, h, 0.42, 0.04), MAT.paint(c, 0.55), x, 0.34 + y + h / 2, 0));
    return { hw: 0.7, hd: 0.4, top: 1.0 }; });
  for (const [x, z] of [[-4.0, 6.75], [-3.25, 7.0]]) B.put(x, z, 0, (kk) => K.drum(kk));
  B.put(0.5, 3.0, 0.5, (kk) => sackPile(kk, { seed: 11 }));
  B.put(LX + 0.45, -3.7, 0.2, (kk) => boxStack(kk, { n: 3, seed: 15, w: 0.6 }));
  B.put(LX + 0.45, -6.7, -0.3, (kk) => boxStack(kk, { n: 2, seed: 16, w: 0.65 }));
  k.at(LX + 0.04, 2.0, 6.6, Math.PI / 2, () => hanging(k, { w: 1.0, h: 1.2, bands: ['#b0302c', '#e8dcc0', '#2f6f74', '#e8dcc0', '#b0302c'] }));
  for (const z of [-5.6, 0.6, 6.6]) k.add(sphere(0.15, 12, 8), MAT.glow('#fff4e0', '#ffd890', 1.0), LX + 0.12, z === 0.6 ? 2.6 : 3.3, z);
  k.add(sphere(0.15, 12, 8), MAT.glow('#fff4e0', '#ffd890', 1.0), 3.9, 3.3, BZ + 0.12);
  B.light('#ffe8c8', 5.5, 15, 0.5, 3.4, -4.0); B.light('#ffe8c8', 5, 14, 0.0, 3.2, 3.5);
  return B.finish();
}

// ---- the downstairs (S6)
export function buildBagdown161(scene, physics, K) {
  const O = BAGDOWN161, { X, Z, H, A: AY, Bh: BY } = O;
  const B = new RoomBuilder(scene, physics, 'bagdown', K.at.x, K.at.z), R = B.room, k = B.k;
  R.view = 15; R.follow = 0.8; R.music = 'office';
  const { stone, rough, cap, floor } = K, iron = MAT.iron(), teal = K.TEAL(), T = 0.6, BASE = -0.7;
  const deck = M('bd_deck', () => MAT.planks('honey'));
  R.bounds = [];
  const bound = (x0, z0, x1, z1) => R.bounds.push({ x0: B.cx + x0, x1: B.cx + x1, z0: B.cz + z0, z1: B.cz + z1 });
  // a floor or a deck: stone from below the floor to its top, a cap lip, its paving (tiles below, timber on the decks)
  const mass = (r, top, { pave = floor, lip = true, col = true, stair = false, bnd = true } = {}) => {
    const [x0, z0, x1, z1] = r, w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, h = top - 0.04 - BASE;
    const sm = stair ? stepMat : (m) => m;
    k.add(new THREE.BoxGeometry(w, h, d), sm(stair ? cap : top > 0.1 ? stone : rough), cx, BASE + h / 2, cz);
    if (lip && top > 0.1) k.add(rbox(w + 0.06, 0.1, d + 0.06, 0.03), sm(cap), cx, top - 0.065, cz);   // (its top 1.5 cm under the paving's)
    k.add(new THREE.BoxGeometry(w - (top > 0.1 ? 0.06 : 0), 0.05, d - (top > 0.1 ? 0.06 : 0)), sm(pave), cx, top - 0.02, cz);
    if (col) B.col(cx, cz, w / 2, d / 2, top, stair ? { stair: true } : {});
    if (bnd && col) bound(x0, z0, x1, z1);
  };
  const stairs = (r, dir, hi, lo, n) => {
    const [x0, z0, x1, z1] = r, alongX = dir[1] === 'x', sgn = dir[0] === '+' ? 1 : -1, L = alongX ? x1 - x0 : z1 - z0, run = L / n;
    for (let i = 0; i < n; i++) {
      const top = hi - ((hi - lo) * (i + 1)) / (n + 1), s0 = sgn > 0 ? i * run : L - (i + 1) * run;
      const q = alongX ? [x0 + s0, z0, x0 + s0 + run, z1] : [x0, z0 + s0, x1, z0 + s0 + run];
      mass(q, top, { stair: true, col: false, bnd: false, pave: cap });
      const ox = alongX ? 0.12 : 0, oz = alongX ? 0 : 0.12;
      B.col((q[0] + q[2]) / 2, (q[1] + q[3]) / 2, (q[2] - q[0]) / 2 + ox, (q[3] - q[1]) / 2 + oz, top, { stair: true });
    }
    bound(x0, z0, x1, z1);
  };
  const rect = (a, b, c, d) => [X(a), Z(b), X(c), Z(d)];
  // the floors (0), the decks; the stairs between them (where S6 had lifts)
  mass(O.f1, 0); mass(O.f2, 0); mass(O.f3, 0); mass(O.alcove, 0);
  mass(O.deckA, AY, { pave: deck }); mass(O.deckB, BY, { pave: deck });
  const sAB = rect(21, 12, 24.6, 14.6), sB0 = rect(23, 25, 26, 28.8), sA0 = rect(12.6, 30, 15.6, 36.6);
  stairs(sAB, '+x', AY, BY, 5); stairs(sB0, '+z', BY, 0, 5); stairs(sA0, '+z', AY, 0, 10);

  // ---- the walls: tall where they stand behind a floor (north, west), low rims and a railed parapet on the near sides
  const wallBox = (x0, x1, z0, z1, y0, y1, m = stone) => k.add(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), m, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  // a tall wall along x (its room face at z, the room to +z) or along z (face at x, room to +x), from a to b, openings
  // [{ at, w, h }] cut to the floor; y0: the floor it stands on; plinth, string course, cap, pilasters every ~7 m
  const tall = (axis, f, a, b, y0, ops = []) => {
    const seg = (s0, s1, ya, yb) => { if (s1 - s0 < 0.01) return; if (axis === 'x') wallBox(s0, s1, f - T, f, ya, yb); else wallBox(f - T, f, s0, s1, ya, yb); };
    let s = a;
    for (const o of ops) { seg(s, o.at - o.w / 2, BASE, H); seg(o.at - o.w / 2, o.at + o.w / 2, o.h, H); s = o.at + o.w / 2; }
    seg(s, b, BASE, H);
    const L = b - a, c = (a + b) / 2, along = (len, hh, dd, y, m = cap) => axis === 'x' ? k.add(rbox(len, hh, dd, 0.03), m, c, y, f + dd / 2 - 0.02) : k.add(rbox(dd, hh, len, 0.03), m, f + dd / 2 - 0.02, y, c);
    along(L, 0.16, 0.14, Math.min(y0 + 3.6, H - 0.9));
    if (axis === 'x') k.add(rbox(L + 0.04, 0.18, T + 0.14, 0.04), cap, c, H + 0.07, f - T / 2); else k.add(rbox(T + 0.14, 0.18, L + 0.04, 0.04), cap, f - T / 2, H + 0.07, c);
    // the plinth course (broken at the openings)
    let p = a;
    for (const o of [...ops, { at: b + 1, w: 0 }]) { const e = Math.min(b, o.at - o.w / 2); if (e - p > 0.05) { const m = (p + e) / 2; if (axis === 'x') k.add(rbox(e - p, 0.32, 0.1, 0.02), rough, m, y0 + 0.16, f + 0.04); else k.add(rbox(0.1, 0.32, e - p, 0.02), rough, f + 0.04, y0 + 0.16, m); } p = o.at + o.w / 2; }
    const n = Math.max(1, Math.round(L / 7));
    for (let i = 1; i < n; i++) { const q = a + (L * i) / n; if (ops.some((o) => Math.abs(q - o.at) < o.w / 2 + 0.6)) continue; if (axis === 'x') { k.add(rbox(0.5, H - y0, 0.22, 0.04), stone, q, (H + y0) / 2, f + 0.11); B.col(q, f + 0.11, 0.25, 0.12, H); } else { k.add(rbox(0.22, H - y0, 0.5, 0.04), stone, f + 0.11, (H + y0) / 2, q); B.col(f + 0.11, q, 0.12, 0.25, H); } }
    if (axis === 'x') { let q = a; for (const o of [...ops, { at: b + 1, w: 0 }]) { const e = Math.min(b, o.at - o.w / 2); if (e - q > 0.01) B.col((q + e) / 2, f - T / 2, (e - q) / 2, T / 2, H); q = o.at + o.w / 2; } }
    else { let q = a; for (const o of [...ops, { at: b + 1, w: 0 }]) { const e = Math.min(b, o.at - o.w / 2); if (e - q > 0.01) B.col(f - T / 2, (q + e) / 2, T / 2, (e - q) / 2, H); q = o.at + o.w / 2; } }
  };
  const RIM = 0.55;
  // a low rim along x (its room face at z, the room to −z) or along z (face at x, room to −x)
  const rim = (axis, f, a, b, y0 = 0) => {
    const L = b - a, c = (a + b) / 2;
    if (axis === 'x') { wallBox(a, b, f, f + T, BASE, y0 + RIM, rough); k.add(rbox(L + 0.06, 0.12, T + 0.1, 0.05), cap, c, y0 + RIM + 0.04, f + T / 2); B.col(c, f + T / 2, L / 2, T / 2, y0 + 1.4); }
    else { wallBox(f, f + T, a, b, BASE, y0 + RIM, rough); k.add(rbox(T + 0.1, 0.12, L + 0.06, 0.05), cap, f + T / 2, y0 + RIM + 0.046, c); B.col(f + T / 2, c, T / 2, L / 2, y0 + 1.4); }
  };
  // a railing on a deck's edge (and its see-through stop)
  const rail = (x0, z0, x1, z1, y) => { k.at(0, y, 0, 0, () => railingP(k, [[x0, z0], [x1, z1]], { h: 0.95, mat: teal, step: 0.45 })); const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; B.col(cx, cz, Math.max(0.06, Math.abs(x1 - x0) / 2), Math.max(0.06, Math.abs(z1 - z0) / 2), y + 1.0, { seeThrough: true, noStand: true }); };
  const [f1, f2, f3, dA, dB, al] = [O.f1, O.f2, O.f3, O.deckA, O.deckB, O.alcove];
  // north: over the high and middle decks; over the east hall (the lift's alcove in it); over the south-west hall
  tall('x', dA[1], dA[0] - T, dA[2], AY); tall('x', dA[1], dA[2], dB[2], BY);
  tall('x', f3[1], f3[0], f3[2] + T, 0, [{ at: (al[0] + al[2]) / 2, w: al[2] - al[0], h: 3.0 }]);
  tall('x', f1[1], f1[0] - T, dA[0] - T, 0);
  // west: behind the high deck; behind the south-west hall (the labyrinth's door, bricked up)
  tall('z', dA[0], dA[1], f1[1], AY);
  tall('z', f1[0], f1[1], f1[3] + T, 0, [{ at: O.sealed.z, w: O.sealed.w, h: O.sealed.h }]);
  // the lift's alcove: its side walls and back
  wallBox(al[0] - T, al[0], al[1] - T, f3[1] - T, BASE, H); wallBox(al[2], al[2] + T, al[1] - T, f3[1] - T, BASE, H);
  wallBox(al[0] - T, al[2] + T, al[1] - T, al[1], BASE, H);
  k.add(rbox(T + 0.14, 0.18, f3[1] - al[1] + 0.14, 0.04), cap, al[0] - T / 2, H + 0.07, (al[1] + f3[1]) / 2 - T / 2); k.add(rbox(T + 0.14, 0.18, f3[1] - al[1] + 0.14, 0.04), cap, al[2] + T / 2, H + 0.07, (al[1] + f3[1]) / 2 - T / 2); k.add(rbox(al[2] - al[0] + 2 * T + 0.14, 0.18, T + 0.14, 0.04), cap, (al[0] + al[2]) / 2, H + 0.07, al[1] - T / 2);
  B.col(al[0] - T / 2, (al[1] + f3[1]) / 2 - T / 2, T / 2, (f3[1] - al[1]) / 2 + T / 2, H); B.col(al[2] + T / 2, (al[1] + f3[1]) / 2 - T / 2, T / 2, (f3[1] - al[1]) / 2 + T / 2, H); B.col((al[0] + al[2]) / 2, al[1] - T / 2, (al[2] - al[0]) / 2 + T, T / 2, H);
  // near rims: east and south of the east hall; south of the middle; east and south of the south-west hall
  rim('z', f3[2], f3[1] - T, f3[3] + T); rim('x', f3[3], f3[0], f3[2]);
  rim('x', f2[3], f2[0] + T, f2[2]); rim('z', f1[2], f2[3], f1[3]); rim('x', f1[3], f1[0] - T, f1[2] + T);
  // the east hall's west side over the old light well: a railed parapet (low: the camera sees over it)
  { const x = f3[0], z0 = f2[3], z1 = f3[3]; wallBox(x - T, x, z0, z1 + T, BASE, 1.0, rough); k.add(rbox(T + 0.1, 0.12, z1 - z0 + T, 0.05), cap, x - T / 2, 1.05, (z0 + z1 + T) / 2); B.col(x - T / 2, (z0 + z1) / 2, T / 2, (z1 - z0) / 2, 1.6); }
  // the middle deck's east edge over the void north of the east hall: its face, a railing
  rail(dB[2] - 0.06, dB[1] + 0.2, dB[2] - 0.06, f3[1] - 0.05, BY);
  // corner pillars
  for (const [x, z, top] of [[dA[0] - T / 2, dA[1] - T / 2, H], [f1[0] - T / 2, f1[1] - T / 2, H], [f3[2] + T / 2, f3[1] - T / 2, H], [f1[0] - T / 2, f1[3] + T / 2, 1.3], [f3[2] + T / 2, f3[3] + T / 2, 1.3], [f1[2] + T / 2, f1[3] + T / 2, 1.3]]) {
    k.add(cyl(0.45, 0.5, top - BASE, 10), stone, x, (top + BASE) / 2, z); k.add(cyl(0.55, 0.55, 0.16, 10), cap, x, top + 0.08, z); B.ccol(x, z, 0.5, top + 0.2);
  }
  // the decks' edges: railings, open at the stairs
  rail(dA[2] - 0.06, dA[1] + 0.3, dA[2] - 0.06, sAB[1] - 0.05, AY); rail(dA[2] - 0.06, sAB[3] + 0.05, dA[2] - 0.06, dA[3] - 0.06, AY);
  rail(dA[0] + 0.3, dA[3] - 0.06, sA0[0] - 0.05, dA[3] - 0.06, AY); rail(sA0[2] + 0.05, dA[3] - 0.06, dA[2] - 0.06, dA[3] - 0.06, AY);
  rail(dB[0] + 0.1, dB[3] - 0.06, sB0[0] - 0.05, dB[3] - 0.06, BY); rail(sB0[2] + 0.05, dB[3] - 0.06, dB[2] - 0.06, dB[3] - 0.06, BY);
  rail(dB[2] - 0.06, f3[1] + 0.05, dB[2] - 0.06, dB[3] - 0.1, BY);
  // the dividing wall (S6's, with its door): cut to a parapet; the door's frame stands, its leaf long gone
  { const z = Z(25), x0 = f3[0], x1 = X(41), d0 = O.door1.x0, d1 = O.door1.x1;
    for (const [a, b] of [[x0, d0], [d1, x1]]) { wallBox(a, b, z - 0.15, z + 0.15, 0, 1.1); k.add(rbox(b - a + 0.08, 0.1, 0.4, 0.04), cap, (a + b) / 2, 1.13, z); B.col((a + b) / 2, z, (b - a) / 2, 0.15, 1.2); }
    k.add(cyl(0.2, 0.2, 1.2, 12), cap, x1, 0.6, z);
    for (const x of [d0 - 0.12, d1 + 0.12]) { k.add(rbox(0.24, 2.6, 0.36, 0.03), stone, x, 1.3, z); B.col(x, z, 0.12, 0.18, 2.6); }
    k.add(rbox(d1 - d0 + 0.6, 0.3, 0.4, 0.04), cap, (d0 + d1) / 2, 2.75, z);
    for (const s of [-1, 1]) k.add(rbox(0.06, 0.18, 0.08, 0.01), iron, (s < 0 ? d0 : d1) + s * 0.02, 1.0, z + 0.2); }

  // ---- the labyrinth's door (S6's way to S16) bricked up by the council, its plate; LBA2's arrows still point at it
  { const S = O.sealed, x = f1[0];
    k.add(new THREE.BoxGeometry(0.4, S.h, S.w), M('s161_brickW', () => new THREE.MeshStandardMaterial({ map: brickT(), roughness: 0.95, emissive: '#ffffff', emissiveMap: brickT(), emissiveIntensity: 0.25 })), x - 0.3, S.h / 2, S.z);
    k.add(torus(S.w / 2 + 0.06, 0.11, 5, 16, Math.PI), cap, x + 0.04, S.h - S.w / 2 + 0.05, S.z, Math.PI / 2);
    for (const s of [-1, 1]) k.add(rbox(0.16, S.h - S.w / 2 + 0.05, 0.22, 0.03), cap, x + 0.04, (S.h - S.w / 2 + 0.05) / 2, S.z + s * (S.w / 2 + 0.06));
    k.add(rbox(0.04, 0.5, 0.86, 0.01), MAT.brass(), x - 0.08, 1.2, S.z);
    k.add(plane(0.8, 0.44), MAT.map(boardT(['SEALED BY THE COUNCIL', 'NO WAY THROUGH', 'CITADEL WORKS'], '#4a3a1a', '#f0d890'), 0.6), x - 0.055, 1.2, S.z, Math.PI / 2);
    B.col(x - 0.3, S.z, 0.25, S.w / 2 + 0.05, S.h);
    const arrow = (px, py, a) => { const s = new THREE.Shape(); s.moveTo(-0.2, -0.45); s.lineTo(0.2, -0.45); s.lineTo(0.2, 0.05); s.lineTo(0.42, 0.05); s.lineTo(0, 0.5); s.lineTo(-0.42, 0.05); s.lineTo(-0.2, 0.05); s.closePath(); k.add(new THREE.ShapeGeometry(s), MAT.paint('#26262c', 0.6), X(px), 0.012, Z(py), a, { rx: -Math.PI / 2 }); };
    arrow(4.3, 44.2, Math.PI / 2); arrow(6.9, 42.6, Math.PI / 2); arrow(6.4, 45.6, Math.PI / 2 - 0.4); arrow(9.6, 44.0, Math.PI / 2); }

  // ---- the goods lift's foot in the north-east alcove (where S6's way up to S5 is), its plate; the parcel chute
  { const [x0, z0, x1, z1] = al, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    k.add(rbox(2.0, 0.08, 1.9, 0.01), MAT.paint('#8a9096', 0.45), cx, 0.04, cz - 0.2);   // (the cab's floor: checker plate, a brass edge)
    for (let x = cx - 0.84; x < cx + 0.9; x += 0.24) for (let z = cz - 1.02; z < cz + 0.6; z += 0.24) k.add(rbox(0.1, 0.012, 0.03, 0.004), MAT.paint('#a8aeb2', 0.4), x, 0.085, z, 0.6);
    k.add(rbox(2.04, 0.03, 0.1, 0.005), MAT.brass(), cx, 0.09, cz + 0.72);
    // the cab: a teal frame round it (posts, a top rail) and its folding gate pushed to one side
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.add(rbox(0.07, 2.3, 0.07, 0.01), K.TEAL(), cx + a * 0.97, 1.15, cz - 0.2 + b * 0.92);
    for (const b of [-1, 1]) k.add(rbox(2.0, 0.07, 0.07, 0.01), K.TEAL(), cx, 2.3, cz - 0.2 + b * 0.92);
    for (const a of [-1, 1]) k.add(rbox(0.07, 0.07, 1.9, 0.01), K.TEAL(), cx + a * 0.97, 2.3, cz - 0.2);
    for (let i = 0; i < 6; i++) k.add(rbox(0.03, 2.1, 0.03, 0.005), K.TEAL(), cx + 0.62 + i * 0.06, 1.1, cz + 0.76);
    for (const y of [0.35, 1.1, 1.85]) k.add(rbox(0.36, 0.025, 0.025, 0.004), K.TEAL(), cx + 0.77, y, cz + 0.76);
    for (const a of [-1, 1]) B.ccol(cx + a * 0.97, cz + 0.72, 0.06, 2.3); B.ccol(cx + 0.8, cz + 0.76, 0.13, 2.1);
    for (const x of [cx - 1.0, cx + 1.0]) { k.add(rbox(0.1, H, 0.12, 0.01), iron, x, H / 2, z0 + 0.1); B.ccol(x, z0 + 0.1, 0.08, H); }
    k.add(rbox(2.2, 0.12, 0.14, 0.01), iron, cx, 2.6, z0 + 0.1);
    k.add(sphere(0.14, 12, 8), MAT.glow('#fff4e0', '#ffd890', 1.0), cx, 3.2, z0 + 0.2);
    k.add(plane(0.7, 0.36), MAT.map(boardT(['GOODS LIFT', 'UP · CLAIM HALL'], '#e8e2d2', '#2f6f74', 256, 132), 0.6), x1 + 0.75, 1.8, z1 + 0.01);
    k.add(plane(0.9, 0.3), MAT.map(boardT(['SORTING · ZEELICH PARCELS'], '#2f6f74', '#f0ead8', 256, 80), 0.6), x0 - 1.4, 2.4, z1 + 0.01); }
  R.exits.push({ ...B.world(O.lift.x, O.lift.z), r: 0.6, room: 'baggage' });
  R.entries = { baggage: { ...B.world(O.arrive.x, O.arrive.z), a: 0 } };
  R.spawn = R.entries.baggage;
  // the chute from the claim hall's belt: down out of the north wall onto a bin
  { const x = X(38.6), z = f3[1];
    k.add(rbox(1.0, 0.7, 0.5, 0.04), K.METAL(), x, 2.9, z + 0.25); k.add(plane(0.7, 0.45), MAT.flat('#14161a', 1), x, 2.85, z + 0.505);
    k.add(rbox(0.72, 0.05, 1.5, 0.01), K.METAL(), x, 2.0, z + 1.05, 0, { rx: 0.75 }); for (const s of [-1, 1]) k.add(rbox(0.04, 0.16, 1.5, 0.01), K.DARK(), x + s * 0.36, 2.05, z + 1.05, 0, { rx: 0.75 });
    k.add(rbox(1.3, 0.8, 1.0, 0.04), K.METAL(), x, 0.4, z + 2.0); B.col(x, z + 2.0, 0.65, 0.5, 0.85, { noStand: true });
    k.add(rbox(0.4, 0.28, 0.32, 0.03), MAT.paint('#2f8a9a', 0.55), x - 0.2, 0.92, z + 2.0); k.add(rbox(0.36, 0.24, 0.3, 0.03), MAT.paint('#c8a070', 0.6), x + 0.25, 0.9, z + 1.9, 0.3); }

  // ---- S6's pushing belts: stopped, stacked with parcels (each a belt on its drums, its parcels, its collider)
  const parcels = ['#c8a070', '#2f8a9a', '#b88a5a', '#a8302a', '#d8c8a0'];
  const beltAt = (px, py, len, ry, y) => {
    const x = X(px), z = Z(py);
    k.at(x, y, z, ry, () => { K.belt(k, len); for (let i = 0; i < Math.floor(len / 0.9); i++) k.add(rbox(0.5, 0.28 + (i % 3) * 0.06, 0.4, 0.04), MAT.paint(parcels[(i + Math.round(px)) % 5], 0.55), -len / 2 + 0.5 + i * 0.9, 0.99 + (i % 3) * 0.03, 0, (i % 2) * 0.2); });
    B.col(x, z, ry ? 0.5 : len / 2, ry ? len / 2 : 0.5, y + 0.9, { noStand: true });
  };
  beltAt(26.5, 8.5, 5.0, Math.PI / 2, BY); beltAt(26.5, 18.5, 5.0, Math.PI / 2, BY); beltAt(14.5, 11.5, 4.4, Math.PI / 2, AY); beltAt(29.5, 33.2, 4.4, 0, 0);
  // S6's lifts, left standing: an iron cage on its deck, chained, OUT OF USE (the depot built the stairs beside them)
  const oldLift = (px, py, y) => {
    const x = X(px), z = Z(py), s = 0.85;
    k.add(rbox(2 * s, 0.1, 2 * s, 0.01), MAT.paint('#3a3c42', 0.5), x, y + 0.05, z);
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.add(rbox(0.08, 2.6, 0.08, 0.01), iron, x + a * s, y + 1.3, z + b * s);
    for (const b of [-1, 1]) { k.add(rbox(2 * s, 0.07, 0.07, 0.01), iron, x, y + 2.6, z + b * s); k.add(rbox(0.07, 0.07, 2 * s, 0.01), iron, x + b * s, y + 2.6, z); }
    for (let i = -3; i <= 3; i++) k.add(rbox(0.025, 2.4, 0.025, 0.005), teal, x + i * 0.24, y + 1.3, z + s);
    for (let i = 0; i < 8; i++) k.add(torus(0.04, 0.01, 4, 8), iron, x - 0.5 + i * 0.13, y + 1.05 - Math.sin(i / 7 * Math.PI) * 0.12, z + s + 0.03, 0, { rx: i % 2 ? Math.PI / 2 : 0 });
    k.add(plane(0.36, 0.2), MAT.map(boardT(['OUT OF USE'], '#b0302c', '#f0ead8', 160, 80), 0.6), x, y + 0.75, z + s + 0.05);
    B.col(x, z, s + 0.05, s + 0.05, y + 2.7, { noStand: true });
  };
  oldLift(11.4, 15.5, AY); oldLift(11.2, 33.6, 0); oldLift(41.5, 13.0, 0); oldLift(23.3, 4.2, BY);
  // ladders against the decks' faces (S6's ladders; the depot's men still use them)
  const ladder = (x, z, ry, h) => k.at(x, 0, z, ry, () => { for (const s of [-1, 1]) k.add(rbox(0.06, h + 0.6, 0.06, 0.01), MAT.wood('dark'), s * 0.24, (h + 0.6) / 2, 0); for (let y = 0.3; y < h + 0.4; y += 0.3) k.add(rbox(0.5, 0.04, 0.04, 0.005), MAT.wood('honey'), 0, y, 0); });
  ladder(dB[2] + 0.06, Z(15), Math.PI / 2, BY); ladder(X(18.4), dA[3] + 0.06, 0, AY);

  // ---- racks of parcels along the tall walls, Zeelich's crates, box stacks, the sorting hopper, a giver of a pile
  const parcelRow = (g, gw, gy, row) => { for (let x = -gw / 2 + 0.2; x < gw / 2 - 0.1; x += 0.42) g.add(rbox(0.34, 0.22 + ((row * 3 + Math.round(x * 5)) % 3) * 0.05, 0.3, 0.02), MAT.paint(parcels[Math.abs(Math.round(x * 5 + row)) % 5], 0.6), x, gy + 0.13, 0); };
  const rack = (x, z, ry, y, w = 2.4) => B.put(x, z, ry, (kk) => goodsShelf(kk, { w, h: 2.2, d: 0.45, rows: 4, pal: 'dark', goods: parcelRow }), { y });
  for (const px of [25.8, 29.0, 32.0]) rack(X(px), dB[1] + 0.3, 0, BY);
  for (const px of [35.6, 40.6]) rack(X(px), f3[1] + 0.3, 0, 0);
  rack(X(49.2), f3[1] + 0.3, 0, 0, 1.6);
  for (const py of [19.5, 22.4, 25.3]) rack(dA[0] + 0.3, Z(py), Math.PI / 2, AY);
  for (const px of [2.0, 4.8, 7.6]) rack(X(px), f1[1] + 0.3, 0, 0);
  for (const py of [48.0, 50.8, 53.6]) rack(f1[0] + 0.3, Z(py), Math.PI / 2, 0);
  for (const py of [39.0, 42.0]) rack(f3[0] + 0.3, Z(py), Math.PI / 2, 0, 2.2);
  const zc = [[44.5, 31.5, 0.8], [45.6, 32.4, 0.7], [44.9, 31.9, 0.6, 0.8], [48.8, 49.5, 0.8], [48.6, 50.6, 0.7], [16.6, 47.0, 0.8], [17.6, 46.2, 0.7], [30.5, 27.5, 0.7], [37.2, 51.5, 0.8], [19.3, 26.2, 0.7, AY], [31.6, 21.0, 0.7, BY]];
  for (const [px, py, s, y = 0] of zc) B.put(X(px), Z(py), (px * 7) % 1, (kk) => K.crate(kk, s, (px + py) % 2 < 1), { y });
  for (const [px, py, n, seed, y = 0] of [[36.8, 54.0, 3, 31], [48.6, 22.0, 3, 32], [19.0, 52.5, 2, 33], [13.0, 22.0, 3, 34, AY], [31.4, 12.0, 2, 35, BY], [36.0, 32.5, 3, 36]]) B.put(X(px), Z(py), seed * 0.3, (kk) => boxStack(kk, { n, seed, w: 0.66 }), { y });
  for (const [px, py] of [[2.6, 36.0], [42.0, 54.0]]) B.put(X(px), Z(py), px, (kk) => sackPile(kk, { seed: Math.round(px) }));
  // (S6's gathering device: the sorting hopper on its legs, a chute into a cart)
  { const x = X(7.5), z = Z(49.2);
    k.add(lathe([[0.25, 0], [0.9, 0.9], [0.9, 1.2], [0.001, 1.2]].map(([a, b]) => [a, b]), 4), K.METAL(), x, 1.5, z, Math.PI / 4);
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.add(rbox(0.14, 1.6, 0.14, 0.02), K.DARK(), x + a * 0.55, 0.8, z + b * 0.55);
    k.add(rbox(1.36, 0.1, 1.36, 0.02), K.DARK(), x, 2.72, z); for (const b of [-1, 1]) k.add(rbox(1.2, 0.08, 0.08, 0.01), K.DARK(), x, 0.5, z + b * 0.55);
    k.add(rbox(0.3, 0.06, 1.2, 0.01), K.METAL(), x, 1.0, z + 1.0, 0, { rx: -0.45 });
    B.col(x, z, 0.7, 0.7, 2.7, { noStand: true });
    B.put(x, z + 2.0, 0, (kk) => { kk.add(rbox(1.2, 0.5, 0.8, 0.03), MAT.wood('honey'), 0, 0.55, 0); for (const s of [-1, 1]) kk.add(cyl(0.14, 0.14, 0.06, 12), K.DARK(), s * 0.45, 0.14, 0, 0, { rx: Math.PI / 2 }); kk.add(rbox(0.4, 0.26, 0.3, 0.03), MAT.paint('#2f8a9a', 0.55), 0.2, 0.93, 0); return { hw: 0.6, hd: 0.4, top: 1.0 }; }); }
  // free-standing racks back to back in aisles (the depot's), pallets of parcels, sorting tables
  const aisle = (px, py, n, alongX, y = 0) => { const x = X(px), z = Z(py); for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * 2.42; for (const s of [-1, 1]) { if (alongX) B.put(x + o, z + s * 0.24, s > 0 ? 0 : Math.PI, (kk) => goodsShelf(kk, { w: 2.4, h: 2.2, d: 0.45, rows: 4, pal: 'dark', goods: parcelRow }), { y }); else B.put(x + s * 0.24, z + o, s > 0 ? Math.PI / 2 : -Math.PI / 2, (kk) => goodsShelf(kk, { w: 2.4, h: 2.2, d: 0.45, rows: 4, pal: 'dark', goods: parcelRow }), { y }); } } };
  aisle(40.0, 41.6, 4, false); aisle(45.4, 41.6, 4, false); aisle(38.4, 19.2, 2, true); aisle(19.5, 39.2, 2, true); aisle(13.6, 49.0, 3, false);
  const pallet = (px, py, ry, seed, y = 0) => B.put(X(px), Z(py), ry, (kk) => {
    for (const s of [-0.45, 0, 0.45]) kk.add(rbox(0.12, 0.1, 1.0, 0.01), MAT.wood('dark'), s, 0.05, 0);
    for (let i = 0; i < 5; i++) kk.add(rbox(1.2, 0.03, 0.16, 0.005), MAT.wood('honey'), 0, 0.115, -0.4 + i * 0.2);
    kk.at(-0.28, 0.13, -0.2, 0, () => boxStack(kk, { n: 3, seed, w: 0.55 })); kk.at(0.3, 0.13, 0.22, 0.3, () => boxStack(kk, { n: 2, seed: seed + 1, w: 0.5 }));
    kk.add(rbox(0.5, 0.36, 0.42, 0.04), MAT.paint('#2f8a9a', 0.55), 0.3, 0.31, -0.25); kk.add(rbox(0.52, 0.04, 0.44, 0.01), MAT.brass(), 0.3, 0.42, -0.25);
    return { hw: 0.62, hd: 0.52, top: 1.2 }; }, { y });
  pallet(36.6, 22.0, 0.1, 41); pallet(47.2, 16.8, -0.2, 42); pallet(37.0, 31.0, 0.3, 43); pallet(48.0, 36.6, 0, 44); pallet(4.2, 53.4, 0.2, 45); pallet(10.4, 54.0, -0.1, 46); pallet(19.2, 40.0 - 4.2, 0.4, 47);
  pallet(23.6, 33.6, 0.2, 48); pallet(18.0, 4.0, -0.3, 49, AY); pallet(28.6, 14.0, 0.15, 50, BY);
  const table = (px, py, ry, y = 0) => B.put(X(px), Z(py), ry, (kk) => {
    kk.add(rbox(2.0, 0.06, 0.9, 0.01), K.METAL(), 0, 0.9, 0); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) kk.add(rbox(0.06, 0.88, 0.06, 0.01), K.DARK(), a * 0.92, 0.44, b * 0.38);
    kk.add(rbox(1.9, 0.04, 0.8, 0.01), K.DARK(), 0, 0.25, 0);
    [[-0.6, '#c8a070', 0.3], [-0.1, '#2f8a9a', 0.24], [0.5, '#b88a5a', 0.34]].forEach(([x, c, h]) => kk.add(rbox(0.42, h, 0.36, 0.03), MAT.paint(c, 0.6), x, 0.93 + h / 2, 0.05, x));
    kk.add(rbox(0.3, 0.06, 0.3, 0.01), MAT.brass(), 0.75, 0.96, -0.2); kk.add(cyl(0.02, 0.02, 0.3, 6), MAT.brass(), 0.86, 1.1, -0.3);   // (the parcel scale)
    for (let i = 0; i < 3; i++) kk.add(rbox(0.22, 0.01, 0.3, 0.003), MAT.paint('#f2ead6', 0.7), -0.25 + i * 0.04, 0.935 + i * 0.008, -0.28);
    return { hw: 1.0, hd: 0.45, top: 1.0 }; }, { y });
  table(46.8, 10.2, 0); table(5.6, 38.6, 0.1); table(17.4, 20.0, Math.PI / 2, AY); table(30.0, 29.6, 0);  // (a crate pile that gives, LBA2's bonus crates)
  // (REVIEW-3, 17.12: the east hall's south-west end was bare tile: a sorting table at the aisles' foot, a parcel cart, a
  //  stack of the council's crates against the parapet, one pallet more. Clear floor kept between them, px 34–37 × py
  //  44–49 and px 41–46 × py 47–51, for the people the depot may get)
  table(38.6, 48.8, 0);
  B.put(X(44.2), Z(52.6), 0.5, (kk) => {
    kk.add(rbox(1.4, 0.08, 0.8, 0.02), MAT.wood('honey'), 0, 0.32, 0);
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) kk.add(cyl(0.12, 0.12, 0.06, 12), K.DARK(), sx * 0.55, 0.12, sz * 0.34, 0, { rx: Math.PI / 2 });
    for (const sz of [-1, 1]) kk.add(cyl(0.025, 0.025, 0.85, 6), MAT.steel(), -0.72, 0.72, sz * 0.32, 0, { rz: 0.2 });
    kk.add(cyl(0.025, 0.025, 0.7, 6), MAT.steel(), -0.8, 1.13, 0, 0, { rx: Math.PI / 2 });
    [[-0.35, 0, 0.55, 0.34, '#c8a070'], [0.3, 0.05, 0.5, 0.3, '#2f8a9a'], [-0.05, 0.36, 0.45, 0.26, '#b88a5a']].forEach(([x, y, w, h, c]) => kk.add(rbox(w, h, 0.45, 0.04), MAT.paint(c, 0.55), x, 0.36 + y + h / 2, 0));
    return { hw: 0.78, hd: 0.42, top: 1.0 }; });
  B.put(X(34.6), Z(50.6), 0.05, (kk) => { const r = K.crate(kk, 0.8, true); kk.at(0.02, 0.8, 0.0, 0.2, () => K.crate(kk, 0.6, false)); return { hw: 0.42, hd: 0.42, top: 1.4 }; });
  B.put(X(34.7), Z(52.0), -0.1, (kk) => K.crate(kk, 0.7, false));
  pallet(40.6, 54.0, 0.15, 52);
  R.givers.push({ id: 'bd_crates', ...B.world(X(45.0), Z(32.0)), y: 0, r: 1.5, top: 1.2, kinds: ['money', 'life'], n: 2 });
  // ---- the lamps: globes on the tall walls, the lights
  const glow = MAT.glow('#fff4e0', '#ffd890', 1.0);
  for (const [px, py, side, y] of [[14, 0.8, 'n', AY + 2.6], [27, 0.8, 'n', BY + 2.8], [36.5, 5.5, 'n', 3.4], [49, 5.5, 'n', 3.4], [9.8, 10, 'w', AY + 2.6], [9.8, 24, 'w', AY + 2.6], [4.5, 30, 'n', 3.4], [0, 36, 'w', 3.4], [0, 50, 'w', 3.4]]) {
    const x = side === 'w' ? X(px) + 0.14 : X(px), z = side === 'n' ? Z(py) + 0.14 : Z(py);
    k.add(sphere(0.16, 12, 8), glow, x, y, z); k.add(rbox(0.12, 0.2, 0.12, 0.02), iron, side === 'w' ? x - 0.08 : x, y - 0.2, side === 'n' ? z - 0.08 : z);
  }
  for (const [px, py, y, i, d] of [[15, 12, AY + 3.2, 5, 15], [27, 12, BY + 3.4, 5, 15], [42, 15, 3.8, 5.5, 16], [42, 44, 3.8, 5.5, 16], [10, 44, 3.8, 5.5, 16], [27, 31, 3.6, 4.5, 13]]) B.light('#ffe8c8', i, d, X(px), y, Z(py));
  return B.finish();
}
