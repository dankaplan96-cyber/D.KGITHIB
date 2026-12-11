// CH18-TRIAL (docs/lba-maturity/CH18-TRIAL.md; CH17-18-PLAN.he.md chapter 18, "the reception hall, this time with
// benches for the audience"): two more public benches in the embassy's hall, a second row behind the two that stand there
// from stage 2 (principal68s2.js embassyRoom: x ±2.7, z 2.9). Kit 126's own `bench` (no new asset), merged into one group
// (the kit's shared materials: two draws), its colliders made with the room's and kept off until the trial's morning.
//   benches18(B, R)   R.c18benches = { set(on), seats: { [name]: [x, z] } (the hall's frame) }
//                     hidden, colliders off, until set(true) (story/ch18trial.js, from c18_on on)
// The aisle (x ±1.6), the spawn (0, 3.3) and the exit (0, 4.3, r 0.7) stay clear: the benches span x 1.7..3.7.
import * as THREE from 'three';
import { loadKit126, kit126 } from './kit126.js';
import { KCOL } from './principal68s2cols.js';
import { mergeStatic } from '../engine/merge.js';

export const ROW2_Z = 3.95;
const AT = [[-2.7, ROW2_Z], [2.7, ROW2_Z]];

export function benches18(B, R) {
  const K = KCOL.bench, ry = Math.PI, cs = Math.cos(ry), sn = Math.sin(ry), cols = [];
  const G = new THREE.Group(); G.name = 'c18benches'; G.visible = false; B.group.add(G);
  for (const [x, z] of AT) {
    const at = (lx, lz) => [x + cs * lx + sn * lz, z - sn * lx + cs * lz];
    // (as the room's placer: a collider under a head's height only; the seat and the back, noStand)
    for (const [cx, cy, cz, w, h, d, cr] of K.c) {
      if (cy >= 1.6 || cy + h < 0.25) continue;
      const [wx, wz] = at(cx, cz), c = B.col(wx, wz, w / 2, d / 2, cy + h, { rot: ry + cr, noStand: true });
      c.enabled = false; cols.push(c);
    }
  }
  let on = false;
  loadKit126().then(() => {
    for (const [x, z] of AT) { const m = kit126('bench'); if (!m) continue; m.position.set(x, 0, z); m.rotation.set(0, ry, 0); G.add(m); }
    mergeStatic(G, {});
  }).catch(() => {});
  R.c18benches = {
    set(b) { b = !!b; if (b === on) return; on = b; G.visible = b; for (const c of cols) c.enabled = b; },
    get on() { return on; },
  };
  return R.c18benches;
}
