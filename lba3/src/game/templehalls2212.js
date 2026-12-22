// TEMPLEHALLS-2212 (row 441; the owner, 22.12, walking the Temple of Bù: "full of empty halls", "it feels short of
// content"; the plan, zone by zone, approved the same day). The lower hall (butemple): the lattice of pillars, steles,
// urns and spikes scattered over every floor is gone; each part has its one purpose, its own floor and its own light:
//   1  the dig's camp by the great relief: Ilka and Dallan's table, bedrolls, stove, the relief strung in squares
//   2  the tour's station: the cart, the lever and the box, nothing else
//   3  the ball run on the east floor: two lanes the tour's stone balls still roll along, the lever on the platform
//      that holds them, and the keepers' chest its rod unbars
//   4  the snakes' court: the guardian, the bell, the latch; two snakes left in its far corners
//   5  the west hall, which led nowhere, fallen in: what is left is the way to the steel doors
//   and the stair between the temple's two floors: a map of both beside it, on both floors
// `?templehalls=old` (or old Temple-163 / temple doors): the hall as it was. The plan's part: temple161plan.js; the
// story's (the lever, the chest, who is hit, the lines): story/templehalls2212.js.
import * as THREE from 'three';
import { MAT, rbox, plane, cyl, sphere, torus, canvasTex } from './props.js';
import { glowSprite } from './interiors.js';
import { THALLS } from './temple161plan.js';
export { THALLS };

// the ball run, in cells: the lanes' rows, where a ball leaves (the platform's ring) and where it goes in (the east wall)
export const RUN = { lanes: [22, 28], from: 48, to: 56, r: 0.5, lever: [41.2, 22.9], chest: [39.75, 25], board: [49.0, 19.3], gate: [47.5, 25] };
// each part's floor: a tint over the one stone (multiplied, so the masonry stays the same)
const TINT = { camp: [1.06, 0.96, 0.8], bed: [0.74, 0.66, 0.6], hall: [0.94, 0.92, 0.9], run: [0.84, 0.92, 1.04], court: [1.1, 0.98, 0.74], steel: [0.72, 0.8, 0.94], stair: [0.86, 0.9, 1.0] };
export function tint2212(i, j) {
  if (i >= 33 && j < 13) return TINT.stair;
  if (j < 12 && i < 33) return TINT.camp;
  if (i >= 38 && j < 38) return TINT.run;
  if (i >= 29 && j >= 38) return TINT.court;
  if (i < 27 && j >= 20) return TINT.steel;
  return j <= 16 && i >= 8 ? TINT.bed : TINT.hall;
}

// the two floors on one board, the stair between them a red line, a red ring where he stands
function floorsTex(here) {
  return canvasTex(640, 400, (x, w, h) => {
    x.fillStyle = '#e2d2b0'; x.fillRect(0, 0, w, h);
    for (let n = 0; n < 300; n++) { x.fillStyle = `rgba(110,80,50,${(n % 5) * 0.02})`; x.fillRect((n * 89) % w, (n * 53) % h, 7, 3); }
    x.strokeStyle = '#5a3a2a'; x.lineWidth = 10; x.strokeRect(5, 5, w - 10, h - 10);
    x.fillStyle = '#5a3a2a'; x.textAlign = 'center'; x.font = 'bold 34px serif'; x.fillText('TEMPLE OF BÙ', w / 2, 46);
    // a floor as a slab seen from above at a slant
    const slab = (y, name, at) => {
      x.fillStyle = '#c8b088'; x.strokeStyle = '#5a3a2a'; x.lineWidth = 5;
      x.beginPath(); x.moveTo(110, y); x.lineTo(530, y); x.lineTo(590, y + 88); x.lineTo(50, y + 88); x.closePath(); x.fill(); x.stroke();
      x.fillStyle = '#5a3a2a'; x.font = 'bold 28px serif'; x.fillText(name, at, y + 56);
    };
    slab(84, 'TOURS · PARK', 420); slab(268, 'THE RELIEF · THE CART', 262);
    const up = [170, 128], dn = [510, 300];
    x.setLineDash([16, 10]); x.strokeStyle = '#c8302a'; x.lineWidth = 8; x.beginPath(); x.moveTo(...up); x.lineTo(up[0] + 40, 222); x.lineTo(dn[0] - 20, 222); x.lineTo(...dn); x.stroke(); x.setLineDash([]);
    for (const p of [up, dn]) { x.fillStyle = '#c8302a'; x.beginPath(); x.arc(p[0], p[1], 12, 0, 7); x.fill(); }
    x.font = 'bold 24px serif'; x.fillStyle = '#c8302a'; x.fillText('STAIR', 350, 212);
    const p = here === 'up' ? up : dn; x.lineWidth = 6; x.strokeStyle = '#c8302a'; x.beginPath(); x.arc(p[0], p[1], 24, 0, 7); x.stroke();
    x.fillStyle = '#5a3a2a'; x.font = 'bold 20px serif'; x.fillText('YOU ARE HERE', p[0] + (here === 'up' ? 0 : -4), here === 'up' ? 112 - 34 + 6 : p[1] + 46);
  });
}
// the board on two posts, its face toward +z turned by ry
export function floorsBoard({ T }, i, j, ry, here) {
  T.put(i, j, ry, (kk) => {
    const dark = MAT.wood('dark');
    for (const s of [-1, 1]) kk.add(rbox(0.1, 2.15, 0.1, 0.01), dark, s * 1.0, 1.07, 0);
    kk.add(rbox(2.1, 1.36, 0.07, 0.02), dark, 0, 1.45, -0.01);
    kk.add(plane(1.96, 1.22), MAT.map(floorsTex(here), 0.92), 0, 1.45, 0.035);
    kk.add(rbox(2.3, 0.08, 0.3, 0.02), dark, 0, 2.18, 0.04);
  });
  T.box(i, j, 1.05, 0.1, 2.1, ry);
  T.lamp(i, j + 0.8, '#ffe0b0');
}

// ---------------------------------------------------------------- the lower hall
export function down2212({ B, T, k, R }) {
  const { X, Z, Y, W } = T, out = (R.t2212 = {}), dark = MAT.wood('dark'), iron = MAT.iron();
  const world = (c) => W(c[0], c[1]);
  const mesh = (g, geo, m, x = 0, y = 0, z = 0) => { const me = new THREE.Mesh(geo, m); me.position.set(x, y, z); me.castShadow = me.receiveShadow = true; g.add(me); return me; };
  // ---- 1 the camp: between the cut they came in by and the relief they read
  // the relief strung in squares, a numbered tag on every other crossing
  {
    const y0 = Y(18.5, 1.5) + 2.45, z = Z(1) + 0.02 + 0.36, cord = MAT.flat('#f4efe0', 0.9), tag = MAT.flat('#e8762a', 0.7);
    for (let n = -3; n <= 3; n++) k.add(cyl(0.012, 0.012, 3.5, 4), cord, X(18.5) + n * 1.05, y0, z);
    for (let n = -1; n <= 1; n++) k.add(cyl(0.012, 0.012, 6.7, 4), cord, X(18.5), y0 + n * 0.95, z, 0, { rz: Math.PI / 2 });
    for (let a = -3; a <= 3; a++) for (let b = -1; b <= 1; b++) if ((a + b) % 2 === 0) k.add(rbox(0.16, 0.11, 0.015, 0.004), tag, X(18.5) + a * 1.05, y0 + b * 0.95 - 0.09, z + 0.01);
  }
  // the finds' table: cores, a lamp, papers, a brush
  T.put(10.0, 8.4, 0.08, (kk) => {
    kk.add(rbox(2.4, 0.07, 0.95, 0.02), MAT.planks('honey'), 0, 0.86, 0);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) kk.add(rbox(0.07, 0.84, 0.07, 0.01), dark, sx * 1.08, 0.42, sz * 0.38);
    for (let n = 0; n < 4; n++) kk.add(cyl(0.05, 0.05, 0.5, 8), n === 2 ? MAT.flat('#a8d8e8', 0.4, { emissive: '#3a8aa8', emissiveIntensity: 0.4 }) : MAT.stone('grey', 1), -0.85 + n * 0.3, 0.95, 0.02, 0, { rx: Math.PI / 2 });
    kk.add(rbox(0.5, 0.015, 0.36, 0.004), MAT.paper('#f2ead2', '#4a4a5a', 'lines'), 0.42, 0.905, 0.1, 0.2); kk.add(rbox(0.5, 0.015, 0.36, 0.004), MAT.paper('#f2ead2', '#4a4a5a', 'lines'), 0.55, 0.915, 0.02, -0.15);
    kk.add(cyl(0.02, 0.02, 0.4, 6), iron, 1.0, 1.08, -0.28); kk.add(sphere(0.1, 10, 8), MAT.glow('#fff2c8', '#ffd890', 1.6), 1.0, 1.32, -0.28);
  });
  T.box(10.0, 8.4, 1.22, 0.5, 0.92, 0.08); T.lamp(10.0, 8.2, '#ffd8a0'); T.reserve(10.0, 8.4, 2);
  // two bedrolls and their packs round the stove
  for (const [i, j, a, c] of [[15.0, 8.8, 0.25, '#7a3a34'], [18.4, 8.9, -0.3, '#3a5a6a']]) T.put(i, j, a, (kk) => {
    kk.add(rbox(0.8, 0.09, 1.8, 0.04), MAT.cloth(c, '#e8dcc0'), 0, 0.05, 0); kk.add(rbox(0.7, 0.15, 0.34, 0.06), MAT.cloth('#e8dcc0', c), 0, 0.14, -0.68);
    kk.add(rbox(0.42, 0.46, 0.3, 0.08), MAT.flat('#6a5a3a', 0.95), 0.78, 0.23, -0.5); kk.add(rbox(0.36, 0.1, 0.32, 0.04), MAT.flat('#8a7a4a', 0.95), 0.78, 0.48, -0.5);
  });
  T.reserve(15, 8.8, 2); T.reserve(18.4, 8.9, 2);
  T.put(16.7, 8.4, 0, (kk) => {
    kk.add(cyl(0.26, 0.3, 0.42, 12), iron, 0, 0.21, 0); kk.add(cyl(0.2, 0.2, 0.03, 12), MAT.glow('#ffb060', '#ff7a20', 1.5), 0, 0.43, 0);
    kk.add(cyl(0.13, 0.15, 0.2, 10), MAT.steel(), 0, 0.55, 0); kk.add(torus(0.1, 0.012, 4, 10, Math.PI), iron, 0, 0.64, 0);
  }, 0.36, 0.7);
  T.lamp(16.7, 8.6, '#ffa860');
  // the hall's own fires, two at the relief's sides and two at its ends, so its length reads
  T.brazier(12.9, 1.9); T.brazier(2.3, 1.9); T.brazier(2.3, 10.2); T.brazier(30.6, 10.2);
  // ---- 2 the station and its line: lamps only (temple163.js has the rest)
  T.lamp(20.5, 17.6, '#ffd8a0'); T.lamp(27.5, 17.6, '#ffd8a0'); T.lamp(35, 18.0, '#ffb070');
  // ---- 3 the ball run
  {
    const y = Y(50.5, 24.5), LX = [X(RUN.from), X(RUN.to)], mid = (LX[0] + LX[1]) / 2, L = LX[1] - LX[0], stone = MAT.stone('slate', 1), ring = MAT.stone('grey', 1), hole = MAT.flat('#07060a', 0.95);
    const red = MAT.flat('#c8302a', 0.7), white = MAT.flat('#e8e0d0', 0.7);
    out.lanes = RUN.lanes.map((j) => {
      const z = Z(j);
      k.add(rbox(L, 0.02, 0.86, 0.005), stone, mid, y + 0.012, z);                                            // the worn groove
      for (const s of [-1, 1]) { const n = 12; for (let q = 0; q < n; q++) k.add(rbox(L / n + 0.002, 0.03, 0.09, 0.004), q % 2 ? red : white, LX[0] + (q + 0.5) * L / n, y + 0.016, z + s * 0.62); }   // the tours' marking
      const glow = [];
      for (const [x, d] of [[LX[0], 1], [LX[1], -1]]) {   // the rings: out of the platform's wall, into the hall's
        k.add(torus(0.6, 0.1, 6, 20), ring, x + d * 0.03, y + 0.6, z, Math.PI / 2); k.add(cyl(0.58, 0.58, 0.04, 20), hole, x + d * 0.02, y + 0.6, z, 0, { rz: Math.PI / 2 });
      }
      const gs = glowSprite('#ff7a40', 1.5, 0); gs.position.set(LX[0] + 0.35, y + 0.6, z); B.group.add(gs); glow.push(gs);
      const g = new THREE.Group(); g.position.set(LX[0] - 0.4, y + RUN.r, z); g.visible = false; B.group.add(g);
      const roll = new THREE.Group(); g.add(roll);
      mesh(roll, sphere(RUN.r, 16, 12), MAT.rubble('slate')); mesh(roll, torus(RUN.r, 0.03, 5, 20), MAT.flat('#8a7a64', 0.9));   // (a carved band, so its turning shows)
      return { g, roll, glow: gs, z: B.cz + z, x0: B.cx + LX[0], x1: B.cx + LX[1], y };
    });
    out.y = y;
    // the platform: a step, a landing; its fires; the lever and the rod along the wall to the chest's bar
    const yp = Y(39.7, 25);
    for (const j of [22.5, 27.5]) T.brazier(43.6, j);
    const [li, lj] = RUN.lever, lv = k.pivot(X(li), Y(li, lj), Z(lj), 0);
    mesh(lv, rbox(0.62, 0.3, 0.46, 0.04), MAT.plates('#5a5c64', 1), 0, 0.15, 0);
    const arm = new THREE.Group(); arm.position.y = 0.28; lv.add(arm);
    mesh(arm, cyl(0.045, 0.055, 1.15, 8), MAT.steel(), 0, 0.56, 0); mesh(arm, sphere(0.13, 12, 9), MAT.flat('#d8342a', 0.45), 0, 1.18, 0);
    B.ccol(X(li), Z(lj), 0.32, Y(li, lj) + 1.2, { noStand: true });
    const [ci, cj] = RUN.chest, cg = k.pivot(X(ci), yp, Z(cj), Math.PI / 2), wood = MAT.wood('red'), br = MAT.brass();
    mesh(cg, rbox(1.2, 0.56, 0.7, 0.03), wood, 0, 0.28, 0); for (const s of [-1, 1]) mesh(cg, rbox(0.08, 0.58, 0.73, 0.01), br, s * 0.44, 0.29, 0);
    mesh(cg, rbox(1.06, 0.02, 0.56, 0.004), MAT.flat('#1a120c', 1), 0, 0.57, 0);
    const lid = new THREE.Group(); lid.position.set(0, 0.57, -0.35); cg.add(lid);
    { const half = new THREE.CylinderGeometry(0.35, 0.35, 1.2, 14, 1, false, 0, Math.PI); half.rotateZ(Math.PI / 2); const m = mesh(lid, half, wood, 0, 0, 0.35); m.scale.y = 0.7; for (const s of [-1, 1]) { const b = new THREE.CylinderGeometry(0.37, 0.37, 0.08, 14, 1, false, 0, Math.PI); b.rotateZ(Math.PI / 2); mesh(lid, b, br, s * 0.44, 0, 0.35).scale.y = 0.7; } }
    const bar = new THREE.Group(); bar.position.set(0.86, 0.34, 0.42); cg.add(bar);
    mesh(bar, rbox(1.75, 0.13, 0.08, 0.02), iron, -0.86, 0, 0); mesh(bar, rbox(0.24, 0.24, 0.05, 0.02), MAT.flat('#d8342a', 0.5), -0.86, 0, 0.05);
    for (const s of [-1, 1]) mesh(cg, rbox(0.1, 0.5, 0.12, 0.01), iron, s * 0.86, 0.25, 0.4);
    B.col(X(ci), Z(cj), 0.42, 0.72, yp + 0.85, { noStand: true });
    k.add(cyl(0.03, 0.03, Math.abs(cj - lj) * 0.8672 - 1.0, 6), iron, X(ci) + 0.95, yp + 0.08, Z((cj + lj) / 2 - 0.25), 0, { rx: Math.PI / 2 });   // (the rod on the floor, from the lever to the chest)
    const cs = glowSprite('#ffd890', 1.5, 0.5); cs.position.set(X(ci), yp + 1.0, Z(cj)); B.group.add(cs);
    T.lamp(ci + 1.5, cj, '#ffd890');
    out.lever = { ...world(RUN.lever), y: Y(li, lj), arm }; out.chest = { ...W(ci + 1.1, cj), y: yp, lid, bar, glow: cs, at: world(RUN.chest) };
    out.setHeld = (b) => { arm.rotation.z = b ? -0.75 : 0.75; bar.rotation.z = b ? -1.35 : 0; };
    out.setTaken = (b) => { lid.rotation.x = b ? -1.15 : 0; cs.visible = !b; };
    // the tours' board where he comes to it from the line
    T.sign(RUN.board[0], RUN.board[1], 0, 'BALL RUN', '#c8302a', '#f4eadc'); T.read('t441_run', RUN.board[0], RUN.board[1] + 0.9, 1.1);
    T.lamp(51.5, 25, '#cfe0ff'); T.lamp(53.5, 21.5, '#cfe0ff'); T.lamp(53.5, 29, '#cfe0ff'); T.lamp(44, 18.5, '#cfe0ff'); T.lamp(41.2, 39.5, '#ffb070');
    T.brazier(55.2, 18.9); T.brazier(54.9, 33.2);
  }
  // ---- 4 the snakes' court: one light on each thing that matters (the guardian, the bell, the way out)
  T.lamp(40.9, 53.4, '#ffd890'); T.lamp(41.4, 46.6, '#ffc890'); T.brazier(31.6, 48.4); T.brazier(31.6, 53.4);
  // ---- 5 the west hall fallen in: a slope of its stones where the way went on, props that held it a while
  {
    const rub = MAT.rubble('grey'), block = MAT.stone('sand', 1), y = Y(9.5, 31.5);
    for (let n = 0; n < 16; n++) { const i = 7.5 + (n % 8) * 0.62, row = Math.floor(n / 8), x = X(i), z = Z(33.75 - row * 0.5); k.add(sphere(0.62 - row * 0.16 + (n % 3) * 0.1, 8, 6), rub, x, y + 0.12 + (1 - row) * 0.35, z, n, { sy: 0.75 }); if (n % 2) k.add(rbox(0.62, 0.34, 0.46, 0.05), block, x + 0.2, y + 0.45 + (1 - row) * 0.4, z + 0.1, n * 0.8, { rz: 0.25 }); }
    for (let n = 0; n < 6; n++) { const z = Z(29.4 + n * 0.8), x = X(7.35); k.add(sphere(0.6 + (n % 2) * 0.12, 8, 6), rub, x, y + 0.25, z, n, { sy: 0.9 }); k.add(rbox(0.5, 0.32, 0.6, 0.05), block, x + 0.32, y + 0.2, z, n * 0.6, { rx: 0.2 }); }
    B.col(X(9.6), Z(33.6), 2.3, 0.42, y + 1.4, { noStand: true }); B.col(X(7.4), Z(31.5), 0.45, 2.2, y + 1.4, { noStand: true });
    for (const i of [8.7, 10.6]) k.add(cyl(0.08, 0.09, 2.3, 7), MAT.wood('pale'), X(i), y + 1.05, Z(33.2), 0, { rx: -0.35, rz: i > 9 ? 0.12 : -0.1 });
    T.lamp(9.6, 31.0, '#ffb070'); T.lamp(12.5, 23.5, '#ffb070'); T.reserve(9, 33, 2);
    T.sign(11.9, 32.4, 0, 'WEST HALL · FALLEN IN', '#e8762a', '#2a1a10'); T.sign(14.6, 28.95, 0, 'STEEL DOORS  →', '#e8762a', '#2a1a10');
  }
  // ---- the stair up: the corridor's lamps, the map of the two floors by the rubble
  floorsBoard({ T }, 56.6, 1.35, 0, 'down'); T.read('t441_floors', 56.6, 2.4, 1.2);
  T.lamp(41, 2.6, '#9fc8ff'); T.lamp(48.5, 2.6, '#9fc8ff'); T.lamp(35.5, 8.5, '#9fc8ff'); T.brazier(37.6, 4.0);
  out.stair = W(60.2, 1.6);
  return out;
}

// upstairs: the map beside the stair down (temple161.js buildHall)
export function up2212({ T }, i, j) { floorsBoard({ T }, i, j, 0, 'up'); T.read('t441_floors', i, j + 1.0, 1.2); }
