// DOME-209 (P209, the user 29.11 and 7.12; docs/lba-maturity/DOME-209.md): what the play adds to ORDER-118's art on the
// west islet's top (dome118.js): the sealed door's slab cut out of the asset's one mesh so it can roll aside, a crystal
// heart behind it, three slate chime stones with a crystal each (one, two and three chalk rings: the order to strike them
// with the magic ball), and a small stone coffer on the nook's shelf under the same crystal sign. No story here: the
// flight, the puzzle's state, the prize and the save are story/dome209.js. Nothing is built with ?dome209=old.
//
// Cost: the static parts are one merged vertex-coloured mesh (one draw); the door, the heart, the three crystals, the
// coffer's lid and its sign are small meshes of their own (they move or light): 8 draws on the islet's top, none seen
// from the town's streets. Nothing allocates per frame.
//
// CONTRACT  buildDome209(W, root) → { chimes [{ x, y, z, n, lit(on) }], door { set(k) }, heart(on), coffer { open(k), sign(on), x, z },
//           landing, doorAt, nookAt } or null until dome118.js has loaded the asset (W.dome118)
import * as THREE from 'three';
import { pm } from './kit.js';
import { mergeStatic } from '../engine/merge.js';
import { RoomBuilder } from './interiors.js';
import { grainGroup } from './dometex.js';

// the frame's metres (dome118's: +x east, the origin on the top). The chimes stand on open ground, clear of the ring,
// the dome, the nook and the outcrops; their rings are not in walking order.
export const CHIMES = [{ x: 3.0, z: -8.6, n: 1 }, { x: 4.6, z: 6.8, n: 2 }, { x: -6.2, z: 5.2, n: 3 }];
const DOOR = { x: 1.1, y: 1.12, z: -3, r: 0.82, roll: 1.78 };

export function buildDome209(W, root) {
  const A = W.dome118;
  if (!A?.mesh || W.dome209) return W.dome209 || null;
  const [ox, oy, oz] = A.origin, PH = W.physics;
  const gy = (x, z) => PH.groundAt(ox + x, oz + z, oy + 6);
  const G = new THREE.Group(); G.name = 'dome209'; root.add(G);
  const slate = pm('#7d8793', 0.9), slateD = pm('#5a636e', 0.92), chalk = pm('#f1eedf', 0.95), iron = pm('#5a4c3e', 0.6, { metalness: 0.5 });
  const crystalM = () => new THREE.MeshStandardMaterial({ color: '#8fd6dc', roughness: 0.25, emissive: '#5fe6f2', emissiveIntensity: 0.08 });
  const add = (geo, m, x, y, z, ry = 0, keep = false) => { const s = new THREE.Mesh(geo, m); s.position.set(x, y, z); s.rotation.y = ry; s.castShadow = true; s.receiveShadow = true; if (keep) s.userData.keep = true; G.add(s); return s; };

  // ---- the door's slab, its two iron bands and its crystal sign: cut out of the asset's mesh (by place and colour)
  const g0 = A.mesh.geometry, P = g0.attributes.position.array, N = g0.attributes.normal.array, C = g0.attributes.color.array, C8 = A.col8;
  const nT = P.length / 9, take = new Uint8Array(nT); let nd = 0;
  for (let t = 0; t < nT; t++) {
    const k = t * 9, cx = (P[k] + P[k + 3] + P[k + 6]) / 3, cy = (P[k + 1] + P[k + 4] + P[k + 7]) / 3, cz = (P[k + 2] + P[k + 5] + P[k + 8]) / 3;
    const r = C8[k], gC = C8[k + 1];
    if (cx > 1.0 && cx < 1.32 && cy > 0.31 && Math.hypot(cy - DOOR.y, cz - DOOR.z) < 0.95 && !(Math.abs(r - gC) < 12 && r > 165) && r >= 80) { take[t] = 1; nd++; }
  }
  const split = (want, n, shift) => {
    const p = new Float32Array(n * 9), nr = new Float32Array(n * 9), c = new Float32Array(n * 9); let j = 0;
    for (let t = 0; t < nT; t++) if (take[t] === want) { for (let i = 0; i < 9; i++) { p[j + i] = P[t * 9 + i] - (shift ? [DOOR.x, DOOR.y, DOOR.z][i % 3] : 0); nr[j + i] = N[t * 9 + i]; c[j + i] = C[t * 9 + i]; } j += 9; }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nr, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    g.computeBoundingSphere(); return g;
  };
  let slab = null;
  if (nd > 0) {
    slab = new THREE.Mesh(split(1, nd, true), A.mesh.material); slab.name = 'dome209door'; slab.castShadow = true; slab.receiveShadow = true;
    slab.position.set(ox + DOOR.x, oy + DOOR.y, oz + DOOR.z); G.add(slab); slab.userData.keep = true;
    A.mesh.geometry = split(0, nT - nd, false); g0.dispose();
  }
  const door = { k: 0, n: nd, set(k) { door.k = k; if (!slab) return; slab.position.z = oz + DOOR.z - DOOR.roll * k; slab.rotation.x = (DOOR.roll * k) / DOOR.r; } };
  // the heart behind it: a six-sided crystal in the dark of the passage
  const heartM = crystalM();
  const heart = add(new THREE.CylinderGeometry(0.2, 0.2, 0.62, 6), heartM, ox + 1.08, oy + DOOR.y, oz + DOOR.z, 0, true); heart.castShadow = false; heart.visible = false;
  const setHeart = (on) => { heart.visible = !!on; heartM.emissiveIntensity = on ? 2.2 : 0.08; };

  // ---- the three chime stones: a slate stone on a foot, chalk rings round it (1, 2, 3), a crystal in its head
  const chimes = [];
  for (const c of CHIMES) {
    const x = ox + c.x, z = oz + c.z, y = gy(c.x, c.z);
    add(new THREE.CylinderGeometry(0.42, 0.5, 0.22, 7), slateD, x, y + 0.09, z);
    add(new THREE.CylinderGeometry(0.22, 0.32, 1.5, 6), slate, x, y + 0.9, z, c.n * 0.5);
    for (let i = 0; i < c.n; i++) add(new THREE.TorusGeometry(0.33 - i * 0.018, 0.055, 6, 14).rotateX(Math.PI / 2), chalk, x, y + 0.5 + i * 0.26, z);
    add(new THREE.TorusGeometry(0.2, 0.03, 5, 10).rotateX(Math.PI / 2), iron, x, y + 1.62, z);
    const m = crystalM(), cr = add(new THREE.OctahedronGeometry(0.2, 0), m, x, y + 1.86, z, 0, true); cr.scale.y = 1.35; cr.castShadow = false;
    PH.add({ type: 'cyl', x, z, r: 0.34, top: y + 1.7, noStand: true, seeThrough: true });
    chimes.push({ x, y: y + 1.6, z, n: c.n, r: 0.75, on: false, lit(on) { this.on = !!on; m.emissiveIntensity = on ? 2.4 : 0.08; } });
  }

  // ---- the coffer on the nook's shelf: a slate box, its lid (hinged at the back), the crystal sign on its front
  const [px, py, pz] = A.spots.prize, [mx, , mz] = A.spots.nookMouth;
  const fa = Math.atan2(mx - px, mz - pz), fx = Math.sin(fa), fz = Math.cos(fa);   // (its front toward the nook's mouth)
  add(new THREE.BoxGeometry(0.56, 0.26, 0.38), slateD, px, py + 0.13, pz, fa);
  add(new THREE.BoxGeometry(0.6, 0.04, 0.05), iron, px + fx * 0.19, py + 0.13, pz + fz * 0.19, fa);
  const lidPivot = new THREE.Group(); lidPivot.position.set(px - fx * 0.19, py + 0.26, pz - fz * 0.19); lidPivot.rotation.y = fa; lidPivot.userData.keep = true; G.add(lidPivot);
  const lid = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.08, 0.42).translate(0, 0.04, 0.2), slate); lid.castShadow = true; lidPivot.add(lid);
  const signM = crystalM(), sign = add(new THREE.CylinderGeometry(0.07, 0.07, 0.04, 6).rotateX(Math.PI / 2), signM, px + fx * 0.2, py + 0.15, pz + fz * 0.2, fa, true); sign.castShadow = false;
  const coffer = { x: mx, z: mz, k: 0, open(k) { coffer.k = k; lid.rotation.x = -1.25 * k; }, sign(on) { signM.emissiveIntensity = on ? 2.2 : 0.08; } };

  mergeStatic(G, { recolor: true });
  grainGroup(G);   // (DOME-TEX: the stone's grain, dometex.js; ?dometex=old flat)
  const [lx, , lz, la] = A.spots.landing, [dx, , dz] = A.spots.door;
  W.dome209 = { group: G, chimes, door, heart: setHeart, coffer, landing: { x: lx, z: lz, a: la ?? -Math.PI / 2 }, doorAt: { x: dx + 0.5, z: dz }, doorOut: { x: dx + 1.3, z: dz, a: Math.PI / 2 }, origin: { x: ox, y: oy, z: oz } };
  return W.dome209;
}

// ---------------------------------------------------------------- the shrine's inside (a room of its own, far from every area)
// A small slate chamber: the crystal heart on a plinth in the middle of a ring of chalk stones, four pilasters, the three
// stones' signs (one, two, three rings) carved small on the far wall. E at the heart: his life and magic made whole
// (story/dome209.js). The way out is the passage he came in by. Built with the game's rooms whatever the switch says, so
// a save made inside always loads; with ?dome209=old nothing leads here.
export const DOME_ROOM = 'dome209in', DOME_ROOM_AT = { x: 6400, z: -2600 };
export function buildDomeRoom(scene, physics) {
  const W = 7, D = 7, H = 4.4;
  const B = new RoomBuilder(scene, physics, DOME_ROOM, DOME_ROOM_AT.x, DOME_ROOM_AT.z), R = B.room;
  const slate = pm('#8a94a0', 0.92), slateD = pm('#687280', 0.94), slateL = pm('#a3adb8', 0.9), chalk = pm('#f1eedf', 0.95);
  B.floor(W, D, slateD); B.walls(W, D, H, slate, slateD);
  for (const [x, z] of [[-W / 2 + 0.25, -D / 2 + 0.25], [W / 2 - 0.25, -D / 2 + 0.25], [-W / 2 + 0.25, D / 2 - 0.25]]) B.box(0.5, H, 0.5, slateL, x, H / 2, z);
  // the ring of chalk stones round the plinth (as the landing ring outside)
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; B.box(0.34, 0.03, 0.2, chalk, Math.sin(a) * 1.7, 0.016, Math.cos(a) * 1.7, a, false); }
  // the plinth and the heart
  B.box(1.1, 0.3, 1.1, slateL, 0, 0.15, 0); B.box(0.7, 0.5, 0.7, slate, 0, 0.55, 0);
  B.col(0, 0, 0.55, 0.55, 0.9, { seeThrough: true });
  const heartM = new THREE.MeshStandardMaterial({ color: '#8fd6dc', roughness: 0.25, emissive: '#5fe6f2', emissiveIntensity: 2.0 });
  const heart = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.8, 6), heartM); heart.position.set(0, 1.35, 0); heart.userData.keep = true; B.group.add(heart);
  // the far wall: the three signs, one, two and three rings
  for (let n = 1; n <= 3; n++) for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.03, 5, 12), chalk); m.position.set(-1.6 + (n - 1) * 1.6 + (n === 2 ? 0.0 : 0), 1.5 + i * 0.42, -D / 2 + 0.03); B.group.add(m); }
  B.light('#d8f6fa', 3.2, 14, 0, 3.0, 0.6);
  let tt = 0; R.updaters.push((dt) => { tt += dt || 0; heart.rotation.y = tt * 0.4; heartM.emissiveIntensity = 1.8 + 0.4 * Math.sin(tt * 1.7); });
  R.heart = B.world(0, 0); R.door = B.world(0, D / 2 - 0.3);
  R.spawn = { ...B.world(0, D / 2 - 1.3), a: Math.PI };
  R.entries = { citadel: R.spawn }; R.view = 9; R.music = 'home'; R.surface = 'stone';
  return B.finish();
}
