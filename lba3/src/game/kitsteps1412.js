// STONE-1412 (stone1412.js): Citadel's steps drawn from ORDER-153's stone family.
import * as THREE from 'three';
import { geo613 } from './props613.js';
import { ST1412, KEY153 } from './stone1412.js';

// ORDER-153's stepsFlight3 (2 m wide, rise 0.2, going 0.4, climbing to -z): a stepped body (its sides one profile each,
// x ±1) under a tread stone and a nosing stone per step. Its first step is the unit: the stones and the body's faces over
// z 0.16 … 0.614 under y 0.2 (the tread stone from z 0.165, the body's front at z 0.565, the nosing to 0.614), and two
// flank quads of the body's own colour in place of the profile's (x ±1, z 0.165 … 0.565, y 0 … 0.125). A step of any size
// is the unit fitted to it: across to its width, along to its tread (body front to body front), and up in two parts: the
// stones (over NOSE_Y) keep their thickness, times the rise's ratio, at the step's top; the body under them stretches down
// to the flight's foot (`bottom`), so the steps stand one before the other as solid blocks, as the old flight's did.
const NOSE_Y = 0.125, Z_FRONT = 0.565, UNIT = new Map();
function unit() {
  if (UNIT.has('u')) return UNIT.get('u');
  const g = geo613(KEY153, 'stepsFlight3', { count: false });
  if (!g) return null;
  const P = g.attributes.position, N = g.attributes.normal, C = g.attributes.color, I = g.index.array, keep = [];
  const ok = (v) => P.getZ(v) > 0.16 && P.getY(v) < 0.2015;
  for (let t = 0; t < I.length; t += 3) if (ok(I[t]) && ok(I[t + 1]) && ok(I[t + 2])) keep.push(I[t], I[t + 1], I[t + 2]);
  const pos = [], nrm = [], col = [], idx = [], map = new Map();
  for (const v of keep) {
    if (!map.has(v)) { map.set(v, pos.length / 3); pos.push(P.getX(v), P.getY(v), P.getZ(v)); nrm.push(N.getX(v), N.getY(v), N.getZ(v)); col.push(C.getX(v), C.getY(v), C.getZ(v)); }
    idx.push(map.get(v));
  }
  // the body's colour: its front face's (normal +z, at the foot)
  let bc = [0.17, 0.16, 0.14];
  for (let v = 0; v < P.count; v++) if (N.getZ(v) > 0.9 && P.getY(v) < 0.01 && Math.abs(P.getZ(v) - Z_FRONT) < 0.01) { bc = [C.getX(v), C.getY(v), C.getZ(v)]; break; }
  for (const sd of [-1, 1]) {
    const o = pos.length / 3;
    for (const [y, z] of [[0, 0.165], [0, Z_FRONT], [NOSE_Y, Z_FRONT], [NOSE_Y, 0.165]]) { pos.push(sd, y, z); nrm.push(sd, 0, 0); col.push(...bc); }
    idx.push(...(sd > 0 ? [o, o + 2, o + 1, o, o + 3, o + 2] : [o, o + 1, o + 2, o, o + 2, o + 3]));
  }
  const u = { pos, nrm, col, idx, n: pos.length / 3 };
  UNIT.set('u', u);
  return u;
}
// one step as a geometry in its own frame: width across x (centred), its body's front at z 0 (the nosing 5 cm proud of it),
// its tread back to z -tread, y in world height: its top at `top`, its body down to `bottom`
const STEP_GEO = new Map();
export function stepGeo1412(width, tread, top, bottom, rise = 0.2) {
  const key = [width, tread, top, bottom, rise].map((v) => v.toFixed(4)).join(',');
  if (STEP_GEO.has(key)) return STEP_GEO.get(key);
  const U = unit();
  if (!U) return null;
  const sx = width / 2, sz = tread / 0.4, ry = Math.min(1.3, Math.max(0.6, rise / 0.2));   // (the stones' thickness with the rise)
  const yTop = top - (0.2 - NOSE_Y) * ry, sb = (yTop - bottom) / NOSE_Y;   // (the body's stretch)
  const pos = new Float32Array(U.n * 3), nrm = new Float32Array(U.n * 3), n = new THREE.Vector3();
  for (let i = 0; i < U.n; i++) {
    const y = U.pos[i * 3 + 1], body = y < NOSE_Y + 1e-4 && !(U.nrm[i * 3 + 1] > 0.5 && y > NOSE_Y - 1e-3);
    pos[i * 3] = U.pos[i * 3] * sx; pos[i * 3 + 2] = (U.pos[i * 3 + 2] - Z_FRONT) * sz;
    pos[i * 3 + 1] = y <= NOSE_Y + 1e-4 ? bottom + y * sb : yTop + (y - NOSE_Y) * ry;
    n.set(U.nrm[i * 3] / sx, U.nrm[i * 3 + 1] / (body ? sb : ry), U.nrm[i * 3 + 2] / sz).normalize();
    nrm[i * 3] = n.x; nrm[i * 3 + 1] = n.y; nrm[i * 3 + 2] = n.z;
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
  out.setAttribute('color', new THREE.BufferAttribute(new Float32Array(U.col), 3));
  out.setIndex(U.idx);
  out.computeBoundingSphere();
  out.userData.keepUV = true; out.userData.kit613 = KEY153 + ':step1412';
  STEP_GEO.set(key, out);
  return out;
}
// a flight into a Batch: steps [{ front: [x, z] (the middle of the step's body front, the riser), tread, top, rise }], climbing along `dir` [dx, dz] (unit),
// `width`, every body down to `bottom`. Returns the number of steps drawn, or 0 (off, or the kit not here: the caller
// draws its old steps).
export function kitFlight1412(B, mat, { steps, dir, width, bottom }) {
  if (!ST1412 || !unit()) return 0;
  const ry = Math.atan2(-dir[0], -dir[1]);
  for (const s of steps) {
    const g = stepGeo1412(width, s.tread, s.top, bottom, s.rise ?? 0.2);
    if (!g) return 0;
    B.add(g, mat, s.front[0], 0, s.front[1], 0, ry, 0);
  }
  geo613(KEY153, 'stepsFlight3');   // (counted once per flight: STATS613.new)
  return steps.length;
}
