// HQ-613 (docs/lba-maturity/HQ-613.md; the dead-ends audit's C4): FunFrock's old headquarters gate on Principal Island
// opens, late, with the key Brannoc makes. This file: the switch, the gate's two barred leaves (they swing in once the
// lock is opened) and the one room behind it, the guardroom (dust, the desk and its drawer, the duty roster, a cot).
// The story is story/p68.js (flags p68_hq_*), the words text/principal68.js.
//   ?hq613=old   the gate shut for ever, as before: no prompt, no line, no key, no door (the room is still registered,
//                so a save made inside it loads and walks out)
import * as THREE from 'three';
import { Batch, pm, bbox, cached } from './kit.js';
import { RoomBuilder } from './interiors.js';
import { CH1718 } from './ch1718.js';
import { CRITIC } from './critic2412.js';
import { press17 } from './evidence17.js';   // (CH17-EVIDENCE: FunFrock's records press by the right-hand wall; ?ch1718=old none)

export const HQ613 = typeof location === 'undefined' || !/[?&]hq613=old\b/.test(location.search);
export const HQ_FUND = 40;   // (kashes in the drawer's tin: Baldino's biscuit tin gives 50, keysclover.js)
const OPEN = 1.3;            // (rad: each leaf swung in, still seen from the path)

// The gate's leaves in the island's frame: (x, y, z) the gate's middle on the ground. Seventeen bars and three rails as
// the shut gate had, in two halves hung from the pillars. setOpen(on, now): `now` on a load, else it swings (update).
export function gateLeaves(parent, x, y, z) {
  const iron = pm('#26282c', 0.55, { metalness: 0.4 });
  const leaf = (side) => {   // side −1: hung at x − 2, its bars toward +x; +1: hung at x + 2, toward −x
    const g = new THREE.Group(); g.name = 'hq613-leaf'; g.userData.keep = true; g.position.set(x + side * 2.0, y, z); parent.add(g);
    const B = new Batch(g), n = side < 0 ? 9 : 8;
    for (let i = 0; i < n; i++) {
      const lx = -side * (side < 0 ? i : i + 1) * 0.25;
      B.add(bbox(0.05, 2.5, 0.05, 0.01), iron, lx, 1.25, 0);
      B.add(cached('p68spike', () => new THREE.ConeGeometry(0.05, 0.16, 4)), iron, lx, 2.58, 0);
    }
    for (const ry of [0.3, 1.25, 2.3]) B.add(bbox(2.0, 0.08, 0.08, 0.01), iron, -side * 1.0, ry, 0);
    B.build();
    return { g, to: -side * OPEN };
  };
  const L = [leaf(-1), leaf(1)];
  let k = 0, want = 0;
  const put = () => { const e = k * k * (3 - 2 * k); for (const l of L) l.g.rotation.y = l.to * e; };
  return {
    get open() { return want === 1; },
    setOpen(on, now = false) { want = on ? 1 : 0; if (now) { k = want; put(); } },
    update(dt) { if (k === want) return; k = want > k ? Math.min(want, k + dt / 1.6) : Math.max(want, k - dt / 1.6); put(); },
  };
}

// The guardroom (7 x 6 m), just inside the fortress: FunFrock's dark stone, twelve years of dust. Returns the room;
// R.hq613 = { drawer {x, z}, looks [{x, z, r, key}], setDrawer(open) }.
export function hqRoom(scene, physics, C) {
  const W = 7, D = 6, H = 3.4, z0 = -D / 2, x0 = -W / 2;
  const B = new RoomBuilder(scene, physics, 'p68_hq', C.x, C.z), R = B.room;
  const stone = pm('#7b766d', 0.95), skirt = pm('#4c4842', 0.9), flag = pm('#69645b', 0.95), wood = pm('#4f3b29', 0.85), woodL = pm('#6b5238', 0.85);
  const iron = pm('#3a3a3e', 0.55, { metalness: 0.45 }), brass = pm('#b08a3e', 0.45, { metalness: 0.6 }), paper = pm('#d9cfb4', 0.95), dust = pm('#aaa498', 1.0);
  const cloth = pm('#6f7466', 0.98), tin = pm('#9a3a30', 0.6, { metalness: 0.3 });
  B.floor(W, D, flag); B.walls(W, D, H, stone, skirt);
  // the courses of the masonry on the two drawn walls, and the flags' joints: thin dark lines
  for (const y of [0.85, 1.7, 2.55]) { B.box(W, 0.03, 0.02, skirt, 0, y, z0 + 0.012, 0, false); B.box(0.02, 0.03, D, skirt, x0 + 0.012, y, 0, 0, false); }
  for (const x of [-2.3, -1.15, 0, 1.15, 2.3]) B.box(0.03, 0.004, D, skirt, x, 0.003, 0, 0, false);
  for (const z of [-1.5, 0, 1.5]) B.box(W, 0.004, 0.03, skirt, 0, 0.003, z, 0, false);
  // the desk against the back wall, its drawer on the right of the front
  const dx = 0.5, dz = z0 + 0.7;
  B.box(1.9, 0.78, 0.8, wood, dx, 0.39, dz); B.box(2.04, 0.06, 0.9, woodL, dx, 0.81, dz); B.col(dx, dz, 1.02, 0.45, 0.84, { noStand: true });
  B.box(0.8, 0.26, 0.03, woodL, dx - 0.45, 0.58, dz + 0.41, 0, false);   // (the left drawer: stuck, no knob)
  const drawer = new THREE.Group(); drawer.position.set(dx + 0.45, 0.58, dz + 0.41); B.group.add(drawer);
  { const m = (w, h, d, mat, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; drawer.add(o); return o; };
    m(0.8, 0.26, 0.03, woodL, 0, 0, 0); m(0.07, 0.05, 0.05, brass, 0, 0, 0.035);
    m(0.74, 0.02, 0.5, wood, 0, -0.11, -0.25); m(0.02, 0.2, 0.5, wood, -0.37, -0.02, -0.25); m(0.02, 0.2, 0.5, wood, 0.37, -0.02, -0.25);
    m(0.3, 0.012, 0.4, paper, -0.16, -0.094, -0.24).rotation.y = 0.12;                    // the orders
    m(0.2, 0.12, 0.2, tin, 0.2, -0.04, -0.22); m(0.21, 0.02, 0.21, brass, 0.2, 0.03, -0.22);   // the canteen's tin
  }
  // on the desk: a blotter under the dust, a dead lamp, an inkwell, a mug
  B.box(0.7, 0.012, 0.45, dust, dx - 0.3, 0.846, dz + 0.05, 0.08, false); B.box(0.26, 0.01, 0.34, paper, dx + 0.5, 0.846, dz + 0.1, -0.3, false);
  B.box(0.16, 0.06, 0.16, brass, dx + 0.78, 0.87, dz - 0.22); B.box(0.11, 0.2, 0.11, pm('#8a9088', 0.3, { transparent: true, opacity: 0.55 }), dx + 0.78, 1.0, dz - 0.22, 0, false); B.box(0.13, 0.03, 0.13, brass, dx + 0.78, 1.115, dz - 0.22, 0, false);
  B.box(0.08, 0.07, 0.08, iron, dx - 0.75, 0.875, dz - 0.2, 0, false); B.box(0.1, 0.11, 0.1, pm('#c9c2b0', 0.7), dx + 0.15, 0.895, dz - 0.2, 0.4, false);
  // the chair, pushed back and left where it stopped
  { const cx = dx - 1.75, cz = z0 + 0.95, ry = 0.5;
    B.box(0.46, 0.05, 0.46, wood, cx, 0.46, cz, ry); B.box(0.46, 0.55, 0.05, wood, cx - Math.sin(ry) * 0.2, 0.76, cz - Math.cos(ry) * 0.2, ry);
    for (const [a, b] of [[-0.19, -0.19], [0.19, -0.19], [-0.19, 0.19], [0.19, 0.19]]) B.box(0.05, 0.46, 0.05, wood, cx + a * Math.cos(ry) + b * Math.sin(ry), 0.23, cz - a * Math.sin(ry) + b * Math.cos(ry), ry, false);
    B.col(cx, cz, 0.3, 0.3, 1.0, { noStand: true, rot: ry }); }
  // the back wall: the duty roster on its board, and the key hooks (every hook empty)
  B.box(1.0, 0.8, 0.04, wood, 2.35, 1.75, z0 + 0.03, 0, false); B.box(0.5, 0.64, 0.012, paper, 2.2, 1.76, z0 + 0.056, 0, false); B.box(0.24, 0.3, 0.012, paper, 2.66, 1.86, z0 + 0.056, 0, false);
  for (let i = 0; i < 6; i++) B.box(0.34, 0.012, 0.014, skirt, 2.2, 1.99 - i * 0.09, z0 + 0.064, 0, false);
  B.box(1.1, 0.16, 0.04, woodL, -2.2, 1.7, z0 + 0.03, 0, false); for (let i = 0; i < 5; i++) B.box(0.03, 0.03, 0.08, iron, -2.6 + i * 0.2, 1.68, z0 + 0.08, 0, false);
  // the left wall: an arrow slit (the only light), the empty rifle rack, the cot under it
  const day = pm('#e6eef4', 0.5, { emissive: '#cfe0ee', emissiveIntensity: 1.6 });
  B.box(0.02, 1.3, 0.22, day, x0 + 0.012, 2.0, -1.6, 0, false); B.box(0.06, 1.5, 0.08, skirt, x0 + 0.03, 2.0, -1.76, 0, false); B.box(0.06, 1.5, 0.08, skirt, x0 + 0.03, 2.0, -1.44, 0, false);
  B.box(1.3, 0.006, 0.3, pm('#7b776e', 0.95, { emissive: '#aab4ba', emissiveIntensity: 0.12 }), x0 + 1.15, 0.004, -1.6, 0, false);   // where it falls on the floor
  // (CRITIC-2412 C3: the press and the cot have changed sides, the low one now by the wall that is not drawn; no rack)
  const swap = CRITIC && CH1718, cotX = swap ? W / 2 - 0.52 : x0 + 0.52;
  if (!swap) { B.box(0.05, 0.1, 1.7, woodL, x0 + 0.04, 1.55, 1.0, 0, false); B.box(0.05, 0.1, 1.7, woodL, x0 + 0.04, 0.75, 1.0, 0, false);
    for (let i = 0; i < 5; i++) B.box(0.1, 0.04, 0.04, iron, x0 + 0.09, 1.6, 0.3 + i * 0.35, 0, false); }
  { const cx = cotX, cz = 1.0;
    B.box(0.84, 0.1, 1.9, iron, cx, 0.36, cz); for (const [a, b] of [[-0.38, -0.9], [0.38, -0.9], [-0.38, 0.9], [0.38, 0.9]]) B.box(0.05, 0.36, 0.05, iron, cx + a, 0.18, cz + b, 0, false);
    B.box(0.8, 0.1, 1.84, cloth, cx, 0.46, cz); B.box(0.6, 0.1, 0.3, pm('#c8c2b2', 0.98), cx, 0.55, cz - 0.7, 0, false); B.box(0.78, 0.07, 0.5, pm('#5a5e52', 0.98), cx, 0.545, cz + 0.6, 0, false);
    B.col(cx, cz, 0.44, 0.97, 0.56, { noStand: true }); }
  // the corner by the back wall: two crates and a third on them, the stencil gone grey
  { const cx = W / 2 - 0.7, cz = z0 + 0.65, crate = pm('#75624a', 0.95);
    B.box(0.8, 0.6, 0.8, crate, cx, 0.3, cz, 0.06); B.box(0.7, 0.55, 0.7, crate, cx - 0.05, 0.275, cz + 0.85, -0.1); B.box(0.6, 0.5, 0.6, crate, cx, 0.85, cz + 0.1, 0.3);
    B.box(0.36, 0.2, 0.01, dust, cx - 0.4, 0.34, cz, Math.PI / 2 + 0.06, false);
    B.col(cx, cz + 0.42, 0.45, 0.85, 1.1, { noStand: true }); }
  // dust: a grey film on the cot's blanket and the crates' tops (the desk's is above)
  B.box(0.7, 0.006, 0.9, dust, cotX, 0.513, 0.95, 0, false); B.box(0.5, 0.006, 0.5, dust, W / 2 - 0.7, 1.103, z0 + 0.75, 0.3, false);
  B.light('#dbe6f2', 1.5, 9, x0 + 1.0, 2.2, -1.6); B.light('#ffe6c4', 0.85, 10, 1.0, 2.8, 0.8);
  R.hq613 = {
    drawer: { ...B.world(dx + 0.45, dz + 0.85) },
    looks: [{ ...B.world(2.35, z0 + 0.8), r: 1.25, key: 'board' }, { ...B.world(cotX + (swap ? -0.83 : 0.83), 1.0), r: 1.2, key: 'cot' }],
    setDrawer(open) { drawer.position.z = dz + 0.41 + (open ? 0.3 : 0); },
  };
  if (CH1718) press17(B, R);   // (CH17-EVIDENCE: the press and its pressure puzzle; one collider)
  R.exits.push({ ...B.world(0, D / 2 - 0.2), r: 0.7, room: 'p68' });
  R.spawn = { ...B.world(0, D / 2 - 1.2), a: Math.PI };
  R.entries = { p68: R.spawn }; R.view = 9; R.music = 'home'; R.surface = 'stone';
  return B.finish();
}
