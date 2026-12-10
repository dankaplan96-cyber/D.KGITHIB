// CH17-ENTRY (docs/lba-maturity/CH17-ENTRY.md; CH17-30-PLAN.he.md "hints in chapters 8–16"): Principal Island's embassy
// under construction, seen from Citadel's harbour in chapters 9–16 (and after, where the ending's flare rises from it).
// The real island is a region kilometres away, far past the fog (190 m), so this is a far view on Citadel's side: a low
// island on the sea west-north-west of the harbour (the holomap has Principal Island north-west of Citadel), its town,
// the embassy's block with scaffolding, a jib crane and Zeelich's flag. One merged vertex-coloured mesh on the shared VC
// material (one draw, no light, no shadow, no collider, ~900 triangles); shown only while the story is in its window.
//   EMB_AT      the far island's centre (world, on the water); the flare rises from EMB_FLARE (story/ch17entry.js)
//   buildEmbassyView(W, game)   adds it to Citadel's root; its updater shows it from chapter 9 on (CH1718 only)
// CH17-COUNCIL (the owner, 10.12: "scaffolding on the island too"; docs/lba-maturity/CH17-COUNCIL.md): once Twinsen has
// landed for chapter 17 (c17_arrived) the far view is the finished embassy (no scaffolding, no crane, both domes), and the
// embassy ON the island stands in the same timber scaffolding until then:
//   buildIslandScaffold(R, game)   one merged vertex-coloured mesh in the island's group (no collider: nothing to be
//                                  caught on), round the house's east side, its back and the right of its front, clear of
//                                  the door; hidden from the landing on (c17_arrived, or the letter read and on the island)
import * as THREE from 'three';
import { part, merge, M4 } from './gulls.js';
import { VC } from './kit.js';
import { CH1718 } from './ch1718.js';
import { EMB } from './principal68s2.js';
import { P68S2 } from './principal68.js';   // (the embassy's house is stage 2's: with the island off, a save made there still builds its blockout)

export const EMB_AT = { x: -228, z: 2 };
export const EMB_FLARE = { x: EMB_AT.x - 4, y: 9, z: EMB_AT.z - 3 };
const HARBOUR = { x: -113.5, z: 44 };

function geometry(done = false) {
  const P = [], box = (w, h, d, col, x, y, z, ry = 0) => P.push(part(new THREE.BoxGeometry(w, h, d), col, M4(x, y + h / 2, z, 0, ry)));
  const cyl = (r0, r1, h, n, col, x, y, z) => P.push(part(new THREE.CylinderGeometry(r0, r1, h, n), col, M4(x, y + h / 2, z)));
  const ROCK = '#80786a', ROCK2 = '#6c665c', GRASS = '#6f8a4c', WALL = '#d8cdb8', WALL2 = '#c8b89c', ROOF = '#9a5a3c', STONE = '#e2dccd';
  const VIOLET = '#6a3a94', GOLD = '#d8b050', WOOD = '#8a6a44', IRON = '#4a4a50';
  // the island: a low rock with a grass top, a higher shelf at its back (the old headquarters' hill)
  cyl(27, 34, 5.2, 16, ROCK, 0, -2.2, 0);
  cyl(26.5, 27, 0.5, 16, GRASS, 0, 3.0, 0);
  cyl(11, 16, 5.5, 12, ROCK2, 9, 1, -9);
  cyl(10.6, 11, 0.4, 12, GRASS, 9, 6.5, -9);
  // the old town on the lower shelf: houses with hipped roofs
  for (const [x, z, w, d, h, r] of [[-16, 8, 4, 3.4, 3, 0.3], [-11, 14, 3.6, 3, 2.6, -0.2], [-4, 15, 4.2, 3.2, 3, 0.1], [4, 13, 3.8, 3, 2.8, 0.25], [12, 9, 4, 3.4, 3.2, -0.15], [16, 2, 3.4, 3, 2.6, 0.4], [-19, -2, 3.6, 3, 2.8, -0.3]]) {
    box(w, h, d, WALL2, x, 3.4, z, r);
    P.push(part(new THREE.ConeGeometry(Math.hypot(w, d) * 0.52, 1.6, 4), ROOF, M4(x, 3.4 + h + 0.8, z, 0, r + Math.PI / 4, 0, w / Math.hypot(w, d) * 1.41, 1, d / Math.hypot(w, d) * 1.41)));
  }
  // the embassy on the upper terrace, facing the harbour (+z): its block, the half-built violet roof, a porch
  const ex = -5, ez = 1, ey = 3.4;
  box(12, 6.5, 8, STONE, ex, ey, ez);
  box(12.6, 0.4, 8.6, GOLD, ex, ey + 6.5, ez);
  P.push(part(new THREE.SphereGeometry(3.4, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), VIOLET, M4(ex - 2.6, ey + 6.9, ez)));   // (the dome: one of two)
  cyl(3.4, 3.4, 0.5, 12, '#b8aa90', ex + 2.8, ey + 6.9, ez);                                                                  // (the other's ring, waiting)
  box(4, 3.6, 1.6, STONE, ex, ey, ez + 4.6);
  box(4.4, 0.35, 2, VIOLET, ex, ey + 3.6, ez + 4.6);
  if (done) {   // (CH17-COUNCIL: finished: the second dome on its ring; no scaffolding, no crane)
    P.push(part(new THREE.SphereGeometry(3.4, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), VIOLET, M4(ex + 2.8, ey + 6.9, ez)));
  } else {
  // the scaffolding round its right half: standards, ledgers at two lifts, boards
  for (const [x, z] of [[1.6, 5.4], [-1.4, 5.4], [4.4, 5.4], [4.4, 1], [4.4, -3.4], [1.6, -3.4]]) cyl(0.26, 0.26, 10.5, 4, WOOD, ex + x - 0.4, ey, ez + z - 0.4);
  for (const y of [3.2, 6.4, 9.4]) {
    box(6.4, 0.3, 0.3, WOOD, ex + 1.6, ey + y, ez + 5.0);
    box(0.3, 0.3, 9.2, WOOD, ex + 4.0, ey + y, ez + 0.6);
  }
  box(6.4, 0.22, 1.1, '#a8885c', ex + 1.6, ey + 6.6, ez + 5.5);
  box(1.1, 0.22, 9.2, '#a8885c', ex + 4.6, ey + 3.4, ez + 0.6);
  // a jib crane beside it: its mast, its jib over the roof, the hook's line
  cyl(0.32, 0.38, 16, 6, IRON, ex + 8, ey, ez - 2);
  box(13, 0.5, 0.5, IRON, ex + 3.5, ey + 15.6, ez - 2);
  box(2.2, 1.6, 1.6, IRON, ex + 9.6, ey + 14.2, ez - 2);
  cyl(0.06, 0.06, 6, 3, '#2a2a2a', ex - 1.5, ey + 9.6, ez - 2);
  }
  // Zeelich's flag on a pole on the finished half: a violet field with a gold band
  cyl(0.14, 0.18, 8, 5, '#d8d8d8', ex - 5, ey + 6.5, ez + 2.5);
  box(3.6, 2.2, 0.12, VIOLET, ex - 3.2, ey + 12, ez + 2.5);
  box(3.6, 0.45, 0.14, GOLD, ex - 3.2, ey + 13.1, ez + 2.5);
  return merge(P);
}

export function buildEmbassyView(W, game) {
  if (!CH1718 || !W?.root) return null;
  const mesh = new THREE.Mesh(geometry(), VC());
  mesh.name = 'embassy17';
  mesh.position.set(EMB_AT.x, 0, EMB_AT.z);
  mesh.rotation.y = Math.atan2(HARBOUR.x - EMB_AT.x, HARBOUR.z - EMB_AT.z);   // (its front, +z, to the harbour)
  mesh.castShadow = mesh.receiveShadow = false;
  mesh.matrixAutoUpdate = false; mesh.updateMatrix();
  mesh.visible = false;
  W.root.add(mesh);
  // chapter 9 (Zeelich's council: the ships' crews talk of it) and every chapter after, the ending's free roam included
  const from = () => { const S = game.story; return S ? S.chapters.findIndex((c) => c.key === 'council') : 99; };
  let done = false;
  W.updaters.push(() => {
    const S = game.story; mesh.visible = !!S && S.index >= from();
    // (CH17-COUNCIL: finished from the landing on; made once, when first needed)
    const d = !!game.flags?.c17_arrived;
    if (d !== done) { done = d; mesh.geometry.dispose(); mesh.geometry = geometry(d); }
  });
  return mesh;
}

// ---------------------------------------------------------------- CH17-COUNCIL: the island's own embassy, scaffolded
// A putlog scaffold (one row of standards 0.9 m off the wall, putlogs into it, boards on them), as the far view's in its
// timber: the east side, the back, and the front from the right window on (the door, its forecourt path and the Sunbridge
// stand stay clear: the first standard is 1.4 m from the path to the door, the stand stands under the boards). Two lifts
// with boards, a guard rail, braces, a ladder to the first lift. Island-local metres (the island's group is at its origin).
export function scaffoldGeometry(gy) {
  const P = [], WOOD = '#8a6a44', BOARD = '#a8885c', DARK = '#6a5034';
  const { x: cx, z: cz, w, d } = EMB, x0 = cx - w / 2, x1 = cx + w / 2, z0 = cz - d / 2, z1 = cz + d / 2, OFF = 0.9;
  const y0 = gy(cx, z1 + 0.5), TOP = y0 + 5.4, LIFTS = [2.0, 3.6];
  const pole = (x, z) => { const g = gy(x, z) - 0.15; P.push(part(new THREE.CylinderGeometry(0.07, 0.08, TOP - g, 5), WOOD, M4(x, (TOP + g) / 2, z))); };
  // a straight run along the wall: from (ax, az) to (bx, bz), the wall on the side `n` points away from (nx, nz: outward)
  const run = (ax, az, bx, bz, nx, nz, lifts) => {
    const L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L, ry = Math.atan2(-uz, ux), n = Math.max(1, Math.ceil(L / 2.2));
    const mx = (ax + bx) / 2, mz = (az + bz) / 2;
    for (let i = 0; i <= n; i++) pole(ax + (bx - ax) * (i / n), az + (bz - az) * (i / n));
    for (const ly of [...LIFTS, 4.6]) P.push(part(new THREE.BoxGeometry(L + 0.2, 0.09, 0.09), WOOD, M4(mx, y0 + ly, mz, 0, ry)));   // (ledgers; the top one a guard rail)
    for (const ly of lifts) {
      // putlogs into the wall at each standard, the boards on them (between the wall and the ledger)
      for (let i = 0; i <= n; i++) { const px = ax + (bx - ax) * (i / n) - nx * OFF / 2, pz = az + (bz - az) * (i / n) - nz * OFF / 2; P.push(part(new THREE.BoxGeometry(0.08, 0.08, OFF + 0.1), DARK, M4(px, y0 + ly - 0.08, pz, 0, ry + Math.PI / 2))); }
      P.push(part(new THREE.BoxGeometry(L, 0.05, OFF - 0.08), BOARD, M4(mx - nx * OFF / 2, y0 + ly - 0.015, mz - nz * OFF / 2, 0, ry)));
    }
    // one brace across the run's face, corner to corner of its first two lifts
    const bl = Math.hypot(L, LIFTS[1] - 0.3), tilt = Math.atan2(LIFTS[1] - 0.3, L);
    P.push(part(new THREE.BoxGeometry(bl, 0.07, 0.07), DARK, M4(mx + nx * 0.06, y0 + (LIFTS[1] + 0.3) / 2, mz + nz * 0.06, 0, ry, tilt)));
  };
  const xF = cx + 1.9, zF = z1 + OFF, xE = x1 + OFF, zB = z0 - OFF, xB = cx - 2.0;
  run(xF, zF, xE, zF, 0, 1, LIFTS);          // the front, from the right window to the corner
  run(xE, zF, xE, zB, 1, 0, LIFTS);          // the east side
  run(xE, zB, xB, zB, 0, -1, [LIFTS[1]]);    // the back (its top lift only)
  // a ladder up the east side to the first lift
  { const lx = xE + 0.35, lz = cz + 1.2, g = gy(lx, lz), h = y0 + LIFTS[0] + 0.9 - g;
    for (const s of [-0.22, 0.22]) P.push(part(new THREE.BoxGeometry(0.06, h, 0.06), DARK, M4(lx, g + h / 2, lz + s, 0, 0, 0.12)));
    for (let k = 1; k * 0.32 < h - 0.2; k++) P.push(part(new THREE.BoxGeometry(0.05, 0.04, 0.44), WOOD, M4(lx - (k * 0.32 - h / 2) * Math.sin(0.12), g + k * 0.32, lz))); }
  return merge(P);
}
export function buildIslandScaffold(R, game) {
  if (!CH1718 || !P68S2 || !R?.group || !R.H) return null;
  const ox = R.center.x, oz = R.center.z, gy = (x, z) => R.H(x + ox, z + oz);
  const mesh = new THREE.Mesh(scaffoldGeometry(gy), VC());
  mesh.name = 'embassy17scaffold';
  mesh.castShadow = true; mesh.receiveShadow = false;
  mesh.matrixAutoUpdate = false; mesh.updateMatrix();
  R.group.add(mesh);
  const show = () => { const f = game.flags || {}; return !(f.c17_arrived || (f.c17_letter && String(game.room?.id || '').startsWith('p68'))); };
  mesh.visible = show();
  R.updaters.push(() => { mesh.visible = show(); });
  return mesh;
}
