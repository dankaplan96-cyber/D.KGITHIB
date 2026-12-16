// ROOMS-161 (ORDER-161 step 2, REF-160 §2): the Temple of Bù at LBA2's size. Five rooms, each a floor of 0.867 m cells
// with a height per cell (temple161plan.js: our reading of our own diagrams of LBA2's plans, captures/ref-160/plan_N.png),
// built here in our own art: the temple's slate, its sandstone caps, its pink-arch friezes, its urns and lamps (temple.js,
// bu70.js). Nothing of LBA2's bricks, meshes, pictures, sounds or words.
//   buhall    S10, the upper temple (55.5 × 55.5 m): the way in from Temple-Park in the north (3.9 m up, as LBA2's); the
//             entrance hall with Odo's ticket window and the Project's core racks (BU-70's things, moved out to the bigger
//             plan); the tour ride's trench with its rails, forks and switches; the inner halls; the stair down to S11
//             (BU-70's stair "that always ended in rock", cleared once chapter 4 is behind us); the ridge's way in (BU-70's
//             door by the dig) kept, in the west wall; the well's shaft comes down into the entrance hall's sunken floor
//   butemple  S11, downstairs: the Project's cut from the dig in the great hall's north wall (dig.js 'bu-out'), the
//             Twinsun relief on that wall (dig.js carving, Ilka and Dallan), the mites; the ball traps' floor in the east;
//             the snakes' court and the altar in the south-east with the stair down to the maze (bumaze); the stair up to
//             S10 in the south-west (BU-70's); the steel doors on to S12 (shut until the temple was opened: c4_seals3)
//   bu_ship   S12, the ship hall: the Esmers' old transport on its pad (in: bu_craft), the stepped bridge from the upper
//             floor, crates and barrels; the steel doors up to S11; the water way west to the Hacienda's cistern (S32), a grille across it (ORDER-162: shut for now)
//   bu_craft  S114, the craft inside: consoles, seats, a suit, the crystal door; out by its stairs
//   bu_well   S127, under Temple-Park's well: a square shaft, a pit in the middle: the pit drops into S10 (LBA2's only
//             way out); our rope back up to the park as well
// The walls on the camera's side are cut round his sight line (lba1room.js cutPatch: the cells near the line from his
// body to the camera, a screen-door dither), as LBA1's and LBA2's interiors do.
//
// CONTRACT (as temple.js's and bu70.js's: dig.js, story/bu70.js, desertlife.js, lba1places.js read these)
//   buildTemple161(scene, physics) → { buhall, butemple, bu_ship, bu_craft, bu_well };  buildTemple161Side → the last three
//   buhall: R.down {open, x, z, setOpen}, R.entries {butemple, bu_well, park}, R.reads (bu_map, bu_chalk, bu_stair,
//           bu_table + ours), R.npcSpots {odo, vera}, R.table, exits 'bu70-out' (the ridge), 'bu161-park', room butemple
//   butemple: R.carving, R.npcSpots {ilka, dallan}, R.mites, R.searches relief, exit 'bu-out', rooms bumaze, buhall,
//           bu_ship; R.up {setOpen}, R.steel {setOpen}
//   bu_ship: R.steel {setOpen}; rooms butemple, bu_craft.   bu_well: exit 'bu161-well', room buhall (the pit)
//   every room: R.reads [{id, x, z, r, y}] (story/bu70.js offers them), R.saneSpot (an old save in a wall: the nearest
//   floor he can walk from the room's door), R.bounds
import * as THREE from 'three';
import { RoomBuilder, glowSprite } from './interiors.js';
import { MAT, rbox, plane, cyl, sphere, torus, lathe, canvasTex, cargoCrate, barrel, chest } from './props.js';
import { cutPatch } from './lba1room.js';
import { planGrid, reach, CELL, LAYER, T161_AT, T161_GRID } from './temple161plan.js';
import { friezeTex, reliefTex } from './temple.js';
import { paintRoomBoard, lathe2 } from './bu70.js';
import './text/temple161.js';

const WALL_UP = 2.7, YBOT = -1.5, STUB = 0.45;

// the foreground cut (as LBA2's interiors; the coordinator's note, 16.12): everything of the room's own stone between
// him and the camera — on the camera's side of him, in a wedge widening toward the camera — is cut level STUB over his
// feet, walls, raised floors, pillars and doorways alike, so the halls in front of him read as a plan of floor paths.
// The cut section is capped: the solids draw both faces, and a back face (seen only where the front was cut away) is
// painted the flat colour of cut stone. A screen-door dither at the wedge's edges. After lba1room.js's sight cut (its
// uniforms uCutE: his chest, uCutC: the camera; its lba1Bayer); uLow = (on, half-width at him, widening a metre out, -)
const LOW_FRAG = `uniform vec4 uLow;
float t161Low() {
  if (uLow.x < 0.5) return 0.0;
  vec2 V = uCutC.xz - uCutE.xz; float L = length(V); if (L < 0.01) return 0.0; V /= L;
  vec2 d = vCutW.xz - uCutE.xz; float t = dot(d, V), r = abs(d.x * V.y - d.y * V.x), R = uLow.y + uLow.z * max(t, 0.0);
  return smoothstep(-0.2, 0.7, t) * (1.0 - smoothstep(R, R + 2.5, r)) * step(uCutE.y - 1.0 + ${STUB.toFixed(2)}, vCutW.y);
}
`;
const LOW_APPLY = '\n{ if (t161Low() > lba1Bayer(gl_FragCoord.xy + 2.0)) discard; }';
const LOW_CAP = '\nif (!gl_FrontFacing) gl_FragColor = vec4(0.05, 0.042, 0.036, 1.0);';
// the cells in greedy rectangles of one key (null: none)
function rects(NI, NJ, key) {
  const used = new Uint8Array(NI * NJ), out = [];
  for (let j = 0; j < NJ; j++) for (let i = 0; i < NI; i++) {
    if (used[j * NI + i]) continue;
    const kk = key(i, j); if (kk == null) continue;
    let w = 1; while (i + w < NI && !used[j * NI + i + w] && key(i + w, j) === kk) w++;
    let h = 1;
    grow: while (j + h < NJ) { for (let a = 0; a < w; a++) if (used[(j + h) * NI + i + a] || key(i + a, j + h) !== kk) break grow; h++; }
    for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) used[(j + b) * NI + i + a] = 1;
    out.push({ i, j, w, h, k: kk });
  }
  return out;
}

// ---------------------------------------------------------------- the pieces (a Kit at the piece's foot)
const pillarGeo = (h) => lathe([[0.001, 0], [0.72, 0], [0.6, 0.4], [0.5, 2.2], [0.56, h - 0.9], [0.74, h - 0.45], [0.74, h], [0.001, h]], 10);
const urnM = () => MAT.flat('#d8d0c4', 0.6);
function brazier(k) {
  const iron = MAT.iron();
  for (let n = 0; n < 3; n++) { const a = n * 2.094; k.add(cyl(0.03, 0.03, 1.0, 5), iron, Math.sin(a) * 0.2, 0.48, Math.cos(a) * 0.2, 0, { rx: Math.cos(a) * 0.25, rz: -Math.sin(a) * 0.25 }); }
  k.add(lathe([[0.001, 0.86], [0.3, 0.9], [0.4, 1.12], [0.36, 1.14], [0.001, 1.0]], 12), MAT.iron(), 0, 0, 0);
  k.add(sphere(0.26, 8, 5), MAT.glow('#ffb860', '#ff7a20', 2.2), 0, 1.06, 0, 0, { sy: 0.45 });
}
function mushroom(k, s = 1) {
  k.add(cyl(0.2 * s, 0.3 * s, 1.2 * s, 10), MAT.stone('sand', 1), 0, 0.6 * s, 0);
  k.add(lathe([[0.001, 1.95 * s], [0.5 * s, 1.85 * s], [0.78 * s, 1.5 * s], [0.74 * s, 1.36 * s], [0.25 * s, 1.24 * s], [0.001, 1.2 * s]], 14), MAT.flat('#b8604e', 0.7), 0, 0, 0);
  for (let n = 0; n < 5; n++) { const a = n * 1.26 + 0.3; k.add(sphere(0.09 * s, 6, 4), MAT.flat('#f0dcc0', 0.7), Math.sin(a) * 0.52 * s, 1.68 * s, Math.cos(a) * 0.52 * s); }
  // a face carved in the stalk, toward the camera
  for (const x of [-0.08, 0.08]) k.add(sphere(0.035 * s, 5, 4), MAT.flat('#3a2a26'), x * s, 0.95 * s, 0.26 * s);
}
function spikes(k) {
  k.add(rbox(0.82, 0.06, 0.82, 0.02), MAT.iron(), 0, 0.03, 0);
  for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) k.add(cyl(0.001, 0.045, 0.12, 5), MAT.steel(), a * 0.24, 0.11, b * 0.24);
}
function lever(k) {   // a ride switch: a post, its lever, a red arrow board
  k.add(cyl(0.06, 0.07, 1.1, 6), MAT.iron(), 0, 0.55, 0);
  k.add(cyl(0.025, 0.025, 0.7, 5), MAT.steel(), 0.12, 1.15, 0, 0, { rz: -0.6 });
  k.add(sphere(0.06, 6, 4), MAT.flat('#c83a2a', 0.6), 0.33, 1.44, 0);
  k.add(rbox(0.5, 0.18, 0.04, 0.02), MAT.flat('#c83a2a', 0.6), 0, 0.85, 0.07);
  k.add(cyl(0.001, 0.14, 0.18, 3), MAT.flat('#c83a2a', 0.6), 0.32, 0.85, 0.07, 0, { rz: -Math.PI / 2 });
}
function cart(k) {
  const iron = MAT.iron();
  k.add(rbox(0.95, 0.65, 1.4, 0.05), MAT.plates('#6a5a48', 1), 0, 0.62, 0);
  k.add(rbox(0.85, 0.08, 1.3, 0.02), MAT.flat('#2a2422'), 0, 0.96, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.add(cyl(0.16, 0.16, 0.08, 12), iron, sx * 0.44, 0.18, sz * 0.45, 0, { rz: Math.PI / 2 });
  for (const s of [-1, 1]) k.add(rbox(0.7, 0.05, 0.05, 0.01), MAT.flat('#c8a050', 0.5), 0, 1.0, s * 0.68);   // (the tour seats' rail, brass once)
}
function statue(k) {   // the hero of the old tours: a figure in a robe, a ball held up (our own: no face, no hair)
  const st = MAT.stone('sand', 1);
  k.add(rbox(1.3, 0.7, 1.3, 0.05), MAT.stone('grey', 1), 0, 0.35, 0);
  k.add(lathe([[0.001, 0.7], [0.5, 0.7], [0.42, 1.4], [0.3, 2.2], [0.24, 2.4], [0.001, 2.45]], 12), st, 0, 0, 0);
  k.add(sphere(0.22, 10, 8), st, 0, 2.62, 0);
  k.add(cyl(0.07, 0.08, 0.8, 6), st, 0.28, 2.6, 0, 0, { rz: -0.35 });
  k.add(sphere(0.16, 10, 8), MAT.glow('#9fd8ff', '#40a0ff', 1.4), 0.45, 3.05, 0);
}
function basin(k) {   // spring water in a round stone basin, a spout
  k.add(torus(0.62, 0.14, 6, 20), MAT.stone('grey', 1), 0, 0.5, 0, 0, { rx: Math.PI / 2 });
  k.add(cyl(0.68, 0.72, 0.5, 18), MAT.stone('grey', 1), 0, 0.25, 0);
  k.add(cyl(0.58, 0.58, 0.03, 18), MAT.flat('#3a8a9a', 0.08), 0, 0.5, 0);
}
function snake(k) {   // a carved snake, coiled, its head up
  const m = MAT.flat('#5a7a4a', 0.75);
  for (let n = 0; n < 3; n++) k.add(torus(0.42 - n * 0.1, 0.09, 6, 16), m, 0, 0.1 + n * 0.16, 0, 0, { rx: Math.PI / 2 });
  k.add(cyl(0.07, 0.09, 0.6, 6), m, 0.1, 0.75, 0, 0, { rz: -0.3 });
  k.add(sphere(0.14, 8, 6), m, 0.2, 1.05, 0.04, 0, { sx: 1.3, sy: 0.8 });
  for (const z of [-0.06, 0.12]) k.add(sphere(0.025, 5, 4), MAT.flat('#e8c860', 0.4), 0.33, 1.08, z);
}
function penguin(k) {   // the altar's little brass bird, a wind-up key in its back (our own toy)
  const b = MAT.brass();
  k.add(sphere(0.22, 10, 8), b, 0, 0.3, 0, 0, { sy: 1.4 });
  k.add(sphere(0.14, 10, 8), b, 0, 0.66, 0);
  k.add(cyl(0.001, 0.05, 0.14, 6), MAT.flat('#e8a030', 0.5), 0, 0.64, 0.16, 0, { rx: Math.PI / 2 });
  k.add(torus(0.06, 0.015, 4, 10), MAT.steel(), 0, 0.4, -0.26);
}
const crystalM = () => MAT.glow('#bff4ff', '#58c8ff', 1.2);

// ---------------------------------------------------------------- a room from its grid
function gridRoom(B, room, o = {}) {
  const G = planGrid(T161_GRID[room]), { H, NI, NJ, wall } = G, R = B.room, k = B.k, physics = B.physics;
  const X = (i) => (i - NI / 2) * CELL, Z = (j) => (j - NJ / 2) * CELL;
  const v = (i, j) => (i < 0 || j < 0 || i >= NI || j >= NJ ? -1 : H[j][i]);
  const isW = (i, j) => { const h = v(i, j); return h >= 0 && wall(h, i, j); };
  const isF = (i, j) => { const h = v(i, j); return h >= 0 && !wall(h, i, j); };
  const Y = (i, j) => Math.max(0, v(Math.floor(i), Math.floor(j))) * LAYER;
  const W = (i, j) => ({ x: B.cx + X(i), z: B.cz + Z(j) });
  // the sight cut's uniforms, the room's own; its materials cloned from the shared ones
  const U = { uCutE: { value: new THREE.Vector3() }, uCutC: { value: new THREE.Vector3() }, uCutP: { value: new THREE.Vector4(0, 2.2, 3.2, -0.6) },
    uCutO: { value: new THREE.Vector3(B.cx + X(0), 0, B.cz + Z(0)) }, uCutS: { value: new THREE.Vector2(CELL, LAYER) }, uCutRooms: { value: new Float32Array(24) },
    uLow: { value: new THREE.Vector4(o.low === false ? 0 : 1, o.lowR ?? 2.6, o.lowW ?? 0.5, 0) } };
  R.lowU = U.uLow;   // (the foreground cut's switch: tests and pictures may turn it off)
  const cutM = (m) => { const c = m.clone(); delete c.userData.vcKey; cutPatch(c, U, { dither: true }); c.userData.cutK.value = 1; return c; };
  // (the foreground cut on top of the sight cut: the parts of walls, pillars and doorways over their stubs)
  const lowM = (m) => { const c = cutM(m), prev = c.onBeforeCompile, prevKey = c.customProgramCacheKey;
    c.side = THREE.DoubleSide; c.shadowSide = THREE.FrontSide;
    c.onBeforeCompile = (sh, r) => { prev.call(c, sh, r); sh.uniforms.uLow = U.uLow; sh.fragmentShader = sh.fragmentShader.replace('void main', LOW_FRAG + 'void main').replace('#include <alphatest_fragment>', '#include <alphatest_fragment>' + LOW_APPLY).replace('#include <dithering_fragment>', '#include <dithering_fragment>' + LOW_CAP); };
    c.customProgramCacheKey = () => 't161low|' + prevKey.call(c); return c; };
  const plainM = (m) => { const c = m.clone(); delete c.userData.vcKey; return c; };
  const ft = friezeTex(); ft.wrapS = THREE.RepeatWrapping;
  const M = { floor: lowM(o.floor || MAT.stone('grey', 3)), wall: lowM(o.wall || MAT.stone('slate', 2)), cap: lowM(o.cap || MAT.stone('sand', 1)),
    trim: cutM(o.trim || MAT.rubble('slate')), frieze: lowM(MAT.map(ft, 0.9)), dark: lowM(MAT.flat('#07060a', 0.95)), post: lowM(o.post || MAT.stone('sand', 1)),
    capLo: plainM(o.cap || MAT.stone('sand', 1)), pillar: lowM(MAT.rubble('slate')) };
  // floors: a column per rectangle of one height, down into the dark; a brick each to stand on
  for (const r of rects(NI, NJ, (i, j) => (isF(i, j) ? H[j][i] : null))) {
    const top = r.k * LAYER, w = r.w * CELL, d = r.h * CELL, cx = X(r.i + r.w / 2), cz = Z(r.j + r.h / 2);
    k.add(new THREE.BoxGeometry(w, top - YBOT, d), M.floor, cx, (top + YBOT) / 2, cz);
    B.col(cx, cz, w / 2 + 0.06, d / 2 + 0.06, top, { seeThrough: true });
  }
  // walls: drawn up to WALL_UP over the highest floor within two cells (the rest is dark over them); solid to their top
  const capOf = new Float32Array(NI * NJ).fill(-1);
  for (let j = 0; j < NJ; j++) for (let i = 0; i < NI; i++) {
    if (!isW(i, j)) continue;
    let m = -1; for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) if (isF(i + a, j + b)) m = Math.max(m, H[j + b][i + a] * LAYER);
    capOf[j * NI + i] = m < 0 ? -1 : Math.min(H[j][i] * LAYER, m + WALL_UP);
  }
  const cap = (i, j) => capOf[j * NI + i];
  for (const r of rects(NI, NJ, (i, j) => (isW(i, j) && cap(i, j) >= 0 ? cap(i, j).toFixed(2) : null))) {
    const top = +r.k, w = r.w * CELL, d = r.h * CELL, cx = X(r.i + r.w / 2), cz = Z(r.j + r.h / 2);
    k.add(new THREE.BoxGeometry(w, top - YBOT, d), M.wall, cx, (top + YBOT) / 2, cz);
    k.add(new THREE.BoxGeometry(w + 0.03, 0.1, d + 0.03), M.cap, cx, top - 0.04, cz);
  }
  for (const r of rects(NI, NJ, (i, j) => (isW(i, j) ? H[j][i] : null))) B.col(X(r.i + r.w / 2), Z(r.j + r.h / 2), r.w * CELL / 2, r.h * CELL / 2, r.k * LAYER, { noStand: true, seeThrough: true });
  // the dark between the halls: solid, never walked into; a black floor far under it all
  for (const r of rects(NI, NJ, (i, j) => (v(i, j) < 0 ? 1 : null))) B.col(X(r.i + r.w / 2), Z(r.j + r.h / 2), r.w * CELL / 2, r.h * CELL / 2, 40, { noStand: true, seeThrough: true, noBall: true });
  const SX = NI * CELL / 2, SZ = NJ * CELL / 2;
  for (const [x, z, hw, hd] of [[0, -SZ - 1, SX + 2, 1], [0, SZ + 1, SX + 2, 1], [-SX - 1, 0, 1, SZ + 2], [SX + 1, 0, 1, SZ + 2]]) B.col(x, z, hw, hd, 40, { noStand: true, seeThrough: true, noBall: true });
  k.add(new THREE.PlaneGeometry(NI * CELL + 30, NJ * CELL + 30), MAT.flat('#050407', 1), 0, YBOT - 0.02, 0, 0, { rx: -Math.PI / 2 });
  // the faces the camera sees (+x, +z): the friezes' band of arches and a rough dado over the floor beside them
  const band = (L, x, y, z, ry) => {
    if (L < 2.0) return;
    const g = new THREE.PlaneGeometry(L, 0.9), uv = g.attributes.uv; for (let n = 0; n < uv.count; n++) uv.setX(n, uv.getX(n) * L / 3.6); g.userData.keepUV = true;
    k.add(g, M.frieze, x, y + 1.95, z, ry);
    k.add(new THREE.BoxGeometry(L + 0.3, 0.55, 0.06), M.trim, x, y + 0.27, z, ry);
  };
  for (const [face, A, Bn] of [['s', NJ, NI], ['e', NI, NJ]]) {
    for (let a = 0; a < A; a++) {
      let run = null;
      for (let b = 0; b <= Bn; b++) {
        const [i, j, fi, fj] = face === 's' ? [b, a, b, a + 1] : [a, b, a + 1, b];
        const ok = b < Bn && isW(i, j) && isF(fi, fj) && cap(i, j) >= H[fj][fi] * LAYER + 2.3, fv = ok ? H[fj][fi] : null;
        if (run && fv !== run.v) {
          const L = (b - run.b0) * CELL - 0.3, m = (run.b0 + b) / 2, y = run.v * LAYER;
          if (face === 's') band(L, X(m), y, Z(a + 1) + 0.035, 0); else band(L, X(a + 1) + 0.035, y, Z(m), Math.PI / 2);
          run = null;
        }
        if (ok && !run) run = { b0: b, v: fv };
      }
    }
  }
  R.bounds = [{ x0: B.cx - SX, x1: B.cx + SX, z0: B.cz - SZ, z1: B.cz + SZ }];
  R.surface = 'stone'; R.music = 'cave'; R.cave = true; R.reads = [];

  // ---- the helpers the rooms dress with
  const busy = new Uint8Array(NI * NJ);
  const reserve = (i, j, r = 1) => { for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) { const x = Math.floor(i) + a, z = Math.floor(j) + b; if (x >= 0 && z >= 0 && x < NI && z < NJ) busy[z * NI + x] = 1; } };
  const lamps = [];
  let steleMat = null; const steleM = () => (steleMat ??= MAT.map(reliefTex(), 0.9));
  const T = {
    G, X, Z, Y, W, M, U, isF, isW, v, reserve, lamps,
    at: (i, j, ry, fn, y) => k.at(X(i), y ?? Y(i, j), Z(j), ry || 0, () => fn(k)),
    put(i, j, ry, fn, r, top, y) { const yy = y ?? Y(i, j); k.at(X(i), yy, Z(j), ry || 0, () => fn(k)); if (r) B.ccol(X(i), Z(j), r, yy + top, { noStand: true }); reserve(i, j, 0); },
    box(i, j, hw, hd, top, ry = 0, y) { return B.col(X(i), Z(j), hw, hd, (y ?? Y(i, j)) + top, { noStand: true, rot: ry }); },
    exit(i, j, r, e) { const x = { ...W(i, j), r, y: Y(i, j), ...e }; R.exits.push(x); reserve(i, j, 1); return x; },
    spot(i, j, a) { reserve(i, j, 1); return { ...W(i, j), a }; },
    read(id, i, j, r = 1.1) { R.reads.push({ id, ...W(i, j), r, y: Y(i, j) }); },
    brazier(i, j) { T.put(i, j, 0, brazier, 0.36, 1.15); const s = glowSprite('#ffb060', 1.3, 0.6); s.position.set(X(i), Y(i, j) + 1.2, Z(j)); B.group.add(s); lamps.push({ x: X(i), y: Y(i, j) + 2.2, z: Z(j), c: '#ffb070' }); },
    lamp(i, j, c = '#9fc8ff', y) { lamps.push({ x: X(i), y: (y ?? Y(i, j)) + 2.6, z: Z(j), c }); },
    // a doorway: two posts and a lintel round a dark opening; its face toward +z turned by ry, standing at (i, j)
    portal(i, j, ry, w = 2.4, h = 3.0, y) {
      const yy = y ?? Y(i, j);
      k.at(X(i), yy, Z(j), ry, () => {
        for (const s of [-1, 1]) k.add(rbox(0.5, h + 0.2, 0.6, 0.05), M.post, s * (w / 2 + 0.25), (h + 0.2) / 2, 0);
        k.add(rbox(w + 1.2, 0.5, 0.7, 0.06), M.post, 0, h + 0.4, 0);
        k.add(plane(w, h), M.dark, 0, h / 2, -0.25);
        k.add(rbox(w, 0.06, 0.6, 0.02), M.capLo, 0, 0.03, 0);
      });
    },
    // rubble across a way (shut until the story opens it): a group to hide, a brick to switch off
    plug(i, j, hw, hd, y) {
      const g = new THREE.Group(); B.group.add(g); const yy = y ?? Y(i, j); g.position.set(X(i), yy, Z(j));
      const rough = MAT.rubble('slate');
      for (let n = 0; n < 7; n++) { const m = new THREE.Mesh(rbox(0.5 + (n % 3) * 0.14, 0.35 + (n % 2) * 0.22, 0.5, 0.08), rough); m.position.set(((n % 3) - 1) * hw * 0.6, 0.2 + Math.floor(n / 3) * 0.3, ((n % 2) - 0.5) * hd); m.rotation.y = n * 0.7; m.castShadow = m.receiveShadow = true; g.add(m); }
      for (let n = 0; n < 3; n++) { const m = new THREE.Mesh(rbox(hw * 2, 0.06, 0.3, 0.01), MAT.planks('honey')); m.position.set(0, 0.62, (n - 1) * hd * 0.6); m.rotation.y = 0.08 * (n - 1); g.add(m); }
      const c = B.col(X(i), Z(j), hw, hd, yy + 1.0, { noStand: true });
      return { g, c, set(shut) { g.visible = !!shut; c.enabled = !!shut; } };
    },
    // the steel doors: two iron leaves across a way, shut until the story opens them
    steel(i, j, ry, w = 2.6, h = 2.8) {
      const g = new THREE.Group(); B.group.add(g); const yy = Y(i, j); g.position.set(X(i), yy, Z(j)); g.rotation.y = ry;
      const pm = MAT.plates('#5a5c64', 1);
      for (const s of [-1, 1]) { const m = new THREE.Mesh(rbox(w / 2 - 0.02, h, 0.16, 0.03), pm); m.position.set(s * w / 4, h / 2, 0); m.castShadow = m.receiveShadow = true; g.add(m); }
      const bar = new THREE.Mesh(rbox(w * 0.8, 0.14, 0.08, 0.02), MAT.flat('#c83a2a', 0.6)); bar.position.set(0, h * 0.55, 0.12); g.add(bar);
      k.at(X(i), yy, Z(j), ry, () => { for (const s of [-1, 1]) k.add(rbox(0.36, h + 0.3, 0.5, 0.04), MAT.iron(), s * (w / 2 + 0.18), (h + 0.3) / 2, 0); k.add(rbox(w + 0.7, 0.3, 0.5, 0.04), MAT.iron(), 0, h + 0.3, 0); });
      const c = B.col(X(i), Z(j), Math.abs(Math.cos(ry)) * w / 2 + 0.1, Math.abs(Math.sin(ry)) * w / 2 + 0.1, yy + h, { noStand: true });
      return { g, c, open: false, setOpen(b) { this.open = !!b; g.visible = !b; c.enabled = !b; } };
    },
    rails(cells, cartAt = -1) {   // rails on sleepers along a list of cells [[i, j], …] (each a step of one cell)
      const iron = T.railM || MAT.iron(), sl = MAT.wood('dark');
      for (let n = 0; n < cells.length; n++) {
        const [i, j] = cells[n], [pi, pj] = cells[Math.max(0, n - 1)], [ni, nj] = cells[Math.min(cells.length - 1, n + 1)];
        const along = Math.abs(ni - pi) >= Math.abs(nj - pj), y = Y(i + 0.5, j + 0.5), x = X(i + 0.5), z = Z(j + 0.5);
        for (const s of [-1, 1]) k.add(rbox(along ? CELL + 0.02 : 0.07, 0.07, along ? 0.07 : CELL + 0.02, 0.01), iron, x + (along ? 0 : s * 0.42), y + 0.06, z + (along ? s * 0.42 : 0));
        k.add(rbox(along ? 0.18 : 1.15, 0.05, along ? 1.15 : 0.18, 0.01), sl, x, y + 0.025, z);
      }
      if (cartAt >= 0) { const [i, j] = cells[cartAt], [ni, nj] = cells[Math.min(cells.length - 1, cartAt + 1)]; const a = Math.abs(ni - i) > Math.abs(nj - j) ? Math.PI / 2 : 0; T.at(i + 0.5, j + 0.5, a, cart); B.col(X(i + 0.5), Z(j + 0.5), 0.55, 0.75, Y(i + 0.5, j + 0.5) + 1.0, { rot: a, noStand: true }); reserve(i + 0.5, j + 0.5, 1); }
    },
    // fill the open floor: on a lattice, where a 5 × 5 of cells is flat, free and clear of the doors: pillars, the
    // mushroom figures, urns; braziers along the walls
    dress({ step = 7, kinds = ['pillar', 'mush', 'urn'], wallEvery = 9, off = 3, pillarH = 6.0 } = {}) {
      const flat = (i, j, r) => { const h = v(i, j); for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) { if (v(i + a, j + b) !== h || isW(i + a, j + b) || busy[(j + b) * NI + i + a]) return false; } return true; };
      let n = 0;
      for (let j = off, row = 0; j < NJ - 2; j += step, row++) for (let i = off + (row % 2 ? Math.floor(step / 2) : 0); i < NI - 2; i += step) {
        if (!isF(i, j) || !flat(i, j, 2)) continue;
        const kind = kinds[n++ % kinds.length], x = i + 0.5, z = j + 0.5;
        if (kind === 'pillar') { const h = Math.min(pillarH, Math.max(3.2, (o.pillarTop ?? 99) - Y(x, z))); T.put(x, z, 0, (kk) => { kk.add(pillarGeo(h), M.pillar, 0, 0, 0); }, 0.7, h); }
        else if (kind === 'mush') T.put(x, z, (n * 1.7) % 6.28, (kk) => mushroom(kk, 0.9 + (n % 3) * 0.12), 0.45, 1.9);
        else if (kind === 'urn') { T.put(x - 0.3, z, 0, (kk) => kk.add(lathe2(), urnM(), 0, 0, 0), 0.36, 1.5); T.put(x + 0.45, z + 0.35, 0, (kk) => kk.add(lathe2(), urnM(), 0, 0, 0, 0, { sx: 0.8, sy: 0.8, sz: 0.8 }), 0.3, 1.2); }
        else if (kind === 'brazier') T.brazier(x, z);
        // (16.12, the coordinator: the halls were bare: the temple's own things on the lattice as well)
        else if (kind === 'statue') { T.put(x, z, -Math.PI / 4, statue, 0.7, 2.6); T.lamp(x, z, '#cfe6ff'); }
        else if (kind === 'stele') { T.put(x, z, (n % 2) * Math.PI / 2, (kk) => { kk.add(rbox(1.7, 2.3, 0.4, 0.05), MAT.stone('sand', 1), 0, 1.15, 0); for (const s of [1, -1]) kk.add(plane(1.4, 1.1), steleM(), 0, 1.3, s * 0.205, s > 0 ? 0 : Math.PI); kk.add(rbox(2.0, 0.25, 0.6, 0.04), MAT.stone('grey', 1), 0, 0.12, 0); }, 0.9, 2.3); }
        else if (kind === 'spikes') { T.trap(x, z, n); T.at(x + 1.4, z - 1.0, 0, lever); B.col(X(x + 1.4), Z(z - 1.0), 0.12, 0.12, Y(x, z) + 1.3, { noStand: true }); }
        else if (kind === 'brazpair') { T.brazier(x - 0.9, z); T.brazier(x + 0.9, z); }
        reserve(i, j, 2);
      }
      // braziers on the floor along the walls the camera faces away from (north and west faces: never in front of him)
      let m = 0;
      for (let j = 1; j < NJ - 1; j++) for (let i = 1; i < NI - 1; i++) {
        if (!isF(i, j) || busy[j * NI + i]) continue;
        const wn = isW(i, j - 1), ww = isW(i - 1, j); if (!wn && !ww) continue;
        const h = v(i, j), [dx, dz] = wn ? [0, 1] : [1, 0];
        if (v(i + dx, j + dz) !== h || v(i + 2 * dx, j + 2 * dz) !== h || v(i + dz, j + dx) !== h || v(i - dz, j - dx) !== h) continue;
        if ((m++ % wallEvery) !== 0) continue;
        T.brazier(i + 0.5 - dx * 0.1, j + 0.5 - dz * 0.1); reserve(i, j, 3);
      }
    },
  };
  // ---- twelve years later (the owner's note, 16.12; docs/TWELVE_YEARS.md, story/bu70.js): after LBA2 the temple was a
  // tour site (Odo's tours, the ride, ropes along its drops, arrows), then shut; now the Project digs it from below and
  // keeps its cores up here. Our own art only.
  const SIGNS = new Map();
  const signM = (text, bg = '#e8dcc0', ink = '#3a2a1e') => SIGNS.get(text + bg) ?? (SIGNS.set(text + bg, MAT.map(canvasTex(256, 96, (x, w, h) => {
    x.fillStyle = bg; x.fillRect(0, 0, w, h); x.strokeStyle = ink; x.lineWidth = 6; x.strokeRect(5, 5, w - 10, h - 10);
    x.fillStyle = ink; let fs = 36; do { x.font = `bold ${fs}px sans-serif`; fs -= 2; } while (x.measureText(text).width > w - 28 && fs > 14); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, w / 2, h / 2 + 2);
  }), 0.85)), SIGNS.get(text + bg));
  const rust = MAT.flat('#6e4a32', 0.85), ropeM = MAT.flat('#a83a2a', 0.75), flagM = MAT.flat('#e8762a', 0.6), dustM = MAT.map(canvasTex(128, 128, (x, w, h) => { const g = x.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2); g.addColorStop(0, 'rgba(176,164,140,0.55)'); g.addColorStop(1, 'rgba(176,164,140,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); for (let n = 0; n < 60; n++) { x.fillStyle = 'rgba(120,110,96,0.35)'; x.fillRect((n * 37) % w, (n * 53) % h, 2, 2); } }), 1, { transparent: true, depthWrite: false });
  Object.assign(T, {
    rust,
    // the nearest cell to (i, j), within rad, that he can walk to, flat and free r cells round, clear of the doors
    find(i, j, rad = 4, r = 1) {
      const s = R.spawn, main = T._main ??= reach(G, Math.floor((s.x - B.cx) / CELL + NI / 2), Math.floor((s.z - B.cz) / CELL + NJ / 2));
      let best = null;
      for (let b = -rad; b <= rad; b++) for (let a = -rad; a <= rad; a++) {
        const x = Math.floor(i) + a, z = Math.floor(j) + b, h = v(x, z); if (h < 0 || isW(x, z) || !main[z * NI + x]) continue;
        let ok = true; for (let q = -r; q <= r && ok; q++) for (let p = -r; p <= r; p++) { if (v(x + p, z + q) !== h || isW(x + p, z + q) || busy[(z + q) * NI + x + p]) { ok = false; break; } }
        if (!ok || R.exits.some((e) => Math.hypot(e.x - X(x + 0.5), e.z - Z(z + 0.5)) < e.r + 2.2)) continue;
        const d = Math.hypot(a, b); if (!best || d < best[0]) best = [d, x + 0.5, z + 0.5];
      }
      return best && [best[1], best[2]];
    },
    // place fn at the nearest free cell to (i, j) (or skip it): fn(i, j)
    near(i, j, fn, rad = 4, r = 1) { const p = T.find(i, j, rad, r); if (p) fn(p[0], p[1]); return p; },
    // a board on a post (its face toward +z turned by ry)
    sign(i, j, ry, text, bg, ink) { T.put(i, j, ry, (kk) => { kk.add(cyl(0.04, 0.05, 1.7, 6), MAT.wood('dark'), 0, 0.85, 0); kk.add(plane(1.0, 0.38), signM(text, bg, ink), 0, 1.55, 0.05); kk.add(rbox(1.06, 0.44, 0.04, 0.01), MAT.wood('dark'), 0, 1.55, 0.01); }, 0.12, 1.8); },
    // a spike plate of the old traps: marked in red and white since the tours, the near half boarded over (disarmed)
    trap(i, j, n = 0) {
      T.at(i, j, 0, spikes);
      T.at(i, j, 0, (kk) => { for (const [a, b, w, d] of [[0, -0.46, 1.0, 0.06], [0, 0.46, 1.0, 0.06], [-0.46, 0, 0.06, 1.0], [0.46, 0, 0.06, 1.0]]) kk.add(rbox(w, 0.03, d, 0.005), (Math.round((a + b) * 10) % 2) ? MAT.flat('#e8e0d0', 0.7) : MAT.flat('#c8302a', 0.7), a, 0.015, b); });
      if (n % 2 === 0) T.at(i, j, 0.1, (kk) => { for (let p = 0; p < 3; p++) kk.add(rbox(1.0, 0.05, 0.26, 0.01), MAT.planks('honey'), 0, 0.17, (p - 1) * 0.3); });
    },
    // a tripod work lamp of the Project's, its cable along the floor
    worklamp(i, j, ry = 0) { T.put(i, j, ry, (kk) => { for (let n = 0; n < 3; n++) { const a = n * 2.094; kk.add(cyl(0.02, 0.02, 1.7, 4), MAT.steel(), Math.sin(a) * 0.22, 0.8, Math.cos(a) * 0.22, 0, { rx: Math.cos(a) * 0.14, rz: -Math.sin(a) * 0.14 }); } kk.add(rbox(0.3, 0.22, 0.2, 0.03), MAT.flat('#d8b030', 0.6), 0, 1.68, 0.05); kk.add(plane(0.24, 0.16), MAT.glow('#fff2c8', '#ffd890', 2.4), 0, 1.68, 0.16); kk.add(rbox(0.04, 0.02, 1.6, 0.005), MAT.flat('#1a1a1a', 0.9), 0.1, 0.01, 0.9); }, 0.3, 1.8); lamps.push({ x: X(i), y: Y(i, j) + 2.0, z: Z(j), c: '#fff0d0' }); },
    // the Project's scaffold of poles and planks (a frame w × d, h tall)
    scaffold(i, j, ry, w = 2.4, d = 1.2, h = 3.0) {
      T.at(i, j, ry, (kk) => {
        for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) kk.add(cyl(0.05, 0.05, h, 6), MAT.wood('pale'), a * w / 2, h / 2, b * d / 2);
        for (const y of [h * 0.5, h]) { kk.add(rbox(w + 0.2, 0.06, d, 0.01), MAT.planks('honey'), 0, y, 0); for (const b of [-1, 1]) kk.add(cyl(0.035, 0.035, w, 5), MAT.wood('pale'), 0, y - 0.25, b * d / 2, 0, { rz: Math.PI / 2 }); }
        kk.add(cyl(0.03, 0.03, Math.hypot(w, h * 0.5), 5), MAT.wood('pale'), 0, h * 0.25, d / 2, 0, { rz: Math.atan2(w, h * 0.5) });
      });
      B.col(X(i), Z(j), (Math.abs(Math.cos(ry)) * w + Math.abs(Math.sin(ry)) * d) / 2 + 0.1, (Math.abs(Math.sin(ry)) * w + Math.abs(Math.cos(ry)) * d) / 2 + 0.1, Y(i, j) + h, { noStand: true }); reserve(i, j, 2);
    },
    crates(i, j, n = 3, tarp = false) {
      for (let s = 0; s < n; s++) T.at(i + (s % 2) * 1.1, j + Math.floor(s / 2) * 1.1, s * 0.15, (kk) => cargoCrate(kk, { w: 0.9, h: 0.8, d: 0.9, color: ['#8a6a3a', '#4a6e62', '#7a5a3a'][s % 3] }));
      if (tarp) T.at(i + 0.55, j + 0.55, 0.05, (kk) => { kk.add(rbox(2.1, 0.06, 2.1, 0.03), MAT.flat('#5a6a52', 0.95), 0, 0.86, 0); for (const s of [-1, 1]) kk.add(rbox(2.1, 0.7, 0.04, 0.02), MAT.flat('#5a6a52', 0.95), 0, 0.5, s * 1.04, 0, { rx: s * 0.12 }); });
      B.col(X(i + 0.55), Z(j + 0.55), 1.05, 1.05, Y(i, j) + 0.9, { noStand: true }); reserve(i + 0.5, j + 0.5, 2);
    },
    // the rest, read from the plan: ropes on brass posts along the drops beside the old tour paths; in the halls he
    // cannot walk (still choked), heaps of fallen stone; in others the Project's survey stakes and strings; dust where
    // nobody has walked (o.dust)
    years({ ropes = true, rubble = true, stakes = true, dust = 0 } = {}) {
      const s = R.spawn, main = reach(G, Math.floor((s.x - B.cx) / CELL + NI / 2), Math.floor((s.z - B.cz) / CELL + NJ / 2));
      const M2 = (i, j) => i >= 0 && j >= 0 && i < NI && j < NJ && main[j * NI + i];
      let n = 0;
      if (ropes) for (let j = 1; j < NJ - 1; j++) for (let i = 1; i < NI - 1; i++) {
        if (!M2(i, j) || busy[j * NI + i]) continue;
        for (const [a, b] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
          const h = v(i + a, j + b); if (!(h >= 0 && !isW(i + a, j + b) && H[j][i] - h >= 3)) continue;
          if (((i * 7 + j * 3) % 3) !== 0) continue;
          const x = X(i + 0.5 + a * 0.42), z = Z(j + 0.5 + b * 0.42), y = Y(i, j);
          k.add(cyl(0.035, 0.045, 0.95, 6), MAT.brass(), x, y + 0.47, z); k.add(sphere(0.06, 6, 4), MAT.brass(), x, y + 0.97, z);
          // (the rope to the next post along the edge, sagging)
          k.add(cyl(0.018, 0.018, CELL * 3, 4), ropeM, x + b * CELL * 1.5, y + 0.82, z + a * CELL * 1.5, 0, { rx: a ? Math.PI / 2 : 0, rz: b ? Math.PI / 2 : 0 });
          if (++n > 90) break;
        }
      }
      // the halls he cannot reach: by their pieces of floor, heaps or stakes
      const seen = new Uint8Array(NI * NJ); let c = 0;
      for (let j = 1; j < NJ - 1; j++) for (let i = 1; i < NI - 1; i++) {
        if (seen[j * NI + i] || !isF(i, j) || M2(i, j)) continue;
        const cells = [], q = [[i, j]]; seen[j * NI + i] = 1;
        while (q.length) { const [a, b] = q.pop(); cells.push([a, b]); for (const [da, db] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = a + da, z = b + db; if (x < 0 || z < 0 || x >= NI || z >= NJ || seen[z * NI + x] || !isF(x, z) || M2(x, z) || Math.abs(H[z][x] - H[b][a]) > 1) continue; seen[z * NI + x] = 1; q.push([x, z]); } }
        // (halls only: not the ledges along the wall tops)
        const xs = cells.map((p) => p[0]), zs = cells.map((p) => p[1]), bw = Math.max(...xs) - Math.min(...xs) + 1, bh = Math.max(...zs) - Math.min(...zs) + 1;
        if (cells.length < 12 || bw < 4 || bh < 4 || cells.length < bw * bh * 0.45) continue;
        c++;
        if (rubble && c % 2) for (let p = 0; p < cells.length; p += 4) {
          const [a, b] = cells[p], q = (a * 13 + b * 7) % 5, x = X(a + 0.5), z = Z(b + 0.5), y = Y(a, b);
          k.add(sphere(0.75 + q * 0.1, 9, 6), MAT.rubble('grey'), x, y, z, q, { sy: 0.5 });
          for (let s = 0; s < 3; s++) k.add(rbox(0.36 + s * 0.08, 0.22, 0.3, 0.05), MAT.stone('sand', 1), x + Math.sin(q + s * 2.1) * 0.6, y + 0.12 + (s === 0 ? 0.25 : 0), z + Math.cos(q + s * 2.1) * 0.6, q + s, { rx: 0.2 * (s - 1) });
        }
        else if (stakes) for (let p = 0; p < cells.length; p += 9) { const [a, b] = cells[p], x = X(a + 0.5), z = Z(b + 0.5), y = Y(a, b); k.add(cyl(0.025, 0.03, 0.9, 4), MAT.wood('pale'), x, y + 0.45, z); k.add(plane(0.22, 0.14), flagM, x + 0.11, y + 0.82, z); }
      }
      // dust and a few dropped things where nobody has walked for years
      if (dust) for (let j = 2; j < NJ - 2; j += 3) for (let i = 2 + (j % 2); i < NI - 2; i += 4) {
        if (!M2(i, j) || busy[j * NI + i] || ((i * 31 + j * 17) % 7) > dust) continue;
        k.add(plane(1.3 + (i % 3) * 0.3, 0.9 + (j % 2) * 0.4), dustM, X(i + 0.5), Y(i, j) + 0.012, Z(j + 0.5), (i * j) % 3, { rx: -Math.PI / 2 });
      }
    },
  });
  // the lights: a few lamps, each frame moved to the lamp spots nearest him (a big room lit where he is)
  const LN = o.lights ?? 6, lights = [];
  for (let n = 0; n < LN; n++) lights.push(B.light('#ffb070', o.li ?? 6, o.ld ?? 13, 0, -60, 0));
  let tl = 0;
  R.updaters.push((dt) => {
    const Gm = globalThis.game; if (!Gm?.hero || Gm.room !== R) return;
    const h = Gm.hero.pos, cam = Gm.camera;
    U.uCutE.value.set(h.x, h.y + 1.0, h.z); U.uCutP.value.x = h.y + 0.1;
    if (cam?.position) U.uCutC.value.copy(cam.position);
    if ((tl -= dt || 0.016) > 0) return;
    tl = 0.5;
    const lx = h.x - B.cx, lz = h.z - B.cz, ly = h.y;
    const near = lamps.map((p) => [Math.hypot(p.x - lx, p.z - lz) + Math.abs(p.y - ly) * 2, p]).sort((a, b) => a[0] - b[0]);
    lights.forEach((l, n) => { const p = near[n]?.[1]; if (p) { l.position.set(p.x, p.y, p.z); l.color.set(p.c); } });
  });
  // an old save in a wall, in the dark, or cut off from the door: the nearest cell he can walk to from the spawn, free
  T.finish = () => {
    const s = R.spawn, si = Math.floor((s.x - B.cx) / CELL + NI / 2), sj = Math.floor((s.z - B.cz) / CELL + NJ / 2), main = reach(G, si, sj);
    T.main = main;
    // (tests: the cells he can walk to, and whether a spot is free; tests/rooms161-temple.mjs)
    R.t161 = { NI, NJ, main, H: H.map((r) => r.slice()), cell: (a, b) => ({ ...W(a + 0.5, b + 0.5), y: H[b][a] * LAYER }), free: (x, z, y) => free(x, z, y) };
    const free = (x, z, y) => { for (const c of physics.near(x, z)) if (c.enabled && c.top > y + 0.45 && (c.bottom ?? -Infinity) < y + 1.5 && physics._inside(c, x, z, 0.35)) return false; return true; };
    R.saneSpot = (at) => {
      if (!at || !Number.isFinite(at.x)) return null;
      const i = Math.floor((at.x - B.cx) / CELL + NI / 2), j = Math.floor((at.z - B.cz) / CELL + NJ / 2);
      if (i >= 0 && j >= 0 && i < NI && j < NJ && main[j * NI + i] && free(at.x, at.z, H[j][i] * LAYER)) return null;
      const cand = [];
      for (let b = 0; b < NJ; b++) for (let a = 0; a < NI; a++) if (main[b * NI + a]) cand.push([Math.hypot(a - i, b - j), a, b]);
      cand.sort((p, q) => p[0] - q[0]);
      for (const [, a, b] of cand) { const w = W(a + 0.5, b + 0.5); if (free(w.x, w.z, H[b][a] * LAYER)) return { x: w.x, z: w.z, a: at.a ?? 0 }; }
      return { ...s };
    };
  };
  return T;
}

// ================================================================ S10, the upper temple (buhall)
function buildUpper(scene, physics) {
  const A = T161_AT.buhall, B = new RoomBuilder(scene, physics, 'buhall', A.x, A.z), R = B.room, k = B.k;
  R.view = 14; R.follow = 0.85;
  const T = gridRoom(B, 'buhall', { lights: 8 }), { X, Z, Y, W } = T;
  T.railM = T.rust;   // (twelve years later: the tour ride's rails rusted)
  // ---- the doors
  // the ridge's way in (BU-70's front by the dig), in the west wall: R.spawn, as before
  T.portal(0.05, 57.5, Math.PI / 2, 2.4, 3.0);
  T.exit(0.35, 57.5, 0.8, { to: 'bu70-out' });
  R.spawn = T.spot(2.3, 57.5, Math.PI / 2);
  // the way in from Temple-Park in the north wall (LBA2's door at (49.9, 0.4), 3.9 m up)
  T.portal(57.5, 0.05, 0, 2.4, 3.0);
  T.exit(57.5, 0.35, 0.8, { to: 'bu161-park' });
  R.entries = { park: T.spot(57.5, 2.8, 0), bu_well: T.spot(57.5, 7.0, 0) };
  // the well's shaft over the entrance hall's sunken floor (where its fall lands: LBA2's well_falling_zone)
  T.at(57.5, 7.0, 0, (kk) => { kk.add(torus(1.1, 0.12, 6, 22), MAT.stone('sand', 1), 0, 6.2, 0, 0, { rx: Math.PI / 2 }); kk.add(cyl(0.02, 0.02, 4.0, 4), MAT.flat('#c8b08a', 0.9), 0.6, 4.2, 0.2); });
  T.lamp(57.5, 7.0, '#d8e8ff');
  // ---- BU-70's things at the entrance: Odo's ticket window by the door, the tour map and the chalk board on the west
  // wall, the core racks along the east wall, the sorting table, urns and their giver
  const wood = MAT.wood('dark'), iron = MAT.iron(), core = MAT.stone('grey', 1), crateM = MAT.planks('honey');
  T.at(53.5, 3.3, 0, (kk) => {
    kk.add(rbox(2.0, 1.05, 0.5, 0.03), MAT.wood('honey'), 0, 0.52, 0);
    kk.add(rbox(2.2, 0.06, 0.62, 0.02), wood, 0, 1.07, 0);
    for (const s of [-1, 1]) kk.add(rbox(0.08, 1.4, 0.08, 0.01), wood, s * 1.0, 1.75, 0);
    kk.add(rbox(2.3, 0.08, 0.7, 0.02), wood, 0, 2.48, -0.08);
    kk.add(plane(1.2, 0.3), paintRoomBoard(2), 0, 2.25, 0.05);
  });
  T.box(53.5, 3.3, 1.05, 0.28, 1.1);
  R.npcSpots = { odo: T.spot(53.5, 2.4, 0), vera: T.spot(58.5, 10.4, 0) };
  const map = MAT.map(canvasTex(512, 320, (x, w, h) => {
    x.fillStyle = '#d8c8a8'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 500; i++) { x.fillStyle = `rgba(120,90,60,${(i % 6) * 0.02})`; x.fillRect((i * 97) % w, (i * 61) % h, 6, 3); }
    x.strokeStyle = '#6a4a3a'; x.lineWidth = 8; x.strokeRect(60, 60, 260, 180); x.strokeRect(320, 120, 120, 120);
    x.fillStyle = '#6a4a3a'; x.font = 'bold 30px serif'; x.fillText('TEMPLE OF BÙ', 120, 40);
    x.setLineDash([12, 10]); x.strokeStyle = '#b8402a'; x.lineWidth = 6; x.beginPath(); x.moveTo(90, 220); x.lineTo(180, 150); x.lineTo(280, 200); x.lineTo(380, 180); x.stroke(); x.setLineDash([]);
    x.fillStyle = '#b8402a'; x.beginPath(); x.arc(380, 180, 12, 0, 7); x.fill();
    x.fillStyle = '#6a4a3a'; x.font = 'bold 40px serif'; x.fillText('?', 400, 300);
  }), 0.95);
  const chalk = MAT.map(canvasTex(512, 256, (x, w, h) => {
    x.fillStyle = '#2a3430'; x.fillRect(0, 0, w, h); x.strokeStyle = '#8a6a4a'; x.lineWidth = 12; x.strokeRect(0, 0, w, h);
    x.fillStyle = 'rgba(240,240,230,0.85)'; x.font = 'bold 34px sans-serif'; x.fillText('CORE STORE', 24, 50);
    x.font = '22px sans-serif'; for (let i = 0; i < 6; i++) x.fillText(`BOX ${12 + i * 3}   ${40 + i * 15} m   ${['✓', '✓', '✓', '–', '✓', '?'][i]}`, 30, 90 + i * 26);
  }), 0.95);
  const wx = X(51) + 0.04;
  k.add(plane(2.6, 1.6), map, wx, Y(51.5, 4) + 2.3, Z(4.2), Math.PI / 2);
  k.add(plane(2.4, 1.2), chalk, wx, Y(51.5, 8) + 2.2, Z(8.0), Math.PI / 2);
  T.reserve(51.5, 4.2, 1); T.reserve(51.5, 8, 1);
  const rack = (j) => {
    const x = X(62.6), y = Y(62.5, j);
    for (const s of [-1, 1]) for (const t of [-1, 1]) k.add(rbox(0.07, 2.3, 0.07, 0.01), iron, x + t * 0.3, y + 1.15, Z(j) + s * 1.45);
    for (let sh = 0; sh < 4; sh++) {
      const yy = y + 0.25 + sh * 0.6;
      k.add(rbox(0.7, 0.05, 3.0, 0.01), wood, x, yy, Z(j));
      for (let b = 0; b < 3; b++) { if ((sh * 3 + b + Math.round(j)) % 5 === 4) continue; const bz = Z(j) - 1.0 + b * 1.0; k.add(rbox(0.6, 0.14, 0.9, 0.01), crateM, x, yy + 0.1, bz); for (let c = 0; c < 3; c++) k.add(cyl(0.045, 0.045, 0.82, 7), core, x - 0.18 + c * 0.18, yy + 0.19, bz, 0, { rx: Math.PI / 2 }); }
    }
    B.col(x, Z(j), 0.38, 1.52, y + 2.3, { noStand: true }); T.reserve(62.5, j, 1);
  };
  rack(5.0); rack(9.0);
  T.at(58.5, 11.5, 0, (kk) => {
    kk.add(rbox(2.6, 0.08, 1.0, 0.02), wood, 0, 0.88, 0);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) kk.add(rbox(0.07, 0.86, 0.07, 0.01), wood, sx * 1.2, 0.43, sz * 0.42);
    kk.add(rbox(2.0, 0.08, 0.26, 0.01), crateM, 0, 0.96, 0);
    for (let c = 0; c < 4; c++) kk.add(cyl(0.05, 0.05, 0.45, 8), c === 3 ? MAT.flat('#a8d8e8', 0.4, { emissive: '#3a8aa8', emissiveIntensity: 0.4 }) : core, -0.75 + c * 0.5, 1.02, 0, 0, { rz: Math.PI / 2 });
    kk.add(rbox(0.3, 0.02, 0.22, 0.01), MAT.paper('#f2ead2', '#4a4a5a', 'lines'), 0.9, 0.93, 0.25);
    kk.add(cyl(0.02, 0.02, 0.45, 6), iron, -1.05, 1.15, -0.3);
    kk.add(sphere(0.09, 10, 8), MAT.glow('#fff2c8', '#ffd890', 1.6), -1.05, 1.4, -0.3);
  });
  T.box(58.5, 11.5, 1.32, 0.52, 0.92); T.reserve(58.5, 11.5, 1);
  R.table = W(58.5, 11.5);
  T.lamp(57.5, 11.5, '#ffd8a8');
  for (const [i, j] of [[61.6, 13.4], [62.4, 14.1]]) T.put(i, j, 0, (kk) => kk.add(lathe2(), urnM(), 0, 0, 0), 0.36, 1.5);
  B.giver('bu70_urns', X(61.8), Z(13.8), ['money', 'life'], 2, { r: 1.0 });
  // ---- the stair down to S11 (BU-70's "ended in rock"; the pit west of the inner hall, its foot at the west)
  const plug = T.plug(11.2, 20.5, 1.0, 1.2);
  const down = T.exit(10.4, 20.5, 0.7, { room: 'butemple' }); R.exits.splice(R.exits.indexOf(down), 1);
  R.down = { open: false, ...W(15.5, 20.5), setOpen(b) { this.open = !!b; plug.set(!b); const i = R.exits.indexOf(down); if (b && i < 0) R.exits.push(down); else if (!b && i >= 0) R.exits.splice(i, 1); } };
  R.entries.butemple = T.spot(15.8, 20.5, Math.PI / 2);
  R.down.setOpen(false);
  T.read('bu_map', 52.3, 4.2); T.read('bu_chalk', 52.3, 8.0); T.read('bu_stair', 13.6, 20.5, 1.0); T.read('bu_table', 58.5, 12.6, 0.8);
  T.lamp(13.5, 20.5, '#9fc8ff');
  // ---- the tour ride: its rails down the trench's lanes and across, the cart stopped, the five switches
  const lane = (i, j0, j1) => Array.from({ length: j1 - j0 + 1 }, (_, n) => [i, j0 + n]);
  const row = (j, i0, i1) => Array.from({ length: i1 - i0 + 1 }, (_, n) => [i0 + n, j]);
  T.rails(lane(42, 11, 39)); T.rails(lane(48, 14, 40), 18); T.rails(lane(53, 16, 37)); T.rails(row(21, 36, 55)); T.rails(row(40, 41, 55));
  for (const [i, j] of [[41.2, 21.5], [47.2, 21.5], [52.2, 21.5], [41.2, 39.5], [47.2, 40.5]]) { T.put(i, j, 0, lever, 0.15, 1.2); }
  T.read('bu161_switch', 47.0, 22.6, 1.0);
  [[42.5, 28.5], [48.5, 33.5], [53.5, 29.5], [38.5, 21.5], [44.5, 40.5], [42.5, 15.5], [48.5, 16.5], [53.5, 18.5]].forEach(([i, j], n) => T.trap(i, j, n));
  // the hero's statue on the inner hall's floor, its bonus (LBA2's statue with a bonus)
  T.put(24.5, 15.5, -0.6, statue, 0.7, 2.9); T.reserve(24.5, 15.5, 2);
  B.giver('bu161_statue', X(24.5), Z(17.0), ['money', 'magic'], 2, { r: 1.0 });
  T.read('bu161_statue', 24.5, 17.2, 1.1);
  // spring water, two basins
  for (const [i, j] of [[26.5, 47.5], [47.5, 58.5]]) { T.put(i, j, 0, basin, 0.75, 0.6); T.reserve(i, j, 2); }
  // clay vases by the bottom hall's wall
  for (const [i, j] of [[24.6, 44.8], [25.4, 45.2], [36.6, 52.6]]) T.put(i, j, 0, (kk) => kk.add(lathe2(), urnM(), 0, 0, 0), 0.36, 1.5);
  T.reserve(5.5, 57.5, 3); T.lamp(4.0, 55.6, '#ffb070');   // (the ridge door's landing kept clear and lit: a pillar stood in its view)
  // ---- twelve years later: the tours shut long ago (the booth's board, the ride's sign, ropes along the drops, the
  // traps marked and half boarded over); BU-70 works it now: work lamps on cables along the way from the park's door
  // to the stair down, a scaffold at the stair, crates under a tarp by the sorting table; the halls off the way still
  // choked with fallen stone, the others staked for survey
  T.reserve(53.5, 3.3, 1);
  T.near(55.8, 4.6, (i, j) => T.sign(i, j, 0, 'TOURS CLOSED'), 3);
  T.near(45.5, 23.0, (i, j) => T.sign(i, j, 0, 'RIDE CLOSED', '#c8302a', '#f4eadc'), 3);
  T.near(16.5, 18.0, (i, j) => T.sign(i, j, Math.PI / 2, 'BU-70 DIG', '#e8762a', '#2a1a10'), 3);
  T.near(56.5, 13.0, (i, j) => T.crates(i, j, 3, true), 3, 2);
  T.near(14.5, 24.0, (i, j) => T.scaffold(i, j, 0), 4, 2);
  T.near(30.0, 9.0, (i, j) => T.scaffold(i, j, Math.PI / 2, 2.4, 1.2, 3.6), 4, 2);
  for (const [i, j] of [[50.5, 12.5], [37.5, 12.5], [27.5, 19.5], [18.5, 21.5], [8.5, 40.5], [8.5, 52.5], [33.5, 42.5]]) T.near(i, j, (a, b) => T.worklamp(a, b, (a + b) % 3), 3);
  T.dress({ step: 6, kinds: ['pillar', 'stele', 'brazpair', 'mush', 'statue', 'spikes', 'urn', 'pillar', 'brazpair'], wallEvery: 4 });
  T.years({ dust: 1 });
  T.finish();
  return B.finish();
}

// ================================================================ S11, downstairs (butemple)
function buildDown(scene, physics) {
  const A = T161_AT.butemple, B = new RoomBuilder(scene, physics, 'butemple', A.x, A.z), R = B.room, k = B.k;
  R.view = 14; R.follow = 0.85;
  const T = gridRoom(B, 'butemple', { lights: 8 }), { X, Z, Y, W } = T;
  T.railM = T.rust;
  // the Project's cut from the dig, in the great hall's north wall: dig.js 'bu-out', the spawn as before
  T.portal(6.5, 0.05, 0, 2.4, 3.0);
  T.exit(6.5, 0.4, 0.9, { to: 'bu-out' });
  R.spawn = T.spot(6.5, 2.6, 0);
  // the great relief on the north wall: Twinsun in section (temple.js)
  const ry = Z(1) + 0.02, yy = Y(18.5, 1.5);
  k.add(rbox(7.4, 4.0, 0.3, 0.06), MAT.stone('lav', 1), X(18.5), yy + 2.4, ry + 0.15);
  k.add(plane(6.8, 3.55), MAT.map(reliefTex(), 0.95), X(18.5), yy + 2.45, ry + 0.32);
  for (const s of [-1, 1]) { k.add(rbox(0.6, 4.6, 0.6, 0.08), MAT.stone('slate', 2), X(18.5) + s * 3.9, yy + 2.3, ry + 0.3); B.col(X(18.5) + s * 3.9, ry + 0.3, 0.3, 0.3, yy + 4.6, { noStand: true }); }
  R.carving = W(18.5, 2.3);
  R.npcSpots = { ilka: T.spot(15.0, 3.2, 0.6), dallan: T.spot(22.5, 3.4, -0.6) };
  R.searches.push({ id: 'relief', x: R.carving.x, z: R.carving.z, r: 1.6 });
  T.reserve(18.5, 2, 3);
  T.lamp(18.5, 2.5, '#bff4ff');
  // mites (in by the cut), the urns and their giver by the cut
  R.mites = [[10.5, 8.5], [24.5, 11.5]].map(([i, j]) => (T.reserve(i, j, 1), W(i, j)));
  for (const [i, j] of [[28.6, 1.6], [29.6, 1.8]]) T.put(i, j, 0, (kk) => kk.add(lathe2(), urnM(), 0, 0, 0), 0.38, 1.5);
  B.giver('bu_urns', X(29.1), Z(2.6), ['money', 'life', 'magic'], 1, { r: 1.0 });
  // the stair down to the maze (lba1places.js bumaze), in the snakes' court by the altar
  {
    const i = 40.5, j = 54.5, y = Y(i, j);
    k.add(rbox(1.9, 0.12, 1.9, 0.03), MAT.flat('#0a0a10'), X(i), y + 0.02, Z(j));
    for (let n = 0; n < 4; n++) k.add(rbox(1.5, 0.08, 0.32, 0.02), MAT.stone('slate', 1), X(i), y + 0.05 - n * 0.02, Z(j) - 0.6 + n * 0.36);
    for (const s of [-1, 1]) { k.add(rbox(0.25, 0.5, 2.1, 0.04), MAT.rubble('slate'), X(i) + s * 1.05, y + 0.25, Z(j)); B.col(X(i) + s * 1.05, Z(j), 0.13, 1.05, y + 0.5, { noStand: true }); }
    T.exit(i, j + 0.4, 0.7, { room: 'bumaze' });
    R.entries = { bumaze: T.spot(i - 2.2, j - 2.0, 0) };
  }
  // the stair up to S10 in the south-west (BU-70's; rubble in it until chapter 4 is behind us)
  const plug = T.plug(2.5, 62.0, 1.2, 0.9);
  const up = T.exit(2.5, 63.4, 0.7, { room: 'buhall' }); R.exits.splice(R.exits.indexOf(up), 1);
  R.up = { open: false, setOpen(b) { this.open = !!b; plug.set(!b); const i = R.exits.indexOf(up); if (b && i < 0) R.exits.push(up); else if (!b && i >= 0) R.exits.splice(i, 1); } };
  R.entries.buhall = T.spot(2.5, 59.6, Math.PI);
  R.up.setOpen(false);
  T.lamp(2.5, 60.5, '#9fc8ff');
  // the steel doors on to S12 (the passage east of the south-west hall)
  R.steel = T.steel(23.5, 30.5, Math.PI / 2, 2.6, 2.8);
  T.exit(26.4, 30.5, 0.8, { room: 'bu_ship' });
  R.entries.bu_ship = T.spot(20.8, 30.5, -Math.PI / 2);
  R.steel.setOpen(false);
  T.read('bu161_steel', 22.2, 30.5, 1.0); T.lamp(21.6, 29.0, '#ffb070');   // (a lamp by the steel doors: they were lost in the dark)
  // the ride's rails across the great hall and its cart; the ball traps' stone balls in the east; the snakes' court
  T.rails(Array.from({ length: 33 }, (_, n) => [8 + n, 14]), 24);
  for (const [i, j] of [[45.5, 18.5], [55.5, 27.5], [40.5, 31.5]]) { T.put(i, j, 0, (kk) => kk.add(sphere(0.8, 14, 10), MAT.rubble('slate'), 0, 0.8, 0), 0.8, 1.6); T.reserve(i, j, 2); }
  T.read('bu161_balls', 44.5, 19.8, 1.0);
  for (const [i, j, a] of [[31.5, 46.5, 0.4], [41.5, 46.5, 2.4], [31.5, 55.5, -0.6], [36.5, 44.8, 1.6], [42.5, 51.5, 3.4]]) T.put(i, j, a, snake, 0.45, 1.1);
  // the altar on the court's raised block, the little brass bird on it
  T.put(35.5, 49.8, 0.5, penguin, 0.3, 0.9); T.reserve(35.5, 49.8, 2);
  T.read('bu161_altar', 35.5, 52.6, 1.3);
  T.lamp(35.5, 49.8, '#ffd890');
  T.put(8.5, 45.5, 0, basin, 0.75, 0.6); T.reserve(8.5, 45.5, 2);
  // ---- twelve years later: shut since LBA2, reached again only by BU-70's cut; the Project's lamps on cables from the
  // cut to the relief Ilka and Dallan study and on toward the steel doors; a scaffold and tarped crates by the cut; the
  // far halls still choked or only staked; dust where nobody has walked
  T.near(9.5, 4.5, (i, j) => T.sign(i, j, 0, 'KEEP TO THE LAMPS', '#e8762a', '#2a1a10'), 3);
  T.near(3.5, 5.5, (i, j) => T.crates(i, j, 4, true), 3, 2);
  T.near(12.5, 8.5, (i, j) => T.scaffold(i, j, 0), 4, 2);
  for (const [i, j] of [[10.5, 5.5], [24.5, 6.5], [14.5, 12.5], [8.5, 24.5], [18.5, 30.5], [30.5, 20.5], [34.5, 44.5]]) T.near(i, j, (a, b) => T.worklamp(a, b, (a + b) % 3), 3);
  T.dress({ step: 6, kinds: ['pillar', 'brazpair', 'stele', 'urn', 'spikes', 'mush', 'statue', 'brazpair'], wallEvery: 4 });
  T.years({ ropes: false, dust: 2 });
  T.finish();
  return B.finish();
}

// ================================================================ S12, the ship hall (bu_ship)
function buildShipHall(scene, physics) {
  const A = T161_AT.bu_ship, B = new RoomBuilder(scene, physics, 'bu_ship', A.x, A.z), R = B.room, k = B.k;
  R.view = 14; R.follow = 0.85;
  const T = gridRoom(B, 'bu_ship', { lights: 7, wall: MAT.stone('slate', 2), floor: MAT.stone('grey', 3) }), { X, Z, Y, W } = T;
  // up to S11 by the steel doors in the walkway's east wall
  R.steel = T.steel(26.5, 35.5, Math.PI / 2, 1.8, 2.6);
  T.exit(26.95, 35.5, 0.7, { room: 'butemple' });
  R.entries = { butemple: T.spot(24.6, 35.5, -Math.PI / 2) };
  R.spawn = { ...R.entries.butemple };
  R.steel.setOpen(false);
  T.read('bu161_steel', 25.3, 35.5, 1.0); T.lamp(24.4, 34.2, '#ffb070');
  // the water way to the Hacienda's cistern (S32), an arch in the wall, the water running in under it; a grille across it
  // (ORDER-162: the cloud keeps the Hacienda's side shut for now; no door here until that is decided)
  T.portal(25.95, 39.5, -Math.PI / 2, 2.0, 2.4);
  k.add(rbox(1.6, 0.05, 2.0, 0.02), MAT.flat('#1c4650', 0.12), X(25.2), Y(25.5, 39.5) + 0.03, Z(39.5));
  T.at(25.6, 39.5, -Math.PI / 2, (kk) => { for (let n = 0; n < 8; n++) kk.add(cyl(0.03, 0.03, 2.4, 6), MAT.iron(), -0.88 + n * 0.25, 1.2, 0); for (const yy of [0.4, 1.3, 2.2]) kk.add(rbox(2.0, 0.08, 0.06, 0.01), MAT.iron(), 0, yy, 0.02); kk.add(rbox(0.14, 0.18, 0.08, 0.01), MAT.brass(), 0.1, 1.2, 0.06); });
  T.box(25.6, 39.5, 0.12, 1.0, 2.4); T.reserve(25.5, 39.5, 1);
  T.read('bu161_water', 24.0, 40.8, 1.0);
  // the Esmers' old transport on its pad (in: bu_craft): our own hull, a hatch on its east, a ramp down
  {
    const i = 13.0, j = 18.5, y = Y(13.5, 18.5), hull = MAT.plates('#7a8a92', 1), dark = MAT.plates('#3a4248', 1);
    T.at(i, j, 0, (kk) => {
      kk.add(sphere(3.2, 20, 12), hull, 0, 1.6, 0, 0, { sx: 1.1, sy: 0.55, sz: 1.35 });
      kk.add(sphere(1.6, 16, 10), MAT.glass('#bfe8ff', 0.5), -1.2, 3.1, 0, 0, { sy: 0.5 });
      kk.add(cyl(3.0, 3.3, 0.5, 24), dark, 0, 0.6, 0);
      for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) kk.add(cyl(0.12, 0.2, 0.8, 6), MAT.iron(), a * 2.2, 0.4, b * 2.6);
      kk.add(rbox(0.1, 2.0, 1.4, 0.03), dark, 3.45, 1.6, 0);
      kk.add(rbox(0.06, 1.8, 1.2, 0.02), MAT.flat('#1a1e22'), 3.52, 1.55, 0);
      for (const s of [-1, 1]) kk.add(sphere(0.12, 8, 6), MAT.glow('#9fe0ff', '#40b0ff', 1.6), 3.4, 2.7, s * 0.6);
    });
    B.ccol(X(i), Z(j), 3.3, y + 3.2, { noStand: true }); T.reserve(i, j, 4);
    T.exit(16.9, 18.5, 0.7, { room: 'bu_craft' });
    R.entries.bu_craft = T.spot(18.5, 15.0, Math.PI / 2);
    T.lamp(16.5, 15.5, '#9fd8ff');
  }
  // the stepped bridge from the upper floor (LBA2's electrified bridge and lift: rails, insulators, the switch box)
  for (let j = 7; j <= 26; j += 1) for (const s of [1.75, 4.95]) { if (j % 2) continue; T.at(s, j + 0.5, 0, (kk) => { kk.add(cyl(0.04, 0.05, 1.1, 6), MAT.iron(), 0, 0.55, 0); kk.add(sphere(0.07, 6, 4), MAT.flat('#e8dcc0', 0.3), 0, 1.12, 0); }); }
  for (const s of [1.75, 4.95]) for (let j = 7; j < 26; j++) T.at(s, j + 1, 0, (kk) => kk.add(rbox(0.05, 0.05, CELL, 0.01), MAT.steel(), 0, 1.0, 0), Y(3.5, j + 0.5));
  for (const s of [1.6, 5.1]) B.col(X(s), Z(17), 0.08, 9 * CELL, 30, { noStand: true, seeThrough: true });
  T.put(6.5, 5.5, 0, (kk) => { kk.add(rbox(0.6, 1.0, 0.4, 0.04), MAT.plates('#5a5c64', 1), 0, 1.0, 0); kk.add(cyl(0.03, 0.03, 0.5, 5), MAT.steel(), 0.15, 1.6, 0.2, 0, { rz: 0.5 }); kk.add(sphere(0.07, 6, 4), MAT.glow('#ff6a4a', '#ff3010', 1.8), -0.15, 1.35, 0.22); }, 0.4, 1.6);
  T.read('bu161_bridge', 7.0, 6.6, 1.1);
  // the lift's cage on the upper floor (its shaft up into the dark)
  T.at(11.5, 5.0, 0, (kk) => { kk.add(cyl(0.72, 0.72, 0.06, 20), MAT.plates('#5a5c64'), 0, 0.03, 0); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) kk.add(rbox(0.1, 4.5, 0.1, 0.01), MAT.iron(), a * 0.78, 2.25, b * 0.6); });
  B.col(X(11.5), Z(5.0), 0.85, 0.65, Y(11.5, 5) + 4.5, { noStand: true }); T.reserve(11.5, 5.0, 1);
  // crates and barrels in the stores (south-east, the east hall), a safe
  const stack = (i, j, s) => { T.put(i, j, (s % 4) * 0.2, (kk) => cargoCrate(kk, { w: 0.9, h: 0.8, d: 0.9, color: ['#4a6e62', '#8a6a3a', '#6a5a72'][s % 3] }), 0.6, 0.8); T.reserve(i, j, 1); };
  let s = 0; for (const [i, j] of [[45.5, 46.5], [46.6, 46.8], [45.8, 47.7], [58.5, 50.5], [59.5, 51.4], [40.5, 57.5], [52.5, 44.5], [47.5, 22.5], [55.5, 17.5], [56.4, 18.2]]) stack(i, j, s++);
  for (const [i, j] of [[49.5, 46.5], [50.4, 47.1], [61.5, 44.5], [61.5, 45.4], [38.5, 29.5], [39.4, 29.8]]) T.put(i, j, 0, (kk) => barrel(kk, { r: 0.36, h: 0.95, pal: 'dark' }), 0.4, 0.95);
  T.put(61.5, 61.5, -0.3, (kk) => chest(kk, { w: 1.0, d: 0.6, h: 0.7, pal: 'dark', band: MAT.iron() }), 0.6, 0.7); T.read('bu161_safe', 60.2, 60.4, 1.1);
  // ---- twelve years later: nobody since LBA2's crew left: thick dust, a tarp over the stores, the Esmers' old tools
  // left on their rack by the pad, a spanner dropped by the bridge's foot
  T.near(50.5, 30.5, (i, j) => T.crates(i, j, 4, true), 4, 2);
  T.near(21.0, 22.0, (i, j) => T.put(i, j, Math.PI / 2, (kk) => {
    kk.add(rbox(2.0, 0.08, 0.4, 0.02), MAT.plates('#5a5c64', 1), 0, 1.7, 0); for (const s of [-1, 1]) kk.add(rbox(0.08, 1.7, 0.4, 0.02), MAT.plates('#5a5c64', 1), s * 0.96, 0.85, 0);
    for (let n = 0; n < 5; n++) { const x = -0.7 + n * 0.35; kk.add(cyl(0.025, 0.025, 1.2, 5), MAT.steel(), x, 1.0, 0.1); kk.add(n % 2 ? torus(0.08, 0.025, 4, 10) : rbox(0.18, 0.12, 0.06, 0.02), n % 2 ? MAT.steel() : MAT.flat('#7a8a92', 0.5), x, 0.38, 0.1); }
    kk.add(rbox(2.1, 0.02, 0.5, 0.005), MAT.flat('#8f877a', 1), 0, 1.75, 0);
  }, 0.5, 1.8), 4, 1);
  T.at(5.5, 27.5, 0.7, (kk) => { kk.add(cyl(0.03, 0.03, 0.6, 5), MAT.steel(), 0, 0.03, 0, 0, { rz: Math.PI / 2 }); kk.add(torus(0.07, 0.022, 4, 10), MAT.steel(), 0.32, 0.03, 0, 0, { rx: Math.PI / 2 }); });
  T.dress({ step: 7, kinds: ['pillar', 'brazpair', 'urn', 'stele', 'brazier'], wallEvery: 5 });
  T.years({ ropes: false, rubble: false, stakes: false, dust: 5 });
  T.finish();
  return B.finish();
}

// ================================================================ S114, the craft inside (bu_craft)
function buildCraft(scene, physics) {
  const A = T161_AT.bu_craft, B = new RoomBuilder(scene, physics, 'bu_craft', A.x, A.z), R = B.room;
  R.view = 12; R.follow = 0.6;
  const T = gridRoom(B, 'bu_craft', { lights: 4, li: 4.5, ld: 10, wall: MAT.plates('#7a8a92', 1), floor: MAT.plates('#4a5258', 1), cap: MAT.plates('#9aa8b0', 1), trim: MAT.plates('#3a4248', 1), post: MAT.plates('#9aa8b0', 1) }), { X, Z, Y } = T;
  T.exit(18.5, 10.5, 0.8, { room: 'bu_ship' });
  R.entries = { bu_ship: T.spot(14.0, 10.5, -Math.PI / 2) };
  R.spawn = { ...R.entries.bu_ship };
  // the control panel along the west wall, its screens; two seats
  T.at(3.6, 9.5, Math.PI / 2, (kk) => {
    kk.add(rbox(3.2, 0.9, 0.7, 0.05), MAT.plates('#3a4248', 1), 0, 0.45, 0);
    kk.add(rbox(3.2, 0.08, 0.8, 0.02), MAT.flat('#2a3036'), 0, 0.92, 0.05, 0, { rx: -0.3 });
    for (let n = 0; n < 9; n++) if (n % 4 !== 1) kk.add(sphere(0.04, 5, 4), MAT.glow(['#ff6a4a', '#9fe0ff', '#c8ff8a'][n % 3], ['#ff3010', '#40b0ff', '#60e020'][n % 3], 1.8), -1.2 + n * 0.3, 0.98, 0.1);
    for (const s of [-1, 1]) kk.add(plane(1.2, 0.7), MAT.glow('#6ac8e8', '#2a7aa8', 0.9), s * 0.8, 1.7, -0.3);
  });
  T.box(3.6, 9.5, 0.4, 1.65, 1.0);
  for (const j of [7.5, 11.5]) T.put(5.6, j, Math.PI / 2, (kk) => { kk.add(cyl(0.08, 0.12, 0.45, 8), MAT.iron(), 0, 0.22, 0); kk.add(rbox(0.6, 0.12, 0.6, 0.04), MAT.flat('#c8452f', 0.6), 0, 0.5, 0); kk.add(rbox(0.6, 0.6, 0.1, 0.04), MAT.flat('#c8452f', 0.6), 0, 0.82, -0.28); }, 0.35, 1.1);
  T.read('bu161_panel', 5.0, 9.5, 1.2);
  // the tourist terminal, the spacesuit on its rack, the crystal door, the translator on its stand
  T.put(9.5, 4.8, 0, (kk) => { kk.add(rbox(0.8, 1.3, 0.5, 0.04), MAT.plates('#6a5a72', 1), 0, 0.65, 0); kk.add(plane(0.6, 0.4), MAT.glow('#ffd890', '#c89040', 0.9), 0, 1.05, 0.26); }, 0.45, 1.3);
  T.put(14.2, 4.9, 0, (kk) => { kk.add(rbox(0.9, 0.06, 0.06, 0.01), MAT.steel(), 0, 2.0, 0); kk.add(lathe([[0.001, 0.4], [0.28, 0.45], [0.34, 1.1], [0.3, 1.6], [0.001, 1.62]], 10), MAT.flat('#e8e2d0', 0.6), 0, 0, 0); kk.add(sphere(0.24, 10, 8), MAT.glass('#bfe8ff', 0.4), 0, 1.85, 0); for (const s of [-1, 1]) kk.add(cyl(0.08, 0.1, 0.4, 6), MAT.flat('#e8e2d0', 0.6), s * 0.14, 0.2, 0); }, 0.45, 2.0);
  T.at(3.15, 14.0, Math.PI / 2, (kk) => { kk.add(rbox(1.6, 2.4, 0.1, 0.03), crystalM(), 0, 1.2, 0); for (const s of [-1, 1]) kk.add(rbox(0.16, 2.6, 0.2, 0.03), MAT.plates('#9aa8b0', 1), s * 0.88, 1.3, 0); });
  T.lamp(3.6, 14.0, '#9fe8ff');
  T.read('bu161_crystal', 4.4, 14.0, 1.1);
  T.put(12.5, 14.6, 0, (kk) => { kk.add(cyl(0.06, 0.2, 1.0, 8), MAT.iron(), 0, 0.5, 0); kk.add(torus(0.18, 0.04, 6, 14), MAT.brass(), 0, 1.15, 0, 0, { rx: Math.PI / 2 }); kk.add(sphere(0.1, 8, 6), MAT.glow('#c8ff8a', '#60e020', 1.4), 0, 1.15, 0); }, 0.25, 1.3);
  // what the disguised crew left: a cactus in its pot, a bin, a rack of old papers
  T.put(14.8, 13.8, 0, (kk) => { kk.add(cyl(0.22, 0.18, 0.35, 10), MAT.flat('#b8603a', 0.8), 0, 0.17, 0); kk.add(cyl(0.12, 0.14, 0.7, 8), MAT.flat('#8a7a4a', 0.9), 0, 0.7, 0); kk.add(cyl(0.06, 0.07, 0.3, 6), MAT.flat('#8a7a4a', 0.9), 0.15, 0.75, 0, 0, { rz: -1.2 }); }, 0.25, 1.0);
  T.put(14.8, 6.0, 0, (kk) => { kk.add(cyl(0.22, 0.2, 0.7, 10), MAT.steel(), 0, 0.35, 0); kk.add(cyl(0.24, 0.24, 0.05, 10), MAT.iron(), 0, 0.72, 0); }, 0.25, 0.75);
  T.put(8.0, 14.9, 0, (kk) => { kk.add(rbox(1.0, 1.2, 0.3, 0.03), MAT.wood('dark'), 0, 0.6, 0); for (let n = 0; n < 3; n++) kk.add(rbox(0.8, 0.02, 0.2, 0.005), MAT.paper('#f2ead2', '#4a4a5a', 'lines'), 0, 0.35 + n * 0.35, 0.05, 0, { rx: -0.4 }); }, 0.45, 1.2);
  for (const [i, j] of [[8, 8], [8, 12], [12, 8], [12, 12]]) T.lamp(i, j, '#d8e8ff');
  T.years({ ropes: false, rubble: false, stakes: false, dust: 3 });   // (twelve years later: dust on the deck, the cactus dried, some of the panel's lights dead)
  T.finish();
  return B.finish();
}

// ================================================================ S127, the well (bu_well)
function buildWell(scene, physics) {
  const A = T161_AT.bu_well, B = new RoomBuilder(scene, physics, 'bu_well', A.x, A.z), R = B.room, k = B.k;
  R.view = 10; R.follow = 0.5;
  const T = gridRoom(B, 'bu_well', { lights: 3, li: 4, ld: 9 }), { X, Z, Y } = T;
  // the rope down from the park's well, in the north-west corner; back up it
  T.at(1.5, 1.05, 0, (kk) => { for (const s of [-1, 1]) kk.add(cyl(0.025, 0.025, 6.5, 5), MAT.flat('#c8b08a', 0.9), s * 0.25, 3.25, 0); for (let n = 0; n < 12; n++) kk.add(rbox(0.56, 0.04, 0.06, 0.01), MAT.wood('dark'), 0, 0.3 + n * 0.5, 0); });
  T.exit(1.5, 1.1, 0.55, { to: 'bu161-well' });
  R.spawn = T.spot(1.5, 2.7, 0);
  R.entries = {};
  T.read('bu161_rope', 2.6, 1.6, 0.9);
  // the pit in the middle (LBA2's only way on: down into the upper temple)
  k.add(new THREE.BoxGeometry(3 * CELL - 0.05, 0.02, 3 * CELL - 0.05), MAT.flat('#050407', 1), X(4.5), Y(4.5, 4.5) + 0.01, Z(4.5));
  R.exits.push({ ...T.W(4.5, 4.5), r: 1.0, room: 'buhall' });
  T.read('bu161_pit', 4.5, 2.4, 0.9);
  // spikes round the shaft, the mushroom figures and the kash pots in the corners
  [[4.5, 2.5], [2.5, 4.5], [6.5, 4.5], [4.5, 6.5]].forEach(([i, j], n) => T.trap(i, j, n));   // (marked, half boarded since the tours)
  // twelve years later: the old ladder fallen beside the new rope, dust
  T.at(5.0, 7.4, 0.15, (kk) => { for (const s of [-1, 1]) kk.add(rbox(2.6, 0.06, 0.06, 0.01), MAT.wood('grey'), 0, 0.05, s * 0.22); for (let n = 0; n < 5; n++) if (n !== 2) kk.add(rbox(0.06, 0.04, 0.5, 0.01), MAT.wood('grey'), -1.0 + n * 0.5, 0.08, 0); });
  for (const [i, j] of [[6.5, 1.5], [1.5, 6.5], [6.5, 6.5]]) T.put(i, j, (i + j) * 0.7, (kk) => mushroom(kk, 0.8), 0.4, 1.6);
  for (const [i, j] of [[5.4, 1.3], [1.3, 5.4], [5.6, 6.7]]) T.put(i, j, 0, (kk) => kk.add(lathe2(), urnM(), 0, 0, 0, 0, { sx: 0.6, sy: 0.6, sz: 0.6 }), 0.24, 0.9);
  B.giver('bu161_well', X(6.0), Z(6.0), ['money'], 4, { r: 1.0 });
  T.lamp(1.5, 1.5, '#d8e8ff'); T.lamp(6.5, 6.5, '#ffb070'); T.lamp(4.5, 4.5, '#9fc8ff');
  T.years({ ropes: false, rubble: false, stakes: false, dust: 2 });
  T.finish();
  return B.finish();
}

export function buildTemple161(scene, physics) {
  return { buhall: buildUpper(scene, physics), butemple: buildDown(scene, physics), ...buildTemple161Side(scene, physics) };
}
// (?rooms161=old: the three new rooms only, registered so a save made inside one still loads; their ways out lead to
//  today's rooms, which have no doors to them)
export function buildTemple161Side(scene, physics) {
  return { bu_ship: buildShipHall(scene, physics), bu_craft: buildCraft(scene, physics), bu_well: buildWell(scene, physics) };
}
