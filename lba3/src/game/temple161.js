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
// The walls on the camera's side of him are cut down to a clean low wall under a stone top, whole cells at a time (the
// cutaway below), as LBA2's interiors take away the bricks in front of the hero.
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
import { bu2612 } from './butex2612.js';
import { drawShip, SHIP_AT, SHIP_SOLID, OLDSHIP_KIT, OLDSHIP } from './oldship2312.js';   // (OLDSHIP-2312)
import { wears } from './roomkinds2312.js';   // (TEXROUND-2312)
import { planGrid, reach, CELL, LAYER, T161_AT, T161_GRID, TDOORS, TPIT, T161_SPOT } from './temple161plan.js';
import { friezeTex, reliefTex } from './temple.js';
import { DOORS2312, SHAFTS2312, CARVE2312, doors2312 } from './doors2312.js';   // (DOORS-2312, ?doors=old: the ways through)
import { paintRoomBoard, lathe2 } from './bu70.js';
import './text/temple161.js';
import { TEMPLE163, down163, buildCata163, buildOld163 } from './temple163.js';   // (TEMPLE-163, ?temple163=old: the last tour)
import { THALLS, down2212, up2212, tint2212 } from './templehalls2212.js';   // (TEMPLEHALLS-2212, ?templehalls=old: a purpose to each part of the lower hall)
import { TEMPLE163B, down163b, up163b } from './temple163b.js';   // (TEMPLE-163 phase 2, ?temple163b=old: phase 1 only)
import { LIFE165E_ON } from './life165.js';   // (LIFE-165 phase B, story/life165e.js: the spanner taken from the ship hall, box 31 on the board)

import { TLIGHT, LIGHT_F, lightIn, lampMap, lampTexture, Rovers } from './templelight2312.js';   // (TEMPLELIGHT-2312, ?templelight=old: the lamps' light worked out once, none switching on and off round him)

const WALL_UP = 2.7, YBOT = -1.5, KNEE = 0.45;
// CUTDANCE-1912 (the owner in chapter 4, in the temple: "the walls go down and up and dance"): the cut below followed
// his own cell's diagonal (i + j), so every step or two across the diagonals a whole band of walls snapped from full
// height to low or back, and the band's staircase edge left notches along the runs. Now the cut is the space's: the
// plan's floor is parted once into its halls (the floor a 5 x 5 square of cells fits in, split where a hall narrows)
// and its corridors (the rest); the walls cut are those in front of the hall he is in (every cell within CUT_K cells
// toward the camera, +x +z, of any of its cells, so its edges run along the cells in straight lines), and the hall he
// is in changes only once he is 0.6 of a cell into another one: walking about inside one hall, nothing moves. When the
// cut does change (through a doorway), each wall slides down or up over CUT_T s, its stone top riding on it; a wall
// cut before stays cut while it is within CUT_NEAR cells of him (it stands up again only out of the picture). Beside
// him, a few cells toward the camera are cut as well (a doorway's jambs; inside a hall they are its own already).
// Everything wholly in front of the hall (its i + j past the hall's nearest cell's) is cut too, as the masses in the
// picture's foreground were before. A wall between floors more than 1.2 m apart is cut to KNEE over the lower one.
// `?cutdance=old`: the diagonal cut as it was, snapping.
export const CUTDANCE = typeof location === 'undefined' || !/[?&]cutdance=old\b/.test(location.search);
const CUT_K = 8, CUT_T = 0.25, CUT_HYST = 0.6, CUT_NEAR = 22;

// ---- the cutaway (the coordinator's notes, 16.12; as LBA2's interiors take away the bricks in front of the hero): every
// cell on the camera's side of him (the camera looks from +x +z: cells whose i + j is his or more) shows its walls only
// as a clean low wall, KNEE over the floor beside it, under a stone top. The masonry between the halls and the
// unreachable raised blocks (the plan's wall tops) count as walls; the floors he walks on are never cut; the pillars
// are cut KNEE over their own floor. Whole cells, so the cuts run along the cells' edges in straight lines, never
// dithered; each cell's low height is its own (uT161K), so a wall run is cut the same along its length.
// How: the low walls' tops and the faces between two walls cut to different heights are real geometry, built with the
// room and shown only while their cell is cut (modes 2, 3); everything else loses what is over its cell's low height.
// The room's own faces carry their cell (aT161: i + 1, j + 1), so a face's edge on a cell's corner is never read as the
// cell beside it; the pieces set on them (plinths, friezes, quoins, niches) read it from where they are.
// uT161 = (his cell's i + j, -, on, -); uT161O: the grid's corner; uT161K: per cell r = the low height / 12.75 (1:
// never cut), g = the floor / 12.75. Modes: 0 masonry and floors, 1 pillars (over their own floor), 2 the low tops, 3
// the faces between
const CUT_V = ['attribute vec2 aT161; varying vec3 vT161W; varying vec3 vT161N; varying vec2 vT161A;\n', '\nvT161W = (modelMatrix * vec4(transformed, 1.0)).xyz; vT161N = normalize(mat3(modelMatrix) * normal); vT161A = aT161;'];
const cutF = (NI, NJ, mode) => `uniform vec4 uT161; uniform vec3 uT161O; uniform sampler2D uT161K; varying vec3 vT161W; varying vec3 vT161N; varying vec2 vT161A;
vec2 t161C(vec3 p) { return floor((p.xz - uT161O.xz) / ${CELL.toFixed(4)}); }
vec2 t161A() { return floor(vT161A - 0.5); }   // (the face's own cell, rounded: interpolated, 0 came as -0.000001)
bool t161In(vec2 c) { return uT161.z > 0.5 && c.x + c.y > uT161.x - 0.5; }
float t161H(vec2 c) {
  if (c.x < 0.0 || c.y < 0.0 || c.x > ${NI - 1}.5 || c.y > ${NJ - 1}.5 || !t161In(c)) return 1e4;
  vec4 t = texture2D(uT161K, (c + 0.5) / vec2(${NI}.0, ${NJ}.0));
  ${mode === 1 ? 'return t.g * 12.75 + ' + KNEE.toFixed(2) + ';' : 'return t.r > 0.998 ? 1e4 : t.r * 12.75;'}
}
float t161R(vec2 c) { return c.x < 0.0 || c.y < 0.0 || c.x > ${NI - 1}.5 || c.y > ${NJ - 1}.5 ? 1.0 : texture2D(uT161K, (c + 0.5) / vec2(${NI}.0, ${NJ}.0)).r; }
// (FIXES-1712c: a stair's side wall is cut along the flight, not in steps: b = 128 + its low height's rise across the
//  cell in cm, a: 1 along x, 0 along z; r its low height at the cell's middle)
float t161HP(vec2 c, vec3 p) {
  float h = t161H(c); ${mode === 1 ? 'return h;' : `if (h > 1e3) return h;
  vec4 t = texture2D(uT161K, (c + 0.5) / vec2(${NI}.0, ${NJ}.0)); float d = floor(t.b * 255.0 + 0.5) - 128.0;
  if (abs(d) < 0.5) return h;
  float f = t.a > 0.5 ? (p.x - uT161O.x) / ${CELL.toFixed(4)} - c.x : (p.z - uT161O.z) / ${CELL.toFixed(4)} - c.y;
  return h + d * 0.01 * (clamp(f, 0.0, 1.0) - 0.5);`}
}
// (a piece on a floor just outside a wall's cell, a quoin, a frieze or a niche proud of its face: its wall's height
//  within 0.3 m)
float t161P(vec3 p) {
  vec2 c = t161C(p), f = (p.xz - uT161O.xz) / ${CELL.toFixed(4)} - c; float h = t161HP(c, p), w = 0.3 / ${CELL.toFixed(4)};
  ${mode === 1 ? '' : `if (h > 1e3 && t161R(c) > 0.998) {
    vec2 s = vec2(f.x < w ? -1.0 : (f.x > 1.0 - w ? 1.0 : 0.0), f.y < w ? -1.0 : (f.y > 1.0 - w ? 1.0 : 0.0));
    if (s.x != 0.0) h = min(h, t161HP(c + vec2(s.x, 0.0), p)); if (s.y != 0.0) h = min(h, t161HP(c + vec2(0.0, s.y), p)); if (s.x != 0.0 && s.y != 0.0) h = min(h, t161HP(c + s, p));
  }`}
  return h;
}
`;
const cutDiscard = (mode) => '\n' + (mode === 2 ? 'if (!t161In(vT161A.x > 0.5 ? t161A() : t161C(vT161W))) discard;'
  : mode === 3 ? '{ vec2 a = t161A(), b = a + floor(vT161N.xz + 0.5); float ha = t161HP(a, vT161W); if (!t161In(b) || vT161W.y > ha + 0.002 || ha < t161HP(b, vT161W) + 0.1) discard; }'
  : mode === 1 ? 'if (vT161W.y > t161P(vT161W) + 0.002) discard;'
  : 'if (vT161W.y > (vT161A.x > 0.5 ? t161HP(t161A(), vT161W) : t161P(vT161W - vT161N * 0.05)) + 0.002) discard;') + '\n';
// CUTDANCE-1912: the same cut with each cell's state its own (uT161S: r how far it is cut, 0 whole … 1 cut, eased; g
// its full height / 0.1 m): a cell's walls stand at a height between their full one and their low one, so a wall
// slides; the low tops (mode 2) ride on that height
const cutF2 = (NI, NJ, mode) => `uniform vec4 uT161; uniform vec3 uT161O; uniform sampler2D uT161K; uniform sampler2D uT161S; varying vec3 vT161W; varying vec3 vT161N; varying vec2 vT161A;
vec2 t161C(vec3 p) { return floor((p.xz - uT161O.xz) / ${CELL.toFixed(4)}); }
vec2 t161A() { return floor(vT161A - 0.5); }
vec2 t161U(vec2 c) { return (c + 0.5) / vec2(${NI}.0, ${NJ}.0); }
bool t161G(vec2 c) { return c.x >= 0.0 && c.y >= 0.0 && c.x < ${NI - 1}.5 && c.y < ${NJ - 1}.5; }
bool t161In(vec2 c) { return uT161.z > 0.5 && t161G(c) && texture2D(uT161S, t161U(c)).r > 0.002; }
float t161E(vec2 c) { float s = texture2D(uT161S, t161U(c)).r; return s * s * (3.0 - 2.0 * s); }
float t161H(vec2 c) {
  if (!t161In(c)) return 1e4;
  vec4 t = texture2D(uT161K, t161U(c));
  ${mode === 1 ? 'float lo = t.g * 12.75 + ' + KNEE.toFixed(2) + ';' : 'if (t.r > 0.998) return 1e4; float lo = t.r * 12.75;'}
  vec4 s = texture2D(uT161S, t161U(c)); float e = s.r * s.r * (3.0 - 2.0 * s.r);
  return mix(max(s.g * 25.5, lo), lo, e);
}
float t161R(vec2 c) { return !t161G(c) ? 1.0 : texture2D(uT161K, t161U(c)).r; }
float t161HP(vec2 c, vec3 p) {
  float h = t161H(c); ${mode === 1 ? 'return h;' : `if (h > 1e3) return h;
  vec4 t = texture2D(uT161K, t161U(c)); float d = floor(t.b * 255.0 + 0.5) - 128.0;
  if (abs(d) < 0.5) return h;
  float f = t.a > 0.5 ? (p.x - uT161O.x) / ${CELL.toFixed(4)} - c.x : (p.z - uT161O.z) / ${CELL.toFixed(4)} - c.y;
  return h + t161E(c) * d * 0.01 * (clamp(f, 0.0, 1.0) - 0.5);`}
}
float t161P(vec3 p) {
  vec2 c = t161C(p), f = (p.xz - uT161O.xz) / ${CELL.toFixed(4)} - c; float h = t161HP(c, p), w = 0.3 / ${CELL.toFixed(4)};
  ${mode === 1 ? '' : `if (h > 1e3 && t161R(c) > 0.998) {
    vec2 s = vec2(f.x < w ? -1.0 : (f.x > 1.0 - w ? 1.0 : 0.0), f.y < w ? -1.0 : (f.y > 1.0 - w ? 1.0 : 0.0));
    if (s.x != 0.0) h = min(h, t161HP(c + vec2(s.x, 0.0), p)); if (s.y != 0.0) h = min(h, t161HP(c + vec2(0.0, s.y), p)); if (s.x != 0.0 && s.y != 0.0) h = min(h, t161HP(c + s, p));
  }`}
  return h;
}
`;
// (the vertex side: the low tops lifted to their cell's height of the moment; the rest as CUT_V)
const cutV2 = (NI, NJ, mode) => mode !== 2 ? CUT_V : ['attribute vec2 aT161; uniform vec3 uT161O; uniform sampler2D uT161S; varying vec3 vT161W; varying vec3 vT161N; varying vec2 vT161A;\n',
  `\nvT161W = (modelMatrix * vec4(transformed, 1.0)).xyz; vT161N = normalize(mat3(modelMatrix) * normal); vT161A = aT161;
{ vec2 c = aT161.x > 0.5 ? floor(aT161 - 0.5) : floor((vT161W.xz - uT161O.xz) / ${CELL.toFixed(4)});
  vec4 s = texture2D(uT161S, (c + 0.5) / vec2(${NI}.0, ${NJ}.0));
  if (s.r > 0.002 && s.r < 0.998) { float e = s.r * s.r * (3.0 - 2.0 * s.r); vT161W.y = mix(max(s.g * 25.5, vT161W.y), vT161W.y, e); mvPosition = viewMatrix * vec4(vT161W, 1.0); gl_Position = projectionMatrix * mvPosition; } }`];
function cutaway(m, U, NI, NJ, mode = 0) {
  const prev = m.onBeforeCompile, prevKey = m.customProgramCacheKey;
  const V = CUTDANCE ? cutV2(NI, NJ, mode) : CUT_V, FS = CUTDANCE ? cutF2 : cutF, ck = CUTDANCE ? 'cd' : '';
  m.onBeforeCompile = (sh, r) => {
    if (prev !== THREE.Material.prototype.onBeforeCompile) prev.call(m, sh, r);
    Object.assign(sh.uniforms, U);
    sh.vertexShader = V[0] + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>' + V[1]);
    const lit = TLIGHT && m.lights !== false && m.isMeshStandardMaterial;   // (its functions after the cutaway's: they read its uT161O)
    sh.fragmentShader = FS(NI, NJ, mode) + (lit ? LIGHT_F(NI, NJ, CELL) : '') + sh.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>' + cutDiscard(mode));
    if (lit) sh.fragmentShader = lightIn(sh.fragmentShader);
  };
  m.customProgramCacheKey = () => `t161cut${mode}${ck}${TLIGHT ? 'tl' : ''}|${NI}x${NJ}|` + (prevKey !== THREE.Material.prototype.customProgramCacheKey ? prevKey.call(m) : '');
  m.userData.t161Mode = mode;   // (tests/cutdance1912.mjs: a ray's hit on this material is cut as the shader cuts it)
  // (its shadow: the sun's shadow pass draws the same cut, or the walls taken away still shade the floor in front)
  const d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  d.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = V[0] + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>' + V[1]);
    sh.fragmentShader = FS(NI, NJ, mode) + sh.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>' + cutDiscard(mode));
  };
  d.customProgramCacheKey = () => `t161depth${mode}${ck}|${NI}x${NJ}`;
  // (the low tops and the faces between cast none: a knee-high ledge's shadow is not worth a pass, and theirs showed
  //  as hairlines)
  if (mode >= 2) m.userData.noShadow = true; else m.userData.t161Depth = d;
  return m;
}
// a value given at a mass's edge cells (-1 elsewhere) spread into the mass: first along the rows, each run between two
// edges taking one of theirs (pick: Math.min or Math.max) whole, then along the columns, then to whatever is left; so
// where two values meet, they meet along a row or a column (a straight line in the picture), not on a diagonal stair
function spread(arr, ok, pick, NI, NJ) {
  for (const [outer, inner, at] of [[NJ, NI, (r, s) => [s, r]], [NI, NJ, (r, s) => [r, s]]]) {
    for (let r = 0; r < outer; r++) {
      let s = 0;
      while (s < inner) {
        const [i, j] = at(r, s);
        if (!ok(i, j) || arr[j * NI + i] >= 0) { s++; continue; }
        let e = s; while (e < inner) { const [x, z] = at(r, e); if (!ok(x, z) || arr[z * NI + x] >= 0) break; e++; }
        const vals = [];
        for (const t of [s - 1, e]) { if (t < 0 || t >= inner) continue; const [x, z] = at(r, t); if (ok(x, z) && arr[z * NI + x] >= 0) vals.push(arr[z * NI + x]); }
        if (vals.length) { const v = vals.reduce((p, q) => pick(p, q)); for (let t = s; t < e; t++) { const [x, z] = at(r, t); arr[z * NI + x] = v; } }
        s = e + 1;
      }
    }
  }
  let q = []; for (let n = 0; n < NI * NJ; n++) if (arr[n] >= 0) q.push(n);
  while (q.length) { const nq = []; for (const n of q) { const i = n % NI, j = (n / NI) | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { if (!ok(i + a, j + b)) continue; const m = (j + b) * NI + i + a; if (arr[m] < 0) { arr[m] = arr[n]; nq.push(m); } } } q = nq; }
}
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

// the thick masses' rock tops (FIXES-1712c): the temple's own masonry fallen in and choked with grit, a tile of 2.6 m:
// broken blocks of slate and sandstone, lit on their upper edges, in dust and gravel (our own drawing)
let rockTexC = null;
function rockTex() {
  if (rockTexC) return rockTexC;
  let seed = 7; const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  rockTexC = canvasTex(256, 256, (x, S) => {
    x.fillStyle = '#4a4239'; x.fillRect(0, 0, S, S);
    for (let n = 0; n < 900; n++) { const c = 50 + r() * 40; x.fillStyle = `rgba(${c + 14},${c + 6},${c - 4},0.55)`; x.fillRect(r() * S, r() * S, 2 + r() * 3, 2 + r() * 2); }
    const tones = [[112, 104, 94], [96, 90, 84], [138, 118, 90], [120, 102, 80], [84, 80, 78]];
    for (let n = 0; n < 46; n++) {
      const px = r() * S, py = r() * S, w = 14 + r() * 30, h = 9 + r() * 18, a = (r() - 0.5) * 1.2, t = tones[(r() * tones.length) | 0], k = 0.8 + r() * 0.35;
      const pts = []; for (let q = 0; q < 6; q++) { const u = [[-1, -1], [0.1, -1.1], [1, -0.9], [1.05, 1], [-0.2, 1.05], [-1, 0.8]][q]; pts.push([u[0] * w / 2 * (0.85 + r() * 0.2), u[1] * h / 2 * (0.85 + r() * 0.2)]); }
      for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) {
        if (px + ox < -40 || px + ox > S + 40 || py + oy < -40 || py + oy > S + 40) continue;
        x.save(); x.translate(px + ox, py + oy); x.rotate(a);
        const path = () => { x.beginPath(); pts.forEach(([u, v], q) => (q ? x.lineTo(u, v) : x.moveTo(u, v))); x.closePath(); };
        x.fillStyle = 'rgba(20,16,12,0.55)'; x.save(); x.translate(3, 3); path(); x.fill(); x.restore();   // (its shadow in the grit)
        x.fillStyle = `rgb(${t[0] * k | 0},${t[1] * k | 0},${t[2] * k | 0})`; path(); x.fill();
        x.strokeStyle = `rgba(235,215,180,0.45)`; x.lineWidth = 2; x.beginPath(); x.moveTo(pts[5][0], pts[5][1]); x.lineTo(pts[0][0], pts[0][1]); x.lineTo(pts[1][0], pts[1][1]); x.lineTo(pts[2][0], pts[2][1]); x.stroke();
        x.strokeStyle = 'rgba(25,20,15,0.6)'; x.beginPath(); x.moveTo(pts[2][0], pts[2][1]); x.lineTo(pts[3][0], pts[3][1]); x.lineTo(pts[4][0], pts[4][1]); x.stroke();
        if (r() < 0.4) { x.strokeStyle = 'rgba(30,24,18,0.5)'; x.lineWidth = 1; x.beginPath(); x.moveTo(-w * 0.3, -h * 0.2); x.lineTo(w * 0.1, h * 0.1); x.lineTo(w * 0.3, h * 0.35); x.stroke(); }
        x.restore();
      }
    }
  });
  rockTexC.wrapS = rockTexC.wrapT = THREE.RepeatWrapping; rockTexC.needsUpdate = true;
  return rockTexC;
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

// CUTDANCE-1912: the plan's floor parted into its spaces, once a room. fl(i, j): a floor he walks (not a wall top).
// The halls: the cells a 5 x 5 square of floor covers, split where a hall narrows (a watershed over each cell's
// distance to the nearest wall: two parts stay apart where the way between them is at least 2 cells narrower than both
// are wide), a hall under 16 cells given to its neighbour. The corridors: each run of floor left over; one of NOOK
// cells or less (a doorway's depth, an alcove, the strip between a block and a wall) belongs to the space beside it.
// reg: each floor cell's space (-1 none); def: the cells that set a space's cut (a hall's wide floor, a corridor's
// own; a nook's none: it is its space's only while he is in it)
function halls1912(NI, NJ, fl) {
  const N = NI * NJ, R0 = 2, PERS = 2, NOOK = 12, MINH = 16, N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const F = (i, j) => i >= 0 && j >= 0 && i < NI && j < NJ && fl(i, j);
  const O = new Uint8Array(N);
  for (let j = 0; j < NJ; j++) for (let i = 0; i < NI; i++) {
    let ok = true; for (let b = -R0; b <= R0 && ok; b++) for (let a = -R0; a <= R0; a++) if (!F(i + a, j + b)) { ok = false; break; }
    if (ok) for (let b = -R0; b <= R0; b++) for (let a = -R0; a <= R0; a++) O[(j + b) * NI + i + a] = 1;
  }
  // (each floor cell's distance to the nearest wall, the grid's edge a wall)
  const d = new Int32Array(N).fill(-1), q = [];
  for (let n = 0; n < N; n++) if (!F(n % NI, (n / NI) | 0)) { d[n] = 0; q.push(n); }
  for (let n = 0; n < N; n++) { const i = n % NI, j = (n / NI) | 0; if (d[n] < 0 && (i === 0 || j === 0 || i === NI - 1 || j === NJ - 1)) { d[n] = 1; q.push(n); } }
  for (let h = 0; h < q.length; h++) { const n = q[h], i = n % NI, j = (n / NI) | 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const x = i + a, z = j + b; if (x < 0 || z < 0 || x >= NI || z >= NJ) continue; const m = z * NI + x; if (d[m] < 0) { d[m] = d[n] + 1; q.push(m); } } }
  const par = new Int32Array(N).fill(-1), peak = new Int32Array(N);
  const find = (n) => { while (par[n] !== n) { par[n] = par[par[n]]; n = par[n]; } return n; };
  const order = []; for (let n = 0; n < N; n++) if (O[n]) order.push(n);
  order.sort((p, r) => d[r] - d[p] || p - r);
  for (const n of order) {
    const i = n % NI, j = (n / NI) | 0, rs = new Set();
    for (const [a, b] of N4) { const x = i + a, z = j + b; if (x < 0 || z < 0 || x >= NI || z >= NJ) continue; const m = z * NI + x; if (par[m] >= 0) rs.add(find(m)); }
    if (!rs.size) { par[n] = n; peak[n] = d[n]; continue; }
    const L = [...rs].sort((p, r) => peak[r] - peak[p] || p - r), top = L[0]; par[n] = top;
    for (const r of L.slice(1)) if (peak[r] < d[n] + PERS) par[r] = top;
  }
  const reg = new Int16Array(N).fill(-1), def = new Int16Array(N).fill(-1), ids = new Map(); let nr = 0;
  for (const n of order) { const r = find(n); if (!ids.has(r)) ids.set(r, nr++); reg[n] = ids.get(r); }
  const count = (r) => { let c = 0; for (let n = 0; n < N; n++) if (reg[n] === r) c++; return c; };
  // (the side a few cells share most with: their neighbour's space, in which = test on the neighbour's space)
  const touch = (cells, which) => { const t = new Map(); for (const n of cells) { const i = n % NI, j = (n / NI) | 0; for (const [a, b] of N4) { const x = i + a, z = j + b; if (x < 0 || z < 0 || x >= NI || z >= NJ) continue; const r = reg[z * NI + x]; if (r >= 0 && !cells.includes(z * NI + x) && which(r)) t.set(r, (t.get(r) || 0) + 1); } } let best = -1, bn = 0; for (const [r, c] of t) if (c > bn || (c === bn && r < best)) { best = r; bn = c; } return best; };
  for (let r = 0; r < nr; r++) { const c = count(r); if (c && c < MINH) { const cells = []; for (let n = 0; n < N; n++) if (reg[n] === r) cells.push(n); const to = touch(cells, (x) => x !== r); if (to >= 0) for (const n of cells) reg[n] = to; } }
  const nh = nr;
  for (let n = 0; n < N; n++) if (reg[n] >= 0) def[n] = reg[n];
  // the corridors
  const nooks = [];
  for (let j = 0; j < NJ; j++) for (let i = 0; i < NI; i++) {
    const n0 = j * NI + i; if (!F(i, j) || reg[n0] >= 0) continue;
    const id = nr++, cells = [n0]; reg[n0] = id;
    for (let h = 0; h < cells.length; h++) { const n = cells[h], a0 = n % NI, b0 = (n / NI) | 0; for (const [a, b] of N4) { const x = a0 + a, z = b0 + b; if (!F(x, z) || reg[z * NI + x] >= 0 || O[z * NI + x]) continue; reg[z * NI + x] = id; cells.push(z * NI + x); } }
    if (cells.length <= NOOK) nooks.push([id, cells]); else for (const n of cells) def[n] = id;
  }
  for (const [id, cells] of nooks) {
    let to = touch(cells, (r) => r < nh); if (to < 0) to = touch(cells, (r) => r !== id && !nooks.some((k) => k[0] === r));
    if (to >= 0) for (const n of cells) reg[n] = to; else for (const n of cells) def[n] = id;
  }
  return { reg, def, n: nr, nh };
}

// ---------------------------------------------------------------- a room from its grid
function gridRoom(B, room, o = {}) {
  const G = planGrid(T161_GRID[room]), { H, NI, NJ, wall } = G, R = B.room, k = B.k, physics = B.physics;
  const X = (i) => (i - NI / 2) * CELL, Z = (j) => (j - NJ / 2) * CELL;
  const v = (i, j) => (i < 0 || j < 0 || i >= NI || j >= NJ ? -1 : H[j][i]);
  const isW = (i, j) => { const h = v(i, j); return h >= 0 && wall(h, i, j); };
  const isF = (i, j) => { const h = v(i, j); return h >= 0 && !wall(h, i, j); };
  const Y = (i, j) => Math.max(0, v(Math.floor(i), Math.floor(j))) * LAYER;
  const W = (i, j) => ({ x: B.cx + X(i), z: B.cz + Z(j) });
  // ---- which floors are walls: the blocks he can never stand on, standing well over the floor beside them (the plan's
  // wall tops); the rest he walks or could
  const comp = new Int32Array(NI * NJ).fill(-1), sizes = [];
  for (let j = 0; j < NJ; j++) for (let i = 0; i < NI; i++) {
    if (!isF(i, j) || comp[j * NI + i] >= 0) continue;
    const id = sizes.length, q = [[i, j]]; comp[j * NI + i] = id; let n = 0;
    while (q.length) { const [a, b] = q.pop(); n++; for (const [da, db] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = a + da, z = b + db; if (!isF(x, z) || comp[z * NI + x] >= 0 || Math.abs(H[z][x] - H[b][a]) > 1) continue; comp[z * NI + x] = id; q.push([x, z]); } }
    sizes.push(n);
  }
  const mainC = sizes.indexOf(Math.max(...sizes));
  // (DOORS-2312: a second large floor he walks, the lower hall's east floor with the snakes' court, counts as the main one
  //  does: the raised blocks round it were taken for floors, never cut, and hid the court's stair and the hatch)
  const walked = (c) => c === mainC || (DOORS2312 && sizes[c] >= 200);
  const nearMain = (i, j, r) => { let m = -1; for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) { const x = i + a, z = j + b; if (isF(x, z) && walked(comp[z * NI + x])) m = Math.max(m, H[z][x] * LAYER); } return m; };
  const tall = new Uint8Array(NI * NJ);
  for (let j = 0; j < NJ; j++) for (let i = 0; i < NI; i++) if (isF(i, j) && !walked(comp[j * NI + i])) { const m = nearMain(i, j, 2); if (m >= 0 && H[j][i] * LAYER > m + 1.2) tall[j * NI + i] = 1; }
  // (and a raised block standing over such a second floor is one wall top all along it, not only within two cells of that
  //  floor: the rest of it was taken for a floor, the rock round it cut KNEE over that, 3.9 m over the hatch's corner)
  if (DOORS2312) {
    const block = new Set(), second = (i, j) => { for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) if (isF(i + a, j + b)) { const c = comp[(j + b) * NI + i + a]; if (c !== mainC && walked(c)) return true; } return false; };
    for (let j = 0; j < NJ; j++) for (let i = 0; i < NI; i++) if (tall[j * NI + i] && second(i, j)) block.add(comp[j * NI + i]);
    if (block.size) for (let n = 0; n < NI * NJ; n++) if (block.has(comp[n])) tall[n] = 1;
  }
  const isD = (i, j) => i >= 0 && j >= 0 && i < NI && j < NJ && (v(i, j) < 0 || isW(i, j));
  const cuts = (i, j) => isD(i, j) || (i >= 0 && j >= 0 && i < NI && j < NJ && tall[j * NI + i] === 1);
  // each wall's low height: KNEE over the highest floor (not a wall top) beside it; spread to the cells far from one
  const lowOf = new Float32Array(NI * NJ).fill(-1);
  const nearF = (i, j, r) => { let m = -1; for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) { const x = i + a, z = j + b; if (isF(x, z) && !tall[z * NI + x]) m = Math.max(m, H[z][x] * LAYER); } return m; };
  // (CUTDANCE-1912: a wall between two floors more than 1.2 m apart is cut to KNEE over the lower one, not the higher:
  //  cut over the higher, it stood 2 m and more over him on the lower side, his head behind it; the higher floor's edge
  //  shows its own cut face down to it)
  const nearFlo = (i, j, r) => { let m = 1e9; for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) { const x = i + a, z = j + b; if (isF(x, z) && !tall[z * NI + x]) m = Math.min(m, H[z][x] * LAYER); } return m; };
  for (let j = 0; j < NJ; j++) for (let i = 0; i < NI; i++) if (cuts(i, j)) { const m = nearF(i, j, 1); if (m >= 0) { const lo = CUTDANCE ? nearFlo(i, j, 1) : m; lowOf[j * NI + i] = (m - lo > 1.2 ? lo : m) + KNEE; } }
  spread(lowOf, cuts, Math.min, NI, NJ);
  // (TEMPLEHALLS-2212: the solid rock between the lower hall's parts is cut to the lowest wall's height within ten cells
  //  behind it: spread from its row's ends it stood 5 m over the way to the steel doors, and hid him there)
  if (THALLS && room === 'butemple') {
    const src = lowOf.slice(), rock = (i, j) => isD(i, j) && nearF(i, j, 1) < 0;
    for (let j = 0; j < NJ; j++) for (let i = 0; i < NI; i++) if (rock(i, j)) { let m = src[j * NI + i]; for (let b = 0; b <= 10; b++) for (let a = 0; a <= 10; a++) if (isD(i - a, j - b) && !rock(i - a, j - b)) { const l = src[(j - b) * NI + i - a]; if (l >= 0) m = Math.min(m, l); } lowOf[j * NI + i] = m; }
  }
  const KT = new Uint8Array(NI * NJ * 4);
  for (let n = 0; n < NI * NJ; n++) { const i = n % NI, j = (n / NI) | 0; KT[n * 4] = cuts(i, j) && lowOf[n] >= 0 ? Math.min(254, Math.round(lowOf[n] / 0.05)) : 255; KT[n * 4 + 1] = Math.min(255, Math.round(Math.max(0, v(i, j)) * LAYER / 0.05)); KT[n * 4 + 2] = 128; KT[n * 4 + 3] = 255; }
  const ktex = new THREE.DataTexture(KT, NI, NJ, THREE.RGBAFormat); ktex.magFilter = ktex.minFilter = THREE.NearestFilter; ktex.needsUpdate = true;
  // the cutaway's uniforms, the room's own (its materials cloned from the shared ones): see the cutaway above
  const U = { uT161: { value: new THREE.Vector4(-1e6, 0, o.cutaway === false ? 0 : 1, 0) }, uT161O: { value: new THREE.Vector3(B.cx + X(0), 0, B.cz + Z(0)) }, uT161K: { value: ktex } };
  // (CUTDANCE-1912: each cell's state, r how far it is cut, g its full height / 0.1 m; filled once the tops are known)
  const ST = new Uint8Array(NI * NJ * 4), stex = new THREE.DataTexture(ST, NI, NJ, THREE.RGBAFormat);
  stex.magFilter = stex.minFilter = THREE.NearestFilter; stex.needsUpdate = true;
  if (CUTDANCE) U.uT161S = { value: stex };
  if (TLIGHT) U.uT161L = { value: lampTexture(NI, NJ) };
  // (out of the draw batches: a batch draws its pieces with a folded twin of their material, without the cut)
  const cutM = (m, mode = 0) => { const c = m.clone(); delete c.userData.vcKey; delete c.userData.twin; delete c.userData.batchSafe; c.userData.noBatch = true; cutaway(c, U, NI, NJ, mode); return c; };
  // (the Kit's meshes of the cut materials take their cut shadow when it flushes: before the shadow batches are made)
  { const flush = k.flush.bind(k); k.flush = (...a) => { const r = flush(...a); B.group.traverse((o) => { if (o.isMesh && o.material?.userData?.t161Depth) o.customDepthMaterial = o.material.userData.t161Depth; }); return r; }; }
  o = bu2612(room, o, B, { NI, NJ, isD });   // (TEX-2612: the hall's cut stone, laid when the kit flushes: butex2612.js; ?tex2612=old)
  const ft = o.frieze || friezeTex(); ft.wrapS = THREE.RepeatWrapping;
  const stoneCap = o.cap || wears('temple', 'cap', () => MAT.stone('sand', 1)), capM = cutM(stoneCap);
  // (the review, 17.12: the cut walls' tops in a darker stone than the caps; the thick masses' insides an unlit dark
  //  rock, the halls lit rooms in the dark as LBA2's; the floors' step edges a kerb)
  const tone = (m, s) => { const t = m.clone(); t.color = m.color.clone().multiplyScalar(s); return t; };
  // (FIXES-1712c: the rock tops a dim fallen-stone texture of their own, a little lighter: at the steel doors half the
  //  frame was a black hole)
  const rockM = new THREE.MeshBasicMaterial({ map: rockTex(), color: o.rockC || '#6a5e4e' });
  rockM.userData.tile = 2.6; rockM.vertexColors = true; rockM.userData.t161Fade = true;
  const M = { floor: cutM(o.floor || MAT.stone('grey', 3)), wall: cutM(o.wall || MAT.stone('slate', 2)), cap: capM,
    plinth: cutM(o.trim || MAT.stone('grey', 1)), trimCap: capM, frieze: cutM(MAT.map(ft, 0.9)), dark: cutM(MAT.flat('#07060a', 0.95)), lowTop: cutM(tone(stoneCap, 0.58), 2), kerb: cutM(tone(stoneCap, 0.8)), rock: cutM(rockM), rockLow: cutM(rockM, 2), rockSec: cutM(rockM, 3), section: cutM(o.wall || MAT.stone('slate', 2), 3), sectionF: cutM(o.floor || MAT.stone('grey', 3), 3), post: o.post ? cutM(o.post) : capM,
    capLo: capM, pillar: cutM(o.post || stoneCap, 1), quoin: cutM(o.post || stoneCap) };
  // floors: a column per rectangle of one height, down into the dark; a brick each to stand on (the wall tops: a stone
  // cap round their edge)
  for (const r of rects(NI, NJ, (i, j) => (isF(i, j) ? H[j][i] + (tall[j * NI + i] ? '|' + lowOf[j * NI + i].toFixed(2) : '') : null))) {
    const top = parseInt(r.k) * LAYER, w = r.w * CELL, d = r.h * CELL, cx = X(r.i + r.w / 2), cz = Z(r.j + r.h / 2);
    B.col(cx, cz, w / 2 + 0.06, d / 2 + 0.06, top, { seeThrough: true });
  }
  // ---- the masonry: the walls and the solid between the halls (the plan's void) are one mass, the halls cut out of
  // it, so the room reads as a cutaway model with no dark holes. Each cell's top: WALL_UP over the highest floor within
  // two cells (a wall's own height if lower); cells further from any floor take their nearest neighbour's.
  const capOf = new Float32Array(NI * NJ).fill(-1);
  const near = (i, j, r) => { let m = -1; for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (isF(i + a, j + b)) m = Math.max(m, H[j + b][i + a] * LAYER); return m; };
  for (let j = 0; j < NJ; j++) for (let i = 0; i < NI; i++) {
    if (!isD(i, j)) continue;
    const m2 = near(i, j, 2);
    if (m2 >= 0) capOf[j * NI + i] = isW(i, j) ? Math.min(H[j][i] * LAYER, m2 + WALL_UP) : m2 + WALL_UP;
  }
  spread(capOf, isD, Math.max, NI, NJ);
  for (let n = 0; n < NI * NJ; n++) if (lowOf[n] > capOf[n] && isD(n % NI, (n / NI) | 0)) { lowOf[n] = capOf[n]; KT[n * 4] = Math.min(254, Math.round(capOf[n] / 0.05)); }
  const cap = (i, j) => capOf[j * NI + i];
  // ---- the thick masses (the review, 17.12): a mass cell with no floor round it (its eight neighbours) is the dark
  // rock between the halls, not a wall: an unlit dark top; only the ring next to the floors is drawn as a wall with its cap
  const deep = new Uint8Array(NI * NJ);
  for (let j = 0; j < NJ; j++) for (let i = 0; i < NI; i++) {
    if (!isD(i, j) || cap(i, j) < 0) continue;
    let e = false; for (let b = -1; b <= 1 && !e; b++) for (let a = -1; a <= 1; a++) if ((a || b) && isF(i + a, j + b)) { e = true; break; }
    if (!e) deep[j * NI + i] = 1;
  }
  const isDeep = (i, j) => i >= 0 && j >= 0 && i < NI && j < NJ && deep[j * NI + i] > 0;
  // its top a little under the caps round it, so the caps stand proud of it as the walls' tops; the rock fades to black
  // over its first few metres from the halls (the room stands in the dark, as LBA2's)
  const fade = new Float32Array(NI * NJ).fill(1), dist = new Int32Array(NI * NJ).fill(-1);
  {
    const q = [];
    for (let n = 0; n < NI * NJ; n++) { if (deep[n]) capOf[n] -= 0.35; else { dist[n] = 0; q.push(n); } }
    for (let h = 0; h < q.length; h++) { const n = q[h], i = n % NI, j = (n / NI) | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = i + a, z = j + b; if (x < 0 || z < 0 || x >= NI || z >= NJ) continue; const m = z * NI + x; if (dist[m] < 0) { dist[m] = dist[n] + 1; q.push(m); } } }
    // (FIXES-1712c: the first metres of it read as fallen stone in the halls' light, not a black hole beside them:
    //  a lighter rock, its first metre or two clear, then fading to black over ~5 m as before)
    for (let n = 0; n < NI * NJ; n++) if (deep[n]) fade[n] = Math.pow(Math.max(0, Math.min(1, 1 - (dist[n] - 1) / 5.5)), 1.7);
  }
  const fadeAt = (x, z) => {   // (at a cell corner: the four cells round it)
    const ci = Math.round(x / CELL + NI / 2), cj = Math.round(z / CELL + NJ / 2); let s = 0, n = 0;
    let rim = false;
    for (const [a, b] of [[-1, -1], [0, -1], [-1, 0], [0, 0]]) { const i = ci + a, j = cj + b; if (i >= 0 && j >= 0 && i < NI && j < NJ) { s += fade[j * NI + i]; n++; if (!deep[j * NI + i]) rim = true; } }
    // (FIXES-1712c: its edge along the walls' caps catches the light, a lit lip round each hall)
    return n ? (s / n) * (rim ? 1.5 : 1) : 0;
  };
  // where a wall steps diagonally across the grid (a stair of corners, each with floor on two sides), each corner is
  // cut on the diagonal: a 45-degree face, its floor half a floor; the run reads as one straight wall, not saw teeth
  const DIRS = [[1, 1], [1, -1], [-1, 1], [-1, -1]], S2 = Math.SQRT1_2;
  const corner = (i, j, sx, sz) => isD(i, j) && !isDeep(i, j) && cap(i, j) >= 0 && isF(i + sx, j) && isF(i, j + sz) && isF(i + sx, j + sz)
    && !tall[j * NI + i + sx] && !tall[(j + sz) * NI + i] && H[j][i + sx] === H[j + sz][i] && H[j + sz][i + sx] === H[j][i + sx]
    && isD(i - sx, j) && isD(i, j - sz) && cap(i, j) > H[j][i + sx] * LAYER + 0.3;
  const cham = new Int8Array(NI * NJ);
  for (let j = 0; j < NJ; j++) for (let i = 0; i < NI; i++) for (let d = 0; d < 4; d++) {
    const [sx, sz] = DIRS[d];
    if (corner(i, j, sx, sz) && (corner(i + sx, j - sz, sx, sz) || corner(i - sx, j + sz, sx, sz))) { cham[j * NI + i] = d + 1; break; }
  }
  const chamAt = (i, j) => i >= 0 && j >= 0 && i < NI && j < NJ && cham[j * NI + i] > 0;
  const chamGeo = (i, j) => {
    const [sx, sz] = DIRS[cham[j * NI + i] - 1], xa = X(sx > 0 ? i + 1 : i), xb = X(sx > 0 ? i : i + 1), za = Z(sz > 0 ? j + 1 : j), zb = Z(sz > 0 ? j : j + 1);
    return { sx, sz, F: [xa, za], Wc: [xb, zb], P: [xa, zb], Q: [xb, za], nh: H[j][i + sx] * LAYER };
  };
  // ---- the stairs' side walls (FIXES-1712c): beside a flight (three or more steps of one layer along a row or a
  // column) the walls' tops and their cut low tops stepped down a cell at a time with it, a saw of teeth in the play
  // camera. Along each such side the cells between the flight's top and foot now slope as one wall, a straight stringer
  // from the wall's height over the landing above to its height over the landing below (the walls and rock a few cells
  // out as well, each line its own). capS / lowS: cell → [axis (0 x, 1 z), height at its low edge, at its high edge]
  const capS = new Map(), lowS = new Map();
  {
    const good = (i, j) => isD(i, j) && !chamAt(i, j) && cap(i, j) >= 0;
    // a line of values along the axis (s: the cell's place, v: its height): each edge between two cells a step of up
    // to two layers apart at their mean, so a cell runs from one edge's height to the next (a flight's side one slope,
    // eased into the landings); a bigger step stays a step. Only the cells that slope; null if none
    const fit = (seq) => {
      // (a cell higher or lower than both its neighbours, a pier between two runs, stays flat: no roof or trough on it)
      const thr = 2 * LAYER + 0.02, dv = (k, m) => (m < 0 || m >= seq.length ? 0 : seq[m].v - seq[k].v);
      const ext = (k) => k >= 0 && k < seq.length && dv(k, k - 1) * dv(k, k + 1) > 1e-4;
      const ed = (k) => (k <= 0 || k >= seq.length || Math.abs(seq[k].v - seq[k - 1].v) > thr || ext(k) || ext(k - 1) ? null : (seq[k].v + seq[k - 1].v) / 2);
      const out = [];
      for (let k = 0; k < seq.length; k++) { const y0 = ed(k) ?? seq[k].v, y1 = ed(k + 1) ?? seq[k].v; if (Math.abs(y0 - seq[k].v) > 0.005 || Math.abs(y1 - seq[k].v) > 0.005) out.push([seq[k].s, y0, y1]); }
      return out.length ? out : null;
    };
    const seen = new Set();
    for (const [ax, ux, uz] of [[0, 1, 0], [1, 0, 1]]) {
      const fl = (a, b) => isF(a, b) && !tall[b * NI + a];
      const rise = (a, b) => (fl(a, b) && fl(a + ux, b + uz) ? H[b + uz][a + ux] - H[b][a] : 0);
      for (let j = 0; j < NJ; j++) for (let i = 0; i < NI; i++) {
        const d = rise(i, j); if (Math.abs(d) !== 1 || rise(i - ux, j - uz) === d) continue;
        let n = 0; while (rise(i + ux * n, j + uz * n) === d) n++;
        if (n < 3) continue;
        const s0 = ax ? j : i, s1 = s0 + n, mid = (s0 + s1) >> 1;
        for (const side of [-1, 1]) for (let kk = 1; kk <= 4; kk++) {
          const at = (s) => (ax ? [i + side * kk, s] : [s, j + side * kk]);
          if (!good(...at(mid))) break;
          const key = ax + ':' + (ax ? i + side * kk : j + side * kk) + ':' + s0; if (seen.has(key)) continue; seen.add(key);
          // (the run of wall cells along the side, round the flight and a few cells past it)
          let a = mid, b = mid; while (a > s0 - 4 && good(...at(a - 1))) a--; while (b < s1 + 4 && good(...at(b + 1))) b++;
          const cells = []; for (let s = a; s <= b; s++) { const [ci, cj] = at(s); cells.push({ s, n: cj * NI + ci, i: ci, j: cj }); }
          const tops = fit(cells.map((c) => ({ s: c.s, v: capOf[c.n] })));
          // (never lower than a man over the floor beside it)
          const flo = (c) => { let m = -1; for (const [p, q] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (isF(c.i + p, c.j + q)) m = Math.max(m, H[c.j + q][c.i + p] * LAYER); return m; };
          if (tops && tops.every(([s, y0, y1]) => Math.min(y0, y1) > flo(cells[s - a]) + 1.9)) for (const [s, y0, y1] of tops) capS.set(cells[s - a].n, [ax, y0, y1]);
          const lows = cells.every((c) => lowOf[c.n] >= 0) ? fit(cells.map((c) => ({ s: c.s, v: lowOf[c.n] }))) : null;
          if (lows) {
            // (the cutaway's texture: r its middle, b its rise across the cell, a its axis; the geometry the same rounded values)
            const q = lows.map(([s, y0, y1]) => { const rq = Math.max(0, Math.min(254, Math.round((y0 + y1) / 2 / 0.05))), dq = Math.max(-127, Math.min(126, Math.round((y1 - y0) / 0.01))); return [s, rq, dq, rq * 0.05 - dq * 0.005, rq * 0.05 + dq * 0.005]; });
            const topC = (c, e) => { const t = capS.get(c.n); return t ? t[1 + e] : capOf[c.n]; };
            if (q.every(([s, , , y0, y1]) => { const c = cells[s - a]; return y0 <= topC(c, 0) + 0.01 && y1 <= topC(c, 1) + 0.01 && Math.min(y0, y1) > flo(c) + 0.2; })) {
              for (const [s, rq, dq, y0, y1] of q) { const n = cells[s - a].n; lowS.set(n, [ax, y0, y1]); KT[n * 4] = rq; KT[n * 4 + 2] = 128 + dq; KT[n * 4 + 3] = ax ? 0 : 255; }
            }
          }
        }
      }
    }
    ktex.needsUpdate = true;
  }
  // (CUTDANCE-1912: each cell's full height, the height its walls slide from: a wall's top, a wall top's (a raised
  //  block's) floor, 0.6 m over either for what stands on it; a floor's pillars at most 6 m over it)
  for (let n = 0; n < NI * NJ; n++) {
    const i = n % NI, j = (n / NI) | 0, sl = capS.get(n);
    const top = isF(i, j) ? H[j][i] * LAYER + (tall[n] ? 0.6 : 6.4) : isD(i, j) && capOf[n] >= 0 ? (sl ? Math.max(sl[1], sl[2]) : capOf[n]) + 0.6 : 0;
    ST[n * 4 + 1] = Math.max(0, Math.min(255, Math.ceil(top / 0.1)));
  }
  const halls = halls1912(NI, NJ, (i, j) => isF(i, j) && !tall[j * NI + i]);
  // a cell's walls that have a low height to be cut to (the cells whose state the test counts)
  const cuttable = new Uint8Array(NI * NJ); for (let n = 0; n < NI * NJ; n++) cuttable[n] = KT[n * 4] < 255 ? 1 : 0;
  // a space's cut: every cell within CUT_K toward the camera of one of its def cells (a sum over the cells' squares)
  const masks = new Map();
  const maskOf = (r) => {
    if (masks.has(r)) return masks.get(r);
    const W1 = NI + 1, S = new Int32Array(W1 * (NJ + 1));
    for (let j = 0; j < NJ; j++) for (let i = 0; i < NI; i++) S[(j + 1) * W1 + i + 1] = (halls.def[j * NI + i] === r ? 1 : 0) + S[j * W1 + i + 1] + S[(j + 1) * W1 + i] - S[j * W1 + i];
    const m = new Uint8Array(NI * NJ);
    // (and every cell wholly in front of the space, its i + j past the space's nearest cell's by 2 or more: the masses
    //  in the picture's foreground, beside the line of sight, which stand in front of no floor of his)
    let far = -1; for (let n = 0; n < NI * NJ; n++) if (halls.def[n] === r) far = Math.max(far, n % NI + ((n / NI) | 0));
    for (let j = 0; j < NJ; j++) for (let i = 0; i < NI; i++) { const i0 = Math.max(0, i - CUT_K), j0 = Math.max(0, j - CUT_K); if (DOORS2312 && (i === 0 || j === 0)) continue; /* (the plan's north and west edge stands before no floor but a doorway's own) */ if (i + j >= far + 2 || S[(j + 1) * W1 + i + 1] - S[j0 * W1 + i + 1] - S[(j + 1) * W1 + i0] + S[j0 * W1 + i0] > 0) m[j * NI + i] = 1; }
    masks.set(r, m); return m;
  };
  // the state: cur (his space), tgt (each cell to be cut), cs (how far each is, 0 … 1)
  // (acc: the cut now. Into a new space its own cut is added; what was cut before stays cut while it is within CUT_NEAR
  //  cells of him (about what the camera shows round him): a wall never stands up again in front of him, only out of
  //  the picture, the next time he goes through a doorway)
  const dance = { cur: -1, ci: -1e9, cj: -1e9, t: null, x: 0, z: 0, tgt: new Uint8Array(NI * NJ), cs: new Float32Array(NI * NJ), acc: new Uint8Array(NI * NJ), moving: false };
  const regAt = (fi, fj) => { const i = Math.floor(fi), j = Math.floor(fj); return i < 0 || j < 0 || i >= NI || j >= NJ ? -1 : halls.reg[j * NI + i]; };
  const nearestReg = (fi, fj) => { let best = -1, bd = 1e9; for (let n = 0; n < NI * NJ; n++) { if (halls.reg[n] < 0) continue; const dd = Math.hypot(n % NI + 0.5 - fi, ((n / NI) | 0) + 0.5 - fj); if (dd < bd) { bd = dd; best = halls.reg[n]; } } return best; };
  const danceTarget = () => {
    const t = dance.tgt; t.set(dance.acc);
    // (beside him: the cells toward the camera his body is seen across)
    for (let b = 0; b <= 6; b++) for (let a = 0; a <= 6; a++) { if (Math.abs(a - b) > 2) continue; const i = dance.ci + a, j = dance.cj + b; if (i >= 0 && j >= 0 && i < NI && j < NJ) t[j * NI + i] = 1; }
    dance.moving = true;
  };
  const danceStep = (h, dt, time) => {
    const fi = (h.x - B.cx) / CELL + NI / 2, fj = (h.z - B.cz) / CELL + NJ / 2;
    const snap = dance.t == null || !(Math.abs(time - dance.t) < 0.5) || Math.hypot(h.x - dance.x, h.z - dance.z) > 2.5;
    const step = snap ? 0 : Math.max(0, Math.min(0.1, time - dance.t)) || (dt || 1 / 60);
    dance.t = time; dance.x = h.x; dance.z = h.z;
    let cur = dance.cur; const here = regAt(fi, fj);
    if (snap || cur < 0) cur = here >= 0 ? here : nearestReg(fi, fj);
    else if (here >= 0 && here !== cur) {
      let keep = false;
      for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1], [1, 0], [-1, 0], [0, 1], [0, -1]]) if (regAt(fi + a * CUT_HYST, fj + b * CUT_HYST) === cur) { keep = true; break; }
      if (!keep) cur = here;
    }
    const ci = Math.floor(fi), cj = Math.floor(fj);
    if (cur !== dance.cur || snap) {
      const m = cur >= 0 ? maskOf(cur) : null;
      if (!m) dance.acc.fill(0); else if (snap) dance.acc.set(m);
      else for (let n = 0; n < NI * NJ; n++) dance.acc[n] = m[n] | (dance.acc[n] && Math.hypot(n % NI + 0.5 - fi, ((n / NI) | 0) + 0.5 - fj) < CUT_NEAR ? 1 : 0);
    }
    if (cur !== dance.cur || ci !== dance.ci || cj !== dance.cj || snap) { dance.cur = cur; dance.ci = ci; dance.cj = cj; danceTarget(); }
    if (!dance.moving && !snap) return;
    const k = snap ? 1 : Math.min(1, step / CUT_T); let mv = false;
    for (let n = 0; n < NI * NJ; n++) {
      const g = dance.tgt[n], c = dance.cs[n]; if (c === g) continue;
      const v2 = g > c ? Math.min(1, c + k) : Math.max(0, c - k); dance.cs[n] = v2; ST[n * 4] = Math.round(v2 * 255); if (v2 !== g) mv = true;
    }
    dance.moving = mv; stex.needsUpdate = true;
  };
  // (tests/cutdance1912.mjs: the cells cut now, as 0/1, either way; a cell's cut height now, as the shader has it)
  const cutApi = {
    cuttable, halls, dance, maskOf,
    cutNow: () => { const out = new Uint8Array(NI * NJ), u = U.uT161.value; if (u.z < 0.5) return out;
      for (let n = 0; n < NI * NJ; n++) out[n] = CUTDANCE ? dance.tgt[n] : (n % NI) + ((n / NI) | 0) > u.x - 0.5 ? 1 : 0; return out; },
    cutH: (i, j, mode = 0) => {
      const u = U.uT161.value; if (u.z < 0.5 || i < 0 || j < 0 || i >= NI || j >= NJ) return Infinity;
      const n = j * NI + i, inn = CUTDANCE ? dance.cs[n] > 0.002 : i + j > u.x - 0.5; if (!inn) return Infinity;
      const lo = mode === 1 ? KT[n * 4 + 1] * 0.05 + KNEE : KT[n * 4] === 255 ? Infinity : KT[n * 4] * 0.05; if (!CUTDANCE || lo === Infinity) return lo;
      const s0 = dance.cs[n], e = s0 * s0 * (3 - 2 * s0); return Math.max(ST[n * 4 + 1] * 0.1, lo) * (1 - e) + lo * e; },
  };
  // a cell's top (and its cut low top) at a point on it: its slope's, or flat
  const slopeAt = (S, n, i, j, x, z, flat) => { const s = S.get(n); if (!s) return flat; const t = Math.min(1, Math.max(0, s[0] ? (z - Z(j)) / CELL : (x - X(i)) / CELL)); return s[1] + (s[2] - s[1]) * t; };
  const CARVE = DOORS2312 ? CARVE2312(room, NI) : null;   // (DOORS-2312: the cells a passage or a shaft stands in place of)
  const capLo = (i, j) => { if (CARVE?.has(j * NI + i)) return -1; const s = capS.get(j * NI + i); return s ? Math.min(s[1], s[2]) : cap(i, j); };
  // the floors and the masonry drawn as one surface over the grid (no faces inside, none on top of another: the
  // cutaway's back faces are the solid's own insides): the tops (floors, the masonry's stone caps), and the sides down
  // to the lower neighbour (the masonry's: brick under a cap course; the wall tops' brick; the floors' own stone)
  {
    const hgt = (i, j) => (isF(i, j) ? H[j][i] * LAYER : isD(i, j) && cap(i, j) >= 0 ? cap(i, j) : YBOT);
    // (a cell's top and its cut low top at a corner (x, z): its stair side's slope, else flat)
    const topAt = (i, j, x, z) => slopeAt(capS, j * NI + i, i, j, x, z, hgt(i, j));
    const lowAt = (i, j, x, z) => slopeAt(lowS, j * NI + i, i, j, x, z, lowOf[j * NI + i]);
    const slopeN = (S, i, j) => { const s = S.get(j * NI + i); if (!s) return [0, 1, 0]; const g = (s[2] - s[1]) / CELL, l = Math.hypot(g, 1); return s[0] ? [0, 1 / l, -g / l] : [-g / l, 1 / l, 0]; };
    const buf = new Map(), quad = (mat, p, n, i, j, nn = n) => {
      let a = buf.get(mat); if (!a) buf.set(mat, (a = { p: [], n: [], c: [] }));
      // (each quad 4 mm wider each way along the ground: where a run's faces or tops meet on a T, no crack of light)
      const cx = (p[0][0] + p[2][0]) / 2, cz = (p[0][2] + p[2][2]) / 2;
      p = p.map(([x, y, z]) => [x + (n[0] ? 0 : Math.sign(x - cx) * 0.004), y, z + (n[2] ? 0 : Math.sign(z - cz) * 0.004)]);
      const [p0, p1, p2, p3] = p, e1 = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]], e2 = [p2[0] - p0[0], p2[1] - p0[1], p2[2] - p0[2]];
      const cr = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]], ok = cr[0] * n[0] + cr[1] * n[1] + cr[2] * n[2] > 0;
      for (const q of ok ? [p0, p1, p2, p0, p2, p3] : [p0, p2, p1, p0, p3, p2]) { a.p.push(...q); a.n.push(...nn); a.c.push(i + 1, j + 1); }
    };
    const tri = (mat, [p0, p1, p2], i, j) => {   // (a top's triangle, facing up)
      let a = buf.get(mat); if (!a) buf.set(mat, (a = { p: [], n: [], c: [] }));
      const ok = (p1[0] - p0[0]) * (p2[2] - p0[2]) - (p1[2] - p0[2]) * (p2[0] - p0[0]) < 0;
      for (const q of ok ? [p0, p1, p2] : [p0, p2, p1]) { a.p.push(...q); a.n.push(0, 1, 0); a.c.push(i + 1, j + 1); }
    };
    const at3 = (p, y) => [p[0], y, p[1]];
    // the tops, a quad a cell (each knows its cell)
    for (let j = 0; j < NJ; j++) for (let i = 0; i < NI; i++) {
      if (!(isF(i, j) || (isD(i, j) && cap(i, j) >= 0)) || CARVE?.has(j * NI + i)) continue;
      const y = hgt(i, j), x0 = X(i), x1 = X(i + 1), z0 = Z(j), z1 = Z(j + 1);
      if (chamAt(i, j)) { const g = chamGeo(i, j); tri(M.cap, [at3(g.Wc, y), at3(g.P, y), at3(g.Q, y)], i, j); tri(M.floor, [at3(g.F, g.nh), at3(g.P, g.nh), at3(g.Q, g.nh)], i, j); continue; }
      const T4 = (x, z) => topAt(i, j, x, z);
      quad(isF(i, j) ? M.floor : isDeep(i, j) ? M.rock : M.cap, [[x0, T4(x0, z0), z0], [x1, T4(x1, z0), z0], [x1, T4(x1, z1), z1], [x0, T4(x0, z1), z1]], [0, 1, 0], i, j, slopeN(capS, i, j));
    }
    for (let j = 0; j < NJ; j++) for (let i = 0; i < NI; i++) {
      const own = isF(i, j) || (isD(i, j) && cap(i, j) >= 0); if (!own || CARVE?.has(j * NI + i)) continue;
      const h = hgt(i, j), D = isD(i, j), dp = isDeep(i, j), side = dp ? M.rock : D || tall[j * NI + i] ? M.wall : M.floor;
      const g = chamAt(i, j) ? chamGeo(i, j) : null, skip = (a, b) => g && ((a === g.sx && !b) || (!a && b === g.sz));
      if (g) {   // the diagonal face
        const n = [g.sx * S2, 0, g.sz * S2], dband = (y0, y1, mat) => quad(mat, [at3(g.P, y0), at3(g.Q, y0), at3(g.Q, y1), at3(g.P, y1)], n, i, j);
        if (h - g.nh > 0.3) { dband(g.nh, h - 0.16, M.wall); dband(h - 0.16, h, M.cap); } else dband(g.nh, h, M.wall);
      }
      for (const [a, b, nx, nz] of [[1, 0, 1, 0], [-1, 0, -1, 0], [0, 1, 0, 1], [0, -1, 0, -1]]) {
        if (skip(a, b)) continue;
        // the edge's two corners, on the side toward the neighbour; this cell's top and the neighbour's at each
        const ex = a > 0 ? X(i + 1) : a < 0 ? X(i) : null, ez = b > 0 ? Z(j + 1) : b < 0 ? Z(j) : null;
        const c0 = ex != null ? [ex, Z(j)] : [X(i), ez], c1 = ex != null ? [ex, Z(j + 1)] : [X(i + 1), ez];
        const t0 = g ? h : topAt(i, j, c0[0], c0[1]), t1 = g ? h : topAt(i, j, c1[0], c1[1]);
        const n0 = Math.min(t0, topAt(i + a, j + b, c0[0], c0[1])), n1 = Math.min(t1, topAt(i + a, j + b, c1[0], c1[1]));
        if (t0 - n0 < 0.001 && t1 - n1 < 0.001) continue;
        const band = (y0, y1, z0, z1, mat) => quad(mat, [[c0[0], y0, c0[1]], [c1[0], z0, c1[1]], [c1[0], z1, c1[1]], [c0[0], y1, c0[1]]], [nx, 0, nz], i, j);
        if (D && !dp && Math.min(t0 - n0, t1 - n1) > 0.3) { band(n0, t0 - 0.16, n1, t1 - 0.16, side); band(t0 - 0.16, t0, t1 - 0.16, t1, M.cap); } else band(n0, t0, n1, t1, side);
      }
      // the cutaway's own: this cell's faces toward a neighbouring wall cut lower than it stands (shown only while
      // that wall is cut, and up to this cell's own low height while this one is too)
      for (const [a, b, nx, nz] of [[1, 0, 1, 0], [-1, 0, -1, 0], [0, 1, 0, 1], [0, -1, 0, -1]]) {
        if (!cuts(i + a, j + b) || skip(a, b)) continue;
        if (lowOf[(j + b) * NI + i + a] < 0) continue;
        const ex = a > 0 ? X(i + 1) : a < 0 ? X(i) : null, ez = b > 0 ? Z(j + 1) : b < 0 ? Z(j) : null;
        const c0 = ex != null ? [ex, Z(j)] : [X(i), ez], c1 = ex != null ? [ex, Z(j + 1)] : [X(i + 1), ez];
        const tp0 = Math.min(g ? h : topAt(i, j, c0[0], c0[1]), topAt(i + a, j + b, c0[0], c0[1])), tp1 = Math.min(g ? h : topAt(i, j, c1[0], c1[1]), topAt(i + a, j + b, c1[0], c1[1]));
        const l0 = lowAt(i + a, j + b, c0[0], c0[1]), l1 = lowAt(i + a, j + b, c1[0], c1[1]); if (l0 >= tp0 - 0.1 && l1 >= tp1 - 0.1) continue;
        quad(dp ? M.rockSec : D || tall[j * NI + i] ? M.section : M.sectionF, [[c0[0], Math.min(l0, tp0), c0[1]], [c1[0], Math.min(l1, tp1), c1[1]], [c1[0], tp1, c1[1]], [c0[0], tp0, c0[1]]], [nx, 0, nz], i, j);
      }
      // its low top (shown only while it is cut)
      const lo = lowOf[j * NI + i];
      if (cuts(i, j) && lo >= 0 && lo < h - 0.01 && g) tri(M.lowTop, [at3(g.Wc, lo), at3(g.P, lo), at3(g.Q, lo)], i, j);
      else if (cuts(i, j) && lo >= 0 && lo < h - 0.01) { const L4 = (x, z) => lowAt(i, j, x, z); quad(dp ? M.rockLow : M.lowTop, [[X(i), L4(X(i), Z(j)), Z(j)], [X(i + 1), L4(X(i + 1), Z(j)), Z(j)], [X(i + 1), L4(X(i + 1), Z(j + 1)), Z(j + 1)], [X(i), L4(X(i), Z(j + 1)), Z(j + 1)]], [0, 1, 0], i, j, slopeN(lowS, i, j)); }
    }
    // one mesh a material, its own (not the Kit's: the cell of each face rides along), the UVs as the Kit's tiling
    for (const [mat, a] of buf) {
      const g = new THREE.BufferGeometry(), t = mat.userData.tile || 1, uv = [];
      for (let q = 0; q < a.p.length; q += 3) {
        const [x, y, z] = [a.p[q], a.p[q + 1], a.p[q + 2]], [nx, ny] = [a.n[q], a.n[q + 1]];
        const nz = a.n[q + 2];
        if (ny) uv.push(x / t, -z / t); else if (nx && nz) uv.push((x * nz - z * nx) / t, y / t); else if (nx) uv.push(z / t, y / t); else uv.push(x / t, y / t);
      }
      g.setAttribute('position', new THREE.Float32BufferAttribute(a.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(a.n, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('aT161', new THREE.Float32BufferAttribute(a.c, 2));
      if (mat.userData.t161Fade) { const col = []; for (let q = 0; q < a.p.length; q += 3) { const s = fadeAt(a.p[q], a.p[q + 2]) * (a.n[q + 1] > 0.5 ? 1 : 0.45); col.push(s, s, s); } g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); }
      else if (o.tint && mat === M.floor) { const col = []; for (let q = 0; q < a.c.length; q += 2) { const c = o.tint(a.c[q] - 1, a.c[q + 1] - 1); col.push(c[0], c[1], c[2]); } g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); mat.vertexColors = true; }   // (TEMPLEHALLS-2212)
      else if (mat.vertexColors) g.setAttribute('color', new THREE.Float32BufferAttribute(new Array(a.p.length).fill(1), 3));
      const me = new THREE.Mesh(g, mat); me.castShadow = !mat.userData.noShadow; me.receiveShadow = true;
      if (mat.userData.t161Depth) me.customDepthMaterial = mat.userData.t161Depth;
      B.group.add(me);
    }
  }
  for (const r of rects(NI, NJ, (i, j) => (isW(i, j) && !chamAt(i, j) ? H[j][i] : null))) B.col(X(r.i + r.w / 2), Z(r.j + r.h / 2), r.w * CELL / 2, r.h * CELL / 2, r.k * LAYER, { noStand: true, seeThrough: true });
  // (FIXES-1712c: a corner cut on the diagonal is walked as drawn: its floor half a floor to stand on, its wall half
  //  a box along the 45-degree face, not the whole square cell, which held him ~0.4 m off the floor triangle)
  for (let j = 0; j < NJ; j++) for (let i = 0; i < NI; i++) {
    if (!chamAt(i, j)) continue;
    const g = chamGeo(i, j), d = CELL * S2, cx = X(i + 0.5) - g.sx * S2 * d / 2, cz = Z(j + 0.5) - g.sz * S2 * d / 2;
    B.col(X(i + 0.5), Z(j + 0.5), CELL / 2 + 0.06, CELL / 2 + 0.06, g.nh, { seeThrough: true });
    B.col(cx, cz, CELL * S2, d / 2, v(i, j) < 0 ? 40 : H[j][i] * LAYER, { noStand: true, seeThrough: true, noBall: v(i, j) < 0, rot: Math.atan2(g.sz, g.sx) });
  }
  // the solid between the halls: never walked into; a black floor far under it all
  for (const r of rects(NI, NJ, (i, j) => (v(i, j) < 0 && !chamAt(i, j) ? 1 : null))) B.col(X(r.i + r.w / 2), Z(r.j + r.h / 2), r.w * CELL / 2, r.h * CELL / 2, 40, { noStand: true, seeThrough: true, noBall: true });
  const SX = NI * CELL / 2, SZ = NJ * CELL / 2;
  for (const [x, z, hw, hd] of [[0, -SZ - 1, SX + 2, 1], [0, SZ + 1, SX + 2, 1], [-SX - 1, 0, 1, SZ + 2], [SX + 1, 0, 1, SZ + 2]]) B.col(x, z, hw, hd, 40, { noStand: true, seeThrough: true, noBall: true });
  k.add(new THREE.PlaneGeometry(NI * CELL + 30, NJ * CELL + 30), MAT.flat('#050407', 1), 0, YBOT - 0.02, 0, 0, { rx: -Math.PI / 2 });
  // (FIXES-1712c: on the rock's first metres beside the halls, fallen blocks and stones that the halls' lamps light:
  //  ledges of the old masonry, so the dark beside a hall reads as fallen-in temple; cut away with their cell)
  {
    const fallen = cutM(MAT.rubble('grey')), block = cutM(tone(stoneCap, 0.75));
    for (let j = 1; j < NJ - 1; j++) for (let i = 1; i < NI - 1; i++) {
      const n = j * NI + i; if (!deep[n] || dist[n] > 2 || capS.has(n) || ((i * 73 + j * 37) % 7) !== 0) continue;
      const y = capOf[n], q = (i * 13 + j * 7) % 5, x = X(i + 0.5), z = Z(j + 0.5);
      if (q !== 2) k.add(sphere(0.34 + q * 0.06, 8, 6), fallen, x + 0.1, y, z - 0.08, q, { sy: 0.5 });
      k.add(rbox(0.62, 0.3, 0.42, 0.05), block, x - 0.12, y + 0.12, z + 0.1, q * 0.9, { rz: q % 2 ? 0.12 : -0.08 });
      if (q % 2) k.add(rbox(0.4, 0.22, 0.32, 0.04), block, x + 0.22, y + 0.09, z + 0.24, q * 1.7);
    }
  }
  // ---- the finishing on the faces the camera sees (+x, +z): a plinth course along every foot; on the tall runs the
  // friezes' band of arches over a cap moulding, a niche every few metres; quoins up the outer corners
  const faceRun = (test, emit) => {
    for (const [f, A, Bn] of [['s', NJ, NI], ['e', NI, NJ]]) {
      for (let a = 0; a < A; a++) {
        let run = null;
        for (let b = 0; b <= Bn; b++) {
          const [i, j, fi, fj] = f === 's' ? [b, a, b, a + 1] : [a, b, a + 1, b];
          const kk = b < Bn ? test(i, j, fi, fj) : null;
          if (run && kk !== run.k) { emit(f, a, run.b0, b, run.k); run = null; }
          if (kk != null && !run) run = { b0: b, k: kk };
        }
      }
    }
  };
  const along = (f, a, b0, b1, off = 0.035) => { const m = (b0 + b1) / 2; return f === 's' ? { x: X(m), z: Z(a + 1) + off, ry: 0 } : { x: X(a + 1) + off, z: Z(m), ry: Math.PI / 2 }; };
  faceRun((i, j, fi, fj) => (isD(i, j) && !chamAt(i, j) && isF(fi, fj) && capLo(i, j) >= H[fj][fi] * LAYER + 0.4 ? H[fj][fi] : null), (f, a, b0, b1, kk) => {
    const p = along(f, a, b0, b1, 0.05); k.add(rbox((b1 - b0) * CELL, 0.34, 0.1, 0.02), M.plinth, p.x, kk * LAYER + 0.17, p.z, p.ry);
  });
  faceRun((i, j, fi, fj) => (isD(i, j) && !chamAt(i, j) && isF(fi, fj) && capLo(i, j) >= H[fj][fi] * LAYER + 2.3 ? H[fj][fi] : null), (f, a, b0, b1, hh) => {
    const y = hh * LAYER, L = (b1 - b0) * CELL - 0.3, p = along(f, a, b0, b1);
    if (L < 1.5) return;
    const g = new THREE.PlaneGeometry(L, 0.9), uv = g.attributes.uv; for (let n = 0; n < uv.count; n++) uv.setX(n, uv.getX(n) * L / 3.6); g.userData.keepUV = true;
    k.add(g, M.frieze, p.x, y + 1.95, p.z, p.ry);
    k.add(rbox(L + 0.2, 0.12, 0.1, 0.02), M.trimCap, p.x, y + 1.44, p.z, p.ry);
  });
  let nn = 0;
  for (let j = 1; j < NJ - 1; j++) for (let i = 1; i < NI - 1; i++) {
    for (const f of ['s', 'e']) {
      const [fi, fj, si, sj] = f === 's' ? [i, j + 1, 1, 0] : [i + 1, j, 0, 1];
      const ok = (a, b, c, d, up = 2.3) => isD(a, b) && !chamAt(a, b) && isF(c, d) && H[d][c] === H[fj][fi] && capLo(a, b) >= H[fj][fi] * LAYER + up;
      // a pilaster every few metres on the runs the camera sees (the review, 17.12: no long blank sides), between the niches
      if (ok(i, j, fi, fj, 1.6) && ok(i - si, j - sj, fi - si, fj - sj, 1.6) && ok(i + si, j + sj, fi + si, fj + sj, 1.6) && ((f === 's' ? i : j) % 6) === 0) {
        const y0 = H[fj][fi] * LAYER, hh = capLo(i, j) - 0.16 - y0, ry = f === 's' ? 0 : Math.PI / 2;
        k.at(f === 's' ? X(i + 0.5) : X(i + 1) + 0.08, y0, f === 's' ? Z(j + 1) + 0.08 : Z(j + 0.5), ry, () => {
          k.add(rbox(0.5, hh - 0.1, 0.16, 0.02), M.plinth, 0, (hh - 0.1) / 2, 0);
          k.add(rbox(0.66, 0.3, 0.22, 0.02), M.trimCap, 0, 0.15, 0.01); k.add(rbox(0.66, 0.14, 0.22, 0.02), M.trimCap, 0, hh - 0.17, 0.01);
        });
      }
      if (!ok(i, j, fi, fj) || !ok(i - si, j - sj, fi - si, fj - sj) || !ok(i + si, j + sj, fi + si, fj + sj) || ((f === 's' ? i : j) % 6) !== 3) continue;
      const y = H[fj][fi] * LAYER, x = f === 's' ? X(i + 0.5) : X(i + 1) + 0.04, z = f === 's' ? Z(j + 1) + 0.04 : Z(j + 0.5), ry = f === 's' ? 0 : Math.PI / 2;
      k.at(x, y, z, ry, () => {
        k.add(plane(0.62, 0.86), M.dark, 0, 0.9, 0.005);
        for (const s of [-1, 1]) k.add(rbox(0.14, 1.0, 0.12, 0.02), M.trimCap, s * 0.38, 0.9, 0.04);
        k.add(rbox(0.98, 0.14, 0.14, 0.02), M.trimCap, 0, 1.44, 0.05); k.add(rbox(0.9, 0.08, 0.2, 0.02), M.trimCap, 0, 0.44, 0.08);
        if (nn++ % 2 === 0) k.add(lathe2(), urnM(), 0, 0.48, 0.02, 0, { sx: 0.3, sy: 0.3, sz: 0.3 });
      });
    }
    // quoins at the outer corners the camera sees
    if (isD(i, j) && !chamAt(i, j) && isF(i + 1, j) && isF(i, j + 1)) {
      const f0 = Math.max(H[j][i + 1], H[j + 1][i]) * LAYER, top = capLo(i, j), cx = X(i + 1), cz = Z(j + 1);
      for (let y = f0 + 0.36, n = 0; y < top - 0.25; y += 0.42, n++) { const a = n % 2 ? 0.46 : 0.3, c = n % 2 ? 0.3 : 0.46; k.add(rbox(a, 0.36, c, 0.03), M.quoin, cx - a / 2 + 0.04, y + 0.18, cz - c / 2 + 0.04); }
    }
  }
  // the diagonal walls' plinth, and their frieze where tall; the floors' step edges a kerb
  for (let j = 0; j < NJ; j++) for (let i = 0; i < NI; i++) {
    if (chamAt(i, j)) {
      const g = chamGeo(i, j); if (g.sx < 0 && g.sz < 0) continue;
      const nx = g.sx * S2, nz = g.sz * S2, ry = Math.atan2(nx, nz), mx = (g.P[0] + g.Q[0]) / 2, mz = (g.P[1] + g.Q[1]) / 2, L = CELL * Math.SQRT2;
      k.add(rbox(L + 0.02, 0.34, 0.1, 0.02), M.plinth, mx + nx * 0.05, g.nh + 0.17, mz + nz * 0.05, ry);
      if (g.sx > 0 && g.sz > 0 && cap(i, j) >= g.nh + 2.3) {
        const pg = new THREE.PlaneGeometry(L, 0.9), uv = pg.attributes.uv, s0 = mx * nz - mz * nx - L / 2;
        for (let n = 0; n < uv.count; n++) uv.setX(n, (s0 + uv.getX(n) * L) / 3.6); pg.userData.keepUV = true;
        k.add(pg, M.frieze, mx + nx * 0.035, g.nh + 1.95, mz + nz * 0.035, ry);
        k.add(rbox(L + 0.02, 0.12, 0.1, 0.02), M.trimCap, mx + nx * 0.035, g.nh + 1.44, mz + nz * 0.035, ry);
      }
    }
    if (!isF(i, j) || tall[j * NI + i]) continue;
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      if (!isF(i + a, j + b) || tall[(j + b) * NI + i + a] || H[j][i] <= H[j + b][i + a]) continue;
      const x = a ? (a > 0 ? X(i + 1) - 0.07 : X(i) + 0.07) : X(i + 0.5), z = b ? (b > 0 ? Z(j + 1) - 0.07 : Z(j) + 0.07) : Z(j + 0.5);
      k.add(rbox(a ? 0.14 : CELL + 0.005, 0.05, a ? CELL + 0.005 : 0.14, 0.01), M.kerb, x, H[j][i] * LAYER + 0.02, z);
    }
  }
  R.cutU = U;   // (tests and pictures: R.cutU.uT161.value.z = 0 turns the cutaway off)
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
    plug(i, j, hw, hd, y, tall = false) {
      const g = new THREE.Group(); B.group.add(g); const yy = y ?? Y(i, j); g.position.set(X(i), yy, Z(j));
      if (tall) {
        // (GUARDIAN-2312: the arch's own blocks, fallen across the whole way and piled over a man's head: he jumped the low
        //  heap, and was past the guardian without a fight. As wide and as high as it is solid, and light enough to be seen)
        const put = (m, w, h, d, x, y, z, ry, rz = 0) => { const o = new THREE.Mesh(rbox(w, h, d, 0.06), MAT.stone(m, 1)); o.position.set(x * hw, y, z * hd); o.rotation.set(0, ry, rz); o.castShadow = o.receiveShadow = true; g.add(o); };
        put('sand', 1.1, 0.78, 1.0, -0.6, 0.38, -0.1, 0.08); put('grey', 0.74, 0.7, 0.9, 0.12, 0.34, 0.2, -0.16); put('sand', 0.98, 0.84, 1.0, 0.7, 0.41, -0.05, 0.12);
        put('grey', 0.86, 0.62, 0.86, -0.7, 1.06, 0, -0.14, 0.05); put('sand', 1.04, 0.7, 0.9, 0.06, 1.06, 0.05, 0.1, -0.06); put('sand', 0.72, 0.6, 0.84, 0.76, 1.1, 0, -0.08, 0.04);
        put('sand', 1.2, 0.56, 0.8, -0.42, 1.68, 0, 0.1, 0.09); put('grey', 0.94, 0.6, 0.8, 0.52, 1.7, 0, -0.12, -0.07); put('sand', 0.8, 0.5, 0.7, 0.02, 2.12, 0, 0.3, 0.06);
        put('sand', 0.46, 0.36, 0.42, -0.3, 0.17, 1.2, 0.6); put('grey', 0.36, 0.28, 0.36, 0.42, 0.13, 1.35, 1.1);
      } else {
        const rough = MAT.rubble('slate');
        for (let n = 0; n < 7; n++) { const m = new THREE.Mesh(rbox(0.5 + (n % 3) * 0.14, 0.35 + (n % 2) * 0.22, 0.5, 0.08), rough); m.position.set(((n % 3) - 1) * hw * 0.6, 0.2 + Math.floor(n / 3) * 0.3, ((n % 2) - 0.5) * hd); m.rotation.y = n * 0.7; m.castShadow = m.receiveShadow = true; g.add(m); }
        for (let n = 0; n < 3; n++) { const m = new THREE.Mesh(rbox(hw * 2, 0.06, 0.3, 0.01), MAT.planks('honey')); m.position.set(0, 0.62, (n - 1) * hd * 0.6); m.rotation.y = 0.08 * (n - 1); g.add(m); }
      }
      const c = B.col(X(i), Z(j), hw, hd, yy + (tall ? 2.7 : 1.0), { noStand: true });
      return { g, c, set(shut) { g.visible = !!shut; c.enabled = !!shut; } };
    },
    // the steel doors: two iron leaves across a way, shut until the story opens them
    steel(i, j, ry, w = 2.6, h = 2.8) {
      const g = new THREE.Group(); B.group.add(g); const yy = Y(i, j); g.position.set(X(i), yy, Z(j)); g.rotation.y = ry;
      const pm = MAT.plates('#5a5c64', 1);
      for (const s of [-1, 1]) { const m = new THREE.Mesh(rbox(w / 2 - 0.02, h, 0.16, 0.03), pm); m.position.set(s * w / 4, h / 2, 0); m.castShadow = m.receiveShadow = true; g.add(m); }
      const bar = new THREE.Mesh(rbox(w * 0.8, 0.14, 0.08, 0.02), MAT.flat('#c83a2a', 0.6)); bar.position.set(0, h * 0.55, 0.12); g.add(bar);
      k.at(X(i), yy, Z(j), ry, () => { for (const s of [-1, 1]) k.add(rbox(0.36, h + 0.3, 0.5, 0.04), MAT.iron(), s * (w / 2 + 0.18), (h + 0.3) / 2, 0); k.add(rbox(w + 0.7, 0.3, 0.5, 0.04), MAT.iron(), 0, h + 0.3, 0); });
      // (FIXES-1712c: the frame's own lamps, the Esmers' crystal lanterns on each post, both faces: they need no oil
      //  and still glow after twelve years, so the doors and the rock round them read from the hall)
      const cr = MAT.glow('#d8f4ff', '#7ccfff', 1.6), cs = Math.cos(ry), sn = Math.sin(ry);
      for (const s of [-1, 1]) for (const f of [-1, 1]) {
        const lx = s * (w / 2 + 0.18), lz = f * 0.38, y = h * 0.78;
        k.at(X(i) + lx * cs + lz * sn, yy, Z(j) - lx * sn + lz * cs, ry, () => {
          k.add(rbox(0.06, 0.06, 0.16, 0.01), MAT.iron(), 0, y + 0.22, -f * 0.08);
          k.add(cyl(0.09, 0.07, 0.26, 6), cr, 0, y, 0); k.add(cyl(0.11, 0.11, 0.04, 6), MAT.iron(), 0, y + 0.15, 0); k.add(cyl(0.08, 0.1, 0.04, 6), MAT.iron(), 0, y - 0.15, 0);
        });
        const gs = glowSprite('#bfe8ff', 0.9, 0.55); gs.position.set(X(i) + lx * cs + lz * sn, yy + y, Z(j) - lx * sn + lz * cs); B.group.add(gs);
      }
      for (const f of [-1, 1]) lamps.push({ x: X(i) + f * 1.2 * sn, y: yy + h, z: Z(j) + f * 1.2 * cs, c: '#cfe8ff' });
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
        if (kind === 'pillar') {   // (in its band: cut to a drum under a cap when in front of him)
          const h = Math.min(pillarH, Math.max(3.2, (o.pillarTop ?? 99) - Y(x, z))), y = Y(x, z);
          k.add(pillarGeo(h), M.pillar, X(x), y, Z(z)); k.add(cyl(0.6, 0.6, 0.02, 12), M.lowTop, X(x), y + KNEE - 0.01, Z(z));
          B.ccol(X(x), Z(z), 0.7, y + h, { noStand: true }); reserve(x, z, 0);
        }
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
  const rust = MAT.flat('#6e4a32', 0.85), ropeM = MAT.flat('#a83a2a', 0.75), flagM = MAT.flat('#e8762a', 0.6);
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
    // cannot walk (still choked), heaps of fallen stone; in others the Project's survey stakes and strings; (dust dropped: its blotches read as smudges)
    years({ ropes = true, rubble = true, stakes = true, dust = 0 } = {}) {
      const s = R.spawn, main = reach(G, Math.floor((s.x - B.cx) / CELL + NI / 2), Math.floor((s.z - B.cz) / CELL + NJ / 2));
      for (const [a, b] of R.seeds163 || []) { const m2 = reach(G, Math.floor(a), Math.floor(b)); for (let n = 0; n < m2.length; n++) if (m2[n]) main[n] = 1; }   // (TEMPLE-163)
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
    },
  });
  if (DOORS2312) doors2312({ B, k, R, T, M, cutM, room, post: o.post || stoneCap, tint: o.tint, capLo, H, NI, NJ, lamps });   // (its own T.portal and T.steel)

  // the lights: a few lamps, each frame moved to the lamp spots nearest him (a big room lit where he is)
  const LN = o.lights ?? 6, lights = [];
  for (let n = 0; n < LN; n++) lights.push(B.light('#ffb070', o.li ?? 6, o.ld ?? 13, 0, -60, 0));
  let tl = 0;
  // (TEMPLELIGHT-2312: templelight2312.js)
  const rove = TLIGHT ? new Rovers(lights, lamps, o.li ?? 6) : null; let lit = -1;
  const lightUp = () => {
    if (lit === lamps.length) return; lit = lamps.length;
    const m = lampMap({ NI, NJ, CELL, LAYER, H, lit: (i, j) => isF(i, j) && !tall[j * NI + i], X, Z, lamps, li: o.li ?? 6, ld: o.ld ?? 13 });
    U.uT161L.value.image.data.set(m.D); U.uT161L.value.needsUpdate = true;
  };
  R.updaters.push((dt) => {
    const Gm = globalThis.game; if (!Gm?.hero || Gm.room !== R) return;
    const h = Gm.hero.pos, cam = Gm.camera;
    // (the cutaway: his cell's i + j, held until he is well into the next diagonal, so it does not flicker on an edge;
    //  CUTDANCE-1912: the hall he is in, each wall sliding to its new state)
    if (CUTDANCE) danceStep(h, dt, Gm.time ?? 0);
    else {
      const ci = (h.x - B.cx) / CELL + NI / 2, cj = (h.z - B.cz) / CELL + NJ / 2, cu = U.uT161.value;
      if (Math.abs(ci + cj - 1 - cu.x) > 0.75) cu.x = Math.floor(ci) + Math.floor(cj);
    }
    if (rove) { lightUp(); rove.step(h.x - B.cx, h.y, h.z - B.cz, dt || 0.016, Gm.time ?? 0); return; }
    if ((tl -= dt || 0.016) > 0) return;
    tl = 0.5;
    const lx = h.x - B.cx, lz = h.z - B.cz, ly = h.y;
    const near = lamps.map((p) => [Math.hypot(p.x - lx, p.z - lz) + Math.abs(p.y - ly) * 2, p]).sort((a, b) => a[0] - b[0]);
    lights.forEach((l, n) => { const p = near[n]?.[1]; if (p) { l.position.set(p.x, p.y, p.z); l.color.set(p.c); } });
  });
  // an old save in a wall, in the dark, or cut off from the door: the nearest cell he can walk to from the spawn, free
  T.finish = () => {
    if (TLIGHT) lightUp();
    const s = R.spawn, si = Math.floor((s.x - B.cx) / CELL + NI / 2), sj = Math.floor((s.z - B.cz) / CELL + NJ / 2), main = reach(G, si, sj);
    // (TEMPLE-163: the floors reached by the cart line and the court's stair count as his too: an old save there stays)
    for (const [a, b] of R.seeds163 || []) { const m2 = reach(G, Math.floor(a), Math.floor(b)); for (let n = 0; n < m2.length; n++) if (m2[n]) main[n] = 1; }
    T.main = main;
    // (tests: the cells he can walk to, and whether a spot is free; tests/rooms161-temple.mjs)
    R.t161 = { NI, NJ, main, H: H.map((r) => r.slice()), cell: (a, b) => ({ ...W(a + 0.5, b + 0.5), y: H[b][a] * LAYER }), free: (x, z, y) => free(x, z, y), ...cutApi,
      // (the corners cut on the diagonal: [i, j, sx, sz, the floor's height]; FIXES-1712c)
      cham: [...cham.keys()].filter((n) => cham[n] > 0).map((n) => { const g = chamGeo(n % NI, (n / NI) | 0); return [n % NI, (n / NI) | 0, g.sx, g.sz, g.nh]; }) };
    const free = (x, z, y) => { for (const c of physics.near(x, z)) if (c.enabled && c.top > y + 0.45 && (c.bottom ?? -Infinity) < y + 1.5 && physics._inside(c, x, z, 0.35)) return false; return true; };
    // TEMPLEPIT-2212 (the owner fell behind a wall in the ship hall and stood there with no way out; temple161plan.js TPIT):
    // pit: the cells he cannot come back from: a floor cut off from the ones he walks with nothing beside it a jump
    // (two layers) can reach, a wall, the rock between the halls. A second in one of them (never while the story holds him:
    // the cart, a ladder) and he is back where he last stood on the walked floor, no life lost. ?templepit=old: no net
    if (TPIT) {
      const ways = new Uint8Array(NI * NJ), mark = (p) => { if (!p) return; const i = Math.floor((p.x - B.cx) / CELL + NI / 2), j = Math.floor((p.z - B.cz) / CELL + NJ / 2); if (i >= 0 && j >= 0 && i < NI && j < NJ && !ways[j * NI + i]) reach(G, i, j).forEach((q, n) => { if (q) ways[n] = 1; }); };
      main.forEach((q, n) => { if (q) ways[n] = 1; }); mark(s); for (const e of Object.values(R.entries || {})) mark(e); for (const e of R.exits) mark(e);
      const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
      for (let more = true; more;) { more = false; for (let n = 0; n < NI * NJ; n++) { const i = n % NI, j = (n / NI) | 0; if (ways[n] || !isF(i, j)) continue;
        if (N4.some(([a, b]) => v(i + a, j + b) >= 0 && ways[(j + b) * NI + i + a] && H[j + b][i + a] - H[j][i] <= 2)) { ways[n] = 1; more = true; } } }
      for (let n = 0; n < NI * NJ; n++) if (chamAt(n % NI, (n / NI) | 0)) ways[n] = 1;   // (a corner cut on the diagonal: half of it is floor)
      let last = null, t = 0;
      const net = R.t161.net = { ways, count: 0, last: () => last };
      R.updaters.push((dt) => {
        const g = globalThis.game, h = g?.hero; if (!h || g.room !== R || g.state !== 'play' || g.heroHold || h.dead) { t = 0; return; }
        const i = Math.floor((h.pos.x - B.cx) / CELL + NI / 2), j = Math.floor((h.pos.z - B.cz) / CELL + NJ / 2), n = i >= 0 && j >= 0 && i < NI && j < NJ ? j * NI + i : -1;
        if (n >= 0 && ways[n]) { t = 0; if (main[n] && h.onGround && Math.abs(h.pos.y - H[j][i] * LAYER) < 0.3) { last ??= {}; last.x = h.pos.x; last.z = h.pos.z; last.y = h.pos.y; } return; }
        if (R.exits.some((e) => Math.hypot(e.x - h.pos.x, e.z - h.pos.z) < (e.r || 1) + 1)) { t = 0; return; }
        if ((t += dt || 0.016) < 1) return;
        t = 0; net.count++;
        const at = last || s; g.lastSafe?.set ? g.lastSafe.set(at.x, at.y ?? 0, at.z) : (g.lastSafe = { x: at.x, y: at.y ?? 0, z: at.z });
        h.respawnFromFall(false); if (last) h.pos.y = last.y; g.hud?.toast?.('t161_pit');
      });
    }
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
  // (TEMPLE-DOORS-1912: LBA2's S10 has one door to the park, in the west wall at its south end (cells 0–1, 56–59): he
  //  comes in at (1, 56) facing east, and the well's pit drops him beside it at (5, 54). The ridge door by the dig
  //  (BU-70's, ours) takes the north-east door the park's left. ?templedoors=old: the ridge west, the park north-east.
  //  In every room of the temple, an arrival spot is set 0.7 m back from LBA2's, against its facing: he takes a step in)
  T.portal(0.05, 57.5, Math.PI / 2, 2.4, 3.0);
  T.portal(57.5, 0.05, 0, 2.4, 3.0);
  if (TDOORS) {
    T.exit(0.35, 57.5, 0.8, { to: 'bu161-park' });
    T.exit(57.5, 0.35, 0.8, { to: 'bu70-out' });
    R.spawn = T.spot(57.5, 2.8, 0);
    R.entries = { park: T.spot(T161_SPOT.park[1], T161_SPOT.park[2], T161_SPOT.park[3]), bu_well: T.spot(5.0, 53.45, 0) };
  } else {
    // the ridge's way in (BU-70's front by the dig), in the west wall: R.spawn, as before
    T.exit(0.35, 57.5, 0.8, { to: 'bu70-out' });
    R.spawn = T.spot(2.3, 57.5, Math.PI / 2);
    // the way in from Temple-Park in the north wall (LBA2's door at (49.9, 0.4), 3.9 m up)
    T.exit(57.5, 0.35, 0.8, { to: 'bu161-park' });
    R.entries = { park: T.spot(57.5, 2.8, 0), bu_well: T.spot(57.5, 7.0, 0) };
  }
  // the well's shaft over the floor where its fall lands (LBA2's well_falling_zone)
  const shaft = TDOORS ? [5.0, 54.0] : [57.5, 7.0];
  T.at(shaft[0], shaft[1], 0, (kk) => { kk.add(torus(1.1, 0.12, 6, 22), MAT.stone('sand', 1), 0, 6.2, 0, 0, { rx: Math.PI / 2 }); kk.add(cyl(0.02, 0.02, 4.0, 4), MAT.flat('#c8b08a', 0.9), 0.6, 4.2, 0.2); });
  T.lamp(shaft[0], shaft[1], '#d8e8ff');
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
    x.font = '22px sans-serif'; for (let i = 0; i < 6; i++) x.fillText(`BOX ${(LIFE165E_ON ? 16 : 12) + i * 3}   ${40 + i * 15} m   ${['✓', '✓', '✓', '–', '✓', '?'][i]}`, 30, 90 + i * 26);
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
  // (TEMPLE-DOORS-1912: LBA2's way down is at the stair's top, cells 16–17, 19–22, the steps running down into the dark
  //  below it; he comes up at (18, 19) facing east. The rubble lies on its top step. ?templedoors=old: at its foot)
  const SD = TDOORS ? { plug: [17.5, 20.5, 0.42, 1.3], exit: [16.5, 20.5], at: [18.5, 20.5], entry: [17.5, 19.6], read: [18.9, 20.5], lamp: [18.0, 20.5] }
    : { plug: [11.2, 20.5, 1.0, 1.2], exit: [10.4, 20.5], at: [15.5, 20.5], entry: [15.8, 20.5], read: [13.6, 20.5], lamp: [13.5, 20.5] };
  const plug = T.plug(...SD.plug);
  const down = T.exit(SD.exit[0], SD.exit[1], 0.7, { room: 'butemple' }); R.exits.splice(R.exits.indexOf(down), 1);
  R.down = { open: false, ...W(SD.at[0], SD.at[1]), setOpen(b) { this.open = !!b; plug.set(!b); const i = R.exits.indexOf(down); if (b && i < 0) R.exits.push(down); else if (!b && i >= 0) R.exits.splice(i, 1); } };
  R.entries.butemple = T.spot(SD.entry[0], SD.entry[1], Math.PI / 2);
  R.down.setOpen(false);
  if (THALLS) T.near(20.5, 17.5, (i, j) => up2212({ T }, i, j), 4, 1);   // (TEMPLEHALLS-2212: the map of the two floors by the stair down)
  T.read('bu_map', 52.3, 4.2); T.read('bu_chalk', 52.3, 8.0); T.read('bu_stair', SD.read[0], SD.read[1], 1.0); T.read('bu_table', 58.5, 12.6, 0.8);
  T.lamp(SD.lamp[0], SD.lamp[1], '#9fc8ff');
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
  T.near(...(DOORS2312 ? [12.5, 27.5] : [14.5, 24.0]), (i, j) => T.scaffold(i, j, 0), 4, 2);   // (it stood between the camera and the stair's foot)
  T.near(30.0, 9.0, (i, j) => T.scaffold(i, j, Math.PI / 2, 2.4, 1.2, 3.6), 4, 2);
  for (const [i, j] of [[50.5, 12.5], [37.5, 12.5], [27.5, 19.5], [18.5, 21.5], [8.5, 40.5], [8.5, 52.5], [33.5, 42.5]]) T.near(i, j, (a, b) => T.worklamp(a, b, (a + b) % 3), 3);
  if (TEMPLE163B) up163b({ B, T, k, R });   // (TEMPLE-163 phase 2: the staff hoist's head, The Broken Cart)
  T.dress({ step: 6, kinds: ['pillar', 'stele', 'brazpair', 'mush', 'statue', 'spikes', 'urn', 'pillar', 'brazpair'], wallEvery: 4 });
  T.years({ dust: 1 });
  T.finish();
  return B.finish();
}

// ================================================================ S11, downstairs (butemple)
function buildDown(scene, physics) {
  const A = T161_AT.butemple, B = new RoomBuilder(scene, physics, 'butemple', A.x, A.z), R = B.room, k = B.k;
  R.view = 14; R.follow = 0.85;
  const T = gridRoom(B, 'butemple', { lights: 8, tint: THALLS ? tint2212 : null }), { X, Z, Y, W } = T;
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
    if (!SHAFTS2312) k.add(rbox(1.9, 0.12, 1.9, 0.03), MAT.flat('#0a0a10'), X(i), y + 0.02, Z(j));   // (DOORS-2312: a real stairwell, doors2312.js)
    if (!SHAFTS2312) for (let n = 0; n < 4; n++) k.add(rbox(1.5, 0.08, 0.32, 0.02), MAT.stone('slate', 1), X(i), y + 0.05 - n * 0.02, Z(j) - 0.6 + n * 0.36);
    for (const s of [-1, 1]) { if (!SHAFTS2312) k.add(rbox(0.25, 0.5, 2.1, 0.04), MAT.rubble('slate'), X(i) + s * 1.05, y + 0.25, Z(j)); B.col(X(i) + s * 1.05, Z(j), 0.13, 1.05, y + 0.5, { noStand: true }); }
    // (TEMPLE-163: the stair leads down to the tour's old last room first, the maze beyond it; the maze's way back
    //  still comes up here)
    T.exit(i, j + 0.4, 0.7, { room: TEMPLE163 ? 'bu_old' : 'bumaze' });
    R.entries = { bumaze: T.spot(i - 2.2, j - 2.0, 0) };
    if (TEMPLE163) R.entries.bu_old = { ...R.entries.bumaze };
  }
  // the stair up to S10 in the south-west (BU-70's; rubble in it until chapter 4 is behind us)
  // (TEMPLE-DOORS-1912: LBA2's is in the north-east corner, at the east end of the north passage (cells 63, 2–5); he
  //  comes down at (62, 2) facing east. The south-west stair stays choked. ?templedoors=old: the south-west stair)
  let plug, up;
  if (TDOORS) {
    if (!THALLS) T.plug(2.5, 62.0, 1.2, 0.9);
    const yN = Y(62.5, 1.5);
    T.portal(63.1, 1.5, -Math.PI / 2, 0.8, 2.4, yN);
    plug = T.plug(60.8, 1.5, 0.4, 0.45);
    up = T.exit(63.2, 1.6, 0.7, { room: 'buhall', y: yN });
    // (his step in must leave him clear of the stair's trigger, or he goes straight back up)
    R.entries.buhall = T.spot(61.3, 1.5, Math.PI / 2);
  } else {
    plug = T.plug(2.5, 62.0, 1.2, 0.9);
    up = T.exit(2.5, 63.4, 0.7, { room: 'buhall' });
    R.entries.buhall = T.spot(2.5, 59.6, Math.PI);
  }
  R.exits.splice(R.exits.indexOf(up), 1);
  R.up = { open: false, setOpen(b) { this.open = !!b; plug.set(!b); const i = R.exits.indexOf(up); if (b && i < 0) R.exits.push(up); else if (!b && i >= 0) R.exits.splice(i, 1); } };
  R.up.setOpen(false);
  if (TDOORS) T.lamp(61.5, 1.5, '#9fc8ff'); else T.lamp(2.5, 60.5, '#9fc8ff');
  // the steel doors on to S12 (the passage east of the south-west hall)
  // (TEMPLE-DOORS-1912: LBA2's stand at the passage's east end, cells 26–27, 29–33; he comes back at (25, 29) facing
  //  west. ?templedoors=old: 3 m back along it)
  if (TDOORS) {
    R.steel = T.steel(25.8, 31.0, Math.PI / 2, 3.4, 2.8);
    T.exit(26.6, 31.0, 0.6, { room: 'bu_ship' });
    R.entries.bu_ship = T.spot(25.6, 29.6, -Math.PI / 2);
  } else {
    R.steel = T.steel(23.5, 30.5, Math.PI / 2, 2.6, 2.8);
    T.exit(26.4, 30.5, 0.8, { room: 'bu_ship' });
    R.entries.bu_ship = T.spot(20.8, 30.5, -Math.PI / 2);
  }
  R.steel.setOpen(false);
  if (TDOORS) { T.read('bu161_steel', 24.4, 31.0, 1.0); T.lamp(23.6, 29.5, '#ffb070'); }
  else { T.read('bu161_steel', 22.2, 30.5, 1.0); T.lamp(21.6, 29.0, '#ffb070'); }   // (a lamp by the steel doors: they were lost in the dark)
  // the ride's rails across the great hall and its cart; the ball traps' stone balls in the east; the snakes' court
  // (TEMPLE-163: the line rebuilt as the tour ran it, temple163.js: the station, the split, the trestle, the loop)
  if (TEMPLE163) { down163({ B, T, k, R, pieces: { cart, lever } }); R.seeds163 = [[53.5, 14.5], [38.3, 52.5]]; if (TEMPLE163B) down163b({ B, T, k, R }); }
  else T.rails(Array.from({ length: 33 }, (_, n) => [8 + n, 14]), 24);
  if (!THALLS) for (const [i, j] of [[45.5, 18.5], [55.5, 27.5], [40.5, 31.5]]) { T.put(i, j, 0, (kk) => kk.add(sphere(0.8, 14, 10), MAT.rubble('slate'), 0, 0.8, 0), 0.8, 1.6); T.reserve(i, j, 2); }
  if (!THALLS) T.read('bu161_balls', 44.5, 19.8, 1.0);   // (TEMPLEHALLS-2212: they roll again)
  for (const [i, j, a] of [[31.5, 46.5, 0.4], [41.5, 46.5, 2.4], [31.5, 55.5, -0.6], [36.5, 44.8, 1.6], [42.5, 51.5, 3.4]]) if ((!TEMPLE163 || (i !== 42.5 && i !== 41.5)) && !(THALLS && i === 36.5)) T.put(i, j, a, snake, 0.45, 1.1);   // (TEMPLE-163: the east rim's snake gave way to the drill's pipe; FIX-163: the one by the arch to the guardian holding it)
  // the altar on the court's raised block, the little brass bird on it
  T.put(35.5, 49.8, 0.5, penguin, 0.3, 0.9); T.reserve(35.5, 49.8, 2);
  T.read('bu161_altar', 35.5, 52.6, 1.3);
  T.lamp(35.5, 49.8, '#ffd890');
  if (!THALLS) { T.put(8.5, 45.5, 0, basin, 0.75, 0.6); T.reserve(8.5, 45.5, 2); }
  // ---- twelve years later: shut since LBA2, reached again only by BU-70's cut; the Project's lamps on cables from the
  // cut to the relief Ilka and Dallan study and on toward the steel doors; a scaffold and tarped crates by the cut; the
  // far halls still choked or only staked
  T.near(9.5, 4.5, (i, j) => T.sign(i, j, 0, 'KEEP TO THE LAMPS', '#e8762a', '#2a1a10'), 3);
  T.near(3.5, 5.5, (i, j) => T.crates(i, j, 4, true), 3, 2);
  if (THALLS) down2212({ B, T, k, R }); else T.near(12.5, 8.5, (i, j) => T.scaffold(i, j, 0), 4, 2);
  for (const [i, j] of THALLS ? [[24.5, 6.5], [18.5, 30.5]] : [[10.5, 5.5], [24.5, 6.5], [14.5, 12.5], [8.5, 24.5], [18.5, 30.5], [30.5, 20.5], [34.5, 44.5]]) T.near(i, j, (a, b) => T.worklamp(a, b, (a + b) % 3), 3);
  if (!THALLS) T.dress({ step: 6, kinds: ['pillar', 'brazpair', 'stele', 'urn', 'spikes', 'mush', 'statue', 'brazpair'], wallEvery: 4 });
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
  // (TEMPLE-DOORS-1912: LBA2's are in the west wall of the small east room, cells 36–37, 31–35; he comes in at
  //  (38, 31) facing east. ?templedoors=old: the walkway's east end)
  if (TDOORS) {
    R.steel = T.steel(37.0, 33.0, Math.PI / 2, 2.6, 2.6);
    T.exit(36.5, 33.0, 0.6, { room: 'butemple' });
    R.entries = { butemple: T.spot(37.5, 31.5, Math.PI / 2) };
  } else {
    R.steel = T.steel(26.5, 35.5, Math.PI / 2, 1.8, 2.6);
    T.exit(26.95, 35.5, 0.7, { room: 'butemple' });
    R.entries = { butemple: T.spot(24.6, 35.5, -Math.PI / 2) };
  }
  R.spawn = { ...R.entries.butemple };
  R.steel.setOpen(false);
  if (TDOORS) { T.read('bu161_steel', 38.3, 33.0, 1.0); T.lamp(38.6, 34.4, '#ffb070'); }
  else { T.read('bu161_steel', 25.3, 35.5, 1.0); T.lamp(24.4, 34.2, '#ffb070'); }
  // the water way to the Hacienda's cistern (S32), an arch in the wall, the water running in under it; a grille across it
  // (ORDER-162: the cloud keeps the Hacienda's side shut for now; no door here until that is decided)
  T.portal(25.95, 39.5, -Math.PI / 2, 2.0, 2.4);
  k.add(rbox(1.6, 0.05, 2.0, 0.02), MAT.flat('#1c4650', 0.12), X(25.2), Y(25.5, 39.5) + 0.03, Z(39.5));
  if (!DOORS2312) T.at(25.6, 39.5, -Math.PI / 2, (kk) => { for (let n = 0; n < 8; n++) kk.add(cyl(0.03, 0.03, 2.4, 6), MAT.iron(), -0.88 + n * 0.25, 1.2, 0); for (const yy of [0.4, 1.3, 2.2]) kk.add(rbox(2.0, 0.08, 0.06, 0.01), MAT.iron(), 0, yy, 0.02); kk.add(rbox(0.14, 0.18, 0.08, 0.01), MAT.brass(), 0.1, 1.2, 0.06); });
  T.box(25.6, 39.5, 0.12, 1.0, 2.4); T.reserve(25.5, 39.5, 1);
  T.read('bu161_water', 24.0, 40.8, 1.0);
  // the Esmers' old transport on its pad (in: bu_craft): our own hull, a hatch on its east, a ramp down
  if (OLDSHIP && OLDSHIP_KIT.data()) {
    // (OLDSHIP-2312: a real model; he goes in at the ramp's foot)
    const { i, j } = SHIP_AT, y = Y(13.5, 18.5);
    T.at(i, j, 0, drawShip, y);
    for (const [x, z, w, d, h] of SHIP_SOLID) B.col(X(i) + x, Z(j) + z, w, d, y + h, { noStand: true });
    T.reserve(i, j, 5);
    T.exit(i + (SHIP_AT.foot + 0.3) / CELL, j, 0.7, { room: 'bu_craft' });
    R.entries.bu_craft = TDOORS ? T.spot(22.45, 21.0, Math.PI / 2) : T.spot(18.5, 15.0, Math.PI / 2);
    const s = glowSprite('#ffd890', 1.5, 0.5); s.position.set(X(i) + SHIP_AT.lamp[0] + 0.12, y + SHIP_AT.lamp[1], Z(j)); B.group.add(s);
    T.lamp(16.5, 15.5, '#ffdca8');
  } else {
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
    // (TEMPLE-DOORS-1912: LBA2 brings him out of the craft at (22, 21), the walkway's foot below the pad's ramp, facing
    //  east; ?templedoors=old: north of the hatch)
    R.entries.bu_craft = TDOORS ? T.spot(22.45, 21.0, Math.PI / 2) : T.spot(18.5, 15.0, Math.PI / 2);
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
  // ---- twelve years later: nobody since LBA2's crew left: a tarp over the stores, the Esmers' old tools
  // left on their rack by the pad, a spanner dropped by the bridge's foot
  T.near(50.5, 30.5, (i, j) => T.crates(i, j, 4, true), 4, 2);
  T.near(21.0, 22.0, (i, j) => T.put(i, j, Math.PI / 2, (kk) => {
    kk.add(rbox(2.0, 0.08, 0.4, 0.02), MAT.plates('#5a5c64', 1), 0, 1.7, 0); for (const s of [-1, 1]) kk.add(rbox(0.08, 1.7, 0.4, 0.02), MAT.plates('#5a5c64', 1), s * 0.96, 0.85, 0);
    for (let n = 0; n < 5; n++) { const x = -0.7 + n * 0.35; kk.add(cyl(0.025, 0.025, 1.2, 5), MAT.steel(), x, 1.0, 0.1); kk.add(n % 2 ? torus(0.08, 0.025, 4, 10) : rbox(0.18, 0.12, 0.06, 0.02), n % 2 ? MAT.steel() : MAT.flat('#7a8a92', 0.5), x, 0.38, 0.1); }
    kk.add(rbox(2.1, 0.02, 0.5, 0.005), MAT.flat('#8f877a', 1), 0, 1.75, 0);
  }, 0.5, 1.8), 4, 1);
  // (LIFE-165 phase B: the same spanner is phase A's to take, story/life165.js; ?life165e=old: drawn here)
  if (!LIFE165E_ON) T.at(5.5, 27.5, 0.7, (kk) => { kk.add(cyl(0.03, 0.03, 0.6, 5), MAT.steel(), 0, 0.03, 0, 0, { rz: Math.PI / 2 }); kk.add(torus(0.07, 0.022, 4, 10), MAT.steel(), 0.32, 0.03, 0, 0, { rx: Math.PI / 2 }); });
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
  // (TEMPLE-DOORS-1912: LBA2's way out is in the south wall, cells 8–12, 20; he comes in at (11, 18.5) facing north and
  //  goes round the hull to its ramp on the east. ?templedoors=old: the east side, in by the ramp)
  if (TDOORS) {
    T.portal(10.0, 20.95, Math.PI, 2.4, 2.6);
    T.exit(10.0, 20.6, 0.8, { room: 'bu_ship' });
    R.entries = { bu_ship: T.spot(11.0, 19.3, Math.PI) };
  } else {
    T.exit(18.5, 10.5, 0.8, { room: 'bu_ship' });
    R.entries = { bu_ship: T.spot(14.0, 10.5, -Math.PI / 2) };
  }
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
  T.years({ ropes: false, rubble: false, stakes: false, dust: 3 });   // (twelve years later: the cactus dried, some of the panel's lights dead)
  T.finish();
  return B.finish();
}

// ================================================================ S127, the well (bu_well)
function buildWell(scene, physics) {
  const A = T161_AT.bu_well, B = new RoomBuilder(scene, physics, 'bu_well', A.x, A.z), R = B.room, k = B.k;
  R.view = 10; R.follow = 0.5;
  const T = gridRoom(B, 'bu_well', { lights: 3, li: 4, ld: 9 }), { X, Z, Y } = T;
  // the rope down from the park's well, in the north-west corner; back up it
  // (the review, 17.12: the ladder ran up into the dark; it ends in the shaft's mouth, a stone collar on the corner's
  //  wall tops with the day's light in it)
  T.at(1.5, 1.05, 0, (kk) => {
    for (const s of [-1, 1]) kk.add(cyl(0.025, 0.025, 3.3, 5), MAT.flat('#c8b08a', 0.9), s * 0.25, 1.65, 0);
    for (let n = 0; n < 6; n++) kk.add(rbox(0.56, 0.04, 0.06, 0.01), MAT.wood('dark'), 0, 0.3 + n * 0.5, 0);
    kk.add(lathe([[0.62, 2.72], [0.92, 2.72], [0.96, 2.92], [0.9, 3.14], [0.62, 3.14], [0.6, 2.72]], 18), MAT.stone('sand', 1), 0, 0, -0.1);
    kk.add(cyl(0.61, 0.61, 0.02, 18), MAT.glow('#f2f8ff', '#cfe4ff', 1.1), 0, 3.0, -0.1);
  });
  { const s = glowSprite('#dceeff', 2.4, 0.55); s.position.set(X(1.5), Y(1.5, 1.05) + 3.2, Z(1.05) - 0.1); B.group.add(s); }
  T.exit(1.5, 1.1, 0.55, { to: 'bu161-well' });
  R.spawn = T.spot(1.5, 2.7, 0);
  R.entries = {};
  T.read('bu161_rope', 2.6, 1.6, 0.9);
  // the pit in the middle (LBA2's only way on: down into the upper temple)
  if (!DOORS2312) k.add(new THREE.BoxGeometry(3 * CELL - 0.05, 0.02, 3 * CELL - 0.05), MAT.flat('#050407', 1), X(4.5), Y(4.5, 4.5) + 0.01, Z(4.5));
  R.exits.push({ ...T.W(4.5, 4.5), r: 1.0, room: 'buhall' });
  T.read('bu161_pit', 4.5, 2.4, 0.9);
  // spikes round the shaft, the mushroom figures and the kash pots in the corners
  [[4.5, 2.5], [2.5, 4.5], [6.5, 4.5], [4.5, 6.5]].forEach(([i, j], n) => T.trap(i, j, n));   // (marked, half boarded since the tours)
  // twelve years later: the old ladder fallen beside the new rope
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
  const kit = { gridRoom, RoomBuilder, T161_AT, pieces: { cart, lever } };
  return { buhall: buildUpper(scene, physics), butemple: buildDown(scene, physics), ...buildTemple161Side(scene, physics),
    ...(TEMPLE163 ? { bu_cata: buildCata163(scene, physics, kit), bu_old: buildOld163(scene, physics, kit) } : {}) };   // (TEMPLE-163)
}
// (?rooms161=old: the three new rooms only, registered so a save made inside one still loads; their ways out lead to
//  today's rooms, which have no doors to them)
export function buildTemple161Side(scene, physics) {
  return { bu_ship: buildShipHall(scene, physics), bu_craft: buildCraft(scene, physics), bu_well: buildWell(scene, physics) };
}
