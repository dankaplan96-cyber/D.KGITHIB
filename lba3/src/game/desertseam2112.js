// DESERTSEAM-2112 (registry row 416; docs/lba-maturity/DESERTSEAM-2112.md): five faults the merged Desert Island walk
// found (DESERTMERGE-2112), each fixed at its cause. `?desertseam2112=old` brings back every one, `=old-<name>` (several
// joined by commas) only that one. Read once, at load.
//   exit    The shaft's ladder out of the Esmer hangar put him facing the lid's rim, 0.2 m west of the ramp's mouth: Up
//           stopped dead. He now comes out in line with the ramp (EB.hatchOut, esmer202.js). Straight on past its head
//           the mesa's edge is a 10 m fall: a low steel guard rail stands across his line there (exitRail).
//   ledge   The mesa's concrete ran out over the climb path at its south-west corner, a 0.3 m plate in the air. The
//           mesa's rock now carries it: a shoulder from the cliff out to the slab's edge, 2.6 m and
//           more over the path (ledgeRock).
//   mud     The oasis's mud sheet runs 0.7 m past the pool's outline; at the falling south tip it cut through the sand
//           there in dark slivers. Past the outline, and where the ground falls to the beach, it now lies under the sand (mudUnder).
//   roof    Behind S39 (kesh.js, the keyhole house on the beach) the follow camera stood 0.8 m over the roof: the lens's
//           near plane (1 m) cut the house open and its parapet lay across the picture. The camera keeps a metre and
//           more off that roof (roofClear: a camera volume over it; nothing he can touch).
//   coping  The quay ring's copings lay 1 cm over its floor, and the 1 cm lip broke into a jagged line at a distance
//           (at the ring's head by the FERRY board and along the channel). Flush now; and at the head the floor's own
//           stones run on to the edge, no coping strip 2.7 m long that stopped at the white blocks (desertquay2112.js).
// (desertflat.js reads this file through desertquay2112.js: import nothing here that imports desertflat.js)
import * as THREE from 'three';
import { bbox, cyl } from './kit.js';
import { roomOcc } from './roomocc.js';

const Q = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('desertseam2112') || ''; } catch { return ''; } })();
const on = (name) => Q !== 'old' && !Q.split(',').includes('old-' + name);
export const DSM2112 = { exit: on('exit'), ledge: on('ledge'), mud: on('mud'), roof: on('roof'), coping: on('coping') };

// the guard rail: two posts, a top bar and a kerb plate, 0.85 m high, 0.45 m in from the top's south edge
// (cx, cz the mesa's middle; y its top; h its half width; rw the ramp's half width)
export function exitRail({ B, M, col, cx, cz, y, h, rw }) {
  if (!DSM2112.exit) return null;
  const z = cz + h - 0.45, w = rw + 0.35, top = y + 0.85;
  for (const s of [-1, 0, 1]) B.add(cyl(0.05, 0.06, 0.85, 8, 0), M.iron, cx + s * (w - 0.06), y + 0.425, z);
  B.add(bbox(w * 2, 0.09, 0.11, 0.02, 1), M.teal, cx, top, z);
  B.add(bbox(w * 2 - 0.1, 0.05, 0.05, 0.01, 1), M.iron, cx, y + 0.45, z);
  B.add(bbox(w * 2, 0.12, 0.1, 0.02, 1), M.iron, cx, y + 0.08, z);
  col({ type: 'box', x: cx, z, hw: w, hd: 0.09, top: top + 0.04, bottom: y - 0.1, noStand: true, seeThrough: true });
  return { x0: cx - w, x1: cx + w, z, top: top + 0.04 };
}

// the rock under the top's south-west corner (the slab lies on it): a rough face down from the slab's two edges, up to
// 1.4 m deep and never under 3 m over the path's line (path(x, z): the climb's height where he walks, else null), then its
// underside back down into the cliff. Faceted as the island's boulders; UVs in world metres. Its normals lean outward:
// lit as the cliff beside it, not as a black ceiling
export function ledgeRock({ B, mat, H, path, cx, cz, y, h }) {
  if (!DSM2112.ledge) return null;
  const x0 = cx - h + 0.03, z1 = cz + h - 0.03, yt = y - 0.2, S = 0.5, nx = 14, nz = 10;
  const rnd = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s) - 0.5; };
  const deep = (x, z) => { const p = path(x, z); return p == null ? 1.4 : Math.max(0.12, Math.min(1.4, yt - p - 3.0)); };
  const at = (i, j) => {
    const x = x0 + i * S, z = z1 - j * S, d = Math.min(i, j) * S, k = d > 0 ? 0.2 : 0;
    const X = x + (i ? k * rnd(i, j) : -0.05 + 0.1 * rnd(1, j)), p = path(x, z), Y = yt - deep(x, z) - 1.05 * d + rnd(i + 31, j + 7) * (d ? 0.4 : 0.16);
    return [X, p == null ? Y : Math.max(Y, p + 3), z + (j ? k * rnd(i + 5, j + 53) : 0.05 + 0.1 * rnd(i, 1))];
  };
  const P = [], U = [], pts = [];
  const tri = (a, b, c) => { for (const p of [a, b, c]) { P.push(...p); U.push((p[0] - p[2]) / 4.5, (p[1] + p[2] * 0.4) / 4.5); } };
  const quad = (a, b, c, d) => {   // (a, b along; c, d the next row: facing down and out)
    if ([a, b, c, d].every((p) => p[1] < H(p[0], p[2]) - 0.6)) return;   // (wholly inside the cliff)
    tri(a, c, b); tri(b, c, d); pts.push(a, b, c, d);
  };
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) quad(at(i, j), at(i + 1, j), at(i, j + 1), at(i + 1, j + 1));
  const up = (i, j) => [x0 + i * S, yt + 0.05, z1 - j * S];   // (the faces' top edge, inside the slab)
  for (let i = 0; i < nx; i++) quad(up(i, 0), up(i + 1, 0), at(i, 0), at(i + 1, 0));
  for (let j = 0; j < nz; j++) quad(up(0, j + 1), up(0, j), at(0, j + 1), at(0, j));
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
  g.computeVertexNormals();
  const N = g.attributes.normal, v = new THREE.Vector3();
  for (let i = 0; i < N.count; i++) { v.fromBufferAttribute(N, i); v.x -= 0.55; v.z += 0.55; v.y = v.y * 0.5 + 0.25; v.normalize(); N.setXYZ(i, v.x, v.y, v.z); }
  // (mat: the breakwater's rock material, bwRockMat: the cliff texture with vertex colours; the terrain's own rock colour on it)
  const C = new Float32Array(P.length); for (let i = 0; i < P.length; i += 3) { C[i] = 1.12; C[i + 1] = 1.16; C[i + 2] = 0.99; }
  g.setAttribute('color', new THREE.BufferAttribute(C, 3));
  B.add(g, mat);
  return { pts };
}

// the mud's vertices past the pool's outline, and those where the ground is falling away to the beach (its lowest point
// within 0.7 m more than 6 cm under the mud's level: the south tip), 0.35 m under the sand (the sheet's cells and the
// ground's are not the same: a few cm let slivers through) (sd: the outline's signed distance, + outside)
export function mudUnder(ps, { ox, oz, lv, H, sd }) {
  if (!DSM2112.mud) return;
  for (let i = 0; i < ps.count; i++) {
    const x = ox + ps.getX(i), z = oz + ps.getZ(i);
    let low = H(x, z); for (let k = 0; k < 8; k++) low = Math.min(low, H(x + 0.7 * Math.cos(k * Math.PI / 4), z + 0.7 * Math.sin(k * Math.PI / 4)));
    if (sd(x, z) > 0.02 || low < lv - 0.06) ps.setY(i, Math.min(ps.getY(i), H(x, z) - 0.35 - lv));
  }
}

// the camera's room over S39's roof: from under its parapet to 1.8 m over it, 0.6 m past its walls
export function roofClear(R, terrain, { house, ox, oz }) {
  if (!DSM2112.roof || !house?.noRoof) return null;
  const top = (house.y ?? 0) - 0.3 + house.h + 0.87;
  return roomOcc(R, terrain).add({ kind: 'box', x: ox + house.x, z: oz + house.z, rot: house.ry, hw: house.w / 2 + 0.6, hd: house.d / 2 + 0.6, y0: top - 1.2, y1: top + 1.8, name: 'desertseam2112 S39 roof' });
}
