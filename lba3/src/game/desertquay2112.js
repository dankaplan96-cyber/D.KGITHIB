// FERRYQUAY-2112 (docs/lba-maturity/DESERTOWN-2112.md "1"). The owner, 21.12, at the FERRY board: the arm's pier on the
// right "excellent", the quay on the left, round the moored boat, "different": it was the terrain's paved splat (large
// grey squares) running down a soft bank into the basin. Now the open quay along the basin's north side (from the arm's
// east face to where the rim walk's parapet begins) is built as the arm is: its top in the arm's dressed stone (the same
// material, the same 1.8 m repeat, level at the quay's 2.3 m), a straight stone face down into the water and the arm's
// light coping along its edge; the quay's head before the arm (where the FERRY board's way comes up) paved the same.
// Its UVs are in world metres, so the two parts meet without a seam. The ground is not changed: the stone stands on it
// (1 cm over the quay's 2.3 m), one collider for each part (he stands to its edge). The boat in the basin lies 1.2 m
// further out (desert1812/harbour.js HARBOUR_KIT): its bow reached 0.9 m past the new face. In the island's batch with
// the arm's two materials: no draw added. ?ferryquay2112=old: none of it, the boat where it was.
//   ferryQuay2112({ B, col, solids, stone, coping })   desertd5.js buildD5, after the arm
//   FQ2112                                              the parts (for tests): [{ id, x0, x1, z0, z1, top }]
import * as THREE from 'three';
import { FERRYQUAY2112 } from './desertown2112.js';
import { D5, ARM, POOL } from './desert1812/harbour.js';
import { TILE } from './kit.js';

const SEA = -0.2, TOP = ARM.top + 0.01, FOOT = SEA - 1.6;   // (desertd5.js: the arm's faces to 1.6 m under the sea)
const armFace = (z) => ARM.x(z) + ARM.w / 2;                // (the arm's east face)
// the parts: the quay's head north of the arm's end (desertflat.js 'quay-north', to the yard's edge), and the berth
// quay from the arm's face to the parapet's first stone (desertold.js par: x −62.45), its face 0.7 m out from the old
// brink (POOL.z0), where the ground under it has fallen under the water (the 1 m ground grid's last cell)
const FACE_Z = POOL.z0 + 0.7, X_END = -62.55;
export const FQ2112 = FERRYQUAY2112 && D5 ? [
  { id: 'head', x0: -81.0, x1: -67.6, z0: -69.0, z1: -67.4, top: TOP, bot: TOP - 0.25 },
  { id: 'berth', x0: armFace(-66.4) - 0.02, x1: X_END, z0: -67.4, z1: FACE_Z, top: TOP, bot: FOOT },
] : [];
export const FQ_FACE = { z: FACE_Z, x0: FQ2112[1]?.x0 ?? 0, x1: X_END };

// a box's faces with UVs in world metres (tops: x, z; sides: along, y), one repeat each `tile` m; which: the faces drawn
function worldBox(x0, x1, y0, y1, z0, z1, tile, which = ['top', 'n', 's', 'e', 'w']) {
  const P = [], N = [], U = [];
  const q = (a, b, c, d, n, uv) => { for (const p of [a, b, c, a, c, d]) { P.push(...p); N.push(...n); U.push(...uv(p)); } };
  const F = {
    top: () => q([x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [0, 1, 0], (p) => [p[0] / tile, -p[2] / tile]),
    s: () => q([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1], (p) => [p[0] / tile, p[1] / tile]),
    n: () => q([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, -1], (p) => [-p[0] / tile, p[1] / tile]),
    e: () => q([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0], (p) => [-p[2] / tile, p[1] / tile]),
    w: () => q([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0], (p) => [p[2] / tile, p[1] / tile]),
  };
  for (const k of which) F[k]();
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
  return g;
}

export function ferryQuay2112({ B, col, solids, stone, coping }) {
  if (!FQ2112.length) return;
  for (const Q of FQ2112) {
    // the top in the arm's paving (its own material, coping, at its repeat); under it the stone body (the face's material)
    B.add(worldBox(Q.x0, Q.x1, Q.top - 0.12, Q.top, Q.z0, Q.z1, TILE.stone, ['top']), coping);
    B.add(worldBox(Q.x0, Q.x1, Q.bot, Q.top - 0.005, Q.z0, Q.z1, TILE.stone, Q.id === 'berth' ? ['s', 'e'] : ['n', 'e', 'w']), stone);
    const q = { type: 'box', x: (Q.x0 + Q.x1) / 2, z: (Q.z0 + Q.z1) / 2, hw: (Q.x1 - Q.x0) / 2, hd: (Q.z1 - Q.z0) / 2, rot: 0, top: Q.top, seeThrough: true };
    col(q); solids.push({ ...q, piece: 'ferryquay', tread: true });
  }
  // the arm's coping along the face (0.62 m, 3 cm out over it, 1 cm over the paving) and round its east end
  const Bq = FQ2112[1], cw = 0.62;
  B.add(worldBox(Bq.x0, Bq.x1 + 0.03, TOP - 0.13, TOP + 0.01, FACE_Z - cw + 0.03, FACE_Z + 0.03, 1.2, ['top', 'n', 's', 'e']), coping);
}
