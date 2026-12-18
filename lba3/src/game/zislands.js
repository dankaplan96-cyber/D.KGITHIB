// Zeelich's other islands: Otringal, Knartas, Mosquibee Island, Celebration Island, Under-gas, the CX islet and the
// High Platform. Each is its own outdoor region (like Desert Island), reached by an Esmer shuttle from the pad by
// Zeelich's dock (src/game/story/islands.js). They are open places to explore: no story is set on them.
//
// Their layouts are numbers measured from the original game's islands (assets/lba2/islands/*.json, see
// ASSET_MANIFEST.md): the ground heights, every second cell of the original height grids (≈ 1.71 m apart), and
// where the original's objects stood, as bounding boxes with a size class. Everything drawn here is ours: the
// ground is painted with Zeelich's palette, and each object becomes one of our own pieces of the same size at the
// same place (an Esmer house with a dome, a deck, a wall, a spire, a tree, a rock, a crate, a plant).
//
// The original's level 0 is the sea of clouds: a cell at 0 (or a missing section) is sea here, which nobody may
// enter (the terrain drops to SEA under the clouds), so the islands' edges hold like Zeelich's.
//
// CONTRACT (src/game/story/islands.js, tests/zislands.mjs). World coordinates.
//   ISLES [name]; preloadIslands() (before the game is built); buildIslands(scene, physics) → { isle_<name>: R }
//   R.isle (name); R.spawn {x,z,a} beside the shuttle; R.pad {x,z,y} the shuttle (its interactable); R.cloudY
//   R.land(x, z) → is this ground (not sea); R.sample [{x,z}] points of the main walkable area
import { placeTag } from '../engine/placetag.js';
import { skyTinted } from '../engine/lightsky.js';
import * as THREE from 'three';
import { Terrain, ROCK_EDGE } from '../engine/terrain.js';
import { graniteTex, quietRock } from './quietrock.js';
import { BUSY1812, B18 } from './busy1812.js';   // (BUSY-1812: Otringal's larger setts)
import { BUSY1812B, B18B } from './busy1812b.js';   // (BUSY-1812b: the market's canopies in one calm material)
import { ST1512, tones1512 } from './stone1512.js';   // (STONE-1512: the new ground on the isles, each in its tones; ?stone1512=old)
import { relief1512, physicsClear } from './ground1512.js';
import { textures, cloneTex } from '../engine/textures.js';
import { rng, smoothstep, fbm } from '../engine/math.js';
import { SpriteBatch } from '../engine/spritebatch.js';
import { MAX_SLOPE } from '../engine/physics.js';
import { isleVisY, isleLook } from './edges168.js';   // (EDGES-168: the isles' edge into the cloud sea, their steep faces; ?edges168=old)
// MOSQ-812 (a player on itch, 8.12, stuck on Mosquibee's plank bridge; the user: "at the bridge's end it isn't clear
// where to go, it isn't a path"): the bridge's east end (the near shore) stood in a rock pocket 4-6 m under the island's
// top with no way up: from the top he could drop onto the bridge or the honey islet and never walk back to the shuttle.
// A flight of dressed steps on from the bridge's line up the bank to the top. ?mosq812=old: as before
const MOSQ812 = typeof location === 'undefined' || !/[?&]mosq812=old\b/.test(location.search);
// DOORSTAIR-1712: a door's flight of steps (doorStair) gives each step a collider over its own tread (and 12 cm under the
// next one up, no seam), not one from the landing out: the stacked bricks let a jump from the side land on a low one at
// the flight's edge and ratchet up through them in place (stairback613, BUILD-169's Mosquibee flights); ?doorstair1712=old
const DOORSTAIR1712 = typeof location === 'undefined' || !/[?&]doorstair1712=old\b/.test(location.search);
// MOSQCHEEK-1712 (BUILD-169's two flights down from Mosquibee's HONEY cells stand proud of the hillside: from the side, a
// running jump at the sixth step still landed on the fifth's edge and walked up, 1.46-1.47 m over the ground he jumped
// from, past a jump's reach of 1.45): a cheek along each open side, as a built stair has, a stone band 0.35 m over each
// step, a wall he does not stand on or climb from the side; the flight is walked from its foot and its door as before.
// Only on the flights that ask for it (build169.js B169_STAIRS cheek). On by default; ?mosqcheek1712=old: as before.
const MOSQCHEEK1712 = typeof location === 'undefined' || !/[?&]mosqcheek1712=old\b/.test(location.search);
const MOSQSTEPS = MOSQ812 && typeof location !== 'undefined' && /[?&]mosqlift=old\b/.test(location.search);   // (MOSQLIFT-812: the honey lift, lifts69.js, replaces the steps; ?mosqlift=old brings the steps back)
import { PLACE325, GOODS_REACH, GOODS_GAP, ALONE, NEAR, wallNear, footClear, sdOf, outline, isWall, isFace } from './place325.js';   // (PLACE-325: goods against a wall or with goods)
import { rockGeometry, treeGeometry } from './vegetation.js';
import { tm, pm, cached, bbox, cyl, lathe, tint, Batch, instances, cullInstances, brassM, panelGeo, frameGeo, fillGeo, BATCH } from './kit.js';
import { esmerShuttle, shuttleTraffic } from './shuttle.js';
import { cloudTex, puffTex, domeTex } from './zeelich.js';
import * as EP from './props-esmer.js';
import { placeLayout, PLACES, OLDWATCH, watchAt, BUILDINGS } from './zplaces.js';
import { fitAdd } from './worldfit.js';
import { buildCelPortal } from './celtemple.js';
import { CELEB166, FIG as FIG166, greatFigure, figureStaff, figSurface, templeLook, templeGate, lavaChannels, underside } from './celeb166.js';   // (CELEB-166: Celebration nearer the original; ?celeb166=old)
import { roomOcc, occCollider } from './roomocc.js';
import { Occluders } from '../engine/occlude.js';
import { W260 } from '../engine/water260.js';
import { SIGNS613, BIN_GAP } from './signs613.js';   // (SIGNS-613: one litter bin, not two side by side)
import { DENSE512, SIGN_GAP } from './dense512.js';   // (DENSE-512: the landing's post kept off the departures board)
import { KNARTAS_NEW, KNARTAS_PAL, francoHut, zeppelinMast, HUT_WALLS, HUT_DOMES } from './franco.js';
import { CLUTTER613 } from './clutter613.js';
import { move169, stairs169 } from './build169.js';   // (BUILD-169: buildings that stand in a logical way; ?build169=old)
import { STAIR1812, stair1812 } from './stair1812.js';   // (STAIR-1812: a door's flight drawn as one built stair; ?stair1812=old)
import { WEDGE612 } from './wedge612.js';   // (WEDGE-612: no lamp in a gap narrower than him)
import { ZPOLISH } from './zpolish.js';   // (WORLD-POLISH 12.12, Zeelich: ?zpolish=old)
import { W167 } from './world167.js';   // (WORLD-167z: the isles in order against the original's layout; ?world167=old)
// (#17: a batch that keeps nothing: esmerBuilding asked where a house's door would be, nothing drawn)
const NO_BATCH = { add() { return this; }, addM() { return this; } };

// The original's Zeelich islands (assets/lba2/islands, numbers from the user's files: tools/lba2-islands.py), then
// our own places (src/game/zplaces.js). (Appended at the end: an island's place in the world is its index, and
// saves keep a position on an island.)
//   liftdock    the original's ASCENCE: a cargo lift dock on stilts at the cloud line (ZL-ALL)
//   celebration is the original's CELEBRA2 since ZL-ALL: Celebration Island after the great figure rose from it
// DECLUTTER (the user, 3.11.2026: "whatever stays must give something to the journey"): the CX islet and Tralu Rock are
// cut. SLOTS keeps every island's old index, so an island's place in the world (ISLE_AT) and a save on it stay as they
// were; a save made on a cut island lands on Zeelich (main.js migrateSave, REMOVED_ROOMS).
export const SLOTS = ['otringal', 'knartas', 'mosquibee', 'celebration', 'undergas', 'cxislet', 'platform', 'liftdock', 'tralu', 'orchard', 'oldwatch'];
export const CUT_ISLES = new Set(['cxislet', 'tralu']);
export const ISLES = SLOTS.filter((n) => !CUT_ISLES.has(n));
export const OURS = new Set(PLACES);
// the names on the shuttles' departures boards (the menus use the text table: text/islands.js)
export const BOARD_NAME = { zeelich: 'ZEELICH SPACEPORT', otringal: 'OTRINGAL', knartas: 'KNARTAS', mosquibee: 'MOSQUIBEE', celebration: 'CELEBRATION', undergas: 'UNDER CELEBRATION', platform: 'THE PLATFORM', liftdock: 'THE LIFT DOCK', orchard: 'NECTAR ORCHARD', oldwatch: 'THE OLD WATCH' };
// far from every other region and from each other (the biggest patch is ≈ 210 m across)
export const ISLE_AT = (i) => ({ x: 1900 + i * 330, z: 1800 });
const SEA = -9;            // the ground under the clouds, past every island's edge
const SHORE = -0.5;        // the sea next to land: just under the waterline (physics WATER_FLOOR -0.35)
const CLOUD_Y = -1.4;      // the sea of clouds, just under the original's level 0
// SKY-9: an island may lay its cloud sea lower (S.cloudDrop, m): the Wannies' platform walks 0–6 m up and its channels
// between the terraces are sea, so the gas at CLOUD_Y filled them 3–5 m under the paths like a pale floor. Its solid
// layer (2.5 m under) stays over SEA. R.cloudY, the plinths, barges, skiffs and footings follow it.
const cloudYOf = (S) => CLOUD_Y - Math.min(4.5, S?.cloudDrop || 0);
const MARGIN = 14;         // cells of sea round the island's grid

const LAYOUTS = {};
export async function preloadIslands(names = ISLES) {
  await Promise.all(names.map(async (n) => {
    if (OURS.has(n)) { LAYOUTS[n] = placeLayout(n); return; }
    try { const r = await fetch(`assets/lba2/islands/${n}.json`); if (r.ok) LAYOUTS[n] = await r.json(); } catch { /* the island is left out */ }
  }));
}
export const hasIsland = (n) => !!LAYOUTS[n];

// (for tools and tests: an island's analysis and plan, numbers only)
export function planOf(name) {
  const S = STYLE[name] || {}; let L = LAYOUTS[name]; if (!L) return null;
  if (S.layout) L = S.layout(L);
  if (W167 && S.w167?.layout) L = S.w167.layout(L);
  if (S.decks) L = deckLayout(L, S);
  const A = analyse(L, S), P = planIsland(name, L, A, true);
  return { L, A: { w: A.w, d: A.d, main: A.main, comp: Array.from(A.comp), H: A.H, mid: A.mid, decor: A.decor.map((o) => ({ x: o.x, z: o.z, y: o.y, sx: o.sx, sy: o.sy, sz: o.sz, body: o.body, kind: o.kind, shape: o.shape, solid: !!o.solid, bury: o.bury, face: o.face, noDoor: o.noDoor })) }, P };
}
export function buildIslands(scene, physics) {
  const out = {};
  ISLES.forEach((n) => { if (LAYOUTS[n]) out['isle_' + n] = buildIsle(scene, physics, n); });
  return out;
}
// LAZY-REGIONS: one island, the first time it is needed (src/game/regions.js). The sign boards' atlas holds every
// island's words, so it is the same whichever island is built first.
export function buildIsle(scene, physics, n) {
  EP.setSignWords(ESMER_WORDS);
  return buildIsland(scene, physics, n, LAYOUTS[n], ISLE_AT(SLOTS.indexOf(n)));
}

// ================================================================== layout analysis (on the data grid)
// heights in metres (sea = null); the objects with a footprint the hero can't walk through; the landing pad:
// the clearest flat spot of the biggest walkable area, nearest its middle
function analyse(L, S = {}) {
  const { nx, nz, cell } = L, w = (nx - 1) * cell, d = (nz - 1) * cell;
  const H = new Array(nx * nz);
  for (let k = 0; k < nx * nz; k++) H[k] = L.heights[k] > 0 ? L.heights[k] / 100 : null;
  const gx = (x) => (x + w / 2) / cell, gz = (z) => (z + d / 2) / cell;
  const cx = (i) => -w / 2 + i * cell, cz = (j) => -d / 2 + j * cell;
  const decor = L.decor.map(([x, z, y, sx, sy, sz, beta, kind, body]) => ({ x, z, y, sx, sy, sz, beta, kind, body }));
  for (const o of decor) o.shape = shapeOf(o, S);
  fitBuildings(decor, H, { nx, nz, cell, w, d, gx, gz, cx, cz, S, decks: !!L.floorAt });
  cutPlants(decor);
  // cells under a solid object
  const blocked = new Uint8Array(nx * nz);
  for (const o of decor) {
    if (!o.solid) continue;
    const i0 = Math.max(0, Math.floor(gx(o.x - o.sx / 2 - 0.3))), i1 = Math.min(nx - 1, Math.ceil(gx(o.x + o.sx / 2 + 0.3)));
    const j0 = Math.max(0, Math.floor(gz(o.z - o.sz / 2 - 0.3))), j1 = Math.min(nz - 1, Math.ceil(gz(o.z + o.sz / 2 + 0.3)));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      if (Math.abs(cx(i) - o.x) <= o.sx / 2 + 0.3 && Math.abs(cz(j) - o.z) <= o.sz / 2 + 0.3) blocked[j * nx + i] = 1;
    }
  }
  // steep ground: a point where the slope (the steepest way, either side) is past what he can stand on without
  // sliding (physics.steepAt: MAX_SLOPE × 1.35); a margin under it
  const steep = new Uint8Array(nx * nz);
  const at = (i, j) => (i < 0 || j < 0 || i >= nx || j >= nz ? null : H[j * nx + i]);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const v = at(i, j); if (v == null) continue;
    const df = (a, b) => (a == null ? 0 : Math.abs(a - v) / cell);
    const sx = Math.max(df(at(i + 1, j)), df(at(i - 1, j))), sz = Math.max(df(at(i, j + 1)), df(at(i, j - 1)));
    if (Math.hypot(sx, sz) > MAX_SLOPE * 1.2) steep[j * nx + i] = 1;
  }
  // walkable areas: land points that aren't steep, joined where the step between them is one he can walk up
  const comp = new Int32Array(nx * nz).fill(-1), sizes = [];
  const rise = MAX_SLOPE * cell;
  for (let s = 0; s < nx * nz; s++) {
    if (H[s] == null || steep[s] || comp[s] >= 0) continue;
    const id = sizes.length; let n = 0; const q = [s]; comp[s] = id;
    while (q.length) {
      const k = q.pop(); n++;
      const i = k % nx, j = (k - i) / nx;
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= nx || b >= nz) continue;
        const m = b * nx + a;
        if (H[m] == null || steep[m] || comp[m] >= 0 || Math.abs(H[m] - H[k]) > rise) continue;
        comp[m] = id; q.push(m);
      }
    }
    sizes.push(n);
  }
  // the main area: the biggest, counting the places (objects) on it — a bare plateau loses to the town below it
  const objs = sizes.map(() => 0);
  // (an object counts for each area within 3 points of it: many stand on slopes, between the flats)
  for (const o of decor) {
    const i = Math.round(gx(o.x)), j = Math.round(gz(o.z)), near = new Set();
    for (let b = j - 3; b <= j + 3; b++) for (let a = i - 3; a <= i + 3; a++) if (a >= 0 && b >= 0 && a < nx && b < nz && comp[b * nx + a] >= 0) near.add(comp[b * nx + a]);
    for (const c of near) objs[c]++;
  }
  const score = sizes.map((n, k) => n + objs[k] * 6);
  let main = score.indexOf(Math.max(...score));
  // (an island's style may name the area it lands on: Mosquibee's broad upper meadow, not the small hilltop)
  if (S.mainNear) {
    let bd = 1e9;
    for (let k = 0; k < nx * nz; k++) {
      const c = comp[k]; if (c < 0 || sizes[c] < 60) continue;
      const dd = Math.hypot(cx(k % nx) - S.mainNear.x, cz(Math.floor(k / nx)) - S.mainNear.z);
      if (dd < bd) { bd = dd; main = c; }
    }
  }
  // clearance: steps (cells) to the nearest cell outside the main area or under an object
  const clear = new Float32Array(nx * nz).fill(1e9);
  const q = [];
  for (let k = 0; k < nx * nz; k++) if (comp[k] !== main || blocked[k]) { clear[k] = 0; q.push(k); }
  for (let h = 0; h < q.length; h++) {
    const k = q[h], i = k % nx, j = (k - i) / nx;
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) {
      const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= nx || b >= nz) continue;
      const m = b * nx + a, c = clear[k] + (di && dj ? 1.414 : 1);
      if (c < clear[m]) { clear[m] = c; q.push(m); }
    }
  }
  let mx = 0, mz = 0, mn = 0;
  for (let k = 0; k < nx * nz; k++) if (comp[k] === main) { mx += cx(k % nx); mz += cz(Math.floor(k / nx)); mn++; }
  mx /= mn; mz /= mn;
  const flat = (k, r) => {   // the largest height difference within r cells
    const i = k % nx, j = (k - i) / nx; let lo = 1e9, hi = -1e9;
    for (let b = j - r; b <= j + r; b++) for (let a = i - r; a <= i + r; a++) { const v = H[b * nx + a]; if (v == null) return 1e9; lo = Math.min(lo, v); hi = Math.max(hi, v); }
    return hi - lo;
  };
  let pad = -1, best = 1e9;
  for (const need of [4.5, 3.6, 2.8, 2.0]) {
    for (let k = 0; k < nx * nz; k++) {
      if (comp[k] !== main || clear[k] < need) continue;
      const fl = flat(k, 2); if (fl > 1.2) continue;
      const score = Math.hypot(cx(k % nx) - mx, cz(Math.floor(k / nx)) - mz) + fl * 12;
      if (score < best) { best = score; pad = k; }
    }
    if (pad >= 0) break;
  }
  if (pad < 0) { let c = -1; for (let k = 0; k < nx * nz; k++) if (comp[k] === main && clear[k] > c) { c = clear[k]; pad = k; } }
  const pi = pad % nx, pj = (pad - pi) / nx;
  let ph = 0, pn = 0; for (let b = pj - 1; b <= pj + 1; b++) for (let a = pi - 1; a <= pi + 1; a++) { const v = H[b * nx + a]; if (v != null) { ph += v; pn++; } }
  return { w, d, H, steep, decor, comp, main, clear, cx, cz, gx, gz, pad: { x: cx(pi), z: cz(pj), y: ph / pn, toward: Math.atan2(mx - cx(pi), mz - cz(pj)) }, mid: { x: mx, z: mz }, floorAt: L.floorAt || null, floors: L.floors || null };
}

// WORLD-FIX (tests/worldfit.mjs): the original's buildings on our ground. The ground here is the original's height
// grid at every second point (1.71 m apart), so under a building it rose through one wall and fell away from
// another: doors under the ground or hanging a metre over it, windows at the ground, plinths floating over slopes.
// And the original sometimes places one building twice, or a building's parts as overlapping objects, which drawn as
// our pieces put walls, doors and windows through each other. Here, before the ground is analysed:
//  - two houses (or towers) whose footprints overlap become one: one mostly inside the other is left out (the other
//    as tall as the taller); two that overlap partly are cut back to meet;
//  - each house's door goes on the side whose ground lies nearest its floor (the island's middle wins a near tie);
//  - the ground under each house and 2.6 m round it (all the grid points whose cells reach its walls) is cut down to
//    its floor, the ground before its door levelled to it; where the ground still falls away, the stone plinth
//    goes down to it (o.bury, its depth under the floor).
const FIT_M = 2.6;
// TREES-1 (the user, 4.11.2026: no tree may stand in a house): the original's trees, bushes and plants whose crown
// reaches into one of its houses or towers as we build them (a tall tree stood in a house on Otringal, a bush across
// two houses there, leaves through walls on Knartas and the Platform, a bush up into the Platform's deck, a nectar
// tree in the Orchard's press house) are cut: o.cut. Each keeps its place in the build's lists, so the colours'
// random draws (and all after them) stay as they were, but draws nothing and blocks nothing. The crown: the ellipse over the object's box (buildIsland's fit() scales
// the sculpt to the box), more than 0.15 m into the house's footprint (a tower's circle), or into a deck's or slab's
// above it when it grows up to its underside.
function cutPlants(decor) {
  const under = (o, b) => { const t = Math.max(0.12, b.sy), bottom = b.y + b.sy - t; return o.y < bottom && o.y + o.sy > bottom - 0.05; };
  const blocks = decor.filter((o) => o.shape === 'house' || o.shape === 'tower' || o.shape === 'deck' || o.shape === 'slab');
  for (const o of decor) {
    if (o.shape !== 'tree' && o.shape !== 'bush' && o.shape !== 'plant' && o.shape !== 'blossom' && o.shape !== 'frond' && o.shape !== 'goldplant') continue;   // (ZEELICH-2: Otringal's plants too)
    // (a nectar tree's crown is wider than its box: props-esmer.js blossomTree, 0.94 m at 1.6 m tall)
    const bl = o.shape === 'blossom' ? (0.94 * o.sy) / 1.6 : 0;
    const rx = bl || Math.max(0.3, o.sx) / 2, rz = bl || Math.max(0.3, o.sz) / 2, R = Math.max(rx, rz), ry = (o.beta / 4096) * Math.PI * 2, c = Math.cos(ry), sn = Math.sin(ry);
    o.cut = blocks.some((b) => {
      if (Math.abs(o.x - b.x) > R + b.sx / 2 || Math.abs(o.z - b.z) > R + b.sz / 2) return false;
      if ((b.shape === 'deck' || b.shape === 'slab') && !under(o, b)) return false;
      for (let k = 0; k < 24; k++) {
        // (the sculpt is scaled along its own axes, then turned by the object's beta: as fit() places it)
        const a = (k / 24) * Math.PI * 2, lx = Math.cos(a) * rx, lz = Math.sin(a) * rz, x = o.x + c * lx + sn * lz, z = o.z - sn * lx + c * lz;
        const inside = b.shape === 'tower' ? Math.min(b.sx, b.sz) * 0.48 - Math.hypot(x - b.x, z - b.z) : Math.min(b.sx / 2 - Math.abs(x - b.x), b.sz / 2 - Math.abs(z - b.z));
        if (inside > 0.15) return true;
      }
      return Math.abs(o.x - b.x) < b.sx / 2 && Math.abs(o.z - b.z) < b.sz / 2;   // (the trunk's foot itself inside)
    });
  }
}
function fitBuildings(decor, H, { nx, nz, cell, w, d, gx, gz, cx, cz, S, decks }) {
  const isH = (o) => o.shape === 'house' || o.shape === 'tower';
  const hs = decor.filter(isH);
  for (let pass = 0; pass < 3; pass++) for (let i = 0; i < hs.length; i++) for (let j = i + 1; j < hs.length; j++) {
    const A = hs[i], B = hs[j];
    if (!isH(A) || !isH(B)) continue;
    const ox = Math.min(A.x + A.sx / 2, B.x + B.sx / 2) - Math.max(A.x - A.sx / 2, B.x - B.sx / 2), oz = Math.min(A.z + A.sz / 2, B.z + B.sz / 2) - Math.max(A.z - A.sz / 2, B.z - B.sz / 2);
    if (ox <= 0.02 || oz <= 0.02) continue;
    const sm = A.sx * A.sz <= B.sx * B.sz ? A : B, bg = sm === A ? B : A;
    if (ox * oz >= 0.6 * sm.sx * sm.sz) { bg.sy = Math.max(bg.sy, sm.y + sm.sy - bg.y); sm.shape = 'skip'; sm.solid = false; continue; }   // (a storey stacked on top: the one building as tall as both)
    if (ox <= oz) {
      const sg = Math.sign(sm.x - bg.x) || 1, edge = bg.x + sg * (bg.sx / 2 + 0.05), far = sm.x + sg * sm.sx / 2;
      sm.sx = Math.abs(far - edge); sm.x = (far + edge) / 2;
    } else {
      const sg = Math.sign(sm.z - bg.z) || 1, edge = bg.z + sg * (bg.sz / 2 + 0.05), far = sm.z + sg * sm.sz / 2;
      sm.sz = Math.abs(far - edge); sm.z = (far + edge) / 2;
    }
    if (Math.min(sm.sx, sm.sz) < 1.3) { sm.shape = 'skip'; sm.solid = false; }
  }
  if (decks) return;
  const at = (x, z) => { const i = Math.round(gx(x)), j = Math.round(gz(z)); return i < 0 || j < 0 || i >= nx || j >= nz ? null : H[j * nx + i]; };
  let mx = 0, mz = 0, mn = 0; for (let k = 0; k < nx * nz; k++) if (H[k] != null) { mx += cx(k % nx); mz += cz(Math.floor(k / nx)); mn++; }
  mx /= mn || 1; mz /= mn || 1;
  const near = new Float32Array(nx * nz).fill(1e9), target = new Float32Array(nx * nz).fill(NaN);
  for (const o of decor) {
    if (o.shape !== 'house' && o.shape !== 'tower') continue;
    let land = 0; for (const a of [-0.4, 0, 0.4]) for (const b of [-0.4, 0, 0.4]) if (at(o.x + a * o.sx, o.z + b * o.sz) != null) land++;
    if (land < 4) continue;   // (in the clouds: a moored barge, not a house on the ground)
    o.fitted = true;
    // the door's side: one with land before it (not the cloud sea, not another building) whose ground lies nearest
    // the floor; none: no door (the original's objects have none of their own: the door is ours)
    const mid = Math.abs(mx - o.x) > Math.abs(mz - o.z) ? [Math.sign(mx - o.x) || 1, 0] : [0, Math.sign(mz - o.z) || 1];
    const apron = (f) => f[0] ? { x0: Math.min(o.x + f[0] * o.sx / 2, o.x + f[0] * (o.sx / 2 + FIT_M)), x1: Math.max(o.x + f[0] * o.sx / 2, o.x + f[0] * (o.sx / 2 + FIT_M)), z0: o.z - 1.9, z1: o.z + 1.9 }
      : { x0: o.x - 1.9, x1: o.x + 1.9, z0: Math.min(o.z + f[1] * o.sz / 2, o.z + f[1] * (o.sz / 2 + FIT_M)), z1: Math.max(o.z + f[1] * o.sz / 2, o.z + f[1] * (o.sz / 2 + FIT_M)) };
    const blocked = (r) => hs.some((q) => q !== o && isH(q) && q.x + q.sx / 2 > r.x0 && q.x - q.sx / 2 < r.x1 && q.z + q.sz / 2 > r.z0 && q.z - q.sz / 2 < r.z1);
    let best = 1e9; o.face = null;
    for (const f of [mid, [1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const g1 = at(o.x + f[0] * (o.sx / 2 + 1.4), o.z + f[1] * (o.sz / 2 + 1.4)), g2 = at(o.x + f[0] * (o.sx / 2 + FIT_M + 0.9), o.z + f[1] * (o.sz / 2 + FIT_M + 0.9));
      const r = apron(f), side = [at(r.x0, r.z0), at(r.x1, r.z0), at(r.x0, r.z1), at(r.x1, r.z1)];
      if (g1 == null || g2 == null || side.some((v) => v == null) || blocked(r)) continue;
      const sc = Math.abs(g1 - o.y) + 0.5 * Math.max(0, Math.abs(g2 - o.y) - 1) + (f === mid ? 0 : 0.35);
      if (sc < best - 1e-6) { best = sc; o.face = f; }
    }
    // (DOORS-1: a house packed in on every side still has its door: onto the alley or lane beside it, where the
    // ground goes on a metre out and no other house stands in a narrow strip before the door)
    if (!o.face) for (const f of [mid, [1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const g1 = at(o.x + f[0] * (o.sx / 2 + 0.9), o.z + f[1] * (o.sz / 2 + 0.9));
      const r = f[0] ? { x0: Math.min(o.x + f[0] * o.sx / 2, o.x + f[0] * (o.sx / 2 + 1.0)), x1: Math.max(o.x + f[0] * o.sx / 2, o.x + f[0] * (o.sx / 2 + 1.0)), z0: o.z - 0.7, z1: o.z + 0.7 }
        : { x0: o.x - 0.7, x1: o.x + 0.7, z0: Math.min(o.z + f[1] * o.sz / 2, o.z + f[1] * (o.sz / 2 + 1.0)), z1: Math.max(o.z + f[1] * o.sz / 2, o.z + f[1] * (o.sz / 2 + 1.0)) };
      if (g1 == null || Math.abs(g1 - o.y) > 0.3 || [at(r.x0, r.z0), at(r.x1, r.z0), at(r.x0, r.z1), at(r.x1, r.z1)].some((v) => v == null) || blocked(r)) continue;
      const sc = Math.abs(g1 - o.y) + (f === mid ? 0 : 0.35);
      if (sc < best - 1e-6) { best = sc; o.face = f; }
    }
    if (S.grand && Math.hypot(o.x - S.grand.x, o.z - S.grand.z) < 1) o.face = mid;   // (the Grand Hall's portico stands toward the plaza)
    { const f = W167 && S.w167?.face?.(o); if (f) o.face = f; }   // (WORLD-167z: a door kept where it was when a neighbour is left out)
    o.noDoor = !o.face; o.face ??= mid;
    const i0 = Math.max(0, Math.floor(gx(o.x - o.sx / 2 - FIT_M))), i1 = Math.min(nx - 1, Math.ceil(gx(o.x + o.sx / 2 + FIT_M)));
    const j0 = Math.max(0, Math.floor(gz(o.z - o.sz / 2 - FIT_M))), j1 = Math.min(nz - 1, Math.ceil(gz(o.z + o.sz / 2 + FIT_M)));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const k = j * nx + i; if (H[k] == null) continue;
      const ex = Math.abs(cx(i) - o.x) - o.sx / 2, ez = Math.abs(cz(j) - o.z) - o.sz / 2, dd = Math.max(ex, ez, 0);
      if (dd > FIT_M || dd >= near[k]) continue;
      // before the door: out from its side, across the door and a little either side
      const fr = o.face[0] ? (cx(i) - o.x) * o.face[0] - o.sx / 2 : (cz(j) - o.z) * o.face[1] - o.sz / 2, lat = o.face[0] ? Math.abs(cz(j) - o.z) : Math.abs(cx(i) - o.x);
      const apron = !o.noDoor && fr > -0.1 && lat < 1.9;
      near[k] = dd; target[k] = (dd <= 0 || apron || H[k] > o.y + 0.02) ? o.y + 0.02 : NaN;
    }
  }
  for (let k = 0; k < nx * nz; k++) if (!Number.isNaN(target[k])) H[k] = target[k];
  // the plinth down to the lowest ground round the walls (the ground's cells there reach a cell further out); a wall
  // whose ground stays well over the floor (a house set into a terrace, its back to the rise above) is banked: blind
  for (const o of decor) {
    if (!o.fitted || o.shape === 'skip') continue;
    let lo = o.y;
    const R = FIT_M + cell;
    const i0 = Math.max(0, Math.floor(gx(o.x - o.sx / 2 - R))), i1 = Math.min(nx - 1, Math.ceil(gx(o.x + o.sx / 2 + R)));
    const j0 = Math.max(0, Math.floor(gz(o.z - o.sz / 2 - R))), j1 = Math.min(nz - 1, Math.ceil(gz(o.z + o.sz / 2 + R)));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const ex = Math.abs(cx(i) - o.x) - o.sx / 2, ez = Math.abs(cz(j) - o.z) - o.sz / 2;
      if (Math.max(ex, ez) > R) continue;
      const v = H[j * nx + i]; lo = Math.min(lo, v == null ? cloudYOf(S) - 0.6 : v);   // (over the cloud sea: down under the clouds)
    }
    o.bury = Math.min(10, Math.max(0.6, o.y - lo + 0.3));
    // (every grid point whose cells reach a wall's foot: within a cell and a bit outside it, along its length)
    const hi = { '1,0': -1e9, '-1,0': -1e9, '0,1': -1e9, '0,-1': -1e9 }, reach = cell + 0.3;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const v = H[j * nx + i]; if (v == null) continue;
      const dx = cx(i) - o.x, dz = cz(j) - o.z, ex = Math.abs(dx) - o.sx / 2, ez = Math.abs(dz) - o.sz / 2;
      if (ex > 0 && ex <= reach && ez <= 0.6) { const k = Math.sign(dx) + ',0'; hi[k] = Math.max(hi[k], v); }
      if (ez > 0 && ez <= reach && ex <= 0.6) { const k = '0,' + Math.sign(dz); hi[k] = Math.max(hi[k], v); }
    }
    o.banked = Object.entries(hi).filter(([, v]) => v > o.y + 0.4).map(([k]) => k.split(',').map(Number));
  }
}

// OTRINGAL-37 (the cloud's original-mechanics sweep, 8.11: "grey rock spikes stand up through the paving between the
// houses" of the high town; docs/lba-maturity/mechanics-entry.md): no scattered rock: they are the original's ground
// itself, a grid point or two of its heights 1-3 m over the street, which the granite (S.turfRock) draws as grey
// peaks between the houses, one at the foot of the way in to a door (looked at on the laptop's GPU, Follow/Medium).
// S.paveFlat { R, span }: the ground drawn and walked on (not the analysis the plan reads: the dressing keeps its
// places) is cut down to the street, the floor of the nearest house within R m of its walls:
//   - a bump in the street, at most max m high: the ground comes back to the street's level (0.3 m over it to 0.6 m
//     under it) on both sides, along x or along z, within span m: not a terrace rising behind a house, nor the rock
//     mass at the rim (it does not come back down to the street within span on either line), nor ground falling away;
//   - the way in to every door, 2.2 m out from its wall and 0.7 m either side (as the dressing keeps it, DOOR-SWEEP),
//     with a grid cell more round it, so no triangle of a peak beside it slopes into it.
// Only lowered, never raised.
function paveFlat(A, L, P) {
  const { nx, nz, cell } = L, { cx, cz, gx, gz } = A, H0 = A.H, H = H0.slice();
  const hs = A.decor.filter((o) => o.fitted && (o.shape === 'house' || o.shape === 'tower'));
  const at = (i, j) => (i < 0 || j < 0 || i >= nx || j >= nz ? null : H0[j * nx + i]);
  const steps = Math.ceil(P.span / cell);
  const back = (i, j, di, dj, ref) => {
    for (let s = 1; s <= steps; s++) { const v = at(i + di * s, j + dj * s); if (v == null || v < ref - 0.6) return false; if (v <= ref + 0.3) return true; }
    return false;
  };
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const k = j * nx + i, v = H0[k]; if (v == null) continue;
    let ref = null, best = P.R;
    for (const o of hs) { const dd = Math.max(Math.abs(cx(i) - o.x) - o.sx / 2, Math.abs(cz(j) - o.z) - o.sz / 2, 0); if (dd <= best) { best = dd; ref = o.y + 0.02; } }
    if (ref == null || v <= ref + 0.25 || v > ref + P.max) continue;
    if ((back(i, j, 1, 0, ref) && back(i, j, -1, 0, ref)) || (back(i, j, 0, 1, ref) && back(i, j, 0, -1, ref))) H[k] = ref;
  }
  for (const o of hs) {
    if (o.noDoor || !o.face) continue;
    const t = o.face, fx = o.x + t[0] * o.sx / 2, fz = o.z + t[1] * o.sz / 2, out = 2.2 + cell, lat = 0.7 + cell;
    const x0 = t[0] ? Math.min(fx, fx + t[0] * out) : o.x - lat, x1 = t[0] ? Math.max(fx, fx + t[0] * out) : o.x + lat;
    const z0 = t[1] ? Math.min(fz, fz + t[1] * out) : o.z - lat, z1 = t[1] ? Math.max(fz, fz + t[1] * out) : o.z + lat;
    for (let j = Math.max(0, Math.ceil(gz(z0))); j <= Math.min(nz - 1, Math.floor(gz(z1))); j++) {
      for (let i = Math.max(0, Math.ceil(gx(x0))); i <= Math.min(nx - 1, Math.floor(gx(x1))); i++) { const k = j * nx + i; if (H[k] != null && H[k] > o.y + 0.02) H[k] = o.y + 0.02; }
    }
  }
  return H;
}

// A place built on decks (the Lift Dock, the original's ASCENCE: its ground is a slab at the cloud line under
// decks on stilts at 4–7 m): the decks' tops are its ground. The style names the original's floor objects
// (S.floors: bodies) and may add decks of its own (S.extraDecor, bodies ≥ 990: ours). Returns the layout with
// heights = the highest deck over each point (else sea), floors [{x0,x1,z0,z1,top}] and floorAt(x, z, inset).
function deckLayout(L, S) {
  const decor = [...L.decor, ...(S.extraDecor || [])];
  const floors = decor.filter((d) => S.floors.includes(d[8]) || d[8] >= 990).map(([x, z, y, sx, sy, sz]) => ({ x0: x - sx / 2, x1: x + sx / 2, z0: z - sz / 2, z1: z + sz / 2, top: +(y + sy).toFixed(2) }));
  for (const s of S.stairs || []) floors.push({ x0: Math.min(s.ax, s.bx) - (s.ax === s.bx ? s.w / 2 : 0), x1: Math.max(s.ax, s.bx) + (s.ax === s.bx ? s.w / 2 : 0), z0: Math.min(s.az, s.bz) - (s.az === s.bz ? s.w / 2 : 0), z1: Math.max(s.az, s.bz) + (s.az === s.bz ? s.w / 2 : 0), top: null, stair: s });
  const stairY = (s, x, z) => { const L2 = Math.hypot(s.bx - s.ax, s.bz - s.az), t = Math.max(0, Math.min(1, ((x - s.ax) * (s.bx - s.ax) + (z - s.az) * (s.bz - s.az)) / (L2 * L2))); return s.y0 + (s.y1 - s.y0) * Math.min(1, Math.ceil(t * s.n) / s.n); };
  const floorAt = (x, z, inset = 0) => {
    let top = null;
    for (const f of floors) {
      if (x < f.x0 + inset || x > f.x1 - inset || z < f.z0 + inset || z > f.z1 - inset) continue;
      const y = f.stair ? stairY(f.stair, x, z) : f.top; if (top == null || y > top) top = y;
    }
    return top;
  };
  const { nx, nz, cell } = L, w = (nx - 1) * cell, d = (nz - 1) * cell, heights = new Array(nx * nz);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const t = floorAt(-w / 2 + i * cell, -d / 2 + j * cell); heights[j * nx + i] = t == null ? -600 : Math.round(t * 100); }
  return { ...L, decor, heights, floors, floorAt };
}

// what our piece for an original object is, by its size (the original's look isn't used)
function shapeOf(o, S = {}) {
  const big = Math.max(o.sx, o.sz), small = Math.min(o.sx, o.sz), h = rng((o.body + 1) * 7919)();
  let s = S.shape?.(o) || null;
  if (s) {
    o.solid = !['skip', 'deck', 'pier', 'plant', 'slab'].includes(s) && (big >= 0.5 || s === 'tree' || s === 'staff');
    return s;
  }
  if (o.kind === 'building') {
    if (o.sy < 1.0) s = 'deck';
    else if (small < 1.3) s = 'wall';
    else if (o.sy > 2.2 * big) s = 'tower';
    else s = 'house';
  } else if (o.kind === 'tall') s = big < 0.5 ? 'pole' : o.sy > 5.5 ? 'spire' : h < 0.5 ? 'tree' : 'lamp';
  else if (o.kind === 'small') s = 'plant';
  else if (small < 0.45 && big > 0.9) s = 'fence';
  else if (big < 0.45 && o.sy > 0.9) s = 'post';   // (a thin upright: a brass bollard, not a jar)
  else s = o.sy < 0.45 ? 'slab' : o.sy < 0.75 * big ? (h < 0.4 ? 'crate' : 'rock') : h < 0.5 ? 'bush' : 'jar';
  o.solid = s !== 'plant' && s !== 'slab' && !(s === 'deck') && (big >= 0.5 || s === 'tree' || s === 'spire' || s === 'lamp' || s === 'pole' || s === 'post');
  return s;
}

// ================================================================== each island's identity and dressing (numbers only)
// Every island keeps the original's ground and objects; on top, our own dressing gives it its character (what the
// original's island was, in our style) and street life: a landmark and its approach, Esmer street furniture
// (lamps, bins, planters with Zeelich plants, sign posts whose arrow boards name places, benches), and the clutter of
// the island's trade. The plan below is pure numbers — where the shuttle lands, where he stands, and where each
// piece goes — checked on a fine grid against the island's own walkable area: a piece stands only on flat ground
// clear of the original's objects, away from slopes (no slide traps), off the routes and door fronts, and never
// where it would cut a part of the walkable area off from the landing.
//   STYLE[name]: ground / walls / domes palettes, env, paving, the target (the landmark's approach, which the
//   arrival faces), landmark(api) and dress(api) placing pieces through the planner's api.
const ESMER_WORDS = ['SHUTTLE', 'GRAND HALL', 'MARKET', 'FOUNTAIN', 'HARBOUR', 'VILLAGE', 'LIGHTHOUSE', 'HIVES',
  'MEADOW', 'HONEY', 'FESTIVAL', 'STAGE', 'GAS WORKS', 'PUMP HOUSE', 'OUTPOST', 'RADIO MAST', 'DEPOT', 'CRANE',
  'LOADING DECK', 'KEEP CLEAR', 'NO NAKED FLAMES', 'MIND THE EDGE', 'CRANE AREA', 'LOOKOUT', 'BRIDGE', 'HIGH TOWN',
  'LIFT', 'CARGO DOCK', 'TRADING POST', 'QUAY', 'WEIGH BEAM', 'ORCHARD', 'PRESS HOUSE', 'CLOUD CATCHER', 'OLD WATCH', 'TELESCOPE', 'THE FIGURE',
  'MINE', 'BUILDING COMPANY', 'CHAPEL', 'ORE', 'HONEY ISLET'];   // (MOSQ-812: Mosquibee's steps down to the plank bridge)   // (ZEELICH-1 item 5: the Wannies' island)
// OTR-VARIETY (the cloud's night order 3, "Cacophony"; docs/future/CLUTTER_AUDIT.md): Otringal's original house
// positions were all drawn as the same domed Esmer shell, a field of copies. On the original's numbers (its big masses
// where they were, ~80 %): neighbours built wall to wall become one building (some kept off the walls they met face to
// face), a filler is left out, and the yard's twenty wall lengths (the original's body 146, 1.34 m thick: drawn as
// houses only because they were not thinner) are the cargo yard's wall again. Each building has a kind that says what
// it is: warehouses by the quay and in the yard (dressed stone, a wide door and a hoist, a flat roof), stores with a
// sign, houses up the lanes (flat roofs with a parapet, balconies, awnings), and domes only on the civic buildings
// round the plaza and a few landmarks of the high town.
// The harbour bar's and the Imperial Hotel's houses (otrbar.js, otrhotel.js find their doors by these names) are
// not touched. Otringal only: its STYLE's layout, shape and house below.
// (no new materials: a kind takes one of the island's wall colours, or the stone a warehouse is built of; each new
// material would be one more island-wide mesh drawn from every view)
const OTR_CIVIC = 3, OTR_COOL = 4;   // (STYLE.otringal.walls: the pale cream, the lilac grey)
const OTR = {
  // the original's buildings (x, z) built as one, in the box round them or the box given ([x0, x1, z0, z1]: kept off
  // the neighbours' walls, which they met face to face, and opening a lane or a small square beside them)
  merge: [
    { of: [[48.62, -60.41], [53.01, -58.33], [53.22, -53.98]], box: [48.6, 55.33, -64.59, -55.8] },   // the high town's hall (three slivers; a square west of it, a lane north)
    { of: [[55.6, -45.33], [55.62, -50.47]], box: [52.13, 58.7, -51.6, -41.86] },   // a high town house
    { of: [[-3.1, -52.82], [1.92, -52.82]], box: [-6.21, 3.82, -55.8, -49.41] },     // the south terrace's long house
    { of: [[-5.56, 56.29], [1.74, 56.29]] },                                         // the lower town's trading post (two copies side by side)
    { of: [[-20.79, -10.21]], box: [-23.47, -18.4, -13.05, -7.37] },                 // the hotel's neighbour, off its wall
    { of: [[62.77, -45.1]], box: [59.07, 66.47, -48.3, -41.4] },                     // the high town's store, off the house behind it
  ],
  drop: [[38.97, -52.01]],   // a 2 m box on the high town's rim (the 1.4 m sliver beside the bar stays: it keeps the bar's door where it is)
  // each kept building's kind (at its place, merged ones at their first part's): sy its new height (m)
  kinds: [
    // the harbour and the yard: warehouses
    { at: [-54.99, -14.66], kind: 'warehouse' },
    { at: [39.75, 43.23], kind: 'warehouse' },
    // the plaza: the Grand Hall's twin over the lower town and the hall across from the hotel are civic; the hotel's
    // neighbour a flat two-storey house
    { at: [3.79, 30.88], kind: 'civic' }, { at: [3.77, 25.54], kind: 'civic' }, { at: [3.82, -10.88], kind: 'civic' },
    { at: [-20.79, -10.21], kind: 'house', flat: true, sy: 6.3, wall: OTR_COOL, balconyP: 1 },
    { at: [15.83, 6.17], kind: 'house', flat: true, sy: 5.0 },
    // the south terrace
    { at: [-3.1, -52.82], kind: 'house', flat: true, sy: 5.4, awningP: 1 },
    { at: [3.42, -59.34], kind: 'house', flat: true, awningP: 1, wall: OTR_COOL },
    { at: [16.7, -71.48], kind: 'house', flat: true, awningP: 1 },
    // the high town: its domed hall and two domed houses on the skyline, the rest flat, one store
    { at: [48.62, -60.41], kind: 'civic' },
    { at: [55.6, -45.33], kind: 'house', flat: true, sy: 6.2, balconyP: 1 },
    { at: [45.02, -52.27], kind: 'house', flat: true, sy: 6.2, balconyP: 1, wall: OTR_COOL },
    { at: [59.43, -59.52], kind: 'house', flat: true, sy: 4.3, awningP: 1 },
    { at: [62.77, -45.1], kind: 'store', sign: 'MARKET', sy: 5.4 },
    // the lower town: the trading post, two houses
    { at: [-5.56, 56.29], kind: 'store', sign: 'TRADING POST' },
    { at: [2.78, 64.63], kind: 'house', flat: true, sy: 4.4, awningP: 1, wall: OTR_COOL },
    { at: [11.88, 43.21], kind: 'house', flat: true, awningP: 1 },
  ],
};
let OTR_SPEC = [];   // (the last layout's kinds at the buildings' places: S.house reads them)
const near0 = (o, [x, z], r = 0.2) => Math.abs(o[0] - x) < r && Math.abs(o[1] - z) < r;
function otrLayout(L) {
  const decor = L.decor.filter((d) => !(d[7] === 'building' && OTR.drop.some((p) => near0(d, p)))).map((d) => (d[8] === 146 ? [...d] : d));   // (the yard's lengths copied: trimmed below)
  const spec = [];
  for (const m of OTR.merge) {
    const parts = m.of.map((p) => decor.find((d) => d[7] === 'building' && near0(d, p))).filter(Boolean);
    if (parts.length !== m.of.length) continue;
    const [x0, x1, z0, z1] = m.box || [Math.min(...parts.map((d) => d[0] - d[3] / 2)), Math.max(...parts.map((d) => d[0] + d[3] / 2)), Math.min(...parts.map((d) => d[1] - d[5] / 2)), Math.max(...parts.map((d) => d[1] + d[5] / 2))];
    const y = Math.min(...parts.map((d) => d[2])), top = Math.max(...parts.map((d) => d[2] + d[4])), a = parts[0];
    const one = [+((x0 + x1) / 2).toFixed(2), +((z0 + z1) / 2).toFixed(2), y, +(x1 - x0).toFixed(2), +(top - y).toFixed(2), +(z1 - z0).toFixed(2), a[6], a[7], a[8]];
    decor.splice(decor.indexOf(a), 1, one);
    for (const d of parts.slice(1)) decor.splice(decor.indexOf(d), 1);
    const k = OTR.kinds.find((q) => near0(a, q.at)); if (k) k.place = [one[0], one[1]];
  }
  // the yard's wall lengths stop at a building they ran into (two met the moored barges' hulls)
  const yard = decor.filter((d) => d[8] === 146), solid = decor.filter((d) => d[7] === 'building' && d[8] !== 146 && d[4] >= 1);
  for (const w of yard) {
    for (const b of solid) {
      const ox = Math.min(w[0] + w[3] / 2, b[0] + b[3] / 2) - Math.max(w[0] - w[3] / 2, b[0] - b[3] / 2), oz = Math.min(w[1] + w[5] / 2, b[1] + b[5] / 2) - Math.max(w[1] - w[5] / 2, b[1] - b[5] / 2);
      if (ox <= 0.02 || oz <= 0.02) continue;
      const i = w[3] >= w[5] ? 0 : 1, s = i ? 5 : 3, sg = Math.sign(w[i] - b[i]) || 1, edge = b[i] + sg * (b[s] / 2 + 0.3), far = w[i] + sg * w[s] / 2;
      w[s] = +Math.abs(far - edge).toFixed(2); w[i] = +((far + edge) / 2).toFixed(2);
      if (Math.sign(far - edge) !== sg) w[s] = 0;
    }
  }
  const out = decor.filter((d) => !(d[8] === 146 && (Math.min(d[3], d[5]) < 0.5 || Math.max(d[3], d[5]) < 1.2)));   // (a length cut away to nothing is gone)
  for (const k of OTR.kinds) {
    const p = k.place || k.at, d = out.find((q) => q[7] === 'building' && near0(q, p, 0.3)); if (!d) continue;
    if (k.sy) { const i = out.indexOf(d); out[i] = [...d]; out[i][4] = k.sy; }
    spec.push({ x: p[0], z: p[1], k });
  }
  OTR_SPEC = spec;
  return { ...L, decor: out };
}
// a building's look by its kind (merged over look(o) in buildIsland's house; M: its materials: walls, stone)
function otrHouse(o, M) {
  const s = OTR_SPEC.find((q) => Math.hypot(q.x - o.x, q.z - o.z) < 1.2)?.k; if (!s) return null;
  const wall = (i) => M.walls[i % M.walls.length];
  if (s.kind === 'warehouse') return { role: 'store', domed: false, wall: M.stone, trim: '#7a7884', awningP: 0, balconyP: 0 };
  if (s.kind === 'store') return { role: 'store', domed: false, sign: s.sign, balconyP: 0, ...(s.wall ? { wall: wall(s.wall) } : {}) };
  if (s.kind === 'civic') return { wall: wall(OTR_CIVIC), balconyP: 0, awningP: 0 };
  return { ...(s.flat ? { domed: false } : {}), ...(s.wall ? { wall: wall(s.wall) } : {}), balconyP: s.balconyP ?? 0.55, awningP: s.awningP ?? 0.6 };
}
// ZEELICH-2 (the cloud's order 6; the user, 4.11: "Zeelich doesn't look like LBA2's Zeelich"): Otringal as the original's
// Otringal looks from the play camera, measured on its ground and bodies (lba-study, numbers only; layout unchanged):
//   - ground: no grass at all (its textured ground a neutral grey granite, k-means #51504a–#a8a196 with #dbd3c9 lights;
//     its paving a pale lavender grey, #d3ced9 / #afa5ad), where ours had green turf and violet cliffs;
//   - buildings: taupe stucco walls (#9e9795–#baafac lit), glass-block bands (#68a9ce), low aqua (#78a1a7–#a1b9ba) or
//     gold (#ab7945) caps and roofs (props-esmer.js setLook), where ours were cream and lilac under violet, rose and
//     orange onions;
//   - railings: grey posts and teal rails (body 5, 90 of them), a hazard bar (body 50, 16), where ours were wooden fences;
//   - plants gold: street trees in square planters with a golden plume (bodies 52–54, 24) and a golden fan plant with
//     red fruit (body 18, 13), where ours were dark green trees and 3.8 m terracotta jars;
//   - the street lamps (body 1, 15) lamps, their heads (body 2, set on top of them) part of them, where ours drew both
//     as jars, the head floating 2.5 m up; mossy rocks (bodies 7, 8, 99, 100) rocks, not jars and 4 m crates; the house
//     parts the original keeps as objects (bodies 12, 13, 108) small doorless buildings and its round capped house
//     (body 48) an octagonal drum under a cap, inside the jar's old collider (a box there blocked a house's door), not 5–6 m jars.
// Twelve years on (80 %): the same kit as the rest of Zeelich, coloured and capped as LBA2's capital; the plaza, the
// Grand Hall, the bar's and the hotel's doors and every kind (OTR) as they were.
const OTR_LBA2 = {
  look: true, turfRock: true, fence: 'rail',
  ground: ['#f4f0e6', '#ece8de', '#e6e0d4'], rock: '#ece8de', rockHi: '#fffcf4', paveCol: '#f0eaf6',
  // (the same five places in the list: OTR_CIVIC the pale one, OTR_COOL the grey one)
  walls: ['#dccfc4', '#d4c8c0', '#e0d4cc', '#e6dcd2', '#ccc4c4'],
  domes: [['#78a8ae', '#b4d8d8'], ['#b0824a', '#e6c47e'], ['#6c9ea8', '#a8d0d4'], ['#82b0b4', '#c0e0de']],
};
//   - the plaza's covered market (bodies 86–95: two rows of stone canopies) canopies, its poster boards (body 29) boards,
//     its stacked planks (bodies 114, 115, 119) planks, a teal-banded bollard (141) a post, where ours drew all of them as
//     2–3 m jars; a flag hung 2 m up (body 24) left out, where ours drew a rock floating there.
const OTR_SHAPE = { 1: 'lamp', 2: 'skip', 18: 'goldplant', 52: 'frond', 53: 'frond', 54: 'frond', 7: 'rock', 8: 'rock', 99: 'rock', 100: 'rock', 12: 'annex', 13: 'annex', 48: 'drum', 108: 'annex',
  86: 'canopy', 87: 'canopy', 88: 'canopy', 89: 'canopy', 90: 'canopy', 93: 'canopy', 94: 'canopy', 95: 'canopy', 29: 'poster', 114: 'planks', 115: 'planks', 119: 'planks', 141: 'post', 24: 'skip' };
function otrShape(o) {
  const s = OTR_SHAPE[o.body] || null;
  if (s === 'lamp') o.lampPost = true;   // (the Esmer street lamp at any height: the original's post and head are 4.8 m)
  return s;
}
// ---- WORLD-167z (world167.js): the styles' w167 entries' helpers. An original object (a raw decor array [x, z, y, sx, sy,
// sz, beta, kind, body]) found by its body and place; the layout's ground at a point (the nearest cell, null off land)
const at167 = (o, body, x, z, r = 0.1) => o[8] === body && Math.hypot(o[0] - x, o[1] - z) < r;
const ground167 = (L, x, z) => {
  const i = Math.round((x + ((L.nx - 1) * L.cell) / 2) / L.cell), j = Math.round((z + ((L.nz - 1) * L.cell) / 2) / L.cell);
  const h = i >= 0 && j >= 0 && i < L.nx && j < L.nz ? L.heights[j * L.nx + i] : null;
  return h == null ? null : h / 100;
};
// Otringal's high town (bodies 37 and 42 over 25 m): the original's palace drums, 3.3 m across and 8.15 m tall, drawn as
// thin spikes so the lanes stayed open. As drums: [the original's x, z, ours x, z, across]. The one by the clerk's door
// and the one in the clinic's lane are set against the clerk's house (39), engaged in its corners, so the clinic's
// lane keeps 2.1 m; the two in the open corners keep their places. (The one on the big family's door stays unbuilt,
// S.open; the one inside the clinic's hall is the hall's: not drawn, 'pdrum' below)
const OTR_DRUMS167 = [[46.82, -47.13, 47.45, -47.85, 2.2], [50.33, -50.47, 48.75, -50.6, 2.5], [57.4, -53.98, 57.4, -53.98, 3.0], [51.96, -66.27, 51.96, -66.27, 3.2]];
const otrLayout167 = (L) => ({ ...L, decor: L.decor.map((o) => {
  if ((o[8] !== 37 && o[8] !== 42) || o[2] < 25) return o;
  const d = OTR_DRUMS167.find(([x, z]) => Math.hypot(o[0] - x, o[1] - z) < 0.1);
  return d ? [d[2], d[3], o[2], d[4], o[4], d[4], ...o.slice(6)] : o;
}) });
// Knartas: the harbour's seven jars, scattered over the quay east of the basin, set in one group of two rows by its
// east end, 3 m from the edge (the quay's edge and the skiffs' tie points stay clear); boxes at the drawn size (jarMax).
// The four sheds the original set 3 m over the slope on rock our ground does not have (bodies 62 south of the lane)
// set down on it.
const KNA_JARS167 = [[6, -15.42, -30.39, -13.3, -30.2], [7, -12.41, -32.52, -13.3, -29.15], [7, -14.13, -27.38, -13.3, -28.1], [8, -15.84, -25.25, -13.3, -27.05],
  [8, -14.23, -24.93, -12.2, -29.7], [11, -12.41, -25.36, -12.2, -28.65], [12, -12.73, -22.79, -12.2, -27.6]];
const knaLayout167 = (L) => ({ ...L, decor: L.decor.map((o) => {
  const j = KNA_JARS167.find(([b, x, z]) => at167(o, b, x, z));
  if (j) return [j[3], j[4], o[2], Math.min(1.0, o[3]), o[4], Math.min(1.0, o[5]), ...o.slice(6)];
  if (o[8] === 62 && o[7] === 'building' && o[1] < -25 && o[4] < 2.5) {
    const g = [[0, 0], [-0.4, -0.4], [0.4, -0.4], [-0.4, 0.4], [0.4, 0.4]].map(([a, b]) => ground167(L, o[0] + a * o[3], o[1] + b * o[5])).filter((v) => v != null);
    if (g.length) return [o[0], o[1], +(g.reduce((s, v) => s + v, 0) / g.length).toFixed(2), ...o.slice(3)];
  }
  return o;
}) });
// Undergas: the gas works' big jars (bodies 1, 2) kept in one yard by the lookout, where four stand together on the flat;
// the strays on the slopes and the hilltop left out
const UND_DROP167 = [[1, 17.58, -15.74], [2, 10.1, -13.61], [2, 20.83, 22.92], [1, 49.32, 28.65], [1, 23.11, 1.79]];
const undLayout167 = (L) => ({ ...L, decor: L.decor.filter((o) => !UND_DROP167.some(([b, x, z]) => at167(o, b, x, z))) });
// Platform: the tower's two side pilasters (27, 28: they hang past its base; ours drew the hanging slivers on 6.6 m rock
// plinths, one of them the column that narrowed the pad's lane to 2 m) and the bell tower's pieces by the chapel (87–90:
// drawn as orange jars hanging 2–5 m in the air; our bell frame stands for it) left out
const platLayout167 = (L) => ({ ...L, decor: L.decor.filter((o) => !(((o[8] === 27 || o[8] === 28) && o[7] === 'building' && Math.abs(o[2] - 10.68) < 0.1 && Math.abs(o[1] + 38.1) < 0.5)
  || (o[8] >= 87 && o[8] <= 90 && o[0] > 36 && o[0] < 45 && o[1] > 33 && o[1] < 41))) });
// (ZEELICH-2: Otringal's pale granite tile, graniteTex: quietrock.js, shared with every terrain's flat rock since QUIET-ROCK)
// (CELEB-166 pass 2: the sun from the south-south-west, not the regions' north-west: the figure faces
//  south, and the play camera looks north at it from the landing and the square; under the old sun its whole front was in
//  shade and the grey granite read dark brown)
//  (and a whiter sun and sky light: under the old warm pair the grey stone read a warm brown)
const CEL166_ENV = { fog: '#f0ccb8', sun: '#fff0e2', hemiSky: '#eee6ea', hemiGround: '#6e6264', sunI: 2.5, hemiI: 1.3, fogRange: [80, 290], sunDir: [-0.4, 0.75, 0.55] };   // (CELEB-166)
const STYLE = {
  otringal: {   // the Esmers' capital: a paved plaza with a fountain, market stalls, banners, the Grand Hall
    // (ZEELICH-1 item 6: LBA2's Otringal is overcast, misty and pale grey: a grey sky and fog, a softer sun, less colour)
    env: { fog: '#d6d6de', sun: '#ecebf2', hemiSky: '#dedee8', hemiGround: '#787884', sunI: 1.9, hemiI: 1.35, fogRange: [70, 260] }, grade: 0.82, gradeTint: [0.98, 0.98, 1.02], cloudTint: ['#d4d2dc', '#dcdae2', '#e4e2ea'],
    trees: '#ffe4ec', ground: ['#f2e6b4', '#e6dcaa', '#e8d4c0'], pave: 'cobble', paveAt: (x, z) => x > -29 && x < 16 && z > -21 && z < 28,
    walls: ['#fbf0ea', '#f8e8d8', '#f6dce6', '#fff4e0', '#f1e2f6'], domes: [['#d89a30', '#ffe6a8'], ['#2f8a9a', '#a8e8ee'], ['#c84a7a', '#ffc8dc'], ['#8a5ac0', '#e8c8ff']],
    ...OTR_LBA2,   // (ZEELICH-2: LBA2's colours over these)
    grand: { x: 5.6, z: -23.9 }, portico: { x0: 1.5, x1: 9.7, z0: -20.5, z1: -16.8, zc: -18.5 }, target: { x: 5.6, z: -16.2, word: 'GRAND HALL' }, near: 16, far: 34,
    crates: 'wood', lines: ['#7a3a8a', '#f0c040', '#f4eee0', '#2f8a9a'],
    // (OTR-VARIETY: fewer buildings, each of a kind; the yard's wall lengths a wall: OTR above)
    // (ISLES-BAR: the south terrace and the high town had no way up from the plaza (a flood fill of where he walks: the
    //  plaza's 4565 m², 14 of the 23 doors out of reach). A flight of steps up the bank west of the Grand Hall, where
    //  the rock lip already slopes onto the terrace; and the ramp down from the high town, which ended against the
    //  original's thin wall (body 15) at the terrace's garden, goes through: that wall is not built)
    //  (the terrace's rail, the original's fence lengths (body 5) along its lip, opens over the flight's head)
    flights: [{ a: [-6.92, -21.4], b: [-6.92, -26.4], w: 3.2 }],
    open: (o) => (o.body === 15 && Math.hypot(o.x - 26.97, o.z + 59.93) < 0.1) || (o.body === 37 && Math.hypot(o.x - 50.16, o.z + 47.13) < 0.1) || (o.body === 5 && Math.abs(o.z + 27.78) < 0.1 && (Math.abs(o.x + 7.75) < 0.1 || Math.abs(o.x + 6.09) < 0.1)),
    // (ISLES-BAR: the high town's tall beige spires (bodies 37, 42, 3.3 m across) filled its lanes wall to wall: one
    //  stood on the big family's door (not built: S.open), two closed the clinic's lane. Drawn slimmer there, they leave a
    //  way past each side)
    spireK: (o) => ((o.body === 37 || o.body === 42) && o.y > 25 ? 0.22 : 0.45),
    paveFlat: { R: 5, span: 7, max: 3.5 },   // (OTRINGAL-37: the high town's paving without the ground's grey peaks: paveFlat)
    layout: otrLayout, house: otrHouse, shape: (o) => (o.body === 146 && o.kind === 'building' ? 'yardWall' : W167 && (o.body === 21 || o.body === 22) ? 'obench' : W167 && (o.body === 37 || o.body === 42) && o.y > 25 ? 'pdrum' : otrShape(o)), cellBatch: 48,
    w167: { layout: otrLayout167 },   // (WORLD-167z: the plaza's benches, 'obench'; the high town's drums, 'pdrum')
    landmark(api) {
      const f = api.near('fountain', -5, 6.6, 0, {}, 2.5);
      const pois = [{ ...api.S.target }];
      if (f) pois.push({ x: f.x, z: f.z + 3.4, word: 'FOUNTAIN', at: f });
      // banners either side of the Grand Hall's steps
      for (const s of [-1, 1]) api.near('banner', 5.6 + s * 4.9, -18.9, 0, { colors: ['#7a3a8a', '#f0c040', '#f4eee0'] }, 1.5);
      return pois;
    },
    dress(api) {
      const f = api.pois.find((p) => p.word === 'FOUNTAIN')?.at;
      if (f) {   // benches round the fountain, planters between them
        for (let k = 0; k < 4; k++) { const a = Math.PI / 4 + k * Math.PI / 2; api.near('bench', f.x + Math.sin(a) * 4.6, f.z + Math.cos(a) * 4.6, a + Math.PI, {}, 0.8); }
        for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; api.near('planter', f.x + Math.sin(a) * 4.4, f.z + Math.cos(a) * 4.4, 0, { kind: k % 3, big: true }, 0.8); }
      }
      // the market: stalls in the open plaza, facing the fountain, crates and jars behind them
      api.open('stall', 4, { lo: 3.0, space: 7, around: { x: -12, z: 8, r: 18 }, face: f || api.S.target, opts: (i) => ({ goods: ['fruit', 'cloth', 'jars', 'fruit'][i % 4], a: ['#e8608a', '#3fa8b8', '#f0c040', '#9a5ac8'][i % 4], b: '#f8eee4', seed: i + 1 }) });
      // (OTR-VARIETY: what the yard and the high town's square are for: cargo stacked by the yard's wall, a stall)
      // (the yard is a patch of its own over the moored barges, not the landing's walkable area: its stacks are set down)
      for (const [x, z, ry, i] of [[40.6, 37.2, 0, 0], [44.2, 37.0, 0.3, 1], [62.4, 37.6, -0.2, 2], [65.0, 62.2, 1.6, 3]]) api.add('crates', x, z, ry, { kind: 'wood', n: 2 + (i % 3), seed: i + 21 });
      api.add('barrels', 61.0, 63.0, 0.4, {});
      api.open('stall', 1, { lo: 2.6, space: 6, around: { x: 45, z: -60, r: 4 }, face: { x: 51.9, z: -60.2 }, opts: () => ({ goods: 'cloth', a: '#2f8a9a', b: '#f8eee4', seed: 9 }) });
      // (OTR-VARIETY: doors 1, every door's front kept clear: at 0.8 a door could lose it to a bench, as the hotel's did)
      api.street({ benches: 4, clutter: 10, kinds: ['jars', 'crates', 'planter', 'bin', 'barrels'], lamps: 11, doors: 1, banners: 9, lines: true, fillSpacing: 8 });
      api.signs([{ word: 'MARKET', x: -14, z: 8 }]);
    },
  },
  knartas: {   // houses and a harbour: the F-shaped quay in the clouds with boats, nets, bollards and a light
    trees: '#d8f0f8', ground: ['#e8f0b0', '#dce8a4', '#e8dcc0'], pave: 'concrete', paveAt: (x, z) => x < -7.5 && z < -6,
    walls: ['#f8f0e4', '#e6f0f4', '#f4e4d4', '#eef4e4'], domes: [['#2f8a9a', '#a8e8ee'], ['#3a6ac0', '#c8dcff'], ['#d89a30', '#ffe6a8']],
    target: { x: -13.5, z: -22.0, word: 'HARBOUR' }, near: 10, far: 34, padClear: 3.3, padSlope: 1.4, padR: 3.3, D: [9, 8, 7, 6.5], ahead: 3, padIn: (x, z) => x < -8, gate: { x0: -5.0, x1: 5.6, z0: -23.6, z1: -20.9 },
    // the jars at a potter's size; the basin between the quay's arms a harbour: a calm cloud-water surface (open to
    // the west), quay walls with a kerb along its three land sides, skiffs moored in it (below: dress)
    // (the original's tall posts along the quay, each with a head on top, are its harbour lamps)
    // (KNARTAS-GATE: the original's lintels (body 31) stood on posts we draw as lamps and trees: drawn, they were grey
    // rocks hanging 2 m up beside the houses; left out. The slab on the gatehouse's roof (38) a stone slab, not a rock)
    // (ISLES-BAR: the original's pieces that stood on its arches and walls, which ours do not draw, hung 1.5-3.4 m over the
    //  ground or on a wall: a wooden frame on the canteen's front, two posts and a lamp over the lane: not built (S.open:
    //  the plan keeps its numbers), as the lintels are left out (bodies 26, 46 up high, 52, 53, 68, 69, 72, 80))
    // (#17 ?knartas=new: the original's four jars at the south arm's west end make room for the zeppelin's mooring mast)
    open: (o) => [26, 52, 53, 68, 69, 72, 80].includes(o.body) || (o.body === 46 && o.y > 5) || (KNARTAS_NEW && o.body >= 9 && o.body <= 12 && Math.hypot(o.x + 32.6, o.z + 40.2) < 2.2),
    shape: (o) => (o.body === 13 && o.kind === 'tall' ? 'lamp' : (o.body === 14 && o.y > 5) || (o.body === 31 && o.y > 4.5) ? 'skip' : o.body === 38 && o.y > 5 ? 'slab' : o.body === 16 && Math.hypot(o.x + 24.31, o.z + 18.51) < 0.05 ? 'skip' : (o.body === 44 && Math.hypot(o.x - 17.98, o.z + 15.84) < 0.05) || (o.body === 45 && Math.hypot(o.x - 19.26, o.z + 15.84) < 0.05) ? 'skip' : null),   // (KNARTAS-LEDGE: not the hedge's fence end the steps pass; DOOR-SWEEP: nor the pennant fence's panel and pole across the fishing family's door, which no way led round)
    lampPosts: true, jarMax: 1.15, harbour: { x0: -42, x1: -16.2, z0: -34.6, z1: -20.1, water: -0.12, open: 'x0' },
    // (KNARTAS-LEDGE: Quill's office's door on its ledge over the middle arm: steps down to the arm, a little toward its
    // south side, clear of the hedges and their fence on the north (narrower where they stand beside it); the arm's tree that
    // stood on the slope in their way stands beside their foot, on the arm)
    doorStairs: { 'knartas--30--18': { lo: -0.25, hi: 1.2, loTop: -0.8, topTo: 2.9 } },
    // (#17 ?knartas=new, franco.js: the houses are the Francos' round brown huts; the dig foreman's keeps the gold dome
    //  the Francos' rhyme names, story/francos.js — the only gold one, so the riddle points at one house)
    hut: { gold: ['knartas-22-15'] },
    // (WORLD-167z: the harbour's jars grouped, the sheds on the slope set down on it; the moored barge (the original's
    //  14.6 × 8.9 m vessel, body 43) to 6 m: a deck 3.6 m over the water, its wheelhouse and masts up to the original's height)
    w167: { layout: knaLayout167, hulkH: 6, pad: { x: -23.79, z: -41.79, sx: -15.65, sz: -37.95 } },
    layout: (L) => ({ ...L, decor: L.decor.map((o) => (o[8] === 27 && o[7] === 'tall' && Math.hypot(o[0] + 23.85, o[1] + 17.55) < 0.05 ? [o[0], -15.75, 2.59, ...o.slice(3)] : o)) }),
    crates: 'wood', lines: ['#f4eee0', '#3a7ac8', '#e8608a', '#f0c040'],
    landmark(api) {
      const pois = [{ ...api.S.target }];
      const L = api.near('beacon', -33.5, -17.6, 0, {}, 2.5);   // the harbour light at the middle arm's end
      if (L) pois.push({ x: L.x + 3.0, z: L.z, word: 'LIGHTHOUSE', at: L });
      return pois;
    },
    dress(api) {
      // the quay's edges: bollards, boats moored alongside in the clouds, nets, crates
      for (const [x0, x1, z, side] of [[-34, -10, -45.4, -1], [-34, -10, -35.0, 1], [-34, -10, -21.3, -1], [-34, -10, -14.6, 1]]) {
        for (let x = x0; x <= x1; x += 6) api.near('bollard', x, z - side * 0.2, 0, {}, 0.6);
      }
      for (const [x, z, ry] of [[-24, -48.6, Math.PI / 2], [-27, -11.4, -Math.PI / 2], [-12.5, -48.8, Math.PI / 2 + 0.2]]) api.add('skiff', x, z, ry, { color: ['#c84a3a', '#2f7f86', '#d89a30', '#7a3a8a'][Math.abs(Math.round(x)) % 4] });
      // moored in the harbour basin, tied to the quay (seen from the landing on the quay's spine)
      for (const [x, z, ry, c, tie] of [[-20.6, -30.4, Math.PI / 2, '#2f7f86', [-17.0, -30.4]], [-21.4, -25.6, Math.PI / 2 + 0.12, '#c84a3a', [-17.0, -25.6]], [-27.5, -31.6, 0.1, '#d89a30', [-27.5, -34.4]], [-30.5, -23.4, Math.PI - 0.15, '#7a3a8a', [-30.5, -20.3]]]) api.add('skiff', x, z, ry, { color: c, harbour: true, tie });
      api.open('netRack', 3, { lo: 1.6, space: 6, around: { x: -22, z: -40, r: 14 }, face: { x: -22, z: -30 } });
      api.open('crates', 5, { lo: 1.4, space: 4, around: { x: -15, z: -30, r: 16 }, opts: (i) => ({ n: 2 + (i % 3), seed: i + 3 }) });
      api.open('barrels', 3, { lo: 1.3, space: 5, around: { x: -18, z: -18, r: 12 } });
      api.open('laundry', 3, { lo: 1.8, space: 9, around: { x: 22, z: 20, r: 22 } });
      api.street({ benches: 4, clutter: 8, kinds: ['barrels', 'crates', 'jars', 'bin', 'planter'], lamps: 12, doors: 0.85, banners: 0, lines: true, fillSpacing: 8 });
      api.signs([{ word: 'VILLAGE', x: 22, z: 22 }]);
      // (#17 ?knartas=new: the zeppelin port at the south arm's west end: the mooring mast on the quay, the moored
      //  zeppelin over the clouds to the west; placed last, so nothing else of the plan moves for it)
      if (KNARTAS_NEW) api.near('zepMast', -32.6, -40.2, -Math.PI / 2, {}, 3.0) || api.add('zepMast', -32.6, -40.2, -Math.PI / 2, {});
    },
  },
  mosquibee: {   // the Mosquibees' honey island: a hive meadow on the broad top, flower beds and hives on the ledges
    keepClear: [[18.8, 24.5, 26.4, 30.0]],   // (MOSQLIFT-812: the lift's landing on the hilltop, local metres)
    // (ZEELICH-1 item 6: LBA2 has the Mosquibees under the gas: a warmer, hazier light; mild, the meadow keeps its colour)
    env: { fog: '#e2c8a8', sun: '#ffe0b0', hemiSky: '#f0dcc4', hemiGround: '#8a6a4a', sunI: 2.2, hemiI: 1.15, fogRange: [75, 280] }, gradeTint: [1.02, 0.99, 0.93], cloudTint: ['#fff0dc', '#fff2e0', '#fff4e8'],
    mainNear: { x: 28, z: -20 },
    // (ISLES-BAR: the hive keepers' hall stands on the ledge 13 m under the meadow's east edge, which nothing reached: a
    //  honey hoist down the cliff, the Mosquibees' own way for the jars)
    hoists: [{ id: 'mb_hoist', tower: [20.3, 9.8, Math.PI], h: 14.5, w: 2.0, head: [17.6, 9.8], foot: [22.5, 9.9] }],
    // (BRIDGES: the plank bridge to the honey islet ends 3–5 m over the honey room's yard, which was cut down to the room's
    //  door: a flight of steps from the bridge's south edge, by its last planks but one, down into the yard)
    flights: [{ a: [-8.51, 21.6], b: [-8.51, 27.25], w: 1.2, deck: true }, { a: [10.9, 30.3], b: [18.2, 30.3], w: 1.4, m812: true, hug: true }],
    trees: '#fff0b8', ground: ['#eef2a0', '#f4e890', '#e8d8b0'], pave: 'concrete', paveAt: () => false,
    walls: ['#fff4d8', '#f8e8c0', '#f4f0e0'], domes: [['#d89a30', '#ffe6a8'], ['#c8a020', '#fff0a0']],
    target: { x: 27, z: -6, word: 'HIVES' }, near: 12, far: 30,
    crates: 'nectar', lines: ['#f0c030', '#f4eee0', '#e8608a', '#9ad0b0'], flowerTrees: true,
    landmark(api) {
      const g = api.near('greatHive', 27, -11, 0, {}, 3);
      return [g ? { x: g.x, z: g.z + 4.0, word: 'HIVES', at: g } : { ...api.S.target }];
    },
    dress(api) {
      // rows of hives on the meadow, flower beds between them, a honey stall, nectar crates
      api.open('hive', 10, { lo: 2.0, space: 3.2, around: { x: 26, z: -22, r: 20 }, face: api.S.target });
      api.open('flowerBed', 6, { lo: 2.2, space: 5, around: { x: 26, z: -24, r: 20 }, opts: (i) => ({ w: 2.6, d: 1.2, colors: [['#f0c030', '#e8608a', '#f4eee0'], ['#c050d0', '#f0c030'], ['#e8343a', '#f4eee0', '#f0c030']][i % 3] }) });
      api.open('stall', 1, { lo: 3.0, space: 8, around: { x: 22, z: -14, r: 10 }, face: api.spawn, opts: () => ({ goods: 'honey', a: '#f0c030', b: '#fff4e0', seed: 5 }) });
      api.open('crates', 5, { lo: 1.6, space: 4, around: { x: 28, z: -18, r: 20 }, opts: (i) => ({ kind: 'nectar', n: 2 + (i % 3), seed: i + 1 }) });
      api.open('honey', 4, { lo: 1.4, space: 4, around: { x: 28, z: -18, r: 20 } });
      // the ledges below: hives and beds where the ground is flat (seen from the meadow's edge)
      api.ledges(['hive', 'flowerBed', 'hive', 'honey', 'crates'], 16, { space: 3.5, opts: { kind: 'nectar', colors: ['#f0c030', '#e8608a', '#f4eee0'] } });
      api.street({ benches: 3, clutter: 4, kinds: ['honey', 'crates', 'planter'], lamps: 10, doors: 0.8, banners: 0, lines: false, fillSpacing: 8 });
      api.signs([{ word: 'MEADOW', x: 30, z: -30 }]);
      // (MOSQ-812 / HONEY-812, the user: "why go there at all?": a post at the head of the steps down to the plank bridge,
      //  its arms to the honey islet (down the steps) and back to the shuttle)
      if (MOSQ812) api.near('signpost', 20.2, 31.9, 0, { any: true, slopeGap: 0.4, flat: 0.6, boards: [{ text: 'HONEY ISLET', tx: 10.3, tz: 28.2 }, { text: 'SHUTTLE', tx: api.pad.x, tz: api.pad.z }] }, 3);
    },
  },
  celebration: {   // Celebration Island: the original's ground (CELEBRAT) with the great figure of its later state
    // (ZEELICH-1 item 6: the volcano's island: a warm haze, the light lava-tinted)
    env: CELEB166 ? CEL166_ENV : { fog: '#f2cbb4', sun: '#ffd8b0', hemiSky: '#ffdcc8', hemiGround: '#a05a44', sunI: 2.5, hemiI: 1.25, fogRange: [80, 290] }, gradeTint: CELEB166 ? [1.01, 0.99, 0.97] : [1.04, 0.98, 0.93], cloudTint: ['#ffe2d4', '#ffe8dc', '#fff0e4'],
    // (CELEB-166: LBA2's dark volcanic rock: the cliffs a cooler, darker stone, the turf an ashier green, the light's
    //  bounce off the ground less red, so the grey figure reads grey)
    ...(CELEB166 ? { rock: '#a29ea8', rockHi: '#b4b0b8' } : {}),   // (pass 2: less violet, nearer the original's dark grey)
    // (CELEBRA2's new objects, kept as "risen"): twelve years on the figure still stands, its pit filled and paved
    // round its feet, and the island holds its festival there — masts round it, garlands up to the figure
    trees: '#ffd8ec', ground: CELEB166 ? ['#c2c8a0', '#b6bc96', '#d0c2b2'] : ['#e4f4b0', '#d8eca8', '#ecdcc0'], pave: 'cobble', paveAt: (x, z) => Math.hypot(x - 2, z - 1) < 10, paveSlope: 0.3,   // (REVIEW-ZEELICH-ART (e): the plaza's paving ran over the rock's slopes in sharp folds)
    walls: ['#fff0f4', '#f6dce6', '#fbf0e0'], domes: [['#c84a7a', '#ffc8dc'], ['#d89a30', '#ffe6a8']],
    // the figure's parts (CELEBRA2: 17 the body, 18 its back, 16 the head, 20 the crest, 12 + 19 + 21 a staff), set
    // on the paved plaza (9.5 m; they stood on the pit's floor at 6.5 m), numbered 800+ so they keep apart
    // (its body's box, 8.7 × 11.2 m, holds the arms and the robe's spread; our figure stands on a round base of
    // 7.2 m in the box's middle, so the plaza round it stays walkable)
    layout: (L) => ({ ...L, decor: [...L.decor, ...(L.risen || []).filter((o) => [12, 16, 17, 18, 19, 20, 21].includes(o[8]) && Math.hypot(o[0] - 2.2, o[1] - 0.6) < 9).map((o) => o[8] === 17 ? [2.2, 0.6, +(o[2] + 2.99).toFixed(2), 7.2, o[4], 7.2, o[6], o[7], 817] : [o[0], o[1], +(o[2] + 2.99).toFixed(2), o[3], o[4], o[5], o[6], o[7], 800 + o[8]])] }),
    shape: (o) => (o.body === 817 ? 'colossus' : o.body === 812 ? 'staff' : o.body > 800 ? 'skip' : CELEB166 && o.body === 1 ? 'templeGate' : null),
    // (CELEB-166: the original's temple building in grey stone; its west door's frame round the store's door)
    house: CELEB166 ? (o) => (o.body === 0 ? templeLook() : {}) : undefined,
    extra: CELEB166 ? lavaChannels : undefined,   // (CELEB-166 pass 2: the original's red lava channels down the volcanic slopes)
    colossus: { x: 2.2, z: 0.6, h: 28.3, r: 3.3 },
    target: { x: 2.2, z: 0.6, word: 'THE FIGURE' }, near: 7, far: 18, D: [7, 6.5, 6, 5.5, 5], ahead: 7.5, padClear: 3.0, padSlope: 1.4, padR: 3.2,
    crates: 'wood', lines: ['#e8608a', '#f0c040', '#3fa8b8', '#f4eee0', '#9a5ac8'],
    landmark(api) {
      const C = api.S.colossus, pois = [{ ...api.S.target, at: { x: C.x, z: C.z } }];
      // masts round the pit, pennants from each to the next and garlands up to the figure
      const masts = [];
      for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + k * Math.PI / 3; const m = api.near('pole', C.x + Math.sin(a) * 9.5, C.z + Math.cos(a) * 9.5, 0, { h: 5.6, flag: ['#e8608a', '#f0c040', '#3fa8b8', '#9a5ac8'][k % 4] }, 3); if (m) masts.push(m); }
      // (CELEB-166: the garlands' ends tied to the festival band round the figure's knees, on its robe)
      const end = (m) => { if (!CELEB166) return { x: C.x + (m.x - C.x) * 0.42, z: C.z + (m.z - C.z) * 0.42 }; const dx = m.x - C.x, dz = m.z - C.z, l = Math.hypot(dx, dz) || 1, r = figSurface(dx, dz, FIG166.band) + 0.22; return { x: C.x + dx / l * r, z: C.z + dz / l * r }; };
      masts.forEach((m, i) => { const n = masts[(i + 1) % masts.length]; if (masts.length > 2 && Math.hypot(m.x - n.x, m.z - n.z) < 14) api.line(m, 5.4, n, 5.4, { kind: 'pennants', sag: 0.6 }); api.line(m, 5.2, end(m), CELEB166 ? FIG166.band : 9.5, { kind: i % 2 ? 'garland' : 'lanterns', sag: 0.4 }); });
      return pois;
    },
    dress(api) {
      const C = api.S.colossus;
      api.open('stage', 1, { lo: 2.6, space: 8, around: { x: C.x, z: C.z, r: 18 }, face: C, opts: () => ({ w: 4.4, d: 2.4 }) });
      api.open('stall', 2, { lo: 2.6, space: 7, around: { x: C.x, z: C.z, r: 18 }, face: C, opts: (i) => ({ goods: ['fruit', 'cloth'][i], a: ['#e8608a', '#f0c040'][i], b: '#f8eee4', seed: i + 7 }) });
      api.open('boxPlanter', 4, { lo: 1.8, space: 5, around: { x: C.x, z: C.z, r: 16 }, opts: () => ({ len: 2.2 }) });
      api.street({ benches: 3, clutter: 4, kinds: ['planter', 'bin', 'jars'], lamps: 9, doors: 1, banners: 4, lines: true, lanterns: true, fillSpacing: 6 });
      api.giver(['money', 'magic'], C.x - 4.5, C.z + 6.5, 1);
      api.signs([{ word: 'FESTIVAL', x: C.x - 10, z: C.z + 6 }]);
    },
  },
  liftdock: {   // the original's ASCENCE: a cargo lift dock on stilts at the cloud line — decks at 5.5 and 6.7 m, the
    // lift tower on the upper deck, a crane over the east deck, crates stacked, a cloud barge alongside. Ours: the
    // shuttle's landing deck on the west, two stairs up to the upper deck, rails, the tower's working cage.
    decks: true, floors: [1, 9, 15, 19, 14, 32],
    extraDecor: [[-15.55, 13.9, 4.58, 12.1, 0.9, 10.0, 0, 'building', 990]],
    stairs: [{ ax: -6.2, az: 11.4, bx: -6.2, bz: 8.1, w: 2.2, y0: 5.48, y1: 6.74, n: 6 }, { ax: 7.0, az: 7.3, bx: 3.2, bz: 7.3, w: 1.9, y0: 5.48, y1: 6.74, n: 6 }],
    // (the original's lift tower 0/4/5, its piers 6/7/8, rails and beams 10–13/30, the crane 23–29, the pad 35, lamps 2/3)
    shape: (o) => ([0, 4, 5, 10, 11, 12, 13, 30, 23, 24, 25, 26, 27, 28, 29, 35, 2, 3].includes(o.body) ? 'skip' : [6, 7, 8].includes(o.body) ? 'pier'
      : [1, 9, 15, 19, 14, 32, 990].includes(o.body) ? 'deck' : o.body === 31 ? 'hulk' : [17, 20].includes(o.body) ? 'crate' : [21, 22].includes(o.body) ? 'jar' : null),
    hulk: { y: 0.95, h: 7.5 },
    trees: '#e0e8e4', ground: ['#d8dcc0', '#ccd0b4', '#d8ccb8'], pave: 'concrete', paveAt: () => false,
    walls: ['#e8dcd0', '#d8dce0', '#f0e4d8'], domes: [['#2f8a9a', '#a8e8ee'], ['#d89a30', '#ffe6a8']],
    target: { x: -3.8, z: 7.2, word: 'LIFT' }, near: 8, far: 22, D: [7.5, 7, 6.5, 6], ahead: 3, padClear: 2.6, padSlope: 0.6, padR: 3.4, padIn: (x) => x < -11,
    crates: 'cargo', lines: ['#f0c040', '#2f8a9a'],
    landmark(api) {
      const pois = [{ ...api.S.target, at: { x: -3.8, z: 3.3 } }];
      api.add('liftTower', -3.83, 3.33, 0, { h: 11, w: 3.4 });
      // (WORLD-167z: the original's two steel legs either side of the tower, x -7.65 and 0, their girders; the crate by
      //  the west leg (WEDGE-612's) and the tower's lever stay clear of its columns)
      if (W167) api.add('liftFrame', -3.83, 2.65, 0, {});
      const c = api.add('crane', 9.4, 3.3, Math.PI / 2, { h: 7, jib: 6.5 });
      pois.push({ x: 9.4, z: 6.8, word: 'CARGO DOCK', at: c });
      return pois;
    },
    dress(api) {
      for (const [x, z, ry, c] of [[-26, 6, 0.3, '#c84a3a'], [-25, 21, -0.2, '#2f7f86'], [-12, 25, 1.6, '#d89a30'], [16, 17, 1.2, '#7a3a8a']]) api.add('skiff', x, z, ry, { color: c });
      api.open('crates', 6, { lo: 0.9, space: 3, around: { x: 0, z: 12, r: 14 }, opts: (i) => ({ kind: i % 2 ? 'cargo' : 'wood', n: 2 + (i % 3), seed: i + 21 }) });
      api.open('barrels', 3, { lo: 0.9, space: 4, around: { x: -14, z: 14, r: 8 } });
      api.open('warn', 2, { lo: 1.0, space: 6, around: { x: 4, z: 12, r: 10 }, face: api.spawn, opts: (i) => ({ text: ['MIND THE EDGE', 'CRANE AREA'][i] }) });
      api.open('cageLamp', 5, { lo: 1.0, space: 6, around: { x: -4, z: 10, r: 18 } });
      api.giver(['money', 'life'], -3.8, 12.5, 1);
      api.signs([{ word: 'CARGO DOCK', x: 9.4, z: 6.8 }]);
    },
  },
  // ---- our own places (src/game/zplaces.js; not in LBA2) -------------------------------------------------------
  orchard: {   // the Nectar Orchard: a rounded hill of nectar trees in rows along its contours, the press house at its
    // foot, a cloud-catcher on the crown that combs water from the passing cloud for the trees
    trees: '#ffc8e0', ground: ['#d8eca0', '#cfe498', '#e8dcb8'], pave: 'concrete', paveAt: () => false,
    walls: ['#fff4e4', '#f8ead8', '#f4f0e0'], domes: [['#c84a7a', '#ffc8dc'], ['#d89a30', '#ffe6a8']],
    shape: (o) => (o.body === 940 || o.body === 941 ? 'blossom' : null),
    target: { x: 0, z: 0, word: 'CLOUD CATCHER' }, near: 16, far: 30, ahead: 9.5,
    crates: 'nectar', lines: ['#e8608a', '#f0c030', '#f4eee0'], flowerTrees: true,
    landmark(api) {
      const c = api.near('cloudCatcher', 0, 0, 0, {}, 3);
      const pois = [c ? { x: c.x, z: c.z + 5.4, word: 'CLOUD CATCHER', at: c } : { ...api.S.target }];
      const p = api.near('nectarPress', 4.0, 22.2, Math.PI, {}, 3);
      pois.push({ x: 4.0, z: 21.0, word: 'PRESS HOUSE', at: p });
      return pois;
    },
    dress(api) {
      api.open('hive', 6, { lo: 1.6, space: 6, around: { x: 0, z: 0, r: 30 } });
      api.open('flowerBed', 4, { lo: 1.8, space: 6, around: { x: 0, z: 18, r: 12 }, opts: (i) => ({ w: 2.6, d: 1.2, colors: [['#f0c030', '#e8608a', '#f4eee0'], ['#c050d0', '#f0c030']][i % 2] }) });
      api.open('crates', 4, { lo: 1.4, space: 4, around: { x: 2, z: 22, r: 9 }, opts: (i) => ({ kind: 'nectar', n: 2 + (i % 3), seed: i + 61 }) });
      api.open('honey', 3, { lo: 1.4, space: 4, around: { x: 2, z: 22, r: 9 } });
      api.open('stall', 1, { lo: 2.4, space: 8, around: { x: 0, z: 18, r: 10 }, face: api.spawn, opts: () => ({ goods: 'honey', a: '#e8608a', b: '#fff4e0', seed: 71 }) });
      api.street({ benches: 3, clutter: 4, kinds: ['honey', 'crates', 'planter'], lamps: 10, doors: 0.9, banners: 0, lines: false, fillSpacing: 9 });
      const pp = api.pois[1]; if (pp) api.giver(['life'], pp.at?.x ?? pp.x, pp.at?.z ?? pp.z, 1);
      api.signs([{ word: 'ORCHARD', x: -14, z: 6 }]);
    },
  },
  oldwatch: {   // the Old Watch: a crescent ridge over the clouds, the old watchtower broken on its north horn (its dome
    // fallen beside it), blocks of the old wall along the crest, a telescope on the south horn looking out
    trees: '#e8e0f0', ground: ['#dfe6b8', '#d2dcac', '#e2d4c0'], pave: 'concrete', paveAt: () => false,
    walls: ['#e8e0d8', '#e0d8d0'], domes: [['#5a8a8a', '#c8e0d8']],
    shape: (o) => (o.body >= 960 && o.body < 970 ? 'block' : null),
    env: { fog: '#ead2e2', sun: '#fff2e0', hemiSky: '#f4e4ff', hemiGround: '#9a7c98', sunI: 2.4, hemiI: 1.25, fogRange: [90, 320] },
    target: { ...watchAt(0.1), word: 'OLD WATCH' }, near: 12, far: 34, padClear: 3.0, padSlope: 1.4,
    padIn: (x, z) => { const C = OLDWATCH.C, s = (Math.atan2(z - C.z, C.x - x) + OLDWATCH.A) / (2 * OLDWATCH.A); return s > 0.25 && s < 0.8; },
    crates: 'wood', lines: null,
    landmark(api) {
      const n = watchAt(0.06), s = watchAt(0.93), C = OLDWATCH.C;
      const t = api.near('ruinedTower', n.x, n.z, 0, { r: 2.4, h: 7.5 }, 3);
      const pois = [t ? { x: t.x + (C.x - t.x) * 0.25, z: t.z + (C.z - t.z) * 0.25 + 1, word: 'OLD WATCH', at: t } : { ...api.S.target }];
      const ts = api.near('telescope', s.x, s.z, Math.atan2(s.x - C.x, s.z - C.z) + 0.6, {}, 3);
      if (ts) pois.push({ x: ts.x + (C.x - ts.x) * 0.15, z: ts.z + (C.z - ts.z) * 0.15, word: 'TELESCOPE', at: ts });
      return pois;
    },
    dress(api) {
      const t = api.pois[0].at;
      if (t) api.near('fallenDome', t.x + 4.2, t.z + 2.5, 0.8, {}, 3);
      api.open('brokenCol', 6, { lo: 1.2, space: 4.5, around: watchAt(0.3), opts: (i) => ({ h: [2.6, 1.4, 2.0, 0.9, 1.8, 1.2][i % 6] }) });
      api.open('brokenCol', 3, { lo: 1.2, space: 4.5, around: watchAt(0.7) , opts: (i) => ({ h: [1.6, 2.4, 1.0][i % 3] }) });
      const ts = api.pois[1]?.at; if (ts) api.giver(['magic', 'life'], ts.x, ts.z, 1);
      api.street({ benches: 2, clutter: 0, kinds: ['planter'], lamps: 0, doors: 0, banners: 0, lines: false, fillSpacing: 99 });
      api.signs([]);
    },
  },
  undergas: {   // Under Celebration: the gas works — a gas holder and a pump engine, pipes, caged lamps, a dimmer sky
    trees: '#d8d0e8', ground: ['#c8c8a8', '#b8bca0', '#c8b8a8'], pave: 'concrete', paveAt: (x, z) => Math.hypot(x + 17, z + 28) < 15,
    walls: ['#d8d0d8', '#c8c8d0', '#d8c8c0'], domes: [['#4a5a6a', '#a8b8c8'], ['#2f8a9a', '#a8e8ee']],
    env: { fog: '#cdb8cc', sun: '#ffe2c8', hemiSky: '#d8cce8', hemiGround: '#5a4c62', sunI: 2.0, hemiI: 1.05, fogRange: [75, 260] },
    target: { x: -15, z: -25, word: 'GAS WORKS' }, near: 16, far: 30,
    crates: 'cargo', lines: null,
    w167: { layout: undLayout167 },   // (WORLD-167z: the jars in one yard)
    landmark(api) {
      const pois = [{ ...api.S.target }];
      const g = api.near('gasHolder', -12.5, -33, 0, { r: 2.6, h: 5.2 }, 3);
      const p = api.near('pump', -13, -17.5, Math.PI / 2, {}, 2.5);
      if (g && p) api.pipe([{ x: g.x - 3.0, z: g.z + 1.5, h: 1.2 }, { x: g.x - 3.0, z: (g.z + p.z) / 2, h: 2.6 }, { x: p.x - 2.4, z: (g.z + p.z) / 2, h: 2.6 }, { x: p.x - 2.4, z: p.z - 1.4, h: 1.0 }]);
      if (g) pois.push({ x: g.x - 4.4, z: g.z, word: 'PUMP HOUSE', at: g });
      const g2 = api.near('gasHolder', -24, -41, 0, { r: 2.0, h: 4.2 }, 4);
      if (g && g2) api.pipe([{ x: g2.x + 2.4, z: g2.z, h: 1.0 }, { x: g2.x + 3.2, z: g2.z, h: 2.7 }, { x: g.x - 3.4, z: g2.z, h: 2.7 }, { x: g.x - 3.4, z: g.z - 1.6, h: 1.2 }]);
      return pois;
    },
    dress(api) {
      api.open('bottles', 4, { lo: 1.2, space: 5, around: { x: -18, z: -26, r: 16 }, opts: (i) => ({ n: 3 + (i % 3) }) });
      api.open('cageLamp', 8, { lo: 1.5, space: 7, around: { x: -22, z: -28, r: 22 } });
      api.open('pump', 1, { lo: 2.5, space: 8, around: { x: -30, z: -40, r: 10 } });
      api.open('crates', 4, { lo: 1.4, space: 5, around: { x: -20, z: -30, r: 18 }, opts: (i) => ({ kind: 'cargo', n: 2 + (i % 2), seed: i + 9 }) });
      api.open('barrels', 4, { lo: 1.3, space: 5, around: { x: -22, z: -26, r: 18 } });
      api.open('warn', 3, { lo: 1.2, space: 8, around: { x: -14, z: -26, r: 10 }, face: api.spawn, opts: (i) => ({ text: ['NO NAKED FLAMES', 'KEEP CLEAR', 'MIND THE EDGE'][i % 3] }) });
      api.street({ benches: 2, clutter: 8, kinds: ['barrels', 'crates', 'bottles', 'bin'], lamps: 0, cage: 10, doors: 0.8, banners: 0, lines: false });
      api.signs([{ word: 'LOOKOUT', x: 20, z: -10 }]);
    },
  },
  platform: {   // ZEELICH-1 item 5: the Wannies' island under the gas (LBA2's PLATFORM: the Building Company's yard by the
    // gem mine, the Wannie village of low houses, its chapel; it was "the High Platform", an industrial deck). The lift
    // from the Lift Dock (ASCENCE) comes down here: its foot by the company's yard. Handles: R.wannie (below)
    // (ZEELICH-1 item 6: under the gas — LBA2's Wannies' island: dim, warm and hazy, the light from below the gas)
    // (SKY-9: dim and warm but readable, R8: the gas lights the island from below — a warm hemisphere ground, not a dark
    //  one — and the haze is lighter than the ground; the cloud sea 4.5 m lower, under the island's edges (its channels
    //  read as chasms down to the gas), its billows in greys so the amber tint alone colours it, a glowing orange apart
    //  from the grey-tan paving, finer (cloudRep) so a narrow channel shows billows, not one flat patch; smaller puffs
    //  that stay in the channels instead of cutting their walls)
    env: { fog: '#b09a80', sun: '#ffcc98', hemiSky: '#ccb8a0', hemiGround: '#94704c', sunI: 2.4, hemiI: 1.6, fogRange: [50, 210] }, grade: 0.88, gradeTint: [1.02, 0.985, 0.94],
    cloudTint: ['#7a5030', '#b07a48', '#d09a60'], cloudGrey: true, cloudDrop: 4.5, cloudRep: 2, cloudOp: [1, 0.85, 0.3], puffScale: 0.6,
    trees: '#d8d0b8', ground: ['#b8a888', '#a89878', '#c0ac90'], pave: 'concrete', paveAt: (x, z) => x > 14 && x < 41 && z < -18.5,
    rock: '#b0a498', rockHi: '#c4b8a8',   // (SKY-9: a taupe stone, apart from the sandy ground and the amber gas; Zeelich's pink rock read magenta here)
    walls: ['#d8ccc0', '#cfc4b4', '#e0d4c4'], domes: [['#6a5a4a', '#c8b098'], ['#4a6a6a', '#a8c8c0']],
    target: { x: 27, z: -26, word: 'BUILDING COMPANY' }, near: 13, far: 30, padClear: 3.0, padSlope: 1.0, padR: 3.2, padIn: (x, z) => z < -19,
    crates: 'wood', lines: ['#c8a050', '#5a4a3a'],
    // (DOOR-CLEAR: the yard fence along the front of the Wannie house at (35, 15) ran on 0.2 m past the middle of its
    //  door, 1.4 m out: straight out of the door, or straight back in from where he lands, he walked into its end. It
    //  ends 0.95 m short of the door's middle now; the yard keeps its other sides)
    //  (and the original's two rail lengths 1.6 m up round that house's corner, with no balcony under them, are left out:
    //  drawn, they were a wooden frame hanging across the top of its door)
    shape: (o) => (o.y > 5.8 && Math.hypot(o.x - 37.4, o.z - 12.3) < 2.5 && Math.min(o.sx, o.sz) < 0.45 ? 'skip'
      : W167 && [41, 42, 43].includes(o.body) && o.x < -10 && o.z > 30 && o.y < 0.5 ? 'pile' : null),   // (WORLD-167z: the piles in the gas off the west shore)
    // (WORLD-167z: the tower's hanging slivers and the bell tower's jars left out; the tower's door stays on its south
    //  face, toward the pad, where the slivers had kept it)
    w167: { layout: platLayout167, pad: { x: 35.21, z: -45.79, sx: 27.71, sz: -45.96 }, face: (o) => (o.body === 21 && Math.hypot(o.x - 26.92, o.z + 38.23) < 0.3 ? [0, -1] : null) },
    layout: (L) => ({ ...L, decor: L.decor.map((o) => (Math.abs(o[0] - 39.62) < 0.05 && Math.abs(o[1] - 13.06) < 0.05 && o[5] > 3 ? [o[0], 12.48, o[2], o[3], o[4], 2.18, ...o.slice(6)] : o)) }),
    landmark(api) {
      const pois = [{ ...api.S.target }];
      // the company's board over its yard, before the long building facing the pad
      // (DOOR-SWEEP: to the east of the company's door, not before it: it stood across the way in, its board's
      //  collider down to the ground, and he could only reach the door round its end)
      api.near('boardSign', 31.0, -25.8, 0, { text: 'BUILDING COMPANY', w: 3.6 }, 1.0);
      // the gem mine's mouth on the ramp down to the village, facing west; the lift's foot at the ramp's head
      // (the yard itself is all routes: these are the planner's nearest free spots)
      const m = api.near('mineMouth', 27.5, -9.5, -Math.PI / 2, {}, 3);
      if (m) pois.push({ x: m.x - 3.5, z: m.z, word: 'MINE', at: m });
      const lf = api.near('liftTower', 27, -21.5, Math.PI / 2, { h: 7, w: 3.0 }, 3);
      if (lf) pois.push({ x: lf.x + 2.6, z: lf.z, word: 'LIFT', at: lf });
      // the chapel: the village's southernmost house, up on its terrace (its door faces east); its bell below
      api.near('bellFrame', 38.3, 29.8, 0, {}, 2);
      return pois;
    },
    dress(api) {
      // the ore by the lift's foot and the mine, barrels, caged lamps, the miners' warnings; the village's benches and lines
      api.open('crates', 8, { lo: 1.0, space: 2.6, around: { x: 24, z: -22, r: 8 }, opts: (i) => ({ kind: 'wood', n: 2 + (i % 2), seed: i + 40 }) });
      api.open('barrels', 3, { lo: 1.2, space: 4, around: { x: 30, z: -11, r: 7 } });
      api.open('warn', 3, { lo: 1.0, space: 7, around: { x: 29, z: -13, r: 9 }, face: api.spawn, opts: (i) => ({ text: ['MINE', 'KEEP CLEAR', 'NO NAKED FLAMES'][i % 3] }) });
      api.open('cageLamp', 6, { lo: 1.0, space: 6, around: { x: 30, z: 0, r: 26 } });
      api.street({ benches: 3, clutter: 6, kinds: ['crates', 'barrels', 'jars', 'bin'], lamps: 8, doors: 1, banners: 0, lines: true, fillSpacing: 6 });
      api.signs([{ word: 'VILLAGE', x: 30, z: 18 }, { word: 'CHAPEL', x: 33.5, z: 25 }]);
    },
  },
};

// the room each piece needs on the ground: a radius or a box (half sizes, turned with the piece)
const FOOT = {
  bin: () => ({ r: 0.42 }), planter: (o) => ({ r: o.big ? 0.9 : 0.72 }), boxPlanter: (o) => ({ hw: (o.len ?? 2.2) / 2 + 0.05, hd: 0.4 }),
  bench: () => ({ hw: 0.97, hd: 0.4 }), lamp: () => ({ r: 0.32 }), signpost: () => ({ r: 0.35 }), banner: () => ({ r: 0.3 }), pole: () => ({ r: 0.3 }),
  crates: (o) => ({ r: o.kind === 'cargo' ? 1.15 : 0.95 }), barrels: () => ({ r: 0.85 }), jars: () => ({ r: 0.72 }), honey: () => ({ r: 0.62 }),
  stall: () => ({ hw: 1.85, hd: 1.1 }), hive: () => ({ r: 0.72 }), greatHive: () => ({ r: 2.6 }), flowerBed: (o) => ({ hw: (o.w ?? 2.4) / 2 + 0.12, hd: (o.d ?? 1.2) / 2 + 0.12 }),
  plinth: () => ({ r: 2.4 }), stage: (o) => ({ hw: (o.w ?? 4.4) / 2 + 0.1, hd: (o.d ?? 2.4) / 2 + 0.75 }), fountain: () => ({ r: 2.5 }),
  gasHolder: (o) => ({ r: (o.r ?? 2.6) + 1.0 }), pump: () => ({ hw: 1.85, hd: 1.15 }), cageLamp: () => ({ r: 0.32 }), bottles: (o) => ({ hw: (o.n ?? 4) * 0.16 + 0.2, hd: 0.32 }),
  crane: () => ({ r: 1.65 }), warn: () => ({ r: 0.4 }), barrier: (o) => ({ hw: (o.len ?? 2.4) / 2 + 0.2, hd: 0.2 }),
  mast: () => ({ r: 0.95 }), flagPole: () => ({ r: 0.3 }), waterTank: () => ({ r: 1.05 }), bollard: () => ({ r: 0.3 }), beacon: () => ({ r: 1.3 }),
  netRack: (o) => ({ hw: (o.w ?? 2.6) / 2 + 0.12, hd: 0.25 }), laundry: (o) => ({ hw: (o.w ?? 3.2) / 2 + 0.12, hd: 0.25 }),
  // ZL-ALL / CONNECT
  shuttleBoard: () => ({ hw: 1.0, hd: 0.3 }), weighBeam: () => ({ r: 1.6 }), cloudCatcher: () => ({ r: 4.7 }), nectarPress: () => ({ hw: 1.15, hd: 0.9 }),
  ruinedTower: () => ({ r: 2.6 }), telescope: () => ({ r: 1.8 }), brokenCol: () => ({ r: 0.5 }), fallenDome: () => ({ r: 2.3 }), liftTower: (o) => ({ r: (o.w ?? 3) * 0.75 }),
  // ZEELICH-1 item 5
  mineMouth: () => ({ hw: 3.0, hd: 2.0 }), bellFrame: () => ({ r: 1.0 }), boardSign: (o) => ({ hw: (o.w ?? 2.6) / 2 + 0.1, hd: 0.3 }),
  zepMast: () => ({ r: 1.45 }),   // (#17)
  liftFrame: () => ({ hw: 4.2, hd: 3.1 }),   // (WORLD-167z)
};
// how tall each piece stands (for the camera's view: the big ones are kept out of a chosen view's foreground)
const HGT = { gasHolder: (o) => (o.r ?? 2.6) > 2.2 ? (o.h ?? 5.2) + 1.2 : (o.h ?? 4.2) + 1.2, crane: (o) => o.h ?? 9, mast: (o) => o.h ?? 8, waterTank: () => 3.6, beacon: () => 5.9,
  greatHive: () => 5.2, stall: () => 2.6, pump: () => 2.8, liftTower: (o) => o.h ?? 11, cloudCatcher: (o) => o.h ?? 6.8, ruinedTower: (o) => o.h ?? 7.5,
  weighBeam: () => 4.6, telescope: () => 2.4, stage: () => 2.0, nectarPress: () => 2.6, fountain: () => 3.6, plinth: () => 3.2, netRack: () => 2.3, laundry: () => 2.3,
  colossus: (o) => o.h ?? 28, fallenDome: () => 2.0, hive: () => 1.3, crates: () => 1.3, barrels: () => 0.9, honey: () => 1.0, bench: () => 0.9, planter: () => 1.2,
  boxPlanter: () => 0.8, flowerBed: () => 0.6, bin: () => 1.1, jars: () => 0.8, bottles: () => 1.2, barrier: () => 1.1, brokenCol: (o) => o.h ?? 2.2, warn: () => 2.0,
  mineMouth: () => 4.4, bellFrame: () => 3.2, boardSign: () => 2.6, zepMast: () => 8.0, liftFrame: () => 11.4 };
const pieceH = (kind, o = {}) => HGT[kind]?.(o) ?? 1.0;
const THIN_PIECES = new Set(['lamp', 'cageLamp', 'banner', 'pole', 'signpost', 'flagPole', 'bollard', 'post', 'shuttleBoard', 'skiff', 'warn']);
const FS = 0.5;   // the plan's grid (m)
let DEBUG_PLAN = null;

function planIsland(name, L, A, debug = false) {
  if (debug) DEBUG_PLAN = [];
  const S = STYLE[name] || {}, rr = rng(name.length * 977 + L.nx * 13);
  const { nx, nz } = L, { H, comp, main, steep } = A;
  const fx = Math.floor(A.w / FS) + 1, fz = Math.floor(A.d / FS) + 1, X0 = -A.w / 2, Z0 = -A.d / 2, N = fx * fz;
  const wx = (i) => X0 + i * FS, wz = (j) => Z0 + j * FS, ci = (x) => Math.round((x - X0) / FS), cj = (z) => Math.round((z - Z0) / FS);
  const inF = (i, j) => i >= 0 && j >= 0 && i < fx && j < fz;
  const K = (x, z) => { const i = ci(x), j = cj(z); return inF(i, j) ? j * fx + i : -1; };
  const hAt = A.floorAt ? (x, z) => A.floorAt(x, z) : (x, z) => {
    const gxf = A.gx(x), gzf = A.gz(z), i = Math.floor(gxf), j = Math.floor(gzf), u = gxf - i, v = gzf - j; let s = 0, w = 0;
    for (const [a, b, ww] of [[i, j, (1 - u) * (1 - v)], [i + 1, j, u * (1 - v)], [i, j + 1, (1 - u) * v], [i + 1, j + 1, u * v]]) {
      if (a < 0 || b < 0 || a >= nx || b >= nz || H[b * nx + a] == null) continue; s += H[b * nx + a] * ww; w += ww;
    }
    return w ? s / w : null;
  };
  // the fine grid: area (the data point's walkable area, -1 steep, -2 sea), slope, objects (occupied / solid)
  const area = new Int32Array(N).fill(-2), stp = new Uint8Array(N), occ = new Uint8Array(N), sol = new Uint8Array(N), keep = new Uint8Array(N);
  for (let j = 0; j < fz; j++) for (let i = 0; i < fx; i++) {
    const x = wx(i), z = wz(j), k = j * fx + i, gi = Math.round(A.gx(x)), gj = Math.round(A.gz(z));
    if (gi < 0 || gj < 0 || gi >= nx || gj >= nz || H[gj * nx + gi] == null) continue;
    if (A.floorAt && [[0, 0], [0.45, 0], [-0.45, 0], [0, 0.45], [0, -0.45]].some(([a, b]) => A.floorAt(x + a, z + b) == null)) continue;   // (on decks: not at a brink)
    area[k] = comp[gj * nx + gi];
    const fi = Math.floor(A.gx(x)), fj = Math.floor(A.gz(z));
    for (const [a, b] of [[fi, fj], [fi + 1, fj], [fi, fj + 1], [fi + 1, fj + 1]]) {
      if (a < 0 || b < 0 || a >= nx || b >= nz || (H[b * nx + a] == null && !A.floorAt) || steep[b * nx + a]) stp[k] = 1;
    }
  }
  const rect = (x, z, hw, hd, fn) => { for (let j = cj(z - hd); j <= cj(z + hd); j++) for (let i = ci(x - hw); i <= ci(x + hw); i++) if (inF(i, j)) fn(j * fx + i); };
  for (const o of A.decor) {
    if (A.floors && o.shape === 'deck') continue;   // (a deck is the ground there)
    rect(o.x, o.z, Math.max(0.1, o.sx / 2) + 0.25, Math.max(0.1, o.sz / 2) + 0.25, (k) => { occ[k] = 1; });
    if (o.solid) rect(o.x, o.z, Math.max(0.1, o.sx / 2) + 0.38, Math.max(0.1, o.sz / 2) + 0.38, (k) => { sol[k] = 1; });
  }
  // the Grand Hall's portico (columns, steps) before its front
  if (S.portico) { const q = S.portico; rect((q.x0 + q.x1) / 2, (q.z0 + q.z1) / 2, (q.x1 - q.x0) / 2, (q.z1 - q.z0) / 2, (k) => { occ[k] = 1; }); rect((q.x0 + q.x1) / 2, q.zc, (q.x1 - q.x0) / 2, 0.75, (k) => { sol[k] = 1; }); }
  // a gatehouse's passage (Knartas: the two houses across the causeway to the harbour) is open
  if (S.gate) rect((S.gate.x0 + S.gate.x1) / 2, (S.gate.z0 + S.gate.z1) / 2, (S.gate.x1 - S.gate.x0) / 2 + 0.5, (S.gate.z1 - S.gate.z0) / 2 - 0.4, (k) => { sol[k] = 0; occ[k] = 1; });
  const walk = new Uint8Array(N);
  for (let k = 0; k < N; k++) walk[k] = area[k] === main && !stp[k] && !sol[k] ? 1 : 0;
  const chamfer = (src) => {
    const d = new Float32Array(N), a = FS, b = FS * 1.4142;
    for (let k = 0; k < N; k++) d[k] = src(k) ? 0 : 1e9;
    for (let j = 0; j < fz; j++) for (let i = 0; i < fx; i++) { const k = j * fx + i; let v = d[k]; if (i > 0) v = Math.min(v, d[k - 1] + a); if (j > 0) { v = Math.min(v, d[k - fx] + a); if (i > 0) v = Math.min(v, d[k - fx - 1] + b); if (i < fx - 1) v = Math.min(v, d[k - fx + 1] + b); } d[k] = v; }
    for (let j = fz - 1; j >= 0; j--) for (let i = fx - 1; i >= 0; i--) { const k = j * fx + i; let v = d[k]; if (i < fx - 1) v = Math.min(v, d[k + 1] + a); if (j < fz - 1) { v = Math.min(v, d[k + fx] + a); if (i < fx - 1) v = Math.min(v, d[k + fx + 1] + b); if (i > 0) v = Math.min(v, d[k + fx - 1] + b); } d[k] = v; }
    return d;
  };
  const dSol = chamfer((k) => sol[k] || area[k] === -2), dStp = chamfer((k) => stp[k] === 1), dOcc = chamfer((k) => occ[k] || area[k] === -2);
  const disc = (x, z, r, pred) => { for (let j = cj(z - r); j <= cj(z + r); j++) for (let i = ci(x - r); i <= ci(x + r); i++) { const dx = wx(i) - x, dz = wz(j) - z; if (dx * dx + dz * dz > r * r) continue; if (!inF(i, j) || !pred(j * fx + i)) return false; } return true; };
  const line = (ax, az, bx, bz, pred) => { const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 0.25); for (let t = 0; t <= n; t++) { const k = K(ax + ((bx - ax) * t) / n, az + ((bz - az) * t) / n); if (k < 0 || !pred(k)) return false; } return true; };
  const range = (x, z, r) => { let lo = 1e9, hi = -1e9; for (let a = -r; a <= r + 1e-6; a += 1) for (let b = -r; b <= r + 1e-6; b += 1) { if (a * a + b * b > r * r + 0.01) continue; const h = hAt(x + a, z + b); if (h == null) return 1e9; lo = Math.min(lo, h); hi = Math.max(hi, h); } return hi - lo; };
  // ---- the play camera's view (src/engine/camera.js, the LBA view): what stands between it and him. `tall` holds
  // the top of whatever solid stands on each cell (the original's objects now, our pieces as they are placed;
  // slender things — lamps, poles, sign posts — don't count). view() casts a fan of rays over the lower part of
  // the frame (the ground between the camera and him) and to his body: the share of them stopped by an object
  // short of him is the foreground clutter, `body` whether he is hidden. camKeep marks the ground under those
  // rays (low enough to be hit by a tall piece) so the dressing keeps tall pieces out of a chosen view.
  const tall = new Float32Array(N).fill(-1e9);
  const THIN = new Set(['plant', 'slab', 'deck', 'pier', 'fence', 'post', 'pole', 'lamp', 'skip', 'figure']);
  for (const o of A.decor) if (o.solid && !THIN.has(o.shape)) rect(o.x, o.z, Math.max(0.1, o.sx / 2), Math.max(0.1, o.sz / 2), (k) => { tall[k] = Math.max(tall[k], o.y + o.sy); });
  const VIEW = (() => { const pitch = (300 / 4096) * Math.PI * 2; return { cp: Math.cos(pitch), sp: Math.sin(pitch), dist: 11800 / 750, ah: 2500 / 750, ty: Math.tan((43.6 / 2) * Math.PI / 180) }; })();
  const camKeep = new Uint8Array(N);
  const view = (hx, hz, ux, uz, { stamp = false } = {}) => {
    const hy = hAt(hx, hz) ?? 0, { cp, sp, dist, ah, ty } = VIEW, tx = ty * 16 / 9;
    const fxp = hx + ux * ah, fzp = hz + uz * ah, cx0 = fxp - ux * cp * dist, cz0 = fzp - uz * cp * dist;
    const cy0 = Math.max(hy + 1 + sp * dist, (hAt(cx0, cz0) ?? -9) + 1.5);
    // the camera's frame: forward f (to the look point), right r, up v
    let f = [fxp - cx0, hy + 1 - cy0, fzp - cz0]; const fl = Math.hypot(...f); f = f.map((c) => c / fl);
    let rv = [-f[2], 0, f[0]]; const rl = Math.hypot(...rv); rv = rv.map((c) => c / rl);
    const v = [rv[1] * f[2] - rv[2] * f[1], rv[2] * f[0] - rv[0] * f[2], rv[0] * f[1] - rv[1] * f[0]];
    const tHero = Math.hypot(hx - cx0, hy + 1 - cy0, hz - cz0);
    const march = (d, tMax, mark) => {
      for (let t = 0.6; t < tMax; t += 0.35) {
        const x = cx0 + d[0] * t, y = cy0 + d[1] * t, z = cz0 + d[2] * t, k = K(x, z);
        if (k < 0) continue;
        if (mark && y - (hAt(x, z) ?? -9) < 4.5 && t < tHero) camKeep[k] = 1;
        if (tall[k] > y) return t;
        const g = hAt(x, z); if (g != null && y < g) return -1;
      }
      return -1;
    };
    // (a ray stopped short of him counts whole; one stopped beside him, at his depth, half: a big thing filling a
    // side of the frame right by him crowds the view too)
    let hit = 0, n = 0;
    for (const sy of [-0.85, -0.55, -0.25, 0.05, 0.35]) for (const sx of [-0.85, -0.5, -0.17, 0.17, 0.5, 0.85]) {
      const d = [f[0] + rv[0] * sx * tx + v[0] * sy * ty, f[1] + rv[1] * sx * tx + v[1] * sy * ty, f[2] + rv[2] * sx * tx + v[2] * sy * ty], dl = Math.hypot(...d);
      const t = march(d.map((c) => c / dl), tHero + 2.6, stamp && sy < 0.2); n++;   // (nothing past him counts)
      if (t > 0 && t < tHero - 1.0) hit++;
      else if (t > 0 && t < tHero + 2.5) hit += 0.5;
    }
    let body = 0;
    for (const yy of [0.5, 1.2, 1.8]) { const d = [hx - cx0, hy + yy - cy0, hz - cz0], dl = Math.hypot(...d); if (march(d.map((c) => c / dl), dl - 0.6, false) > 0) body++; }
    return { fg: hit / n, body: body / 3, cam: { x: cx0, z: cz0 } };
  };

  // ---- the landing: the shuttle at one side of the main area, Twinsen a few metres toward the landmark, facing it
  // (the play camera sits behind him, so the shuttle stays behind the camera and the first view is the island)
  const T = S.target || { x: A.mid.x, z: A.mid.z, word: '' };
  // how much of the shuttle the play camera shows at the arrival (src/engine/camera.js, the LBA view: 15.7 m from a
  // point 3.3 m ahead of him, 26.4 degrees down, 43.6 degrees high, 16:9): of 18 points on its hull, those in frame
  const shuttleSeen = (hx, hy, hz, fx2, fz2, px, py, pz) => {
    const pitch = (300 / 4096) * Math.PI * 2, dist = 11800 / 750, ah = 2500 / 750, cp = Math.cos(pitch), sp = Math.sin(pitch);
    const cx0 = hx + fx2 * ah - fx2 * cp * dist, cz0 = hz + fz2 * ah - fz2 * cp * dist, cy0 = hy + 1 + sp * dist;
    const ty = Math.tan((43.6 / 2) * Math.PI / 180), tx = ty * 16 / 9;
    let n = 0;
    for (const yy of [1.0, 2.2, 3.4]) for (let q = 0; q < 6; q++) {
      const a = (q / 6) * Math.PI * 2, r = yy > 3 ? 1.4 : 3.3, X = px + Math.sin(a) * r - cx0, Z = pz + Math.cos(a) * r - cz0, Y = py + yy - cy0;
      const zf = X * fx2 + Z * fz2, xr = X * fz2 - Z * fx2, depth = zf * cp - Y * sp, vy = zf * sp + Y * cp;
      if (depth > 0.3 && Math.abs(xr / (depth * tx)) < 1 && Math.abs(vy / (depth * ty)) < 1) n++;
    }
    return n;
  };
  // (only landings from which the target can be walked to)
  const tReach = new Uint8Array(N);
  {
    // (from the nearest walkable cell that isn't a pocket between objects)
    const cand = [];
    for (let j = cj(T.z - 8); j <= cj(T.z + 8); j++) for (let i = ci(T.x - 8); i <= ci(T.x + 8); i++) if (inF(i, j) && walk[j * fx + i]) cand.push([Math.hypot(wx(i) - T.x, wz(j) - T.z), j * fx + i]);
    cand.sort((a, b) => a[0] - b[0]);
    let ok = false;
    for (const [, tk] of cand) {
      if (tReach[tk]) continue;
      tReach.fill(0);
      const q = [tk]; tReach[tk] = 1;
      for (let h = 0; h < q.length; h++) { const k = q[h], i = k % fx; for (const m of [i > 0 ? k - 1 : -1, i < fx - 1 ? k + 1 : -1, k - fx, k + fx]) if (m >= 0 && m < N && walk[m] && !tReach[m]) { tReach[m] = 1; q.push(m); } }
      if (q.length > 400) { ok = true; break; }
    }
    if (!ok) tReach.fill(1);
  }
  let best = null; const why = [0, 0, 0, 0, 0, 0, 0, 0], cands = [];
  for (let z = Z0 + 5; z < -Z0 - 5; z += 1) for (let x = X0 + 5; x < -X0 - 5; x += 1) {
    const k = K(x, z); if (k < 0 || !walk[k] || (S.padIn && !S.padIn(x, z))) continue;
    if (dSol[k] < (S.padClear ?? 3.9) || dStp[k] < (S.padSlope ?? 2.6)) { why[0]++; continue; }
    if (DEBUG_PLAN) DEBUG_PLAN.push([x, z]);
    const dT = Math.hypot(T.x - x, T.z - z); if (dT < (S.near ?? 12)) { why[1]++; continue; }
    if (!disc(x, z, S.padR ?? 3.7, (q) => area[q] === main && !sol[q])) { why[2]++; continue; }
    const fl = range(x, z, 3); if (fl > 1.0) { why[3]++; continue; }
    const hp = hAt(x, z);
    for (const D of S.D || [8.5, 9.5, 7.5, 6.5]) for (const beta of [0, 0.4, -0.4, 0.65, -0.65, 0.9, -0.9, 1.2, -1.2]) {
      // he stands D from the shuttle, off its line to the landmark by beta, facing the landmark
      const ba = Math.atan2(T.x - x, T.z - z) + beta, sx = x + Math.sin(ba) * D, sz = z + Math.cos(ba) * D;
      const dS = Math.hypot(T.x - sx, T.z - sz); if (dS < (S.ahead ?? 4.5)) { why[7]++; continue; }
      const ux = (T.x - sx) / dS, uz = (T.z - sz) / dS;
      const sk = K(sx, sz); if (sk < 0 || !disc(sx, sz, 1.2, (q) => walk[q] === 1) || !tReach[sk]) { why[4]++; continue; }
      const hs = hAt(sx, sz); if (Math.abs(hs - hp) > 1.6) { why[5]++; continue; }
      if (!line(x + Math.sin(ba) * 4.0, z + Math.cos(ba) * 4.0, sx, sz, (q) => walk[q] === 1)) { why[6]++; continue; }
      const ak = K(sx + ux * 4, sz + uz * 4), ahead = ak >= 0 && area[ak] === main ? 4 : 0;
      const seen = shuttleSeen(sx, hs, sz, ux, uz, x, hp, z);
      const score = Math.min(dT, S.far ?? 34) + ahead - fl * 3 - Math.abs(hs - hp) * 0.6 + Math.min(dSol[k], 7) * 0.3 - seen * 4 - Math.abs(beta) * 2;
      cands.push({ score, x, z, sx, sz, a: Math.atan2(ux, uz), seen });
    }
  }
  // (and nothing big between the camera and him: the original's objects here, the dressing kept out below; the
  // camera's view is cast for the best few dozen only)
  cands.sort((a, b) => b.score - a.score);
  for (const c of cands.slice(0, 48)) {
    const V = view(c.sx, c.sz, Math.sin(c.a), Math.cos(c.a)); c.fg = V.fg; c.score -= Math.max(0, V.fg - 0.08) * 14 + V.body * 8;   // (a little clutter is a town's: only more counts)
    if (!best || c.score > best.score) best = c;
  }
  // (WORLD-167z: where a fix moved what the landing's choice weighs, the shuttle lands where it did: S.w167.pad, the old
  //  landing's pad and where he stands, when it is still a candidate)
  { const W = W167 && S.w167?.pad, c = W && cands.find((c) => Math.hypot(c.x - W.x, c.z - W.z) < 0.3 && Math.hypot(c.sx - W.sx, c.sz - W.sz) < 0.3); if (c) best = c; }
  const pad = best ? { x: best.x, z: best.z, toward: best.a } : { x: A.pad.x, z: A.pad.z, toward: A.pad.toward };
  { let s = 0, n = 0; for (let a = -1.7; a <= 1.7; a += 1.7) for (let b = -1.7; b <= 1.7; b += 1.7) { const h = hAt(pad.x + a, pad.z + b); if (h != null) { s += h; n++; } } pad.y = n ? s / n : A.pad.y; }
  const spawn = best ? { x: best.sx, z: best.sz, a: best.a } : null;   // (none: beside the pad, as before)
  // the shuttle and the walk from it are kept clear; the shuttle blocks
  const stamp = (x, z, r, arr, v = 1) => disc(x, z, r, (k) => { arr[k] = v; return true; });
  stamp(pad.x, pad.z, 5.0, keep); stamp(pad.x, pad.z, 3.6, walk, 0);
  // (MOSQLIFT-812: the honey lift's top walk lands on the hilltop: its landing stays clear of beds and hives)
  for (const [x0, x1, z0, z1] of (S.keepClear || []).filter(() => MOSQ812 && !MOSQSTEPS)) rect((x0 + x1) / 2, (z0 + z1) / 2, (x1 - x0) / 2, (z1 - z0) / 2, (k) => { keep[k] = 1; });
  for (const f of A.floors || []) if (f.stair) rect((f.x0 + f.x1) / 2, (f.z0 + f.z1) / 2, (f.x1 - f.x0) / 2 + 0.8, (f.z1 - f.z0) / 2 + 0.8, (k) => { keep[k] = 1; });   // (stairs stay clear)
  if (spawn) { stamp(spawn.x, spawn.z, 2.0, keep); line(pad.x, pad.z, spawn.x, spawn.z, (k) => { keep[k] = 1; return true; }); view(spawn.x, spawn.z, Math.sin(spawn.a), Math.cos(spawn.a), { stamp: true }); }
  // (DOOR-SWEEP: the way in to every house door stays clear of our dressing, 2.2 m out and 0.7 m either side of the
  //  door's middle: a lamp, a crate and the Building Company's board had stood across some, and a door led in only to
  //  a player who found the gap. The original's own objects are not moved)
  for (const o of A.decor) {
    if (o.shape !== 'house' || o.noDoor || !o.face) continue;
    const t = o.face, ex = Math.max(0.2, o.sx), ez = Math.max(0.2, o.sz), dx = o.x + t[0] * (ex / 2), dz = o.z + t[1] * (ez / 2);
    rect(dx + t[0] * 1.1, dz + t[1] * 1.1, t[0] ? 1.1 : 0.7, t[1] ? 1.1 : 0.7, (k) => { keep[k] = 1; });
  }
  const start = spawn ? K(spawn.x, spawn.z) : K(pad.x + Math.sin(pad.toward) * 4.8, pad.z + Math.cos(pad.toward) * 4.8);

  // ---- reach: what he can walk to from the landing (the plan never cuts any of it off)
  const reach = new Uint8Array(N), par = new Int32Array(N);
  const bfs = () => {
    reach.fill(0); if (start < 0 || !walk[start]) return 0;
    const q = [start]; reach[start] = 1; par[start] = -1;
    for (let h = 0; h < q.length; h++) {
      const k = q[h], i = k % fx;
      for (const m of [i > 0 ? k - 1 : -1, i < fx - 1 ? k + 1 : -1, k - fx, k + fx]) if (m >= 0 && m < N && walk[m] && !reach[m]) { reach[m] = 1; par[m] = k; q.push(m); }
    }
    return q.length;
  };
  let reachN = bfs();
  // the walkable cells in a band round a piece: one connected strip (or none) means nothing is cut off by it
  const bandSplit = (x, z, R0) => {
    const r0 = R0 + 0.45, r1 = R0 + 1.3, cells = new Set();
    for (let j = cj(z - r1); j <= cj(z + r1); j++) for (let i = ci(x - r1); i <= ci(x + r1); i++) {
      if (!inF(i, j)) continue; const d = Math.hypot(wx(i) - x, wz(j) - z), k = j * fx + i;
      if (d > r0 && d <= r1 && walk[k]) cells.add(k);
    }
    if (!cells.size) return false;
    const seen = new Set(), q = [cells.values().next().value]; seen.add(q[0]);
    for (let h = 0; h < q.length; h++) { const k = q[h]; for (const m of [k - 1, k + 1, k - fx, k + fx]) if (cells.has(m) && !seen.has(m)) { seen.add(m); q.push(m); } }
    return seen.size < cells.size;
  };
  const items = [], pois = [], rej = [0, 0, 0, 0, 0, 0, 0, 0];
  const fit = (kind, x, z, ry, o) => {
    const f = FOOT[kind](o), c = Math.cos(ry), s = Math.sin(ry), R0 = f.r ?? Math.hypot(f.hw, f.hd);
    const inside = [], ring = [];
    for (let j = cj(z - R0 - 0.5); j <= cj(z + R0 + 0.5); j++) for (let i = ci(x - R0 - 0.5); i <= ci(x + R0 + 0.5); i++) {
      if (!inF(i, j)) return null;
      const dx = wx(i) - x, dz = wz(j) - z, k = j * fx + i;
      let a, b;
      if (f.r != null) { const d = Math.hypot(dx, dz); a = d <= f.r; b = d <= f.r + 0.45; }
      else { const lx = c * dx - s * dz, lz = s * dx + c * dz; a = Math.abs(lx) <= f.hw && Math.abs(lz) <= f.hd; b = Math.abs(lx) <= f.hw + 0.45 && Math.abs(lz) <= f.hd + 0.45; }
      if (a) inside.push(k); if (b) ring.push(k);
    }
    return { inside, ring, R0 };
  };
  // put a piece: on free, flat ground of the main area (o.any: any walkable area, for the ledges), off the routes
  const put = (kind, x, z, ry = 0, o = {}) => {
    const F = fit(kind, x, z, ry, o); if (!F || !F.inside.length) { rej[0]++; return null; }
    let lo = 1e9, hi = -1e9;
    const hg = pieceH(kind, o), big = hg >= 2.2 && !THIN_PIECES.has(kind);
    for (const k of F.inside) {
      if (occ[k]) { rej[1]++; return null; }
      if (keep[k] || (big && camKeep[k])) { rej[2]++; return null; }
      if (stp[k] || sol[k]) { rej[3]++; return null; }
      if (o.any ? area[k] < 0 : area[k] !== main) { rej[4]++; return null; }
      if (dStp[k] < (o.slopeGap ?? 0.9)) { rej[5]++; return null; }
      const h = hAt(wx(k % fx), wz(Math.floor(k / fx))); if (h == null) return null; lo = Math.min(lo, h); hi = Math.max(hi, h);
    }
    if (hi - lo > (o.flat ?? (F.R0 > 1.5 ? 0.5 : 0.35))) { rej[6]++; return null; }
    if (!o.any) {
      const was = F.ring.map((k) => walk[k]), lost = F.ring.reduce((n, k) => n + (reach[k] ? 1 : 0), 0);
      for (const k of F.ring) walk[k] = 0;
      if (bandSplit(x, z, F.R0)) {   // (only when the ground round it is broken up can it cut anything off)
        const n2 = bfs();
        if (n2 < reachN - lost - 2) { F.ring.forEach((k, i) => { walk[k] = was[i]; }); bfs(); rej[7]++; return null; }
        reachN = n2;
      } else { for (const k of F.ring) reach[k] = 0; reachN -= lost; }
    }
    const gap = o.gap ?? 0.45;
    for (const k of F.ring) occ[k] = 1;
    if (gap > 0.45) disc(x, z, F.R0 + gap, (k) => { occ[k] = 1; return true; });
    if (!THIN_PIECES.has(kind)) for (const k of F.inside) tall[k] = Math.max(tall[k], lo + hg);
    const it = { kind, x: +x.toFixed(2), z: +z.toFixed(2), ry: +ry.toFixed(3), o };
    items.push(it);
    return it;
  };
  // try round a point (a spiral of offsets) until a piece fits; ry may follow `face`
  const near = (kind, x, z, ry, o = {}, rad = 2) => {
    for (let d = 0; d <= rad + 1e-6; d += 0.5) {
      const n = d ? Math.max(6, Math.round(d * 6)) : 1;
      for (let q = 0; q < n; q++) { const a = (q / n) * Math.PI * 2 + d; const px = x + Math.sin(a) * d, pz = z + Math.cos(a) * d; const it = put(kind, px, pz, o.face ? Math.atan2(o.face.x - px, o.face.z - pz) : ry, o); if (it) return it; }
    }
    return null;
  };
  const add = (kind, x, z, ry = 0, o = {}) => {
    const it = { kind, x, z, ry, o }; items.push(it);
    const f = FOOT[kind]?.(o), y = hAt(x, z);
    if (f && y != null && !THIN_PIECES.has(kind)) disc(x, z, f.r ?? Math.max(f.hw, f.hd), (k) => { tall[k] = Math.max(tall[k], y + pieceH(kind, o)); return true; });
    return it;
  };
  const lines = [];
  const lineItem = (a, ha, b, hb, o = {}) => lines.push({ kind: 'line', a: { x: a.x, z: a.z, h: ha }, b: { x: b.x, z: b.z, h: hb }, o });
  // (LINE-CLEAR: nothing stands up into a pennant line's path: no lamp's head or arm, no roof, no tree. Along the line,
  // a metre clear of its two posts, at its height under the sag (the pennants hang 0.45 m below the rope), the tallest
  // thing within 0.8 m either side must stay under it. The user saw a lamp's head inside one on Zeelich, 3.11.)
  // (the thin uprights are not in `tall` (the camera sees past them): lamps with their arms, poles, banners, posts, the
  //  original's and ours, each its top and a reach round it)
  const uprights = () => [
    ...items.filter((it) => THIN_PIECES.has(it.kind)).map((it) => ({ x: it.x, z: it.z, top: (hAt(it.x, it.z) ?? 0) + pieceH(it.kind, it.o), r: it.kind === 'lamp' || it.kind === 'cageLamp' ? 0.8 : 0.4 })),
    ...A.decor.filter((o) => ['lamp', 'pole', 'post', 'spire'].includes(o.shape)).map((o) => ({ x: o.x, z: o.z, top: o.y + o.sy, r: o.shape === 'lamp' ? 0.8 : 0.4 })),
  ];
  const clearUnder = (a, ha, b, hb, sag) => {
    const ya = (hAt(a.x, a.z) ?? 0) + ha, yb = (hAt(b.x, b.z) ?? 0) + hb, d = Math.hypot(b.x - a.x, b.z - a.z);
    const ux = (b.x - a.x) / d, uz = (b.z - a.z) / d, n = Math.ceil(d / 0.25);
    const ups = uprights().filter((u) => Math.hypot(u.x - a.x, u.z - a.z) > 0.3 && Math.hypot(u.x - b.x, u.z - b.z) > 0.3);
    for (let i = 0; i <= n; i++) {
      const t = i / n; if (t * d < 1.0 || (1 - t) * d < 1.0) continue;
      const y = ya + (yb - ya) * t - sag * 4 * t * (1 - t) - 0.45, x = a.x + (b.x - a.x) * t, z = a.z + (b.z - a.z) * t;
      for (const w of [-0.8, -0.4, 0, 0.4, 0.8]) { const k = K(x - uz * w, z + ux * w); if (k >= 0 && tall[k] > y) return false; }
      for (const u of ups) if (u.top > y && Math.hypot(u.x - x, u.z - z) < u.r) return false;
    }
    return true;
  };
  const pipe = (pts) => {
    const m = pts[Math.floor(pts.length / 2)]; items.push({ kind: 'pipe', pts, x: m.x, z: m.z, ry: 0, o: {} });
    for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i]; line(a.x, a.z, b.x, b.z, (k) => { tall[k] = Math.max(tall[k], (hAt(wx(k % fx), wz(Math.floor(k / fx))) ?? 0) + Math.max(a.h, b.h) + 0.2); return true; }); }
  };

  // ---- the landmark, then the routes to it (kept clear, painted as paths where the ground isn't paved)
  const api = { S, A, pad, spawn: spawn || { x: pad.x, z: pad.z }, put, near, add, line: lineItem, pipe, pois: [], r: rr, givers: [] };
  // the travel point: a departures board beside the shuttle, facing the way he walks from it (CONNECT)
  {
    const sp = spawn || { x: pad.x + Math.sin(pad.toward) * 6, z: pad.z + Math.cos(pad.toward) * 6 }, a0 = Math.atan2(sp.x - pad.x, sp.z - pad.z);
    for (const R0 of [6.2, 7.0, 5.6]) {
      for (const da of [0.9, -0.9, 1.35, -1.35, 0.5, -0.5, 1.9, -1.9]) {
        const a = a0 + da, x = pad.x + Math.sin(a) * R0, z = pad.z + Math.cos(a) * R0;
        const it = put('shuttleBoard', x, z, Math.atan2(sp.x - x, sp.z - z), {}); if (it) { api.board = it; break; }
      }
      if (api.board) break;
    }
  }
  // a giver (LBA2's zone giver: a hop there shakes out a bonus, once) by a piece, on reachable ground beside it
  api.giver = (kinds, x, z, n = 1) => {
    let bk = -1, bd = 1e9;
    for (let j = cj(z - 3); j <= cj(z + 3); j++) for (let i = ci(x - 3); i <= ci(x + 3); i++) { if (!inF(i, j)) continue; const k = j * fx + i; if (!reach[k]) continue; const dd = Math.hypot(wx(i) - x, wz(j) - z); if (dd > 0.9 && dd < bd && disc(wx(i), wz(j), 0.75, (q) => reach[q] === 1)) { bd = dd; bk = k; } }
    if (bk < 0) return null;
    const g = { kinds, n, x: wx(bk % fx), z: wz(Math.floor(bk / fx)), y: hAt(wx(bk % fx), wz(Math.floor(bk / fx))) };
    stamp(g.x, g.z, 1.1, keep);   // (open ground round it: he can stand there and hop)
    api.givers.push(g); return g;
  };
  const P0 = (S.landmark ? S.landmark(api) : [T]) || [T];
  api.pois.push(...P0); pois.push(...P0);
  reachN = bfs();
  const routes = [];
  const sp0 = spawn || { x: pad.x, z: pad.z };
  for (const p of pois) {
    // the reachable cell nearest the point, then back along the walk to the landing
    let bk = -1, bd = 1e9;
    for (let j = cj(p.z - 5); j <= cj(p.z + 5); j++) for (let i = ci(p.x - 5); i <= ci(p.x + 5); i++) { if (!inF(i, j)) continue; const k = j * fx + i; if (!reach[k]) continue; const d = Math.hypot(wx(i) - p.x, wz(j) - p.z); if (d < bd) { bd = d; bk = k; } }
    if (bk < 0) continue;
    // the landmark's view (the first point): where he stands to look at it, the play camera behind him clear of
    // big things in front (view() above); near the point, facing what it shows (its object, or on along the way
    // he came when he stands on the point itself)
    if (p === pois[0]) {
      const L = p.at || (S.grand && p.word === S.target?.word ? S.grand : null) || p, dir = (x, z) => {
        const d = Math.hypot(L.x - x, L.z - z); if (d > 2.5) return [(L.x - x) / d, (L.z - z) / d];
        const e = Math.hypot(L.x - sp0.x, L.z - sp0.z) || 1; return [(L.x - sp0.x) / e, (L.z - sp0.z) / e];
      };
      const score = (k) => { const x = wx(k % fx), z = wz(Math.floor(k / fx)), [ux, uz] = dir(x, z), V = view(x, z, ux, uz); return { s: -Math.hypot(x - p.x, z - p.z) * 0.3 - V.fg * 20 - V.body * 10, fg: V.fg, body: V.body }; };
      let best = { k: bk, ...score(bk) }; const near0 = bk, fg0 = best.fg;
      if (best.fg > 0.06 || best.body > 0) {
        for (let j = cj(p.z - 7); j <= cj(p.z + 7); j += 3) for (let i = ci(p.x - 7); i <= ci(p.x + 7); i += 3) {
          if (!inF(i, j)) continue; const k = j * fx + i; if (!reach[k] || Math.hypot(wx(i) - p.x, wz(j) - p.z) > 7 || dSol[k] < 0.9) continue;
          const c = score(k); if (c.s > best.s) best = { k, ...c };
        }
      }
      bk = best.k;
      const x = wx(bk % fx), z = wz(Math.floor(bk / fx)), [ux, uz] = dir(x, z);
      p.look = { x: x + ux * Math.max(3, Math.hypot(L.x - x, L.z - z)), z: z + uz * Math.max(3, Math.hypot(L.x - x, L.z - z)) };
      p.view = { fg: +best.fg.toFixed(2), body: +best.body.toFixed(2), moved: best.k !== near0, fg0: +fg0.toFixed(2) };
      view(x, z, ux, uz, { stamp: true });
    }
    p.reach = { x: wx(bk % fx), z: wz(Math.floor(bk / fx)) };
    const path = []; for (let k = bk, n = 0; k >= 0 && n < 4000; k = par[k], n++) path.push([wx(k % fx), wz(Math.floor(k / fx))]);
    path.reverse(); routes.push(path);
    for (const [x, z] of path) disc(x, z, 1.0, (k) => { keep[k] = 1; return true; });
  }
  api.routes = routes;
  // wall slots: reachable cells at lo..hi from the nearest object or edge, facing away from it (open space ahead)
  const depth = (kind, o = {}) => { const f = FOOT[kind](o); return f.r ?? f.hd; };
  const slots = ({ lo = 0.5, hi = 1.0, open = 0, around = null, any = false, wall = false, all = false }) => {
    const out = [];
    for (let j = 1; j < fz - 1; j++) for (let i = 1; i < fx - 1; i++) {
      const k = j * fx + i;
      if (any ? (area[k] < 0 || area[k] === main) : !(all ? walk[k] : reach[k])) continue;
      const dd = wall ? dOcc : dSol;
      if (keep[k] || occ[k] || dd[k] < lo || dd[k] > hi) continue;
      const x = wx(i), z = wz(j);
      if (around && Math.hypot(x - around.x, z - around.z) > around.r) continue;
      const gxv = dd[k + 1] - dd[k - 1], gzv = dd[k + fx] - dd[k - fx];
      const ry = Math.atan2(gxv, gzv);
      if (open) { const ok = K(x + Math.sin(ry) * 2.5, z + Math.cos(ry) * 2.5); if (ok < 0 || dSol[ok] < open) continue; }
      out.push({ x, z, ry, k });
    }
    for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rr() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
    return out;
  };
  const spaced = (list, space) => (p) => list.every((q) => Math.hypot(q.x - p.x, q.z - p.z) >= space);
  // open: pieces in open ground (lo m clear of objects round them), spread `space` apart, facing `face` or away from walls
  api.open = (kind, n, { lo = 2, hi = 99, space = 4, around = null, face = null, opts = () => ({}) } = {}) => {
    const got = [];
    for (const s of slots({ lo, hi, around })) {
      if (got.length >= n) break;
      if (!spaced(got, space)(s)) continue;
      const ry = face ? Math.atan2(face.x - s.x, face.z - s.z) : s.ry;
      const it = put(kind, s.x, s.z, ry, opts(got.length)); if (it) got.push(it);
    }
    return got;
  };
  // the ledges (Mosquibee): pieces on the other walkable areas, flat ground only, seen from the main one
  api.ledges = (kinds, n, { space = 3.5, opts = {} } = {}) => {
    const got = [];
    for (const s of slots({ lo: 1.2, hi: 99, any: true })) {
      if (got.length >= n) break;
      if (!spaced(got, space)(s) || dStp[s.k] < 1.6) continue;
      const it = put(kinds[got.length % kinds.length], s.x, s.z, s.ry, { ...opts, any: true, slopeGap: 1.6 }); if (it) got.push(it);
    }
    return got;
  };
  // street furniture: door props, benches against walls, clutter, lamps (or caged lamps) and banners along the routes
  api.street = ({ benches = 3, clutter = 6, kinds = ['crates'], lamps = 12, cage = 0, doors = 0.8, banners = 0, lines: withLines = false, lanterns = false, fillSpacing = 10 } = {}) => {
    const kopt = (kind, i) => kind === 'crates' ? { kind: S.crates || 'wood', n: 2 + (i % 3), seed: i + 11 } : kind === 'planter' ? { kind: i % 3 } : kind === 'bottles' ? { n: 3 } : {};
    // doors: a planter one side, something of the household's the other
    const houses = A.decor.filter((o) => o.shape === 'house');
    let di = 0;
    for (const o of houses) {
      if (rr() > doors) continue;
      const ex = Math.max(0.2, o.sx), ez = Math.max(0.2, o.sz);
      const t = o.face || (Math.abs(A.mid.x - o.x) > Math.abs(A.mid.z - o.z) ? [Math.sign(A.mid.x - o.x), 0] : [0, Math.sign(A.mid.z - o.z)]);
      const dx = o.x + t[0] * (ex / 2), dz = o.z + t[1] * (ez / 2), fk = K(dx + t[0] * 1.0, dz + t[1] * 1.0);
      if (fk < 0 || !reach[fk]) continue;
      rect(dx + t[0] * 1.0, dz + t[1] * 1.0, t[0] ? 1.0 : 0.8, t[1] ? 1.0 : 0.8, (k) => { keep[k] = 1; });
      const lat = [t[1], t[0]], ry = Math.atan2(t[0], t[1]);
      put('planter', dx + t[0] * 0.95 + lat[0] * 1.6, dz + t[1] * 0.95 + lat[1] * 1.6, ry, { kind: di % 3 });
      const k2 = kinds[di % kinds.length];
      put(k2, dx + t[0] * 1.0 - lat[0] * 1.7, dz + t[1] * 1.0 - lat[1] * 1.7, ry, kopt(k2, di));
      di++;
    }
    // benches against walls with open ground in front, a bin beside some
    const bs = [];
    for (const s of slots({ lo: 0.45, hi: 0.75, open: 2.5, wall: true })) {
      if (bs.length >= benches) break;
      if (!spaced(bs, 9)(s)) continue;
      const it = put('bench', s.x, s.z, s.ry); if (!it) continue;
      bs.push(it);
      if (bs.length % 2) put('bin', s.x + Math.cos(s.ry) * 1.55, s.z - Math.sin(s.ry) * 1.55, s.ry);
    }
    // clutter by walls
    const cs = [];
    for (let tries = 0; tries < kinds.length && cs.length < clutter; tries++) {
      const kind = kinds[(cs.length + 1) % kinds.length], dp = depth(kind, kopt(kind, 0));
      for (const s of slots({ lo: dp + 0.05, hi: dp + 0.5, wall: true })) {
        if (cs.length >= clutter) break;
        const kd = kinds[(cs.length + 1) % kinds.length]; if (kd !== kind) break;
        if (!spaced(cs, 5)(s)) continue;
        const it = put(kind, s.x, s.z, s.ry, kopt(kind, cs.length)); if (it) cs.push(it);
      }
    }
    // lamps (or caged work lamps) and banners along the routes, alternating sides
    const along = (step, kind, o, lat = 1.9) => {
      const got = [];
      for (const path of routes) {
        let acc = step * 0.5;
        for (let i = 1; i < path.length; i++) {
          acc += Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]);
          if (acc < step) continue;
          const [x, z] = path[i], [px, pz] = path[Math.max(0, i - 3)], dl = Math.hypot(x - px, z - pz) || 1, nxv = -(z - pz) / dl, nzv = (x - px) / dl;
          const side = got.length % 2 ? 1 : -1;
          for (const sd of [side, -side]) {
            const qx = x + nxv * lat * sd, qz = z + nzv * lat * sd;
            if (!spaced(got, step * 0.6)({ x: qx, z: qz })) continue;
            const it = put(kind, qx, qz, Math.atan2(-nxv * sd, -nzv * sd), o); if (it) { got.push(it); acc = 0; break; }
          }
        }
      }
      return got;
    };
    const ls = lamps ? along(lamps, 'lamp', {}) : [];
    if (cage) along(cage, 'cageLamp', {}, 1.8);
    const bn = banners ? along(banners, 'banner', { colors: S.lines ? [S.lines[0], S.lines[1], S.lines[2] || '#f4eee0'] : undefined }, 2.3) : [];
    // no empty stretches: wherever the main area is still bare, a little group by a wall
    const fill = (spacing) => {
      let i = 0;
      for (const s of slots({ lo: 1.0, hi: 1.6, wall: true, all: true })) {
        if (!items.every((q) => Math.hypot(q.x - s.x, q.z - s.z) >= spacing)) continue;
        const kind = kinds[i % kinds.length], it = put(kind, s.x, s.z, s.ry, kopt(kind, i + 40)) || put('planter', s.x, s.z, s.ry, kopt('planter', i)); if (!it) continue;
        i++;
        const lx = Math.cos(s.ry), lz = -Math.sin(s.ry), k2 = i % 2 ? 'planter' : 'bin';
        put(k2, s.x + lx * 1.7, s.z + lz * 1.7, s.ry, kopt(k2, i));
      }
      // (and bare open ground: a planter, a bench or a lamp where nothing stands for a while)
      for (const s of slots({ lo: 2.0, hi: 99, all: true })) {
        if (!items.every((q) => Math.hypot(q.x - s.x, q.z - s.z) >= spacing * 1.2)) continue;
        const kind = ['planter', 'lamp', 'bench', kinds[i % kinds.length]][i % 4];
        if (put(kind, s.x, s.z, s.ry, kopt(kind, i + 60))) i++;
      }
    };
    fill(fillSpacing);
    // pennant lines (or lantern strings) between neighbouring lamps and banners along a route
    if (withLines && S.lines) {
      const posts = [...ls.map((p) => ({ ...p, h: 3.3, arm: true })), ...bn.map((p) => ({ ...p, h: 4.8 }))];
      // (LINE-CLEAR: the rope is tied to a lamp's pole under its arm; leaving on the arm's side it ran through the lamp's
      //  head (the user's picture, 3.11): only on the other side. The arm reaches along the lamp's local +x)
      const offArm = (p, q) => !p.arm || (Math.cos(p.ry) * (q.x - p.x) - Math.sin(p.ry) * (q.z - p.z)) / Math.hypot(q.x - p.x, q.z - p.z) < 0.35;
      const used = new Set();
      for (const a of posts) for (const b of posts) {
        if (a === b || used.has(a) || used.has(b)) continue;
        const d = Math.hypot(a.x - b.x, a.z - b.z); if (d < 4 || d > 11) continue;
        const sag = 0.35 + d * 0.03;
        if (!offArm(a, b) || !offArm(b, a) || !clearUnder(a, a.h, b, b.h, sag)) continue;
        lineItem(a, a.h, b, b.h, { kind: lanterns && lines.length % 2 ? 'lanterns' : 'pennants', sag }); used.add(a); used.add(b);
      }
    }
  };
  // sign posts: by the landing (to the landmarks and the shuttle), by the first landmark (back to the shuttle)
  api.signs = (extra = []) => {
    const words = [...pois, ...extra].filter((p) => p.word);
    const boards = (from) => {
      const b = [{ text: 'SHUTTLE', tx: pad.x, tz: pad.z }];
      for (const p of words) if (Math.hypot(p.x - from.x, p.z - from.z) > 5 && b.length < 3) b.push({ text: p.word, tx: p.x, tz: p.z });
      return b.reverse();
    };
    if (spawn) {
      const lx = Math.cos(spawn.a), lz = -Math.sin(spawn.a);   // (to his right)
      // (DENSE-512, the user 4.12: "several signs right next to each other makes no sense": on Celebration this post stood
      //  3.3 m from the departures board, its SHUTTLE arm pointing at the shuttle beside them both. When his right-hand spot
      //  is within SIGN_GAP (+ the 1 m search) of the board, the post is sought further out (right or left, a step on, then
      //  round his landing up to 12 m) only where it stands SIGN_GAP or more from the board (Celebration's: 6.9 m off,
      //  4.4 m from where it stood); where none fits, the landing keeps the board alone. ?dense512=old: as before)
      const at = (sd, lat = 2.6, f = 1.0) => [spawn.x + lx * lat * sd + Math.sin(spawn.a) * f, spawn.z + lz * lat * sd + Math.cos(spawn.a) * f];
      const far = (q, m) => !api.board || Math.hypot(q[0] - api.board.x, q[1] - api.board.z) >= SIGN_GAP + m;
      if (DENSE512 && !far(at(1), 1.0)) {
        let it = null;
        for (const f of [1.0, 2.5]) for (const lat of [2.6, 3.6, 4.6]) for (const sd of [1, -1]) { const q = at(sd, lat, f); if (!it && far(q, 0.5)) it = near('signpost', q[0], q[1], 0, { boards: null }, 0.5); }
        for (const R0 of [3.0, 4.0, 5.0, 6.0, 7.5, 9.0, 10.5, 12.0]) for (let k = 0; k < 16 && !it; k++) { const a = spawn.a + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * Math.PI / 8, q = [spawn.x + Math.sin(a) * R0, spawn.z + Math.cos(a) * R0]; if (far(q, 0.5)) it = near('signpost', q[0], q[1], 0, { boards: null }, 0.5); }
        if (it) it.o = { boards: boards(it) };
      } else for (const sd of [1, -1]) { const it = near('signpost', spawn.x + lx * 2.6 * sd + Math.sin(spawn.a) * 1.0, spawn.z + lz * 2.6 * sd + Math.cos(spawn.a) * 1.0, 0, { boards: null }, 1.0); if (it) { it.o = { boards: boards(it) }; break; } }
    }
    const p = pois[0]?.reach;
    if (p) { const it = near('signpost', p.x + 2.2, p.z + 1.0, 0, { boards: null }, 1.6); if (it) it.o = { boards: boards(it) }; }
  };
  if (S.dress) S.dress(api);
  // (SIGNS-613: one litter bin, not two side by side. The street rules put a bin beside a bin (the fill's pair, 1.7 m:
  //  Otringal, twice Under Celebration) or one at each end of a bench (Celebration, 3.8 m). Of two bins within BIN_GAP the
  //  later one is taken out here, after everything is placed: its ground stays reserved, so no other piece moves.
  //  ?signs613=old: both)
  if (SIGNS613) { const kept = []; for (let i = 0; i < items.length; i++) { const b = items[i]; if (b.kind !== 'bin') continue; if (kept.some((q) => Math.hypot(q.x - b.x, q.z - b.z) < BIN_GAP)) items.splice(i--, 1); else kept.push(b); } }
  // PLACE-325: where the build may stand a goods piece it moves off the open ground (buildIsland0, place325.js): the
  // footprint's cells on the main walkable area, not steep, off the routes and doors' fronts (keep), level within 0.35 m.
  // The bricks themselves (walls, pieces) are the build's physics' to judge. No random draw, nothing marked
  const p325 = (x, z, r) => {
    let lo = 1e9, hi = -1e9, n = 0;
    for (let j = cj(z - r); j <= cj(z + r); j++) for (let i = ci(x - r); i <= ci(x + r); i++) {
      const dx = wx(i) - x, dz = wz(j) - z; if (dx * dx + dz * dz > r * r) continue;
      if (!inF(i, j)) return false;
      const k = j * fx + i; if (keep[k] || stp[k] || area[k] !== main) return false;
      const h = hAt(wx(i), wz(j)); if (h == null) return false; lo = Math.min(lo, h); hi = Math.max(hi, h); n++;
    }
    return n > 0 && hi - lo <= 0.35;
  };
  // (WEDGE-612: the Wannies' platform's cage lamp stood 0.59 m from a pair of crates, a gap narrower than him that held
  //  him; it stands 0.92 m behind their long side now (near enough that PLACE-325 still keeps the crates beside it))
  const wedge612 = [];
  if (WEDGE612 && name === 'platform') for (const it of items) if (it.kind === 'cageLamp' && Math.hypot(it.x - 43.71, it.z - 9.21) < 0.05) { wedge612.push({ kind: it.kind, from: [it.x, it.z], to: [42.6, 10.18] }); it.x = 42.6; it.z = 10.18; }
  const dbg = DEBUG_PLAN && { cands: DEBUG_PLAN, fx, fz, X0, Z0, dSol: Array.from(dSol, (v) => +v.toFixed(1)), dStp: Array.from(dStp, (v) => +v.toFixed(1)), walk: Array.from(walk), occ: Array.from(occ), area: Array.from(area), stp: Array.from(stp), sol: Array.from(sol), reach: Array.from(reach), tReach: Array.from(tReach) }; DEBUG_PLAN = null;
  return { pad, spawn, items, lines, pois, routes, reachN, why, rej, dbg, p325, wedge612, seen: best?.seen ?? -1, arrivalView: best ? { fg: +best.fg.toFixed(2) } : null,  givers: api.givers, board: api.board || null };
}

// ================================================================== ground colours (Zeelich's palette)
const C = (c) => new THREE.Color(c);
const COL0 = { turf: C('#f4ecb8'), turf2: C('#e4e8a8'), rock: C('#d8b4c4'), rockHi: C('#ecd0d4'), dust: C('#e8d4c0'), rim: C('#c8a0b8'), path: C('#f0d8c0'), pave: C('#fff0e8') };
// WA-11 (proto): each island's own ground, as in LBA2 (the originals' grey share 39–74 %, their grass 0–11 %): broad
// patches of bare rock and of paving across the flat land, in the island's own stone colour. rock / pave: the share of
// the flat land; t: the noise level above which a patch lies, for that share (the patch noise is ~N(0, 0.3)).
const BARE_T = (s) => 0.3 * Math.SQRT2 * erfinv(1 - 2 * s);
// (P140: ?isles140=old brings back WA-11's paving patches as they were: cut again by the slope, no kerbs. The new ones
//  are built only with ROCK-EDGES' traced lines (?rockedge=new, the user's decided default, its flip queued): under the
//  old per-vertex split the paving's edge follows the 1.7 m grid, and the kerbs, on the smooth line, stood off it)
const PATCH_LEVEL = 0.35;   // (P140: a WA-11 paving patch lies where the ground's averaged slope is under this: the old fade's middle, smoothstep(0.45, 0.25))
const PATCH_BLUR = 0.9;   // (PATHS-140B: the pieces' outline blurred over this, m (the Gaussian's sigma): nothing finer than the terrain's 1.7 m grid can be drawn)
const SQUARE_LEVEL = 0.6;   // (PATHS-140B: a square's paving where its slope, the point's or averaged over 1.5 m, the lower, is under this)
const PATCH_GROW = 0.1;   // (PATHS-140B: the patch noise's level lowered by this for the smoothed pieces: the smoothing takes their necks, tips and specks; this gives the pieces back most of their share (Otringal's paving as drawn 4134 m² before, 4115 after))
const PAD_JOIN = 4.6;   // (P140: a kept paving piece reaches this near the pad's middle, under the edge of the pad's own paving (~4.85 m))
const OLD_PATCHES = !ROCK_EDGE || (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('isles140') === 'old'; } catch { return false; } })();
// (PATHS-140B: the paving and the earth as a built terrain's shader draws them, Terrain.drawn: the kerbs' line)
const drawnGround = (t) => ({ pave: (x, z) => t.drawn(x, z)?.[0] ?? 0, dirt: (x, z) => t.drawn(x, z)?.[1] ?? 0 });
function erfinv(y) { const a = 0.147, l = Math.log(1 - y * y), b = 2 / (Math.PI * a) + l / 2; return Math.sign(y) * Math.sqrt(Math.sqrt(b * b - l / a) - b); }
const BARE = {
  otringal: { rock: 0.15, pave: 0.5, stone: '#c4bccc' },     // pale lavender-grey paving and stone
  knartas: { rock: 0.45, pave: 0.1, stone: '#b4b0ac' },      // grey rock, a tiled terrace
  mosquibee: { rock: 0.4, pave: 0, stone: '#b8b0a4' },
  celebration: { rock: 0.65, pave: 0.05, stone: '#8c8490' }, // dark rock (and lava)
  undergas: { rock: 0.65, pave: 0.05, stone: '#7c7880' },
  platform: { rock: 0.4, pave: 0.35, stone: '#8c8c90' },     // dark rock and paving
  liftdock: { rock: 0.5, pave: 0.1, stone: '#a0a0a4' },
};
// #17b (franco.js KNARTAS_PAL, the user's pick 26.11, ?knartaspal=old the old ground; docs/lba-maturity/KNARTAS-PALETTE.md): Knartas's ground in
// LBA2's palette (resemblance-zeelich.md §C: "pale grey-white rock with green moss, an orange-brown earth square, sand
// rims"), where ours was dark violet-grey rock, bright green turf and dark tiles. Vertex colours, on the textures the
// game already has (the grass, the dirt, the sand, and Otringal's granite for the rock): no draw or shader of its own.
//   - rock (cliffs, the bare-rock patches, the brink under the clouds): Otringal's pale granite tile (a quiet speckled
//     grey: the cliff tile's facets and cracks read as crazy paving lifted this pale), its vertex colour a multiplier in
//     linear light to a pale warm grey (~#a6a29a before light: about the quay paving's value);
//   - turf: a softer, greyer moss green (the grass tile under a pale sage), so it reads as moss on the rock;
//   - earth: the bare patches that were dark paving tiles are orange-brown earth (the dirt tile #8a6a50, warmed to a
//     brown ~#9c6843: darker than the huts' walls #c9a074, lighter than their domes, browner than the terracotta jars),
//     and so are the worn paths and the village's square (earthAt: the open ground round (23, 26), between the huts 73, 76 and 79);
//   - the quay's paving a pale warm stone, the shore's rim a sand colour; the scattered rocks the same pale grey.
// (Every branch below reads PAL, which only this sets, on Knartas only: every other island's ground is as before.)
const KNA_PAL = KNARTAS_PAL && {
  ground: ['#d4dab0', '#c6cea0', '#f0e0c0'],   // (moss, moss, the sand rim)
  // (#17b, the user 26.11, "a quieter rock": the cliff tile's light facets and dark cracks, drawn for Citadel's dark cliffs,
  //  read busy lifted to a pale grey, like crazy paving on the flat patches. The rock is Otringal's pale granite tile
  //  (graniteTex: one shared 512² texture), darkened by its vertex colour to the same lit grey as before)
  granite: true,
  rock: [0.76, 0.76, 0.75],                     // (linear multipliers on the granite tile (#bcb8b0): ~#a6a29a, as before)
  stone: [0.72, 0.72, 0.73],                    // (the bare-rock patches on the flat: darker, as they face the sun)
  earth: [1.3, 0.96, 0.7],                      // (on the dirt tile: ~#9c6843; a first #a86c44 read as near the jars' terracotta)
  paveCol: '#f2ece2', pathMix: 0.8,
  rockProp: [1.45, 1.45, 1.35],                 // (the rocks' instance colour: their grey-brown sculpt (#9a9182) to pale grey)
  earthAt: (x, z) => Math.hypot((x - 23) / 6.5, (z - 26) / 5.5),   // (the village square: < 1 inside)
};

// ================================================================== one island
// (OTR-VARIETY: S.cellBatch, the island's pieces merged per square of that size (drawbatch.js's CELL, on the world's
// grid) instead of island-wide. A material that only a few buildings far apart use was one piece across the whole
// island, under drawbatch.js's 3000-triangle cut: its cell's batch had the island's bounds and was drawn from
// everywhere. Same interface as kit.js Batch for the builders: add, addM, build)
class CellBatch {
  constructor(parent, size, ox, oz) { this.parent = parent; this.size = size; this.ox = ox; this.oz = oz; this.cells = new Map(); }
  at(x, z) { const k = Math.floor((x + this.ox) / this.size) + ',' + Math.floor((z + this.oz) / this.size); let b = this.cells.get(k); if (!b) this.cells.set(k, (b = new Batch(this.parent))); return b; }
  add(geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) { this.at(x, z).add(geo, mat, x, y, z, rx, ry, rz, sx, sy, sz); return this; }
  addM(geo, mat, m) { this.at(m.elements[12], m.elements[14]).addM(geo, mat, m); return this; }
  build() { const out = []; for (const b of this.cells.values()) out.push(...b.build()); return out; }
}
// (ZEELICH-2: an island in LBA2's Esmer look is built with props-esmer.js's look on, and off after)
function buildIsland(scene, physics, name, L, at) {
  EP.setLook(!!STYLE[name]?.look);
  try { return buildIsland0(scene, physics, name, L, at); } finally { EP.setLook(null); }
}
function buildIsland0(scene, physics, name, L, at) {
  const ox = at.x, oz = at.z;
  const S = STYLE[name] || {}, CY = cloudYOf(S);   // (SKY-9: this island's cloud sea)
  if (S.layout) L = S.layout(L);   // (Celebration: its later state's figure)
  if (W167 && S.w167?.layout) L = S.w167.layout(L);   // (WORLD-167z: the style's own moves of the original's objects)
  if (S.decks) L = deckLayout(L, S);   // (the Lift Dock: its decks are its ground)
  const A = analyse(L, S), { w, d, cx, cz, gx, gz } = A, H = S.paveFlat ? paveFlat(A, L, S.paveFlat) : A.H;   // (OTRINGAL-37: the street's bumps cut down)
  const plan = planIsland(name, L, A), pad = plan.pad;
  // (WEDGE-612 (3)/(4): two of the original's objects moved after the plan, so no planned piece moves for them.
  //  Knartas: the jar by the west shore stood 0.74 m from the lamp beside it; their chamfer met the shore's brink at 32°.
  //  It stands 0.3 m further from both, more than 0.9 m from each. The lift dock: the small crate by the north rail
  //  stood 0.78 m from the big one; it stands 0.96 m off it and 1 m off the rail. (Set against the big one, it shut the
  //  0.53 m slot between that crate and the rail at one end, the slot lost its fill, and a step off the small crate's
  //  top put him in it with no way out)
  const W612B = WEDGE612 && { knartas: [[33, -34.67, -36.7, -34.5, -36.95]], liftdock: [[20, -7.28, 7.49, -7.1, 6.5]] }[name];
  if (W612B) for (const [body, x0, z0, x1, z1] of W612B) for (const o of A.decor) if (o.body === body && Math.hypot(o.x - x0, o.z - z0) < 0.05) { plan.wedge612.push({ body, from: [o.x, o.z], to: [x1, z1] }); o.x = x1; o.z = z1; }
  // CLUTTER-613: two of the original's objects stand where a later piece came. Knartas: a big jar before the door of
  // the hut at (44, 37), the way in half shut: set beside the next jar, clear of the door. The lift dock: a 1.5 m
  // crate stood through the deck's corner rail: set clear of the rail. [shape, world x, z, dx, dz]
  // (CLUTTER-613 part 4: Mosquibee's two thin "jars" by the giant flowers, the original's pieces of a frame whose other
  //  parts are not drawn here, hung 0.5 and 1.0 m over the ground, one over the island's edge: more than 1.2 m over the
  //  lowest ground under them, PLACE-2 left them where they were. Left out (dx null); the only such floats on the isles)
  // (part 5: the lift dock's two jars at the upper deck's ends stood on its rail line, the rail through their middles
  //  and half of each over the deck's edge: 0.8 m in, 0.1-0.2 m off the rail. Otringal's searched jar by the quay
  //  steps stood 0.17 m into the striped barrier's end: 0.65 m along it, clear)
  const C613 = CLUTTER613 && { knartas: [['jar', 2274.45, 1832.21, 1.1, 0]], liftdock: [['crate', 4217.81, 1810.38, 0.4, 0], ['jar', 4210.75, 1808.13, 0, -0.8], ['jar', 4210.43, 1798.61, 0, 0.8]],
    otringal: [['jar', 1847.35, 1815.84, 0, -0.65]],
    mosquibee: [['jar', 2535.07, 1814.64, null, 0], ['jar', 2535.07, 1818.94, null, 0]] }[name];
  if (C613) for (const [shape, wx, wz, dx, dz] of C613) for (const o of A.decor) if (o.shape === shape && !o.c613 && Math.hypot(ox + o.x - wx, oz + o.z - wz) < 0.4) { o.c613 = true; if (dx == null) o.c613out = true; else { o.x += dx; o.z += dz; } }
  plan.build169 = move169(name, A.decor, ox, oz);   // (BUILD-169: two pieces off Otringal's doors; ?build169=old)
  const COL = { ...COL0, ...(S.ground ? { turf: C(S.ground[0]), turf2: C(S.ground[1]), dust: C(S.ground[2]) } : {}), ...(S.rock ? { rock: C(S.rock), rockHi: C(S.rockHi || S.rock), rim: C(S.rock).multiplyScalar(0.85) } : {}), ...(S.paveCol ? { pave: C(S.paveCol) } : {}) };
  // #17b (KNA_PAL above): Knartas's ground colours; the rock and earth are linear multipliers, over 1
  const PAL = name === 'knartas' ? KNA_PAL : null, lin = (v) => new THREE.Color().setRGB(v[0], v[1], v[2]);
  if (PAL) Object.assign(COL, { turf: C(PAL.ground[0]), turf2: C(PAL.ground[1]), dust: C(PAL.ground[2]), rock: lin(PAL.rock), rockHi: lin(PAL.rock), rim: lin(PAL.rock).multiplyScalar(0.9), pave: C(PAL.paveCol), path: lin(PAL.earth), earth: lin(PAL.earth) });
  // the routes (to the landmarks) and the paving, at the terrain's points: worn paths, paved squares
  const route = new Float32Array(L.nx * L.nz).fill(9);
  for (const path of plan.routes) for (let q = 0; q < path.length; q += 2) {
    const [px, pz] = path[q], i0 = Math.round(gx(px)), j0 = Math.round(gz(pz));
    for (let j = j0 - 2; j <= j0 + 2; j++) for (let i = i0 - 2; i <= i0 + 2; i++) { if (i < 0 || j < 0 || i >= L.nx || j >= L.nz) continue; const dd = Math.hypot(cx(i) - px, cz(j) - pz); if (dd < route[j * L.nx + i]) route[j * L.nx + i] = dd; }
  }
  const atData = (x, z) => { const i = Math.round(gx(x)), j = Math.round(gz(z)); return i < 0 || j < 0 || i >= L.nx || j >= L.nz ? -1 : j * L.nx + i; };
  const paved = (x, z) => { const k = atData(x, z); return k >= 0 && A.comp[k] === A.main && !!S.paveAt?.(x, z); };
  const group = new THREE.Group(); group.name = 'isle_' + name; group.visible = false; group.position.set(ox, 0, oz); scene.add(group);
  // (SMALLFIX-27-11, FEET-66B's rule on the isles: a collider that is not stood on (noStand) is an obstacle (block): a low
  //  one — a planter, a wall's low end on a slope, a bench, a crate — was walked through under a step's height (physics
  //  steps over a noStand brick up to STEP_UP); a tall one blocks as before. A stair, or one set block: false, keeps its way)
  const col = (c) => physics.add({ ...c, x: c.x + ox, z: c.z + oz, ...(c.noStand && !c.stair && c.block == null ? { block: true } : {}) });
  const updaters = [];
  const r = rng(name.length * 131 + L.nx);
  const TX = textures();

  // --- ground: the data grid's own points (the terrain's vertices sit on them); the pad levelled
  const cell = L.cell, segs = L.nx - 1 + MARGIN * 2, size = segs * cell;
  const raw = (x, z) => {
    const i = Math.round(gx(x)), j = Math.round(gz(z));
    if (i < 0 || j < 0 || i >= L.nx || j >= L.nz) return null;
    return H[j * L.nx + i];
  };
  // the sea next to land sits just under the waterline (a low shore runs gently into the clouds and stops there,
  // as at any beach); further out it drops away under the clouds
  const shore = new Uint8Array(L.nx * L.nz);
  for (let j = 0; j < L.nz; j++) for (let i = 0; i < L.nx; i++) {
    if (H[j * L.nx + i] != null) continue;
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const ii = i + a, jj = j + b; if (ii >= 0 && jj >= 0 && ii < L.nx && jj < L.nz && H[jj * L.nx + ii] != null) shore[j * L.nx + i] = 1; }
  }
  const heightFn = (x, z) => {
    if (S.decks) return SEA;   // (on decks: the ground is far under the clouds)
    const v = raw(x, z);
    if (v == null) { const i = Math.round(gx(x)), j = Math.round(gz(z)); return i >= 0 && j >= 0 && i < L.nx && j < L.nz && shore[j * L.nx + i] ? SHORE : SEA; }
    const pd = Math.hypot(x - pad.x, z - pad.z);
    return pd < 7 ? v + (pad.y - v) * smoothstep(7, 4.6, pd) : v;
  };
  const land = (x, z) => raw(x, z) != null;
  const colorFn = (x, z, h, slope, c) => {
    if (h < -0.5 || U166?.rock(x, z)) { c.copy(COL.rim); return; }   // (CELEB-166 underside: its broken rock)
    c.copy(COL.turf).lerp(COL.turf2, 0.5 + Math.sin(x * 0.31 + z * 0.17) * Math.sin(z * 0.23 - x * 0.11) * 0.5);
    if (PAL) c.lerp(COL.rock, smoothstep(0.8, 1.1, slope));   // #17b: a sharper ramp, near the shader's cut (less of the rock's lift on the turf beside it)
    else if (slope > 0.7) c.lerp(COL.rock, smoothstep(0.7, 1.4, slope));
    if (h > 12) c.lerp(COL.rockHi, smoothstep(12, 26, h) * 0.5);
    if (h < 0.8) c.lerp(COL.dust, smoothstep(0.8, 0.1, h) * 0.6);
    // (P141, PATHS-140B: a point the splat draws as rock (its slope's rock over a half: smoothstep(0.65, 1.2)) takes the
    //  rock's colour, not the turf's or the shore's sand tint: the colour's own ramp (0.7–1.4) was far softer than the
    //  rock's cut, so the rock at the rims and on the banks read warm or green. With the traced edge only)
    if (ROCK_EDGE && !PAL && !S.turfRock && h >= -0.5) { const rkS = smoothstep(0.65, 1.2, slope); if (rkS > 0.4) c.lerp(COL.rock, smoothstep(0.4, 0.6, rkS)); }
    const k = atData(x, z);
    if (k >= 0 && route[k] < 2.2 && !paved(x, z)) c.lerp(COL.path, smoothstep(2.2, 0.8, route[k]) * (PAL ? PAL.pathMix * smoothstep(0.95, 0.75, slope) : 0.5));   // (#17b: no earth tint on the rock of a slope: it read pink)
    if (slope < 0.7 && paved(x, z)) c.copy(COL.pave).lerp(COL.turf, 0.15);
    if (PAL && h >= 0.8) {   // #17b: the bare patches pale rock (BG.col) and orange-brown earth (not tiles); the village square earth
      const [r, p] = bare(x, z); if (r > 0) c.lerp(BG.col, r); if (p > 0 && !PATCH) c.lerp(COL.earth, p * smoothstep(0.95, 0.75, slope));
      const e = Math.max(earthSq(x, z, slope), earthPatch(x, z, h, slope, true)); if (e > 0) c.lerp(COL.earth, e);
    } else if (BG && h >= 0.8) { const [r, p] = bare(x, z); if (r + p > 0) c.lerp(BG.col, Math.min(1, r + p)); }   // WA-11 (proto)
  };
  // #17b: the village square's earth share at x, z (an organic edge: the ellipse wobbled by the patch noise; flat ground only)
  const earthSq = (x, z, slope) => {
    if (!PAL || paved(x, z)) return 0;
    const q = PAL.earthAt(x, z) + fbm(x * 0.15 + 1.7, z * 0.15 - 4.2, 2) * 0.5;
    return smoothstep(1.0, 0.85, q) * smoothstep(0.75, 0.5, slope);
  };
  // ROCK-EDGES (Knartas patches; ROCK-EDGES.md): the earth patches whole. In bare() the earth (p) lies only where the
  // bare-rock patch leaves room (× (1 − r)): the slivers between rock patches, mostly a fraction of a cell wide, that the
  // old rock split drew as the grid's diamonds (the approved #17b look). The traced rock edge drew the slivers as they
  // are, so most patches went under the rock, and their vertex tint left an orange cast on it. Here (Knartas, with the
  // traced edge only: ?rockedge=old keeps the approved ground as it was) the same noise field's patches are whole and lie
  // over the bare rock, so they are blobs of a few metres with the smooth edge. Their tint is 0 at the patch's edge and
  // whole half a cell inside (the vertex colour is interpolated over a cell: a tint whole up to the edge spread orange
  // onto the rock beside it; a whole cell's ramp left the smaller patches a dull grey-brown). KP_T: the noise level for
  // the share of the flat land in patches (KP_SHARE: 0.14, under the 0.18 of bare()'s field, as the blobs are whole).
  const PATCH = !!(PAL && BARE[name] && ROCK_EDGE), KP_SHARE = 0.14, KP_T = BARE_T(KP_SHARE);
  const kpn = (x, z) => fbm(x * 0.06 - 2.7, z * 0.06 + 3.9, 3);   // (bare()'s earth field)
  const earthPatch = (x, z, h, slope, tint) => {
    if (!PATCH || h < 0.8 || Math.hypot(x - pad.x, z - pad.z) < 7 || paved(x, z)) return 0;
    const n = kpn(x, z);
    if (!tint) return smoothstep(KP_T - 0.03, KP_T + 0.03, n) * smoothstep(0.92, 0.8, slope);
    if (n <= KP_T) return 0;
    const d = 0.25, g = Math.hypot(kpn(x + d, z) - kpn(x - d, z), kpn(x, z + d) - kpn(x, z - d)) / (2 * d) || 1e-4;
    return smoothstep(0, cell * 0.5, (n - KP_T) / g) * smoothstep(0.88, 0.78, slope);   // (the depth inside the patch, m: the noise over its gradient)
  };
  // WA-11 (proto): [rock, pave] shares of the island's bare patches at x,z (none on the landing pad or the paved squares)
  const BG = BARE[name] && { ...BARE[name], col: PAL ? lin(PAL.stone) : C(BARE[name].stone), tr: BARE[name].rock ? BARE_T(BARE[name].rock) : 9, tp: BARE[name].pave ? BARE_T(BARE[name].pave / (1 - BARE[name].rock)) : 9 };
  // (P140: the ground's slope averaged over 1.5 m round a point, on the data grid's heights read bilinear (heightFn reads
  //  its nearest point), for the WA-11 paving patches: the old fade on the point's own slope drew their edge along every
  //  bump, a ragged line; the averaged slope's line is smooth)
  //  (only the land's heights: the drop to the sea at the island's brink is the brink's, a clean end of its own; NaN off land)
  const hb = (px, pz) => { const fi = gx(px), fj = gz(pz), i = Math.floor(fi), j = Math.floor(fj), u = fi - i, v = fj - j, h = (q, w) => (raw(cx(q), cz(w)) == null ? NaN : heightFn(cx(q), cz(w))); return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v; };
  const levelSlope = (x, z) => {
    const sl = (px, pz) => { const e = 0.6; return Math.hypot(hb(px + e, pz) - hb(px - e, pz), hb(px, pz + e) - hb(px, pz - e)) / (2 * e); };
    let a = 0, n = 0; const add = (v) => { if (v === v) { a += v; n++; } };
    add(sl(x, z)); for (let q = 0; q < 6; q++) { const t = (q / 6) * Math.PI * 2; add(sl(x + Math.cos(t) * 1.5, z + Math.sin(t) * 1.5)); }
    return n ? a / n : 0;
  };
  const bare = (x, z) => {
    const pd = Math.hypot(x - pad.x, z - pad.z);
    if (pd < (PG ? PAD_JOIN : 7) || paved(x, z)) return [0, 0];   // (P140: a WA-11 paving piece runs on to the pad's paving: it joins it)
    const r = pd < 7 ? 0 : smoothstep(BG.tr - 0.03, BG.tr + 0.03, fbm(x * 0.07 + 5.3, z * 0.07 - 8.1, 3));
    if (PG) { const a = PG.at(x, z); return [r * (1 - a) * (1 - PG.sqNear(x, z)), a]; }   // (PATHS-140B: inside a piece's smoothed outline it is paved: a speck of bare rock there was a hole)
    const p = smoothstep(BG.tp - 0.03, BG.tp + 0.03, fbm(x * 0.06 - 2.7, z * 0.06 + 3.9, 3)) * (1 - r);
    return [r, p];
  };
  // P140 (the user's answer to P136, 26.11: every WA-11 patch ends at a clean edge — a kerb, a wall, a cliff, a deck — or
  // joins a path; no paving that just stops in the grass or the rock). The paving patches (Otringal, the Platform, the
  // two Celebrations; Knartas's are earth, #17b, and stay; the Lift Dock's lie under its decks) were the patch noise
  // faded again by the point's own slope, so their edge ran ragged along every bump. Now a patch is the patch noise's
  // smooth line, the bare rock's, and the line where the averaged slope (levelSlope) passes PATCH_LEVEL: the paving as it
  // showed (on the level ground), with a smooth outline; pieces under 6 m² go. Kerb stones follow that outline (below),
  // except where a worn path, the square, the pad, a wall or a drop meets it. (?isles140=old: the patches as before)
  const PG = BG && !PAL && BG.pave > 0 && !OLD_PATCHES ? patchGrid() : null;
  // PATHS-140B: the pieces' outline smoothed at the source. The shader draws the paving's edge from a distance per
  // terrain point (1.7 m apart, ROCK-EDGES), so a feature finer than a cell (a neck, a notch, a tip, a speck, a hole:
  // where the patch noise's, the bare rock's and the level line's zero lines meet at a sharp angle) could not be drawn
  // as it is: the paving showed a jagged line, specks and holes, and the kerbs, on the true line, stood off it. Now
  // the inside (the three fields' smallest signed distance, on a 0.5 m lattice) is blurred (a Gaussian, PATCH_BLUR m)
  // and cut at a half: corners round off, notches fill, necks, tips and specks narrower than about 2 m go. The pad and
  // the squares count as inside for the blur (a piece runs on to their paving with no seam), the sea and the shore as
  // outside. Pieces under 6 m² go.
  function patchGrid() {
    const st = 0.5, xa = cx(0) - 2, za = cz(0) - 2, nI = Math.ceil((cx(L.nx - 1) + 2 - xa) / st) + 1, nJ = Math.ceil((cz(L.nz - 1) + 2 - za) / st) + 1, N = nI * nJ;
    const pv = (x, z) => fbm(x * 0.06 - 2.7, z * 0.06 + 3.9, 3) - BG.tp + PATCH_GROW, rv = (x, z) => (Math.hypot(x - pad.x, z - pad.z) < 7 ? 1 : BG.tr - fbm(x * 0.07 + 5.3, z * 0.07 - 8.1, 3));
    const ex = new Uint8Array(N), P = new Float32Array(N), Rv = new Float32Array(N), Lv = new Float32Array(N);
    const ptSlope = (x, z) => { const i = Math.round(gx(x)), j = Math.round(gz(z)), h = (q, w) => heightFn(cx(q), cz(w)); return Math.hypot(h(i + 1, j) - h(i - 1, j), h(i, j + 1) - h(i, j - 1)) / (2 * cell); };   // (the terrain's slope at its nearest point, as the splat reads it)
    for (let j = 0; j < nJ; j++) for (let i = 0; i < nI; i++) {
      const x = xa + i * st, z = za + j * st, k = j * nI + i;
      if (!land(x, z) || heightFn(x, z) < 0.8) ex[k] = 1;
      else if (ptSlope(x, z) > 0.92) ex[k] = 3;   // (0.92: the splat's own rock, smoothstep(0.65, 1.2, slope), takes over: no paving drawn there)
      else if (Math.hypot(x - pad.x, z - pad.z) < PAD_JOIN || paved(x, z)) ex[k] = 2;
      P[k] = pv(x, z); Rv[k] = rv(x, z);
    }
    // (a piece keeps 1 m off such a steep crease: across it the splat's rock cut it in two, one side a speck)
    for (let k = 0; k < N; k++) if (ex[k] === 3) { const i = k % nI, j = (k - i) / nI; for (let w = Math.max(0, j - 2); w <= Math.min(nJ - 1, j + 2); w++) for (let q = Math.max(0, i - 2); q <= Math.min(nI - 1, i + 2); q++) if (ex[w * nI + q] === 0) ex[w * nI + q] = 4; }
    for (let k = 0; k < N; k++) if (ex[k] >= 3) ex[k] = 1;
    // (each field's value over its gradient: the signed distance to its zero line, m; on the lattice's neighbours)
    const dist = (F, k, i, j) => { const gx = (F[j * nI + Math.min(nI - 1, i + 1)] - F[j * nI + Math.max(0, i - 1)]) / (2 * st), gz = (F[Math.min(nJ - 1, j + 1) * nI + i] - F[Math.max(0, j - 1) * nI + i]) / (2 * st); return F[k] / Math.max(1e-4, Math.hypot(gx, gz)); };
    const D = new Float32Array(N);
    for (let j = 0; j < nJ; j++) for (let i = 0; i < nI; i++) { const k = j * nI + i; D[k] = Math.min(dist(P, k, i, j), dist(Rv, k, i, j)); }
    // the level line (levelSlope: ~110 height reads) only within 3 m of the other two's inside
    const band = new Uint8Array(N);
    for (let j = 0; j < nJ; j++) for (let i = 0; i < nI; i++) { const k = j * nI + i; if (ex[k] === 0 && D[k] > -3) band[k] = 1; }
    for (let k = 0; k < N; k++) Lv[k] = band[k] ? PATCH_LEVEL - levelSlope(xa + (k % nI) * st, za + Math.floor(k / nI) * st) : -1;
    const I = new Float32Array(N);
    for (let j = 0; j < nJ; j++) for (let i = 0; i < nI; i++) {
      const k = j * nI + i;
      const f = ex[k] === 1 ? -1 : ex[k] === 2 ? 1 : Math.min(D[k], band[k] ? dist(Lv, k, i, j) : -1);
      I[k] = Math.max(0, Math.min(1, 0.5 + f / 0.5));
    }
    // the blur (separable Gaussian)
    const sg = PATCH_BLUR / st, rad = Math.ceil(sg * 2.5), W = []; let ws = 0;
    for (let q = -rad; q <= rad; q++) { const w = Math.exp(-(q * q) / (2 * sg * sg)); W.push(w); ws += w; }
    for (let q = 0; q < W.length; q++) W[q] /= ws;
    const T = new Float32Array(N), B = new Float32Array(N);
    for (let j = 0; j < nJ; j++) for (let i = 0; i < nI; i++) { let a = 0; for (let q = -rad; q <= rad; q++) a += W[q + rad] * I[j * nI + Math.max(0, Math.min(nI - 1, i + q))]; T[j * nI + i] = a; }
    for (let j = 0; j < nJ; j++) for (let i = 0; i < nI; i++) { let a = 0; for (let q = -rad; q <= rad; q++) a += W[q + rad] * T[Math.max(0, Math.min(nJ - 1, j + q)) * nI + i]; B[j * nI + i] = ex[j * nI + i] === 1 ? Math.min(0.3, a) : a; }
    // (an opening: what lies over ~0.5 m inside the outline — the core — spread out again by a second blur; a strip or a
    //  neck narrower than about 1.5 m has no core, so it goes, with a rounded end where it left a piece. B as cut)
    const E = new Float32Array(N); for (let k = 0; k < N; k++) E[k] = ex[k] === 0 || ex[k] === 2 ? smoothstep(0.68, 0.78, B[k]) : 0;
    const sg2 = 0.7 / st, rad2 = Math.ceil(sg2 * 2.5), W2 = []; let ws2 = 0;
    for (let q = -rad2; q <= rad2; q++) { const w = Math.exp(-(q * q) / (2 * sg2 * sg2)); W2.push(w); ws2 += w; }
    for (let q = 0; q < W2.length; q++) W2[q] /= ws2;
    for (let j = 0; j < nJ; j++) for (let i = 0; i < nI; i++) { let a = 0; for (let q = -rad2; q <= rad2; q++) a += W2[q + rad2] * E[j * nI + Math.max(0, Math.min(nI - 1, i + q))]; T[j * nI + i] = a; }
    for (let j = 0; j < nJ; j++) for (let i = 0; i < nI; i++) { let a = 0; for (let q = -rad2; q <= rad2; q++) a += W2[q + rad2] * T[Math.max(0, Math.min(nJ - 1, j + q)) * nI + i]; const k = j * nI + i; if (ex[k] === 0) B[k] *= smoothstep(0.04, 0.2, a); }
    // the pieces (B over a half, not the pad or a square), 4-connected; under 6 m² dropped
    const comp = new Int32Array(N), keep = [0], stats = [];
    for (let k0 = 0; k0 < N; k0++) {
      if (!(B[k0] > 0.5 && ex[k0] === 0) || comp[k0]) continue;
      const id = keep.length, stack = [k0]; comp[k0] = id; let n = 0;
      while (stack.length) {
        const k = stack.pop(), i = k % nI, j = (k - i) / nI; n++;
        for (const [q, w] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) { if (q < 0 || w < 0 || q >= nI || w >= nJ) continue; const c = w * nI + q; if (B[c] > 0.5 && ex[c] === 0 && !comp[c]) { comp[c] = id; stack.push(c); } }
      }
      keep.push(n * st * st >= 6 ? 1 : 0); stats.push(n * st * st);
    }
    // (a small piece, under 25 m², within 2.5 m of another: the terrain's 1.7 m grid drew a thin link across the gap
    //  between them; it goes — the bigger one stays)
    for (let k = 0; k < N; k++) {
      const c = comp[k]; if (!c || !keep[c] || stats[c - 1] >= 25) continue;
      const i = k % nI, j = (k - i) / nI, R5 = 5;
      for (let w = Math.max(0, j - R5); w <= Math.min(nJ - 1, j + R5) && keep[c]; w++) for (let q = Math.max(0, i - R5); q <= Math.min(nI - 1, i + R5); q++) {
        const o = comp[w * nI + q]; if (o && o !== c && keep[o] && stats[o - 1] >= stats[c - 1] && (q - i) ** 2 + (w - j) ** 2 <= R5 * R5) { keep[c] = 0; break; }
      }
    }
    const kept = keep.filter(Boolean).length, all = keep.length - 1;
    // (a dropped piece's lattice points: B lowered under the cut there, so its outline goes with it)
    for (let k = 0; k < N; k++) if (comp[k] && !keep[comp[k]]) B[k] = Math.min(B[k], 0.3);
    for (let k = 0; k < N; k++) if (!comp[k] && B[k] > 0.5 && ex[k] === 0) B[k] = 0.3;   // (never: every such point is in a piece)
    // (the piece's share at x, z: B bilinear, cut at a half on a short ramp)
    const bAt = (x, z) => {
      const gi = (x - xa) / st, gj = (z - za) / st, i = Math.floor(gi), j = Math.floor(gj);
      if (i < 0 || j < 0 || i >= nI - 1 || j >= nJ - 1) return 0;
      const u = gi - i, v = gj - j, k = j * nI + i;
      return (B[k] * (1 - u) + B[k + 1] * u) * (1 - v) + (B[k + nI] * (1 - u) + B[k + nI + 1] * u) * v;
    };
    const at = (x, z) => smoothstep(0.47, 0.53, bAt(x, z));
    // (the distance to a square's or the pad's paving, m, on the lattice: the bare rock keeps 1–2 m off it, so a square's
    //  edge is its own designed line against the turf, not notched by a rock patch running into it)
    const SQ = new Float32Array(N).fill(99);
    for (let k = 0; k < N; k++) if (ex[k] === 2) SQ[k] = 0;
    for (let pass = 0; pass < 2; pass++) for (let j0 = 0; j0 < nJ; j0++) for (let i0 = 0; i0 < nI; i0++) {
      const j = pass ? nJ - 1 - j0 : j0, i = pass ? nI - 1 - i0 : i0, k = j * nI + i, s1 = pass ? 1 : -1;
      let v = SQ[k];
      if (i + s1 >= 0 && i + s1 < nI) v = Math.min(v, SQ[k + s1] + st);
      if (j + s1 >= 0 && j + s1 < nJ) { v = Math.min(v, SQ[k + s1 * nI] + st); if (i + s1 >= 0 && i + s1 < nI) v = Math.min(v, SQ[k + s1 * nI + s1] + st * Math.SQRT2); if (i - s1 >= 0 && i - s1 < nI) v = Math.min(v, SQ[k + s1 * nI - s1] + st * Math.SQRT2); }
      SQ[k] = v;
    }
    const sqNear = (x, z) => { const gi = (x - xa) / st, gj = (z - za) / st, i = Math.floor(gi), j = Math.floor(gj); if (i < 0 || j < 0 || i >= nI - 1 || j >= nJ - 1) return 0; const u = gi - i, v = gj - j, k = j * nI + i; return smoothstep(2.0, 1.0, (SQ[k] * (1 - u) + SQ[k + 1] * u) * (1 - v) + (SQ[k + nI] * (1 - u) + SQ[k + nI + 1] * u) * v); };
    // (on or within 1.5 m of a kept piece: the probes' 'patch' kind)
    const near = new Uint8Array(N), R3 = 3;
    for (let k = 0; k < N; k++) if (comp[k] && keep[comp[k]]) { const i = k % nI, j = (k - i) / nI; for (let w = Math.max(0, j - R3); w <= Math.min(nJ - 1, j + R3); w++) for (let q = Math.max(0, i - R3); q <= Math.min(nI - 1, i + R3); q++) near[w * nI + q] = 1; }
    const nearAt = (x, z) => { const i = Math.round((x - xa) / st), j = Math.round((z - za) / st); return i >= 0 && j >= 0 && i < nI && j < nJ && near[j * nI + i] === 1; };
    // (a square's paving where it lies on the level (splatFn: SQUARE_LEVEL); a fragment of it cut off by a bank, under
    //  30 m², goes: a few metres of paving alone in the turf. 8-connected, so a fragment is only what the rule leaves apart)
    const sqOn = new Uint8Array(N), sqComp = new Int32Array(N), sqKeep = [0];
    if (!S.paveFlat) for (let k = 0; k < N; k++) { if (ex[k] !== 2) continue; const x = xa + (k % nI) * st, z = za + Math.floor(k / nI) * st; if (paved(x, z) && Math.min(ptSlope(x, z), levelSlope(x, z)) < (S.paveSlope ?? SQUARE_LEVEL)) sqOn[k] = 1; }
    for (let k0 = 0; k0 < N; k0++) {
      if (!sqOn[k0] || sqComp[k0]) continue;
      const id = sqKeep.length, stack = [k0]; sqComp[k0] = id; let n = 0;
      while (stack.length) { const k = stack.pop(), i = k % nI, j = (k - i) / nI; n++; for (let w = Math.max(0, j - 1); w <= Math.min(nJ - 1, j + 1); w++) for (let q = Math.max(0, i - 1); q <= Math.min(nI - 1, i + 1); q++) { const c = w * nI + q; if (sqOn[c] && !sqComp[c]) { sqComp[c] = id; stack.push(c); } } }
      sqKeep.push(n * st * st >= 30 ? 1 : 0);
    }
    const sqKeepAt = (x, z) => { const i = Math.round((x - xa) / st), j = Math.round((z - za) / st); let any = false; for (let w = j - 1; w <= j + 1; w++) for (let q = i - 1; q <= i + 1; q++) { if (q < 0 || w < 0 || q >= nI || w >= nJ) continue; const c = sqComp[w * nI + q]; if (c) { any = true; if (sqKeep[c]) return true; } } return !any; };
    return { st, xa, za, nI, nJ, B, bAt, at, nearAt, sqNear, sqKeepAt, comp, keep, kept, all, stats };
  }
  const splatFn = (x, z, h, slope, wt) => {
    wt[0] = 1; wt[1] = 0; wt[2] = 0; wt[3] = 0; wt[4] = 0;
    if (U166?.rock(x, z)) { wt[0] = 0; wt[2] = 1; return; }   // (CELEB-166 underside: rock)
    const rk = h < -0.5 ? 1 : smoothstep(0.65, 1.2, slope);
    wt[2] = rk; wt[0] = 1 - rk;
    if (h >= -0.5 && h < 0.8) { wt[1] = smoothstep(0.8, 0.2, h) * 0.8; }
    const pd = Math.hypot(x - pad.x, z - pad.z);
    if (pd < 5.5) { wt[4] = smoothstep(5.5, 4.2, pd) * 2; }
    if (rk < 0.5 && paved(x, z) && (PG && !S.paveFlat ? Math.min(slope, levelSlope(x, z)) < (S.paveSlope ?? SQUARE_LEVEL) && PG.sqKeepAt(x, z) : slope < (S.paveSlope ?? 9))) { wt[4] = 1.6; wt[0] *= 0.2; }   // (PATHS-140B: with the smoothed pieces, a square's paving too lies on the level: the point's own slope or the slope averaged over 1.5 m (levelSlope), the lower, under SQUARE_LEVEL (Celebration's own paveSlope) — so a bump in the level is paved and the flat at a rock's foot too: a single bump cut a hole in Celebration's plaza, and Under Celebration's yard ran down its bank in a tongue; not on a square levelled in terraces, S.paveFlat: Otringal's)   // (ISLES-BAR, S.paveSlope: paving only where the ground is near level: on a slope it read as folds)
    else { const k = atData(x, z); if (k >= 0 && rk < 0.5 && route[k] < 1.9) wt[3] = Math.max(wt[3], smoothstep(1.9, 0.9, route[k]) * 1.2); }
    if (BG && h >= 0.8 && rk < 0.5) {   // WA-11 (proto)
      const [r, p] = bare(x, z);
      if (PAL) { wt[2] = Math.max(wt[2], r * 1.2); wt[3] = Math.max(wt[3] * (1 - r), PATCH ? 0 : p * 1.4); wt[0] *= 1 - Math.min(1, r + (PATCH ? 0 : p)); }   // #17b: the 'paved' patches earth (the dirt tile), not tiles
      else { wt[2] = Math.max(wt[2], r * 1.2); wt[4] = Math.max(wt[4], p * 1.6 * (PG ? 1 : smoothstep(0.45, 0.25, slope))); wt[0] *= 1 - Math.min(1, r + p); wt[3] *= 1 - Math.min(1, r + p); }   // (P140: a kept piece is paved whole: no fade on a bump)
    }
    if (PAL && rk < 0.5) { const e = Math.max(earthSq(x, z, slope), earthPatch(x, z, h, slope)); if (e > 0) { wt[3] = Math.max(wt[3], e * 1.4); wt[0] *= 1 - e; wt[2] = Math.max(rk, wt[2] * (1 - e)); } }   // #17b: the village square
    // #17b: the terrain shader moves the rock's edge by the tile's brightness (terrain.js: dot(rock, 1/3) - 0.5, times 0.3);
    // the granite is paler than the cliff tile (linear mean 0.466 against 0.294: +0.052), which ate ~9 % of the turf on
    // screen. The rock's share a little less, sized to cancel that (it recovers about a third of it on screen: KNARTAS-PALETTE.md)
    if (PAL?.granite) wt[2] *= 0.81;
    if (S.turfRock) { wt[2] += wt[0]; wt[0] = 0; }   // (ZEELICH-2: no grass: the turf is the island's granite)
  };
  // (EDGES-168: the sea's points beside a cliff drawn deep under the clouds, a low shore's just under them (as walked
  //  where the clouds lie far below, the Platform's), a harbour's as walked)
  const HB168 = S.harbour, visY168 = S.decks ? null : isleVisY({ A, L, H, shore, low: (top) => top - SHORE <= MAX_SLOPE * cell * 0.75, harbour: (x, z) => !!HB168 && x > HB168.x0 - 3 && x < HB168.x1 + 3 && z > HB168.z0 - 3 && z < HB168.z1 + 3, deep: CY - 12, lowDeep: S.cloudDrop ? null : CY - 0.3 });
  // (CELEB-166 underside, 17.12: Celebration's sea round the land drawn as broken rock tapering into the clouds, its outer
  //  points and a few of the low land's edge drawn as rock, no shore puffs; drawn only. Off under ?celeb166=old and with
  //  EDGES-168 off)
  const U166 = name === 'celebration' && visY168 ? underside({ A, L, H, CY, base: visY168 }) : null;
  const terrain = new Terrain({ visY: U166 ? U166.visY : visY168, size, segs, squares: BATCH.on ? 25 : 0, heightFn, colorFn, splatFn, tintKeep: PATCH ? (x, z, h, slope) => earthPatch(x, z, h, slope, true) > 0 || earthSq(x, z, slope) > 0 : null, textures: { ...TX, ...(S.turfRock || PAL?.granite ? { rock: graniteTex() } : { rock: TX.cliff, ...(name === 'knartas' ? {} : quietRock(TX.cliff, name)) }), cobble: S.pave === 'cobble' ? TX.cobble : TX.concrete, ...(BUSY1812 && name === 'otringal' ? { paveS: B18.paveOtringal } : {}) }, ground1512: ST1512 ? tones1512('isle_' + name) : null });   // (ZEELICH-2: Otringal's pale granite; #17b Knartas's rock too; QUIET-ROCK: on every other isle the granite on the flat, in the cliff tile's colour; ?knartaspal=old keeps Knartas's old ground whole; STONE-1512: tones1512, the Old Watch's lilac rock warm grey)
  group.add(terrain.mesh);
  // (P136, the path-ends scan, tests/lib/pathends.js: which paving a point of this ground is, island-local x, z — the
  //  island's designed square (paveAt), its landing pad, a WA-11 bare patch, or ground under a deck island's decks, far
  //  under the clouds and never seen. Read by the test only)
  terrain.probe140 = (x, z) => ({ land: land(x, z), h: +heightFn(x, z).toFixed(2), paved: paved(x, z), pad: +Math.hypot(x - pad.x, z - pad.z).toFixed(1), route: route[atData(x, z)], bare: bare(x, z).map((v) => +v.toFixed(2)), B: PG ? +PG.bAt(x, z).toFixed(2) : null, piece: PG ? (() => { const i = Math.round((x - PG.xa) / PG.st), j = Math.round((z - PG.za) / PG.st), c = PG.comp[j * PG.nI + i]; return c ? [c, +PG.stats[c - 1].toFixed(1), PG.keep[c]] : null; })() : null, drawn: terrain.drawn(x, z)?.map((v) => +v.toFixed(2)) });   // (PATHS-140B: for the probes, island-local x, z)
  terrain.paveKind = (x, z) => (S.decks ? 'under' : paved(x, z) ? 'square' : Math.hypot(x - pad.x, z - pad.z) < 5.5 ? 'pad' : !PG || PG.nearAt(x, z) ? 'patch' : 'ground');   // (PATHS-140B: with the smoothed pieces, 'patch' only on and near one: the edge of a square (Otringal's west side) is the square's, not a WA-11 patch's)
  physics.terrain.addPatch(terrain, ox, oz);
  const tgy = (x, z) => terrain.heightAt(x, z);
  const gy = A.floorAt ? (x, z) => A.floorAt(x, z) ?? tgy(x, z) : tgy;
  // a high edge over the clouds: the ground between the last land and the sea is a cliff face, too steep to stand
  // on (he would slide to the waterline and be held there). Each grid square with land and sea corners whose land
  // is more than a step above the sea is closed by a low invisible block, so he stops at the brink.
  // (On decks the rails along their open edges do that: below.)
  // (SMALLFIX-27B: block: false, as it was before SMALLFIX-27-11's rule made every noStand isle collider a block: as a
  //  block it stood in the way of SLIDE-RESCUE's hop off a face held at the brink (findFooting's clear line and footing
  //  test read a block from 12 cm up), and a slide that hopped back up onto the rim on the base was put back instead —
  //  Otringal (1881.7, 1876.2), Celebration (2905.5, 1820.1), the Platform (3856.9, 1756.0), the Old Watch (5208.5,
  //  1774.8). It stands 0.6 m over the land's top: it holds a walk or a slide as a wall does. brink: Hero.footOfSlope's
  //  lip reads it)
  let edges = 0;
  if (!S.decks) for (let j = 0; j < L.nz - 1; j++) for (let i = 0; i < L.nx - 1; i++) {
    const c = [H[j * L.nx + i], H[j * L.nx + i + 1], H[(j + 1) * L.nx + i], H[(j + 1) * L.nx + i + 1]];
    const landC = c.filter((v) => v != null);
    if (!landC.length || landC.length === 4) continue;
    const top = Math.max(...landC);
    if (top - SHORE <= MAX_SLOPE * cell * 0.75) continue;
    col({ type: 'box', x: cx(i) + cell / 2, z: cz(j) + cell / 2, hw: cell / 2, hd: cell / 2, top: top + 0.6, noStand: true, seeThrough: true, block: false, brink: true });
    edges++;
  }

  const R = {
    id: 'isle_' + name, isle: name, outdoor: true, sky: true, group, lights: [], exits: [], searches: [], ballTargets: [], updaters,
    // (PLACE-2: the original's jars and crates as drawn, world x, z, radius, top — some have no collider: containers.js
    //  takes one as a container where the original's search zone is, and puts no new piece through one)
    smallThings: [],
    leftOut: [], place325: { moved: 0, grouped: 0, dropped: 0, list: [], kept: [] },   // (PLACE-2: the original's small things not drawn, and why: tests/place-scan.mjs lists them)
    music: 'zeelich', cloudY: CY,
    // (ZSTYLE-2: an island without its own sky takes Zeelich's overcast pale grey, as the hub (zeelich.js, ZSTYLE-1); it
    // took the hub's old pink sky and fog)
    env: { fog: '#dcd9e0', sun: '#f4f0e8', hemiSky: '#e2e0e8', hemiGround: '#7e7a84', sunI: 2.15, hemiI: 1.35, fogRange: [80, 290], ...(S.env || {}) },
    grade: S.grade ?? null, gradeTint: S.gradeTint ?? null,   // (ZEELICH-1 item 6: an island's own palette, applied as it is entered: main.js setGrade)
    terrain, H: (x, z) => terrain.heightAt(x - ox, z - oz),
    land: (x, z) => land(x - ox, z - oz),
    size: [w, d], objects: A.decor.length, edges,
    // points of the main walkable area, 5 m apart and clear of objects (tests/zislands.mjs walks them)
    sample: [], walk: 0,
  };
  for (let k = 0; k < L.nx * L.nz; k++) if (A.comp[k] === A.main) R.walk += cell * cell;   // (m² of the main area)
  if (A.floors) {   // (on decks: points on every deck, a metre in from its edges)
    for (const f of A.floors) if (!f.stair) for (let x = f.x0 + 1.2; x <= f.x1 - 1.2; x += 2.5) for (let z = f.z0 + 1.2; z <= f.z1 - 1.2; z += 2.5) {
      if (A.decor.some((o) => o.solid && Math.abs(o.x - x) < o.sx / 2 + 0.7 && Math.abs(o.z - z) < o.sz / 2 + 0.7)) continue;   // (not in a wall or a crate)
      R.sample.push({ x: ox + x, z: oz + z });
    }
  } else for (let j = 0; j < L.nz; j += 3) for (let i = 0; i < L.nx; i += 3) { const k = j * L.nx + i; if (A.comp[k] === A.main && A.clear[k] >= 1.5) R.sample.push({ x: ox + cx(i), z: oz + cz(j) }); }
  R.env.fogColor = new THREE.Color(R.env.fog);

  // --- the objects, as our pieces
  const B = S.cellBatch ? new CellBatch(group, S.cellBatch, ox, oz) : new Batch(group);
  const walls = (S.walls || ['#fbf0f0', '#f1e2f6', '#f8e8d8', '#e6f0f4', '#f6dce6']).map((c) => tm('plasterWall', { color: c, rough: 0.95 }));
  // (each dome colour its own material: kit.tm keys a texture by name, which made all four the first one)
  const domes = (S.domes || [['#8a5ac0', '#e8c8ff'], ['#2f8a9a', '#a8e8ee'], ['#c84a7a', '#ffc8dc'], ['#d89a30', '#ffe6a8']]).map(([a, b]) => S.look ? EP.capM([a, b]) : EP.cm(domeTex(a, b), { rough: 0.4 }));   // (ZEELICH-2: caps in LBA2's look)
  const deckM = tm('deck', { color: '#e0d8e8', rough: 0.65, metal: 0.25 });
  const plankM = tm('planks', { color: '#d8b080' });
  const stoneM = tm('stone', { color: '#ecdce4' });
  const brass = brassM();
  const jarM = pm('#d87a5a', 0.6);
  const spireGeo = cached('isle-spire', () => lathe([[0.5, 0], [0.42, 0.1], [0.3, 0.5], [0.22, 0.85], [0.16, 0.97], [0.0, 1.0]], 10));
  const trees = [[], []], rocks = [[], [], []], bushes = [], plants = [];
  const pick = (o, list) => list[o.body % list.length];
  // a building's look on this island: its walls and dome from the island's palette, painted frames in the domes'
  // colours; a place of ours may give a building its role (zplaces.js BUILDINGS: a store's wide door, a sign)
  const trims = (S.domes || [['#2f8a9a']]).map(([a]) => a);
  const look = (o) => {
    const b = BUILDINGS[o.body] || {};
    return { wall: pick(o, walls), domeM: pick(o, domes), trim: trims[(o.body + 1) % trims.length], accent: S.accent || '#e8b84a', seed: o.body * 13 + Math.round(Math.abs(o.x * 7 + o.z * 3)), awning: [trims[0], '#f8eee4'], role: b.role, sign: b.sign, domed: b.domed };
  };
  // the Grand Hall (Otringal): a portico of four columns before its door, a tiled frieze, broad steps
  const grandHall = (o, wallH) => {
    const ex = o.sx, ez = o.sz, t = Math.abs(A.mid.x - o.x) > Math.abs(A.mid.z - o.z) ? [Math.sign(A.mid.x - o.x), 0] : [0, Math.sign(A.mid.z - o.z)];
    const ry = Math.atan2(t[0], t[1]), fw = t[0] ? ez : ex, front = (t[0] ? ex : ez) / 2;
    const P = new EP.Place(B, o.x + t[0] * front, o.y, o.z + t[1] * front, ry);
    const ch = wallH * 0.82, colG = cached('isle-column', () => lathe([[0.36, 0], [0.36, 0.12], [0.26, 0.2], [0.24, 0.5], [0.21, 0.92], [0.27, 0.96], [0.32, 1.0], [0, 1.0]], 12));
    for (let q = 0; q < 4; q++) { const lx = (q - 1.5) * (fw * 0.27); P.add(colG, stoneM, lx, 0.3, 1.9, 0, 0, 0, 1, ch - 0.3, 1); P.cyl(lx, 1.9, 0.32, ch, { seeThrough: false }); }
    P.add(bbox(fw * 0.95, 0.5, 2.5, 0.05, 1.8), stoneM, 0, ch + 0.25, 1.0);
    P.add(bbox(fw * 0.96, 0.26, 0.06, 0.01, 0.5), EP.EM.tiles(), 0, ch + 0.25, 2.27);
    P.add(bbox(fw * 0.98, 0.14, 2.7, 0.04, 1.6), stoneM, 0, ch + 0.57, 1.0);
    P.add(bbox(fw * 0.9, 0.15, 3.0, 0.03, 1.8), stoneM, 0, 0.075, 1.4);
    P.add(bbox(fw * 0.8, 0.15, 2.4, 0.03, 1.8), stoneM, 0, 0.225, 1.1);
    P.add(cached('isle-hallorb', () => new THREE.SphereGeometry(0.42, 16, 10)), pm('#ffe8a8', 0.3, { emissive: '#ffb040', emissiveIntensity: 0.8, metalness: 0.3 }), 0, ch + 1.1, 2.0);
    for (const c of P.cols) col(c);
    const [sx, sz] = P.pt(0, 1.4); col({ type: 'box', x: sx, z: sz, hw: t[0] ? 1.5 : fw * 0.45, hd: t[0] ? fw * 0.45 : 1.5, top: o.y + 0.15 });
  };
  const G = S.gate;
  // (WORLD-FIX: the original's walls, piers, decks, slabs and crates often meet or overlap at one height; drawn as
  // boxes their faces shared planes and z-fought. Each is lifted 0–16 mm by its own fixed amount, a wall also a hair
  // thinner, so no two share a plane; what they collide with is unchanged)
  const jy = (o) => (((o.body * 7 + Math.round(o.x * 13 + o.z * 17 + o.y * 29)) % 8 + 8) % 8) * 0.003;
  const railPosts = [];   // (SWEEP-318: the island's railing posts drawn so far — one post where two lengths meet)
  const landFrac = (o) => { let n = 0, t = 0; for (const a of [-0.4, 0, 0.4]) for (const b of [-0.4, 0, 0.4]) { t++; if (raw(o.x + a * o.sx, o.z + b * o.sz) != null) n++; } return n / t; };
  // (OTR-VARIETY: the ends of Otringal's yard-wall lengths; where one ends with no other meeting it, a gate pier)
  // KNARTAS-LEDGE (island-doors: Quill's office on Knartas stands on a ledge 2.5 m over the quay's middle arm; the ground
  // before its door ran level 1.5 m, then fell 1.48 in 1 to the arm, steeper than he walks: out of the door he slid down
  // it and could not walk back up). A flight of dressed steps from the ledge's brink down to where the lane levels out:
  // a landing from the sill to the brink, risers of at most 0.24 m on 0.26 m treads. Across the door's line (u, + to its
  // right as he comes out) from `lo` to `hi`, from `loTop` down to `topTo` m out (wider at the top, narrower where
  // something stands beside the lower steps). Each step's collider runs back under the higher ones to the brink (no seam
  // between them; the height under his feet decides, as on the decks' stairs)
  const doorStair = (P, door, y0, [tx, tz], { lo: u0 = -0.8, hi: u1 = 0.8, loTop = u0, topTo = 0, cheek = false } = {}) => {
    const [sx, sz] = P.pt(door.x, door.z), lx = -tz, lz = tx, at = (v, u) => [sx + tx * v + lx * u, sz + tz * v + lz * u];
    const g0 = (v) => gy(...at(v, 0)), low = (v, ua, ub) => Math.min(gy(...at(v, ua)), gy(...at(v, (ua + ub) / 2)), gy(...at(v, ub)));
    let v0 = 0.3; while (v0 < 4 && g0(v0 + 0.1) > y0 - 0.06) v0 += 0.1;
    let v1 = v0; while (v1 < v0 + 6 && !(g0(v1) < y0 - 0.4 && Math.abs(g0(v1 + 0.4) - g0(v1)) < 0.06)) v1 += 0.1;
    const yt = y0 + 0.06, yf = g0(v1), n = Math.ceil((yt - yf) / 0.24), rise = (yt - yf) / n, run = 0.26;
    if (yt - yf < 0.5) return;
    const S1812 = STAIR1812 ? [] : null;   // (STAIR-1812: the pieces, drawn as one stair after the colliders; ?stair1812=old the bricks)
    // (the steps begin where the ground across their width has fallen under the first one's tread: the terrain at the brink
    // stood over it, a slope he could not walk up onto the landing)
    { const hiG = (v) => { let m = -Infinity; for (let u = Math.min(u0, loTop); u <= u1 + 1e-6; u += 0.2) m = Math.max(m, gy(...at(v, u))); return m; }; while (v0 < v1 && hiG(v0) > yt - rise - 0.03) v0 += 0.05; }
    // a piece from va to vb out, its collider from vc (under the higher ones) to vb
    const piece = (va, vb, vc, top, k) => {
      const ul = vb <= topTo + 1e-6 ? loTop : u0, ua = ul + (k % 2) * 0.006, w = u1 - (k % 2) * 0.006 - ua;   // (alternate sides 6 mm in: no shared planes)
      let gl = Infinity; for (let v = va; v <= vb + 1e-6; v += 0.13) gl = Math.min(gl, low(v, ua, ua + w));
      const bot = Math.min(gl, top) - 0.3, d = vb - va + 0.02, [mx, mz] = at((va + vb + 0.02) / 2, ua + w / 2);
      if (S1812) S1812.push({ k, va, vb, top, bot, ul, ur: u1 }); else B.add(bbox(tx ? d : w, top - bot, tx ? w : d, 0.02, 1.8), stoneM, mx, (top + bot) / 2, mz);
      if (DOORSTAIR1712) vc = Math.max(vc, va - 0.12);
      const [cx, cz] = at((vc + vb) / 2, (ul + u1) / 2), cl = vb - vc, cw = u1 - ul;
      col({ type: 'box', x: cx, z: cz, hw: (tx ? cl : cw) / 2, hd: (tx ? cw : cl) / 2, top, stair: true });
      // (MOSQCHEEK-1712: the cheeks beside a step, 0.2 m thick outside its edges, 0.35 m over its tread)
      if (cheek && MOSQCHEEK1712 && k > 0) for (const uc of [ul - 0.1, u1 + 0.1]) {
        const ct = top + 0.35, [hx, hz] = at((va + vb + 0.02) / 2, uc);
        if (!S1812) B.add(bbox(tx ? d : 0.2, ct - bot, tx ? 0.2 : d, 0.02, 1.8), stoneM, hx, (ct + bot) / 2, hz);
        col({ type: 'box', x: hx, z: hz, hw: (tx ? d : 0.2) / 2, hd: (tx ? 0.2 : d) / 2, top: ct, bottom: bot, block: true, noStand: true });
      }
    };
    // the landing (6 cm over the ground's apron: never coplanar with it), then the steps
    piece(0.1, v0, 0.1, yt, 0);
    for (let i = 1; i < n; i++) piece(v0 + (i - 1) * run, v0 + i * run, v0 - 0.1, yt - i * rise, i);
    if (S1812) stair1812(B, { at, ground: (v, u) => gy(...at(v, u)), dir: [tx, tz], pieces: S1812, cheek: cheek && MOSQCHEEK1712, seed: Math.round(sx * 3 + sz * 7), origin: [ox, oz], island: name, stone: name === 'mosquibee' ? null : BARE[name]?.stone });   // (STAIR-1812)
  };
  // (WORLD-POLISH 3: the masonry over a gatehouse passage — Knartas's two gatehouses back to back over the causeway, S.gate
  //  G — fades while he walks the passage, and the camera passes through it meanwhile (passUnder: roomocc.js walkUnder);
  //  its pieces go into their own group with their own materials, so nothing else on the island fades with them)
  const passUnder = G ? { x0: ox + G.x0 - 0.1, x1: ox + G.x1 + 0.1, z0: oz + G.z0, z1: oz + G.z1 } : null;
  let passGroup = null, passBatch = null;
  const passB = () => { if (!passBatch) { passGroup = new THREE.Group(); passGroup.name = 'gatehouse passage roof (fades)'; group.add(passGroup); passBatch = new Batch(passGroup); } return passBatch; };
  const overPass = (o) => G && o.x + o.sx / 2 > G.x0 && o.x - o.sx / 2 < G.x1 && o.z + o.sz / 2 > G.z0 && o.z - o.sz / 2 < G.z1;
  const faderOf = (grp) => { const mats = new Map(); grp.traverse((q) => { if (q.isMesh) q.material = [q.material].flat().map((mm) => { if (!mats.has(mm)) { const c = mm.clone(); if (c.transparent) { c.userData.alwaysTransparent = true; c.userData.baseOpacity = c.opacity; } mats.set(mm, c); } return mats.get(mm); })[0]; }); return { mats: [...mats.values()] }; };
  const yardEnds = A.decor.filter((q) => q.shape === 'yardWall').flatMap((q) => { const al = q.sx >= q.sz, h2 = (al ? q.sx : q.sz) / 2; return [[q.x - (al ? h2 : 0), q.z - (al ? 0 : h2)], [q.x + (al ? h2 : 0), q.z + (al ? 0 : h2)]]; });
  // PLACE-2: the original's small things (crates, jars, fences, posts, poles, planks, poster stands) stand on what is
  // under them here, not at the original's height: our ground is the original's every second cell, smoothed, so a crate
  // at its old height floated over a bank or sank into it (Otringal's terraces, Knartas's quays: 8–96 cm, measured by
  // tests/place-scan.mjs). The support is the terrain or a deck, slab, wall or roof of the decor under it no more than
  // 0.5 m over the original's height; one standing over a drop of more than 0.6 m across its own footprint (on a cliff
  // face: Otringal's banks) is left out. Off by more than 0.8 m: it is on something the plan does not hold; left as it was.
  const SEAT = /^(crate|jar|fence|post|pole|planks|poster)$/;
  // (and a crate or a jar under it: the original's stacks stay stacked)
  const tops = A.decor.filter((d) => /^(deck|slab|wall|house|tower|annex|drum|yardWall|pier|crate|jar)$/.test(d.shape)).map((d) => ({ d, x: d.x, z: d.z, hx: Math.max(0.2, d.sx) / 2, hz: Math.max(0.2, d.sz) / 2, top: d.y + d.sy }));
  const seated = new Map();   // (each thing's height as it stands here, lowest first: a crate on a seated crate follows it)
  const supportAt = (x, z, cap, self) => { let g = gy(x, z); for (const t of tops) { if (t.d === self || Math.abs(x - t.x) > t.hx || Math.abs(z - t.z) > t.hz) continue; if (seated.has(t.d) && seated.get(t.d) == null) continue; const tp = (seated.has(t.d) ? seated.get(t.d) : t.d.y) + t.d.sy; if (t.top <= cap && tp > g) g = tp; } return g; };
  // (the way in to each house's door, 2.2 m out from its wall and 0.75 m either side, as the dressing keeps it: an
  //  original's jar or crate standing there is left out — Knartas's jar on a home's doorstep)
  const doorWays = A.decor.filter((d) => d.fitted && (d.shape === 'house' || d.shape === 'tower') && d.face && !d.noDoor).map((d) => {
    const t = d.face, fx = d.x + t[0] * d.sx / 2, fz = d.z + t[1] * d.sz / 2;
    return { x0: t[0] ? Math.min(fx, fx + t[0] * 2.2) : d.x - 0.75, x1: t[0] ? Math.max(fx, fx + t[0] * 2.2) : d.x + 0.75, z0: t[1] ? Math.min(fz, fz + t[1] * 2.2) : d.z - 0.75, z1: t[1] ? Math.max(fz, fz + t[1] * 2.2) : d.z + 0.75, y: d.y };
  });
  // (SMALLFIX-27B, the Platform door fence: the doorway rule below reads a thing's middle, and a fence is long. The
  //  original's yard round the Platform's ore store (platform-27--38) has two fences across its front whose middles
  //  stand either side of our door, 0.51 m apart: drawn across the door and walked through, or shutting it once given a
  //  collider. A fence reaching into a door's way is cut back along its length to the way's edge (the yard keeps a
  //  1.5 m gate); one with less than 0.6 m left is left out)
  for (const o of A.decor) {
    if (o.shape !== 'fence') continue;
    for (const w of doorWays) {
      const al = o.sx > o.sz, hx = Math.max(0.2, o.sx) / 2, hz = Math.max(0.2, o.sz) / 2;
      if (Math.abs(o.y - w.y) >= 1.0 || o.x - hx >= w.x1 || o.x + hx <= w.x0 || o.z - hz >= w.z1 || o.z + hz <= w.z0) continue;
      const c = al ? o.x : o.z, h = al ? hx : hz, w0 = al ? w.x0 : w.z0, w1 = al ? w.x1 : w.z1;
      const lo = w0 - (c - h), hi = c + h - w1;   // (what is left of it before the way, and past it)
      if (Math.max(lo, hi) < 0.6) { o.shape = 'skip'; o.solid = false; R.leftOut.push({ shape: 'fence', x: +(ox + o.x).toFixed(2), z: +(oz + o.z).toFixed(2), why: 'doorway' }); break; }
      const a = lo >= hi ? c - h : w1, b = lo >= hi ? w0 : c + h;
      if (al) { o.x = (a + b) / 2; o.sx = b - a; } else { o.z = (a + b) / 2; o.sz = b - a; }
    }
  }
  // (P65-2 OVERLAP-SWEEP: a slab or a plant lying on one of the original's things that was seated moves with it — Undergas'
  //  table, a slab on a crate with two potted plants on it: the crate went 31 cm down to the ground, the slab and the
  //  plants stayed, 32 cm over it)
  const onMoved = (o) => A.decor.find((d) => d !== o && seated.has(d) && seated.get(d) != null && seated.get(d) !== d.y && Math.abs(d.y + d.sy - o.y) < 0.03
    && Math.abs(o.x - d.x) <= Math.max(0.2, d.sx) / 2 && Math.abs(o.z - d.z) <= Math.max(0.2, d.sz) / 2);
  const seat0 = (o, ex, ez) => {
    if (o.shape === 'slab' || o.shape === 'plant') { const d = onMoved(o); if (d) return o.y + seated.get(d) - d.y; }
    if (!SEAT.test(o.shape) || o.shape === 'pole' && S.flowerTrees) return o.y;
    const out = (why) => { R.leftOut.push({ shape: o.shape, x: +(ox + o.x).toFixed(2), z: +(oz + o.z).toFixed(2), why }); return null; };
    if (o.c613out) return out('clutter613');
    if (doorWays.some((w) => o.x > w.x0 && o.x < w.x1 && o.z > w.z0 && o.z < w.z1 && Math.abs(o.y - w.y) < 1.0)) return out('doorway');
    const s = [[0, 0], [-0.4, -0.4], [0.4, -0.4], [-0.4, 0.4], [0.4, 0.4]].map(([a, b]) => supportAt(o.x + a * ex, o.z + b * ez, o.y + 0.5, o));
    const lo = Math.min(...s), hi = Math.max(...s);
    // (standing on another of the original's objects at its own height — a crate on a barge's deck, on a block: as it was)
    if (A.decor.some((d) => d !== o && !SEAT.test(d.shape) && Math.abs(o.x - d.x) <= Math.max(0.2, d.sx) / 2 && Math.abs(o.z - d.z) <= Math.max(0.2, d.sz) / 2 && d.y + d.sy <= o.y + 0.1 && d.y + d.sy >= o.y - 0.3)) return o.y;
    if (hi - lo > (o.shape === 'fence' ? 1.2 : o.shape === 'post' || o.shape === 'pole' ? 0.6 : 1.0)) return out('cliff face');
    if (o.y + o.sy < lo) return out('buried');
    // (P65-2 OVERLAP-SWEEP: more than 0.8 m over the ground and over everything else under it, it stands on nothing the
    //  plan holds either: set down too, up to 1.2 m — Undergas' crate beside the table hung 65–85 cm over the slope)
    if (o.y - lo > 0.8 && o.y - lo <= 1.2 && o.y > hi + 0.04) return lo;
    return Math.abs(o.y - lo) > 0.04 && Math.abs(o.y - lo) <= 0.8 ? lo : o.y;
  };
  for (const o of [...A.decor].sort((a, b) => a.y - b.y)) seated.set(o, seat0(o, Math.max(0.2, o.sx), Math.max(0.2, o.sz)));
  const seat = (o) => seated.get(o);
  const piles167 = [];   // (WORLD-167z: the Platform's piles, tied to each other below)
  for (const o of A.decor) {
    const ex = Math.max(0.2, o.sx), ez = Math.max(0.2, o.sz), y0 = seat(o);
    if (y0 == null) continue;
    const top = y0 + o.sy;
    if (o.shape === 'skip' || S.open?.(o)) continue;   // (drawn by the style's own piece, or left out: a rail, a beam; S.open: a way through, ISLES-BAR)
    if (!o.solid && o.shape !== 'deck' && Math.hypot(o.x - pad.x, o.z - pad.z) < 4.2 + Math.max(o.sx, o.sz) / 2) continue;   // (under the shuttle's pad)
    // (a small thing standing on a steep slope gets no collider (a slide held against it); a rock or a block one, below)
    const gi = Math.round(gx(o.x)), gj = Math.round(gz(o.z));
    let onSteep = false; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const ii = gi + a, jj = gj + b; if (ii >= 0 && jj >= 0 && ii < L.nx && jj < L.nz && A.steep[jj * L.nx + ii]) onSteep = true; }
    // (KNARTAS-GATE: a small thing resting on a roof, well over the ground, blocks only from its own foot up. Its block
    // reached down to the ground: the slab on Knartas's gatehouse roof filled the arch under it, and the harbour with
    // its shuttle pad was cut off from the diggers' village)
    // (SMALLFIX-27-11: a rock or a fallen block on a steep slope is an obstacle too (block, never stood on): with none he
    //  walked through those lying at a slope's edge (Oldwatch, Celebration, the Platform); a slide held against one is
    //  SLIDE-RESCUE's (actors.js), as against any rock. Other small things there keep none: a fence drawn across the
    //  Platform house's door (3906.9, 1757.2), walked through, closed the door to him when it was given one)
    const small = (c) => { if (onSteep && shape !== 'rock' && shape !== 'block') return; const c1 = c.bottom == null && y0 - gy(o.x, o.z) > 1.2 ? { ...c, bottom: y0 - 0.05 } : c; col(onSteep ? { ...c1, block: true } : c1); };
    const shape = o.shape === 'house' && o.sy > 3 && landFrac(o) < 0.35 ? 'hulk'
      : o.shape === 'house' && G && o.x - ex / 2 < G.x1 && o.x + ex / 2 > G.x0 && o.z - ez / 2 < G.z0 && o.z + ez / 2 > G.z1 ? 'gate' : o.shape;
    placeTag(shape);   // (PLACE-2: each object a piece of its shape, for tests/place-scan.mjs; nothing in play)
    switch (shape) {
      case 'hulk': {   // a big object standing in the clouds by a quay: a moored barge
        const along = ez >= ex, P = new EP.Place(B, o.x, S.hulk ? S.hulk.y : CY + 0.4, o.z, along ? 0 : Math.PI / 2);
        EP.barge(P, { len: (along ? ez : ex) * 0.95, beam: (along ? ex : ez) * 0.8, h: S.hulk ? S.hulk.h : W167 && S.w167?.hulkH ? Math.min(S.w167.hulkH, o.sy * 0.7) : Math.min(4, o.sy * 0.5) });
        for (const c of P.cols) col(c);
        break;
      }
      case 'colossus': {   // Celebration's risen figure (ours: a robed, hooded stone figure), facing the landing
        if (CELEB166) {   // (CELEB-166: massive, grey, hooded, haloed, facing south as the original's, its right hand on the staff)
          const P = new EP.Place(B, S.colossus.x, y0 - 0.4, S.colossus.z, 0), F = FIG166.staff;
          greatFigure(P, { hand: { x: F.x - S.colossus.x, y: gy(F.x, F.z) + F.grip - P.y, z: F.z - S.colossus.z } });
          for (const c of P.cols) col(c);
          break;
        }
        const sp = plan.spawn || pad, P = new EP.Place(B, S.colossus.x, y0 - 0.4, S.colossus.z, Math.atan2(sp.x - S.colossus.x, sp.z - S.colossus.z));
        EP.colossus(P, { h: S.colossus.h, r: S.colossus.r });
        for (const c of P.cols) col(c);
        break;
      }
      case 'templeGate': {   // (CELEB-166: the old temple door's frame on the store's west flank, the store's door inside it)
        const P = templeGate(new EP.Place(B, o.x, y0, o.z, -Math.PI / 2), { wallZ: -o.sx / 2, h: o.sy });
        for (const c of P.cols) col(c);
        break;
      }
      case 'figure': break;   // (a part of the figure: blocks the plan, drawn by the colossus)
      case 'blossom': {   // a nectar tree (ours: the Nectar Orchard)
        if (o.cut) break;   // (TREES-1: the one in the press house, cutPlants)
        const P = new EP.Place(B, o.x, y0 - 0.05, o.z, 0); EP.blossomTree(P, { h: o.sy, seed: o.beta % 97 });
        col({ type: 'cyl', x: o.x, z: o.z, r: 0.28, top: y0 + o.sy * 0.6, noStand: true });
        break;
      }
      case 'staff': {   // the figure's staff: a brass pole with a glowing orb in a tiled collar
        if (CELEB166) { const P = figureStaff(new EP.Place(B, o.x, y0, o.z, 0)); for (const c of P.cols) col(c); break; }   // (CELEB-166: gripped by the figure's hand)
        const P = new EP.Place(B, o.x, y0, o.z, 0), hh = o.sy + 1.2;
        P.add(cyl(0.3, 0.38, hh, 10), brass, 0, hh / 2, 0);
        P.add(cached('isle-stafforb', () => new THREE.SphereGeometry(1.2, 16, 12)), pm('#bff0ff', 0.25, { emissive: '#3ab8ff', emissiveIntensity: 0.9 }), 0, hh + 0.9, 0);
        P.add(cached('isle-staffcollar', () => cyl(0.9, 0.5, 0.6, 12, 0.6)), EP.EM.tiles(), 0, hh, 0);
        col({ type: 'cyl', x: o.x, z: o.z, r: 0.5, top: y0 + hh + 2, noStand: true });
        break;
      }
      case 'pier': {   // a stone pier under a deck
        B.add(bbox(ex * 0.8, o.sy, ez * 0.8, 0.06, 1.8), stoneM, o.x, y0 + o.sy / 2 + jy(o), o.z);
        break;
      }
      case 'block': {   // a fallen block of the old wall
        const a = (o.beta / 4096) * Math.PI * 2;
        B.add(bbox(ex, o.sy, ez, 0.08, 1.8), stoneM, o.x, y0 + o.sy / 2 - 0.08 + jy(o), o.z, 0.06, a, 0.04);
        // (SMALLFIX-27-11: an obstacle, as a rock is, at its drawn size: tilted, a low one's top stood up to 15 cm over its flat
        //  collider and its block 6 cm over the ground at a raised corner (under BLOCK_LOW: walked into); a tall one's edge
        //  47 cm over the ground outside its 0.9 box)
        small({ type: 'box', x: o.x, z: o.z, hw: ex * 0.5, hd: ez * 0.5, rot: a, top: y0 + o.sy + 0.15, block: true });   // (its top over the tilted corner's: a block is never stood on)
        break;
      }
      case 'gate': {   // a gatehouse: its two halves either side of the causeway, a lintel and a roof over the passage
        // (each half an Esmer building without a door; the passage a horseshoe arch through both faces under a
        // vault, the dome over the middle)
        const wallH = o.sy > 4.5 ? o.sy * 0.62 : o.sy, lk = look(o), m = lk.wall, pw = G.z1 - G.z0, zc = (G.z0 + G.z1) / 2;
        const roof = wallH + 0.22 - 0.46, hp = Math.min(3.1, roof - 0.7);
        // (WORLD-POLISH 3, VP-10: the gatehouse's own shapes for the camera — each half to its parapet, the dome — instead
        // of the halves' boxes up to the dome's top and nothing over the passage, where the follow camera rode through the
        // vault behind him with Twinsen x-rayed (cam3 probe: 46 frames). The passage is 1.5–1.7 m high and 10 m long
        // through Knartas's two gatehouses: no camera fits in it behind him and none over it shows him. So the masonry
        // over the passage — the vaults, the arch faces, the roof slabs over them, the stone slab and the dome on top —
        // is a roof he walks under (walkUnder: solid to the camera from outside, passed through while he is in the
        // passage), and it fades while he is, as the council house's arcade on Zeelich and Nell's lean-to on Citadel;
        // the halves either side stay solid)
        const occ = roomOcc(R, physics.terrain), gyo = Math.min(gy(o.x, o.z), y0) - 1;
        for (const [z0, z1] of [[o.z - ez / 2, G.z0], [G.z1, o.z + ez / 2]]) {
          const dz = z1 - z0; if (dz < 0.4) continue;
          EP.esmerBuilding(new EP.Place(B, o.x, y0, (z0 + z1) / 2, 0), { ...lk, w: ex, d: dz, h: wallH + 0.22, wallH, door: false, domed: false, bury: o.bury, fit: { region: 'isle_' + name, name: `gatehouse half (${o.x.toFixed(1)}, ${((z0 + z1) / 2).toFixed(1)})`, ox, oz } });
          occCollider(occ, col({ type: 'box', x: o.x, z: (z0 + z1) / 2, hw: ex / 2 - 0.05, hd: dz / 2 - 0.02, top, noStand: true }), { y0: gyo, top: y0 + wallH + 0.24, name: 'gatehouse half' });
        }
        occ.add({ kind: 'box', x: ox + o.x, z: oz + zc, hw: ex / 2 + 0.09, hd: pw / 2 + 0.1, y0: y0 + hp - 0.35, y1: y0 + roof + 0.03, walkUnder: passUnder, name: 'gatehouse vault' });
        const AB = passB(), arch = { x: 0, y: 0, w: +(pw - 0.2).toFixed(2), h: +hp.toFixed(2), horse: true };
        for (const s of [-1, 1]) {
          const P = new EP.Place(AB, o.x + s * (ex / 2 - 0.44), y0, zc, s * Math.PI / 2);
          P.add(panelGeo(pw + 0.5, roof, 0.28, [arch]), m, 0, 0, 0);
          P.add(frameGeo(arch, 0.22, 0.1), EP.archTiles(), 0, 0, 0.26);
        }
        // (WORLD-FIX: the vault's top 2 cm under the halves' roofs and the slab over it 1.5 cm proud of them: all three
        // shared one plane and z-fought)
        AB.add(bbox(ex - 0.6, roof - hp + 0.28, pw + 0.3, 0.04, 2.2), m, o.x, y0 + hp - 0.3 + (roof - hp + 0.28) / 2, zc);
        AB.add(bbox(ex + 0.18, 0.18, pw + 0.5, 0.05, 1.8), stoneM, o.x, y0 + roof - 0.075, zc);
        if (o.sy > 4.5) {
          // (the dome stands over the passage's middle: part of its roof, faded and passed through with it)
          const ds = EP.domeStack(new EP.Place(passB(), o.x, y0, o.z, 0), { base: roof, h: o.sy, R: Math.min(ex, ez) * 0.34, wallM: m, domeM: lk.domeM }), Hd = (ds?.top ?? o.sy) - roof, R0 = (ds?.R0 ?? Math.min(ex, ez) * 0.3) + 0.12;
          occ.add({ kind: 'rev', x: ox + o.x, z: oz + o.z, y0: y0 + roof - 0.1, base: y0 + roof, profile: [[R0 * 0.35, Hd], [R0 * 0.8, Hd * 0.7], [R0, Hd * 0.4]], walkUnder: passUnder, name: 'gatehouse dome' });
        }
        break;
      }
      case 'yardWall': {   // (OTR-VARIETY: a length of Otringal's cargo-yard wall: plaster in the island's colour on a
        // stone footing down to the ground, a tiled band and a stone coping; a pier where it ends free (the yard's
        // gateways). Its collider is the original's box, as when it was drawn as a house)
        const al = ex >= ez, len = al ? ex : ez, th = al ? ez : ex, hh = o.sy;
        const ends = [[o.x - (al ? len / 2 : 0), o.z - (al ? 0 : len / 2)], [o.x + (al ? len / 2 : 0), o.z + (al ? 0 : len / 2)]];
        let g = y0; for (const [px, pz] of [...ends, [o.x, o.z]]) g = Math.min(g, Math.max(tgy(px, pz), CY - 1));
        const foot = y0 - g + 0.5, box = (l, h, t, rr = 0.04) => (al ? bbox(l, h, t, rr, 1.8) : bbox(t, h, l, rr, 1.8));
        B.add(box(len, foot, th + 0.1), stoneM, o.x, y0 + 0.5 - foot / 2 + jy(o), o.z);
        B.add(box(len - 0.03, hh - 0.66, th - 0.14, 0.02), pick(o, walls), o.x, y0 + 0.5 + (hh - 0.66) / 2 - 0.02, o.z);
        B.add(box(len - 0.4, 0.26, th - 0.06, 0.01), EP.archTiles(), o.x, y0 + hh - 0.48, o.z);
        B.add(box(len + 0.02, 0.18, th + 0.16), stoneM, o.x, y0 + hh - 0.09 + jy(o), o.z);
        for (const [px, pz] of ends) {
          if (yardEnds.filter(([qx, qz]) => Math.hypot(qx - px, qz - pz) < 0.4).length > 1) continue;
          const pw = th + 0.2, cx = px - (al ? Math.sign(px - o.x) * (pw / 2 - 0.05) : 0), cz = pz - (al ? 0 : Math.sign(pz - o.z) * (pw / 2 - 0.05)), y1 = y0 + 0.5 - foot, y2 = top + 0.4;
          B.add(bbox(pw, y2 - y1, pw, 0.05, 1.8), stoneM, cx, (y1 + y2) / 2, cz);
          B.add(cached('isle-yardknob', () => new THREE.SphereGeometry(0.26, 12, 8)), brass, cx, y2 + 0.2, cz);
        }
        col({ type: 'box', x: o.x, z: o.z, hw: ex / 2, hd: ez / 2, top, noStand: true });
        break;
      }
      case 'pole': {
        if (S.flowerTrees) { const P = new EP.Place(B, o.x, y0, o.z, (o.beta / 4096) * Math.PI * 2); EP.giantFlower(P, { h: o.sy, color: ['#f0c030', '#e8608a', '#f4eee0', '#c050d0'][o.body % 4], seed: o.body + 1 }); }
        else { const P = new EP.Place(B, o.x, y0, o.z, 0); EP.pole(P, { h: o.sy, flag: (S.lines || ['#e8608a'])[o.body % (S.lines || [1]).length] }); }
        small({ type: 'cyl', x: o.x, z: o.z, r: 0.18, top, noStand: true });
        break;
      }
      case 'post': { const P = new EP.Place(B, o.x, y0, o.z, 0); EP.post(P, { h: Math.min(1.6, o.sy) }); small({ type: 'cyl', x: o.x, z: o.z, r: 0.14, top: y0 + Math.min(1.6, o.sy), noStand: true }); break; }
      case 'house': {
        const wallH = o.sy > 4.5 ? o.sy * 0.62 : o.sy;
        if (S.grand && Math.hypot(o.x - S.grand.x, o.z - S.grand.z) < 1) grandHall(o, wallH);
        // an Esmer building (props-esmer.js) on the same footprint and height, its door where it was: on the side
        // facing the island's middle
        const toward = o.face || (Math.abs(A.mid.x - o.x) > Math.abs(A.mid.z - o.z) ? [Math.sign(A.mid.x - o.x), 0] : [0, Math.sign(A.mid.z - o.z)]);
        const P = new EP.Place(B, o.x, y0, o.z, Math.atan2(toward[0], toward[1]));
        // (sides banked into a rise behind them get no windows; world direction → the building's own sides)
        const sideOf = ([vx, vz]) => vx === toward[0] && vz === toward[1] ? 'front' : vx === -toward[0] && vz === -toward[1] ? 'back' : vx === toward[1] && vz === -toward[0] ? 'right' : 'left';
        const blind = (o.banked || []).map(sideOf);
        // (DOORS-1: no door where the ground before it falls away well past a step)
        // (as tests/worldfit.mjs measures it: 0.5–1 m out and 0.4 m either side, ground more than 0.1 under the floor)
        const half = (toward[0] ? ex : ez) / 2;
        const hangs = [0.5, 1.0].some((v) => [-0.4, 0, 0.4].some((u) => { const g = gy(o.x + toward[0] * (half + v) + toward[1] * u, o.z + toward[1] * (half + v) - toward[0] * u); return g != null && y0 - g > 0.1; }));
        const lk0 = look(o), hs0 = S.house?.(o, { walls, stone: stoneM }) || {};
        const hopts = { w: toward[0] ? ez : ex, d: toward[0] ? ex : ez, h: o.sy, wallH, bury: o.bury, blind, ...(o.noDoor || hangs ? { door: false } : {}), ...lk0, ...hs0 };
        // (#17 ?knartas=new: a Franco hut on the footprint, its door where the Esmer house's would be — asked of
        //  esmerBuilding without drawing it — so every door, room, route and save is as before: franco.js)
        let built = null;
        if (S.hut && KNARTAS_NEW && Math.min(ex, ez) >= 2.5 && Math.max(ex, ez) / Math.min(ex, ez) <= 2.2) {
          const dry = built = EP.esmerBuilding(new EP.Place(NO_BATCH, o.x, y0, o.z, P.ry), hopts), hid = `${name}-${o.x.toFixed(0)}-${o.z.toFixed(0)}`;
          const base = Math.min(0.38, dry.top * 0.15), bury = o.bury ?? 0.6, pick4 = Math.abs(Math.round(o.x * 3 + o.z * 7));
          const hut = francoHut(P, { w: hopts.w, d: hopts.d, h: o.sy, base, bury, door: dry.door, wall: HUT_WALLS[pick4 % HUT_WALLS.length], dome: HUT_DOMES[(pick4 >> 2) % HUT_DOMES.length], gold: S.hut.gold?.includes(hid), blind, mats: { stone: stoneM, wood: plankM, brass, vc: EP.EM.vc() } });
          const [fx0, fz0] = P.pt(0, 0), W2 = hopts.w / 2 - 0.16, D2 = hopts.d / 2 - 0.16, pt = hut.portal;
          fitAdd({ region: 'isle_' + name, name: `hut (${o.x.toFixed(1)}, ${o.z.toFixed(1)})`, x: fx0 + ox, z: fz0 + oz, ry: P.ry, oy: P.y + base, w: hopts.w, d: hopts.d, base: -base - bury, plinth: 0, floor: 0, steps: base + 0.1,
            sides: { front: W2, back: W2, left: D2, right: D2 }, top: { front: hut.Hw - base, back: hut.Hw - base, left: hut.Hw - base, right: hut.Hw - base },
            openings: pt ? [{ side: 'front', kind: 'door', x0: pt.x - pt.w / 2, x1: pt.x + pt.w / 2, y0: 0, y1: pt.h - base }] : [], door: !!pt, banked: blind });
          for (const c of hut.cols) { const [cx, cz] = P.pt(c.lx, c.lz); col(c.type === 'box' ? { type: 'box', x: cx, z: cz, hw: c.hw, hd: c.hd, rot: P.ry, top, noStand: true } : { type: 'cyl', x: cx, z: cz, r: c.r, top, noStand: true }); }
          (R.huts ||= []).push({ id: hid, x: ox + o.x, z: oz + o.z, door: !!dry.door, gold: !!S.hut.gold?.includes(hid), ports: hut.ports });
        }
        const hutBuilt = !!built;
        built ||= EP.esmerBuilding(P, { ...hopts, fit: { region: 'isle_' + name, name: `house (${o.x.toFixed(1)}, ${o.z.toFixed(1)})`, ox, oz } });
        // (DOORS-1: a door that leads nowhere says so: "Locked." (the story's shut doors; a story door at the same
        // place is offered instead))
        // (ISLE-HOMES: what the building is, for its room (ihomes.js): its size, its role and sign; the door's own place)
        if (built.door) { const [dx, dz] = P.pt(built.door.x, built.door.z + 0.8), [sx, sz] = P.pt(built.door.x, built.door.z); (R.shutDoors ||= []).push({ id: `${name}-${o.x.toFixed(0)}-${o.z.toFixed(0)}`, x: ox + dx, y: y0, z: oz + dz, ry: P.ry, sill: { x: ox + sx, z: oz + sz }, w: +(toward[0] ? ez : ex).toFixed(2), d: +(toward[0] ? ex : ez).toFixed(2), h: +o.sy.toFixed(2), role: (hs0.role ?? lk0.role) || 'house', sign: (hs0.sign ?? lk0.sign) || null, domed: !!(lk0.domeM && (hs0.domed ?? lk0.domed) !== false && o.sy > 4.5) }); }
        // (KNARTAS-LEDGE: a door on a ledge over the lane below it gets a flight of steps down: S.doorStairs)
        { const k = `${name}-${o.x.toFixed(0)}-${o.z.toFixed(0)}`, ds = S.doorStairs?.[k] || stairs169(k); if (built.door && ds) doorStair(P, built.door, y0, toward, ds); }   // (BUILD-169: Mosquibee's HONEY cells)
        if (!hutBuilt) col({ type: 'box', x: o.x, z: o.z, hw: ex / 2 - 0.05, hd: ez / 2 - 0.05, top, noStand: true });
        break;
      }
      case 'tower': {
        const rr = Math.min(ex, ez) * 0.48;
        const lk = look(o), H0 = o.sy * 0.78;
        B.add(cyl(rr * 0.85, rr, H0, 16, 2), lk.wall, o.x, y0 + H0 / 2, o.z);
        // a stone base, a corbelled cornice under the ribbed onion dome (props-esmer.js), brass bands
        const tb = Math.max(0.5, (o.bury ?? 0.2) + 0.3);   // (WORLD-FIX: the base down to the lowest ground round it)
        B.add(cyl(rr + 0.08, rr + 0.12, tb, 16, 1.8), stoneM, o.x, y0 + 0.3 - tb / 2, o.z);
        B.add(cached('isle-tcorn' + rr.toFixed(2), () => lathe([[rr * 0.85, 0], [rr * 0.85 + 0.18, 0.14], [rr * 0.85 + 0.22, 0.32], [0, 0.32]], 16, 1.8)), stoneM, o.x, y0 + H0 - 0.3, o.z);
        EP.domeStack(new EP.Place(B, o.x, y0, o.z, 0), { base: H0 + 0.02, h: o.sy, R: rr * 0.92, domeM: lk.domeM, drum: false });
        for (const f of [0.08, 0.5]) { const rf = rr - (rr * 0.15) * f; B.add(cached('isle-tband' + rf.toFixed(2), () => new THREE.TorusGeometry(rf + 0.03, 0.07, 4, 24).rotateX(Math.PI / 2)), brass, o.x, y0 + H0 * f, o.z); }
        // arched lattice windows in painted frames, an arched door toward the landing (a watchtower, not a drum)
        const sp = plan.spawn || pad, da = Math.atan2(sp.x - o.x, sp.z - o.z), tw = { x: 0, y: 0, w: 0.5, h: 1.1, horse: true };
        const tfr = cached('isle-tfr' + lk.trim, () => tint(frameGeo(tw, 0.1, 0.06), lk.trim));
        for (let q = 0; q < 6; q++) {
          const a = da + Math.PI / 6 + (q / 6) * Math.PI * 2, y = y0 + H0 * 0.66, rf = rr - rr * 0.15 * 0.66;
          B.add(fillGeo(tw, 0.02, 0), EP.windowM(), o.x + Math.sin(a) * (rf + 0.01), y, o.z + Math.cos(a) * (rf + 0.01), 0, a);
          B.add(tfr, EP.EM.vc(), o.x + Math.sin(a) * (rf - 0.01), y, o.z + Math.cos(a) * (rf - 0.01), 0, a);
        }
        const td = { x: 0, y: 0, w: 1.1, h: 2.15, horse: true };
        B.add(fillGeo(td, 0.03, 0.06), plankM, o.x + Math.sin(da) * (rr - 0.04), y0 + 0.3, o.z + Math.cos(da) * (rr - 0.04), 0, da);
        B.add(frameGeo(td, 0.18, 0.1), EP.archTiles(), o.x + Math.sin(da) * (rr - 0.02), y0 + 0.3, o.z + Math.cos(da) * (rr - 0.02), 0, da);
        col({ type: 'cyl', x: o.x, z: o.z, r: rr, top, noStand: true });
        fitAdd({ region: 'isle_' + name, name: `tower (${o.x.toFixed(1)}, ${o.z.toFixed(1)})`, round: true, x: o.x + ox, z: o.z + oz, ry: da, oy: y0, w: (rr + 0.12) * 2, d: (rr + 0.12) * 2, base: 0.3 - tb, plinth: 0.3, floor: 0.3, steps: 0.45 });
        break;
      }
      case 'wall': {
        B.add(bbox(ex - jy(o) * 0.5, o.sy, ez - jy(o) * 0.5, 0.04, 2.2), stoneM, o.x, y0 + o.sy / 2 + jy(o), o.z);
        col({ type: 'box', x: o.x, z: o.z, hw: ex / 2, hd: ez / 2, top, noStand: o.sy > 1.2 });
        break;
      }
      case 'deck': case 'slab': {
        const t = Math.max(0.12, o.sy);
        // (WORLD-POLISH 3: a slab lying on a gatehouse's roof over the passage — Knartas's (38) — is part of the passage's
        //  roof: it fades with it and the camera reads it as one, passed through while he walks the passage)
        const onGate = o.shape === 'slab' && overPass(o) && y0 - gy(o.x, o.z) > 1.2;
        if (onGate) {
          passB().add(bbox(ex, t, ez, 0.04, 2), stoneM, o.x, top - t / 2 + jy(o), o.z);
          const c = col({ type: 'box', x: o.x, z: o.z, hw: ex / 2, hd: ez / 2, top, bottom: top - t - 0.05 });
          occCollider(roomOcc(R, physics.terrain), c, { name: 'gatehouse slab' }).walkUnder = passUnder;
          break;
        }
        B.add(bbox(ex, t, ez, 0.04, 2), o.shape === 'deck' ? deckM : stoneM, o.x, top - t / 2 + jy(o), o.z);
        // posts down to the ground (or into the clouds) under a deck that stands clear of it
        const g = tgy(o.x, o.z);
        if (A.floorAt && o.shape === 'deck') {   // (the Lift Dock: timber stilts every few metres, down into the clouds)
          const nxp = Math.max(2, Math.round(ex / 4) + 1), nzp = Math.max(2, Math.round(ez / 4) + 1), hh = top - t - (CY - 2);
          for (let a = 0; a < nxp; a++) for (let b = 0; b < nzp; b++) B.add(cyl(0.2, 0.26, hh, 8), plankM, o.x - ex / 2 + 0.35 + (a / (nxp - 1)) * (ex - 0.7), CY - 2 + hh / 2, o.z - ez / 2 + 0.35 + (b / (nzp - 1)) * (ez - 0.7));
        } else if (top - g > 1.0) for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
          const px = o.x + sx * (ex / 2 - 0.3), pz = o.z + sz * (ez / 2 - 0.3), pg = Math.max(gy(px, pz), CY - 2);
          if (top - t - pg > 0.3) B.add(cyl(0.12, 0.14, top - t - pg, 8), brass, px, pg + (top - t - pg) / 2, pz);
        }
        // a walkable floor (held by its top) that one can pass under when it is high enough
        col({ type: 'box', x: o.x, z: o.z, hw: ex / 2, hd: ez / 2, top, bottom: top - t - 0.05 });
        break;
      }
      // ---- WORLD-167z (world167.js) ----
      case 'obench': {   // Otringal: the original's stone bench (body 22, the seat) with the planter trough behind it (21, its back)
        // (both were drawn as tilted brown rocks: the plaza's two before the fountain read as a lump. Level on the seat's
        //  ground: two stone ends and a stone middle, a plank seat (one plank newer than the others, twelve years on), the
        //  trough a waist-high stone box with a tiled band toward the seat, its earth planted)
        rocks[o.body % 3].push({ ...o, cut: true });   // (the rocks' colour stream as before)
        const mate = (b) => A.decor.find((d) => d !== o && d.body === b && Math.hypot(d.x - o.x, d.z - o.z) < 1.2);
        if (o.body === 21 && mate(22)) break;   // (drawn with its seat)
        const back = o.body === 22 ? mate(21) : o, seatO = o.body === 22 ? o : null;
        const u = back && seatO ? [Math.sign(Math.round((seatO.x - back.x) * 10)), Math.sign(Math.round((seatO.z - back.z) * 10))] : ex > ez ? [0, 1] : [1, 0];
        const P = new EP.Place(B, o.x, y0, o.z, Math.atan2(u[0], u[1])), len = Math.max(ex, ez), Lh = len / 2;
        if (seatO) {
          for (const s of [-1, 1]) P.add(cached('o167end', () => bbox(0.32, 0.42, 0.6, 0.03, 1.8)), stoneM, s * (Lh - 0.16), 0.21, 0);
          P.add(cached('o167mid', () => bbox(0.2, 0.38, 0.46, 0.02, 1.8)), stoneM, 0, 0.19, 0);
          for (let k = 0; k < 4; k++) P.add(cached('o167plank' + len.toFixed(2), () => bbox(len - 0.12, 0.07, 0.13, 0.015, 1)), k === 2 ? EP.EM.wood() : plankM, 0, 0.455, -0.21 + k * 0.14);
          col({ type: 'box', x: o.x, z: o.z, hw: ex / 2, hd: ez / 2, top: y0 + 0.49 });
        }
        if (back) {
          const bx = back.x, bz = back.z, D = u[0] ? Math.max(0.2, back.sx) : Math.max(0.2, back.sz), lz = seatO ? -Math.hypot(bx - o.x, bz - o.z) : 0, lo = Math.min(y0, gy(bx, bz) ?? y0);
          const hb = 0.78 - (lo - y0) + 0.15;
          P.add(bbox(len, hb, D - 0.1, 0.04, 1.8), stoneM, 0, 0.78 - hb / 2, lz);
          P.add(cached('o167band' + len.toFixed(2), () => bbox(len - 0.3, 0.14, 0.02, 0.005, 1)), EP.archTiles(), 0, 0.6, lz + (D - 0.1) / 2 + 0.011);
          P.add(cached('o167soil' + len.toFixed(2), () => bbox(len - 0.2, 0.06, 0.6, 0.01, 1)), pm('#5a4232', 0.95), 0, 0.79, lz);
          for (const s of [-1, 1]) {
            P.add(cached('o167rim' + len.toFixed(2), () => bbox(len + 0.04, 0.08, 0.13, 0.02, 1.8)), stoneM, 0, 0.82, lz + s * ((D - 0.1) / 2 - 0.05));
            P.add(cached('o167rimx' + D.toFixed(2), () => bbox(0.13, 0.08, D - 0.1, 0.02, 1.8)), stoneM, s * (Lh - 0.05), 0.82, lz);
          }
          [-Lh * 0.62, 0, Lh * 0.62].forEach((x, i) => P.add(cached('o167tuft', () => new THREE.SphereGeometry(1, 10, 7)), pm(i === 1 ? '#6f9a52' : '#5a8a4a', 0.9), x, 0.92, lz, 0, i, 0, 0.46, 0.3, 0.3));
          const [cx, cz] = P.pt(0, lz);
          col({ type: 'box', x: cx, z: cz, hw: u[0] ? D / 2 : Lh, hd: u[0] ? Lh : D / 2, top: y0 + 0.86, noStand: true });
        }
        break;
      }
      case 'pdrum': {   // Otringal's high town: the original's round palace drums (37, 42), 8.15 m: plastered, a tiled foot, a
        // string course, small arched windows in two rows, a cornice and a domed cap in the town's colours; on a stone
        // plinth down to the lowest ground round it (the court's paving is stepped)
        if (A.decor.some((d) => d !== o && d.shape === 'house' && Math.abs(o.x - d.x) < d.sx / 2 && Math.abs(o.z - d.z) < d.sz / 2)) break;   // (inside the clinic's hall: the hall is its drum)
        const lk = look(o), rr = Math.min(ex, ez) / 2, H0 = o.sy * 0.7;
        let lo = y0; for (let q = 0; q < 8; q++) { const a = (q / 8) * Math.PI * 2, g = gy(o.x + Math.sin(a) * (rr + 0.2), o.z + Math.cos(a) * (rr + 0.2)); if (g != null) lo = Math.min(lo, g); }
        const pb = y0 + 0.4 - lo + 0.15;
        B.add(cyl(rr + 0.12, rr + 0.18, pb, 16, 1.8), stoneM, o.x, lo - 0.15 + pb / 2, o.z);
        B.add(cyl(rr, rr, H0 - 0.4, 16, 2.2), lk.wall, o.x, y0 + 0.4 + (H0 - 0.4) / 2, o.z);
        B.add(cyl(rr + 0.015, rr + 0.015, 0.5, 16, 1, true), EP.archTiles(), o.x, y0 + 0.7, o.z);
        B.add(cyl(rr + 0.07, rr + 0.07, 0.14, 16, 1.8), stoneM, o.x, y0 + H0 * 0.52, o.z);
        B.add(cyl(rr + 0.18, rr + 0.08, 0.26, 16, 1.8), stoneM, o.x, y0 + H0 + 0.1, o.z);
        EP.domeStack(new EP.Place(B, o.x, y0, o.z, 0), { base: H0 + 0.23, h: o.sy, R: rr * 0.9, domeM: lk.domeM, drum: false });
        const tw = { x: 0, y: 0, w: 0.42, h: 0.9, horse: true }, tfr = cached('isle-pdfr' + lk.trim, () => tint(frameGeo(tw, 0.08, 0.05), lk.trim));
        for (let q = 0; q < 8; q++) {
          const a = (q / 8) * Math.PI * 2 + (q % 2 ? 0 : Math.PI / 8), y = y0 + (q % 2 ? H0 * 0.66 : H0 * 0.26);
          B.add(fillGeo(tw, 0.02, 0), EP.windowM(), o.x + Math.sin(a) * (rr + 0.02), y, o.z + Math.cos(a) * (rr + 0.02), 0, a);
          B.add(tfr, EP.EM.vc(), o.x + Math.sin(a) * (rr + 0.01), y, o.z + Math.cos(a) * (rr + 0.01), 0, a);
        }
        col({ type: 'cyl', x: o.x, z: o.z, r: rr + 0.1, top, noStand: true });
        break;
      }
      case 'pile': {   // the Platform's piles in the gas off the west shore (the original's posts at its sea's level): weathered
        // timber driven down into the gas, an iron band and cap, roped to each other (below); out of reach, no collider
        const bot = CY - 1.5, tp = o.y + o.sy, h = tp - bot, r = 0.15 + 0.03 * (o.body % 3);
        B.add(cyl(r * 0.9, r, h, 8, 1.2), plankM, o.x, bot + h / 2, o.z);
        B.add(cyl(r + 0.035, r + 0.035, 0.14, 8, 1), EP.EM.rust(), o.x, tp - 0.4, o.z);
        B.add(cyl(r * 0.95 + 0.03, r * 0.95, 0.1, 8, 1), EP.EM.rust(), o.x, tp + 0.03, o.z);
        piles167.push(o);
        break;
      }
      case 'spire': {
        const rr = Math.max(0.25, Math.min(ex, ez) * (S.spireK?.(o) ?? 0.45));
        B.add(spireGeo, pick(o, walls), o.x, y0, o.z, 0, 0, 0, rr * 2, o.sy, rr * 2);
        col({ type: 'cyl', x: o.x, z: o.z, r: rr * 0.8, top, noStand: true });
        break;
      }
      case 'lamp': {
        // (a style's lamp posts: the Esmer street lamp, its arm turned with the original's object)
        if ((S.lampPosts && o.sy >= 3) || o.lampPost) { EP.lamp(new EP.Place(B, o.x, y0, o.z, (o.beta / 4096) * Math.PI * 2)); col({ type: 'cyl', x: o.x, z: o.z, r: 0.2, top: y0 + 3.4, noStand: true }); break; }
        B.add(cyl(0.07, 0.09, o.sy - 0.4, 8), brass, o.x, y0 + (o.sy - 0.4) / 2, o.z);
        B.add(cached('isle-lamp', () => new THREE.SphereGeometry(0.22, 12, 8)), pm('#fff4d8', 0.3, { emissive: '#ffd890', emissiveIntensity: 1.2 }), o.x, top - 0.25, o.z);
        col({ type: 'cyl', x: o.x, z: o.z, r: 0.2, top, noStand: true });
        break;
      }
      case 'tree': trees[o.body % 2].push(o); if (!o.cut) col({ type: 'cyl', x: o.x, z: o.z, r: 0.3, top, noStand: true }); break;   // (o.cut: TREES-1, cutPlants)
      // (SMALLFIX-27-11: a rock is an obstacle, as every scattered rock is since FEET-66B: its flat collider stood 5–48 cm
      //  off its drawn dome, over it or in it)
      case 'rock': rocks[o.body % 3].push(o); small({ type: 'box', x: o.x, z: o.z, hw: ex * 0.4, hd: ez * 0.4, top: y0 + o.sy * 0.85, block: true }); break;
      case 'crate': {
        B.add(bbox(ex * 0.9 - jy(o), o.sy, ez * 0.9 - jy(o), 0.04, 1), plankM, o.x, y0 + o.sy / 2 + jy(o), o.z);
        R.smallThings.push({ x: ox + o.x, z: oz + o.z, r: Math.hypot(ex, ez) * 0.45, top });
        if (Math.max(ex, ez) >= 0.5) small({ type: 'box', x: o.x, z: o.z, hw: ex * 0.45, hd: ez * 0.45, top, noStand: o.sy > 1.2 });
        break;
      }
      case 'jar': {
        const rr = Math.min(ex, ez) * 0.45, jarG = cached('isle-jar', () => lathe([[0.0, 0], [0.7, 0.05], [1.0, 0.4], [0.85, 0.8], [0.45, 0.92], [0.5, 1.0], [0, 1.0]], 12));
        if (S.jarMax && o.sy > S.jarMax) {
          // (a style may cap the jars at a size a potter makes: Knartas' 2–2.5 m ones crowded its walkway) one
          // jar of that size at the original's place, a smaller one leaning beside it; the collider round the big one
          const hj = S.jarMax * (0.86 + 0.14 * ((o.body * 37) % 10) / 10), rj = Math.min(rr, hj * 0.4), a = (o.beta / 4096) * Math.PI * 2;
          B.add(jarG, jarM, o.x, y0, o.z, 0, a, 0, rj, hj, rj);
          if (rr > rj * 1.5) B.add(jarG, jarM, o.x + Math.sin(a) * rj * 1.45, y0, o.z + Math.cos(a) * rj * 1.45, 0.12, a, 0, rj * 0.62, hj * 0.6, rj * 0.62);
          small({ type: 'cyl', x: o.x, z: o.z, r: rj, top: y0 + hj, noStand: hj > 1.2 });
          break;
        }
        B.add(jarG, jarM, o.x, y0, o.z, 0, 0, 0, rr, o.sy, rr);
        R.smallThings.push({ x: ox + o.x, z: oz + o.z, r: rr, top });
        if (Math.max(ex, ez) >= 0.5) small({ type: 'cyl', x: o.x, z: o.z, r: rr, top, noStand: o.sy > 1.2 });
        break;
      }
      case 'frond': {   // (ZEELICH-2: Otringal's street tree, props-esmer.js frondTree)
        if (o.cut) break;
        const P = new EP.Place(B, o.x, y0, o.z, (o.beta / 4096) * Math.PI * 2); EP.frondTree(P, { h: o.sy, s: Math.min(1.3, ex, ez), seed: o.body + Math.round(o.x) });
        for (const c of P.cols) small(c);
        break;
      }
      case 'goldplant': {   // (ZEELICH-2: Otringal's golden fan plant, props-esmer.js goldPlant)
        if (o.cut) break;
        const P = new EP.Place(B, o.x, y0, o.z, (o.beta / 4096) * Math.PI * 2); EP.goldPlant(P, { h: o.sy, w: Math.max(ex, ez), seed: Math.round(o.x * 3 + o.z) });
        for (const c of P.cols) small(c);
        break;
      }
      case 'canopy': {   // (ZEELICH-2: a stall of the plaza's covered market: two stone piers, a sloped stone canopy, a counter)
        const al = ez >= ex, len = al ? ez : ex, dep = al ? ex : ez, P = new EP.Place(B, o.x, y0, o.z, al ? Math.PI / 2 : 0), hh = o.sy;
        // (BUSY-1812b: piers, canopy and counter in one calm stone, its tile 2.6 m; ?busy1812b=old the dressed brick at 1.8 m)
        const cM = BUSY1812B ? tm(B18B.canopy.tex, { color: B18B.canopy.color, rough: 0.88 }) : stoneM, cT = BUSY1812B ? B18B.canopy.tile : 1.8;
        for (const u of [-len / 2 + 0.15, len / 2 - 0.15]) P.add(bbox(0.2, hh - 0.3, 0.2, 0.03, cT), cM, u, (hh - 0.3) / 2, -dep / 2 + 0.15);
        P.add(bbox(len, 0.16, dep + 0.3, 0.04, cT), cM, 0, hh - 0.3, 0.05, 0.32);
        P.add(bbox(len - 0.1, 0.12, 0.08, 0.02, 1), EP.archTiles(), 0, hh - 0.5, dep / 2 + 0.16);
        P.add(bbox(len - 0.3, 0.9, 0.5, 0.03, cT), cM, 0, 0.45, -dep / 2 + 0.4);
        col({ type: 'box', x: o.x, z: o.z, hw: ex / 2, hd: ez / 2, top: y0 + 0.9, noStand: true });
        break;
      }
      case 'poster': {   // (ZEELICH-2: a poster board on a stone stand, as the original's)
        const al = ex >= ez, P = new EP.Place(B, o.x, y0, o.z, al ? 0 : Math.PI / 2), wd = Math.max(ex, ez), hh = o.sy;
        P.add(bbox(0.3, hh * 0.45, 0.3, 0.04, 1.8), stoneM, 0, hh * 0.225, 0);
        P.add(bbox(wd, hh * 0.55, 0.12, 0.03, 1), EP.EM.dark(), 0, hh * 0.72, 0);
        P.add(cached('isle-poster', () => tint(bbox(1, 1, 0.02, 0.005, 1), '#3c6a4a')), EP.EM.vc(), 0, hh * 0.72, 0.07, 0, 0, 0, wd * 0.9, hh * 0.47, 1);
        P.add(bbox(wd + 0.1, 0.08, 0.16, 0.02, 1), brass, 0, hh * 0.995, 0);
        col({ type: 'box', x: o.x, z: o.z, hw: Math.max(0.15, ex / 2), hd: Math.max(0.15, ez / 2), top, noStand: true });
        break;
      }
      case 'planks': {   // (ZEELICH-2: planks stood on end against a wall)
        const al = ex >= ez, P = new EP.Place(B, o.x, y0, o.z, al ? 0 : Math.PI / 2), wd = Math.max(ex, ez);
        for (const u of [-0.22, 0.2]) P.add(bbox(Math.min(0.32, wd * 0.4), o.sy * (u < 0 ? 1 : 0.92), 0.06, 0.01, 1), plankM, u * wd, o.sy * (u < 0 ? 0.5 : 0.46), 0, 0.05);
        small({ type: 'box', x: o.x, z: o.z, hw: Math.max(0.12, ex / 2), hd: Math.max(0.12, ez / 2), top, noStand: true });
        break;
      }
      case 'drum': {   // (ZEELICH-2: the original's round capped house: an octagonal drum, a glass-block foot, a cap; within the old jar's collider)
        // (in its box's north-west, 2.7 m across: the house door at its south-east corner keeps its front clear)
        const lk = look(o), rr = Math.min(ex, ez) * 0.38, H0 = o.sy * 0.66, x = o.x - 0.35, z = o.z + 0.35;
        B.add(cyl(rr, rr, H0 + 0.4, 8, 2.2).rotateY(Math.PI / 8), lk.wall, x, y0 + H0 / 2 - 0.2, z);
        B.add(cyl(rr + 0.012, rr + 0.012, 0.6, 8, 1, true).rotateY(Math.PI / 8), EP.archTiles(), x, y0 + 0.3, z);
        B.add(cyl(rr + 0.12, rr + 0.12, 0.18, 8, 1.8).rotateY(Math.PI / 8), stoneM, x, y0 + H0, z);
        EP.domeStack(new EP.Place(B, x, y0, z, 0), { base: H0 + 0.09, h: o.sy, R: rr * 1.05, domeM: lk.domeM, drum: false });
        col({ type: 'cyl', x, z, r: rr, top, noStand: true });
        break;
      }
      case 'annex': {   // (ZEELICH-2: a building part the original keeps as an object: a small Esmer building without a door)
        const wallH = o.sy > 4.5 ? o.sy * 0.62 : o.sy;
        EP.esmerBuilding(new EP.Place(B, o.x, y0, o.z, 0), { ...look(o), w: ex, d: ez, h: o.sy, wallH, door: false, bury: 0.4, fit: { region: 'isle_' + name, name: `annex (${o.x.toFixed(1)}, ${o.z.toFixed(1)})`, ox, oz } });
        col({ type: 'box', x: o.x, z: o.z, hw: ex / 2 - 0.05, hd: ez / 2 - 0.05, top, noStand: true });
        break;
      }
      case 'fence': {
        if (S.fence === 'rail') {   // (ZEELICH-2: Otringal's railings, props-esmer.js railing; the same collider)
          const al = ex > ez, h = Math.min(o.sy, 1.3), P = new EP.Place(B, o.x + (al ? 0 : jy(o)), y0, o.z + (al ? jy(o) : 0), al ? 0 : Math.PI / 2);
          EP.railing(P, { len: al ? ex : ez, h, hazard: o.body === 50, posts: railPosts });
          small({ type: 'box', x: o.x, z: o.z, hw: Math.max(0.12, ex / 2), hd: Math.max(0.12, ez / 2), top: y0 + h, noStand: true });
          break;
        }
        // posts and two rails along its length
        const along = ex > ez, len = along ? ex : ez, n = Math.max(2, Math.round(len / 1.2) + 1), h = Math.min(o.sy, 1.3);
        for (let q = 0; q < n; q++) { const u = -len / 2 + (q / (n - 1)) * len; B.add(cyl(0.06, 0.07, h, 6), plankM, o.x + (along ? u : 0), y0 + h / 2, o.z + (along ? 0 : u)); }
        for (const ry of [h * 0.45, h * 0.9]) B.add(bbox(along ? len : 0.07, 0.08, along ? 0.07 : len, 0.02), plankM, o.x + (along ? 0 : jy(o)), y0 + ry + jy(o), o.z + (along ? jy(o) : 0));   // (WORLD-FIX: overlapping fences' rails off each other's planes)
        small({ type: 'box', x: o.x, z: o.z, hw: Math.max(0.12, ex / 2), hd: Math.max(0.12, ez / 2), top: y0 + h, noStand: true });
        break;
      }
      case 'bush': bushes.push(o); if (!o.cut && Math.max(ex, ez) >= 0.5) small({ type: 'cyl', x: o.x, z: o.z, r: Math.min(ex, ez) * 0.35, top, noStand: true, seeThrough: true }); break;
      default: plants.push(o);
    }
  }
  placeTag(null);
  // (WORLD-167z: each pile roped to its nearest, a mooring line sagging between their heads)
  { const tied = new Set(); for (const a of piles167) { let b = null, bd = 3.2; for (const c of piles167) { const d = Math.hypot(a.x - c.x, a.z - c.z); if (c !== a && d < bd) { b = c; bd = d; } }
    const k = b && [piles167.indexOf(a), piles167.indexOf(b)].sort().join(); if (b && !tied.has(k)) { tied.add(k); EP.hangingLine(B, [a.x, a.y + a.sy - 0.45, a.z], [b.x, b.y + b.sy - 0.45, b.z], { kind: 'plain', sag: 0.35 }); } } }
  // ISLES-BAR (S.flights): a flight of dressed steps up a bank too steep to walk, from a (its foot, local x, z) to b (its
  // head), w m wide: risers of at most 0.24 m; each step's collider runs back under the higher ones to the head (no seam;
  // the height under his feet decides, as on the decks' stairs and KNARTAS-LEDGE's door steps). Where the bank's own
  // ground stands over a step, he walks on the ground (it is gentle enough there: the steps are for the steep part).
  // F.deck: the head is on a deck (what he stands on there, not the ground: BRIDGES, Mosquibee's plank bridge)
  for (const F of (S.flights || []).filter((F) => !F.m812 || MOSQSTEPS)) {
    const [ax, az] = F.a, [bx, bz] = F.b, len = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / len, uz = (bz - az) / len, lx = -uz, lz = ux, hw = F.w / 2;
    const ya = gy(ax, az), yb = (F.deck ? physics.groundAt(ox + bx, oz + bz, 60) : gy(bx, bz)) + 0.04, n = F.hug ? Math.max(Math.ceil((yb - ya) / 0.24), Math.ceil(len / 0.3)) : Math.ceil((yb - ya) / 0.24), rise = (yb - ya) / n, run = len / n, HUG_RISE = 0.36;
    const low = (x, z) => { let m = Infinity; for (const u of [-hw, 0, hw]) m = Math.min(m, gy(x + lx * u, z + lz * u)); return m; };
    // (MOSQ-812, F.hug: a bank that bulges over the straight line: each step at least 3 cm over the highest ground under it,
    //  never lower than the one before; the rest as the straight flight)
    const high = (x, z) => { let m = -Infinity; for (const u of [-0.4, 0, 0.4]) m = Math.max(m, gy(x + lx * u, z + lz * u)); return m; };
    const tops = []; for (let i = 0; i < n; i++) { let t = ya + (i + 1) * rise; if (F.hug) { for (let v = i * run; v <= (i + 1) * run + 1e-6; v += run / 2) t = Math.max(t, high(ax + ux * v, az + uz * v) + 0.03); t = Math.max(t, tops[i - 1] ?? -Infinity); } tops.push(t); }
    //  (and where the bank rises faster than a step, the steps before it are raised: no riser over HUG_RISE)
    if (F.hug) for (let i = n - 2; i >= 0; i--) tops[i] = Math.max(tops[i], tops[i + 1] - HUG_RISE);
    const S1812 = STAIR1812 ? [] : null;   // (STAIR-1812: the steps and cheeks drawn as one built stair after the colliders; ?stair1812=old the bricks)
    for (let i = 0; i < n; i++) {
      const v0 = i * run, v1 = (i + 1) * run, top = tops[i], mx = ax + ux * (v0 + v1) / 2, mz = az + uz * (v0 + v1) / 2;
      let gl = Infinity; for (let v = v0; v <= v1 + 1e-6; v += run / 2) gl = Math.min(gl, low(ax + ux * v, az + uz * v));
      const bot = Math.min(gl, top) - 0.3, ry = Math.atan2(ux, uz), nw = (i % 2) * 0.012;
      if (S1812) { let gc = gl; for (let v = v0; v <= v1 + 1e-6; v += run / 2) for (const sd of [-1, 1]) gc = Math.min(gc, gy(ax + ux * v + lx * sd * (hw + 0.15), az + uz * v + lz * sd * (hw + 0.15)));
        S1812.push({ k: n - 1 - i, va: len - v1, vb: len - v0, top, bot: Math.min(gc, top) - 0.3, ul: -hw, ur: hw, skip: !(top > gl - 0.05) }); }
      else if (top > gl - 0.05) { const m = new THREE.Mesh(bbox(F.w - nw, top - bot, run + 0.02, 0.02, 1.8), stoneM); m.position.set(mx, (top + bot) / 2, mz); m.rotation.y = ry; m.castShadow = m.receiveShadow = true; group.add(m); }
      const cv = (v0 + len) / 2, cl = len - v0;
      col({ type: 'box', x: ax + ux * cv, z: az + uz * cv, hw: Math.abs(ux) > 0.5 ? cl / 2 : hw, hd: Math.abs(ux) > 0.5 ? hw : cl / 2, top, stair: true });
    }
    // low cheek walls either side, stepped with the flight (a parapet 0.6 m over each pair of steps), so it reads as built
    // into the bank and hides nothing of him from the side; each length a block he cannot cross from the flight
    for (const sd of [-1, 1]) for (let i = 0; i < n; i += 2) {
      const v0 = i * run, v1 = Math.min(len, (i + 2) * run), vm = (v0 + v1) / 2, x = ax + ux * vm + lx * sd * (hw + 0.15), z = az + uz * vm + lz * sd * (hw + 0.15);
      const top = tops[Math.min(n, i + 2) - 1] + 0.6, bot = Math.min(i ? tops[i - 1] : ya, low(x, z)) - 0.3;
      if (!S1812) { const m = new THREE.Mesh(bbox(0.3 - (i % 4 ? 0.012 : 0), top - bot, v1 - v0 + 0.02, 0.03, 1.5), stoneM); m.position.set(x, (top + bot) / 2, z); m.rotation.y = Math.atan2(ux, uz); m.castShadow = m.receiveShadow = true; group.add(m); }
      col({ type: 'box', x, z, hw: Math.abs(ux) > 0.5 ? (v1 - v0) / 2 : 0.15, hd: Math.abs(ux) > 0.5 ? 0.15 : (v1 - v0) / 2, top, noStand: true });
    }
    // (STAIR-1812: from the head down, v out from b toward a; the coping at least the cheek colliders' tops: 0.6 m over
    //  the higher step of each pair, so 0.6 m and a riser over the nosing line)
    if (S1812) { let mr = 0; for (let i = 0; i < n; i++) mr = Math.max(mr, tops[i] - (i ? tops[i - 1] : ya));
      stair1812(B, { at: (v, u) => [bx - ux * v + uz * u, bz - uz * v - ux * u], ground: (v, u) => gy(bx - ux * v + uz * u, bz - uz * v - ux * u), dir: [-ux, -uz], pieces: S1812, cheek: true, landing: false, cw: 0.3, cup: 0.6 + mr + 0.01, seed: Math.round(ax * 3 + az * 7), origin: [ox, oz], island: name, stone: name === 'mosquibee' ? null : BARE[name]?.stone }); }
  }
  // ISLES-BAR (S.hoists): a lift tower against a cliff between two walkable levels the planner keeps apart (Mosquibee's
  // meadow and its ledge): its cage rides up and down; story/isleslife.js offers the ride at its foot and at its head
  // (R.hoists, world coordinates: where he stands to ride, facing away from the tower when he arrives)
  for (const Hs of S.hoists || []) {
    const [tx, tz, ry] = Hs.tower, P = new EP.Place(B, tx, gy(tx, tz), tz, ry);
    EP.liftTower(P, { h: Hs.h, w: Hs.w });
    for (const c of P.cols) col(c);
    for (const e of P.extra) { group.add(e.obj); updaters.push(e.update); }
    const spot = ([x, z]) => ({ x: ox + x, z: oz + z, y: gy(x, z), a: Math.atan2(x - tx, z - tz) });
    (R.hoists ||= []).push({ id: Hs.id, foot: spot(Hs.foot), head: spot(Hs.head), tower: { x: ox + tx, z: oz + tz } });
  }
  // --- the dressing: the plan's pieces, merged into the island's batch (one draw per material)
  const honey = (P) => { EP.crate(P, { s: 0.62, kind: 'nectar' }); EP.honeyJars(P, { n: 5, ly: 0.62, collide: false }); EP.honeyJars(P, { n: 2, lx: 0.74, lz: 0.2, seed: 7, collide: false }); P.box(0, 0, 0.36, 0.36, 0.95); P.r = 0.6; return P; };   // (PLACE-2: the two jars beside the crate 12 cm clear of it, not 12 cm into it)
  const barrels = (P) => { EP.barrel(P, { lx: -0.36 }); EP.barrel(P, { lx: 0.36, color: '#9a6a48' }); EP.barrel(P, { lz: 0.58, color: '#b88a58' }); return P; };
  const BUILD = {
    bin: (P) => EP.bin(P, { color: S.binColor || '#2f7f86' }), planter: EP.planter, boxPlanter: EP.boxPlanter, bench: EP.bench, lamp: EP.lamp,
    signpost: (P, o) => EP.signpost(P, (o.boards || []).map((b) => ({ text: b.text, ang: Math.atan2(b.tx - P.x, b.tz - P.z) }))),
    crates: EP.crateStack, barrels, jars: EP.jars, honey, stall: EP.stall, banner: EP.bannerPole, pole: EP.pole, hive: EP.hive, greatHive: EP.greatHive,
    flowerBed: EP.flowerBed, plinth: EP.statuePlinth, stage: EP.stage, fountain: EP.fountain, gasHolder: EP.gasHolder, pump: EP.pumpEngine,
    cageLamp: EP.cageLamp, bottles: EP.gasBottles, crane: EP.crane, warn: EP.warnSign, barrier: EP.barrier, mast: EP.radioMast, flagPole: EP.flagPole,
    waterTank: EP.waterTank, bollard: EP.bollard, beacon: EP.beacon, netRack: EP.netRack, laundry: EP.laundry,
    shuttleBoard: (P) => EP.shuttleBoard(P, { title: 'ESMER SHUTTLE · DEPARTURES', lines: ['zeelich', ...ISLES].map((n) => BOARD_NAME[n]) }),
    weighBeam: EP.weighBeam, cloudCatcher: EP.cloudCatcher, nectarPress: EP.nectarPress, ruinedTower: EP.ruinedTower, telescope: EP.telescope,
    brokenCol: EP.brokenCol, fallenDome: EP.fallenDome, liftTower: EP.liftTower,
    mineMouth: W167 ? (P) => EP.mineAdit(EP.mineMouth(P)) : EP.mineMouth, bellFrame: EP.bellFrame, boardSign: EP.boardSign,   // (ZEELICH-1 item 5; WORLD-167z: the mine's old drift on its north face)
    liftFrame: EP.liftFrame,   // (WORLD-167z: the Lift Dock's steel legs)
    // (#17: the mooring mast and the moored zeppelin, franco.js; two mooring lines from the gondola down to the quay)
    zepMast: (P) => {
      const z = zeppelinMast(P, { mats: { stone: stoneM, wood: plankM, brass, vc: EP.EM.vc() } });
      for (const c of z.cols) { if (c.type === 'cyl') P.cyl(c.lx, c.lz, c.r, c.top, { seeThrough: false }); else P.box(c.lx, c.lz, c.hw, c.hd, c.top, { seeThrough: false, bottom: P.y + c.bottom }); }
      for (const s of [-1, 1]) { const [ax, az] = P.pt(s * 2.2, 0.9); EP.hangingLine(B, z.gondola, [ax, gy(ax, az) + 0.25, az], { kind: 'plain', sag: 0.6 }); }
      (R.landmarks ||= []).push({ kind: 'zeppelin', x: ox + P.x, z: oz + P.z, nose: z.nose, hy: z.hy });
      P.r = 1.5; return P;
    },
  };
  const groundUnder = (x, z, rr) => { if (A.floorAt) return gy(x, z); let y = gy(x, z); for (let q = 0; q < 6; q++) { const a = (q / 6) * Math.PI * 2; y = Math.min(y, gy(x + Math.sin(a) * rr, z + Math.cos(a) * rr)); } return y; };
  // PLACE-325 (PLACE-324's `alone` rows: barrels, crates and gas bottles the plan's street fill and api.open stood in
  // open ground, no wall within 4 m): as the dressing is built (every building, wall and piece before it standing in the
  // physics), a goods piece whose bricks are ALONE m or more from every tall brick and NEAR m from any other brick and
  // planned piece goes, nearest first within GOODS_REACH: square against a wall (a brick a metre or more along a side,
  // 1.2 m tall: place325.js isWall), its gap to it under STUCK-320's WALL_SHUT and no gap to another wall that is neither
  // shut nor open; else touching other goods; else it is left out (R.leftOut). The plan's own rules for the new spot
  // (plan.p325: the routes, doors' fronts, the main walkable area, level). The piece is tried with a builder that draws
  // nothing (DRY), for its bricks. No random draw: nothing else moves. ?place325=old: as before
  const GOODS325 = new Set(['barrels', 'crates', 'bottles', 'honey']), DRY = { add() {} };
  const colsAt = (it, x, z, ry) => { const P = new EP.Place(DRY, x, gy(x, z), z, ry); BUILD[it.kind](P, it.o || {}); return P.cols.map((c) => ({ ...c, x: c.x + ox, z: c.z + oz })); };
  const ptsOf = (cs) => cs.flatMap((c) => outline(c.x, c.z, c.rot || 0, c.type === 'cyl' ? { r: c.r } : { hw: c.hw, hd: c.hd }));
  const gapTo = (pts, b) => { let g = Infinity; for (const [x, z] of pts) g = Math.min(g, sdOf(b, x, z)); return g; };
  const bricks = (x, z, R2) => { const s = new Set(); for (const [a, b] of [[0, 0], [R2, 0], [-R2, 0], [0, R2], [0, -R2]]) for (const c of physics.near(x + a, z + b)) s.add(c); return [...s]; };
  const standing = (b, y) => b.enabled && !b.stair && !b.brink && b.top > y + 0.3 && b.bottom < y + 1.7;
  const tallB = (b, y) => b.top - y >= 1.2 && !(b.type === 'cyl' && b.r < 0.3);
  const rOf = (q) => { const f = FOOT[q.kind](q.o || {}); return (f.r ?? Math.hypot(f.hw, f.hd)) * 0.75; };
  const othersOf = (it) => plan.items.filter((q) => q !== it && FOOT[q.kind] && !THIN_PIECES.has(q.kind));
  const solidsClear = (cs, y, skip) => cs.every((c) => footClear(physics, c.x, c.z, c.rot || 0, c.type === 'cyl' ? { r: c.r } : { hw: c.hw, hd: c.hd }, y, 0.02, skip));
  const noNotch = (pts, x, z, y, skip) => bricks(x, z, 2).every((b) => b === skip || !isWall(physics, b, y) || (() => { const g = gapTo(pts, b); return g < 0.1 || g >= 0.9; })());
  const kept = (it, why, g) => { R.place325.kept.push([it.kind, +(ox + it.x).toFixed(2), +(oz + it.z).toFixed(2), why, g == null ? null : +g.toFixed(2)]); return null; };   // (not alone: left as planned; why, for tests)
  // ZPOLISH (WORLD-POLISH 12.12, place-scan on the isles): a goods piece moved by PLACE-325 was let stand where (a) its
  //  parts reached a house door's trigger — the plan's door fronts are 1.7 m cells, so a crate by the Orchard's press house
  //  stood 8 cm in the ring; (b) a slope under it tilted it — the plan's cells are level within 0.35 m, so a crate on
  //  Otringal's quay stood a side 22 cm in the air. Now its new spot keeps 1.25 m from every house door's middle and the
  //  ground under its outline within 20 cm (zpOk); a piece with no such spot is left out (R.leftOut, as PLACE-325 leaves
  //  one alone in the open). Every isle but Mosquibee (its own agent's); ?zpolish=old: as before
  const ZPI = ZPOLISH && name !== 'mosquibee';
  const doorPts = ZPI ? A.decor.filter((o) => o.shape === 'house' && !o.noDoor && o.face).map((o) => { const t = o.face, ex = Math.max(0.2, o.sx), ez = Math.max(0.2, o.sz); return [ox + o.x + t[0] * (ex / 2), oz + o.z + t[1] * (ez / 2)]; }) : [];
  const zpOk = (cs) => {
    if (!ZPI) return true;
    const pts = ptsOf(cs); let lo = Infinity, hi = -Infinity;
    for (const [x, z] of pts) { if (doorPts.some(([dx, dz]) => Math.hypot(x - dx, z - dz) < 1.25)) return false; const g = gy(x - ox, z - oz); lo = Math.min(lo, g); hi = Math.max(hi, g); }
    return hi - lo <= 0.2;
  };
  const goodsSpot = (it) => {
    const y = gy(it.x, it.z), cs = colsAt(it, it.x, it.z, it.ry), R0 = rOf(it);
    if (!cs.length) return null;
    const pts = ptsOf(cs), others = othersOf(it);
    for (const b of bricks(ox + it.x, oz + it.z, R0 + ALONE + 1)) if (standing(b, y)) { const g = gapTo(pts, b); if (g < (tallB(b, y) ? ALONE : NEAR)) return kept(it, "brick", g); }
    if ((R.smallThings || []).some((t) => t.top > Math.max(y, gy(t.x - ox, t.z - oz)) + 0.3 && gapTo(pts, { type: "cyl", x: t.x, z: t.z, r: t.r }) < NEAR)) return kept(it, "small thing");
    if (others.some((q) => Math.hypot(q.x - it.x, q.z - it.z) < rOf(q) + R0 + NEAR)) return kept(it, "planned piece");
    const free = (x, z) => others.every((q) => Math.hypot(q.x - x, q.z - z) >= rOf(q) + R0 + 0.04);
    // against a wall
    for (let d = 0; d <= GOODS_REACH + 1e-6; d += 0.5) for (let q = 0; q < (d ? 16 : 1); q++) {
      const a = (q / 16) * Math.PI * 2, x = it.x + Math.sin(a) * d, z = it.z + Math.cos(a) * d;
      if (!plan.p325(x, z, R0 * 0.8)) continue;
      const yy = gy(x, z), w = wallNear(physics, ox + x, oz + z, 0, { r: R0 }, yy, 1.2, isFace);
      if (!w) continue;
      //  (squared to it: a barrel group's two side by side on the wall, the third out in front, so no barrel stands a
      //   hand off the wall beside a sharp corner — the first pass's undergas barrels, turned at random, left a wedge)
      const ry = Math.atan2(w.nx, w.nz), g = gapTo(ptsOf(colsAt(it, x, z, ry)), w.c);
      if (!(g > GOODS_GAP)) continue;
      const sx = x - w.nx * (g - GOODS_GAP), sz = z - w.nz * (g - GOODS_GAP), y2 = gy(sx, sz), c2 = colsAt(it, sx, sz, ry);
      if (!plan.p325(sx, sz, R0 * 0.6) || !free(sx, sz) || !solidsClear(c2, y2, w.c) || !noNotch(ptsOf(c2), ox + sx, oz + sz, y2, w.c) || !zpOk(c2)) continue;
      return { x: sx, z: sz, ry, how: 'moved' };
    }
    // touching other goods
    const gs = others.filter((q) => GOODS325.has(q.kind) && Math.hypot(q.x - it.x, q.z - it.z) <= GOODS_REACH + rOf(q)).sort((p, q) => Math.hypot(p.x - it.x, p.z - it.z) - Math.hypot(q.x - it.x, q.z - it.z));
    for (const g of gs) for (let q = 0; q < 12; q++) {
      const a = Math.atan2(it.x - g.x, it.z - g.z) + (q % 2 ? 1 : -1) * Math.ceil(q / 2) * (Math.PI / 6), dd = rOf(g) + R0 + 0.05, x = g.x + Math.sin(a) * dd, z = g.z + Math.cos(a) * dd;
      if (!plan.p325(x, z, R0 * 0.8) || !free(x, z)) continue;
      const y2 = gy(x, z), c2 = colsAt(it, x, z, it.ry);
      if (!solidsClear(c2, y2, null) || !noNotch(ptsOf(c2), ox + x, oz + z, y2, null) || !zpOk(c2)) continue;
      return { x, z, ry: it.ry, how: 'grouped' };
    }
    return 'drop';
  };
  // (CLUTTER-613 part 5: the Old Watch's second bench, set against a block of the old wall as against a wall, stood
  //  0.26 m into the block's end: 0.35 m along, its end 9 cm clear. [kind, world x, z, dx, dz])
  const C613P = CLUTTER613 && { oldwatch: [['bench', 5196.83, 1805.84, 0, -0.35]] }[name];
  if (C613P) for (const [kind, wx, wz, dx, dz] of C613P) for (const it of plan.items) if (it.kind === kind && !it.c613 && Math.hypot(ox + it.x - wx, oz + it.z - wz) < 0.4) { it.c613 = true; it.x += dx; it.z += dz; }
  let pieces = 0;
  for (const it of plan.items) {
    if (it.kind === 'pipe') {
      const pc = []; EP.pipeRun(B, it.pts.map((p) => [p.x, gy(p.x, p.z) + p.h, p.z]), { cols: pc, gy }); for (const c of pc) col(c); pieces++; continue;
    }
    if (it.kind === 'skiff') {
      // (on the clouds; in a harbour, afloat on its water and tied to the quay by a line)
      const y = it.o.harbour && S.harbour ? S.harbour.water - 0.28 : CY + 0.15;
      if (it.o.harbour) EP.mooredSkiff(new EP.Place(B, it.x, y, it.z, it.ry), { color: it.o.color });
      if (it.o.tie) {   // (from the hull's end nearer the quay)
        const [tx, tz] = it.o.tie, ux = Math.sin(it.ry), uz = Math.cos(it.ry), fw = ux * (tx - it.x) + uz * (tz - it.z) > 0;
        // (ZPOLISH: from the stem's head, 4 cm out of the hull as drawn; before, 1.7 m along it: inside the kit's longer hull)
        const se = ZPI && it.o.harbour ? EP.skiffEnds(it.o.color) : null, e = se ? (fw ? se.front + 0.04 : se.back - 0.04) : (fw ? 1 : -1) * 1.7;
        EP.hangingLine(B, [it.x + ux * e, y + (se ? se.y : 0.62), it.z + uz * e], [tx, gy(tx, tz) + 0.45, tz], { kind: 'plain', sag: 0.3 });
      }
      if (!it.o.harbour) { const g = EP.skiff(group, it.x, y, it.z, it.ry, it.o.color), ph = it.x * 0.7; updaters.push((dt, t) => { g.position.y = y + Math.sin(t * 0.9 + ph) * 0.12; g.rotation.z = Math.sin(t * 0.7 + ph) * 0.04; }); }
      pieces++; continue;
    }
    const f = BUILD[it.kind]; if (!f) continue;
    const fr = FOOT[it.kind]?.(it.o) || { r: 0.5 };
    // (PLACE-2: goods set down on a bank steeper than a metre's drop across their footprint — Otringal's crate stack on
    //  the slope below the quay: one crate 41 cm in the bank, another 33 cm over it — are left out)
    if (!A.floorAt && /^(crates|barrels|jars|honey|bench)$/.test(it.kind)) { const rr = Math.min(1.2, (fr.r ?? Math.max(fr.hw, fr.hd)) * 0.8); let lo = Infinity, hi = -Infinity; for (let q = 0; q < 8; q++) { const a = (q / 8) * Math.PI * 2, g = gy(it.x + Math.sin(a) * rr, it.z + Math.cos(a) * rr); lo = Math.min(lo, g); hi = Math.max(hi, g); } if (hi - lo > 1.0) { R.leftOut.push({ shape: it.kind, x: +(ox + it.x).toFixed(2), z: +(oz + it.z).toFixed(2), why: 'steep bank' }); continue; } }
    // (PLACE-325: goods alone in the open — against a wall, else with other goods, else left out: goodsSpot above)
    if (GOODS325.has(it.kind) && PLACE325 && !A.floorAt) {
      const s = goodsSpot(it);
      if (s === 'drop') { R.leftOut.push({ shape: it.kind, x: +(ox + it.x).toFixed(2), z: +(oz + it.z).toFixed(2), why: 'alone in the open, no wall or goods within 4 m (PLACE-325)' }); R.place325.dropped++; R.place325.list.push({ kind: it.kind, how: 'dropped', from: [+(ox + it.x).toFixed(2), +(oz + it.z).toFixed(2)], to: null }); continue; }
      if (s) { R.place325[s.how]++; R.place325.list.push({ kind: it.kind, how: s.how, from: [+(ox + it.x).toFixed(2), +(oz + it.z).toFixed(2)], to: [+(ox + s.x).toFixed(2), +(oz + s.z).toFixed(2)] }); it.x = +s.x.toFixed(2); it.z = +s.z.toFixed(2); it.ry = s.ry; }
    }
    const P = new EP.Place(B, it.x, groundUnder(it.x, it.z, Math.min(1.2, (fr.r ?? Math.max(fr.hw, fr.hd)) * 0.6)), it.z, it.ry);
    f(P, it.o || {});
    for (const c of P.cols) col(c);
    for (const e of P.extra) { group.add(e.obj); updaters.push(e.update); }
    // (ZEELICH-1 item 5: the story's lift, in world coordinates: R.lift.setLevel / setLever, its top, lever and front)
    if (P.lift && !R.lift) { const Lw = P.lift.local, w2 = ([x, z]) => ({ x: ox + x, z: oz + z }); R.lift = Object.assign(P.lift, { top: { x: ox + Lw.x, z: oz + Lw.z, y: Lw.y }, lever: w2(Lw.lever), front: { ...w2(Lw.front), a: Lw.ry + Math.PI } }); }
    pieces++;
  }
  for (const ln of plan.lines) EP.hangingLine(B, [ln.a.x, gy(ln.a.x, ln.a.z) + ln.a.h, ln.a.z], [ln.b.x, gy(ln.b.x, ln.b.z) + ln.b.h, ln.b.z], { kind: ln.o.kind, sag: ln.o.sag, colors: S.lines || undefined, seed: pieces + 1 });
  // --- on decks: the stairs between their levels, rails along every open edge (the deck's brink and the stairs'
  // sides hold him; a rail is left open where a deck meets another at about its height, or a stair)
  let rails = 0;
  if (A.floors) {
    const onStair = (x, z) => A.floors.some((f) => f.stair && x >= f.x0 && x <= f.x1 && z >= f.z0 && z <= f.z1);
    const rail = (ax, az, bx, bz, y) => {
      EP.railRun(B, ax, az, bx, bz, y);
      const len = Math.hypot(bx - ax, bz - az);
      col({ type: 'box', x: (ax + bx) / 2, z: (az + bz) / 2, hw: len / 2 + 0.08, hd: 0.12, rot: Math.atan2(-(bz - az), bx - ax), top: y + 1.0, bottom: y - 1.2, noStand: true, seeThrough: true });
      rails++;
    };
    for (const f of A.floors) {
      if (f.stair) {   // the steps (planks on a timber block), side rails along both sides
        const s = f.stair, along = s.az === s.bz ? 'x' : 'z', L2 = Math.hypot(s.bx - s.ax, s.bz - s.az);
        for (let k = 1; k <= s.n; k++) {
          const t0 = (k - 1) / s.n, t1 = k / s.n, y = s.y0 + (s.y1 - s.y0) * t1, mx = s.ax + (s.bx - s.ax) * (t0 + t1) / 2, mz = s.az + (s.bz - s.az) * (t0 + t1) / 2;
          const dl = L2 / s.n + 0.24, hgt = y - s.y0 + 0.5, hw = along === 'x' ? dl / 2 : s.w / 2, hd = along === 'x' ? s.w / 2 : dl / 2;
          const nw = (k % 2) * 0.012;   // (WORLD-FIX: the overlapping steps' sides alternate 6 mm in: they shared planes and z-fought)
          B.add(bbox(hw * 2 - (along === 'x' ? 0 : nw), hgt, hd * 2 - (along === 'x' ? nw : 0), 0.03, 1.4), plankM, mx, y - hgt / 2, mz);
          col({ type: 'box', x: mx, z: mz, hw, hd, top: y, bottom: s.y0 - 0.6, stair: true });   // (overlapping: no seam between steps; the height under the feet decides)
        }
        for (const sd of [-1, 1]) {
          const nx2 = along === 'x' ? 0 : sd * (s.w / 2), nz2 = along === 'x' ? sd * (s.w / 2) : 0;
          for (let k = 0; k < 3; k++) {   // (in three lengths, following the rise)
            const t0 = k / 3, t1 = (k + 1) / 3;
            EP.railRun(B, s.ax + (s.bx - s.ax) * t0 + nx2, s.az + (s.bz - s.az) * t0 + nz2, s.ax + (s.bx - s.ax) * t1 + nx2, s.az + (s.bz - s.az) * t1 + nz2, s.y0 + (s.y1 - s.y0) * (t0 + 1 / 6));
          }
          col({ type: 'box', x: (s.ax + s.bx) / 2 + nx2, z: (s.az + s.bz) / 2 + nz2, hw: along === 'x' ? L2 / 2 : 0.12, hd: along === 'x' ? 0.12 : L2 / 2, top: s.y1 + 1.0, bottom: s.y0 - 1.2, noStand: true, seeThrough: true });
        }
        continue;
      }
      for (const [ax, az, bx, bz, nx2, nz2] of [[f.x0, f.z0, f.x1, f.z0, 0, -1], [f.x0, f.z1, f.x1, f.z1, 0, 1], [f.x0, f.z0, f.x0, f.z1, -1, 0], [f.x1, f.z0, f.x1, f.z1, 1, 0]]) {
        const len = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(len / 0.5));
        let runStart = -1;
        const flush = (endI) => { if (runStart < 0) return; const t0 = runStart / n, t1 = endI / n; if ((t1 - t0) * len > 0.4) rail(ax + (bx - ax) * t0 - nx2 * 0.12, az + (bz - az) * t0 - nz2 * 0.12, ax + (bx - ax) * t1 - nx2 * 0.12, az + (bz - az) * t1 - nz2 * 0.12, f.top); runStart = -1; };
        for (let i = 0; i <= n; i++) {
          const px = ax + ((bx - ax) * i) / n, pz = az + ((bz - az) * i) / n, qx = px + nx2 * 0.35, qz = pz + nz2 * 0.35;
          const other = A.floorAt(qx, qz), open = !onStair(qx, qz) && (other == null || Math.abs(other - f.top) > 0.6);
          if (open && runStart < 0) runStart = i;
          if (!open) flush(i);
        }
        flush(n);
      }
    }
  }
  // --- a harbour (S.harbour: Knartas' basin between the quay's arms): quay walls of dressed stone down to the
  // water along every land edge inside it, a kerb on top where the edge holds him (the edge blocks stay as they are)
  const HB = S.harbour, inHarbour = (x, z, m = 0) => HB && x > HB.x0 - m && x < HB.x1 + m && z > HB.z0 - m && z < HB.z1 + m;
  if (HB) {
    const runs = new Map();
    for (let j = 0; j < L.nz; j++) for (let i = 0; i < L.nx; i++) {
      const v = H[j * L.nx + i]; if (v == null || !inHarbour(cx(i), cz(j), cell)) continue;
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= L.nx || b >= L.nz || H[b * L.nx + a] != null || !inHarbour(cx(a), cz(b))) continue;
        const key = di ? `x${i}:${di}` : `z${j}:${dj}`;
        if (!runs.has(key)) runs.set(key, { di, dj, line: di ? cx(i) : cz(j), at: [], hs: [] });
        runs.get(key).at.push(di ? cz(j) : cx(i)); runs.get(key).hs.push(tgy(cx(i), cz(j)));
      }
    }
    const quayM = stoneM, kerbM = stoneM, lineM = EP.EM.vc();
    let qk = 0;   // (WORLD-FIX: each run's wall and kerb a few mm off its neighbours': where two meet at a corner their tops z-fought)
    for (const q of runs.values()) {
      const qy = (qk++ % 3) * 0.006;
      q.at.sort((a, b) => a - b);
      const a0 = q.at[0] - cell / 2, a1 = q.at[q.at.length - 1] + cell / 2, len = a1 - a0, mid = (a0 + a1) / 2, top = Math.min(...q.hs);
      const n = q.di || q.dj, th = cell + 0.25, hgt = top - (HB.water - 0.9), along = !!q.dj;   // (along x when the edge faces ±z)
      const c = q.line + n * (th / 2 - 0.12);
      const [bx, bz] = along ? [mid, c] : [c, mid];
      B.add(bbox(along ? len : th, hgt, along ? th : len, 0.05, 1.8), quayM, bx, top - hgt / 2 - 0.03 + qy, bz);
      // a band of darker stone at the waterline, the kerb on top, mooring rings on the face
      B.add(cached(`isle-wline${len.toFixed(2)}|${along}`, () => tint(bbox(along ? len + 0.02 : th + 0.04, 0.35, along ? th + 0.04 : len + 0.02, 0.03, 1.8), '#8a7c98')), lineM, bx, HB.water + 0.12, bz);
      const kc = q.line + n * 0.2;
      B.add(bbox(along ? len : 0.42, 0.34, along ? 0.42 : len, 0.06, 1.8), kerbM, along ? mid : kc, top + 0.14 + qy, along ? kc : mid);
      const face = q.line + n * (th - 0.12);
      for (let u = a0 + 2.0; u < a1 - 1.0; u += 3.4) B.add(cached('isle-mring', () => new THREE.TorusGeometry(0.16, 0.035, 5, 12)), brass, along ? u : face + n * 0.02, top - 0.55, along ? face + n * 0.02 : u, 0, along ? 0 : Math.PI / 2);
    }
  }
  // (CELEB-166 pass 2: an island's own ground pieces after its objects, on the built terrain: Celebration's lava channels)
  if (S.extra) S.extra({ group, gy: tgy, land, paved, pad, routes: plan.routes, items: plan.items, decor: A.decor, updaters });
  B.build();
  // (WORLD-POLISH 3: a gatehouse's passage roof fades while he stands under it — see 'gate' above —, and stays so just out
  //  of it while it still stands between the camera and him (the camera trails over the roof as he comes out: the dome
  //  over Knartas's passage then hid him and the view swooped over his head, 8 m in a quarter second); it is solid to the
  //  camera again from the first frame it no longer hides him. Arriving on the island it takes its state for where he
  //  lands at once, CUT-RESTORE)
  if (passBatch) {
    passBatch.build();
    const A = { fader: faderOf(passGroup), f: 1, top: -Infinity, was: false }, vols = (R.occ?.list || []).filter((v) => v.walkUnder === passUnder);
    for (const v of vols) A.top = Math.max(A.top, v.top);
    const plain = Occluders.prototype.topAt;   // (a volume's own shape, whatever walkUnder says)
    const hides = (c, h) => {   // (the line from the camera to his chest through the passage's roof?)
      const dx = h.x - c.x, dy = h.y + 1.0 - c.y, dz = h.z - c.z, n = Math.ceil(Math.hypot(dx, dy, dz) / 0.25);
      for (let i = 1; i < n; i++) { const k = i / n, x = c.x + dx * k, y = c.y + dy * k, z = c.z + dz * k; for (const v of vols) if (y >= v.y0 && y <= plain.call(R.occ, v, x, z)) return true; }
      return false;
    };
    let snap = false;
    const prevReset = R.resetCut;
    R.resetCut = () => { snap = true; A.was = false; passUnder.on = undefined; prevReset?.(); };
    updaters.push((dt) => {
      const Gm = globalThis.game;
      if (!Gm || Gm.room !== R) return;
      if (snap) { snap = false; dt = 10; }
      const h = Gm.hero.pos, U = passUnder, inside = h.x > U.x0 && h.x < U.x1 && h.z > U.z0 && h.z < U.z1 && h.y < A.top;
      A.was = inside || (A.was && !!Gm.camera && Math.hypot(Math.max(0, U.x0 - h.x, h.x - U.x1), Math.max(0, U.z0 - h.z, h.z - U.z1)) < 12 && hides(Gm.camera.position, h));
      U.on = A.was;
      const under = A.was;
      A.f += ((under ? 0.2 : 1) - A.f) * (1 - Math.exp(-dt * 8));
      const see = A.f < 0.98;
      for (const m of A.fader.mats) {
        if (m.userData.alwaysTransparent) { m.opacity = (m.userData.baseOpacity ?? 1) * (see ? A.f : 1); continue; }
        if (m.transparent !== see) { m.transparent = see; m.needsUpdate = true; }
        m.opacity = see ? A.f : 1; m.depthWrite = !see;
      }
    });
  }
  // instanced pieces, each scaled to its object's box (by the geometry's own size)
  // (HEADING-LOAD-2: culled per instance in each pass, kit.js cullInstances: the island-wide meshes went to the GPU in
  //  full at every heading — Otringal's sculpted trees 1.1–1.3M triangles a frame)
  const fit = (geo, list, mat, lo = null, ys = 1, tint = null) => {
    if (!list.length) return;
    geo.computeBoundingBox(); const b = geo.boundingBox, gw = b.max.x - b.min.x, gh = b.max.y - b.min.y, gd = b.max.z - b.min.z;
    // (TREES-1: a cut plant's colour is drawn all the same, so the island's random stream is unchanged)
    const items = list.map((o) => ({ x: o.x, y: (seated.get(o) ?? o.y) - b.min.y * (o.sy / gh) * ys, z: o.z,   // (P65-2: a plant on a seated slab follows it)
      ry: (o.beta / 4096) * Math.PI * 2, sx: Math.max(0.3, o.sx) / gw, sy: (o.sy / gh) * ys, sz: Math.max(0.3, o.sz) / gd, color: (tint ? tint.clone() : new THREE.Color(S.trees || '#fff0ff')).multiplyScalar(0.9 + r() * 0.15) })).filter((_, i) => !list[i].cut);
    if (items.length) cullInstances(group, geo, mat, items, { lo }).userData.gpuGroup = 'trees';   // (benchgpu.js)
  };
  const vc = pm('#ffffff', 0.85, { vertexColors: true });
  // (lo: the coarse sculpts of a trade-off that is off, kit.js cullInstances: never built in play)
  fit(treeGeometry('round', 3), trees[0], vc, () => treeGeometry('round', 3, 1)); fit(treeGeometry('tall', 2), trees[1], vc, () => treeGeometry('tall', 2, 1));
  fit(treeGeometry('bush', 1), bushes, vc, () => treeGeometry('bush', 1, 1)); fit(treeGeometry('bush', 2), plants, vc, () => treeGeometry('bush', 2, 1));
  const rockMat = pm('#ffffff', 0.9, { vertexColors: true, emissive: '#3a2030', emissiveIntensity: 0.4 });
  rocks.forEach((list, v) => fit(rockGeometry(v + 1), list, rockMat, () => rockGeometry(v + 1, 1), 1, PAL ? lin(PAL.rockProp) : null));

  // --- the shuttle pad and the shuttle (the way back: src/game/story/islands.js)
  {
    const py = gy(pad.x, pad.z);
    const disc = new THREE.Mesh(cached('isle-pad', () => new THREE.CylinderGeometry(3.35, 3.5, 0.25, 24)), pm('#8a8f9a', 0.7, { metalness: 0.2 }));
    disc.position.set(pad.x, py + 0.1, pad.z); disc.receiveShadow = true; group.add(disc);
    const ring = new THREE.Mesh(cached('isle-ring', () => new THREE.TorusGeometry(3.0, 0.07, 6, 32)), pm('#e8c040', 0.5)); ring.rotation.x = Math.PI / 2; ring.position.set(pad.x, py + 0.24, pad.z); group.add(ring);
    const sh = esmerShuttle({ landed: true }); sh.position.set(pad.x, py + 0.23, pad.z); sh.rotation.y = pad.toward + Math.PI / 2; group.add(sh);
    col({ type: 'cyl', x: pad.x, z: pad.z, r: 3.2, top: py + 4.4, noStand: true });
    R.pad = { x: ox + pad.x, z: oz + pad.z, y: py };
    // he stands a few metres before it, facing the landmark: the play camera behind him keeps the shuttle out of
    // the first view (the plan's spawn); without one, beside it, facing the island's middle
    let sp = plan.spawn;
    const tries = []; for (const d of [0, 0.35, -0.35, 0.7, -0.7, 1.05, -1.05, 1.4]) for (const side of [1, -1]) tries.push(pad.toward + side * (Math.PI / 2 + d));
    for (const a of tries) {
      if (sp) break;
      const x = pad.x + Math.sin(a) * 4.8, z = pad.z + Math.cos(a) * 4.8;
      if (land(x, z) && Math.abs(gy(x, z) - py) < 0.5) sp = { x, z, a: pad.toward };
    }
    sp ||= { x: pad.x + Math.sin(pad.toward) * 4.8, z: pad.z + Math.cos(pad.toward) * 4.8, a: pad.toward };
    R.spawn = { x: ox + sp.x, z: oz + sp.z, a: sp.a };
  }
  // P140: the kerb stones along the kept WA-11 paving pieces (patchGrid): the patch noise's and the bare rock's smooth
  // line, traced on a 0.5 m lattice, one stone per piece of it, set just outside the paving. None where a worn path
  // joins the piece, where the square's or the pad's paving goes on beyond it, where anything stands on the line (a
  // wall, a house, a prop) or the ground drops (a cliff, a bank) — the edge ends clean there already. No collider: a
  // kerb 0.1 m high is stepped over, as Citadel's.
  // (PATHS-140B: the line is the paving as the terrain's shader draws it — its splat and its traced rock and paving
  //  lines (ROCK-EDGES), by the shader's formula, from the built terrain's attributes: drawnGround — so the kerb lies on
  //  the drawn edge, never beside it. Each reason to leave a kerb out is read as tests/path-ends.mjs reads the edge: a
  //  path's earth 0.5 m out, a face within 0.8 m, paving going on)
  if (PG) {
    const DG = drawnGround(terrain), f = 0.5, x0 = PG.xa, z0 = PG.za, nI = Math.ceil(((PG.nI - 1) * PG.st) / f) + 1, nJ = Math.ceil(((PG.nJ - 1) * PG.st) / f) + 1;
    const sv = (x, z) => DG.pave(x, z) - 0.5, S = new Float32Array(nI * nJ).fill(-0.5);
    for (let j = 0; j < nJ; j++) for (let i = 0; i < nI; i++) { const x = x0 + i * f, z = z0 + j * f; if (PG.bAt(x, z) > 0.15) S[j * nI + i] = sv(x, z); }   // (only near a piece)
    const stones = [];
    const onPiece = (x, z) => land(x, z) && DG.pave(x, z) > 0.5 && PG.bAt(x, z) > 0.15 && !paved(x, z) && Math.hypot(x - pad.x, z - pad.z) > 5.5;   // (drawn paving of a piece: not the square's or the pad's)
    const face = (x, z, nx, nz) => { let prev = gy(x + nx * 0.2, z + nz * 0.2); for (let a = 0.1; a <= 0.81; a += 0.1) { const g = gy(x - nx * a, z - nz * a); if (Math.abs(g - prev) >= 0.3) return true; prev = g; } return false; };   // (a step: a wall's foot, a quay's face, a cliff; along a bank's top the kerb runs on)
    // (LEFTOVERS-29: a block counts here when it stands a fence's height (0.8 m) or more, as tests/lib/pathends.js isWall
    //  reads it: the feet pieces (e293f25e) made every collider not stood on a block — the Platform's houses and Knartas's
    //  fences too —, and the kerb ran on under a house's wall where the scan found no end: PATCH (3914.7, 1812.6))
    const standing = (x, z, y) => { for (const c of physics.near(ox + x, oz + z)) if (c.enabled !== false && (!c.block || c.top > y + 0.8) && c.top > y + 0.5 && (c.bottom ?? -1e9) < y + 1.2 && (c.type === 'box' ? 2 * Math.max(c.hw, c.hd) >= 1.5 : (c.r ?? 0) >= 1.2) && physics._inside(c, ox + x, oz + z, 0.12)) return true; return false; };   // (a wall, a house, the brink: the edge ends there; a lamp or a bush stands on the kerb's line, as in Citadel)
    for (let j = 0; j < nJ - 1; j++) for (let i = 0; i < nI - 1; i++) {
      const a = S[j * nI + i], b = S[j * nI + i + 1], c = S[(j + 1) * nI + i + 1], d = S[(j + 1) * nI + i];
      if ((a > 0) === (b > 0) && (b > 0) === (c > 0) && (c > 0) === (d > 0)) continue;
      const X = x0 + i * f, Z = z0 + j * f, P = [];
      const cut = (va, vb, xa, za, xb, zb) => { if ((va > 0) !== (vb > 0)) { const t = va / (va - vb); P.push([xa + (xb - xa) * t, za + (zb - za) * t]); } };
      cut(a, b, X, Z, X + f, Z); cut(b, c, X + f, Z, X + f, Z + f); cut(c, d, X + f, Z + f, X, Z + f); cut(d, a, X, Z + f, X, Z);
      for (let q = 0; q + 1 < P.length; q += 2) {
        const [ax, az] = P[q], [bx, bz] = P[q + 1], len = Math.hypot(bx - ax, bz - az); if (len < 0.05) continue;
        const mx = (ax + bx) / 2, mz = (az + bz) / 2;
        // the side the paving is on (the field's rise) and the stone's place, 0.1 m outside the line
        const e = 0.05, gx = sv(mx + e, mz) - sv(mx - e, mz), gz = sv(mx, mz + e) - sv(mx, mz - e), gl = Math.hypot(gx, gz) || 1, nx = gx / gl, nz = gz / gl;
        const dbg = globalThis.__kerb140 ? (why) => globalThis.__kerb140.push([+(mx + ox).toFixed(2), +(mz + oz).toFixed(2), why]) : null;
        if (!onPiece(mx + nx * 0.3, mz + nz * 0.3)) { dbg?.('not a piece'); continue; }
        const y = gy(mx, mz);
        if (!land(mx - nx * 0.45, mz - nz * 0.45) || DG.pave(mx - nx * 0.3, mz - nz * 0.3) > 0.5 || DG.dirt(mx - nx * 0.5, mz - nz * 0.5) > 0.5) { dbg?.('goes on'); continue; }   // (the paving goes on, or a path joins it)
        if (face(mx, mz, nx, nz) || standing(mx, mz, y)) { dbg?.(face(mx, mz, nx, nz) ? 'face' : 'standing'); continue; }   // (a drop, a bank: a clean end already; something stands there)
        stones.push([mx - nx * 0.1, y, mz - nz * 0.1, Math.atan2(bx - ax, bz - az), len + 0.02]);
      }
    }
    if (stones.length) {
      const im = new THREE.InstancedMesh(cached('isle-kerb', () => new THREE.BoxGeometry(0.2, 0.16, 1)), pm(new THREE.Color(BARE[name].stone).lerp(new THREE.Color('#ffffff'), 0.18).getStyle(), 0.9), stones.length);
      const o = new THREE.Object3D();
      stones.forEach(([x, y, z, a, len], i) => { o.position.set(x, y + 0.02, z); o.rotation.set(0, a, 0); o.scale.set(1, 0.875, len); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
      im.receiveShadow = true; im.name = 'isle kerbs'; group.add(im);
    }
    R.patches140 = { pieces: PG.all, kept: PG.kept, kerbs: stones.length, m2: Math.round(PG.stats.reduce((a, n) => a + n, 0)), keptM2: Math.round(PG.stats.reduce((a, n, i) => a + (PG.keep[i + 1] ? n : 0), 0)) };   // (for the probes)
  }
  // the landmark (its approach, where the routes end) and the plan's tally; sample points clear of the new pieces
  const p0 = plan.pois[0]?.reach || plan.pois[0];
  const lk = plan.pois[0]?.look || plan.pois[0]?.at || (S.grand && plan.pois[0]?.word === S.target?.word ? S.grand : null) || plan.pois[0];
  R.landmark = p0 ? { x: ox + p0.x, z: oz + p0.z, word: plan.pois[0].word, look: { x: ox + lk.x, z: oz + lk.z } } : null;
  R.pois = plan.pois.filter((p) => p.reach).map((p) => ({ x: ox + p.reach.x, z: oz + p.reach.z, word: p.word }));
  R.dressing = pieces; R.rails = rails;
  // (ISLES-BAR: the pieces a player reads as usable, in world coordinates, with their footprint: story/isleslife.js gives
  //  each a word or a use)
  const USABLE = new Set(['shuttleBoard', 'signpost', 'fountain', 'stall', 'netRack', 'laundry', 'greatHive', 'hive', 'gasHolder', 'pump', 'warn', 'boardSign', 'mineMouth', 'liftTower', 'bellFrame', 'crane', 'cloudCatcher', 'telescope', 'weighBeam', 'nectarPress', 'ruinedTower', 'fallenDome']);
  R.items = plan.items.filter((it) => USABLE.has(it.kind)).map((it) => { const fr = FOOT[it.kind]?.(it.o || {}) || { r: 0.5 }; return { kind: it.kind, x: ox + it.x, z: oz + it.z, ry: it.ry || 0, r: fr.r ?? Math.max(fr.hw || 0.5, fr.hd || 0.5), words: (it.o?.boards || []).map((b) => b.text), text: it.o?.text || '' }; });
  R.views = { arrival: plan.arrivalView, landmark: plan.pois[0]?.view || null };   // (the planner's camera model: foreground share, his body hidden)
  // LBA2's zone givers: a hop on the spot shakes out a bonus, once (game.giverHop; ids kept in the save)
  R.givers = (plan.givers || []).map((g, i) => ({ id: name + '-' + i, x: ox + g.x, z: oz + g.z, y: g.y, r: 1.1, kinds: g.kinds, n: g.n }));
  R.board = plan.board ? { x: ox + plan.board.x, z: oz + plan.board.z } : null;
  // DOORS-1 / PEOPLE-1: where people may stand (world x, z, y and a heading): before the house doors (facing out
  // to the street), at the landmarks and beside the pad; on ground, clear of colliders, 4 m apart, up to 10. The
  // story's people for the islands are the cloud's (none stand here yet); these are their places.
  {
    const cand = [];
    for (const d of R.shutDoors || []) cand.push({ x: d.x + Math.sin(d.ry) * 1.0, z: d.z + Math.cos(d.ry) * 1.0, a: d.ry, y0: d.y, near: 'door' });
    for (const p of R.pois) cand.push({ x: p.x, z: p.z, a: Math.atan2(R.pad.x - p.x, R.pad.z - p.z), near: 'landmark' });
    for (const [dx, dz] of [[3.4, 0], [-3.4, 0], [0, 3.4], [0, -3.4]]) cand.push({ x: R.pad.x + dx, z: R.pad.z + dz, a: Math.atan2(-dx, -dz), near: 'pad' });
    R.peopleSpots = [];
    for (const c of cand) {
      if (R.peopleSpots.length >= 10) break;
      const y = physics.groundAt(c.x, c.z, (c.y0 ?? 50) + 2);
      if (!(y > -1) || (c.y0 != null && Math.abs(y - c.y0) > 0.6) || !R.land(c.x, c.z) || physics.blockedAt(c.x, c.z, y + 0.3, 0.35)) continue;
      if (R.peopleSpots.some((q) => Math.hypot(q.x - c.x, q.z - c.z) < 4)) continue;
      R.peopleSpots.push({ x: +c.x.toFixed(2), z: +c.z.toFixed(2), y: +y.toFixed(2), a: +c.a.toFixed(3), near: c.near });
    }
  }
  R.ours = OURS.has(name);
  R.route = (plan.routes[0] || []).filter((_, i) => i % 4 === 0).map(([x, z]) => ({ x: ox + x, z: oz + z }));
  R.sample = R.sample.filter((p) => Math.hypot(p.x - R.pad.x, p.z - R.pad.z) > 4.4 && plan.items.every((it) => {
    const fr = FOOT[it.kind]?.(it.o || {}); const rr = fr ? (fr.r ?? Math.hypot(fr.hw, fr.hd)) : 0.5;
    return it.kind === 'skiff' || Math.hypot(p.x - ox - it.x, p.z - oz - it.z) > rr + 0.8;
  }));

  // --- the sea of clouds round it, puffs along the shore, other shuttles in the sky
  {
    const mk = (tex, y, rep, color, opacity, speed, transparent) => {
      const map = cloneTex(tex); map.wrapS = map.wrapT = THREE.RepeatWrapping; map.repeat.set(rep, rep);
      const m = skyTinted(new THREE.MeshBasicMaterial({ map, color, transparent, opacity, depthWrite: !transparent, fog: true }));   // (P201)
      const pl = new THREE.Mesh(cached('isle-cloudpl', () => new THREE.PlaneGeometry(1400, 1400).rotateX(-Math.PI / 2)), m);
      pl.position.y = y; pl.renderOrder = transparent ? -1 : 0; group.add(pl);
      updaters.push((dt, t) => { map.offset.set(t * speed, t * speed * 0.6); });
      return { m, op: opacity, y, map };   // (EDGES-168: the layers, for the rock's colour into them)
    };
    // (ZSTYLE-2: an island with neither its own sky nor its own sea takes the hub's pale lavender-grey sea, grey billows
    // under a lavender-grey tint; it took the old rose sea under white)
    const plain = !S.cloudTint && !S.env, grey = !!S.cloudGrey || plain;
    const ct = S.cloudTint || (plain ? ['#dcd6e8', '#e4def0', '#ece8f4'] : ['#ffffff', '#ffffff', '#fff0f6']);   // (ZEELICH-1 item 6: an island's own cloud sea: grey over Otringal, amber gas below)
    const rep = S.cloudRep || 1, op = S.cloudOp || [1, 0.9, 0.45];   // (SKY-9: an island's own billow size and layer opacities)
    const cl168 = [mk(cloudTex(true, grey), CY - 2.5, 14 * rep, ct[0], op[0], 0.0012, false),
      mk(cloudTex(false, grey), CY, 10 * rep, ct[1], op[1], 0.002, true),
      mk(cloudTex(false, grey), CY + 1.1, 6 * rep, ct[2], op[2], -0.0015, true)];
    if (!S.decks) { const u = isleLook(terrain, { clouds: cl168.slice(0, 2), at: [ox, oz], size: 1400, y0: CY + 0.05, y1: CY + 1.5, cut: CY - 0.02 }); if (u) updaters.push(u); }   // (EDGES-168)
    const puffM = skyTinted(new THREE.SpriteMaterial({ map: puffTex(grey), color: S.cloudTint || plain ? ct[2] : '#fff4f8', transparent: true, depthWrite: false, fog: true, opacity: 0.8 }));   // (P201)
    const puffs = [], spots = [];
    for (let j = 0; j < L.nz; j += 4) for (let i = 0; i < L.nx; i += 4) {
      const k = j * L.nx + i; if (H[k] != null) continue;
      // sea next to land
      let near = false; for (let b = -3; b <= 3 && !near; b++) for (let a = -3; a <= 3; a++) { const m = (j + b) * L.nx + (i + a); if (i + a >= 0 && j + b >= 0 && i + a < L.nx && j + b < L.nz && H[m] != null) { near = true; break; } }
      if (!near || r() < 0.4 || inHarbour(cx(i), cz(j), 3)) continue;   // (none in a harbour: its water shows)
      const s = (5 + r() * 6) * (S.puffScale || 1), y = CY + 0.6 + r() * 1.5;
      const x = cx(i) + (r() - 0.5) * 4, z = cz(j) + (r() - 0.5) * 4;
      const ph = r() * 6;   // (drawn either way: the island's random draws after the puffs stay the same)
      if (!U166) spots.push({ x, y, z, s, ph });   // (CELEB-166 underside: none round Celebration: from the air they read as white blobs)
    }
    // (PERF-ARRIVAL: all the puffs in one draw call, engine/spritebatch.js; they were one call each)
    if (spots.length) {
      const SB = new SpriteBatch(group, puffM, spots.length);
      for (const p of spots) puffs.push({ sp: SB.add(p.x, p.y, p.z, p.s * 1.6, p.s), y: p.y, ph: p.ph });
      SB.update();
      updaters.push((dt, t) => { for (const p of puffs) p.sp.y = p.y + Math.sin(t * 0.25 + p.ph) * 0.4; SB.update(); });
    }
    // the harbour's water: a calm, glossy lilac cloud-water with ripples, fading out on its open side
    if (HB) {
      const map = EP.harbourTex(), fade = EP.fadeTex(HB.open);
      map.repeat.set((HB.x1 - HB.x0) / 7, (HB.z1 - HB.z0) / 7);
      const m = new THREE.MeshStandardMaterial({ map, alphaMap: fade, color: '#ffffff', roughness: 0.22, metalness: 0.15, transparent: true, opacity: 0.94, depthWrite: false, emissive: '#5a4a80', emissiveIntensity: 0.18 });
      const pl = new THREE.Mesh(new THREE.PlaneGeometry(HB.x1 - HB.x0, HB.z1 - HB.z0).rotateX(-Math.PI / 2), m);
      pl.position.set((HB.x0 + HB.x1) / 2, HB.water, (HB.z0 + HB.z1) / 2); pl.receiveShadow = true; group.add(pl);
      updaters.push((dt, t) => { map.offset.set(Math.sin(t * 0.05) * 0.08, t * 0.006); });
      // (WATER-265: on High/Medium Citadel's water in Zeelich's colours over the cloud sea, fading out to its open side as
      //  this plane's alpha map did; Low and ?water260=old keep this plane's own material)
      const ax = HB.open === 'z0' || HB.open === 'z1' ? 'z' : 'x', o = ax === 'x' ? ox : oz, lo = ax === 'x' ? HB.x0 : HB.z0, hi = ax === 'x' ? HB.x1 : HB.z1;
      const edge = HB.open ? (HB.open.endsWith('0') ? { axis: ax, from: o + lo, to: o + lo + 6 } : { axis: ax, from: o + hi, to: o + hi - 6 }) : null;
      W260.addSea({ R, terrain, ox, oz, level: HB.water, mesh: pl, pal: 'zeelich', edge });
    }
    shuttleTraffic(group, updaters, { cx: 0, cz: 0, y: 30 + L.maxH, r: Math.max(w, d) * 0.7 + 30, n: 2, speed: 0.04 });
  }
  // (STONE-1512: ORDER-154's relief at the ways' grass edges, after every collider is in: kept off them)
  R.relief1512 = relief1512(terrain, { seed: 1512 + SLOTS.indexOf(name), clear: physicsClear(physics, ox, oz, terrain) });
  if (name === 'celebration') R.templePortal = buildCelPortal(group, physics);   // (ZEELICH-1: the Dark Monk's temple's portal on the plaza; the hall is celtemple.js)
  // ZEELICH-1 item 5: the Wannies' island's handles (world coordinates): where the lift sets him down, the mine's mouth,
  // the chapel's door, the ore crates by the lift's foot, and six people's places
  if (name === 'platform') {
    const find = (k) => plan.items.find((it) => it.kind === k), W2 = (x, z, a = 0) => ({ x: ox + x, z: oz + z, a });
    const fr = (it, d, side = 0) => { const fx = Math.sin(it.ry), fz = Math.cos(it.ry); return [it.x + fx * d + fz * side, it.z + fz * d - fx * side]; };
    const m = find('mineMouth'), lf = find('liftTower');
    const mf = m && fr(m, 2.6), lb = lf && fr(lf, 2.6);   // (clear of the ore cart on the rails, of the lift's lever)
    R.wannie = {
      liftBottom: lb ? W2(lb[0], lb[1], lf.ry) : null,
      mine: mf ? W2(mf[0], mf[1], m.ry + Math.PI) : null,
      chapelDoor: W2(32.7, 27.0, -Math.PI / 2),   // (on the terrace before the door; its stair climbs from the east)
      crates: lf ? W2(...fr(lf, 0.5, 3.2)) : null,
      npcSpots: {
        miner1: m ? W2(...fr(m, 4.4, -1.6), m.ry) : null, miner2: m ? W2(...fr(m, 3.8, 2.2), m.ry + 2.6) : null,
        foreman: W2(29.2, -25.0, Math.PI), villager1: W2(27.3, 7.6, Math.PI), villager2: W2(40.7, 14.5, Math.PI / 2), chaplain: W2(36.6, 28.0, Math.PI / 2),
      },
    };
  }
  return R;
}
