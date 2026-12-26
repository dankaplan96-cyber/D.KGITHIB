// ORDER-94 (V3, VEHICLES-191 §3.4/§7): the blue riding animal of Desert Island — its model (tools/blender/mount_poly.py →
// assets/poly/strider.json: 2720 triangles, 22 bones, one material) and its procedural gaits. The ridden controller
// (speeds, no-go zones, the camera, mounting by the player) is the cloud's next step; this module gives it the beast:
//   loadStrider() → Promise                        (the model, fetched on demand: not at startup)
//   buildStrider(parent, { x, y, z, ry }) → S      (a Group at the spot; S.root, S.M)
//   S.set(gait, { turn })                          gait: 'idle' | 'walk' | 'trot' | 'gallop' | 'stop' (head down to
//                                                  sniff) | 'kneel' (lowered for mounting / dismounting); turn -1..1
//   S.update(dt)                                   (blends 0.35 s between gaits; the cycle runs at the gait's rate)
//   S.seat(out) → Vector3                          the rider's seat point in world space (the saddle, on `body`)
//   STRIDER_GAITS                                  { name: { hz, stride (m per cycle) } } for the controller's speeds
// Bone axes as the Dino-Fly's (Euler XZY, degrees): +x swings a leg's lower end back (a downward bone) and tips a
// forward bone (the neck, the head) down; +y turns toward the beast's left; +z raises a left limb out.
import * as THREE from 'three';
import { buildSkinned, setDeg } from './polyrig94.js';

let DATA = null, LOAD = null;
export function loadStrider() { return (LOAD ??= fetch('assets/poly/strider.json').then((r) => (r.ok ? r.json() : null)).then((j) => (DATA = j)).catch(() => null)); }

// the gaits: cycles a second, metres per cycle (walk 1.5 m/s, trot 3.4, gallop 6.2), leg phases (0..1, the cycle) and
// swing amplitudes (degrees at the shoulder/hip, the knee's bend in the swing), the body's bob (m) and pitch (deg)
export const STRIDER_GAITS = {
  idle: { hz: 0.25, stride: 0 },
  walk: { hz: 1.05, stride: 1.45, ph: { FL: 0.25, FR: 0.75, BL: 0.0, BR: 0.5 }, up: 22, knee: 38, bob: 0.025, pitch: 1.5, nod: 5 },
  trot: { hz: 1.7, stride: 2.0, ph: { FL: 0.0, BR: 0.0, FR: 0.5, BL: 0.5 }, up: 30, knee: 55, bob: 0.06, pitch: 2, nod: 4 },
  gallop: { hz: 2.2, stride: 2.8, ph: { BL: 0.0, BR: 0.1, FL: 0.42, FR: 0.52 }, up: 42, knee: 70, bob: 0.1, pitch: 7, nod: 9 },
  stop: { hz: 0.25, stride: 0 },
  kneel: { hz: 0.25, stride: 0 },
};
const LEGS = ['FL', 'FR', 'BL', 'BR'];

function poseGait(M, g, cyc, w, out) {
  const G = STRIDER_GAITS[g];
  if (!G.ph) return;
  for (const L of LEGS) {
    const a = 2 * Math.PI * (cyc + G.ph[L]), front = L[0] === 'F';
    const swing = Math.sin(a) * G.up, lift = Math.max(0, -Math.cos(a));   // (the swing forward: the leg lifted, the knee bent)
    out['up' + L] = (out['up' + L] || 0) + w * (front ? -swing : swing);
    out['lo' + L] = (out['lo' + L] || 0) + w * (front ? G.knee * lift : -G.knee * lift * 0.8);
    out['ft' + L] = (out['ft' + L] || 0) + w * (front ? -G.knee * 0.5 * lift : G.knee * 0.4 * lift);
  }
  out.bob = (out.bob || 0) + w * G.bob * Math.abs(Math.sin(2 * Math.PI * cyc * 2));
  out.pitch = (out.pitch || 0) + w * G.pitch * Math.sin(2 * Math.PI * cyc);
  out.nod = (out.nod || 0) + w * G.nod * Math.sin(2 * Math.PI * cyc * 2);
}

export function buildStrider(parent, { x = 0, y = 0, z = 0, ry = 0 } = {}) {
  const root = new THREE.Group(); root.name = 'strider'; root.position.set(x, y, z); root.rotation.y = ry; parent.add(root);
  const S = { root, M: null, gait: 'idle', prev: null, blend: 1, cyc: 0, prevCyc: 0, t: 0, turn: 0, turnNow: 0, kneel: 0, sniff: 0 };
  const attach = (P) => { if (!P || S.M) return; S.M = buildSkinned(P, { name: 'strider-mesh', doubleSide: true }); /* (ORDER-106: double-sided as the Dino-Fly's: the program it has already made, none new) */ root.add(S.M.mesh); S.seatLocal = new THREE.Vector3(...(P.seat || [0, 1.9, 0])); };
  if (DATA) attach(DATA); else loadStrider().then(attach);
  S.set = (gait, { turn = 0 } = {}) => {
    if (!STRIDER_GAITS[gait]) return;
    if (gait !== S.gait) { S.prev = S.gait; S.prevCyc = S.cyc; S.gait = gait; S.blend = 0; }
    S.turn = Math.max(-1, Math.min(1, turn));
  };
  S.update = (dt) => {
    const M = S.M; if (!M) return;
    S.t += dt;
    S.blend = Math.min(1, S.blend + dt / 0.35);
    S.cyc = (S.cyc + dt * STRIDER_GAITS[S.gait].hz) % 1;
    if (S.prev) S.prevCyc = (S.prevCyc + dt * STRIDER_GAITS[S.prev].hz) % 1;
    S.turnNow += (S.turn - S.turnNow) * Math.min(1, dt * 4);
    S.kneel += ((S.gait === 'kneel' ? 1 : 0) - S.kneel) * Math.min(1, dt * 3);
    S.sniff += ((S.gait === 'stop' ? 1 : 0) - S.sniff) * Math.min(1, dt * 2.5);
    const o = {};
    poseGait(M, S.gait, S.cyc, S.blend, o);
    if (S.prev && S.blend < 1) poseGait(M, S.prev, S.prevCyc, 1 - S.blend, o);
    const B = M.bones, t = S.t, br = Math.sin(t * 2.1);   // (the breath, always)
    for (const n of Object.keys(B)) if (n !== 'root') B[n].quaternion.identity();
    // the legs (kneeling: the front legs fold, the hind legs bend, the body lowers 0.45 m)
    const kn = S.kneel;
    for (const L of LEGS) {
      const front = L[0] === 'F';
      setDeg(B['up' + L], [(o['up' + L] || 0) + kn * (front ? -18 : 28), 0, 0]);
      setDeg(B['lo' + L], [(o['lo' + L] || 0) + kn * (front ? 95 : -40), 0, 0]);
      setDeg(B['ft' + L], [(o['ft' + L] || 0) + kn * (front ? -60 : 15), 0, 0]);
    }
    // the body: the gait's bob and pitch, a lean into a turn, the breath
    const body = B.body;
    body.position.copy(body.userData.rest); body.position.y += (o.bob || 0) - kn * 0.45 + br * 0.006;
    setDeg(body, [(o.pitch || 0) + kn * 4, 0, -S.turnNow * 6]);
    // the neck and head: the gait's nod, the head turned into a turn, lowered to sniff when stopped, an idle glance
    const idleLook = S.gait === 'idle' ? Math.sin(t * 0.37) * 14 : 0;
    setDeg(B.neck0, [(o.nod || 0) * 0.6 + S.sniff * 38 + br * 0.8, S.turnNow * 14 + idleLook * 0.5, 0]);
    setDeg(B.neck1, [(o.nod || 0) * 0.4 + S.sniff * 22, S.turnNow * 10 + idleLook * 0.3, 0]);
    setDeg(B.head, [-(o.nod || 0) * 0.3 + S.sniff * 18, S.turnNow * 8 + idleLook * 0.4, 0]);
    // the ears: a flick now and then, back when kneeling; the tail sways, more at speed
    const flick = Math.max(0, Math.sin(t * 1.3) - 0.92) * 12;
    setDeg(B.earL, [-kn * 30, 0, flick * 25]); setDeg(B.earR, [-kn * 30, 0, -flick * 12]);
    const sway = Math.sin(t * (S.gait === 'idle' ? 1.1 : 3.2)) * (S.gait === 'idle' ? 8 : 16);
    setDeg(B.tail0, [-10 - (STRIDER_GAITS[S.gait].stride ? 15 : 0), sway, 0]); setDeg(B.tail1, [8, sway * 0.6, 0]);
  };
  const _m = new THREE.Vector3();
  S.seat = (out = new THREE.Vector3()) => { if (!S.M) return out.copy(root.position); S.M.bones.body.updateWorldMatrix(true, false); return out.copy(S.seatLocal).sub(new THREE.Vector3(...[0, 1.35, 0])).applyMatrix4(S.M.bones.body.matrixWorld); };
  void _m;
  return S;
}
