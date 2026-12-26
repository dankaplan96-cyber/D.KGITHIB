// ORDER-94 (V4, VEHICLES-191 §7): the Dino-Fly flies again — Baldino's harness (tools/blender/dinofly_harness_poly.py →
// assets/poly/dinofly_harness.json: 408 triangles on the Dino-Fly's own bones, bound to the same skeleton) and the
// flight's poses. The played flight (controls, the sky scene, the strength bar, the score) is the cloud's to build
// from these:
//   loadFlight() → Promise                         (the Dino-Fly and the harness, fetched on demand)
//   buildFlyer(parent, { x, y, z, ry }) → F        (the Dino-Fly in harness at the spot; F.root, F.M)
//   F.set(state, { strength, bank })               state: 'takeoff' | 'beat' | 'glide' | 'land' | 'perch'
//                                                  strength 0..1 (1 strong wing-beats; low: tired, slower, drooping);
//                                                  bank -1..1 (left / right)
//   F.update(dt)                                   (takeoff and land run once over TAKEOFF_S / LAND_S, then hold)
//   F.seat(out) → Vector3                          the rider's seat point (the saddle, on `body`), world space
//   RIDER_POSE                                     Twinsen's riding pose for the cast's skeleton (degrees, XZY),
//                                                  sitting astride, leaning forward, hands on the harness straps
// Bone axes as dinofly.js: Euler XZY in degrees; +x tips a forward bone down / swings a downward bone's end back;
// +y turns toward his left; +z raises a left wing; the right side mirrors (y, z negated). The rest pose (bind) is the
// wings spread flat, standing.
import * as THREE from 'three';
import { buildSkinned, setDeg } from './polyrig94.js';

let DATA = null, HARNESS = null, LOAD = null;
export function loadFlight() {
  return (LOAD ??= Promise.all([fetch('assets/poly/dinofly.json').then((r) => r.json()), fetch('assets/poly/dinofly_harness.json').then((r) => r.json())])
    .then(([d, h]) => { DATA = d; HARNESS = h; }).catch(() => null));
}
export const TAKEOFF_S = 1.6, LAND_S = 1.4;
// in the air: the legs tucked back under the tail, the neck reaching forward, the head level
const AIR = { thighL: [72, 0, 6], shinL: [-48, 0, 0], footL: [70, 0, 0], neck0: [26, 0, 0], neck1: [10, 0, 0], neck2: [-6, 0, 0], head: [-14, 0, 0], tail0: [-6, 0, 0], tail1: [-2, 0, 0] };
// standing on the perch (wings folded half back, as he lands)
const PERCH = { wing0L: [0, -20, 30], wing1L: [0, 40, -40], wing2L: [0, 30, -10], neck0: [-10, 0, 0] };
export const RIDER_POSE = {
  hips: [0, 0, 0], torso: [18, 0, 0], neck: [-10, 0, 0], head: [-6, 0, 0],
  hipL: [-82, 0, 22], kneeL: [78, 0, 0], footL: [-10, 0, 0], hipR: [-82, 0, -22], kneeR: [78, 0, 0], footR: [-10, 0, 0],
  shL: [-55, 0, 18], elL: [-35, 0, 0], shR: [-55, 0, -18], elR: [-35, 0, 0],
};
const ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export function buildFlyer(parent, { x = 0, y = 0, z = 0, ry = 0 } = {}) {
  const root = new THREE.Group(); root.name = 'dinoflyer'; root.position.set(x, y, z); root.rotation.y = ry; parent.add(root);
  const F = { root, M: null, state: 'glide', t: 0, k: 0, phase: 0, strength: 1, bank: 0, bankNow: 0, beatAmp: 0 };
  const attach = () => {
    if (F.M || !DATA) return;
    F.M = buildSkinned(DATA, { name: 'dinofly-mesh', doubleSide: true, extra: HARNESS ? [HARNESS] : null });   // (the harness merged in: one mesh, one draw call, as the Dino-Fly alone)
    F.M.harness = !!HARNESS;
    root.add(F.M.mesh);
  };
  if (DATA) attach(); else loadFlight().then(attach);
  F.set = (state, { strength, bank } = {}) => {
    if (state && state !== F.state) { F.state = state; F.k = 0; }
    if (strength != null) F.strength = Math.max(0, Math.min(1, strength));
    if (bank != null) F.bank = Math.max(-1, Math.min(1, bank));
  };
  F.update = (dt) => {
    const M = F.M; if (!M) return;
    const B = M.bones;
    F.t += dt;
    F.k = Math.min(1, F.k + dt / (F.state === 'takeoff' ? TAKEOFF_S : F.state === 'land' ? LAND_S : 1));
    F.bankNow += (F.bank - F.bankNow) * Math.min(1, dt * 3);
    // the wing-beat: strong ~2.2 beats a second ±48°, tired ~1.4 a second ±26° with the wings drooping; glide: none
    const st = F.state, s = F.strength, k = F.k;
    const beating = st === 'beat' || st === 'takeoff' ? 1 : st === 'land' ? 1 - ss(0.2, 0.8, k) : 0;
    F.beatAmp += ((beating ? (st === 'takeoff' ? 56 : 26 + 22 * s) : 0) - F.beatAmp) * Math.min(1, dt * 4);
    F.phase = (F.phase + dt * (st === 'takeoff' ? 2.6 : 1.4 + 0.8 * s)) % 1;
    const a = 2 * Math.PI * F.phase, droop = st === 'beat' ? (1 - s) * 10 : 0;
    for (const n of Object.keys(B)) if (n !== 'root') B[n].quaternion.identity();
    const air = st === 'perch' ? 0 : st === 'takeoff' ? ss(0.25, 0.7, k) : st === 'land' ? 1 - ss(0.45, 1, k) : 1;
    const perch = st === 'perch' ? 1 : 0;
    for (const mirror of [false, true]) {
      const S = mirror ? 'R' : 'L', sgn = 1;
      // the legs: tucked in the air, crouched and pushing on the take-off, reaching forward to land
      const crouch = st === 'takeoff' ? (1 - ss(0.0, 0.3, k)) * ss(0, 0.15, k) : 0, reach = st === 'land' ? ss(0.3, 0.8, k) : 0;
      setDeg(B['thigh' + S], [AIR.thighL[0] * air - 30 * crouch - 45 * reach, 0, AIR.thighL[2] * air], mirror);
      setDeg(B['shin' + S], [AIR.shinL[0] * air + 50 * crouch + 25 * reach, 0, 0], mirror);
      setDeg(B['foot' + S], [AIR.footL[0] * air - 20 * crouch, 0, 0], mirror);
      // the wings: the beat (the shoulder leads, the arm and hand follow a little later), the glide's slight lift at
      // the tips, the bank (the low wing down, the high wing up), the landing's flare (swept forward, cupped)
      const roll = F.bankNow * (mirror ? -1 : 1) * 10;
      const flare = st === 'land' ? ss(0.1, 0.6, k) : 0;
      const glide = 1 - Math.min(1, F.beatAmp / 30);
      setDeg(B['wing0' + S], [-22 * flare, -18 * flare, 8 * glide + F.beatAmp * Math.sin(a) - droop + roll + PERCH.wing0L[2] * perch], mirror);
      setDeg(B['wing1' + S], [0, 0 + PERCH.wing1L[1] * perch, -4 * glide + F.beatAmp * 0.45 * Math.sin(a - 0.7) - droop * 0.5 + PERCH.wing1L[2] * perch], mirror);
      setDeg(B['wing2' + S], [0, PERCH.wing2L[1] * perch, 6 * glide + F.beatAmp * 0.3 * Math.sin(a - 1.3) + PERCH.wing2L[2] * perch], mirror);
      void sgn;
    }
    // the body: rolled into the bank, pitched down in a strong beat's downstroke and nose-up in the landing's flare
    const flareB = st === 'land' ? ss(0.1, 0.6, k) : 0;
    B.body.position.copy(B.body.userData.rest);
    B.body.position.y += st === 'takeoff' ? -0.25 * (1 - ss(0.0, 0.3, k)) * ss(0, 0.15, k) : 0;
    B.body.position.y += F.beatAmp * 0.002 * Math.sin(a + 1.6);
    setDeg(B.body, [-22 * flareB + 3 * Math.sin(a) * (F.beatAmp / 50), 0, -F.bankNow * 24]);
    setDeg(B.neck0, [AIR.neck0[0] * air - 20 * flareB, F.bankNow * 8, 0]);
    setDeg(B.neck1, [AIR.neck1[0] * air, F.bankNow * 6, 0]);
    setDeg(B.neck2, [AIR.neck2[0] * air, 0, 0]);
    setDeg(B.head, [AIR.head[0] * air + 18 * flareB, F.bankNow * 6, -F.bankNow * 10]);
    setDeg(B.tail0, [AIR.tail0[0] * air + 10 * flareB, -F.bankNow * 12, 0]);
    setDeg(B.tail1, [AIR.tail1[0] * air, -F.bankNow * 8, 0]);
  };
  F.seat = (out = new THREE.Vector3()) => {
    if (!F.M) return out.copy(root.position);
    const b = F.M.bones.body; b.updateWorldMatrix(true, false);
    const rest = DATA.skel.find((q) => q.name === 'body').p;
    return out.set(0 - rest[0], 2.4 - rest[1], -0.08 - rest[2]).applyMatrix4(b.matrixWorld);   // (the saddle's seat: 2.4 m up, 0.08 m behind the middle)
  };
  return F;
}
