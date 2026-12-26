// WELL-71 (the user's spec, docs/lba-maturity/WELL-71-SPEC.md): the works under the town well, "Where Does the Water Go?".
// The well cave (interiors.js buildWell) is one room laid out west to east along the water's way:
//   A  the ladder's foot: warm water round his feet, a safe ledge, a tin bucket, the knocking pipe, a low stone arch;
//   B  the wash room: the stream in a stone channel, a small waterwheel over it (the bucket jams it), a wooden gate that
//      dams the channel so the water rises onto the blades, the shaft along the north wall to the bridge's winch, the
//      raised maintenance bridge over the sump, and the ledge it would reach;
//   C  the strainer pool: a shallow channel running to a fixed grate, the far bank (the safe patch of stone), the
//      recess with the three dark crystals, the vein and the upward pipe the pump draws through.
// Everything here is built once with the room; the story (story/well71.js) moves it on the one pump clock. The layout's
// numbers are in WL (the room's own frame, metres: x east, z south, the floor at y 0), for the story and the tests.
import * as THREE from 'three';
import { Kit, MAT, M, rbox, cyl, sphere, torus, lathe, canvasTex } from './props.js';
import { wellSlate } from './roomkinds2312.js';   // (TEXROUND-2312)
import { crystalShell, crystalCore, growCrystal } from './crystallook.js';
import { HOLES, opening } from './holes2512.js';   // (HOLES-2512: real openings; ?holes2512=old)
import { SWEEP318 } from '../engine/sweep318.js';
import { NOTCH613 } from './notch613.js';   // (NOTCH-613: the ledge from wall to wall)
// (SWEEP-318: pieces that shared a face with a neighbour are set back 1 cm (S1) or stand 1 cm proud of it; ?sweep318=old)
const S1 = SWEEP318 ? 0.01 : 0;

// CH1-291 (the user on v205: "the third crystal doesn't work properly at the end of chapter 1"): the fixes at the well's
// end (interiors.js the vein's block, story/well71.js, story/prologue.js); ?ch1291=old: as before
export const CH1291_OLD = typeof location !== 'undefined' && /[?&]ch1291=old\b/.test(location.search);
export const WL = {
  shell: { ox: -6, W: 33, D: 14, H: 4 },          // x −22.5..10.5, z −7..7
  rope: { x: -20.0, z: 2.2 },                      // the ladder's foot (in the water, by the ledge)
  ledge: { x0: -22.5, x1: -20.7, z0: -6.6, z1: 6.9, top: 0.45 },
  liftTo: { x: -21.55, z: -2.6 },                  // where the returning water sets him down (off the rope's line)
  basin: { x0: -20.7, x1: -14.45, z0: -7, z1: 7 },
  bucket0: { x: -17.9, z: 2.9 },
  wallA: { x: -15, x0: -15.5, x1: -14.5 },
  arch: { z0: -6.2, z1: -3.8, z: -5.0, top: 2.35 },
  chB: { z0: -5.6, z1: -4.6, z: -5.1, x0: -14.5, x1: -4.0 },
  wheel: { x: -9.6, y: 1.25, z: -5.1, r: 1.1 },
  jam: { x: -8.75, y: 0.52, z: -4.62 },            // the bucket wedged in the wheel's lowest blades (east of the pier)
  gate: { x: -6.6, z: -4.5, stand: { x: -6.6, z: -3.55 } },
  spill: { x: -7.25 },
  shaftZ: -6.55,
  drum: { x: -4.55, y: 1.25, z: -6.55 },
  cleft: { x0: -4.0, x1: -1.6 },
  bridge: { z0: -4.4, z1: -3.3, z: -3.85, y: 0.18 },
  landing: { x: -0.55, z: -3.85 },                 // the far ledge: the encounter's checkpoint
  chC: { z0: -0.2, z1: 1.2, z: 0.5, x0: -1.6, x1: 9.9 },
  grate: { x: 10.1, z0: -0.35, z1: 1.35 },
  stones: [{ x: 1.55, z: 0.12 }, { x: 1.7, z: 0.86 }],
  recess: { x0: 4.9, x1: 10.5, z0: -7, z1: -2.6, wall: 4.5 },
  feed: { x: 7.2, z: -1.75 },                      // the big tick's feeding place, at the recess mouth
  crack: { x: 4.1, z: -5.4 },
  little: { x: 6.3, z: -4.2 },
  patch: { x: 6.6, z: 3.4 },                       // the safe patch of stone on the far bank
  riser: { x: 10.05, z: -5.6 },
  nodes: [[5.6, -3.7], [9.0, -3.9], [5.4, -5.7]],
  vein: { x: 8, z: -5.1 },
};

// a strip of water whose texture runs one way (`dir`: 'x' or 'z', `sp` its speed set each frame): one plane, one draw
const waterTex = (tone) => M('w71water' + tone, () => canvasTex(128, 128, (x, w, h) => {
  x.fillStyle = tone; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 46; i++) {
    const y = (i * 37) % h, x0 = (i * 53) % w, len = 18 + (i * 29) % 40;
    x.strokeStyle = `rgba(230,250,255,${0.12 + (i % 5) * 0.05})`; x.lineWidth = 1 + (i % 3);
    x.beginPath(); x.moveTo(x0, y); x.bezierCurveTo(x0 + len * 0.3, y - 2, x0 + len * 0.7, y + 2, x0 + len, y); x.stroke();
  }
}));
function waterStrip(group, x0, x1, z0, z1, y, { tone = '#3a9fb4', emissive = '#16606e', op = 0.82, dir = 'x', rep = 1 } = {}) {
  const t = waterTex(tone).clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  const w = x1 - x0, d = z1 - z0;
  if (dir === 'x') t.repeat.set((w / 2.5) * rep, (d / 2.5) * rep); else { t.repeat.set((d / 2.5) * rep, (w / 2.5) * rep); t.rotation = Math.PI / 2; t.center.set(0.5, 0.5); }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ map: t, color: '#ffffff', emissive, emissiveIntensity: 0.55, roughness: 0.12, metalness: 0.05, transparent: true, opacity: op, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); m.renderOrder = 1; m.receiveShadow = true;
  m.userData.keep = true; group.add(m);
  const W = { mesh: m, tex: t, dir, sp: 0, off: 0, y0: y };
  W.flow = (dt, sp) => { W.off = (W.off + sp * dt / 2.5) % 1000; if (dir === 'x') t.offset.x = -W.off; else t.offset.y = W.off; };
  return W;
}
// the old tin bucket (lying on its side: rot about z by π/2 is done by the caller), open end +y
function bucketGroup() {
  const g = new THREE.Group(), k = new Kit(g);
  const tin = MAT.paint('#9aa3a8', 0.45), dark = MAT.paint('#59615f', 0.6);
  k.add(lathe([[0.001, 0], [0.15, 0], [0.155, 0.02], [0.2, 0.36], [0.215, 0.37], [0.205, 0.38], [0.19, 0.37], [0.14, 0.03], [0.001, 0.03]], 16), tin, 0, 0, 0);
  for (const y of [0.1, 0.24]) k.add(torus(0.17 + y * 0.12, 0.008, 4, 18), dark, 0, y, 0, 0, { rx: Math.PI / 2 });
  k.add(torus(0.2, 0.01, 4, 14, Math.PI), dark, 0, 0.37, 0, 0, {});
  k.flush();
  return g;
}

export function buildWellWorks(B, R, { slate1, iron, rockTip }) {
  const k = B.k, G = B.group, H = WL.shell.H, P = B.physics;
  const wood = MAT.wood('dark'), planks = MAT.planks('dark'), rust = MAT.paint('#7c4a2e', 0.8), red = MAT.paint('#b8322a', 0.5);
  const wet = MAT.flat('#1d2328', 0.35), kerbM = wellSlate(1);
  const W = (R.w71 = { water: {} });
  const col = (x0, x1, z0, z1, top, extra = {}) => B.col((x0 + x1) / 2, (z0 + z1) / 2, (x1 - x0) / 2, (z1 - z0) / 2, top, extra);

  // ---------------------------------------------------------------- A: the ladder's foot
  // (NOTCH-613: the ledge stopped 0.4 m short of the north wall and 0.1 m short of the south one: a crack at the floor's
  //  height he came down into off the ledge's end and was held in (1078.3, -6.75; 1078.8, 6.9). It runs from wall to wall
  //  now. ?notch613=old)
  const L = NOTCH613 ? { ...WL.ledge, z0: -7, z1: 7 } : WL.ledge;
  k.add(rbox(L.x1 - L.x0, L.top, L.z1 - L.z0, 0.05), slate1, (L.x0 + L.x1) / 2, L.top / 2, (L.z0 + L.z1) / 2, 0, { jit: true });
  for (let z = WL.ledge.z0 + 0.6; z < WL.ledge.z1; z += 1.25) k.add(rbox(0.34, 0.06, 1.1, 0.02), MAT.rubble('slate'), L.x1 - 0.2, L.top + 0.02, z);
  col(L.x0, L.x1, L.z0, L.z1, L.top);
  // the wet line: where the water stands when the pump rests (a dark band on the stone it covers)
  const WETH = 0.42, Bs = WL.basin;
  k.add(rbox(Bs.x1 - Bs.x0 - 0.6, WETH, 0.03, 0.01), wet, (Bs.x0 + Bs.x1 - 0.6) / 2, WETH / 2, -6.99);
  k.add(rbox(0.03, WETH, 14 - 0.1, 0.01), wet, L.x1 + 0.02, WETH / 2, 0.15);
  k.add(rbox(0.03, WETH, 7 - WL.arch.z1 - 0.1, 0.01), wet, WL.wallA.x0 - 0.02, WETH / 2, (WL.arch.z1 + 7) / 2);
  // the dividing wall: a low stone wall south of a low arch; the arch's north pier against the cave's back wall
  const A = WL.arch, wx = WL.wallA.x;
  k.add(rbox(1.0, H, 7 + A.z0, 0.06), slate1, wx, H / 2, (-7 + A.z0) / 2, 0, { jit: true });
  k.add(rbox(1.0, 1.1, 7 - A.z1, 0.06), slate1, wx, 0.55, (A.z1 + 7) / 2, 0, { jit: true });
  k.add(rbox(1.1, 0.12, 7 - A.z1, 0.04), MAT.rubble('slate'), wx, 1.15, (A.z1 + 7) / 2);
  const aw = (A.z1 - A.z0) / 2;
  k.add(rbox(1.0 + 2 * S1, 1.4, 0.45, 0.06), slate1, wx, 0.7, A.z1 + 0.22);   // (SWEEP-318: the pier 1 cm proud of the low wall's faces)
  // the low arch: a ring of dressed stone springing from the two piers, a keystone at its crown
  k.add(torus(aw + 0.08, 0.26, 8, 18, Math.PI), wellSlate(1.4), wx, 1.1, A.z, Math.PI / 2, { sz: 1.9 });
  k.add(rbox(1.05, 0.5, 0.36, 0.05), wellSlate(1.4), wx, 1.1 + aw + 0.12, A.z);
  k.add(rbox(1.0 + 2 * S1, 1.1, 0.4, 0.05), slate1, wx, 0.55, A.z0 - 0.05);   // (SWEEP-318: 1 cm proud of the tall wall's faces)
  col(WL.wallA.x0, WL.wallA.x1, -7, A.z0, H);
  col(WL.wallA.x0, WL.wallA.x1, A.z1, 7, H);
  // the water in the arch: deep while the pump rests (it stops him), shallow while it draws
  W.archCol = col(WL.wallA.x0 - 0.1, WL.wallA.x1 + 0.1, A.z0, A.z1, 2.5, { seeThrough: true, noBall: true });
  // A's water, its level on the pump clock (story/well71.js)
  W.water.A = waterStrip(G, Bs.x0, Bs.x1 + 0.05, -7, 7, 0.36, { dir: 'x', rep: 0.8, op: 0.78 });
  // the knocking pipe: down from the shaft's lip, along the back wall to the arch (it shakes with each knock)
  const pipeG = new THREE.Group(); G.add(pipeG); const pk = new Kit(pipeG);
  pk.add(cyl(0.085, 0.085, 6.6, 10), iron, -18.3, 2.5, -6.72, 0, { rz: Math.PI / 2 });
  pk.add(cyl(0.085, 0.085, 1.6, 10), iron, -21.6, 3.3, -6.72);
  pk.add(sphere(0.12, 10, 8), iron, -21.6, 2.5, -6.72);
  for (const x of [-20.6, -18.2, -16.2]) { pk.add(torus(0.1, 0.025, 5, 12), rust, x, 2.5, -6.72, 0, { rz: Math.PI / 2 }); pk.add(rbox(0.06, 0.4, 0.2, 0.01), iron, x, 2.3, -6.86); }
  pk.flush();
  W.pipe = { g: pipeG, pts: [[-21.6, 3.6], [-19.4, 2.5], [-16.4, 2.5]].map(([x, y]) => ({ ...B.world(x, -6.6), y })) };
  // the tin bucket (moved by the story: lying by the ladder, drawn under the arch, jammed, knocked free)
  W.bucket = bucketGroup(); W.bucket.scale.setScalar(1.35); W.bucket.traverse((o) => { if (o.isMesh) o.castShadow = true; }); G.add(W.bucket);

  // ---------------------------------------------------------------- B: the wash room
  const C = WL.chB;
  // the channel: its stone kerbs (a notch in the south one beside the gate: the spill), its wet bed
  k.add(rbox(C.x1 - C.x0, 0.03, C.z1 - C.z0, 0.01), wet, (C.x0 + C.x1) / 2, 0.012, C.z);
  for (const [x0, x1] of [[C.x0, WL.spill.x - 0.25], [WL.spill.x + 0.25, C.x1]]) k.add(rbox(x1 - x0, 0.17, 0.18, 0.03), kerbM, (x0 + x1) / 2, 0.085, C.z1 + 0.09);
  k.add(rbox(C.x1 - C.x0, 0.17, 0.18, 0.03), kerbM, (C.x0 + C.x1) / 2, 0.085, C.z0 - 0.09);
  W.water.B1 = waterStrip(G, C.x0, WL.gate.x, C.z0, C.z1, 0.07, { dir: 'x' });
  W.water.B2 = waterStrip(G, WL.gate.x, C.x1, C.z0, C.z1, 0.07, { dir: 'x' });
  // the spill: once the gate is across, the stream leaves over the notch and runs to the sump in a shallow gully
  W.water.spill = waterStrip(G, WL.spill.x - 0.25, WL.cleft.x0, C.z1 + 0.05, C.z1 + 0.55, 0.03, { dir: 'x', op: 0.7 });
  W.water.spill.mesh.visible = false;
  // the waterwheel: two stone piers either side of the channel, the wheel on its axle between them
  const Wh = WL.wheel;
  for (const z of [C.z0 - 0.45, C.z1 + 0.45]) { k.add(rbox(0.55, Wh.y + 0.15, 0.5, 0.05), slate1, Wh.x, (Wh.y + 0.15) / 2, z, 0, { jit: true }); }
  col(Wh.x - 0.28, Wh.x + 0.28, C.z0 - 0.7, C.z0 - 0.2, Wh.y + 0.2); col(Wh.x - 0.28, Wh.x + 0.28, C.z1 + 0.2, C.z1 + 0.7, Wh.y + 0.2);
  const wheel = new THREE.Group(); wheel.position.set(Wh.x, Wh.y, Wh.z); G.add(wheel);
  { const wk = new Kit(wheel);
    wk.add(cyl(0.07, 0.07, 1.5, 10), iron, 0, 0, 0, 0, { rx: Math.PI / 2 });
    for (const z of [-0.26, 0.26]) { wk.add(torus(Wh.r * 0.78, 0.045, 5, 24), wood, 0, 0, z); wk.add(cyl(0.16, 0.16, 0.1, 10), wood, 0, 0, z, 0, { rx: Math.PI / 2 }); }
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      for (const z of [-0.26, 0.26]) wk.add(rbox(0.06, Wh.r * 0.8, 0.05, 0.01), wood, Math.sin(a) * Wh.r * 0.4, Math.cos(a) * Wh.r * 0.4, z, 0, { rz: -a });
      wk.add(rbox(0.05, 0.34, 0.6, 0.01), planks, Math.sin(a) * (Wh.r - 0.17), Math.cos(a) * (Wh.r - 0.17), 0, 0, { rz: -a });
    }
    wk.flush(); }
  wheel.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  col(Wh.x - Wh.r, Wh.x + Wh.r, C.z0 + 0.05, C.z1 - 0.05, Wh.y + Wh.r);
  W.wheel = wheel;
  // the bevel gear on the axle's north end, the line shaft along the back wall (two brackets) to the winch's drum
  const shaft = new THREE.Group(); shaft.position.set(Wh.x, Wh.y, WL.shaftZ); G.add(shaft);
  { const sk = new Kit(shaft), len = WL.drum.x - Wh.x;
    sk.add(cyl(0.05, 0.05, len, 8), iron, len / 2, 0, 0, 0, { rz: Math.PI / 2 });
    for (let i = 0; i < 6; i++) sk.add(rbox(0.04, 0.13, 0.02, 0.005), MAT.paint('#c9a23a', 0.4), 0.6 + i * (len - 1) / 5, 0.06, 0);   // (yellow marks: it reads as turning)
    sk.add(cyl(0.22, 0.22, 0.09, 12), MAT.brass(), 0, 0, 0, 0, { rz: Math.PI / 2 }); sk.flush(); }
  W.shaft = shaft;
  k.add(cyl(0.05, 0.05, WL.shaftZ - (C.z0 - 0.45) - 0.1, 8), iron, Wh.x, Wh.y, (WL.shaftZ + C.z0 - 0.45) / 2, 0, { rx: Math.PI / 2 });
  for (const x of [Wh.x + 1.6, WL.drum.x - 1.4]) { k.add(rbox(0.12, 0.1, 0.5, 0.02), iron, x, Wh.y - 0.08, -6.8); k.add(rbox(0.12, 0.5, 0.06, 0.01), iron, x, Wh.y - 0.33, -7.0); }
  // the winch: its drum on a stone block, a ratchet wheel and the pawl (the catch that holds the bridge down)
  const D = WL.drum;
  k.add(rbox(0.9, D.y - 0.25, 0.8, 0.05), slate1, D.x, (D.y - 0.25) / 2, D.z, 0, { jit: true });
  col(D.x - 0.45, D.x + 0.45, D.z - 0.4, D.z + 0.4, D.y + 0.4);
  const drum = new THREE.Group(); drum.position.set(D.x, D.y + 0.15, D.z); G.add(drum);
  { const dk = new Kit(drum); dk.add(cyl(0.22, 0.22, 0.6, 14), wood, 0, 0, 0, 0, { rz: Math.PI / 2 });
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; dk.add(rbox(0.04, 0.09, 0.05, 0.005), iron, 0.34, Math.sin(a) * 0.3, Math.cos(a) * 0.3, 0, { rx: -a }); }
    dk.add(torus(0.28, 0.04, 5, 16), iron, 0.34, 0, 0, 0, { rz: Math.PI / 2 }); dk.flush(); }
  W.drum = drum;
  const pawl = new THREE.Group(); pawl.position.set(D.x + 0.34, D.y + 0.62, D.z - 0.05); G.add(pawl);
  { const pw = new Kit(pawl); pw.add(rbox(0.05, 0.32, 0.07, 0.01), red, 0, -0.13, 0.03); pw.add(cyl(0.035, 0.035, 0.12, 8), iron, 0, 0, 0, 0, { rz: Math.PI / 2 }); pw.flush(); }
  W.pawl = pawl;
  // the sump: a deep cleft across the cave, too wide to jump, the stream falling into it
  const CL = WL.cleft;
  // (SWEEP-318: the cleft's lining 1 cm back from the floor slabs' cut faces and the dark floor's ends, whose planes it shared)
  for (const x of [CL.x0 - 0.15 - S1, CL.x1 + 0.15 + S1]) k.add(rbox(0.3, 2.0, 14, 0.02), MAT.stone('slate', 2), x, -1.95, 0);
  for (const z of [-7.15 - S1, 7.15 + S1]) k.add(rbox(CL.x1 - CL.x0 + 0.6, 2.7, 0.3, 0.02), MAT.stone('slate', 2), (CL.x0 + CL.x1) / 2, -1.35, z);
  k.add(rbox(CL.x1 - CL.x0 + 0.6, 0.1, 14, 0.01), MAT.flat('#071014', 0.9), (CL.x0 + CL.x1) / 2, -2.6, 0);
  W.water.sump = waterStrip(G, CL.x0, CL.x1, -7, 7, -1.7, { tone: '#1c5a68', emissive: '#0a3a46', op: 0.9, dir: 'z' });
  // the channel's water falling into it
  { const fall = waterStrip(G, -0.5, 0.5, -0.9, 0.9, 0, { dir: 'z', op: 0.75 }); fall.mesh.rotation.set(0, Math.PI / 2, 0); fall.mesh.position.set(CL.x0 + 0.03, -0.8, C.z); W.water.fall = fall; }
  for (const x of [CL.x0 - 0.12, CL.x1 + 0.12]) k.add(rbox(0.24, 0.12, 14, 0.04), MAT.rubble('slate'), x, 0.06, 0, 0, { jit: true });
  const BR = WL.bridge;
  W.cleftN = col(CL.x0, CL.x1, -7, BR.z0 - 0.35, 2.5, { seeThrough: true, noBall: true });
  W.cleftS = col(CL.x0, CL.x1, BR.z1 + 0.35, 7, 2.5, { seeThrough: true, noBall: true });
  W.cleftMid = col(CL.x0, CL.x1, BR.z0 - 0.35, BR.z1 + 0.35, 2.5, { seeThrough: true, noBall: true });
  // (the bridge's two railings: nobody steps off its sides into the cleft)
  for (const [z0, z1] of [[BR.z0 - 0.35, BR.z0 + 0.12], [BR.z1 - 0.12, BR.z1 + 0.35]]) col(CL.x0, CL.x1, z0, z1, 1.0, { seeThrough: true, noBall: true });
  // the bridge: planks on two iron stringers, hinged on the west bank; raised it stands up beside the winch
  const bridge = new THREE.Group(); bridge.position.set(CL.x0, BR.y, BR.z); G.add(bridge);
  { const bk = new Kit(bridge), len = CL.x1 - CL.x0 + 0.25, wd = BR.z1 - BR.z0;
    for (const z of [-wd / 2 + 0.06, wd / 2 - 0.06]) bk.add(rbox(len, 0.1, 0.08, 0.01), iron, len / 2, -0.05, z);
    for (let x = 0.12; x < len; x += 0.24) bk.add(rbox(0.21, 0.05, wd, 0.01), planks, x, 0.0, 0, 0, { jit: true });
    for (const z of [-wd / 2, wd / 2]) { bk.add(cyl(0.025, 0.025, len, 6), iron, len / 2, 0.75, z, 0, { rz: Math.PI / 2 }); for (const x of [0.1, len / 2, len - 0.1]) bk.add(cyl(0.02, 0.02, 0.75, 6), iron, x, 0.38, z); }
    bk.add(rbox(0.12, 0.14, wd + 0.1, 0.02), iron, len - 0.06, -0.1, 0);   // (the hook under its far end: the catch takes it)
    bk.flush(); }
  bridge.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  W.bridge = bridge;
  W.deck = col(CL.x0 - 0.05, CL.x1 + 0.05, BR.z0 + 0.12, BR.z1 - 0.12, BR.y);
  W.deck.enabled = false;
  // the chain from the drum to the bridge's far end (its length follows the bridge)
  W.chain = new THREE.Mesh(cyl(0.025, 0.025, 1, 6), iron); W.chain.castShadow = true; G.add(W.chain);
  // the catch on the far bank: a latch that drops over the bridge's hook
  const latch = new THREE.Group(); latch.position.set(CL.x1 + 0.25, 0.32, BR.z); G.add(latch);
  { const lk = new Kit(latch); lk.add(rbox(0.1, 0.3, 0.1, 0.01), iron, 0, -0.15, -0.45); lk.add(rbox(0.1, 0.3, 0.1, 0.01), iron, 0, -0.15, 0.45); lk.add(rbox(0.36, 0.07, 0.86, 0.01), red, -0.16, 0, 0); lk.flush(); }
  W.latch = latch;
  // the far ledge the bridge reaches: dressed slabs, a little higher than the rubble round it
  for (let i = 0; i < 6; i++) k.add(rbox(1.0, 0.05, 0.9, 0.02), wellSlate(1.2), CL.x1 + 0.6 + (i % 3) * 1.02, 0.025, BR.z - 0.46 + Math.floor(i / 3) * 0.92, 0, { jit: true });
  // the wooden gate: a post on the channel's south kerb, a board that swings across the channel, a red lever
  const Gt = WL.gate;
  k.add(rbox(0.22, 1.0, 0.22, 0.03), wood, Gt.x, 0.5, Gt.z);
  B.ccol(Gt.x, Gt.z, 0.16, 1.0);
  const gate = new THREE.Group(); gate.position.set(Gt.x, 0, Gt.z); G.add(gate);
  { const gk = new Kit(gate);
    for (let i = 0; i < 4; i++) gk.add(rbox(0.08, 0.17, 1.12, 0.01), planks, 0.0, 0.1 + i * 0.18, -0.58);
    gk.add(rbox(0.1, 0.08, 1.14, 0.01), iron, 0.03, 0.4, -0.58);
    gk.add(cyl(0.04, 0.04, 0.85, 8), wood, 0.0, 1.12, 0.0, 0, { rx: 0.0 });
    gk.add(rbox(0.12, 0.62, 0.12, 0.02), red, 0.0, 1.25, 0.32, 0, { rx: 0.95 });
    gk.add(sphere(0.09, 10, 8), red, 0.0, 1.47, 0.6);
    gk.flush(); }
  gate.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  W.gate = gate;   // (rotation.y: open π/2 — the board along the kerb, pointing west; turned 0 — across the channel)
  gate.rotation.y = Math.PI / 2;
  W.gateCol = col(Gt.x - 0.06, Gt.x + 0.06, C.z0, C.z1 + 0.05, 0.9);
  W.gateCol.enabled = false;

  // the cleaners' corner by the arch: spare tin buckets stacked, a long rake and a broom against the low wall, a crate
  { const tin = MAT.paint('#8e979c', 0.5), x0 = -13.7, z0 = 1.4;
    const bk = (x, y, z, ry, o = {}) => k.add(lathe([[0.001, 0], [0.2, 0], [0.27, 0.48], [0.29, 0.5], [0.27, 0.51], [0.19, 0.04], [0.001, 0.04]], 14), tin, x, y, z, ry, o);
    bk(x0, 0, z0, 0); bk(x0 + 0.62, 0, z0 + 0.1, 1); bk(x0 + 0.3, 0.47, z0 + 0.05, 2);
    bk(x0 + 0.2, 0.2, z0 + 0.85, 0.4, { rz: Math.PI / 2 });
    k.add(cyl(0.025, 0.025, 2.0, 6), wood, -14.3, 0.98, z0 + 1.7, 0, { rx: 0.0, rz: -0.3 }); k.add(rbox(0.5, 0.06, 0.08, 0.01), iron, -14.0, 1.95, z0 + 1.7, 0, { rz: -0.3 });
    k.add(cyl(0.025, 0.025, 1.6, 6), wood, -14.3, 0.78, z0 - 0.7, 0, { rz: -0.25 }); k.add(cyl(0.12, 0.08, 0.32, 8), MAT.paint('#a88a4a', 0.9), -14.12, 0.14, z0 - 0.7, 0, { rz: -0.25 });
    k.add(rbox(0.8, 0.55, 0.6, 0.03), wood, x0 + 0.4, 0.275, z0 + 2.6, 0.3, { jit: true });
    B.col(x0 + 0.3, z0 + 0.5, 0.65, 0.7, 0.9, { noStand: true }); B.col(x0 + 0.4, z0 + 2.6, 0.45, 0.35, 0.55, { rot: 0.3 }); }

  // ---------------------------------------------------------------- C: the strainer pool
  const CC = WL.chC;
  k.add(rbox(CC.x1 - CC.x0, 0.03, CC.z1 - CC.z0, 0.01), wet, (CC.x0 + CC.x1) / 2, 0.012, CC.z);
  for (const z of [CC.z0 - 0.08, CC.z1 + 0.08]) k.add(rbox(CC.x1 - CC.x0, 0.06, 0.16, 0.02), MAT.rubble('slate'), (CC.x0 + CC.x1) / 2, 0.03, z, 0, { jit: true });
  W.water.C = waterStrip(G, CC.x0, CC.x1 + 0.3, CC.z0, CC.z1, 0.1, { dir: 'x' });
  for (const s of WL.stones) { k.add(lathe([[0.001, 0], [0.34, 0], [0.33, 0.16], [0.26, 0.22], [0.001, 0.23]], 10), wellSlate(1), s.x, 0, s.z, s.x); B.ccol(s.x, s.z, 0.3, 0.22); }
  // the grate: iron bars in a stone frame where the channel leaves for the pump's pipe
  const GR = WL.grate;
  k.add(rbox(0.5, 1.6, 0.3, 0.04), slate1, GR.x + 0.15, 0.8, GR.z0 - 0.15); k.add(rbox(0.5, 1.6, 0.3, 0.04), slate1, GR.x + 0.15, 0.8, GR.z1 + 0.15);
  k.add(rbox(0.5, 0.25, GR.z1 - GR.z0 + 0.6, 0.04), slate1, GR.x + 0.15, 1.6, (GR.z0 + GR.z1) / 2);
  for (let z = GR.z0 + 0.1; z < GR.z1; z += 0.17) k.add(cyl(0.035, 0.035, 1.5, 6), iron, GR.x - 0.02, 0.75, z);
  for (const y of [0.35, 0.95]) k.add(rbox(0.06, 0.06, GR.z1 - GR.z0, 0.01), iron, GR.x - 0.02, y, (GR.z0 + GR.z1) / 2);
  col(GR.x - 0.1, 10.5, GR.z0 - 0.3, GR.z1 + 0.3, 1.7);
  // the intake pipe from behind the grate, along the east rim, to the riser in the recess (the pump draws up it)
  const RS = WL.riser;
  k.add(cyl(0.2, 0.2, GR.z0 - RS.z - S1, 12), iron, 10.25, 0.26, (GR.z0 + RS.z - S1) / 2, 0, { rx: Math.PI / 2 });   // (SWEEP-318: its end 1 cm inside the grate's pier, not in its face)
  k.add(cyl(0.2, 0.2, H, 12), iron, RS.x, H / 2, RS.z);
  k.add(sphere(0.24, 12, 8), iron, RS.x, 0.26, RS.z);
  for (const y of [0.9, 1.9, 2.9]) k.add(torus(0.22, 0.035, 5, 14), rust, RS.x, y, RS.z, 0, { rx: Math.PI / 2 });
  col(10.0, 10.5, RS.z, GR.z0, 0.5, { noStand: true });
  B.ccol(RS.x, RS.z, 0.26, H);
  // the recess: its west wall (the crack low in its outer face), a rock narrowing the mouth on the east
  const RC = WL.recess;
  k.add(rbox(0.8, H, -2.6 + 7, 0.06), slate1, RC.wall, H / 2, (-7 - 2.6) / 2, 0, { jit: true });
  col(RC.wall - 0.4, RC.wall + 0.4, -7, -2.6, H);
  { const ck = WL.crack;   // (a dark split in the stone, low: the ticks' way out)
    // (HOLES-2512: a ragged split going into the wall; it was two black boards on its face. Its outline: [height, along the wall])
    if (HOLES) { const O = opening(B.group, { pts: [[0.01, -0.36], [0.34, -0.3], [0.62, -0.17], [0.96, -0.1], [1.32, 0.1], [1.02, 0.14], [0.7, 0.27], [0.42, 0.24], [0.01, 0.38]], depth: 1.1, dark: 0.95, lift: 1.6, wall: 'slate', name: 'crack' }); O.g.position.set(ck.x - 0.045, 0, ck.z); O.g.rotation.z = Math.PI / 2; }
    else {
    k.add(rbox(0.04, 0.95, 0.8, 0.02), MAT.flat('#07090b', 0.9), ck.x - 0.01, 0.47, ck.z);
    k.add(rbox(0.05, 0.5, 0.3, 0.02), MAT.flat('#07090b', 0.9), ck.x - 0.01, 1.1, ck.z + 0.12, 0, { rx: 0.25 }); } }
  k.add(rbox(1.2, 1.5, 0.9, 0.08), slate1, 9.95, 0.75, -2.75, 0.15, { jit: true });
  col(9.35, 10.5, -3.2, -2.3, 1.5);
  // the dry recess's floor: pale dust, no water
  k.add(rbox(RC.x1 - RC.x0, 0.02, RC.z1 - RC.z0, 0.01), MAT.flat('#6f6a60', 0.95), (RC.x0 + RC.x1) / 2, 0.008, (RC.z0 + RC.z1) / 2);
  // the far bank's patch of stone: dressed slabs round a drain-cover, out of the channel's reach
  for (let i = 0; i < 9; i++) k.add(rbox(0.95, 0.04, 0.95, 0.02), wellSlate(1.2), WL.patch.x - 1 + (i % 3) * 1, 0.02, WL.patch.z - 1 + Math.floor(i / 3) * 1, 0, { jit: true });

  // ---------------------------------------------------------------- crystal growth that leans to the pipe while the pump draws
  // (each cluster its own group: they turn toward the riser on the pump clock; one merged draw each per material)
  const gS = crystalShell('#7fe0ff', '#1096d0', 0.45), gC = crystalCore('#7ff0ff');
  W.growth = [];
  for (const [x, z, s] of [[-16.3, -6.4, 0.9], [-12.6, -6.45, 0.8], [1.5, -6.4, 0.9], [5.3, -6.45, 0.85]]) {
    const g = new THREE.Group(); g.position.set(x, 0, z); G.add(g);
    const gk = new Kit(g);
    growCrystal(gk, gS, gC, 0, 0, 0, 0, 0.12, 1.3 * s, 0.24 * s, 3, rockTip);
    for (let i = 0; i < 4; i++) { const a = i * 1.7 + x; growCrystal(gk, gS, gC, Math.sin(a) * 0.22 * s, -0.04, Math.cos(a) * 0.22 * s, a, 0.45, (0.55 + (i % 2) * 0.25) * s, 0.12 * s, i + 4); }
    gk.flush();
    const wpos = B.world(x, z), dx = B.cx + RS.x - wpos.x, dz = B.cz + RS.z - wpos.z;
    W.growth.push({ g, ax: Math.atan2(dx, dz) });
  }
  W.growthMat = gS; W.growthCore = gC;
  return W;
}

// the half strainer the big tick has grown into: a rusty perforated half-bowl, its broad rim, the bent clasp where the
// two halves were riveted (the story's ball target once the current pins the rim to the grate)
export function strainerMesh() {
  const tex = M('w71strainer', () => canvasTex(128, 64, (x, w, h) => {
    x.fillStyle = '#7d4f33'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 300; i++) { x.fillStyle = `rgba(${90 + (i * 37) % 80},${50 + (i * 13) % 40},${30},0.35)`; x.fillRect((i * 53) % w, (i * 29) % h, 3 + (i % 4), 2 + (i % 3)); }
    x.fillStyle = '#1b120d'; for (let y = 6; y < h; y += 9) for (let xx = (y / 9) % 2 ? 4 : 8; xx < w; xx += 9) { x.beginPath(); x.arc(xx, y, 2.1, 0, 6.3); x.fill(); }
  }));
  const m = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.75, metalness: 0.45, side: THREE.DoubleSide });
  const rimM = MAT.paint('#6d4128', 0.7), clampM = MAT.paint('#a06a38', 0.45);
  const g = new THREE.Group();
  // (a bowl turned over its back, a third of it broken away where the crystals have grown through; the broad flat rim
  //  all round its foot — what the current catches)
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.5, 20, 8, 0, Math.PI * 1.35, 0, Math.PI / 2), m); dome.rotation.y = 2.2; dome.castShadow = true; g.add(dome);
  const rimMat = rimM.clone(); rimMat.side = THREE.DoubleSide;
  const rim = new THREE.Mesh(new THREE.RingGeometry(0.48, 0.7, 28, 1), rimMat); rim.rotation.x = -Math.PI / 2; rim.castShadow = true; g.add(rim);
  const lip = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.03, 5, 28), rimM); lip.rotation.x = -Math.PI / 2; g.add(lip);
  const clasp = new THREE.Group(); clasp.position.set(0.44, 0.07, -0.44); clasp.rotation.y = Math.PI / 4; g.add(clasp);
  const ck = new Kit(clasp); ck.add(rbox(0.24, 0.14, 0.18, 0.02), clampM, 0, 0, 0); ck.add(torus(0.11, 0.03, 4, 10, Math.PI), clampM, 0, 0.09, 0.02, Math.PI / 2, { rz: 0.5 }); ck.add(sphere(0.035, 6, 5), MAT.brass(), 0.08, 0.08, 0); ck.flush();
  // its glint: shown while the current holds the rim against the grate (the opening; story/well71.js)
  const glint = new THREE.Sprite(new THREE.SpriteMaterial({ map: M('glowtex', () => canvasTex(128, 128, (x, W) => { const gr = x.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,240,200,0.6)'); gr.addColorStop(1, 'rgba(255,220,160,0)'); x.fillStyle = gr; x.fillRect(0, 0, W, W); })), color: '#ffd27a', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false }));
  glint.scale.setScalar(0.45); glint.position.set(0, 0.12, 0); glint.visible = false; glint.renderOrder = 5; clasp.add(glint);
  g.userData = { dome, rim, clasp, glint };
  return g;
}
